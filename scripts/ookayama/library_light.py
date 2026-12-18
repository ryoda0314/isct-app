"""Precompute lighting for the actual library furniture and architecture.

From the repository root:
  node scripts/ookayama/library-scene.mjs
  python scripts/ookayama/library_light.py

Requires NumPy, SciPy, embreex and OpenCV. Only scalar measurements are
shipped. R stores the contribution of the interior after occlusion and
G the contribution from outdoors. No colour data comes from a camera.
"""
import argparse
import json
import math
from pathlib import Path

import cv2
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from embreex.mesh_construction import TriangleMesh
from embreex.rtcore_scene import EmbreeScene

from plaza_light import shadows, encode, write_table, half, report


# Floor and volume pages use the same horizontal limits. Never allow the
# low-resolution view to mix neighbouring stories in the mip chain.
# origin, voxel size, resolution, columns, plan scale, levels
GRIDS = {
    "wing": ((-1, -1, -.2), (.2, .2, .2), (224, 96, 64), 8, 25, ["1F", "2F", "3F"]),
    "b1": ((-33.6, -18, -4.75), (.28, .28, .25), (240, 300, 40), 8, 20, ["B1"]),
    "b2": ((-33.6, -18, -8.25), (.28, .28, .25), (240, 300, 16), 8, 20, ["B2"]),
}


def footprint(xyz, tag, z):
    # Intersect narrow metal tubes, pedestal plates and timber legs with
    # a horizontal plane 16 mm above the floor. A long, grazing wall
    # already casts a full shadow in the hemisphere pass.
    clip = z + .016
    height = xyz[..., 2]
    hits = ((height.min(1) < clip) & (height.max(1) >= clip)
            & (tag >= 84) & (tag <= 94))
    face = xyz[hits]
    if not face.size:
        return np.empty((0, 2, 2))
    a = face.reshape(-1, 3)
    b = np.roll(face, -1, axis=1).reshape(-1, 3)
    cut = (a[:, 2] < clip) != (b[:, 2] < clip)
    a, d = a[cut], b[cut]-a[cut]
    s = a[:, :2] + d[:, :2]*((clip-a[:, 2])/d[:, 2])[:, None]
    segments = s.reshape(-1, 2, 2)
    return segments[np.linalg.norm(segments[:, 1]-segments[:, 0], axis=1) < .196]


def contacts(page, segments, key):
    if not segments.size:
        return
    origin, _, _, _, scale, _ = GRIDS[key]
    h, w = page.shape[:2]
    # Rasterise the section at four times the resolution of the atlas
    # before filtering. This preserves the foot of an 18 mm diameter
    # chair leg even when the phone atlas uses an 8 cm sample pitch.
    factor = 4
    px = scale * factor
    shape = h*factor, w*factor
    plane = np.full(shape, 255, np.uint8)
    paths = np.rint(((segments-origin[:2])*px-.5)*16).astype(np.int32)
    cv2.polylines(plane, list(paths), False, 0, 1, shift=4)
    distance = cv2.distanceTransform(plane, cv2.DIST_L2, 3)
    distance /= px
    small = cv2.resize(distance, (w, h), interpolation=cv2.INTER_AREA)
    shadow = .286*np.exp(-np.square(small/.034))+.086*np.exp(-np.square(small/.084))
    page *= (1-shadow[..., None])


