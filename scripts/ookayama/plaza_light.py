"""Trace Taki Plaza daylight, fixture visibility and contact shadows.

From the repository root, with NumPy, SciPy and embreex installed,
  node scripts/ookayama/plaza-scene.mjs
  python scripts/ookayama/plaza_light.py
The app needs just two compressed numerical tables. Work files stay in out.
Distances are metres on the roof frame axes, not longitude and latitude.
"""
import argparse
import gzip
import math
from pathlib import Path
from time import perf_counter

import numpy as np
from embreex.mesh_construction import TriangleMesh
from embreex.rtcore_scene import EmbreeScene
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree

ORIGIN = np.array([-5.5, -1, -8.25], np.float32)
# 11 x 8 slices in a GL_RG8 page. Keep both dimensions <= 2048.
NX, NY, NZ = 164, 240, 88
WIDTH, DEPTH, SHORT = 912, 1320, 696
LEVELS = [-8., -4.5, 0., 3.86]
START = perf_counter()


def report(*args):
    print(f"{perf_counter()-START:5.1f}s", *args, flush=True)


def parse_scene(path):
    raw = np.fromfile(path/"surfaces.f32", "<f4").reshape(-1, 10)
    xyz = np.ascontiguousarray(raw[:, :9].reshape(-1, 3, 3))
    code = raw[:, 9]
    bulbs = []
    for tag, flux in [(53, 1.14), (55, 1.58)]:
        # All the triangles on a spotlight lens meet at its centre.
        for pt in np.unique(xyz[code == tag, 2], axis=0):
            bulbs.append((*pt, flux))
    # Sample a linear emitter along its length. Flux per metre is constant.
    for pair in xyz[code == 54].reshape(-1, 6, 3):
        low, high = pair.min(0), pair.max(0)
        # The kitchen strip lights cross the front of the island. Sample
        # the long side of each bar regardless of its plan orientation.
        axis = int(np.argmax(high[:2]-low[:2]))
        length = high[axis]-low[axis]
        count = max(1, math.ceil(length))
        for u in (np.arange(count)+.5)/count:
            pos = .5*(low+high)
            pos[axis] = (1-u)*low[axis]+u*high[axis]
            bulbs.append((*pos, 1.61*length/count))
    emitters = np.array(bulbs, np.float32)
    emitters[:, 2] -= .036
    scene = EmbreeScene()
    TriangleMesh(scene, xyz)
    report(len(xyz), "triangles,", len(bulbs), "light samples")
    # In the atrium the closest light by Euclidean distance can be on the
    # level below. Sample separately by storey, then test line of sight.
    beds = []
    for a, b in [(-6, -4.5), (-4.5, .25), (.25, 3.72), (3.72, 6.625), (6.625, 11)]:
        subset = emitters[(emitters[:, 2] > a) & (emitters[:, 2] <= b)]
        if len(subset):
            beds.append((b, subset, cKDTree(subset[:, :3])))
    return scene, emitters, beds


def active(p):
    # Conservative padded bounds. No architectural openings are inferred here.
    x, y, z = p.T
    return ((x > -1) | ((y >= 20) & (y < 25) & (z < .5))) & (
        (y < 28 + np.maximum(0, x)*.86) | ((x > 9) & (x < 29) & (y < 60)) |
        ((z < -3.9) & (y < 37 + x*.9))) & (
        # The fan over the open B1 stair reaches more than four metres
        # above 1F at B=31. Include the soffit, not just the stair itself.
        (y < 31) | (z < np.maximum(1.5, 19.3 - y*.431))) & (
        (z < np.minimum(14, 20-y*.45)) | (y < 15))


