import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";
import clip from "polygon-clipping";
import sharp from "sharp";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { burnsGround, detailView, parseFeatures, prepareBridge } from "../campus-sns/campus3dFeatures.js";
import { buildMesh, worldOf } from "../campus-sns/campus3dMesh.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { dem } from "../campus-sns/campusDem.js";

// Metres along and across W5, aligned to the north wall in the survey.
const angle = 17.5 * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
const xy = (along, across) => [-75 + along * c - across * s, 160 + along * s + across * c];
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < .04, `${actual} vs ${expected}`);

test("Tsubame Terrace follows the rear slab and joins the entrance, steps and switchback", async t => {
  // Bridge heights are offsets from the terrain at each vertex, including both landings.
  const dir = new URL("../public/map-dem/15/", import.meta.url);
  for (const x of readdirSync(dir)) {
    for (const file of readdirSync(new URL(x + "/", dir))) {
      const { data, info } = await sharp(fileURLToPath(new URL(x + "/" + file, dir))).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const z = new Float32Array(info.width * info.height);
      for (let i = 0; i < z.length; i++) {
        const j = i * info.channels;
        z[i] = data[j] * 256 + data[j + 1] + data[j + 2] / 256 - 32768;
      }
      dem.tiles.set(x + "/" + file.replace(/\.png$/, ""), z);
    }
  }
  t.after(() => { dem.setBurns([]); dem.tiles.clear(); });
  const source = JSON.parse(readFileSync(new URL("../public/map-3d/features.json", import.meta.url)));
  const all = detailView(parseFeatures(source), { detail: true, level: "all" });
  assert.ok(!all.some(q=>/^film-deck-light-/.test(q.id)), "legacy exterior lights overlap the measured posts");
  dem.setBurns(all.filter(burnsGround));
  const groundAt = p => dem.groundAt(p);
  const features = all.filter(f => /^(w5-|w5r-|cr2n?-)/.test(f.id));
  const decks = features.filter(f => f.type === "bridge" && f.surface !== "rail").map(f => prepareBridge(f, groundAt));
  const world = walkWorld({ data: { buildings: [] }, features, groundAt, surfaceAt: p => dem.surfaceAt(p), decks, digs: dem.digs });
  const mesh = buildMesh(features, { groundAt, pal: PALETTES.light, clip });
  const rendered = p => raycastMesh(mesh, { o: [...worldOf(p), 35.38], d: [0, 0, -2] }, ["floors"]);

  // The 2023 rear beam and the completed building share a straight outer edge.
  for (const [along, across, z] of [[26, 12.2, 34.65], [33, 16.0, 34.65], [42, 13.4, 34.65], [46.8, 14, 34.65],
    // IMG_1488 35.167, 35.800 and 37.000 show straight nosings up to
    // the rail. The old probes now land on the high plane. Check both
    // treads at three depths as well as the original five positions.
    ...[8.11,13.40,16.11].flatMap(t=>[[46.78,t,34.65],[47.05,t,34.77],[47.38,t,34.88],[47.64,t,35.00]]),
    [48.66, 13.4, 35.00], [49.16, 13.4, 35.00], [50, 13.4, 35.00], [48.1, 4.91, 34.855], [48.1, 8.38, 35.00]]) {
    const p = xy(along, across), hit = rendered(p);
    assert.ok(hit, `missing surface at ${along}, ${across}`);
    near(35.38 - 2 * hit.t, z);
    near(world.floorBelow(...p, 35.38).z, z);
  }
  for (const p of [[24.4, 14.2], [32, 17.42], [49.62, 20.28], [55, 18.27]].map(v => xy(...v))) {
    assert.equal(rendered(p), null);
    assert.ok(world.floorBelow(...p, 35.38).z < 33.5);
  }
  for (const [a, b, z] of [[25.09, 14, 34.65], [32, 16.5, 34.65], [48.4, 16.5, 34.65], [57.4, 16.5, 35.00], [60.47, 8.2, 35.00]]) {
    assert.ok(world.blocked(...xy(a, b), z));
  }
  near(world.floorBelow(...xy(22, 14.7), 30).z, 25.8);

  // Close to either edge of the ramp, the walker used to climb the
  // adjacent stair before reaching the incline. Test both directions.
  for (const s of [47.81, 48.12, 48.47, 48.65]) for (const dir of [1, -1]) {
    const y0 = dir > 0 ? .91 : 8.38, dy = dir * (8.38 - .91) / 100;
    let [x, y] = xy(s, y0), floor = world.floorBelow(x, y, 35.38);
    for (let i = 1; i <= 100; i++) {
      const prev = floor.z, t = y0 + i * dy;
      const [tx, ty] = xy(s, t);
      ({ x, y, floor } = world.move(x, y, floor.z, tx - x, ty - y, { deck: floor.deck }));
      assert.ok(Math.abs(prev - floor.z) < .011 && Math.hypot(x - tx, y - ty) < .01, `lip at ${s}, ${t}`);
      const expected = 34.65 + .35 * Math.max(0, Math.min(1, (t - 1.587) / 5.665));
      assert.ok(Math.abs(floor.z - expected) < .011, `off ramp at ${s}, ${t}`);
    }
  }

  // The shared corner in IMG_1488 42.733 and IMG_1375 274.333–278.367.
  // Probe both faces of the moved return, plus the former stop line.
  for(const [t,h] of [[-3.20,34.49],[-1.97,35.00]]){
    assert.ok(!world.blocked(...xy(51.24,t),h));
    assert.ok(!world.blocked(...xy(52.12,t),h));
    assert.ok(world.blocked(...xy(52.51,t),h));
  }
  for(const s of [59.38,59.614,59.946])assert.ok(world.blocked(...xy(s,-1.997),35));
  const forms=features.find(q=>q.id==="w5-2f-floor").walls.filter(w=>w.diningForm);
  assert.equal(forms.length,4);
  for(const [x,t] of [[49.645,1.664],[49.631,-1.879],[49.026,5.742]]){
    const p=xy(x,t);
    assert.ok(world.blocked(...p,35.00));
    assert.ok(!world.surfacesAt(...p).some(q=>q.z>35.15&&q.z<35.45),"standing on a lamp");
  }
  const ramp=features.find(q=>q.id==="w5r-ramp");
  for(const t of [2,7.5,12.35]){
    for(const s of [61.39,63.35,65.30]){
      const p=xy(s,t);
      assert.ok(world.blocked(...p,world.floorBelow(...p,35.38).z));
    }
    for(const s of [62.34,62.53,64.35]){
      const p=xy(s,t);
      assert.ok(!world.blocked(...p,world.floorBelow(...p,35.38).z));
    }
  }
  assert.equal(ramp.profile.coords.length,8);
  const marks=features.filter(q=>q.id.startsWith("w5r-tac-"));
  assert.equal(marks.length,4);
  for(const [s,t,h] of [[64.35,-4.10,33.40],[64.35,13.06,34.273],[62.34,13.06,34.273],[62.34,-.36,35]]){
    for(const dx of [-.55,0,.55])near(world.floorBelow(...xy(s+dx,t),35.38).z,h);
  }
  const routes = [
    // Both single sliders have a clear centre at t=.755 (1375 127.433,
    // 1078 133.433). Keep the outer landing and rear route unchanged.
    [[39.4, .755], [41.7, .755], [44.14, .755], [46.03, 1.49], [46.03, 12.05], [44.2, 14.45], [26.2, 14.45]],
    [[46.11, 13.42], [47.54, 13.42], [50.6, 13.42]],
    [[46.11, .14], [50.46, .14]],
    [[45.8, 1.43], [48.07, 1.43], [48.07, 8.24], [50.5, 8.24]],
    ...[50.12,50.40,50.70,50.94,51.24,51.7,52.12,52.35].map(s=>[[s,-3.70],[s,-.75],[52.73,-.75]]),
    [[52.4, -.68], [62.34, -.68], [62.34, 13.59], [64.35, 13.59], [64.35, -4.10], [65.98, -4.1], [67.75, -4.58]],
  ];
  for (const route of routes) for (const path of [route, [...route].reverse()]) {
    let [x, y] = xy(...path[0]), floor = world.floorBelow(x, y, 35.43);
    for (const point of path.slice(1)) {
      const [qx, qy] = xy(...point), dx = qx - x, dy = qy - y;
      const n = Math.ceil(Math.hypot(dx, dy) / .07);
      for (let i = 0; i < n; i++) {
        const last=floor.z;
        ({ x, y, floor } = world.move(x, y, floor.z, dx / n, dy / n, { deck: floor.deck }));
        const maxRise=route===routes.at(-1)?.018:.16;
        assert.ok(Math.abs(floor.z-last)<=maxRise,"jump on route to "+point);
        assert.ok(floor.z >= 33.35 && floor.z <= 35.04, `lost deck towards ${point}`);
      }
      assert.ok(Math.hypot(qx - x, qy - y) < .14, `cannot reach ${point} from ${path[0]}`);
    }
  }
});