def well_shadows(image, scene, z):
    """Extra directional component below the tall light well on B2.

    At 564.63, 565.73, 566.17 and 567.37 s the dark edge under the maple
    desk stays near the feet as the view moves. A short upward cone
    gives that footprint without assuming a rug under every chair.
    This samples the exported geometry, including the backs of chairs
    tucked below the worktop. The shape of the well is fixed to the piers.
    """
    origin, _, _, _, scale, _ = GRIDS["b2"]
    x0, y0 = np.floor((np.array([18.34, -8.06])-origin[:2])*scale).astype(int)
    x1, y1 = np.ceil((np.array([24.23, 13.21])-origin[:2])*scale).astype(int)
    y, x = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    x = origin[0]+(x+.5)/scale
    y = origin[1]+(y+.5)/scale
    points = np.column_stack([x.ravel(), y.ravel(), np.full(x.size, z+.012, np.float32)])
    shadow = np.zeros(len(points), np.float32)
    # A narrow and a broader lobe. Limit the distance to the reading
    # furniture. The regular light pass already samples the overhead
    # soffit, both stair flights, and the surrounding room.
    for i in range(24):
        a = 2.39996323*i
        radius = (.038 if i < 16 else .17)*np.sqrt((i % 8+.5)/8)
        v = [.026+radius*np.cos(a), radius*np.sin(a), 1.]
        directions = np.empty_like(points)
        directions[:] = v
        d = scene.run(points, directions, query="DISTANCE")
        shadow += np.clip((1.84-d)/.8, 0., 1.)
    shadow = gaussian_filter(shadow.reshape(x.shape)/24, .455)
    width = np.minimum(np.minimum(x-18.4, 24.2-x), np.minimum(y+8., 13.15-y))
    strength = np.clip(width/.94, 0., 1.)
    image[y0:y1, x0:x1] *= (1-strength*.463*shadow)[..., None]


def lighting(path, key):
    raw = np.fromfile(path / "surfaces.f32", "<f4").reshape(-1, 10)
    meta = json.loads((path / "plans.json").read_text(encoding="utf-8"))
    grid = GRIDS[key]
    info = {p["level"]: p for p in meta["plan"] if p["level"] in grid[-1]}
    # The acute wing is nearly orthogonal to the main stacks. Put the
    # lattice in its local axes for better sampling along the windows.
    basis = meta["mapping"]
    t = np.array(basis["origin"])
    mat = np.array([[basis["cos"], -basis["sin"]], [basis["sin"], basis["cos"]]])

    def local(p):
        if key == "wing":
            p[..., :2] = (p[..., :2] - t) @ mat
        return p

    scene = EmbreeScene()
    xyz = np.ascontiguousarray(raw[:, :9].reshape(-1, 3, 3))
    local(xyz)
    TriangleMesh(scene, xyz)
    for floor in info.values():
        floor["contacts"] = footprint(xyz, raw[:, 9], floor["z"])
    beds = []
    sources_by_level = list(info.values())
    # Both voids are open to B1. Its lights still cast shadows on B2
    # through the curtain of piers, the stringers and the landing.
    if key == "b2":
        sources_by_level += [p for p in meta["plan"] if p["level"] == "B1"]
    for floor in sources_by_level:
        floor["outline"] = local(np.array(floor["foot"], float))
        bulbs = []
        for lamp in floor["lights"]:
            p = local(np.array(lamp["p"]))
            if lamp["type"] == "dlight":
                bulbs.append([*p.mean(0), 1.46])
            else:
                # Interpolate in XYZ, including the rise above the
                # north end of the first basement.
                if len(p) != 4:
                    raise ValueError("a linear fixture must have two ends")
                if np.linalg.norm(p[0]-p[1]) < np.linalg.norm(p[1]-p[2]):
                    p = np.roll(p, 1, axis=0)
                a, b = (p[0]+p[3])/2, (p[1]+p[2])/2
                length = np.linalg.norm(b-a)
                count = max(1, math.ceil(length/.81))
                flux = {"light": 1.93, "task": .294}.get(lamp["type"], 1.69)
                for u in (np.arange(count)+.5)/count:
                    bulbs.append([*(a+(b-a)*u), flux*length/count])
        if not bulbs:
            continue
        sources = np.array(bulbs, np.float32)
        sources[:, 2] -= .055
        report(key, floor["level"], len(sources), "light samples")
        beds.append((sources[:, 2].max(), sources, cKDTree(sources[:, :3])))
    return info, (scene, None, beds)


def domain(shape, polys, scale, origin, pad):
    image = np.zeros(shape, np.uint8)
    for p in polys:
        ring = (p["outline"]-origin[:2])*scale-.5
        cv2.fillPoly(image, [np.rint(ring*16).astype(np.int32)], 1, shift=4)
    return cv2.dilate(image, np.ones((pad*2+1, pad*2+1), np.uint8)).astype(bool)


