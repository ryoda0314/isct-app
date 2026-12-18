"""Trace W5's own 3D furniture and luminaires, with the same contact
and sky visibility estimator as Taki. Run from the repository root:
  node scripts/ookayama/w5-scene.mjs
  python scripts/ookayama/w5_light.py
Requires NumPy, SciPy, OpenCV, embreex. The two stored fields are scalar
irradiances. The renderer adds reflected highlights based on the current eye.
"""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np
from embreex.mesh_construction import TriangleMesh
from embreex.rtcore_scene import EmbreeScene
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

from plaza_light import report, shadows, half, write_table


# In metres, relative to the W5 grid. Keep the upper and lower-floor
# images in one RG texture, within the WebGL minimum dimension of 2048.
FLOORS = {
    "floor": ((720, 2016), 24, (-24, -12)),
    "dining": ((408, 2016), 48, (1.75, -9.5)),
    "patio": ((1440, 1008), 48, (41.75, -12)),
    "supper": ((300, 1008), 24, (-5, -1.25)),
}


def floor_height(steps, shape, density, origin):
    height = np.zeros(shape, np.float32)
    for step in sorted(steps, key=lambda k: k["z"]):
        xy = (np.array(step["ring"]) - origin)*density - .5
        cv2.fillPoly(height, [np.rint(xy * 16).astype(np.int32)], step["z"], shift=4)
    return height


