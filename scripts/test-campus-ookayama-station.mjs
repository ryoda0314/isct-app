import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test, { after, mock } from "node:test";
import clip from "polygon-clipping";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { doorLeaves, stepDoors } from "../campus-sns/campus3dDoors.js";
import { burnsGround, detailView, parseFeatures, pointInRing, preparePaving, toXY } from "../campus-sns/campus3dFeatures.js";
import { dem,updateTerrainSource } from "../campus-sns/campusDem.js";
import { collectInteract, gateBlocked, laneDoors, pickInteract } from "../campus-sns/campus3dInteract.js";
import { STOCK_STRIDE } from "../campus-sns/campus3dMarketLayer.js";
import { buildMesh, worldOf } from "../campus-sns/campus3dMesh.js";
import { stationModel } from "../campus-sns/campus3dStationModels.js";
import { streetModel } from "../campus-sns/campus3dStreetModels.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";
import { prepareTrains, setTrackHeights, trainMesh, trainsAt } from "../campus-sns/campus3dTrains.js";
import { CAB_REACH, MID_HALF, carPitch, doorDistance, doorOffsets, trainLength } from "../campus-sns/campus3dRailDoors.js";
import { railVehicle } from "../campus-sns/campus3dRailVehicle.js";
import { stationService } from "../campus-sns/campus3dRailService.js";
import { nextDepartures, prepareDepartureBoards } from "../campus-sns/campus3dDepartures.js";
import { screenTriangles } from "../campus-sns/campus3dDepartureLayer.js";
import { STATION_CELLS, PAGE_W, PAGE_H, departureCell } from "../campus-sns/campus3dDepartureArt.js";
import { psdOpen, preparePsd, psdMesh } from "../campus-sns/campus3dPsd.js";
import { insideLightPlan } from "../campus-sns/campus3dFloorMaterials.js";

const data = JSON.parse(readFileSync(new URL("../public/map-3d/features.json", import.meta.url)));
const features = detailView(parseFeatures(data.features.filter((f) => f.id.startsWith("stn"))));
test("only the pavement carries the underpass lining, the survey stays invisible",()=>{
  const a=detailView(parseFeatures(data.features.filter(f=>/^oky-rail-(lane|passage)$/.test(f.id))));
  const grade=a.find(f=>f.terrainOnly),lane=a.find(f=>f.id==="oky-rail-lane");
  assert.ok(grade && lane);
  assert.equal(lane.portalSection,grade);
  const shell=list=>buildMesh(list,{groundAt,clip,pal:PALETTES.light}).count;
  assert.equal(shell([grade]),0);
  assert.ok(shell([lane])>2000);
  assert.equal(shell(a),shell([lane]));
});
mock.method(dem, "baseAt", () => 33.4);
dem.setBurns(features.filter(burnsGround));
after(() => {
  dem.setBurns([]);
  mock.restoreAll();
});
const groundAt = (ll) => dem.groundAt(ll),
  mesh = buildMesh(features, { groundAt, clip, digs: dem.digs, pal: PALETTES.light });
const world = walkWorld({
  data: { buildings: [] },
  features,
  groundAt,
  surfaceAt: (ll) => dem.surfaceAt(ll),
  digs: dem.digs
});
const station = features.find((f) => f.id === "stn1fp-paid");
const [ox, oy] = toXY(station.groundRef),
  angle = (station.grid[0] * Math.PI) / 180,
  c = Math.cos(angle),
  s = Math.sin(angle);
const xy = ([u, v]) => [ox + u * c - v * s, oy + u * s + v * c];
const [upper, platform, passage] = ["stn1fp-paid", "stnb1-p12", "stnb1-xfer"].map(
  (id) => groundAt(station.groundRef) + features.find((f) => f.id === id).z
);

