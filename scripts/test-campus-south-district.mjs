// node --test scripts/test-campus-south-district.mjs
// Exercise the public editor data through the application's parser, detail
// projection, elevation tiles, collision surfaces and mesh generator.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import clip from "polygon-clipping";
import sharp from "sharp";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { stepDoors,roomDoorBlocked } from "../campus-sns/campus3dDoors.js";
import { burnsGround, detailView, parseFeatures, prepareBridge, replacedBuildings, stairSteps, stairsPath, toLngLat, toXY } from "../campus-sns/campus3dFeatures.js";
import { buildMesh, worldOf } from "../campus-sns/campus3dMesh.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";
import { BASEMAP } from "../campus-sns/campusBasemapData.js";
import { dem } from "../campus-sns/campusDem.js";


import { storeXY,storeLL,storeST } from "../campus-sns/campus3dSouthStorePlan.js";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { collectSeats,seatPick,sitPose,SEAT_EYE } from "../campus-sns/campus3dSeats.js";
import { campusFixtures } from "../campus-sns/campus3dLamps.js";
import { fixtureLights } from "../campus-sns/campus3dNight.js";
import {sevenStair,sevenSteelSections} from "../campus-sns/campus3dSouthSevenSteelPlan.js";
import { laboratorySections } from "../campus-sns/campus3dSouthLabOnePlan.js";
import { oneSections,oneDecks } from "../campus-sns/campus3dSouthOneStairPlan.js";
import { floorG0 } from "../campus-sns/campus3dInterior.js";
import { collectLifts,liftButtons,liftPick,liftMeshes,liftState,liftBlocked,pressButton,stepLift } from "../campus-sns/campus3dLift.js";
import { traverse } from "./ookayama/traverse.mjs";
import { navGraph,computeRoute,NAV_SPOTS } from "../campus-sns/hooks/useNavigation.js";
import { arrivalPath,arrivalView,followsDoor } from "../campus-sns/campus3dArrival.js";
import { WALK_VIEWS,linkedTour,overviewForStop,tourSpawn,walkingLanding } from "../campus-sns/campus3dScenery.js";

const inDistrict = ([lng,lat]) => lng > 139.6822 && lng < 139.68559 && lat > 35.6011 && lat < 35.60432;
const raw = JSON.parse(readFileSync(new URL("../public/map-3d/features.json", import.meta.url)));
const features = detailView(parseFeatures(raw.features.filter(f => f.coords.some(inDistrict))), { detail: true, level: "all" });
const byId = new Map(features.map(f => [f.id, f]));