def trace(key, info, scene, rays, level=None):
    origin, voxel, dim, _, scale, levels = GRIDS[key]
    nx, ny, nz = dim
    floor = level is not None
    if floor:
        nx, ny = round(nx*voxel[0]*scale), round(ny*voxel[1]*scale)
        size = (ny, nx)
        mask = domain(size, [info[level]], scale, origin, 9)
    else:
        size = (nz, ny, nx)
        mask = domain((ny, nx), info.values(), 1/np.array(voxel[:2]), origin, 4)
    rng = np.random.default_rng(23+levels.index(level) if floor else 997)
    flat = np.flatnonzero(mask)
    out = np.zeros((math.prod(size), 3), np.float32)
    step = min(12288, 520000//rays)
    traced = 0
    for iz in range(1 if floor else nz):
        for i in range(0, len(flat), step):
            index = flat[i:i+step]
            q = np.empty((len(index), 3), np.float32)
            q[:, 0] = index % nx
            q[:, 1] = index // nx
            if floor:
                q[:, :2] = (q[:, :2]+.5)/scale + origin[:2]
                q[:, 2] = info[level]["z"]+.011
            else:
                q[:, 2] = iz
                q = np.float32((q+.5)*voxel + origin)
            out[iz*nx*ny+index] = shadows(scene, q, rays, floor, rng)
            traced += len(q)
            if traced % 300000 < len(q):
                report(key, level or "volume", traced, "samples")
    report(key, level or "volume", size, traced, "done")
    return out.reshape(*size, 3)


def radiance(raw, floor):
    ao, sky, lamps = raw[..., 0], raw[..., 1], raw[..., 2]
    # Occlusion at leg and wheel scale. Diffuse bounce and the skylight
    # response may extend much further than these shadows.
    occ = gaussian_filter(ao, .51 if floor else .45)
    light = gaussian_filter(lamps, 1.93 if floor else .68)
    glow = gaussian_filter(lamps, 15.6 if floor else 2.75)
    window = gaussian_filter(sky, 3.1 if floor else .915)
    bounce = gaussian_filter(sky, 19.3 if floor else 3.52)
    sky_light = np.minimum(1., .691*(1-np.exp(-4.59*window))+.997*np.sqrt(bounce))
    if floor:
        light = .74*light + .26*gaussian_filter(lamps, .68)
        fill = .817 + .33*(1-np.exp(-2.34*light)) + .097*(1-np.exp(-1.82*glow))
        fill *= 1-np.minimum(.71, .804*occ+.172*gaussian_filter(ao, 3.41))
    else:
        fill = .819 + .285*(1-np.exp(-2.32*light)) + .116*(1-np.exp(-2.32*glow))
        fill *= 1-np.minimum(.64, .919*np.maximum(0, occ-.155))
    return np.stack((fill, sky_light), axis=-1)


def bake(args, key):
    _, _, (nx, ny, nz), columns, _, levels = GRIDS[key]
    info, scene = lighting(args.work, key)

    def page(level=None):
        file = args.work / f"{key}-{level or 'volume'}.npy"
        if not args.resume or not file.exists():
            np.save(file, trace(key, info, scene, args.rays, level))
        image = radiance(np.load(file), level is not None)
        if level is not None:
            if key == "b2":
                well_shadows(image, scene[0], info[level]["z"])
            contacts(image, info[level]["contacts"], key)
        return image

    vol = page().reshape(nz//columns, columns, ny, nx, 2)
    vol = vol.transpose(0, 2, 1, 3, 4).reshape(-1, columns*nx, 2)
    planes = np.concatenate([page(level) for level in levels], axis=0)
    for img in (vol, planes):
        if any(s % 2 or s > 2048 for s in img.shape[:2]):
            raise ValueError("invalid atlas dimensions")
    args.dest.mkdir(exist_ok=True, parents=True)
    for variant in ["detail", "lite"]:
        pages = [encode(half(a) if variant == "lite" else a) for a in (vol, planes)]
        write_table(args.dest / f"library-{key}-{variant}.bin", pages)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("work", type=Path, nargs="?", default=Path("out/library-light"))
    ap.add_argument("--dest", type=Path, default=Path("public/map-3d"))
    ap.add_argument("--resume", action="store_true")
    ap.add_argument("--rays", type=int, default=128)
    ap.add_argument("--parts", nargs="+", choices=GRIDS, default=list(GRIDS))
    opts = ap.parse_args()
    for part in opts.parts:
        bake(opts, part)