function walk(route, start, end) {
  let [x, y] = xy(route[0]),
    foot = world.floorBelow(x, y, start + 0.21);
  for (const pos of route.slice(1)) {
    const [qx, qy] = xy(pos),
      dx = qx - x,
      dy = qy - y,
      n = Math.ceil(Math.hypot(dx, dy) / 0.065);
    for (let j = 0; j < n; j++)
      ({ x, y, floor: foot } = world.move(x, y, foot.z, dx / n, dy / n, { deck: foot.deck }));
    assert.ok(
      Math.hypot(x - qx, y - qy) < 0.16,
      `stopped on way to ${pos} at ${[(x - ox) * c + (y - oy) * s, -(x - ox) * s + (y - oy) * c, foot.z].map((v) => v.toFixed(2))}`
    );
  }
  assert.ok(Math.abs(foot.z - end) < 0.19, `arrived at ${foot.z}, expected ${end}`);
}

test("the photographed bank has three ticket machines and a separate fourth IC charger, all reachable", () => {
  const floor = features.find((f) => f.id === "stn1fu-free");
  const units = floor.items.filter((it) => it.kind === "tvm");
  assert.deepEqual(
    units.map((it) => [it.machineNo, it.style]),
    [
      [1, "stationTicket"],
      [2, "stationTicket"],
      [3, "stationTicket"],
      [4, "stationCharge"]
    ]
  );
  const list = collectInteract(features, groundAt);
  for (const it of units) {
    const r = it.coords.map(toXY),
      front = r[0].map((v, i) => (v + r[1][i]) / 2);
    const d = [r[3][0] - r[0][0], r[3][1] - r[0][1]],
      l = Math.hypot(...d);
    const x = front[0] - (d[0] / l) * 0.75,
      y = front[1] - (d[1] / l) * 0.75;
    assert.equal(world.blocked(x, y, upper), false);
    const hit = pickInteract(list, [x, y, upper + 1.5], [(d[0] / l) * 0.93, (d[1] / l) * 0.93, -0.367]);
    assert.equal(hit?.kind, "tvm");
    assert.deepEqual(hit.target.r, r);
  }
});

test("the north building recess clears the ticket screens and the backlit route maps", () => {
  const surrounds = buildMesh(
    features.filter((f) => ["stn-north", "stn1fu-free"].includes(f.id)),
    {
      groundAt,
      clip,
      pal: PALETTES.light
    }
  );
  const g = groundAt(station.groundRef);
  for (const v of [5.42, 6.58, 7.74, 9.2]) {
    const eye = worldOf(xy([6.8, v]));
    for (const height of [1.38, 1.6, 2.16]) {
      const target = worldOf(xy([9.06, v]));
      const hit = raycastMesh(surrounds, {
        o: [...eye, g + 1.55],
        d: [target[0] - eye[0], target[1] - eye[1], height - 1.55]
      });
      assert.ok(!hit || hit.t >= 1, `blocked at fraction ${hit?.t} for v=${v}, h=${height}`);
    }
  }
});

test("the accessible central gate reads a card and its flaps release the through route", () => {
  const { lanes, machines } = collectInteract(features, groundAt);
  assert.equal(machines.filter((d) => d.kind === "tvm").length, 4);
  assert.equal(lanes.length, 8);
  const doors = laneDoors(lanes),
    op = doors.map(() => 0);
  const index = lanes.findIndex((l) => 2 * l.half > 1.3),
    l = lanes[index];
  assert.ok(l && Math.hypot(l.m[0] - xy([15.96, 0.675])[0], l.m[1] - xy([15.96, 0.675])[1]) < 0.1);
  assert.ok(gateBlocked(doors, op, ...l.m, l.zf));
  const closed = doorLeaves([doors[index]], [0]),
    opened = doorLeaves([doors[index]], [1]);
  assert.ok(closed.solid.count > 0 && !closed.glass.count);
  assert.notDeepEqual(closed.solid.pos, opened.solid.pos);
  doors[index].until = performance.now() + 4500;
  stepDoors(doors, op, { x: l.m[0], y: l.m[1], z: l.zf }, 1);
  assert.equal(op[index], 1);
  assert.equal(gateBlocked(doors, op, ...l.m, l.zf), false);
  world.setDyn((x, y, z) => gateBlocked(doors, op, x, y, z));
  try {
    walk(
      [
        [1, 0.675],
        [15.96, 0.675],
        [21, 0.675],
        [28, 0.675]
      ],
      upper,
      upper
    );
  } finally {
    world.setDyn(null);
  }
});

