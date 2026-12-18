import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import sharp from "sharp";
import { burnsGround, detailView, parseFeatures, prepareBridge, stairsPath, toLngLat } from "../campus-sns/campus3dFeatures.js";
import { buildMesh } from "../campus-sns/campus3dMesh.js";
import { paintFeatures } from "../campus-sns/campus3dPaint.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";
import { dem } from "../campus-sns/campusDem.js";

const source = JSON.parse(readFileSync(new URL("../public/map-3d/features.json", import.meta.url)));
const features = detailView(parseFeatures(source), { detail: true });
const groundAt = ll => dem.groundAt(ll);
let world;

before(async () => {
  const dir = new URL("../public/map-dem/15/", import.meta.url);
  for (const x of readdirSync(dir)) {
    for (const file of readdirSync(new URL(x + "/", dir))) {
      const tile = fileURLToPath(new URL(x + "/" + file, dir));
      const { data, info } = await sharp(tile).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const heights = new Float32Array(info.width * info.height);
      for (let i = 0; i < heights.length; i++) {
        const j = i * info.channels;
        heights[i] = data[j] * 256 + data[j + 1] + data[j + 2] / 256 - 32768;
      }
      dem.tiles.set(x + "/" + file.replace(/\.png$/, ""), heights);
    }
  }
  dem.setBurns(features.filter(burnsGround));
  const decks = features.filter(f => f.type === "bridge" && f.surface !== "rail").map(f => prepareBridge(f, groundAt)).filter(Boolean);
  decks.push(...dem.slopes.filter(s => s.f.type === "stairs").map(stairsPath));
  world = walkWorld({ data: { buildings: [] }, features, decks, groundAt, surfaceAt: ll => dem.surfaceAt(ll), digs: dem.digs });
});

after(() => { dem.setBurns([]); dem.tiles.clear(); });

test("the three carriageways follow independent Tokyo ground returns", () => {
  // Tokyo airborne LAS, JGD2011 plane IX, 09LD4655/4656/4665/4666. Street edges were
  // checked against the Tokyo orthophoto and the IMG_1383 / IMG_1376 walking footage.
  // https://www.metro.tokyo.lg.jp/information/press/2024/10/2024103126
  // Medians of withheld 0.65 m ground-class cells. x east, y north, z above sea level (m).
  const returns = [
    [-13.983,157.013,29.726], [-0.964,153.745,30.837], [13.380,149.907,32.036],
    [27.546,149.234,33.239], [43.256,144.575,33.780], [56.238,144.696,33.893], [70.582,143.890,33.844],
    [44.594,153.657,33.826], [38.693,161.418,33.801], [37.377,168.737,33.885],
    [35.604,177.722,34.179], [33.504,186.765,35.488], [26.260,195.378,37.184], [24.352,204.463,37.962],
    [-26.359,60.805,28.098], [-26.976,69.273,28.031], [-25.736,78.260,27.969],
    [-24.386,87.352,28.021], [-19.860,96.681,28.096], [-18.564,105.662,28.189], [-21.240,116.634,28.100],
  ];
  for (const [x,y,z] of returns) {
    const ll = toLngLat([x,y]), model = world.pavedHeight(x,y) ?? dem.surfaceAt(ll);
    assert.ok(Math.abs(model - z) < .09, `road at ${x}, ${y}: measured ${z}, got ${model}`);
  }
});

test("each road can be walked in both directions without a lip at either end", () => {
  const routes = [
    // Follow the curved drive past the last tree pit and the lamp on the grass.
    // IMG_1375 346.933, 348.067, 350.033, 352.067 and 360.000.
    [[78,145],[60,145.2],[42,148.1],[27,150],[14,152],[1,154],[-12,156.2],[-18,155],[-30,150.4],[-47,144.2],[-59.41,138.49],
      [-61.035,137.226],[-70.597,135.621],[-70,137.4]],
    [[42,148.1],[41.5,154.5],[38,165],[34.8,175],[31.5,186],[27.2,199],[23.44,211.64],[17.08,231.8],[10.75,251.89],[9.8,255.1]],
    [[-26.45,64],[-24.2,80],[-21.85,96.5],[-19.65,114],[-21,126],[-19.6,139],[-18,149],[-17.6,155],[-26.6,151.6],[-44,145.2]],
    // Pass between the two west bollards at the north end of the timber ramp.
    [[26.4,125.2],[31.9,124.8],[41.7,124.1],[53.95,122.3],[56.03,135.26],[56.91,141.71],[58,145.3],[51,146.8]],
    [[27.2,198.9],[25.4,205.5],[26.6,209.4],[29.5,209.5],[34.9,192.7]],
  ];
  for (const route of routes) {
    for (const points of [route, [...route].reverse()]) {
      let [x,y] = points[0], floor = world.floorBelow(x,y,groundAt(toLngLat([x,y])) + .4);
      for (const [tx,ty] of points.slice(1)) {
        const count = Math.ceil(Math.hypot(tx-x,ty-y) / .13), dx = (tx-x)/count, dy = (ty-y)/count;
        for (let i = 0; i < count; i++) {
          const next = world.move(x,y,floor.z,dx,dy,{ deck: floor.deck });
          assert.ok(next.floor && Math.abs(next.floor.z - floor.z) < .03, `step at ${x}, ${y}`);
          ({ x, y, floor } = next);
        }
        assert.ok(Math.hypot(x-tx,y-ty) < .06, `obstruction before ${tx}, ${ty}`);
      }
    }
  }
});

test("the visible road meets the deck, with the railway cutting and lower court below", () => {
  const controls = features.filter(f => f.terrainOnly);
  const paint = paintFeatures(controls), mesh = buildMesh(controls, { groundAt });
  assert.equal(paint.surfaces.features.length, 0);
  assert.equal(mesh.count, 0);
  assert.equal(mesh.floors.count, 0);
  const near = (z, target, tolerance) => assert.ok(Math.abs(z - target) < tolerance, `${z} vs ${target}`);
  for (const [x,y] of [[27,150],[24,202],[-26.7,75]]) {
    const ll = toLngLat([x,y]);
    near(dem.surveyGround.burn(x,y,dem.baseAt(ll)), groundAt(ll), .005);
    assert.equal(world.pavedHeight(x,y), null);
  }
  // Here the old West 5 asphalt mesh overlaps the measured ground at its eastern end.
  const join = [-18,154.9], top = world.pavedHeight(...join);
  near(dem.surveyGround.burn(...join,dem.baseAt(toLngLat(join))), top, .04);
  near(world.floorBelow(23.44,211.64,38.5).z, 38.10, .03);
  near(world.floorBelow(10.75,251.89,37).z, 36.42, .03);
  const mid = [17.08,231.8];
  assert.ok(world.floorBelow(...mid,38).z - dem.surfaceAt(toLngLat(mid)) > 3);
  assert.ok(groundAt(toLngLat([-26.7,75])) - groundAt(toLngLat([-32.8,75])) > 4);
});
