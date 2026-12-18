import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import clip from "polygon-clipping";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { doorLeaves, stepDoors } from "../campus-sns/campus3dDoors.js";
import { detailView, parseFeatures, pointInRing, prepareTerrace, signFrame, toXY } from "../campus-sns/campus3dFeatures.js";
import { buildMesh, worldOf } from "../campus-sns/campus3dMesh.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";

const survey = JSON.parse(readFileSync(new URL("../public/map-3d/features.json", import.meta.url)));
const features = detailView(parseFeatures(survey.features.filter(f => f.id.startsWith("s4-"))), { detail: true, level: "all" });
const byId = new Map(features.map(f => [f.id, f]));
const shop = byId.get("s4-7e-1f");
const groundAt = () => 31.9375;
const opts = { groundAt, pal: PALETTES.light, clip };
const mesh = buildMesh(features, opts);
const angle = -7.7 * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
const xy = (along, across) => [along*c - across*s, along*s + across*c];
const along = ([x,y]) => x*c + y*s;

test("the glass canopy and entrance fascia follow the two different storefronts", () => {
  const canopy = buildMesh([byId.get("s4-canopy")], opts);
  const ray = { o: [...worldOf(xy(100.14, -159.77)), groundAt() + 3.2], d: [0,0,1] };
  const hit = raycastMesh(canopy, ray);
  assert.equal(hit?.pass, "glass");
  assert.ok(hit.t > .55 && hit.t < .8);
  const fascia = byId.get("s4-7e-fascia"), frame = signFrame(fascia);
  const ends = [0, fascia.width].map(x => along(frame.at(x,0)[0])).sort((a,b) => a-b);
  const doors = mesh.doors.filter(d => d.motif === "storeStripe").sort((a,b) => along(a.a) - along(b.a));
  assert.deepEqual(doors.map(d => d.kind), ["bi","single"]);
  // Outside, the leaf beside the brick pier slides east, behind the fixed glass.
  assert.ok(along(doors[1].a) > along(doors[1].b));
  assert.ok(ends[0] < along(doors[0].a) && along(doors[0].b) < ends[1]);
  assert.ok(ends[1] < along(doors[1].a) - .7);
  for (const [i, d] of doors.entries()) {
    const open = [0,0], x = (d.a[0]+d.b[0])/2, y = (d.a[1]+d.b[1])/2;
    stepDoors(doors, open, { x,y,z:d.z0+.1 }, 1);
    assert.equal(open[i], 1);
    assert.equal(open[1-i], 0);
    // Green film on both sliding leaves has to clear the same gap as the frames.
    const [ax,ay] = worldOf(d.a), [bx,by] = worldOf(d.b), dx = bx-ax, dy = by-ay;
    function closestStripe(fraction) {
      const { solid } = doorLeaves([d], [fraction]);
      let gap = Infinity;
      for (let v = 0; v < solid.count; v++) {
        if (Math.abs(solid.col[v*4] - .12) > .001 || Math.abs(solid.col[v*4+1] - .46) > .001) continue;
        const t = ((solid.pos[v*3]-ax)*dx + (solid.pos[v*3+1]-ay)*dy)/(dx*dx + dy*dy);
        gap = Math.min(gap, Math.abs(t-.5));
      }
      assert.ok(Number.isFinite(gap));
      return gap;
    }
    assert.ok(closestStripe(0) < .2);
    assert.ok(closestStripe(1) > .48);
    stepDoors(doors, open, null, 2);
    assert.deepEqual(open, [0,0]);
  }
});