test("IC flaps fold away from the rider on entry and exit and keep their direction until closed", () => {
  const { lanes } = collectInteract(features, groundAt);
  const doors = laneDoors(lanes);
  for (const d of doors) {
    const { m, u, zf, half } = d.gate;
    const at = (distance) => ({ x: m[0] + u[0] * distance, y: m[1] + u[1] * distance, z: zf });
    const mid = worldOf(m), next = worldOf([m[0] + u[0], m[1] + u[1]]);
    const dx = next[0] - mid[0], dy = next[1] - mid[1];
    const op = [0];
    function depths() {
      const { pos } = doorLeaves([d], op).solid, values = [];
      for (let i = 0; i < pos.length; i += 3)
        values.push(((pos[i] - mid[0]) * dx + (pos[i + 1] - mid[1]) * dy) / (dx * dx + dy * dy));
      return values;
    }
    for (const side of [1, -1]) {
      stepDoors([d], op, at(side), .1);
      assert.equal(op[0], 0);
      d.until = performance.now() + 4500;
      stepDoors([d], op, at(side), .3);
      const fold = depths().map((z) => -side * z);
      assert.ok(Math.max(...fold) > half * .55 && Math.min(...fold) > -.03);
      stepDoors([d], op, at(-side * .5), .45);
      assert.equal(op[0], 1);
      const open = depths().map((z) => -side * z);
      assert.ok(Math.max(...open) > half - .025 && Math.min(...open) >= -.001);
      d.until = 0;
      stepDoors([d], op, at(-side * 1.6), .6);
      assert.ok(Math.max(...depths().map((z) => -side * z)) > half * .55);
      stepDoors([d], op, null, 1);
      assert.equal(op[0], 0);
    }
  }
});

for (const [pair, v, entry, roomCenter] of [
  ["1/2", -10.73, -19.6, -12.45],
  ["3/4", 9.21, -23.6, 10.04]
]) {
  test(`walk from the hall down to platform ${pair} and through both ends of its waiting room`, () => {
    const path = [
      [28, 0.675],
      [28, v],
      [24.06, v],
      [9.46, v],
      [4.3, v],
      [1, v],
      [0, roomCenter],
      [entry + 1.5, roomCenter],
      [entry - 1, roomCenter],
      [entry - 8.1, roomCenter],
      [entry - 10.2, roomCenter]
    ];
    walk(path, upper, platform);
    walk([...path].reverse(), platform, upper);
    for (const x of [entry, entry - 9]) {
      const p = xy([x, roomCenter]);
      const idx = mesh.doors.findIndex(
        (d) =>
          Math.abs(d.z0 - platform) < 0.1 &&
          Math.hypot((d.a[0] + d.b[0]) / 2 - p[0], (d.a[1] + d.b[1]) / 2 - p[1]) < 0.15
      );
      assert.ok(idx >= 0);
      const open = mesh.doors.map(() => 0);
      stepDoors(mesh.doors, open, { x: p[0], y: p[1], z: platform }, 1);
      assert.equal(open[idx], 1);
    }
  });
}

test("the west passage connects the two island platforms over the tracks", () => {
  const left = [
    [-162.95, -3.63],
    [-164.12, -3.63],
    [-168.4, -3.63],
    [-169.65, -3.63],
    [-174.2, -3.63],
    [-175.75, -3.63]
  ];
  const right = [
    [-175.75, 7.52],
    [-174.18, 7.52],
    [-169.65, 7.52],
    [-168.4, 7.52],
    [-164.12, 7.52],
    [-162.95, 7.52]
  ];
  walk(left, platform, passage);
  walk([left.at(-1), ...right], passage, platform);
  walk([...right].reverse(), platform, passage);
  walk([...left].reverse(), passage, platform);
});