def trace(work, samples):
    plan = json.loads((work / "plan.json").read_text("utf-8"))
    lights = np.array(plan["lamps"], dtype=np.float32)
    mesh = np.fromfile(work / "mesh.f32", "<f4").reshape(-1, 3, 3)
    scene = EmbreeScene()
    TriangleMesh(scene, mesh)
    beds = [(4.32, lights, cKDTree(lights[:, :3]))]
    report(len(mesh), "triangles,", len(lights), "lamp samples")
    # At each horizontal sample, shade the visible finish. The sunken
    # south floor is open through a slab cut, stairs overlap in plan.
    for name in ["volume", *FLOORS]:
        if name == "supper":
            # The belt stanchions and the shorter ranks move together.
            mesh = np.fromfile(work / "supper.f32", "<f4").reshape(-1, 3, 3)
            scene = EmbreeScene()
            TriangleMesh(scene, mesh)
        data = scene, None, beds
        floor = name in FLOORS
        if floor:
            shape, density, origin = FLOORS[name]
            height = floor_height(plan["steps"], shape, density, origin)
        else:
            shape = (24, 120, 320)
        points = np.prod(shape)
        channels = np.zeros((points, 3), np.float32)
        rng = np.random.default_rng(1078 + int(floor))
        chunk = min(14336, 510000 // samples)
        for start in range(0, points, chunk):
            indices = np.arange(start, min(points, start+chunk))
            grid = np.column_stack(np.unravel_index(indices, shape)[::-1]).astype(np.float32)
            if floor:
                p = np.empty((len(grid), 3), np.float32)
                p[:, :2] = (grid+.5)/density + origin
                p[:, 2] = height.flat[indices] + .011
            else:
                p = (grid+.5)*.2 - np.array([20, 12, .6], np.float32)
            channels[indices] = shadows(data, p, samples, floor, rng)
            if start % (chunk*10) == 0:
                report(name, round(100*start/points), "%")
        np.save(work / f"{name}.npy", channels.reshape(*shape, 3))
        report(name, "AO sky lamps", np.percentile(channels, [10, 50, 90], axis=0).round(3))


# Surface probes for the mini-shop occupy two rows of sixteen slices
# in the second texture. Floor density matches the chair shadows above.
SHOP = {
    "shop_body": (32, 96, 120),
    "shop_floor": (384, 480),
}


def trace_shop(work, samples):
    plan = json.loads((work / "plan.json").read_text("utf-8"))
    lights = np.array(plan["shop"], np.float32)
    mesh = np.fromfile(work / "shop.f32", "<f4").reshape(-1, 3, 3)
    scene = EmbreeScene()
    TriangleMesh(scene, mesh)
    data = scene, None, [(3.16, lights, cKDTree(lights[:, :3]))]
    rng = np.random.default_rng(1375)
    for name, shape in SHOP.items():
        total = np.prod(shape)
        chunk = min(14336, 510000 // samples)
        floor = name == "shop_floor"
        channels = np.empty((total, 3), np.float32)
        for start in range(0, total, chunk):
            ix = np.arange(start, min(total, start + chunk))
            grid = np.column_stack(np.unravel_index(ix, shape)[::-1]).astype(np.float32)
            p = np.empty((len(grid), 3), np.float32)
            p[:, :2] = (grid[:, :2] + .5)/(48 if floor else 12) + (39., -7.6)
            p[:, 2] = .044 if floor else (grid[:, 2] + .5)*.1
            channels[ix] = shadows(data, p, samples, floor, rng)
        np.save(work / f"{name}.npy", channels.reshape(*shape, 3))
        report(name, "AO sky lamps", np.percentile(channels, [10, 50, 90], axis=0).round(3))


def store_light(work):
    result = []
    for name in SHOP:
        floor = name == "shop_floor"
        ao, sky, lamps = np.moveaxis(np.load(work / f"{name}.npy"), -1, 0)
        aperture = gaussian_filter(sky, 5 if floor else 1.1)
        small = gaussian_filter(ao, .62 if floor else .73)
        mean = gaussian_filter(ao, 4.3 if floor else 1.9)
        # Surface samples use a hemisphere. Volume probes have a full
        # sphere, with a significant fraction of rays hitting the object.
        occ = .769*small+.231*mean
        occ = np.clip(occ if floor else 1.53*(occ-.23), 0., .84)
        level = gaussian_filter(lamps, .91 if floor else .826)
        bounce = gaussian_filter(lamps, 8.4 if floor else 2.28)
        gain = .559+.263*(1-np.exp(-1.61*level))+.185*(1-np.exp(-1.20*bounce))
        gain = gain*(1-.725*occ)
        ambient = .445*np.sqrt(aperture)+.32*(1.-occ)
        values = np.stack([gain, ambient], -1)
        report(name, "light, sky", np.percentile(values.reshape(-1, 2), [10, 50, 90], axis=0).round(3))
        if floor:
            result.append(np.hstack(np.vsplit(values, 4)))
        else:
            result.append(values.reshape(2, 16, 96, 120, 2).transpose(0, 2, 1, 3, 4).reshape(192, 1920, 2))
    return np.vstack(result)


def patio_spots(work, x, y, night, contact, direct, bounce):
    """Oblique shadows in IMG_1078, 146.433, 148.667 and 150.267.

    Preserve the slots in the pressed metal tables. Ceiling bounce alone
    fills the narrow shadows under them. Take four samples of each of the
    two brighter downlights directly on the low deck. The result replaces
    the corresponding energy in the floor field, with no new runtime pass.
    """
    plan = json.loads((work / "plan.json").read_text("utf-8"))
    lights = sorted([p for p in plan["lamps"] if abs(p[0]-44.616) < .01 and p[2] > 2.9],
                    key=lambda p: p[1])
    if len(lights) != 5:
        raise ValueError("Expected five lights above the outdoor tables")
    ramp = lambda t: np.clip(t, 0, 1)
    mask = ramp((x-43.29)*3)*ramp((48.8-x)*.54)*ramp((-3.51-y)*2.3)
    sel = mask > 0
    floor = floor_height(plan["steps"], *FLOORS["patio"])
    src = np.column_stack((x[sel], y[sel], floor[sel]+.011))
    scene = EmbreeScene()
    triangles = np.fromfile(work / "mesh.f32", "<f4").reshape(-1, 3, 3)
    TriangleMesh(scene, triangles)
    main = np.zeros_like(floor)
    for lamp, intensity in [(lights[0], 1.0), (lights[2], .39)]:
        d = np.array(lamp[:3], np.float32)-src
        # The shallower rays of the outer light graze the backs of the
        # chairs. Treat the diffuse lens as a small disk, not a pinhole.
        visibility = np.zeros(len(src), np.float32)
        for a, b in [(.043, 0), (-.043, 0), (0, .043), (0, -.043)]:
            ray = d+np.array([a, b, 0], np.float32)
            visibility += .25*(scene.run(src, ray, query="DISTANCE") >= .999)
        r2 = (d[:, :2]**2).sum(1)
        main[sel] += intensity * visibility/(1.+.077*r2)
    main = gaussian_filter(main, .34)
    reflected = .105+.154*(1.-np.exp(-2.12*bounce))+.192*direct
    lit = (.956*main+reflected)*contact
    return night*(1.-mask)+lit*mask


def shade(work, name):
    ao, sky, lamps = np.moveaxis(np.load(work / f"{name}.npy"), -1, 0)
    floor = name in FLOORS
    sy, sx = np.indices(ao.shape[-2:], dtype=np.float32)
    _, density, origin = FLOORS.get(name, (None, 5, (-20, -12)))
    x = (sx+.5)/density + origin[0]
    y = (sy+.5)/density + origin[1]
    # West counter and stair lobbies stay lit. On the window side of the
    # guard north of the sunken tables the late shift switches off one bank.
    ramp = lambda t: np.clip(t, 0, 1)
    strip = ramp((3.18-y)/3.7)
    lobby = ramp((x-23)/4) * ramp((6.3-abs(y))/3.5)
    vestibule = ramp((-x+3)/6) * ramp((3.3-y)/4)
    lit = np.maximum.reduce([strip, lobby, vestibule])
    open_air = np.maximum.reduce([ramp((x-43)/.55), ramp((-9.48-y)*2.5), ramp((y-11.45)*2.5)])
    if floor:
        # Two scales retain shadows of individual feet. A small amount of
        # direct light sharpens the long shadows behind the legs.
        scale = density / 24
        direct = .84*gaussian_filter(lamps, .25*scale) + .16*gaussian_filter(lamps, 1.12*scale)
        bounce = gaussian_filter(lamps, 12*scale)
        occl = .64*gaussian_filter(ao, .48*scale) + .35*gaussian_filter(ao, 2.62*scale)
        shade = 1.-np.minimum(.66, occl*.83)
    else:
        direct = gaussian_filter(lamps, .75)
        bounce = gaussian_filter(lamps, 2.39)
        shade = 1.-np.clip(.60*(gaussian_filter(ao, .61)-.184), 0, .51)
    # Scalar ceiling fill and local contributions. Day uses a separate
    # diffuse sky channel. Its minimum includes the overhead day circuit.
    fill = (.268+.405*lit)*(1-.61*open_air)
    if not floor:
        level = (np.arange(24, dtype=np.float32)+.5)*.2-.6
        fill = fill + ramp((level[:, None, None]-1)/2)*(.245+.026*lit)
    # Favour direct illumination between the opposing rows of pendant
    # lamps. Behind a chair the next lamp casts a second, fainter shadow.
    split = ramp((-1.5-y)/1.2)*ramp((x-2.)/3)*ramp((44-x)/2)*ramp((y+9.48)*3)
    if floor:
        fill -= .158*split
        gain = (.388+.229*split)*(1-np.exp(-3.24*direct)) + .103*(1-np.exp(-2.9*bounce))
    else:
        gain = .224*(1-np.exp(-3.65*direct)) + .146*(1-np.exp(-3.1*bounce))
    night = (fill+gain)*shade
    sky_window = np.sqrt(gaussian_filter(sky, 7.8 if floor else 1.43))
    exterior = np.minimum(1, 1.73*sky_window)
    sun = (.301+.317*(1-lit)+.17*exterior+.165*open_air)*shade
    if floor:
        apron = ramp((x-43.28)/.23)*ramp((46.82-x)/1.24)
        exterior_lux = (.18+.32*apron+.18*lit*(1-open_air)+.16*ramp((46-x)*.67))
        exterior_lux += .714*(1-np.exp(-1.49*direct)) + .15*(1-np.exp(-1.7*bounce))
        if name == "patio":
            exterior_lux = patio_spots(work, x, y, exterior_lux*shade, shade, direct, bounce)
        else:
            exterior_lux = exterior_lux*shade
        night = night*(1-open_air)+exterior_lux*open_air
        sun = sun*(1-open_air)+(.554+.306*exterior)*shade*open_air
    out = np.stack((night, sun), -1)
    report(name, "night/day", np.percentile(out.reshape(-1, 2), [10, 50, 90], axis=0).round(3))
    return out


def pack(work, dest):
    vol = shade(work, "volume").reshape(4, 6, 120, 320, 2)
    volume = vol.transpose(0, 2, 1, 3, 4).reshape(480, 1920, 2)
    volume = np.vstack([volume, store_light(work)])
    # Each half of the two tall fields occupies one side of a 2016-wide
    # region so even the full atlas fits in a WebGL 2 minimum texture.
    rows = []
    for name in FLOORS:
        page = shade(work, name)
        rows.append(np.hstack(np.vsplit(page,2)) if page.shape[1]==1008 else page)
    floor = np.vstack(rows)
    dest.mkdir(exist_ok=True, parents=True)
    for size in ["lite", "detail"]:
        # Downsample horizontal coordinates only, never floors or height slices.
        grids = [half(q) if size == "lite" else q for q in (floor, volume)]
        pages = [np.clip(np.rint(q*170), 0, 255).astype(np.uint8) for q in grids]
        write_table(dest / f"w5-dining-{size}.bin", pages)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--work", type=Path, default=Path("out/w5-light"))
    cli.add_argument("--dest", type=Path, default=Path("public/map-3d"))
    cli.add_argument("--samples", type=int, default=64)
    cli.add_argument("--pack-only", action="store_true")
    cli.add_argument("--shop-only", action="store_true")
    args = cli.parse_args()
    if not args.pack_only:
        if not args.shop_only:
            trace(args.work, args.samples)
        trace_shop(args.work, args.samples)
    pack(args.work, args.dest)