test("the west cold wall, south bread wall and separate ATM define the sales floor", () => {
  const inside = (ring, a, b) => pointInRing(...xy(a,b), ring.map(toXY));
  const publicFloor = shop.rooms.find(r => r.finish === "cvs");
  const service = shop.rooms.find(r => r.finish === "concrete");
  for (const p of [[83,-157],[87,-160.65],[93,-163.4]]) assert.ok(inside(publicFloor.coords,...p));
  for (const p of [[79.9,-156],[85,-163.3]]) {
    assert.ok(inside(service.coords,...p));
    assert.ok(!inside(publicFloor.coords,...p));
  }
  const fixture = (kind, a, b) => {
    const item = shop.items.find(it => it.kind === kind && inside(it.coords,a,b));
    assert.ok(item, kind+" at "+[a,b]);
    return item;
  };
  function front(item) {
    const [a,b] = item.coords.map(toXY), edge = [b[0]-a[0],b[1]-a[1]], length = Math.hypot(...edge);
    return [edge[0]/length,edge[1]/length];
  }
  function assertFace(item, dir) {
    const edge = front(item), expected = xy(...dir);
    assert.ok(edge[0]*expected[0]+edge[1]*expected[1] > .995, item.kind+" faces the aisle");
  }
  // The first edge of each fixture is the face seen from the aisle.
  for (const [t, kind, stock] of [[-154.4,"cooler","drinks"],[-157.8,"chiller","rice"],[-160,"chiller","meals"]]) {
    const it = fixture(kind,81.09,t);
    assert.equal(it.stock,stock);
    assertFace(it,[0,1]);
  }
  const bakery = fixture("stack",86.8,-161.95);
  assert.equal(bakery.style,"wallShelf");
  assertFace(bakery,[-1,0]);
  assert.equal(fixture("sdoor",81.707,-162.297).style,"swingWindow");
  assert.equal(fixture("chiller",84.069,-159.455).low,true);
  assert.equal(fixture("crates",85.406,-159.57).style,"cartons");
  const register = fixture("register",88.191,-160.228), atm = fixture("atm",88.493,-161.906);
  assertFace(register,[1,0]);
  assertFace(atm,[0,1]);
  assertFace(fixture("register",87.244,-159.35),[0,-1]);
  assert.equal(shop.items.filter(it=>it.kind==="microwave").length,8);
  const bankSigns = shop.items.filter(it => it.print === "bankSign" && it.z0 > 1.8 && it.z1>2.1);
  assert.equal(bankSigns.length,2);
  const faces = bankSigns.map(front);
  assert.ok(faces.some(e => e[1] > .98) && faces.some(e => e[1] < -.98));
  // IMG_1393 14.50, 14.77, 14.93. The small unit closest to the
  // east end is next to the tissues, with two cup racks further west.
  assert.equal(fixture("coffee",88.807,-153.68).style,"sevenCafe");
  assert.equal(fixture("rack",88.242,-153.68).style,"cups");
  assert.equal(fixture("rack",87.769,-153.68).style,"cups");
  assert.equal(fixture("machine",85.06,-151.13).storeCafe,"copier");
  assert.ok(shop.items.some(it => it.kind === "woodchair" && it.style === "cafeHoop"));
});