test("the four boarding edges, furniture and raised paving use solid indexed models", () => {
  const counts = new Map();
  for (const chunk of mesh.marketStock.chunks)
    for (const g of chunk.groups) {
      assert.ok(g.instances.every(Number.isFinite), g.model);
      counts.set(g.model, (counts.get(g.model) || 0) + g.instances.length / STOCK_STRIDE);
    }
  for (const [name, min] of Object.entries({
    gate: 10,
    ticket: 3,
    charge: 1,
    ticketPanel: 4,
    ticketNotices: 1,
    ticketDisplays: 1,
    fare: 3,
    seat: 70,
    waitingSeat: 20,
    waitingSign: 4,
    tile: 1000,
    column: 35,
    ribs: 1000,
    dots: 400,
    threshold: 400,
    pocket: 64,
    arrow: 30,
    frost: 40
  })) {
    assert.ok(counts.get("station/" + name) >= min, name + " count " + counts.get("station/" + name));
  }
  assert.equal(counts.get("street/avenue/parkedCycle"),4);
  for (const key of counts.keys())
    for (const lod of [false, true]) {
      const makeModel=key.startsWith("street/")?streetModel:stationModel;
      const { vertices, indices } = makeModel(key, lod);
      assert.ok(
        indices.length >= 3 && vertices.every(Number.isFinite) && indices.every((i) => i < vertices.length / 10),
        key
      );
    }
  const edges = new Map();
  for (const pair of mesh.psd) edges.set(pair.track, (edges.get(pair.track) || 0) + 1);
  assert.deepEqual([...edges.entries()].sort(), [
    ["stntrk-1", 32],
    ["stntrk-2", 28],
    ["stntrk-3", 28],
    ["stntrk-4", 32]
  ]);
});

test("the platform floor, columns and slatted island ceilings share light sources below the concourse",()=>{
  const plan=mesh.lightPlans.find(p=>p.platform);
  assert.ok(plan && Math.abs(plan.z-platform)<.001);
  assert.equal(plan.bands[0].length,158);
  assert.ok(plan.occluders.filter(a=>a.closed && a.r.length===16).length>=48);
  for(const [u,v] of [[1,-11],[-25,10],[-150,-4],[-50,7]]) {
    const p=worldOf(xy([u,v]));
    assert.ok(insideLightPlan(plan,[...p,platform+1.62]));
    assert.equal(insideLightPlan(plan,[...p,upper+1.62]),false);
  }
  for(const id of ["stnb1-p12","stnb1-p34"]) {
    const f=features.find(q=>q.id===id);
    const strips=f.items.filter(it=>it.kind==="light");
    assert.equal(strips.length,58);
    for(const strip of strips)for(const p of strip.coords){
      assert.ok(pointInRing(...toXY(p),f.coords.map(toXY)));
      assert.ok(!f.ceiling.holes.some(h=>pointInRing(...toXY(p),(h.coords||h).map(toXY))));
    }
  }
});

test("station displays and both cab ends share the destination for each simulated departure",()=>{
  const timetable=JSON.parse(readFileSync(new URL("../public/map-3d/departures.json",import.meta.url)));
  const raw=JSON.parse(readFileSync(new URL("../public/map-3d/trains.json",import.meta.url)));
  const prep=prepareTrains(raw,{tracks:features.filter(f=>f.type==="track")});
  for(const day in timetable.days){
    const current=stationService(prep,timetable,day);
    assert.equal(current.matched,Object.values(timetable.days[day]).flat().length);
    assert.equal(stationService(prep,timetable,day),current);
    for(const [track,rows] of Object.entries(current.table.days[day])){
      for(const [i,row] of rows.entries()){
        const [min,t,d,{dep,arr,cars,i:run}]=row;
        assert.ok(arr<dep && min*60<=dep);
        assert.equal(nextDepartures(current.table,track,{day,sec:dep-.1})[0],row);
        assert.equal(nextDepartures(current.table,track,{day,sec:dep})[0],rows[i+1]);
        assert.equal(prep.patterns[prep.days[day][run][0]].cars,cars);
        const label=current.cabs[current.destinations[run]-8];
        assert.equal(label.dest,timetable.termini[d]);
        assert.equal(label.type,timetable.types[t]);
      }
    }
  }
});