def shadows(data, p, count, floor, rng):
    scene, _, beds = data
    n = len(p)
    # Rotate a low-discrepancy hemisphere independently at each sample.
    seq = (np.arange(count, dtype=np.float32)+.5)/count
    zz = np.sqrt(seq) if floor else 2*seq-1
    norm = np.sqrt(np.maximum(0., 1-zz**2))
    angle = (seq*count*2.39996323)[None, :] + rng.random((n, 1), np.float32)*6.283185
    d = np.empty((n, count, 3), np.float32)
    d[:, :, 0] = norm*np.cos(angle)
    d[:, :, 1] = norm*np.sin(angle)
    d[:, :, 2] = zz
    src = np.repeat(p, count, axis=0)
    t = scene.run(src, d.reshape(-1, 3), query="DISTANCE").reshape(n, count)
    sky = ((t > 80) * np.clip(.97+zz*1.46, 0, 1)).mean(1)
    t = np.minimum(t, 12)
    # Three physical radii. Feet and the base of a cupboard retain a deeper
    # contact shadow than objects suspended on slender supports.
    if floor:
        ao = (.33/(1+(t/.095)**2) + .36/(1+(t/.53)**2) + .31/(1+(t/1.65)**2)).mean(1)
    else:
        ao = (.45/(1+(t/.245)**2) + .55/(1+(t/1.25)**2)).mean(1)
    del src, t, angle, d
    # Each probe tests the nearest lights against the real walls, soffits
    # and furniture. The lamp field is smoothed separately before use.
    lamps = np.zeros(n, np.float32)
    for h, lights, tree in beds:
        mask = (p[:, 2] < h) & (p[:, 2] > h-15)
        if not mask.any():
            continue
        part, k = p[mask], min(16, len(lights))
        dist, indices = tree.query(part, k=k)
        item = lights[indices.reshape(-1, k)]
        rays = np.ascontiguousarray(item[:, :, :3] - part[:, None, :])
        r2 = np.einsum("ijk,ijk->ij", rays, rays)
        down = np.maximum(0., rays[:, :, 2]/np.sqrt(r2+.0001))
        energy = item[:, :, 3]*(.24+.76*down)*down/(1.+r2)
        take = (energy > .002) & (dist.reshape(-1,k) < 14)
        if not take.any():
            continue
        src = np.broadcast_to(part[:, None, :], rays.shape)[take]
        t = scene.run(src, rays[take], query="DISTANCE")
        valid = np.zeros(energy.shape, bool)
        valid[take] = t >= .999
        lamps[mask] += np.sum(energy * valid, axis=1)
    return np.column_stack((ao, sky, lamps))