for (const y of [12911, 12912]) {
  const tile = new URL("../public/map-dem/15/29098/" + y + ".png", import.meta.url);
  const { data, info } = await sharp(fileURLToPath(tile)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const z = new Float32Array(info.width * info.height);
  for (let i = 0; i < z.length; i++) {
    const j = i * info.channels;
    z[i] = data[j] * 256 + data[j+1] + data[j+2] / 256 - 32768;
  }
  dem.tiles.set("29098/" + y, z);
}
dem.setBurns(features.filter(burnsGround));
const groundAt = p => dem.groundAt(p);
const decks = [
  ...features.filter(f => f.type === "bridge").map(f => prepareBridge(f, groundAt)),
  ...dem.slopes.filter(sl => sl.f.type === "stairs").map(sl => stairsPath(sl)),
].filter(Boolean);
const buildings = BASEMAP.buildings.filter(b => b.p.some(([lat,lng]) => inDistrict([lng,lat])));
const world = walkWorld({ data: { buildings }, features, replaced: replacedBuildings(features, buildings),
  groundAt, surfaceAt: p => dem.surfaceAt(p), decks, digs: dem.digs });

const routes=[
  ["lab1West",[[3.765,-195.98],[3.765,-198.96],[3.765,-203.504],[2.477,-203.504],[2.477,-198.974],[3.76,-198.971],[3.765,-203.504],[2.477,-203.504],[2.477,-198.974],[3.76,-198.971]]],
  ["lab1",[[19.116,-219.376],[19.116,-213.553]]],
  ["eastTurn",[[24.053,-216.222],[19.118,-216.222],[19.119,-214.28]]],
  ["lane",[[2.964,-219.65],[24.271,-219.63],[47.16,-219.69]]],
  ["west-bypass",[[2.28,-219.4],[-6.775,-217.491],[-6.751,-194.801],[3.76,-194.804]]],
  ["south1Plant",[[8.29,-217.516],[-3.545,-217.534],[-6.131,-206.26]]],
  ["s1",[[38.52,-138.54],[38.52,-130.97]]],
  ["s1n",[[-1.35,-113.5],[-1.35,-118.76]]],
  ["s1r",[[26.5,-135.56],[38.5,-135.56],[38.5,-133.67]]],
  ["s1nr",[[9.986,-115.412],[-1.35,-115.412],[-1.35,-118.73]]],
  ["s7",[[-1.48,-169.41],[-1.48,-163.27],[-2.796,-163.27],[-2.796,-156.34]]],
  ["s8",[[24.12,-167.86],[24.12,-175.5]]],
  ["s9",[[40.402,-219.5],[40.402,-211.109]]],
  ["s9r",[[29.41,-216.63],[40.402,-216.63],[40.402,-214.65]]],
  ["s9lift",[[40.402,-216.63],[40.402,-209.219],[37.074,-209.219],[37.074,-208.512]]],
  ["s9east",[[40.402,-215.9],[40.402,-209.375],[44.701,-209.375]]],
  ["se1",[[19.11,-218.16],[19.11,-213.95]]],
  ["se1r",[[24.07,-216.203],[19.11,-216.203],[19.11,-213.95]]],
  ["se4",[[48.78,-154.382],[43.404,-154.382]]],
  ["se5",[[-7.958,-111.544],[-7.958,-106.571]]],
  ["se3",[[33.204,-94.6],[25.379,-94.6],[25.379,-95.75],[32.756,-95.75]]],
  ["se5up",[[0.495,-109.19],[-7.96,-109.19],[-7.96,-106.555]]],
  ["bridge",[[1.491,-164.724],[1.491,-172.303]],48.066],
  ["west",[[-11.925,-185.51],[-7.335,-185.417],[-6.695,-184.802],[-4.43,-184.74]]],
  ["pass78",[[49.44,-166.24],[16.57,-166.23],[12.25,-168.246],[-18.83,-168.2]]],
  ["pass17",[[-29.421,-138.284],[50.628,-138.281]]],
  ["court",[[49.44,-138.29],[49.442,-167],[49.445,-190.996]]],
  ["westLane",[[-24.91,-168],[-17.038,-168],[-17.08,-185.368],[-10.95,-185.435]]],
  ["aroundS8",[[49.44,-187.5],[49.61,-193.711],[-12.837,-193.708],[-17.105,-193.735],[-17.121,-185.531]]],
  ["aroundS9",[[50.078,-195.442],[50.08,-219.57],[24.582,-219.565],[2.479,-219.53],[-18.22,-219.53]]]
];
// Routes, the landing and the door must agree in three dimensions. Check
// both directions since a step down can be too high to climb on return.
const paths=navGraph();
test("each southern stop restores its map, floor, walk and actual destination on a shared link",()=>{
  const dest={s7w:"s7",s8w:"s8",s78:"s7",se1w:"se1",s1n:"s1",s1w:"s1"};
  const stops=WALK_VIEWS.filter(q=>q.parent==="south"||q.parent==="seven");
  for(const id of ["s1","s1n","s1w","s2","s3","s4","circle1","s6","s7","s7w","s78","s8","s8w","s9","se1","se1w","se2","se3","se4","se5"]){
    const view=stops.find(q=>q.id===id);
    assert.ok(view,id);
    const linked=linkedTour("?campus3d="+id+"&campusTime=2026-11-06T13:06").tour;
    assert.equal(linked.to,dest[id]||id);
    assert.equal(overviewForStop(view).id,id);
    const {x,y,yaw}=tourSpawn(linked);
    const [u,v]=linked.air;
    assert.ok(Math.hypot(x-u,y-v)<16,id);
    const pos=walkingLanding(linked,world,features,f=>floorG0(f,groundAt));
    assert.ok(pos,id);
    const a=yaw*Math.PI/180;
    const walk=traverse(world,[[x,y],[x+2.45*Math.sin(a),y+2.45*Math.cos(a)]],pos.z,.05);
    assert.ok(walk.ok,id+" "+walk.cause);
    if(id==="s78")assert.ok(pos.z>48);
  }
});
for(const [id,entrance,yaw,s,t] of [
  ["s1","ent_44",7.7,38.51,-135.163],
  ["s1","door_s1_n",-172.3,-1.35,-115.814],
  ["se3","ent_42",-82.3,33.61,-94.598],
  ["se2","ent_49",97.7,112.481,-162.303],
  ["s6","ent_50",97.7,115.132,-203.054],
  ["se4","se4",-82.3,45.26,-154.399],
  ["se5","ent_43",7.7,-7.953,-108.113],
  ["s7","s7",7.7,-1.494,-164.904],
  ["s8","s8",-172.3,24.103,-171.694],
  ["s8","door_s8_w",89.76,-8.61,-185.49],
  ["s9","ent_54",7.7,40.402,-216.174],
  ["se1","ent_55",7.7,19.109,-216.17],
]){
  test("south / Seven to "+entrance+" by street and by ramp",()=>{
    const place=NAV_SPOTS.find(p=>p.id===id);
    for(const avoidStairs of [false,true]){
      const route=computeRoute(paths,{origin:"seven",destination:id,entrance,avoidStairs});
      assert.ok(route);
      assert.equal(route.path.at(-1),entrance);
      if(avoidStairs)assert.ok(!route.stairs.some(Boolean));
      const points=route.coords.map(p=>toXY([p.lng,p.lat]));
      const [x,y]=storeST(points.at(-1));
      assert.ok(Math.hypot(x-s,y-t)<.02);
      const f=traverse(world,points,world.routeFloor(...points[0]).z,.09);
      assert.ok(f.ok,entrance+" "+f.cause+" at "+storeST([f.x,f.y]));
      const b=traverse(world,points.toReversed(),f.z,.09);
      assert.ok(b.ok,entrance+" return "+b.cause+" at "+storeST([b.x,b.y]));
      if(avoidStairs){
        assert.ok(!f.risers.length&&!b.risers.length,"mapped steps on alternate path");
      }
      const path=arrivalPath(route.coords,place);
      assert.ok(followsDoor(id));
      assert.equal(path.finishYaw,yaw);
      const shot=arrivalView(world,route.coords,place);
      assert.ok(shot,"missing arrival view");
      assert.ok(Math.abs(shot.yaw-yaw)<.5,"wrong view "+shot.yaw);
      assert.ok(Math.abs(shot.z-f.z)<.095);
      assert.ok(!world.blocked(shot.x,shot.y,shot.z));
      const clear=traverse(world,[[shot.x,shot.y],points.at(-1)],shot.z,.05);
      assert.ok(clear.ok);
    }
  });
}

function feet(q){
  const p=storeXY(...q);
  return world.floorBelow(...p,groundAt(storeLL(...q))+.35).z;
}

for(const [name,route,start] of routes){
  test("south / "+name+" can be walked in both directions",()=>{
    let h=start??feet(route[0]);
    const z=h;
    for(const points of [route,route.toReversed()]){
      const t=traverse(world,points.map(q=>storeXY(...q)),h,.045);
      const at=storeST([t.x,t.y]).map(v=>v.toFixed(3));
      assert.ok(t.ok,t.cause+" at "+at);
      assert.ok(t.maxStep<(name==="s7"?.06:.345),"unexpected step "+t.maxStep);
      h=t.z;
    }
    assert.ok(Math.abs(h-z)<.04,name+" changed elevation");
  });
}

const inside=f=>/^s(?:[1789]|e[1345])-/.test(f.id);
const mesh=buildMesh(features.filter(inside),{groundAt,clip,pal:PALETTES.light,
  slopes:dem.slopes.filter(s=>inside(s.f)),terraces:dem.terraces.filter(s=>inside(s.f))});

test("SE3 reaches the 16th edge, SE5 has a level break in the outer flight",()=>{
  const flight=id=>dem.slopes.find(sl=>sl.f.id===id);
  for(const [id,n] of [["se3-st1",16],["se3-st2",13],["se5-ext-stair",25]]){
    const sl=flight(id),d=decks.find(d=>d?.f?.id===id);
    const steps=stairSteps(sl.prof,sl.f.riser,sl.cum);
    assert.equal(steps.length,n,id);
    assert.equal(sl.f.walkTreads,true);
    assert.ok(d.treadAt,id+" must keep the same surface for walking and rendering");
    for(const step of steps){
      const s=(step.s0+step.s1)/2;
      assert.ok(Math.abs(d.treadAt(s)-step.top)<.001,id+" surface mismatch at "+s);
    }
    if(id==="se5-ext-stair"){
      const flat=steps.filter(step=>step.flat);
      assert.equal(flat.length,1);
      assert.equal(steps.indexOf(flat[0]),13);
      assert.ok(flat[0].s1-flat[0].s0>.63);
      assert.equal(d.treadAt(flat[0].s0+.02),d.treadAt(flat[0].s1-.02));
    }
  }
});

test("S7/S8 entrances and bridge are open volumes behind the moving glass",()=>{
  for(const [x,t,h,u,v,min] of [
    [-1.48,-169.41,31.996,0,1,9],
    [24.12,-167.86,31.75,0,-1,9],
    [-11,-185.47,31.75,1,0,7],
    [1.43,-164.446,48.07,0,-1,8],
    [1.43,-172.939,48.07,0,1,8]
  ]){
    for(const eye of [.82,1.178,1.612]){
      const ray={o:[...worldOf(storeXY(x,t)),h+eye],d:[...worldOf(storeXY(u,v)),0]};
      const hit=raycastMesh(mesh,ray,["","cull"]);
      assert.ok(!hit||hit.t>min,"wall across opening at "+[x,t,h,eye,hit?.t]);
    }
  }
});

test("surveyed doors are solid while shut, open for the walker and close again",()=>{
  const pairs=mesh.doors.filter(d=>d.motif==="southPorch");
  assert.equal(pairs.length,6);
  const hinged=mesh.doors.filter(d=>["s8Screen","s8Pair","s1North","se4Pair","se5Pair","s7Stair","s1Stair"].includes(d.hardware));
  assert.equal(hinged.length,24);
  for(const d of pairs.concat(hinged)){
    const x=(d.a[0]+d.b[0])/2,y=(d.a[1]+d.b[1])/2,z=d.z0;
    const name=d.hardware||d.motif;
    const open=[0],hit=()=>roomDoorBlocked([d],open,x,y,z);
    assert.ok(hit(),name+" should be closed");
    for(let i=0;i<90;i++)stepDoors([d],open,{x,y,z},1/60);
    assert.ok(open[0]>.95&&!hit(),name+" should open");
    for(let i=0;i<90;i++)stepDoors([d],open,null,1/60);
    assert.ok(open[0]<.01&&hit(),name+" should reset");
  }
});

test("surveyed lane details leave through routes open and are solid at walking height",()=>{
  const testPoint=(x,y)=>world.blocked(...storeXY(x,y),groundAt(storeLL(x,y))+.011);
  for(const [x,y] of [[29.448,-162.473],[34.55,-162.44],[36,-170.09],
      [-11.5,-182.5],[-9.394,-140.713],[-1.45,-162.043],[-30.11,-105.12]]){
    assert.ok(testPoint(x,y),"walked through fixture at "+[x,y]);
  }
  for(const q of [[-2.81,-162.043],[23.28,-167.11],[-11.52,-185.424],[32,-166],[8,-138.08],[-30.11,-113.44]])
    assert.ok(!testPoint(...q),"clearance lost at "+q);
  const lamps=campusFixtures(features.filter(f=>f.laneHead));
  const lit=fixtureLights(lamps,groundAt);
  assert.equal(lit.length,3);
  for(const l of lamps)assert.ok(Math.abs(Math.hypot(l.x-l.hx,l.y-l.hy)-.415)<.001);
});

test("changing the host in the editor opts it out of the surveyed group",()=>{
  for(const id of ["s8","s7","se4","s1"]){
    const name=id+"-main";
    const before=parseFeatures(raw.features.filter(f=>f.id.startsWith(id+"-")));
    const edited=before.map(f=>f.id===name?{...f,height:f.height+.33}:f);
    const view=detailView(edited,{detail:true,level:"all"});
    assert.equal(view.find(f=>f.id===name).southDistrict,undefined);
    assert.equal(view.filter(f=>f.id.startsWith(id+"-lane-")).length,0);
  }
});

const floor=byId.get("s7-1f");
const seats=collectSeats([floor],groundAt);

test("the complete street kit, laboratory plant and roof stair are in the mesh",()=>{
  const models=new Set(features.flatMap(f=>f.southLane?[f.southLane.kind]:[]));
  for(const k of ["rail","intake","warning","tower","lantern","lid","plinth"])assert.ok(models.has(k),k);
  assert.ok(byId.get("se1-stair-w").labSteel && byId.get("se1-main").labPlant);
  const {plates,flights}=laboratorySections();
  assert.equal(flights.length,4);
  assert.deepEqual(plates.filter(p=>p.rise==null).map(p=>p.z),[.25,2.434,4.5,6.492,8.764]);
  const route=routes.find(([name])=>name==="lab1West")[1];
  const end=traverse(world,route.map(p=>storeXY(...p)),feet(route[0]),.04);
  const z=groundAt(byId.get("se1-main").groundRef);
  assert.ok(Math.abs(end.z-z-8.764)<.008);
  for(const [x,t] of [[1.134,-205.93],[3.2,-212.49],[-37.44,-150.29]])
    assert.ok(world.blocked(...storeXY(x,t),groundAt(storeLL(x,t))));
});

test("S9 AED and mailboxes are to the right of the entrance and respect the walking line",()=>{
  const z=groundAt(byId.get("s9-main").groundRef)+.32;
  for(const [s,t] of [[42.07,-214.54],[41.91,-212.91],[41.946,-212],[41.53,-211.14],[38.7,-214.38]])
    assert.ok(world.blocked(...storeXY(s,t),z),[s,t]);
  assert.ok(!world.blocked(...storeXY(39.199,-212.4),z));
});

test("seven first-floor lift buttons face the aisle and open their cars",()=>{
  const lifts=collectLifts(features.filter(f=>/^s[1789]-\df$/.test(f.id)),groundAt,floorG0);
  assert.equal(lifts.length,7);
  const states=lifts.map(L=>liftState(L)),dynamic=liftMeshes(lifts,states).solid;
  for(const [i,L] of lifts.entries()){
    const S=states[i],lv=L.levels[0],id=lv.id;
    assert.ok(lv.centreOpening,id);
    const b=liftButtons(L,S).find(b=>b.kind==="hall"&&b.k===0);
    const [s,t]=storeST(b.c);
    const view=id==="s9-1f"||id==="s1-1f"?[s,t-1.139]:[s-1.139,t];
    assert.ok(!world.blocked(...storeXY(...view),lv.z));
    const eye=[...storeXY(...view),lv.z+1.531],dir=b.c.map((v,j)=>v-eye[j]);
    const len=Math.hypot(...dir),d=dir.map(p=>p/len);
    const aim=liftPick(lifts,states,eye,d);
    assert.equal(aim?.kind,"hall",id);
    const ray={o:[...worldOf(eye),eye[2]],d:[...worldOf(d),d[2]]};
    const wall=raycastMesh(mesh,ray,["","cull"]),face=raycastMesh(dynamic,ray,[""]);
    assert.ok(!wall||wall.t>len+.002,[id,wall?.t,len]);
    assert.ok(Math.abs(face.t-len)<.006,[id,face.t,len]);
    assert.ok(liftBlocked(lifts,states,...L.frame.m,lv.z));
    pressButton(L,S,b);
    for(let j=0;j<95;j++)stepLift(L,S,{x:eye[0],y:eye[1],z:lv.z},1/60);
    assert.ok(!liftBlocked(lifts,states,...L.frame.m,lv.z));
  }
});

test("S1 EV1 has a second call and a working low panel on the car, with EV2 across the restroom",()=>{
  const lifts=collectLifts(features.filter(f=>/^s1-\df$/.test(f.id)),groundAt,floorG0)
    .sort((a,b)=>storeST(b.frame.m)[0]-storeST(a.frame.m)[0]);
  assert.equal(lifts.length,2);
  const states=lifts.map(L=>liftState(L)),dynamic=liftMeshes(lifts,states).solid;
  const [L,E]=lifts,[S,T]=states;
  assert.equal(L.levels[0].southLanding,"s1-east");
  assert.equal(E.levels[0].southLanding,"s1-west");
  assert.ok(!liftButtons(E,T).some(b=>b.wc));
  // A west-facing lift reveal on this south-facing bank would be
  // invisible in the collision world but cover the seam between leaves.
  for(const car of lifts){
    const [x,y]=storeST(car.frame.m);
    for(const dx of [-.29,-.051,0,.056,.29]){
      const eye=[...worldOf(storeXY(x+dx,y-2.96)),car.levels[0].z+1.62];
      const hit=raycastMesh(mesh,{o:eye,d:[...worldOf(storeXY(0,1)),0]},["","cull"]);
      assert.ok(!hit||hit.t>2.94,"S1 car obscured at "+[x,dx,hit?.t]);
    }
  }
  const keys=liftButtons(L,S).filter(b=>b.wc);
  const call=keys.find(b=>b.kind==="hall");
  assert.equal(call?.k,0);
  const floor=keys.filter(b=>b.kind==="car");
  assert.equal(floor.length,6);
  for(const b of [call,...floor]){
    const eye=b.c.map((v,k)=>v+.703*b.N[k]+(k===2?.23:0));
    const delta=b.c.map((v,k)=>v-eye[k]),len=Math.hypot(...delta);
    const d=delta.map(v=>v/len);
    const hit=liftPick(lifts,states,eye,d);
    assert.deepEqual([hit?.i,hit?.wc,hit?.kind,hit?.k],[0,true,b.kind,b.k]);
    const ray={o:[...worldOf(eye),eye[2]],d:[...worldOf(d),d[2]]};
    const face=raycastMesh(dynamic,ray,[""]);
    assert.ok(face&&Math.abs(face.t-len)<.009,[b.kind,b.k,len,face?.t]);
  }
  pressButton(L,S,call);
  for(let j=0;j<98;j++)stepLift(L,S,{x:call.c[0],y:call.c[1]-.943,z:L.levels[0].z},1/60);
  assert.ok(!liftBlocked(lifts,states,...L.frame.m,L.levels[0].z));
  pressButton(L,S,floor[3]);
  assert.ok(S.car.includes(3));
});

test("S1 west ground flight and returns reach every landing without a break, including the last turn",()=>{
  const f=byId.get("s1-main"),g=groundAt(f.groundRef);
  const west=oneSections("west"),east=oneSections("east");
  assert.ok(f.oneDecks);
  assert.equal(west.flights.length,9);
  assert.equal(west.plates.filter(p=>p.story).length,5);
  assert.equal(east.plates.length,5);
  assert.equal(east.flights.length,0);
  assert.equal(mesh.doors.filter(d=>d.hardware==="s1Stair").length,10);
  // A centre-only opening test misses the hinge swinging into the turn.
  const doors=mesh.doors.filter(d=>d.hardware==="s1Stair");
  for(const height of oneDecks.floor.slice(1,-1)){
    const z=g+height,open=doors.map(()=>1);
    for(let t=-125.19;t> -126.12;t-=.04){
      assert.ok(!roomDoorBlocked(doors,open,...storeXY(-33.038,t),z),"leaf across landing "+t);
    }
  }
  const foot=[-33.036,-118.43];
  const toe=world.routeFloor(...storeXY(...foot)).z;
  const route=[foot,[-33.036,-124.37],[-33.018,-125.186]];
  const ledge=(path,a,b)=>{
    const result=traverse(world,path.map(p=>storeXY(...p)),a,.055);
    assert.ok(result.ok,result.cause+" at "+result.x+","+result.y);
    assert.ok(Math.abs(result.z-b)<.045,"floor "+result.z+" expected "+b);
    assert.ok(result.maxStep<.21,"step "+result.maxStep);
  };
  for(let k=1;k<=5;k++){
    const z=g+oneDecks.floor[k];
    for(const pair of [oneDecks.west,oneDecks.east])assert.ok(Math.abs(z-pair[k-1])<.035);
    for(const path of [
      [[-33.023,-125.19],[-30.45,-125.19]],
      [[47.578,-125.64],[49.609,-125.64]]
    ]){
      ledge(path,z,z);
      ledge(path.toReversed(),z,z);
    }
    if(k<5)route.push([-34.006,-125.186],[-34.006,-128.887],[-33.048,-128.887],[-33.048,-125.186]);
  }
  ledge(route,toe,g+17.16);
  ledge(route.toReversed(),g+17.16,toe);
  assert.ok(!world.blocked(...storeXY(49.71,-125.65),g+.104));
  assert.ok(world.blocked(...storeXY(49.97,-125.65),g+4.24));
});

test("S1 indoor stairs, corridors and lift entries agree with all five pairs of measured platforms",()=>{
  const g=groundAt(byId.get("s1-main").groundRef);
  const lifts=collectLifts(features.filter(f=>/^s1-\df$/.test(f.id)),groundAt,floorG0);
  for(let i=0;i<5;i++){
    const start=g+oneDecks.floor[i],end=g+oneDecks.floor[i+1];
    for(const L of lifts)assert.ok(Math.abs(L.levels[i+1].z-end)<.01);
    for(const p of [
      [[43.2,-120.66],[47.616,-120.66],[47.616,-117.943],[43.2,-117.943]],
      [[-3.193,-122.412],[-7.543,-122.412],[-7.543,-118.493],[-3.193,-118.493]]
    ]){
      const points=p.map(v=>storeXY(...v));
      const up=traverse(world,points,start,.082);
      const down=traverse(world,points.toReversed(),end,.082);
      assert.ok(up.ok&&down.ok);
      assert.ok(Math.max(up.maxStep,down.maxStep)<.197);
      assert.ok(Math.abs(up.z-end)<.04&&Math.abs(down.z-start)<.04);
    }
  }
});

test("S1 alternate heights require all original floors and both ends",()=>{
  const subset=raw.features.filter(f=>f.id.startsWith("s1-"));
  const seen=list=>new Map(detailView(parseFeatures(list),{detail:true,level:"all"}).map(f=>[f.id,f]));
  assert.ok(seen(subset).get("s1-main").oneDecks);
  for(const list of [subset.filter(f=>f.id!=="s1-stair-e"),
    subset.map(f=>f.id==="s1-4f"?{...f,z:10.54}:f)]){
    const edited=seen(list);
    assert.ok(!edited.get("s1-main").oneDecks);
    assert.ok(!edited.get("s1-stair-w").oneSteel);
    assert.equal(edited.get("s1-2f").z,3.67);
    assert.equal(edited.get("s1-4f").z,list.find(f=>f.id==="s1-4f").z);
  }
});

test("S7 west steel stair reaches the eight corridor ends and retains clearance below",()=>{
  const z0=groundAt(byId.get("s7-main").groundRef);
  const all=sevenSteelSections(),first=sevenSteelSections(0);
  assert.equal(all.flights.length,14);
  assert.equal(first.flights.length,1);
  assert.equal(first.plates.filter(p=>p.rise==null).length,2);
  let route=[[-26,-156.27],[-22.467,-156.267]];
  for(let i=0;i<8;i++){
    const landing=byId.get("s7-"+(i+1)+"f");
    assert.equal(landing.z,sevenStair.floors[i]);
    assert.equal(all.plates.find(p=>p.story===i).z,landing.z);
    for(const dir of [1,-1]){
      const portal=[[-23.719,-156.26],[-19.39,-156.262]].map(p=>storeXY(...p));
      const t=traverse(world,dir>0?portal:portal.reverse(),z0+landing.z,.045);
      assert.ok(t.ok&&t.maxStep<.02,"door to S7 floor "+(i+1));
    }
    if(i<7)route.push([-22.46,-151.393],[-23.75,-151.393],[-23.75,-156.262],[-22.46,-156.262]);
  }
  const path=route.map(p=>storeXY(...p));
  const up=traverse(world,path,feet(route[0]),.041);
  const down=traverse(world,path.toReversed(),up.z,.041);
  assert.ok(up.ok&&Math.abs(up.z-z0-26.22)<.015);
  assert.ok(down.ok&&Math.abs(down.z-feet(route[0]))<.015);
  const under=[[-25.11,-151.193],[-22.593,-151.186]];
  const t=traverse(world,under.map(p=>storeXY(...p)),feet(under[0]),.041);
  assert.ok(t.ok&&t.maxStep<.025,"headroom below the mid-landing");
});
const mm=v=>+v.toFixed(3);

// Only points that can actually be reached from the public approach.
// Each edge is walked by walkWorld.move, checking the true floor and
// rejecting any edge which slid along an obstacle.
function reachable(){
  const N=136,H=157,step=.09;
  const sub=(i,j)=>storeXY(-6.8+step*i,-169.35+step*j);
  const i=59,j=11,[x,y]=sub(i,j);
  const z=world.floorBelow(x,y,32.22).z;
  assert.ok(!world.blocked(x,y,z),"start outside");
  const spots=[{i,j,x,y,z}],seen=new Uint8Array(N*H);
  seen[i+N*j]=1;
  for(let k=0;k<spots.length;k++){
    const p=spots[k];
    for(const [di,dj] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const i=p.i+di,j=p.j+dj;
      if(i<0||j<0||i>=N||j>=H||seen[i+N*j])continue;
      const [x,y]=sub(i,j);
      const hit=world.move(p.x,p.y,p.z,x-p.x,y-p.y);
      if(Math.hypot(x-hit.x,y-hit.y)>.0002||Math.abs(hit.floor.z-z)>.21)continue;
      seen[i+N*j]=1;
      spots.push({i,j,x,y,z:hit.floor.z});
    }
  }
  return spots;
}

function findApproach(s,spots){
  const candidates=[];
  for(const p of spots){
    const run=Math.hypot(p.x-s.c[0],p.y-s.c[1]);
    if(run>.49&&run<2.38)candidates.push({p,run});
  }
  candidates.sort((a,b)=>Math.abs(a.run-1.18)-Math.abs(b.run-1.18));
  const target=[...worldOf(s.c),s.seat];
  for(const {p,run} of candidates){
    const o=[p.x,p.y,p.z+1.59],len=Math.hypot(run,s.seat-o[2]);
    const d=[(s.c[0]-o[0])/len,(s.c[1]-o[1])/len,(s.seat-o[2])/len];
    const pick=seatPick(seats,o,d,p.z);
    if(pick?.seat!==s)continue;
    // Do not count aiming through a table or a window. Seat picking
    // operates on volumes, so check the actual rendered triangles too.
    const eye=[...worldOf(o),o[2]];
    const hit=raycastMesh(mesh,{o:eye,d:target.map((v,k)=>(v-eye[k])/len)});
    if(!hit||Math.abs(hit.t-len)>.045)continue;
    const pose=sitPose(s,pick.p,[p.x,p.y,p.z]);
    if(!Number.isFinite(pose.yaw)||Math.abs(pose.z+pose.eye-s.seat-SEAT_EYE)>.001)continue;
    if(world.blocked(...pose.stand,p.z))continue;
    return {from:storeST([p.x,p.y]).map(mm),distance:mm(len),yaw:mm(pose.yaw),height:mm(pose.eye)};
  }
  return null;
}
test("every S7 lounge seat can be aimed at from a walkable spot, sat in and left",()=>{
  assert.equal(collectSeats([floor],groundAt).length,11);
  assert.equal(seats.length,11);
  const spots=reachable(),missed=[];
  for(const [i,s] of seats.entries()){
    const way=findApproach(s,spots);
    if(!way)missed.push([i,s.kind,...storeST(s.c).map(mm)]);
  }
  assert.deepEqual(missed,[]);
});