test("only the nine designated weekday expresses board at the trailing doorway of car 3",()=>{
  const timetable=JSON.parse(readFileSync(new URL("../public/map-3d/departures.json",import.meta.url)));
  const raw=JSON.parse(readFileSync(new URL("../public/map-3d/trains.json",import.meta.url)));
  const tracks=features.filter(f=>f.type==="track"),prep=prepareTrains(raw,{tracks});
  const P=preparePsd(mesh.psd,prep,tracks);
  for(const day of ["saturday","holiday"])assert.equal(stationService(prep,timetable,day).special.size,0);
  const day="weekday",svc=stationService(prep,timetable,day);
  const q=svc.table.days[day][2].filter(r=>r[3].reserved);
  assert.deepEqual(q.map(r=>r[0]),[1027,1057,1087,1132,1162,1207,1237,1267,1307]);
  for(const [min] of q.concat([[1177],[1287]])){
    const reserved=min!==1177 && min!==1287;
    const cars=trainsAt(prep,{day,sec:min*60-17},svc);
    const train=cars.find(t=>prep.routes[t.route].key==="OM-mizonokuchi" && t.open===1);
    assert.ok(train);
    assert.equal(train.reserved,reserved);
    const openings=psdOpen(P,[train]);
    assert.equal(openings.reduce((a,b)=>a+b,0),reserved?25:28);
    const west=P.map(({d},i)=>d.track==="stntrk-2"?openings[i]:null).filter(x=>x!=null);
    assert.deepEqual(west.slice(16,20),reserved?[0,0,0,1]:[1,1,1,1]);
  }
  for(const detail of [true,false]){
    const model=railVehicle(false,detail,true),v=model.vertices;
    assert.ok(v.every(Number.isFinite));
    let moving=0;
    for(let i=0;i<v.length;i+=10)if(v[i+9]>=16){
      assert.ok(Math.abs(v[i]+7.23)<.68);
      moving++;
    }
    assert.ok(moving>0);
  }
});

test("the waiting room leaves fit the 65 cm pockets at both ends of each room",()=>{
  const doors=mesh.doors.filter(d=>d.motif==="waitingGlass");
  assert.equal(doors.length,4);
  for(const d of doors){
    assert.equal(d.kind,"bi");
    const width=Math.hypot(d.a[0]-d.b[0],d.a[1]-d.b[1]);
    assert.ok(Math.abs(width/2-.65)<.002);
  }
  for(const state of [0,.5,1]){
    const pair=doorLeaves(doors,doors.map(()=>state));
    assert.ok(pair.solid.count && pair.glass.count);
    assert.ok(pair.solid.pos.every(Number.isFinite));
  }
});

test("two concourse panels and seven separated pairs on B1 with unmirrored back faces",()=>{
  const screens=features.filter(f=>f.stationScreen);
  assert.equal(screens.filter(f=>f.stationScreen.length===1).length,14);
  assert.equal(screens.filter(f=>f.stationScreen.length===2).length,2);
  const v=screenTriangles(prepareDepartureBoards(screens));
  assert.equal(v.length,16*2*6*8);
  assert.ok(v.every(Number.isFinite));
  for(const s of screens){
    const front=departureCell(s.stationScreen),back=departureCell(s.stationScreen,true);
    assert.notEqual(front.flip,back.flip);
    assert.deepEqual(front.order,[...back.order].reverse());
  }
  for(const [i,a] of STATION_CELLS.entries()){
    assert.ok(a.x>=0 && a.x+a.w<=PAGE_W && a.y>=0 && a.y+a.h<=PAGE_H);
    for(const b of STATION_CELLS.slice(i+1))
      assert.ok(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.h<=b.y || b.y+b.h<=a.y);
  }
});

test("the lean of the tiled wall is respected by all eight station names and subtitles",()=>{
  const walls=features.find(f=>f.id==="stnb1-bed").walls.filter(w=>w.kind==="tiles");
  const signs=features.filter(f=>f.stationPanel);
  assert.equal(signs.length,16);
  for(const f of signs){
    const wall=walls[Number(f.id.split("-")[2])%2],b=f.bearing*Math.PI/180;
    const [x,y]=toXY(f.coords[0]),cs=Math.cos(b),sn=Math.sin(b);
    const pts=wall.coords.map(toXY);
    for(const pos of [-f.width/2,0,f.width/2]){
      const u=x+cs*pos,v=y-sn*pos;
      const near=Math.min(...pts.slice(1).map(([X,Y],i)=>{
        const [a,h]=pts[i],dx=X-a,dy=Y-h;
        const k=Math.max(0,Math.min(1,((u-a)*dx+(v-h)*dy)/(dx*dx+dy*dy)));
        return Math.hypot(a+k*dx-u,h+k*dy-v);
      }));
      assert.ok(near>wall.t/2+.012+f.thickness && near<.25,f.id+" "+near);
    }
  }
});