def field(data, spp, floor=None):
    if floor is None:
        size = (NZ, NY, NX)
    else:
        size = (DEPTH if floor < 2 else SHORT, WIDTH)
    rng = np.random.default_rng(314 if floor is None else 500+floor)
    out = np.zeros((np.prod(size), 3), np.float32)
    chunk = max(1024, min(16384, 490000//spp))
    traced = 0
    for first in range(0, len(out), chunk):
        indices = np.arange(first, min(first+chunk, len(out)))
        grid = np.column_stack(np.unravel_index(indices, size)[::-1]).astype(np.float32)
        if floor is None:
            p = ORIGIN + (grid+.5)*.25
        else:
            p = np.empty((len(grid), 3), np.float32)
            p[:, :2] = ORIGIN[:2] + (grid+.5)/22
            p[:, 2] = LEVELS[floor]+.014
        mask = active(p)
        if np.any(mask):
            out[indices[mask]] = shadows(data, p[mask], spp, floor is not None, rng)
            traced += mask.sum()
        if first and first % (chunk*56) == 0:
            report("volume" if floor is None else f"plan {floor}", round(first/len(out)*100), "%", traced)
    report("finished", size, traced, "probes")
    return out.reshape(*size, 3)


def trace(args):
    data = parse_scene(args.work)
    np.save(args.work/"lamps.npy", data[1])
    for i in [None, 0, 1, 2, 3]:
        name = args.work/("probes.npy" if i is None else f"plan{i}.npy")
        if args.resume and name.exists():
            continue
        np.save(name, field(data, args.rays, i))

def shade(raw, floor):
    ao, sky, lamps = raw[..., 0], raw[..., 1], raw[..., 2]
    # Treat occlusion, the direction-independent diffuse fill and incoming
    # daylight separately. A broad blur approximates inter-reflection in this
    # pale building. Never blur a chair foot as widely as a skylight.
    occlusion = gaussian_filter(ao, .64 if floor else .43)
    light = gaussian_filter(lamps, 2.04 if floor else .71)
    bounced = gaussian_filter(lamps, 13 if floor else 2.5)
    direct = gaussian_filter(sky, 3.3 if floor else .92)
    indirect = gaussian_filter(sky, 16.5 if floor else 3.3)
    visible = 1 - np.exp(-4.2*direct)
    daylight = np.clip(visible*.7 + .88*np.sqrt(indirect), 0, 1)
    if floor:
        light = .74*light+.26*gaussian_filter(lamps, .75)
        fill = .862 + .192*(1-np.exp(-1.9*light)) + .068*(1-np.exp(-2*bounced))
        fill *= 1 - np.minimum(.67, .78*occlusion + .16*gaussian_filter(ao, 3.45))
    else:
        fill = .934 + .195*(1-np.exp(-1.88*light)) + .082*(1-np.exp(-2*bounced))
        fill *= 1 - np.minimum(.64, .79*np.maximum(0, occlusion-.154))
    return np.stack((fill,daylight), axis=-1)


def half(page):
    h,w,n = page.shape
    return page.reshape(h//2,2,w//2,2,n).mean((1,3))


def encode(lit):
    # Store *deltas*, one plane at a time. A small quantisation step is
    # enough for light. No colour imagery is stored in either plane.
    fill = np.clip(np.rint((lit[..., 0]-.26)*144), 0, 255).astype(np.uint8)
    day = np.clip(np.rint(lit[..., 1]*92), 0, 255).astype(np.uint8)
    return np.stack((fill, day), axis=-1)


def luminaires(path):
    # Half-resolution projection used only by the glossy floor lobe.
    raw = np.fromfile(path/"surfaces.f32","<f4").reshape(-1,10)
    code = raw[:,9]
    masks = np.zeros(((DEPTH+SHORT)//2, WIDTH), np.float32)
    def project(pt):
        x,y,z = pt
        # The attic track and the fan above the stair are in different
        # ceiling voids even where their vertical coordinates coincide.
        level = 0 if z < -4.47 else 1 if z < .42 or y > 29.6 else 3 if z > 3.8 and y < 13.58 else 2
        u,v = np.rint((pt[:2]-ORIGIN[:2])*11-.5).astype(int)
        if not (0 <= u < WIDTH//2 and 0 <= v < (DEPTH if level<2 else SHORT)//2):
            return None
        return int(u+(level%2)*WIDTH//2), int(v+(level>=2)*DEPTH//2)
    for tag in [53,55]:
        for p in np.unique(raw[code == tag, 6:9], axis=0):
            pos = project(p)
            if pos is not None:
                u,v = pos
                masks[v,u] = 8
    for pair in raw[code == 54,:9].reshape(-1,6,3):
        a,b = project(pair.min(0)),project(pair.max(0))
        if a is not None and b is not None:
            masks[a[1]:b[1]+1,a[0]:b[0]+1] = 2.9
    sharp = gaussian_filter(masks,1.19)
    glow = gaussian_filter(masks,3.29)
    return np.clip(sharp*.71+glow*.61,0,1)[...,None]


def write_table(path, pages):
    packed = bytearray()
    for fields in pages:
        values = np.ascontiguousarray(fields.transpose(2,0,1))
        values[:,:,1:] -= values[:,:,:-1]
        packed.extend(values.tobytes())
    path.write_bytes(gzip.compress(packed,compresslevel=8,mtime=0))
    report(path, len(packed), "bytes decoded,", path.stat().st_size, "on disk")


def prepare(args):
    vol = shade(np.load(args.work/"probes.npy"),False)
    vol = vol.reshape(8,11,NY,NX,2).transpose(0,2,1,3,4).reshape(8*NY,11*NX,2)
    plans = np.empty((DEPTH+SHORT,2*WIDTH,2),np.float32)
    for i in range(4):
        page = shade(np.load(args.work/f"plan{i}.npy"),True)
        x,y = WIDTH*(i%2), DEPTH*(i//2)
        plans[y:y+page.shape[0], x:x+WIDTH] = page
    lights = luminaires(args.work)
    args.dest.mkdir(exist_ok=True,parents=True)
    for variant in ["detail","lite"]:
        low = variant == "lite"
        arrays = [half(x) if low else x for x in (vol,plans,lights)]
        write_table(args.dest/f"taki-irradiance-{variant}.bin",
                    [encode(arrays[0]),encode(arrays[1]),np.rint(arrays[2]*96).astype(np.uint8)])


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("work", type=Path, nargs="?", default=Path("out/plaza-light"))
    ap.add_argument("--dest", type=Path, default=Path("public/map-3d"))
    ap.add_argument("--resume", action="store_true")
    ap.add_argument("--rays", type=int, default=128)
    ap.add_argument("--skip-trace", action="store_true")
    opts = ap.parse_args()
    if not opts.skip_trace:
        trace(opts)
    prepare(opts)