test("the filmed entrance, west aisle and checkout loop can be walked in both directions", () => {
  const { uv, batches } = mesh.floors;
  const packets = batches.find(b => b.finish === "sevenShop");
  assert.ok(packets?.count > 6000);
  const tiles = new Set();
  for (let v = packets.first; v < packets.first + packets.count; v += 6) {
    tiles.add(Math.floor(uv[v*2]*8) + 8*Math.floor(uv[v*2+1]*8));
  }
  for (const tile of [0, 4, 8, 12, 16, 24, 28, 31, 32, 36, 38, 48, 49, 50, 54, 56, 58, 61]) {
    assert.ok(tiles.has(tile), "missing merchandise or signage tile " + tile);
  }
  assert.ok(batches.some(b => b.finish === "ochreBrick" && b.count > 0));
  const world = walkWorld({ data: { buildings: [] }, features, groundAt });
  const floorZ = groundAt() + shop.z;
  const markers = shop.items.filter(it => it.style === "queue");
  assert.equal(markers.length,9);
  assert.ok(markers.every(it => {
    const [x,y] = it.coords.map(toXY).reduce(([x,y],[a,b]) => [x+a/4,y+b/4],[0,0]);
    return !world.blocked(x,y,floorZ+.02);
  }));
  // The DEM reaches 32 m in the northwest aisle. Asphalt used to obscure both the tile and the queue.
  const subgrade = prepareTerrace(byId.get("s4-7e-subgrade"), groundAt);
  for (const p of [[82.9,-154.1], [82.8,-156.05], [83.01,-157.7]].map(v => xy(...v))) {
    const ray = { o: [...worldOf(p),floorZ+.3], d:[0,0,-1] };
    const hit = raycastMesh(mesh, ray, ["floors"]);
    const batch = batches.find(b => hit && 3*hit.tri >= b.first && 3*hit.tri < b.first+b.count);
    assert.equal(batch?.finish, "cvs");
    assert.ok(ray.o[2] - hit.t > subgrade.burn(...p,32) + .02);
  }
  // Follow the 8.8 s mat and stay between the two rows of feet at
  // 16.83–19.40. The old turn crossed fixed glass and the water stand.
  const entrance=[[93.25,-148.89],[91.11,-149.31],[90.115,-150.04],
    [90.1,-150.75],[90.1,-151.255],[90.32,-152.013]];
  const westTurn=[[86.028,-152.235],[85.396,-152.401],[84.814,-152.493],
    [84.034,-152.494],[83.205,-152.44],[82.756,-152.701],[82.612,-152.975],[82.494,-153.128]];
  const paths = [
    [...entrance,[89.766,-152.586],[88.92,-152.661],[88.189,-152.324],[87.005,-152.09],...westTurn],
    [[82.494,-153.128],[82.519,-154.662],[82.548,-156.619],[82.527,-158.536],[82.519,-159.175],
     // The two shoe prints at 29.47 and 67.23 are in the narrow
     // aisle. Pass south of table 10 at 37.50–53.25.
     [82.473,-160.376],[83.738,-160.742],[84.553,-161.082],[86.749,-161.084],[87.893,-161.099],
     [88.801,-161.132],[89.622,-161.279],[90.315,-161.458],[90.797,-161.677],
     [91.418,-162.499],[91.911,-162.622],[92.813,-162.365],[94.37,-162.281],
     [95.088,-161.975],[96.44,-161.888]],
    [[86.27,-148.81],[86.27,-150.653],[86.22,-151.669],...westTurn],
    [...entrance,[90.949,-152.473],[90.801,-154.981],[90.731,-156.401],[90.91,-157.272],
      [90.917,-159.305],[90.843,-160.591],[90.871,-161.553],[91.846,-162.461],[92.406,-163.023]],
    [[82.553,-156.624],[84.725,-156.429],[85.281,-156.445],[85.307,-155.348],[85.347,-154.894]],
    // Two more shoe prints beyond the cartons at 68.97 and 69.27.
    [[82.553,-158.537],[84.389,-158.505],[85.131,-158.513],[86.038,-158.531],[86.028,-159.261],[86.057,-160.256]],
  ];
  for (const route of paths) for (const path of [route, [...route].reverse()]) {
    let [x,y] = xy(...path[0]), floor = world.floorBelow(x,y,floorZ+.37);
    for (const point of path.slice(1)) {
      const [qx,qy] = xy(...point), dx = qx-x, dy = qy-y;
      const n = Math.ceil(Math.hypot(dx,dy)/.07);
      for (let i = 0; i < n; i++) {
        ({x,y,floor} = world.move(x,y,floor.z,dx/n,dy/n,{ deck:floor.deck }));
        assert.ok(Math.abs(floor.z-floorZ) < .16, 'raised floor before '+point+' at '+floor.z);
      }
      assert.ok(Math.hypot(qx-x,qy-y) < .15, "obstruction en route to " + point);
    }
  }
  for (const p of [[83.748,-154.17],[84.883,-157.262],[83.156,-161.791],[89.808,-159.283],[81.182,-157.089],[88.604,-161.823],
    [85.445,-159.521],[83.649,-159.391],
    [87.893,-160.461],[89.008,-160.494],[87.084,-159.348],[89.449,-156.98],
    [90.831,-150.635],[90.963,-151.089],[84.359,-151.954],[83.136,-153.251],[89.144,-150.559],[88.071,-153.3],
    [92.945,-161.51],[92.321,-161.246],[91.254,-156.373]]) {
    assert.ok(world.blocked(...xy(...p),floorZ+.02), "missing fixture at " + p);
  }
});