test("only the 20, 28 or 32 occupied thresholds open, in both directions, without clipping a passenger doorway",()=>{
  const data=JSON.parse(readFileSync(new URL("../public/map-3d/trains.json",import.meta.url)));
  const tracks=features.filter(q=>q.type==="track"),prep=prepareTrains(data,{tracks});
  const P=preparePsd(mesh.psd,prep,tracks),done=new Set();
  assert.equal(psdOpen(P,[]).some(Boolean),false);
  for(let min=0;min<60;min++)for(const t of trainsAt(prep,{day:"weekday",sec:14*3600+60*min+41})) {
    if(t.open!==1)continue;
    const ref=prep.routes[t.route].key+" "+t.cars;
    if(done.has(ref))continue;
    done.add(ref);
    const opening=psdOpen(P,[t]), half=psdOpen(P,[{...t,open:.5}]);
    assert.equal(t.carLen,20);
    assert.equal(opening.reduce((a,b)=>a+b,0),({5:20,7:28,8:32})[t.cars],ref);
    for(const [i,o] of opening.entries()){
      assert.equal(half[i],o*.5);
      if(!o)continue;
      const q=P[i].on.find(q=>q.ri===t.route);
      const offset=Math.abs(doorDistance(t,q.s));
      assert.ok(q.radius-offset>.86,ref+" / "+i);
      assert.ok(offset<.025);
    }
    assert.ok(psdMesh(P,half).solid.pos.every(Number.isFinite));
    assert.ok(psdMesh(P,opening).solid.count<psdMesh(P,half).solid.count);
  }
  assert.equal(done.size,6);
});

test("the 20 m pitch includes the gangway, and the local mesh has paired sliding leaves and real glazing",()=>{
  assert.deepEqual(doorOffsets(20),[-7.23,-2.41,2.41,7.23]);
  assert.equal(carPitch(20),20);
  assert.equal(2*MID_HALF,19.5);
  assert.equal(CAB_REACH+MID_HALF,20.07);
  assert.ok(Math.abs(trainLength(8,20)-160.64)<1e-6);
  for(const cab of [true,false])for(const detail of [true,false]){
    const {vertices:v,indices,opaqueCount}=railVehicle(cab,detail);
    assert.ok(v.every(Number.isFinite) && indices.every(i=>i<v.length/10));
    assert.ok(indices.length>opaqueCount && indices.length%3===0);
    assert.ok(v.length/10<22000);
    const moving=new Set();
    for(let i=0;i<v.length;i+=10){
      assert.ok(Math.hypot(v[i+3],v[i+4],v[i+5])>.99);
      const motion=Math.floor(v[i+9]/16);
      if(!motion)continue;
      const centre=doorOffsets(20).find(x=>Math.abs(v[i]-x)<.67);
      assert.ok(centre!==undefined);
      moving.add([Math.sign(v[i+1]),centre,motion].join("/"));
    }
    assert.equal(moving.size,16);
  }
});

test("passengers read the overhead destination toward the right on both sides of the car",()=>{
  for(const [cab,reserved] of [[true,false],[false,false],[false,true]])for(const detail of [true,false]){
    const {vertices:v}=railVehicle(cab,detail,reserved);
    const panels=new Map();
    for(let i=0;i<v.length;i+=10){
      if(v[i+9]!==15)continue;
      const side=Math.sign(v[i+1]);
      const x=doorOffsets(20).find(x=>Math.abs(v[i]-x)<.40);
      assert.ok(x!==undefined);
      const id=side+"/"+x;
      if(!panels.has(id))panels.set(id,new Set());
      const u=v[i+6],t=v[i+7];
      assert.ok(Math.abs(u-Number(side*(v[i]-x)>0))<1e-5);
      assert.ok(Math.abs(t-Number(v[i+2]<3.20))<1e-5);
      panels.get(id).add(Math.round(u)+2*Math.round(t));
    }
    assert.equal(panels.size,8);
    for(const corners of panels.values())assert.equal(corners.size,4);
  }
});

test("door-side travel, gradient and cabin direction reverse together for the rear vehicle",()=>{
  const raw=JSON.parse(readFileSync(new URL("../public/map-3d/trains.json",import.meta.url)));
  const tracks=features.filter(q=>q.type==="track"),prep=prepareTrains(raw,{tracks});
  setTrackHeights(prep,groundAt);
  for(const [minute,which,cars] of [[4,2,7],[29,3,7],[31,3,5],[14,0,8],[14,1,8]]){
    const t=trainsAt(prep,{day:"weekday",sec:14*3600+60*minute+41}).find(q=>q.route===which && q.open===1);
    assert.equal(t.cars,cars);
    const positions={eye:[...worldOf(xy([-54,6])),platform+1.62],zoom:20,reuse:true};
    const m=trainMesh(prep,[t],.4,positions);
    assert.equal(m.locator,undefined);
    const inst=m.vehicles.flatMap(g=>Array.from({length:g.data.length/16},(_,i)=>g.data.slice(16*i,16*(i+1))));
    assert.equal(inst.length,cars);
    // The passenger panel and cab use the same atlas row on the whole train.
    assert.ok(inst.every(a=>a[12]===inst[0][12]));
    assert.ok(inst.every(a=>a.every(Number.isFinite)));
    const front=inst.find(a=>a[7]===1),rear=inst.find(a=>a[7]===-1);
    assert.equal(front[3],t.door);assert.equal(rear[3],-t.door);
    assert.ok(front[4]*rear[4]+front[5]*rear[5]<0);
    assert.ok(inst.every(a=>a[11]===1 && a[13]===Number(t.cars===5)));
    const far=trainMesh(prep,[t],0,{...positions,zoom:16,xray:true});
    assert.equal(far.vehicles.length,0);
    assert.ok(far.tunnel.count && far.locator.count===6*cars);
    assert.ok(far.tunnel.pos.every(Number.isFinite));
  }
});

test("the plaza remains connected to the northern arcade and the central concourse", () => {
  const f=id=>features.find(q=>q.id===id);
  assert.equal(f("stn-bench-1").stationSeat,true);
  assert.equal(f("stn-bench-2"),undefined);
  assert.equal(f("stn-bench-3").stationSeat,true);
  assert.equal(features.filter(q=>q.stationDrinks).length,5);
  assert.equal(features.filter(q=>q.stationLamp).length,3);
  const west=[[-18,-7.5],[-12,-4.46],[-2.11,.68],[.21,.68],[1.86,.68]];
  const arcade=[[1.86,5],[1.98,9],[1.88,16.46],[1.88,21.61]];
  const points=[...west,...arcade];
  const start=world.floorBelow(...xy(points[0]),upper+2).z;
  const exit=world.floorBelow(...xy(points.at(-1)),upper+2).z;
  walk(points,start,exit);
  walk([...points].reverse(),exit,start);
});

test("the stepped roofs and trellis use the same vertical datum as the original concourse",()=>{
  const f=id=>features.find(q=>q.id===id),n=f("stn-north");
  assert.equal(n.stationApron,true);
  assert.equal(n.panels.length,1);
  const roofs=features.filter(q=>q.stationTerrace);
  assert.deepEqual(roofs.map(q=>q.height),[20.69,17.61,17.39,13.19,9.61]);
  for (const roof of roofs) {
    assert.equal(roof.base,n.height);
    assert.deepEqual(roof.groundRef,n.groundRef);
  }
  const units=features.filter(q=>q.stationUnit!=null);
  assert.equal(units.length,23);
  for(const box of units) {
    const ring=box.coords.map(toXY);
    const slab=roofs.find(r=>ring.every(([x,y])=>pointInRing(x,y,r.coords.map(toXY))));
    assert.ok(slab,`unsupported rooftop equipment ${box.id}`);
    assert.equal(slab.height,box.base);
    assert.ok(box.height>box.base);
  }
});

test("the bakery window returns alongside the vending aisle, and cutaway floors have no overhead station shell",()=>{
  const floor=features.find(q=>q.id==="stn1fu-free");
  assert.equal(floor.stationBakery,true);
  const side=floor.walls[19];
  assert.equal(side.kind,"glass");
  for(const v of [11.6,13.72,14.91]) {
    assert.equal(world.blocked(...xy([3.381,v]),upper),true);
    assert.equal(world.blocked(...xy([1.757,v]),upper),false);
  }
  const raw=parseFeatures(data.features.filter(f=>f.id.startsWith("stn")));
  for (const level of [0,-1]) {
    const cut=detailView(raw,{detail:true,level});
    assert.ok(cut.some(q=>q.type==="floor" && q.order===level && q.cut));
    assert.ok(!cut.some(q=>q.stationTerrace || q.stationUnit!=null || q.stationBase));
    assert.equal(cut.some(q=>q.id==="stn1fu-free"),level===0);
    assert.equal(cut.some(q=>q.id==="stn-plaza"),level===0);
    assert.equal(cut.some(q=>q.paving==="stationBorder"),level===0);
    assert.equal(cut.some(q=>q.id==="stn-koban"),level===0);
    assert.equal(cut.filter(q=>q.type==="track").length,4);
    assert.ok(cut.some(q=>q.id==="stn-floor" && q.elev===33));
  }
  assert.equal(raw.find(q=>q.id==="stn1fu-free").walls[19].kind,"wtile");
  assert.ok(raw.some(q=>q.id==="stn-bench-2"));
});

test("forecourt pavers, pale sill and apron meet on the same line without crossing through the hall",()=>{
  const [plaza,border,porch]=["stationSetts","stationBorder","stationPorch"]
    .map(k=>preparePaving(features.find(f=>f.paving===k)));
  for(const v of [-12,-7,-4,0,.68,3,6]) {
    for(const [u,a,b] of [[-3.505,plaza,border],[-2.903,border,porch]]) {
      const z0=a.heightAt(...xy([u-.001,v])),z1=b.heightAt(...xy([u+.001,v]));
      assert.ok(z0>33 && z1>33 && Math.abs(z1-z0)<.002);
    }
    assert.equal(plaza.heightAt(...xy([-.1,v])),null);
    assert.ok(Math.abs(porch.heightAt(...xy([.19,v]))-upper)<.004);
  }
});

test("the station section clears shops over the platforms, but preserves the ground profile, tracks and neighbouring blocks",()=>{
  const raw=parseFeatures(data),below=detailView(raw,{detail:true,level:-1}),surface=detailView(raw);
  const ids=list=>new Set(list.map(f=>f.id));
  const viewed=ids(below),full=ids(surface);
  for(const id of ["ts-store-rear","tsf-park-asph","tsf-wall-e2","kura-plaza-directory",
      "kura-plaza-paving","x-sig-ne","stn-bench-1"]) {
    assert.equal(full.has(id),true,id);
    assert.equal(viewed.has(id),false,id);
  }
  for(const key of ["ts-sales-subgrade","stn-floor","stnb1-bed","stnb1-xfer","oky-rail-station-cut","s6-main"]) {
    assert.equal(viewed.has(key),true,key);
  }
  assert.ok(below.filter(f=>f.type==="track" && f.id.startsWith("stntrk")).length===4);
});

test("basement terrain refresh drops old elevation neighbours, and respects a detached underground camera",()=>{
  const log=[],source={setTiles(){log.push("reload")},serialize(){return {type:"raster-dem",tileSize:256}}};
  const spec={source:"cbDem",exaggeration:1};
  const map={
    getSource(){return source}, getTerrain(){return spec}, setTerrain(t){log.push(t||"detach")},
    removeSource(id){assert.equal(id,"cbDem");log.push("clear")},
    addSource(id,options){
      assert.equal(id,"cbDem");assert.equal(options.tileSize,256);
      assert.ok(options.tiles[0].includes("v="+dem.version));log.push("add");
    },
  };
  updateTerrainSource(map);
  updateTerrainSource(map,true);
  updateTerrainSource({...map,getTerrain:()=>null},true);
  assert.deepEqual(log,["reload","detach","clear","add",spec,"clear","add"]);
});
