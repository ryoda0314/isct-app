import assert from "node:assert/strict";
import test from "node:test";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { traverse } from "./ookayama/traverse.mjs";
import { arrivalView } from "../campus-sns/campus3dArrival.js";
import { routePath } from "../campus-sns/campus3dWalk.js";
import { navGraph, computeRoute, NAV_SPOTS } from "../campus-sns/hooks/useNavigation.js";
import { BASEMAP } from "../campus-sns/campusBasemapData.js";
import { buildingsFC } from "../campus-sns/campusMap3d.js";
import { openPad, yard, farPad } from "../campus-sns/campus3dSouthFiveYardPlan.js";
import { buildingRoof, buildingSoffit, normalizeFeature, replacedBuildings, toXY } from "../campus-sns/campus3dFeatures.js";
import { buildMesh, setMeshPacking, worldOf } from "../campus-sns/campus3dMesh.js";
import { surfaceRuns, ISHIKAWADAI, COURT_GLASS } from "../campus-sns/campus3dSurfaceRuns.js";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import clip from "polygon-clipping";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { LECTURE_PANE } from "../campus-sns/campus3dSouthLectureMaterials.js";
import { lectureXY, lectureApproach } from "../campus-sns/campus3dSouthLecturePlan.js";
import { southFivePlan } from "../campus-sns/campus3dSouthFivePlan.js";
import { sevenApproach, sevenXY, sevenST, sevenGlass, sevenFront, sevenFloor } from "../campus-sns/campus3dIshikawadaiSevenPlan.js";
import { sevenHP } from "../campus-sns/campus3dIshikawadaiSevenShell.js";
import { i1xy, i1st, fitsI1, i1Center, i1Arc, i1Flight, i1MarkerS, markerT, directory, drumRadius, drumT, drumLintel,
  i1Approach, i1PavedRamp, i1Forecourt, i1Guide, archCap, i1Obstacles } from "../campus-sns/campus3dIshikawadaiPlan.js";
import { i1RampRail } from "../campus-sns/campus3dIshikawadai.js";
import { wells, cases, wellRises } from "../campus-sns/campus3dIshikawadaiWellsPlan.js";
import { threeApproach } from "../campus-sns/campus3dIshikawadaiThreePlan.js";
import { i3PorchPosts } from "../campus-sns/campus3dIshikawadaiThree.js";
import { courtXY, northXY, sixEntry, sixTower } from "../campus-sns/campus3dIshikawadaiCourtPlan.js";
import { TWO_EAST, SIX_NORTH, EIGHT_NORTH, SIX_BAY, SIX_STRIP, EIGHT_STRIP } from "../campus-sns/campus3dIshikawadaiGlazing.js";
import { WALK_VIEWS } from "../campus-sns/campus3dScenery.js";
import { collectSeats, seatPick, sitPose } from "../campus-sns/campus3dSeats.js";
import { stepDoors, doorLeaves, roomDoorBlocked } from "../campus-sns/campus3dDoors.js";
import { fiveXY, fiveApproach } from "../campus-sns/campus3dIshikawadaiFivePlan.js";
import { eightApproach, elsiXY, eightLockers, liftNotice } from "../campus-sns/campus3dIshikawadaiEightPlan.js";
import { pairCourtEntrances } from "../campus-sns/campus3dIshikawadaiCourtPlan.js";
import { collectInteract, pickInteract } from "../campus-sns/campus3dInteract.js";
import { collectLifts, liftMeshes, liftBlocked, liftState, liftButtons, liftPick } from "../campus-sns/campus3dLift.js";
import { floorG0 } from "../campus-sns/campus3dInterior.js";
import { HOUSE_SOUTH, NINE_WEST } from "../campus-sns/campus3dIshikawadaiSouthGlass.js";
import { SOUTH_PAVING, SOUTH_BOND } from "../campus-sns/campus3dIshikawadaiSouthMaterials.js";
import { houseFrame } from "../campus-sns/campus3dEntrancePlan.js";
import { originalResidence, familyBays, familyId, singleId, familyStairs,
  residenceFrame, singleLandings } from "../campus-sns/campus3dIshikawadaiResidencePlan.js";
import { residenceSite } from "../campus-sns/campus3dIshikawadaiResidenceSite.js";
import { wallFrame } from "../campus-sns/campus3dEnvelope.js";
import { readFileSync } from "node:fs";

const { features, dem, groundAt, at, world }=await sampleSite({detail:true});
const get=id=>features.find(f=>f.id===id);
const scene=world();
const near=(n,target,tol=.018)=>assert.ok(Math.abs(n-target)<tol,[n,target].join(" expected "));
const local=pts=>pts.map(p=>i1xy(...p));
const countRises=([x,y],[u,v],high)=>{
  const steps=Math.ceil(Math.hypot(u-x,v-y)/.04);
  let last=scene.floorBelow(x,y,high).z,n=0;
  for(let j=1;j<=steps;j++){
    const h=scene.floorBelow(x+(u-x)*j/steps,y+(v-y)*j/steps,high).z;
    if(h-last>.06)n++;
    last=h;
  }
  return n;
};
const both=(pts,z1,z2,limit)=>{
  for(const step of [.048,.09,.155]) for(const reverse of [false,true]){
    const result=traverse(scene,reverse?pts.toReversed():pts,reverse?z2:z1,step);
    assert.ok(result.ok,JSON.stringify(result));
    assert.ok(result.maxStep<limit,JSON.stringify(result));
    near(result.z,reverse?z1:z2,.095);
  }
};

test("I1 survey fit is conditional on the original building and openings",()=>{
  for(const id of ["i1-base","i1-bay","i1-e","i1-w","i1-stair-e","i1-stair-w"]){
    const f=get(id);
    assert.ok(fitsI1(f),id);
    const moved=structuredClone(f);
    moved.coords[2][0]+=.00001;
    assert.equal(fitsI1(moved),false);
    if(f.windows){
      const edit=structuredClone(f);
      edit.windows[0].top+=.2;
      assert.equal(fitsI1(edit),false);
    }
  }
  const east=get("i1-stair-e");
  near(i1st(toXY(i1Flight(east).coords[0]))[1],7.2);
  near(i1st(toXY(east.coords[0]))[1],2.1);
  assert.equal(i1Flight(east).gallery.levels.length,6);
  assert.equal(i1Flight(get("i1-stair-w")).gallery.levels.length,4);
  const changed={...east,levels:[...east.levels,30]};
  assert.equal(i1Flight(changed),changed);
  const elevated=dem.slopes.filter(i1PavedRamp);
  assert.deepEqual(elevated.map(s=>s.f.id).sort(),["i1-g-turn","i1-ramp-n","i1-ramp-s"]);
  for(const sl of elevated){
    assert.ok(!dem.terrainSlopes.includes(sl));
    assert.ok(!i1PavedRamp({...sl,f:{...sl.f,width:sl.f.width+.5}}));
  }
});

test("I1 six risers and switchback lead to the landing without clipping a post",()=>{
  const steps=dem.slopes.find(s=>s.f.id==="i1-entry-steps");
  // The sixth rise ends on the landing. Count height changes from
  // the road, including the upper edge of the last free tread.
  const levels=[steps.prof.e[0],...steps.treads.map(t=>t.top)];
  const rises=levels.slice(1).map((z,i)=>z-levels[i]).filter(h=>h>.05);
  assert.equal(rises.length,6);
  for(const h of rises)near(h,.98/6);
  for(const s of [33.25,i1Center,33.85]){
    both(local([[s,32],[s,24.10]]),29.95,30.93,.195);
  }
  both(local([[26.6,28],[26.6,25.1],[16.55,25.1],[16.55,23.34],[28.6,23.34],
    [29.1,24.12],[29.37,24.64],[31.55,24.64],[31.55,23.94]]),29.95,30.93,.035);
  for(const x of i1Arc)assert.ok(scene.blocked(...i1xy(x,26.29),30.93));
  // The centre of the old stand is on the new approach. Test the actual
  // faces from outside, beyond the fixed inner doors and their body radius.
  assert.ok(scene.blocked(...i1xy(i1MarkerS,markerT+.42),30.93));
  assert.ok(!scene.blocked(...i1xy(i1MarkerS,markerT+.56),30.93));
  assert.ok(scene.blocked(...i1xy(35.52,directory.t+.22),30.93));
  assert.ok(!scene.blocked(...i1xy(35.52,directory.t+.39),30.93));
  assert.ok(scene.blocked(...i1xy(i1Center,23.5),30.93));
  assert.ok(!scene.blocked(...i1xy(i1Center,23.94),30.93));
});

test("I1 piers, raised bed and guide are conditional on the original survey",()=>{
  const baseline=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features.filter(f=>f.id.startsWith("i1-"));
  const source=id=>baseline.find(f=>f.id===id);
  const deck=source("i1-shrubs-deck"),base=source("i1-base");
  assert.equal(deck.kind,"shrubs");
  assert.equal(get(deck.id).kind,"road");
  assert.ok(get(base.id).i1Cabinet && get(base.id).i1LowBed && get(deck.id).i1RaisedBed);
  assert.equal(i1Forecourt([base])[0],base);
  const moved=structuredClone(deck);
  moved.coords[2][0]+=.00016;
  assert.equal(i1Forecourt([base,moved])[0],base);
  const dais=source("i1-dais-2");
  assert.ok(!i1Forecourt([base,deck,{...dais,height:3.45}])[1].i1RaisedBed);
  for(const [id,sign] of [["i1-bay-pier-w",-1],["i1-bay-pier-e",1]]){
    const pier=source(id),changed=structuredClone(pier);
    changed.coords[3][1]+=.00006;
    assert.equal(i1Approach(changed),changed);
    const rect=get(id).coords.map(c=>i1st(toXY(c)));
    near((rect[0][0]+rect[2][0])/2,i1Center+sign*3.339);
    near(Math.max(...rect.map(v=>v[1])),23.449);
  }
  let posts=0;
  i1Obstacles(get(base.id),27.7,(ring,lo,hi)=>{if(Math.abs(hi-27.7-archCap)<.001)posts++;});
  assert.equal(posts,2);
  near(archCap,6.25,.055);
  const {s,t}=i1Guide;
  for(const [x,y] of [[s,t],[s,t+.32],[41.046,27.877],[41.061,28.35]]){
    assert.ok(scene.blocked(...i1xy(x,y),29.95));
  }
  both(local([[36.79,28.89],[42.28,28.89],[49.22,28.89]]),29.95,29.95,.03);
  for(const id of ["i1-ramp-n-rail","i1-ramp-div-rail"]){
    const row=[];
    const add=(_,a,b,r)=>{if(r===.021)row.push([a,b]);};
    assert.ok(i1RampRail(null,get(id),0,add));
    assert.equal(row.length,7);
    for(const [a,b] of row)assert.ok(a[1]<b[1]-.5);
    assert.equal(i1RampRail(null,{...get(id),height:1.2},0,add),false);
  }
});

test("I1–I3 drive avoids duplicate trunks, allows crossing the low curbs and preserves edited groups",()=>{
  const rows=[["i1-tree-9",46.545,47.918,.153],["i2-tree-e-3",37.198,42.786,.122],["elsi-tree-23",46.639,66.128,.122]];
  for(const [id,s,t,rise] of rows){
    const tree=get(id),g=groundAt(tree.coords[0]);
    assert.ok(tree.approachBranch);
    const [u,v]=i1st(toXY(tree.coords[0]));
    near(s,u);near(t,v);
    assert.ok(scene.blocked(...i1xy(s,t),g+rise));
    const x=s+(s<40?-.995:.989);
    near(scene.floorBelow(...i1xy(x,t),g+.25).z,g+rise);
    both(local([[x,t-2.35],[x,t+2.35]]),g,g,.182);
  }
  for(const s of [39.33,41.88,44.31])both(local([[s,30],[s,74]]),29.95,30.061,.04);
  const raw=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
  const edited=raw.find(q=>q.id==="i1-tree-10");
  assert.equal(get(edited.id),undefined);
  edited.coords[0][0]+=.00016;
  const result=pairCourtEntrances(raw);
  assert.equal(result.find(f=>f.id===edited.id),edited);
  assert.equal(result.find(f=>f.id==="i1-tree-9").crown,5);
  assert.ok(result.find(f=>f.id==="i2-tree-e-3").approachBranch);
});

test("I1 real curved leaves and I3 wind lobby exist with only the exterior loaded, day and night",()=>{
  const buildings=features.filter(f=>/^i[13]-/.test(f.id) && ["building","floor"].includes(f.type));
  setMeshPacking(true);
  try {
    for(const dark of [false,true]){
      const exterior=buildMesh(buildings,{groundAt,dark,inside:new Set()});
      for(const m of [exterior,exterior.glass,exterior.cull]){
        if(m?.count)assert.ok(m.pos.every(Number.isFinite));
      }
      const doors=exterior.doors.filter(d=>d.kind==="curved");
      assert.equal(doors.length,1);
      assert.equal(exterior.doors.filter(d=>d.kind==="bi").length,2);
      near(doors[0].z0,30.93);
      near(doors[0].z1,27.70+drumLintel-.014);
      for(const [j,q] of [doors[0].a,doors[0].b].entries()){
        near(i1st(q)[0],i1Center+(j?1:-1)*drumRadius);
        near(i1st(q)[1],drumT);
      }
      const open=[0], [x,y]=i1xy(i1Center,24.86);
      const closed=doorLeaves(doors,open);
      stepDoors(doors,open,{x,y,z:30.93},2);
      assert.equal(open[0],1);
      const opened=doorLeaves(doors,open);
      assert.ok(opened.glass.count && opened.solid.count);
      assert.notDeepEqual(closed.glass.pos,opened.glass.pos);
      stepDoors(doors,open,null,3);
      assert.equal(open[0],0);
    }
  } finally {setMeshPacking(false)}
});

test("I3 porch columns stop the player, I4 landing can be approached in either direction",()=>{
  const f=get("i3-canopy-w");
  const posts=i3PorchPosts(f,f.coords.map(toXY));
  assert.equal(posts.length,2);
  for(const {p} of posts)assert.ok(scene.blocked(...p,at(...p)));
  both([[129.12,-390.55],[128.70,-393.39],[134.74,-394.08]],29.95,31.425,.155);
  const g=navGraph();
  const route=(origin,destination,avoidStairs=false)=>computeRoute(g,{origin,destination,avoidStairs});
  assert.equal(route("gate_main","i4").path.at(-1),"ent_60");
  for(const origin of ["eki","i3","gate_main"]){
    assert.equal(route(origin,"i1").path.at(-1),"ent_59");
    assert.equal(route(origin,"i1",true).path.at(-1),"door_i1_w");
  }
});

test("I8 two visible stools, clear approach, seat ray and stand-up position",()=>{
  const seats=collectSeats([get("i8-int-1f-e")],groundAt).filter(s=>s.kind==="stool");
  assert.equal(seats.length,2);
  const [x,y,yaw,pitch]=WALK_VIEWS.find(v=>v.id==="i8lounge").walk;
  const a=yaw*Math.PI/180,b=(pitch-90)*Math.PI/180;
  const u=Math.sin(a),v=Math.cos(a);
  both([[x,y],[x+2.45*u,y+2.45*v]],28,28,.04);
  const hit=seatPick(seats,[x,y,29.62],[u*Math.cos(b),v*Math.cos(b),Math.sin(b)],28);
  assert.ok(hit);
  const pose=sitPose(hit.seat,hit.p,[x,y,28]);
  assert.equal(scene.blocked(...pose.stand,28),false);
});

test("I9 courtyard leads to the door via four risers or the north ramp",()=>{
  const direct=[[120.336,-454.908],[127.589,-455.82]];
  const bypass=[[120.378,-454.894],[119.031,-453.343],[119.416,-450.761],
    [126.968,-451.694],[126.483,-455.694],[127.242,-455.777]];
  both(direct,27.75,28.255,.136);
  both(bypass,27.75,28.255,.04);
  assert.equal(countRises(...direct,28.35),4);
  const g=navGraph();
  for(const origin of ["i5","i3","gate_main","eki"]){
    const route=avoidStairs=>computeRoute(g,{origin,destination:"i9",avoidStairs});
    assert.equal(route(false).path.at(-1),"ent_66");
    assert.equal(route(true).path.at(-1),"door_i9_w");
    const back=computeRoute(g,{origin:"i9",destination:origin,avoidStairs:true});
    assert.equal(back.path[0],"door_i9_w");
  }
  assert.ok(g.adj.ent_65?.length);
  assert.deepEqual(g.doors.i9,["ent_66","door_i9_w"]);
  const nine=get("oky-b-i9");
  const exterior=buildMesh([nine],{groundAt,inside:new Set()});
  assert.ok(exterior.pos.every(Number.isFinite));
  assert.equal(exterior.doors.filter(d=>d.motif==="bronzeEntry").length,1);
  const moved=structuredClone(nine);
  moved.coords[0][0]+=.00001;
  const altered=buildMesh([moved],{groundAt,inside:new Set()});
  assert.ok(!altered.doors.some(d=>d.motif==="bronzeEntry"));
});

test("International House descends to the south court, with separate upper and lower entrances",()=>{
  const road=[[75.122,-480.413],[89.24,-483.12],[88.65,-487.64],[85.71,-513.37],[84.14,-518]];
  const front=[...road,[73.42,-516.49],[73.91,-512.3]];
  const ramp=[...road,[83.44,-516.18],[77.36,-515.47],[77.51,-514.18],
    [82.35,-514.75],[82.50,-513.45],[74.43,-512.50]];
  both(front,27.70,25.454,.152);
  both(ramp,27.70,25.454,.042);
  assert.equal(countRises(front.at(-2),front.at(-1),25.58),4);
  const upper=[...road.slice(0,3),[87.059,-497.064],
    [84.463,-497.919],[83.808,-503.531],[82.407,-503.367]];
  both(upper,27.70,28.84,.168);
  assert.equal(countRises(upper.at(-3),upper.at(-2),28.93),13);
  assert.ok(scene.blocked(76.312,-515.549,24.927));
  assert.ok(scene.blocked(79.496,-515.083,25.06));
  const g=navGraph();
  for(const origin of ["i5","gate_main","eki","i3"]){
    const route=avoidStairs=>computeRoute(g,{origin,destination:"kokusai",avoidStairs});
    assert.equal(route(false).path.at(-1),"door_ih_s");
    assert.equal(route(true).path.at(-1),"door_ih_r");
  }
});

test("I2, I9 and the House keep each opaque colour gradient on a single material",()=>{
  // A smooth colour gradient may not sweep the material selector through
  // unrelated finishes, even across a small lift call button or a speaker.
  for(const dark of [false,true])for(const id of ["i2-1f","oky-b-i9","oky-b-kokusai"]){
    const mesh=buildMesh([get(id)],{groundAt,inside:new Set(),dark});
    assert.ok(mesh.count>0,id);
    const tag=i=>mesh.col[4*(mesh.index?mesh.index[i]:i)+3];
    for(let i=0;i<mesh.count;i+=3){
      if(tag(i)!==tag(i+1)||tag(i)!==tag(i+2))
        assert.fail([id,dark,i,tag(i),tag(i+1),tag(i+2)].join(" "));
    }
  }
});

test("I9 and the House keep static lights separate from both moving leaves",()=>{
  // The three 14-segment curves are 3 openings, not 42 windows.
  const sheets=(part,finish)=>{
    const scale=part.col.BYTES_PER_ELEMENT===1?1:255;
    let n=0;
    for(let i=3;i<part.col.length;i+=4)
      if(Math.abs(part.col[i]*scale-finish*255)<.01)n++;
    return n/6;
  };
  for(const [id,tag,fixed,floor] of [
    ["oky-b-i9",NINE_WEST,3*14+15*3+2+2,28.255],
    ["oky-b-kokusai",HOUSE_SOUTH,4+4+7+5,25.454]
  ]){
    for(const dark of [false,true]){
      const mesh=buildMesh([get(id)],{groundAt,inside:new Set(),dark});
      const doors=mesh.doors.filter(d=>d.motif==="bronzeEntry");
      assert.equal(doors.length,1);
      const [door]=doors;
      assert.equal(door.kind,"bi");
      assert.equal(door.pane,tag);
      assert.equal(sheets(mesh.glass,tag),fixed);
      assert.ok(sheets(mesh,SOUTH_PAVING)>0 && sheets(mesh,SOUTH_BOND)>0);
      assert.ok(surfaceRuns(mesh.glass).families.includes(COURT_GLASS));
      assert.ok(surfaceRuns(mesh).families.includes(ISHIKAWADAI));
      const x=(door.a[0]+door.b[0])/2,y=(door.a[1]+door.b[1])/2;
      const amount=[0];
      stepDoors(doors,amount,{x,y,z:floor},2);
      assert.equal(amount[0],1);
      for(const t of [0,.43,1]){
        const parts=doorLeaves(doors,[t]);
        assert.equal(sheets(parts.glass,tag),2);
        assert.equal(parts.glass.count,12);
        assert.ok(parts.glass.pos.every(Number.isFinite));
      }
    }
  }
});

test("The north lane meets the east drive and the upper return stays clear of the House steps",()=>{
  const house=get("oky-b-kokusai"),F=houseFrame(house,house.coords.map(toXY));
  const path=[[24.315,-9.36],[26.638,-9.36],[26.638,-1.912],[31.08,-1.912],[41,-1.912],[52.065,-1.912]];
  both(path.map(q=>F.at(...q)),26.96,27.26,.024);
  for(const [x,y] of [[25.127,1.733],[49.42,4.739]])assert.ok(scene.blocked(...F.at(x,y),27.545));
  assert.ok(!scene.blocked(...F.at(32,1.87),27.545));
  assert.ok(!scene.blocked(...F.at(24.331,-15.391),28.87));
  assert.ok(scene.blocked(...F.at(21.593,-15.541),28.87));
  assert.ok(scene.blocked(...F.at(23.673,-16.79),28.87));
  assert.ok(!scene.blocked(...F.at(23.673,-16.29),28.87));
  const mesh=buildMesh([house],{groundAt,inside:new Set()});
  const up=(s,d)=>raycastMesh(mesh,{o:[...worldOf(F.at(s,d)),32.172],d:[0,0,1]});
  assert.ok(up(26.62,-12.8)?.t<.55);
  assert.ok(up(12.8,-27.04)?.t<.55);
  assert.ok(!up(27.06,-12.8));
  const peak=raycastMesh(mesh,{o:[...worldOf(F.at(12.873,-13.284)),36],d:[0,0,-1]});
  near(36-peak.t,34.89,.069);
});

test("International House forecourt keeps a clear path on either side of the surveyed tree",()=>{
  const {at:pos}=residenceFrame(null);
  const hit=(a,b)=>{
    const q=pos(a,b);
    return scene.blocked(...q,at(...q));
  };
  assert.equal(get("ih-bike").streetFixture,"parkedCycle");
  for(const [a,b] of [[3.618,-26.692],[5.631,-26.307],[6.381,-25.7],[7.423,-26.687],[14.257,-34.437]])
    assert.ok(hit(a,b),[a,b].join(","));
  for(const [a,b] of [[12.99,-31.59],[17.48,-35.5]])assert.ok(!hit(a,b));
  for(const [x,y,d,z] of [[1.1,26,-30,24.909],[1.1,22.99,-32.6,24.895],[4.5,22.31,-36.1,24.863]]){
    both([pos(x,d),pos(y,d)],z,z,.009);
  }
});

test("The House rail plinth and its planted corner stop walkers at street level",()=>{
  const F=residenceFrame(null);
  for(const [a,b,dx,dy] of [[32.82,3.52,0,1],[49.41,3.42,0,1],[55.33,3.68,0,1],[26.612,2.26,-1,0]]){
    const start=F.at(a,b),end=F.at(a+dx,b+dy);
    for(const step of [.048,.057,.09,.155]){
      let [x,y]=start,z=at(x,y),stop=false;
      const vx=(end[0]-x)*step,vy=(end[1]-y)*step;
      for(let i=0;i<Math.ceil(2.1/step);i++){
        const m=scene.move(x,y,z,vx,vy);
        assert.ok(m.floor&&Math.abs(m.floor.z-z)<.012,[a,b,z,m.floor?.z].join(","));
        if(Math.hypot(m.x-x,m.y-y)<.001){stop=true;break;}
        x=m.x;y=m.y;z=m.floor.z;
      }
      const d=Math.hypot(x-start[0],y-start[1]);
      assert.ok(stop&&d>.42&&d<1.1,[a,b,step,d].join(","));
    }
  }
});

test("The stepped family block and the two returns of the single wing keep their own footprints",()=>{
  const F=residenceFrame(null);
  const mesh=id=>buildMesh([get(id)],{groundAt,inside:new Set()});
  const roof=(m,x,y)=>{
    const v=raycastMesh(m,{o:[...worldOf(F.at(x,y)),43.93],d:[0,0,-1]});
    return v?43.93-v.t:0;
  };
  const family=mesh(familyId),single=mesh(singleId);
  assert.equal(familyBays.length,9);
  assert.equal(familyStairs.length,2);
  assert.equal(singleLandings.length,2);
  for(const [a,b,y] of familyBays){
    const x=(a+b)/2;
    near(roof(family,x,y+.873),36.721,.051);
    assert.equal(roof(family,x,y-.393),0);
    assert.ok(scene.blocked(...F.at(x,y+.931),27.49));
  }
  for(const [x,y] of [[-27.573,-18.661],[-16.934,-42.874],[-4.406,-40.477],[-8.432,-9.183]])
    near(roof(single,x,y),34.309,.058);
  for(const [x,y] of [[-26.517,-45.27],[-10.45,-23.566],[-1.983,-30.674]]){
    if(x===-10.45)near(roof(single,x,y),24.985,.041); // lawn
    else assert.equal(roof(single,x,y),0);
    assert.ok(!scene.blocked(...F.at(x,y),24.983));
  }
  assert.ok(family.pos.every(Number.isFinite)&&single.pos.every(Number.isFinite));
  near(roof(mesh("oky-b-aux-115"),84,15),30.626,.047);
  near(roof(mesh("oky-b-aux-101"),84,21),31.468,.046);
});

test("The two residence models yield to editor changes without moving unrelated approaches",()=>{
  for(const id of [singleId,familyId]){
    const f=get(id),orig=f.coords.map(toXY);
    assert.ok(originalResidence(f,orig));
    for(const edit of [{height:f.height+.04},{groundRef:null},{material:"wood"},{panels:[{}]}])
      assert.ok(!originalResidence({...f,...edit},orig));
    const moved=structuredClone(f);
    moved.coords[3][0]+=.00001;
    assert.ok(!originalResidence(moved,moved.coords.map(toXY)));
    const data=residenceSite([moved]);
    assert.equal(data.length,1);
    const source=residenceSite([f]);
    assert.equal(residenceSite(source).length,source.length);
  }
});

test("The oblique residence leaf stops a perpendicular approach and lets a glancing walk slide past its tip",()=>{
  const F=residenceFrame(null);
  const ax=79.955,ay=11.189,tx=1.476,ty=.713,L=Math.hypot(tx,ty);
  const anchor=F.at(ax,ay),tip=F.at(ax+tx,ay+ty);
  const u=(tip[0]-anchor[0])/L,v=(tip[1]-anchor[1])/L;
  for(const step of [.048,.09,.155,.23]) for(const direct of [true,false]){
    const dx=direct?-ty/L:0,dy=direct?tx/L:1;
    const a=80.751-dx*1.897,b=11.528-dy*1.897;
    const start=F.at(a,b),end=F.at(a+dx*step,b+dy*step);
    let [x,y]=start,z=at(x,y),hit=false,cross=false;
    let out=0,along=0;
    for(let i=0;i<Math.ceil(6.44/step);i++){
      const m=scene.move(x,y,z,end[0]-start[0],end[1]-start[1]);
      assert.ok(m.floor&&Math.abs(m.floor.z-z)<.073);
      x=m.x;y=m.y;z=m.floor.z;
      hit ||= m.hit;
      along=(x-anchor[0])*u+(y-anchor[1])*v;
      out=(y-anchor[1])*u-(x-anchor[0])*v;
      if(along>0 && along<L)assert.ok(out<-.316,[direct,step,along,out].join(","));
      if(!cross && out>=0){
        assert.ok(along>L+.283,"escaped through the gate");
        cross=true;
      }
    }
    assert.ok(hit);
    assert.equal(cross,!direct);
    if(direct)assert.ok(out>-.612&&out<-.321&&along>.7&&along<1.04);
  }
});

test("Both approaches to the residence gate and ramp landings are continuous in both directions",()=>{
  const F=residenceFrame(null);
  const project=rows=>rows.map(q=>F.at(...q));
  const lane=[[25.727,-2.25],[31.185,-2.187],[41.173,-2.049],[46.15,-1.473],
    [49.231,-1.114],[54.175,-.474],[57.288,.683],[62.74,1.582],[65.9,2.447],
    [69.54,3.951],[74.4,6.979],[78.7,7.814],[81.67,7.835],[82.047,9.684],
    [82.156,11.426],[82.135,12.276],[81.57,12.994],[80.8,15.276],[80.3,20.961]];
  both(project(lane),27.346,27.693,.026);
  both(project([[-2.053,-16.722],[-7.317,-16.713],[-13.12,-16.697],[-16.16,-16.627]]),24.878,25.847,.047);
  both(project([[88.323,4.851],[89.325,4.685],[89.422,3.352],[88.091,3.298],
    [86.234,3.295],[81.641,3.292],[79.201,3.287],[79.1,2.814]]),27.634,28.121,.04);
  both(project([[-5.02,-17.877],[-8.567,-17.895],[-8.465,-28.648],[-8.472,-34.122],
    [-1.347,-34.079],[-1.43,-28.381],[4.381,-28.382]]),24.951,24.917,.055);
  for(const [x,y] of [[79.955,11.189],[81.046,11.723],[81.398,11.875],[48.781,-4.978],[67,6.64],[30.126,1.343],[39.57,1.358]]){
    const point=F.at(x,y);
    assert.ok(scene.blocked(...point,at(...point)+.035),[x,y].join(","));
  }
  assert.ok(!scene.blocked(...F.at(82.146,11.027),27.517));
});

test("The two curved roofs clear the aisle but stop a walker at their low backs",()=>{
  const F=residenceFrame(null);
  for(const [id,x,front,rear,g,z1,z2] of [
    ["oky-b-i9",59.336,13.51,15.68,27.624,29.86,29.26],
    [familyId,44.033,1.736,4.023,27.197,29.36,28.89]
  ]){
    const mesh=buildMesh([get(id)],{groundAt,inside:new Set()});
    const roof=y=>{
      const hit=raycastMesh(mesh,{o:[...worldOf(F.at(x,y)),36],d:[0,0,-1]});
      assert.ok(hit,id);
      return 36-hit.t;
    };
    near(roof(front),z1,.041);
    near(roof(rear),z2,.069);
    both([F.at(x,front-.63),F.at(x,front+.732)],g,g,.043);
    assert.ok(scene.blocked(...F.at(x,rear-.364),g));
  }
  for(const [x,y,z] of [[60.89,15.25,27.632],[45.22,3.63,27.2]])
    assert.ok(scene.blocked(...F.at(x,y),z));
});

test("B16 uses the west lane, preserves the pin and offers a clear stand position",()=>{
  const g=navGraph(),F=residenceFrame(null),route=computeRoute(g,{origin:"eki",destination:"bench_16",avoidStairs:true});
  const path=routePath(route.coords),i=route.path.indexOf("ih_turn");
  assert.ok(i>0);
  assert.deepEqual(route.path.slice(i).filter(k=>!k.startsWith("bend_")),["ih_turn","ih_drive","bench_16"]);
  near(Math.hypot(...path.xy[i+1].map((v,k)=>v-[89.023,-483.33][k])),0,.004);
  both(path.xy.slice(i),27.69,27.198,.039);
  const from=path.at(path.len),seat=get("ih-lane-bench");
  const seats=collectSeats([seat],groundAt);
  assert.equal(seats.length,1);
  const pin=NAV_SPOTS.find(q=>q.id==="bench_16");
  const target=toXY([pin.lng,pin.lat]);
  near(Math.hypot(...target.map((x,j)=>x-seats[0].c[j])),0,.015);
  const v=[target[0]-from[0],target[1]-from[1],seat.height-1.62];
  const hit=seatPick(seats,[...from,28.818],v.map(x=>x/Math.hypot(...v)),27.198);
  assert.ok(hit);
  const pose=sitPose(hit.seat,hit.p,[...from,27.198]);
  near(pose.z+pose.eye,28.407);
  assert.ok(!scene.blocked(...pose.stand,pose.z));
  const park=computeRoute(g,{origin:"eki",destination:"park_9",avoidStairs:true});
  const xy=routePath(park.coords).xy;
  both(xy.slice(-4),27.532,27.584,.051);
  near(Math.hypot(...xy.at(-1).map((x,j)=>x-F.at(61.061,12.062)[j])),0,.012);
});

// Read the generated path, including its intermediate bends. A single
// forward walk can otherwise succeed on the wrong landing.
function reviewedLeg(a,b){
  const {nodes,adj}=navGraph();
  const pos=id=>toXY([nodes[id].lng,nodes[id].lat]);
  for(const {to} of adj[a]){
    const path=[a,to];
    while(path.at(-1).startsWith("bend_")){
      const next=adj[path.at(-1)].filter(e=>e.to!==path.at(-2));
      assert.equal(next.length,1);
      path.push(next[0].to);
    }
    if(path.at(-1)===b)return path.map(pos);
  }
  assert.fail("missing walk "+a+" / "+b);
}

function parallelWalk(points,e){
  return points.map(([x,y],i)=>{
    const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],t=e/Math.hypot(dx,dy);
    return [x-dy*t,y+dx*t];
  });
}

test("ELSI service gate has five outer and four inner sockets on the paving",()=>{
  const posts=get("ig-bollards"),sockets=posts.coords.map(toXY);
  assert.equal(posts.coords.length,9);
  for(const [i,p] of sockets.entries()){
    const s=sevenST(p),z=posts.gateZ[i],row=i<5?0:1;
    const dx=s[0]-6.594,dy=s[1]-28.579;
    near(.11927*dx+.99286*dy,row?-.515:0,.003);
    near(.99286*dx-.11927*dy,.816*(row?i-6.5:i-2),.003);
    near(scene.pavedHeight(...p),z,.009);
    assert.ok(scene.blocked(...p,z));
  }
  for(const [x,t] of [[6.923,26.613],[6.276,26.389],[3.138,26.237],[2.202,22.134],[1.751,16.475]]){
    const p=sevenXY(x,t),z=scene.pavedHeight(...p);
    assert.ok(scene.blocked(...p,z));
    // The low ballast itself must not be a step up through the sign.
    near(scene.floorBelow(...p,z+.25)?.z,z,.008);
  }
  const objects=features.filter(f=>f.seven==="gate" || f===posts);
  const mesh=buildMesh(objects,{groundAt,clip});
  assert.ok(mesh.pos.length>2000 && mesh.pos.every(Number.isFinite));
  for(const [i,p] of sockets.entries()){
    const hit=raycastMesh(mesh,{o:[...worldOf(p),31.51],d:[0,0,-1]});
    near(31.51-hit?.t,posts.gateZ[i]+posts.height,.006);
  }
  for(const id of ["film-ig-manhole","elsi-gate-cover"])assert.equal(get(id).roadInset,"ironCover");
});

test("ELSI service gate, both side passages, public alley and upper lane stay distinct",()=>{
  // The surveyed curb moved the eastern sign. Its old footprint is now on the walkway.
  const fitted=get("elsi-gate-utilities").edgeFit;
  const east=fitted?[6.688,33.208,30.46]:[7.212,32.338,30.46];
  for(const x of [[-5.194,23.092,29.701],[-3.497,38.763,30.46],[-3.158,32.573,30.46],east]){
    const [u,v,z]=x;
    assert.ok(scene.blocked(...sevenXY(u,v),z));
  }
  if(fitted)assert.ok(!scene.blocked(...sevenXY(7.212,32.338),30.46));
  for(const id of ["ig-sign","ig-map","ig-directory"])assert.ok(get(id).gateBoard);
  assert.equal(get("elsi-gate-tracks").roadInset,"gateTracks");
  const walk=reviewedLeg("wp_mmap3cw1","wp_mmap3fcd");
  both(walk,30.437,30.337,.027);
  both(reviewedLeg("wp_mmap3fcd","ent_56"),30.337,30.405,.029);
  both(reviewedLeg("wp_mmap3fcd","wp_mmap3gcf"),30.337,30.378,.026);
  both(reviewedLeg("wp_mmap3gcf","wp_mmbpjsy8"),30.378,30.378,.023);
  both(reviewedLeg("wp_mmbpk38a","wp_mmbpjwgp"),30.44,28.953,.038);
  const lane=(u,v)=>sevenXY(6.594+.99286*u+.11927*v,28.579-.11927*u+.99286*v);
  for(const x of [-2.111,2.096])for(const d of [-.091,0,.091]){
    both([lane(x+d,1.96),lane(x+d,-1.791)],x>0?30.51:30.44,30.339,x>0?.079:.028);
  }
  assert.ok(scene.blocked(...sevenXY(.45,30.46),30.431));
  const under=sevenXY(12.766,29.652);
  assert.ok(!scene.blocked(...under,26.882));
});

test("ELSI west gate descends on asphalt instead of dropping at the apron",()=>{
  const route=reviewedLeg("wp_mmbpjsy8","wp_mmbpjrd5");
  for(const d of [-.139,0,.139])both(route.map(([x,y])=>[x+d,y]),30.378,29.968,.023);
  for(const [t,z] of [[11,30.36],[9,30.29],[7,30.23],[4,30.12],[2,30.05],[1,30.05]]){
    const q=sevenXY(-3.17,t);
    near(scene.floorBelow(...q,30.65)?.z,z,.046);
  }
});

test("The I2 west lane wraps the north corner and clears both rows of trees",()=>{
  const t="wp_mmbpjrd5",n="wp_mmbpjqd5",s="wp_mmbpjp06";
  for(const [a,b,z1,z2,max] of [
    [t,n,29.967,29.949,.014],[n,s,29.949,29.854,.016],
    [n,"ie1",29.949,29.988,.018],[s,"wp_mmbpgu73",29.854,29.95,.031]
  ]){
    const route=reviewedLeg(a,b);
    for(const offset of [0,.137,-.137,.194,-.194])both(parallelWalk(route,offset),z1,z2,max);
  }
  for(const [t,z] of [[-2.5,29.95],[-6,29.947],[-12,29.86],[-18,29.88],
                      [-24,29.918],[-31,29.86],[-41,29.827],[-50,29.833]]){
    const p=sevenXY(-7.6,t);
    near(scene.floorBelow(...p,30.39)?.z,z,.048);
  }
});

test("The two removable I2 plates are continuous over the stair nosings",()=>{
  for(const s of [22.682,22.846,23.06])both([6.128,3.54,3.345].map(d=>courtXY(s,d)),30,30.75,.072);
  for(const s of [24.239,24.384])both([1.61,.31,-.353].map(d=>courtXY(s,d)),30.75,31.05,.064);
  assert.ok(scene.blocked(...courtXY(31.85,3.81),30));
  assert.equal(get("elsi-tree-22").approachBranch,"porch");
  near(scene.floorBelow(...courtXY(31.562,6.983),30.31).z,30,.05);
});

test("The main entrance to W5 reaches both automatic leaves from the rising lane",()=>{
  const route=reviewedLeg("wp_mmaoiju8","ent_17");
  const z=navGraph().nodes.ent_17.routeZ;
  near(z,28.55);
  both(route,28.095,z,.036);
  both([route.at(-1),[-37.592,168.649]],z,28.57,.038);
});

test("Taki reaches the B1 doors above both lower flights, from either direction",()=>{
  const g=navGraph(),k="wp_mmbqruc0";
  const lower=reviewedLeg("wp_mmbqrgwp",k),upper=reviewedLeg(k,"wp_mmbqrya5");
  const door=reviewedLeg(k,"ent_2");
  for(const id of [k,"ent_2"])near(g.nodes[id].routeZ,29.4);
  for(const d of [-.29,0,.29]){
    const path=qs=>qs.map(([x,y])=>[x+d,y]);
    both(path(lower),25.9,29.4,.16);
    both(path(upper),29.4,33.85,.18);
    both(path([...door,[107.173,172.715]]),29.4,29.405,.023);
  }
});

test("The east stairs at W9 meet the reviewed path on both landings",()=>{
  const ramp=reviewedLeg("wp_mmc1lytp","wp_mmc1l33e");
  const h=q=>scene.pavedHeight(...q)??at(...q);
  const low=h(ramp[0]),high=h(ramp.at(-1));
  assert.ok(Math.abs(high-low)>3.9);
  both(ramp,low,high,.181);
});

test("The raised W5 tables keep their floor in both directions and in the arrival camera",()=>{
  const ramp=get("w5r-ramp");
  for(const [i,z] of [33.4,33.4,34.273,34.273,35].entries()){
    const p=toXY(ramp.coords[i]);
    const bridge=scene.surfacesAt(...p).find(hit=>hit.deck?.f?.id==="w5r-ramp");
    near(bridge?.z,z,.013);
  }
  const g=navGraph(),place=NAV_SPOTS.find(s=>s.id==="bench_9");
  for(const avoidStairs of [true,false]){
    const route=computeRoute(g,{origin:"eki",destination:place.id,avoidStairs});
    const path=routePath(route.coords);
    const start=route.path.indexOf("wp_mmbqrb3x");
    assert.ok(start>=0);
    both(path.xy.slice(start),33.4,35,.037);
    const view=arrivalView(scene,route.coords,place);
    near(view.z,35,.052);
    assert.ok(!scene.blocked(view.x,view.y,view.z));
    for(const r of [route,computeRoute(g,{origin:place.id,destination:"eki",avoidStairs})]){
      const p=routePath(r.coords);
      let z=35;
      for(let u=0;u<62;u+=.193){
        const s=r===route?p.len-u:u,here=p.floorAt(scene,s);
        assert.ok(here && Math.abs(here.z-z)<.053,[s,z,here?.z].join(" "));
        assert.ok(!scene.blocked(...p.at(s),here.z));
        z=here.z;
      }
    }
  }
});

test("I9 lobby stops at the lift and the south planting clears the approach to I5",()=>{
  const ring=get("oky-b-i9").coords.map(toXY);
  const axes=wallFrame(null,ring[0],ring[1],1,27.728);
  const {at:point}=wallFrame(null,ring[0],axes.at(1,-.01061),1,27.728);
  both([[4.9,7.78],[4.92,-1.74],[5.426,-1.74]].map(q=>point(...q)),27.75,28.255,.136);
  assert.ok(scene.blocked(...point(3.621,-1.237),28.273));
  assert.ok(!scene.blocked(...point(4.94,-1.204),28.273));
  assert.ok(scene.blocked(...point(4.94,-3.198),28.273));
  assert.ok(scene.blocked(...point(-.55,16.3),27.789));
  assert.ok(scene.blocked(...point(17.67,3.76),27.789));
  assert.ok(!scene.blocked(...point(17.67,4.57),27.789));
});

test("I2, I6 and I8 keep one sliding pair when the rooms are streamed",()=>{
  // Count individual glass sheets in the actual draw groups. Duplicating
  // their reverse faces would visibly darken the pair in front of the lobby.
  function panes(part,tag) {
    const scale=part.col.BYTES_PER_ELEMENT===1?1:255;
    let n=0;
    for(let i=3;i<part.col.length;i+=4)
      if(Math.abs(part.col[i]*scale-tag*255)<.01)n++;
    return n/6;
  }
  for(const [id,motif,start,end,z0,z1] of [
    ["i2","i2Entry",[100.348,-352.543],[89.231,-349.678],30,31.05],
    ["i6","i6Entry",[59.583,-415.587],[58.369,-426.581],27.70,28.10],
    ["i8","i8Entry",[122.835,-425.181],[121.684,-435.286],27.70,28]
  ]){
    const group=features.filter(f=>f.id.startsWith(id+"-") && ["building","floor"].includes(f.type));
    const entrance=inside=>{
      const mesh=buildMesh(group,{groundAt,inside});
      const door=mesh.doors.find(d=>d.motif===motif);
      assert.ok(door,motif);
      assert.equal(door.kind,"bi");
      const tag={i2:TWO_EAST,i6:SIX_NORTH,i8:EIGHT_NORTH}[id];
      const sheet=id==="i8"?mesh.glass:mesh.veil;
      assert.equal(panes(sheet,tag),id==="i8"?6:id==="i2"?7+35+1:3);
      if(id==="i6"){
        assert.equal(panes(sheet,SIX_BAY),6+2);
        assert.equal(panes(sheet,SIX_STRIP),8+3*(8+6));
      }
      // Four 4-part sashes at each level, plus six columns with
      // six clear panels under the cap of the projecting central bay.
      if(id==="i8")assert.equal(panes(sheet,EIGHT_STRIP),4*4*4+6*6);
      for(const t of [0,.59,1]){
        const leaves=doorLeaves([door],[t]);
        assert.equal(panes(leaves.glass,tag),2);
        assert.equal(leaves.glass.count,12);
      }
      near(door.z0,z1);
      const x=(door.a[0]+door.b[0])/2,y=(door.a[1]+door.b[1])/2;
      assert.equal(mesh.doors.filter(d=>Math.hypot((d.a[0]+d.b[0])*.5-x,(d.a[1]+d.b[1])*.5-y,d.z0-z1)<.18).length,1);
      const amount=[0];
      stepDoors([door],amount,{x,y,z:z1},2);
      assert.equal(amount[0],1);
      return door;
    };
    assert.deepEqual(entrance(new Set()),entrance(null));
    const turns = id==="i2" ? [[25.65,3.29],[25.70,-.788],[27.109,-.792]].map(q=>courtXY(...q)) : [];
    both([start,...turns,end],z0,z1,id==="i8"?.181:.16);
  }
});

test("I2, I6 and I8 stair-free navigation reaches the entrance without visiting a stair",()=>{
  const g=navGraph();
  for(const [id,arrival,bypass,z0,z1,points] of [
    ["i2","ent_58","door_i2_n",30,31.05,[[100.465,-351.711],[101.062,-344.366],[95.612,-343.707],[96.1,-339.673],[94.492,-339.478],[93.327,-349.109],[91.315,-348.866],[91.214,-349.658]]],
    ["i6","ent_61","door_i6_e",27.7,28.1,[[59.736,-418.281],[68.20,-419.27],[67.56,-424.40],[59.02,-423.45]]],
    ["i8","ent_62","door_i8_w",27.7,28,[[121.281,-424.943],[117.11,-426.34],[116.48,-431.84],[121.81,-432.38]]]
  ]){
    both(points,z0,z1,.036);
    assert.deepEqual(traverse(scene,points,z0).risers,[]);
    for(const origin of ["gate_main","eki","i3"]){
      const route=avoidStairs=>computeRoute(g,{origin,destination:id,avoidStairs});
      assert.equal(route(false).path.at(-1),arrival);
      assert.equal(route(true).path.at(-1),bypass);
      assert.equal(route(true).hasStairs,false);
    }
  }
});

test("A generated printed sign without relief lists cannot stop the campus mesh worker",()=>{
  // The first version of the generated S2 sign omitted both arrays.
  // Mesh workers receive programmatic additions after feature parsing.
  const sign={id:"test-printed",type:"sign",style:"steel",bearing:97.7,
    coords:[get("i8-main").coords[0]],z:1.529,width:.53,height:.314,legs:0,thickness:.012,
    face:"#9c2928",texts:[{t:"案内",h:.078,w:.445,x:.265,y:.181,c:"#fffdf7",a:"c",b:600}]};
  const render=f=>buildMesh([f],{groundAt,clip,pal:PALETTES.light});
  const raw=render(sign),normalized=render({...sign,lines:[],rules:[],panels:[]});
  assert.ok(raw.count>0 && raw.pos.every(Number.isFinite));
  assert.equal(raw.count,normalized.count);
  assert.deepEqual(raw.pos,normalized.pos);
});

test("Ishikawadai glass and tile never replace the original statue, benches, hedge or W5 decking",()=>{
  const ids=["kura-louver-statue","hon-lect-bench-1b","lw-north-plant","w5r-deck","w5r-step-entry-top"];
  try{
    for(const packed of [false,true]){
      setMeshPacking(packed);
      for(const id of ids){
        const f=get(id);
        assert.ok(f,id);
        const mesh=buildMesh([f],{groundAt,clip,pal:PALETTES.light});
        assert.ok(mesh.count>0,id);
        for(const part of [mesh,mesh.cull,mesh.glass,mesh.veil,mesh.thin]){
          if(!part?.count || !part.nrm)continue;
          const families=surfaceRuns(part)?.families||[];
          assert.ok(!families.includes(ISHIKAWADAI) && !families.includes(COURT_GLASS),id);
        }
      }
    }
  }finally{setMeshPacking(false)}
});

test("I2 east court follows the four visible trunks, side access and rail return",()=>{
  const palms=features.filter(f=>f.courtLean);
  assert.equal(palms.length,4);
  const blocked=(s,d)=>{
    const pt=courtXY(s,d);
    return scene.blocked(...pt,at(...pt));
  };
  for(const f of palms){
    const point=toXY(f.coords[0]);
    assert.equal(scene.blocked(...point,at(...point)),true,f.id);
  }
  for(const [s,d] of [[31.56,5.76],[51.32,1.94],[49.94,.44],[35,1.74],[27.3,.034],[27.53,2.88]])
    assert.equal(blocked(s,d),true,[s,d].join());
  for(const [s,d] of [[32.58,5.85],[36.64,6.59],[51.32,2.47],[35,1.09],[28.13,.724]])
    assert.equal(blocked(s,d),false,[s,d].join());
  const ramp=dem.slopes.find(sl=>sl.f.id==="i2-ramp");
  assert.ok(ramp && !dem.terrainSlopes.includes(ramp));
  // IMG_0729 122.36 and i2ent3. Both sides of the return are solid.
  // The old direct entry beside the first fan palm is now a railing.
  assert.equal(ramp.xy.length,8);
  for(const [s,d] of [[32.877,2.864],[36.221,3.54],[35.21,2.171],
    [38.743,1.336],[38.743,2.791],[38.763,2.16],[38.965,1.15]]){
    assert.equal(blocked(s,d),true,"guard "+[s,d]);
  }
  for(const [s,d] of [[33.84,3.57],[35.93,2.85],[37.959,2.114],[35.97,1.225]])
    assert.equal(blocked(s,d),false,"lane "+[s,d]);
  const z=(s,d)=>at(...courtXY(s,d));
  assert.ok(z(35.98,2.857)>z(35.07,2.857)+.04);
  assert.ok(z(35.98,1.238)<z(35.07,1.238)-.06);
  assert.ok(Math.abs(z(37.941,2.857)-z(37.941,1.238))<.01);
  for(const shift of [-.143,0,.143]){
    const lane=[[33.87,5.54],[33.87,2.85+shift],[37.935+shift,2.85+shift],
      [37.935+shift,1.22+shift],[28.223,1.22+shift],[28.223,-.79],
      [27.112,-.79],[27.112,-2.151]].map(t=>courtXY(...t));
    both(lane,30,31.05,.039);
  }
  const stairs=[[25.65,6.73],[25.65,3.29],[25.70,-.788],[27.109,-.792],[27.109,-2.305]].map(q=>courtXY(...q));
  assert.deepEqual(traverse(scene,stairs,30).risers,["i2-porch-steps","i2-porch-steps2"]);
  assert.equal(countRises(courtXY(25.65,5.45),courtXY(25.65,3.335),31.14),5);
  assert.equal(countRises(courtXY(25.77,.94),courtXY(25.77,-.31),31.14),2);
});

test("I2 east portico pairs survey ledges to wall openings and leaves the full approach clear",()=>{
  const shell=get("i2-main");
  assert.equal(shell.twoCourt,true);
  const ref=shell.windows.filter(w=>w.twoSash);
  assert.equal(ref.length,35);
  for(const style of ["standard","grate","small","landing","slot"])
    assert.equal(ref.filter(w=>w.twoSash===style).length,
      {standard:28,grate:1,small:2,landing:3,slot:1}[style]);
  assert.equal(get("i2-roof-ph-e").windows.filter(w=>w.twoSash==="high").length,1);
  for(const j of [1,2,3]){
    const f=get("i2-"+j+"f");
    assert.equal(f.walls[3].wins.length,j===1?5:7);
    assert.equal(f.walls[5].wins.length,4);
    for(const i of [3,4,5]){
      const w=f.walls[i],a=toXY(w.coords[0]);
      for(const [s,t,b,h] of w.wins){
        assert.ok(t>s && h>b && b>=0 && h<=w.h);
        assert.ok(ref.some(v=>{
          const q=toXY(v.coords[0]);
          return Math.abs(.120075*(q[0]-a[0])+.992765*(q[1]-a[1])-s)<.014 &&
            v.bottom<f.z+h && v.top>f.z+b;
        }));
      }
    }
  }
  for(const s of [22.019,24.465,26.909,29.343]){
    assert.ok(scene.blocked(...courtXY(s,2.927),30.75));
    if(s<26)assert.ok(!scene.blocked(...courtXY(s+1.311,2.927),30.75));
  }
  const raw=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
  // On the north side the rail closes the raised return. The landing
  // is open at floor height, with a fixed pair and two moving leaves.
  for(const [s,d] of [[28.22,2.927],[24.431,-1.296],[25.323,-1.296],[28.56,-1.296]])
    assert.ok(scene.blocked(...courtXY(s,d),31.05),[s,d].join());
  for(const [s,d] of [[27.107,-.724],[27.107,-1.296],[28.173,2.414],[28.207,1.114]])
    assert.ok(!scene.blocked(...courtXY(s,d),31.05),[s,d].join());
  const post=raw.find(f=>f.id==="i2-canopy-col-3");
  post.coords[0][1]+=.00002;
  const result=pairCourtEntrances(raw);
  assert.equal(result.find(f=>f.id===post.id),post);
  assert.equal(result.find(f=>f.id==="i2-main").twoCourt,undefined);
});

test("I2 fixed pair, door track, recessed display and paving agree with the streamed floor",()=>{
  const group=features.filter(f=>f.id.startsWith("i2-") && ["building","floor"].includes(f.type));
  for(const inside of [new Set(),null]){
    const mesh=buildMesh(group,{groundAt,inside});
    const hit=(s,d,h,ns,nd,nh,passes=["","floors","cull","thin","screen"])=>{
      const a=worldOf(courtXY(s,d)),b=worldOf(courtXY(s+ns,d+nd));
      return raycastMesh(mesh,{o:[...a,h+30],d:[b[0]-a[0],b[1]-a[1],nh]},passes)?.t;
    };
    // The two fixed bays are now inboard of the original shell plane.
    near(hit(24.11,1.16,1.79,0,-1,0,["veil"]),2.437,.025);
    near(hit(26.12,-.59,1.84,0,0,-1),.786);
    near(hit(26.12,-.43,2.49,-1,0,0),3.054);
    near(hit(26.12,-.43,2.49,1,0,0),2.751);
    const door=mesh.doors.find(d=>d.motif==="i2Entry");
    const p=courtXY(27.107,-1.306);
    near((door.a[0]+door.b[0])/2,p[0],.075);
    near((door.a[1]+door.b[1])/2,p[1],.075);
    if(!inside){
      // The display leans over the aisle. Both rays must hit its face.
      near(hit(26.12,-1.774,2.48,1,0,0),2.545,.006);
      near(hit(26.12,-1.774,3.06,1,0,0),2.422,.006);
    }
  }
});

test("I2 west link has an unobstructed rubber incline through both shells",()=>{
  for(const host of ["i2-main","i2-lab1"]){
    const wing=get(host);
    assert.ok(wing.labLink);
    assert.ok(wing.windows.some(w=>w.kind==="opening" && w.bottom===.803));
  }
  const run=[-7.81,-10.77,-11.64,-12.84,-14.55].map(d=>courtXY(25.495,d));
  both(run,31.05,30.80,.091);
  const remote=get("i2-1f").items[44];
  assert.ok(remote.coords.every(ll=>{
    const a=toXY(ll),b=courtXY(27.95,-9.713);
    return Math.hypot(a[0]-b[0],a[1]-b[1])>2;
  }));
});

test("I6 canopy, planting and entrance cover the measured frontage and no gap remains at the ramp",()=>{
  const roof=get("i6-canopy-n");
  assert.equal(roof.coords.length,28);
  const a=toXY(roof.coords[13]),b=northXY(15.229,4.166);
  assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<.012);
  assert.ok(roof.base<4 && roof.height>4.70);
  assert.equal(features.filter(f=>f.id.startsWith("i6-north-bed-")).length,4);
  for(const d of [.31,.94,1.53]){
    let prev=28.1;
    for(let s=20.2;s<25.69;s+=.009){
      const z=at(...northXY(s,d));
      assert.ok(Math.abs(z-prev)<.019,[s,d,z,prev].join());
      prev=z;
    }
  }
  assert.equal(scene.blocked(...northXY(sixEntry.center+3*sixEntry.pitch,.125),28.1),true);
  assert.equal(scene.blocked(...northXY(17.6,.438),28.1),false);
  assert.equal(scene.blocked(...northXY(8.45,1.95),27.7),true);
  assert.equal(countRises(northXY(17.6,4.81),northXY(17.6,1.41),28.3),2);
  const bay=get("i6-bay-n");
  assert.equal(bay.boards.length,2);
  for(let j=0;j<2;j++){
    const edge=toXY(bay.coords[j+1]),end=northXY(j?sixTower.right:sixTower.left,sixTower.d);
    assert.ok(Math.hypot(edge[0]-end[0],edge[1]-end[1])<.012);
    const top=bay.boards[j].tops;
    assert.deepEqual(top,[17.082,17.082,18.04,18.04]);
  }
  assert.equal(get("i6-main").windows.filter(w=>w.panes===6&&
    Math.abs(toXY(w.coords[0])[0]-northXY(22.3,0)[0])<.02).length,3);
});

test("I1 two south lightwells use the inner stair on each side with no barrier across the landing",()=>{
  assert.equal(get("i1-base").i1Wells,true);
  for(const {name,left,right,low,high,z} of wells){
    near(get("i1-south-well-"+name).elev,27.70+z);
    const turn=high+Math.sign(high-low)*1.28,center=(left+right)/2;
    for(const t of [-.776,-1,-1.22]){
      both(local([[turn,-4.21],[turn,t],[center,t]]),27.70,27.70+z+.009,.18);
      assert.equal(countRises(i1xy(center,t),i1xy(turn,t),28),wellRises);
    }
    assert.ok(scene.blocked(...i1xy(center,-1.89),27.7));
    assert.ok(scene.blocked(...i1xy(center,-1.89),27.7+z+.009));
    assert.ok(scene.blocked(...i1xy((high+low)*.5,-.37),27.7+z*.5));
  }
  for(const [a,b] of cases)assert.ok(scene.blocked(...i1xy((a+b)*.5,-1.22),27.7));
  both(local([[-1.04,-4.33],[65.5,-4.33]]),27.7,27.7,.052);
  const base=get("i1-base");
  const {i1Wells:_,...plain}=base;
  const moved={...get("i1-g-s"),elev:27.96};
  assert.deepEqual(i1Forecourt([plain,moved]),[plain,moved]);
});

test("Smoked I6 glass retains a single material per triangle, including the lower bronze tint",()=>{
  try{
    for(const packed of [false,true]){
      setMeshPacking(packed);
      for(const dark of [false,true]){
        const {veil}=buildMesh([get("i6-main")],{groundAt,clip,pal:PALETTES.light,dark});
        const scale=veil.col.BYTES_PER_ELEMENT===1?1:255;
        const tag=k=>Math.round(veil.col[4*(veil.index?veil.index[k]:k)+3]*scale);
        let glass=0;
        for(let i=0;i<veil.count;i+=3){
          const t=tag(i);
          if(t===219)glass++;
          assert.equal(tag(i+1),t);
          assert.equal(tag(i+2),t);
        }
        assert.ok(glass>=140);
      }
    }
  }finally{setMeshPacking(false)}
});

test("I6 four groups of rounded balconies retain the deck and solid rail under the pitched eaves",()=>{
  for(const [j,sign,d,offset,h] of [[1,-1,41,1.543,17.173],[2,-1,9,1.412,17.118],
    [3,1,41,1.471,17.209],[4,1,9,1.578,17.141]]){
    const id="i6-balc-"+j+"-";
    const side=u=>northXY((sign>0?36.10:0)+sign*u,-d);
    const hood=get(id+"roof");
    assert.equal(hood.sixHood,j-1);
    const roof=buildingRoof(hood),under=buildingSoffit(hood,hood.coords.map(toXY));
    near(roof.hAt(side(.0)),h);
    assert.ok(roof.hAt(side(.10))-roof.hAt(side(1.23))>.83);
    for(const u of [.03,.35,.872,1.243])
      near(roof.hAt(side(u))-under.at(side(u)),.137,.002);
    for(const n of [2,3,4]){
      const f=get(id+n),z=27.70+6.32+4*(n-2);
      assert.equal(f.sixStack,j-1);
      const gap=side(.95);
      near(scene.floorBelow(...gap,z+.18).z,z);
      assert.ok(!scene.blocked(...gap,z+.03),id+n);
      assert.ok(scene.blocked(...side(offset),z+.03));
    }
  }
  // A single edited return is never paired with a replacement canopy.
  const raw=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
  const moved=raw.find(f=>f.id==="i6-balc-2-3");
  moved.panels[1].zs[2]+=.22;
  const result=pairCourtEntrances(raw);
  assert.equal(result.find(f=>f.id===moved.id),moved);
  assert.equal(result.find(f=>f.id==="i6-balc-2-roof").sixHood,undefined);
  assert.equal(result.find(f=>f.id==="i6-balc-4-roof").sixHood,3);
});

test("I6 east wall stays inside the cladding and each bay return stops the walk",()=>{
  for(let i=1;i<=4;i++){
    const f=get("i6-"+i+"f"),z=27.70+f.z;
    for(const w of f.walls.slice(0,5))near(w.t,.55);
    for(const s of [-.49,36.59])assert.ok(!scene.blocked(...northXY(s,-25.0),z+.021));
    for(const s of [.0,36.1])assert.ok(scene.blocked(...northXY(s,-25.0),z+.021));
    const strip=f.walls[3].wins[0];
    const win=get("i6-main").windows.find(w=>w.sixStrip&&w.bottom>f.z&&w.top<f.z+f.height);
    near(strip[2]+f.z,win.bottom);
    near(strip[3]+f.z,win.top);
    if(i===1)continue;
    assert.ok(f.walls[5].shellGlazing);
    for(const s of [15.34,21.04]){
      both([northXY(s,-.44),northXY(s,.81)],z,z,.018);
      assert.ok(scene.blocked(...northXY(s,1.46),z+.022));
    }
  }
  const raw=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
  const second=raw.find(f=>f.id==="i6-2f");
  second.walls[1].t=.382;
  second.walls[5].coords[0][0]+=.0001;
  const edited=pairCourtEntrances(raw).find(f=>f.id==="i6-2f");
  assert.equal(edited.walls[1],second.walls[1]);
  assert.equal(edited.walls[5],second.walls[5]);
  assert.deepEqual(edited.coords,second.coords);
});

test("I6 stair shoulder, ramp and lobby cushions agree with the walking surface",()=>{
  for(const s of [20.58,20.88,21.68,22.61]){
    const pts=[northXY(s,4.81),northXY(s,.94)];
    both(pts,27.7,at(...pts[1]),.19);
  }
  for(const d of [.55,.95,1.51])
    both([northXY(26.02,d),northXY(20.27,d)],27.7,28.1,.02);
  const seats=collectSeats([get("i6-1f")],groundAt).filter(s=>s.kind==="bench"&&Math.abs(s.z0-28.1)<.009);
  assert.equal(seats.length,3);
  for(const seat of seats){
    for(const side of [-1,1]){
      const p=[seat.c[0]+.421*side,seat.c[1]-.047*side];
      const pose=sitPose(seat,p,[p[0],p[1]+.76,28.1]);
      near(pose.z,28.1);
      near(pose.eye,1.231);
      assert.equal(scene.blocked(...pose.stand,28.1),false);
      near(scene.floorBelow(...pose.stand,28.29).z,28.1);
    }
  }
});

test("I5 edits take priority over both surveyed entrances",()=>{
  const originals=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url),"utf8")).features
    .filter(f=>f.id.startsWith("i5-"));
  const model=fiveApproach(originals);
  assert.equal(model.filter(f=>f.five==="shell").length,3);
  assert.equal(fiveApproach(model),model);
  for(const key of ["i5-e","i5-drum","i5-ent1-canopy","i5-n"]){
    const changed=structuredClone(originals),part=changed.find(f=>f.id===key);
    if(key==="i5-e")part.windows[0].bottom+=.015;
    else part.coords[0][0]+=.000001;
    assert.equal(fiveApproach(changed),changed,key);
  }
});

test("I5 east and service entrances connect through both overlapping shells",()=>{
  const group=features.filter(f=>f.five);
  assert.equal(group.filter(f=>f.five==="shell").length,3);
  const hall=[[37.91,-38.5],[28,-38.5],[18.11,-38.5],[14.1,-38.5],[14.25,-31.1],
    [11.923,-31.1],[11.923,-22.238],[19.86,-22.238]];
  both(hall.map(p=>fiveXY(...p)),27.75,27.75,.09);
  for(const p of [[14.65,-21.829],[14.65,-22.661],[30.81,-35.354],[11.54,-34.82],[28.485,-39.23]])
    assert.ok(scene.blocked(...fiveXY(...p),27.87),JSON.stringify(p));
  for(const dark of [false,true]){
    const {doors}=buildMesh(group,{groundAt,dark,inside:new Set()});
    const entry=doors.find(d=>d.motif==="i5Entry"),service=doors.find(d=>d.motif==="i5Service");
    assert.equal(doors.length,2);
    assert.equal(entry.kind,"bi");
    assert.equal(service.kind,"room");
    const opens=[0,0];
    const point=fiveXY(14.602,-22.238);
    assert.ok(roomDoorBlocked(doors,opens,...point,27.87));
    stepDoors(doors,opens,{x:point[0],y:point[1],z:27.87},1);
    assert.ok(!roomDoorBlocked(doors,opens,...point,27.87));
    assert.equal(opens[doors.indexOf(service)],1);
    assert.equal(opens[doors.indexOf(entry)],0);
    const parts=doorLeaves(doors,opens);
    assert.ok(parts.solid.count && parts.glass.count);
  }
});

test("I8 original outlines retain the surveyed bays, while later edits take precedence",()=>{
  const original=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url),"utf8")).features
    .filter(f=>f.id.startsWith("i8-") || f.id==="rd-i-g2");
  const initial=pairCourtEntrances(original);
  const result=eightApproach(initial);
  assert.equal(eightApproach(result),result);
  const shell=get("i8-main");
  assert.ok(shell.eastBank);
  const short=shell.windows.filter(w=>w.kind==="opening" && w.top-w.bottom<2);
  assert.equal(short.filter(w=>w.panes!==4).length,16);
  assert.equal(short.filter(w=>w.panes===4 && w.bottom===1.173).length,1);
  assert.deepEqual(get("i8-int-1f-e").walls[2].wins[0],[.856,4.491,.873,2.378]);
  const changed=structuredClone(initial);
  const south=changed.find(f=>f.id==="i8-main").windows.find(w=>w.panes===3 && w.bottom===1.3);
  south.bottom=1.35;
  const preserved=eightApproach(changed).find(f=>f.id==="i8-main");
  assert.ok(!preserved.southLight && preserved.windows.some(w=>w.bottom===1.35));
  assert.equal(shell.windows.filter(w=>w.kind==="opening" && w.top-w.bottom>10).length,1);
  assert.equal(get("i8-arch").coords.length,28);
  for(const id of ["i8-arch","i8-ramp","i8-sign","i8-porch-step"]){
    const edited=structuredClone(initial);
    edited.find(f=>f.id===id).coords[0][0]+=.00001;
    assert.equal(eightApproach(edited),edited);
  }
  const custom=structuredClone(initial);
  custom.find(f=>f.id==="i8-estair").height+=.1;
  custom.find(f=>f.id==="i8-int-1f").walls[11].coords[0][0]+=.00001;
  const after=eightApproach(custom);
  assert.ok(!after.find(f=>f.id==="i8-estair").eastFlight);
  assert.ok(!after.find(f=>f.id==="i8-int-1f").eightVestibule);
  assert.equal(after.find(f=>f.id==="i8-main").windows.filter(w=>w.kind==="door").length,3);
});

test("I8 door, cart, showcase and vending machine align with the walkable lobby",()=>{
  const floor=get("i8-int-1f");
  assert.ok(floor.eightVestibule);
  assert.equal(floor.items.filter(it=>it.eightFitting).length,11);
  assert.deepEqual([eightLockers.columns,eightLockers.tiers],[3,10]);
  assert.ok(scene.blocked(...elsiXY(liftNotice.s,liftNotice.t),28));
  assert.equal(scene.blocked(...elsiXY(32.29,-7.592),28),false);
  const list=collectInteract([floor],groundAt);
  assert.equal(list.machines.length,1);
  const a=elsiXY(34.64,-4.874),b=elsiXY(35.64,-4.874);
  assert.equal(pickInteract(list,[...a,29.56],[b[0]-a[0],b[1]-a[1],0])?.kind,"vend");
  const graph=navGraph();
  for(const avoidStairs of [false,true]){
    const r=computeRoute(graph,{origin:"gate_main",destination:"vend_d_9",avoidStairs});
    assert.ok(r.path.includes(avoidStairs?"door_i8_w":"ent_62"));
    if(avoidStairs)assert.ok(!r.hasStairs);
  }
  const f=points=>points.map(q=>elsiXY(...q));
  const entry=[33.774,4.2];
  for(const end of [
    [[33.774,-7.2],[32.705,-7.2]],
    [[33.774,-7.05],[35.05,-7.05],[35.05,-9.8],[37.36,-9.8]],
    [[33.774,-8.4],[35.53,-9.65],[35.53,-14.21],[33.372,-14.21],[33.372,-15.34]],
    [[33.774,-8.4],[35.44,-9.52],[35.44,-11.99],[33.011,-11.99]],
    [[33.774,-8.72],[32.518,-9.512],[29.448,-9.512]]
  ])both(f([entry,...end]),27.7,28,.181);
  both(f([[28.19,4.12],[28.19,-3.1],[33.78,-3.1],[33.78,-5.98]]),27.7,28,.034);
  for(const q of [[35.9,-4.832],[34.52,-6.237],[31.816,-4.45],[35.978,-8.496],[32.308,-8.633],[29.214,.241],[36.81,1.114]])
    assert.ok(scene.blocked(...elsiXY(...q),28),String(q));
  assert.equal(countRises(elsiXY(33.774,2.1),elsiXY(33.774,.54),28.05),1);
  both(f([[32.48,2.11],[32.48,-3.003]]),27.7,28,.086);
});

test("I8 lift leaves use the same moving car and doorway collider as the lobby",()=>{
  const lifts=collectLifts(features.filter(f=>f.id.startsWith("i8-int-")),groundAt,floorG0);
  const L=lifts.find(l=>l.levels.some(k=>k.archedDoors));
  assert.ok(L);
  assert.equal(L.levels.length,4);
  const state=liftState(L,0),atDoor=elsiXY(31.8,-7.6);
  const button=liftButtons(L,state).find(b=>b.kind==="hall" && b.k===0);
  const eye=[...elsiXY(32.857,-6.95),29.62];
  const dir=button.c.map((v,i)=>v-eye[i]);
  assert.ok(Math.hypot(...button.c.slice(0,2).map((v,i)=>v-elsiXY(31.85,-6.95)[i]))<.04);
  assert.equal(liftPick([L],[state],eye,dir.map(v=>v/Math.hypot(...dir)))?.kind,"hall");
  const leaves=()=>liftMeshes([L],[state]).solid;
  state.door=0;
  const shut=leaves();
  assert.ok(liftBlocked([L],[state],...atDoor,28));
  state.door=1;
  const opened=leaves();
  assert.ok(!liftBlocked([L],[state],...atDoor,28));
  assert.ok(opened.count && opened.pos.every(Number.isFinite));
  assert.notDeepEqual(opened.pos,shut.pos);
});

test("I8 east walk climbs each flight and passes under the landings to the lounge",()=>{
  assert.ok(get("i8-estair").eastFlight);
  const paths=[
    [27.64,28,[[60.759,-7.865],[60.779,-10.32],[55.661,-10.32]]],
    [27.71,27.72,[[60.712,-20.77],[60.712,-4.34],[60.712,3.4]]],
    [27.65,32,[[57.921,-1.034],[57.921,-9.479],[56.324,-9.479]]],
    [32,36,[[56.233,-9.5],[57.944,-9.5],[57.944,-15],[59.237,-15],[59.237,-9.5],[56.233,-9.5]]],
    [36,40,[[56.233,-9.5],[57.944,-9.5],[57.944,-15],[59.237,-15],[59.237,-9.5],[56.233,-9.5]]],
    [40,40,[[56.233,-9.5],[57.941,-9.5],[57.941,-.76]]]
  ];
  for(const [low,high,path] of paths)both(path.map(q=>elsiXY(...q)),low,high,.194);
  assert.ok(scene.blocked(...elsiXY(57.871,0),40));
  const group=features.filter(f=>f.elsi);
  for(const dark of [true,false]){
    const mesh=buildMesh(group,{groundAt,dark,inside:new Set()});
    const doors=mesh.doors.filter(d=>d.motif==="i8Stair");
    assert.equal(doors.length,4);
    for(const d of doors){
      const x=(d.a[0]+d.b[0])/2,y=(d.a[1]+d.b[1])/2,z=d.z0-.023;
      const open=[0];
      assert.ok(roomDoorBlocked([d],open,x,y,z));
      stepDoors([d],open,{x,y,z},1);
      assert.equal(open[0],1);
      assert.ok(!roomDoorBlocked([d],open,x,y,z));
    }
    assert.ok(mesh.pos.every(Number.isFinite) && mesh.glass.pos.every(Number.isFinite));
  }
});

test("I4 north landing opens between fixed sidelights and stops at the lift",()=>{
  const f=get("oky-b-i4"), start=WALK_VIEWS.find(v=>v.id==="i4").walk;
  const [x,y]=f.coords.map(toXY)[0], a=-6.4641*Math.PI/180;
  const at4=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)];
  for(const v of [1.04,2.01,3.202]){
    const path=[start.slice(0,2),at4(.046,v),at4(5.545,v),at4(5.545,2.012),at4(11.579,2.012)];
    both(path,29.95,31.425,.147);
  }
  assert.equal(countRises(at4(.073,2),at4(5.77,2),31.667),11);
  for(const [u,v] of [[6.91,.89],[7.061,3.117],[5.665,3.695],[9.76,3.71],[12.14,2.04]])
    assert.ok(scene.blocked(...at4(u,v),31.425),[u,v].join(","));
  const edited=structuredClone(f);
  edited.coords[3][0]+=.00002;
  assert.equal(buildMesh([edited],{groundAt}).doors.length,0);
  for(const dark of [false,true]){
    const mesh=buildMesh([f],{groundAt,dark});
    assert.equal(mesh.doors.length,1);
    assert.equal(mesh.doors[0].motif,"i4Entry");
    const center=at4(6.789,2.057), [x,y]=center, pos={x,y,z:31.425};
    const progress=[0];
    const blocked=()=>roomDoorBlocked(mesh.doors,progress,x,y,pos.z);
    assert.ok(blocked());
    stepDoors(mesh.doors,progress,pos,.13);
    assert.ok(blocked());
    stepDoors(mesh.doors,progress,pos,.7);
    assert.equal(blocked(),false);
    assert.ok(roomDoorBlocked(mesh.doors,progress,...at4(6.789,1.237),pos.z));
    assert.ok(doorLeaves(mesh.doors,progress).glass.count>0);
    stepDoors(mesh.doors,progress,null,1.25);
    assert.ok(blocked());
  }
});

test("I4 south plate, ramp and four switchbacks meet the I8 lane",()=>{
  const path=[[52.44,4.17],[52.56,6.84],[44.711,6.913],[44.675,9.639]];
  const points=()=>path.map(q=>elsiXY(...q));
  both(points(),27.73,28.038,.068);
  for(let i=0;i<4;i++){
    path.push([37.343,9.638],[37.343,8.057],[42.716,8.057]);
    if(i<3)path.push([42.717,9.638]);
  }
  both(points(),27.73,41.601,.178);
  for(const [s,t,z] of [[44.545,6.3,28.038],[49.36,7.99,27.893],[46.54,8.617,28],
    [36.47,8.121,29.717],[42.7,7.419,31.434],[45.745,9.62,41.601]])
    assert.ok(scene.blocked(...elsiXY(s,t),z),[s,t,z].join(","));
  both([[28.64,3.14],[34.02,3.26],[41.22,4.231],[54.81,3.755],[60.79,3.121]].map(q=>elsiXY(...q)),
    27.7,27.706,.063);
});

test("I1/I4 road matches the I8 lane and passes only between or around the hoops",()=>{
  const atRoad=(s,t)=>at(...elsiXY(s,t));
  for(const [t,h] of [[6,0],[9.25,.219],[11.25,.519],[15.25,1.158],[33,2.25]]){
    near(atRoad(32.015,t),27.70+h,.027);
  }
  for(const s of [31.954,32.029,32.11])
    both([elsiXY(s,4.7),elsiXY(s,36.9)],27.704,29.95,.029);
  for(const [s,t] of [[31.12,8.72],[32.933,8.72],[30.829,32.99],[33.013,32.99],
    [34.48,28.161],[34.48,11.819],[34.363,33.884],[29.667,12.1],[22.179,9.48],[28.32,7.61]]){
    assert.ok(scene.blocked(...elsiXY(s,t),atRoad(s,t)),[s,t].join(","));
  }
  assert.ok(atRoad(34.3,22)-atRoad(34.94,22)>1.95);
});

test("I7 protects the authored rooms, both panels and openings, in raw data and after loading",()=>{
  const input=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features.filter(f=>f.id.startsWith("elsi-"));
  const baseline=sevenApproach(input);
  assert.equal(baseline.find(f=>f.id==="elsi-up").seven,"upper");
  assert.equal(baseline.find(f=>f.id==="elsi-box-e").seven,"east");
  assert.equal(baseline.find(f=>f.id==="elsi-box-w").seven,"west");
  assert.equal(sevenApproach(baseline),baseline);
  for(const [key,edit,host] of [
    ["beam-06",f=>f.members[0].size=.47,"up"],
    ["col-07s",f=>f.coords[2][0]+=.00002,"up"],
    ["mat-e",f=>f.grade[0]+=.081,"box-e"],
    ["box-w",f=>f.windows[0].top+=.09,"box-w"],
    ["hall",f=>f.windows[0].round=false,"box-e"],
    ["exhibit-3",f=>f.coords[2][1]+=.00001,"box-w"],
    ["lamp-3",f=>f.height=3.4,"line-e"]
  ]){
    const list=structuredClone(input);
    edit(list.find(f=>f.id==="elsi-"+key));
    const result=sevenApproach(list);
    for(const id of [host,key]){
      const feature=result.find(f=>f.id==="elsi-"+id);
      assert.equal(feature,list.find(f=>f.id===feature.id));
      assert.equal(feature.seven,undefined);
    }
  }
  assert.equal(input.find(f=>f.id==="elsi-box-w").panels.length,8);
});

test("I7 pairs of sliders work independently at the observed glass bays, with solid sidelights",()=>{
  const group=["elsi-box-w","elsi-box-e"].map(get),base=groundAt(get("elsi-up").groundRef);
  const z=base+sevenFloor;
  const mesh=buildMesh(group,{groundAt});
  assert.deepEqual(mesh.doors.map(d=>d.motif),["i7Entry","i7Entry"]);
  for(const [i,key] of ["west","east"].entries()){
    const {door:s}=sevenGlass[key],d=mesh.doors[i];
    const [x,y]=sevenXY(s,sevenFront+.063);
    near((d.a[0]+d.b[0])/2,x);
    near((d.a[1]+d.b[1])/2,y);
    const t=[0,0],hit=()=>roomDoorBlocked(mesh.doors,t,x,y,z);
    assert.ok(hit());
    stepDoors(mesh.doors,t,{x,y,z},1);
    assert.ok(!hit());
    assert.equal(t[1-i],0);
    assert.ok(doorLeaves(mesh.doors,t).glass.count);
    stepDoors(mesh.doors,t,null,1.12);
    assert.ok(hit());
    assert.ok(scene.blocked(...sevenXY(s-1.207,sevenFront),z));
    assert.ok(scene.blocked(...sevenXY(s+1.207,sevenFront),z));
    const tour=WALK_VIEWS.find(v=>v.id===(i?"i7e":"i7")).walk;
    near(sevenST(tour)[0],s);
    both([tour.slice(0,2),sevenXY(s,8.24)],30.416,z,.071);
    assert.ok(scene.blocked(...sevenXY(s,7.54),z));
  }
  assert.ok(scene.blocked(...sevenXY(60.82,sevenFront),z),"old east entrance must be glass");
});

test("I7 passage has both through lanes, the west return and the measured ribs",()=>{
  for(const s of [35.48,38.64,41.41,43.62,45.91,47.06])
    both([sevenXY(s,19.7),sevenXY(s,-5.13)],at(...sevenXY(s,19.7)),at(...sevenXY(s,-5.13)),.018);
  both([sevenXY(38.67,7.125),sevenXY(30.33,7.125)],30.448,30.466,.03);
  // The forecourt is the surveyed asphalt at 30.42, not the low
  // pocket interpolated between the trench and the lobby.
  near(scene.floorBelow(...sevenXY(34.545,16.82),30.62).z,30.426,.013);
  both([sevenXY(34.545,16.82),sevenXY(73.119,16.825)],30.426,30.435,.025);
  for(const [s,t] of [[42.5,11.96],[42.5,2.6],[49.99,7.125],[35.02,10.18],[50.405,20.65],[47.82,23.45]])
    assert.ok(scene.blocked(...sevenXY(s,t),30.535),[s,t].join());
  const mesh=buildMesh([get("elsi-up"),get("elsi-beam-06")],{groundAt});
  const base=groundAt(get("elsi-up").groundRef);
  let on=false,n=0;
  for(let i=0;i<277;i++){
    const p=worldOf(sevenXY(34.932+i*.026,6.16));
    const ray=raycastMesh(mesh,{o:[...p,base+3.8],d:[0,0,1]});
    assert.ok(ray);
    const rib=ray.t<.86;
    if(rib && !on)n++;
    on=rib;
  }
  assert.equal(n,10);
});

test("I7 ruled wall has two recessed portholes. Ten chairs can be picked and released",()=>{
  const z=groundAt(get("elsi-up").groundRef);
  const shell=buildMesh([get("elsi-hall")],{groundAt});
  for(const side of [-1,1]){
    const [s,t]=sevenHP(side,.5,2.014);
    const A=worldOf(sevenXY(s,t+2)),B=worldOf(sevenXY(s,t+1));
    const hit=h=>raycastMesh(shell,{o:[...A,z+h],d:[B[0]-A[0],B[1]-A[1],0]});
    assert.ok(hit(2.014).t-hit(1.06).t>.27);
    assert.ok(scene.blocked(...sevenXY(s,t),z+.15));
  }
  const seats=collectSeats(["elsi-box-w","elsi-box-e"].map(get),groundAt);
  assert.equal(seats.length,10);
  for(const c of seats){
    const {c:[x,y]}=c;
    assert.ok(scene.blocked(x,y,z+sevenFloor));
    assert.equal(seatPick(seats,[x,y,c.top+1.356],[0,0,-1],z+sevenFloor).seat,c);
    near(c.seat-z-sevenFloor,.449,.001);
  }
  const pos=sevenXY(52.691,12.269);
  const [u,v]=sevenXY(52.682,11.571),k=Math.hypot(u-pos[0],v-pos[1],1.025);
  const pick=seatPick(seats,[...pos,z+sevenFloor+1.62],[(u-pos[0])/k,(v-pos[1])/k,-1.025/k],z+sevenFloor);
  assert.ok(pick);
  const pose=sitPose(pick.seat,pick.p,[...pos,z+sevenFloor]);
  assert.ok(!scene.blocked(...pose.stand,z+sevenFloor));
  near(pose.yaw,186.723);
});

test("I7 approach stays on the correct side of the underpass wall and meets the survey at its eastern end",()=>{
  const low=(x,t)=>scene.floorBelow(...sevenXY(x,t),30.97).z;
  for(const [x,t] of [[13,21.4],[16,19.41],[20,18.57],[24,18.61],[27,18.61],[29,18.61],[32.9,18.61],[33.65,18.61]]){
    const a=low(x,t);
    assert.ok(a>30.333 && a<30.432);
    both([sevenXY(x,t),sevenXY(x,13.364)],a,low(x,13.364),.012);
  }
  for(const y of [15.84,16.56,16.82,17.21,18.3,18.59])
    both([sevenXY(20.24,y),sevenXY(54.26,y)],low(20.24,y),low(54.26,y),.021);
  for(const [x,t] of [[26,19.213],[32.7,19.21],[34,19.203],[33.68,26.038]]){
    assert.ok(scene.blocked(...sevenXY(x,t),30.405));
    assert.ok(scene.blocked(...sevenXY(x,t),29.612));
  }
  // Clearance on the rendered lane, independent of pedestrian routing.
  const cut=get("ud-cut-s").coords.slice(1).map(toXY);
  both([...cut,sevenXY(38.37,22.19),sevenXY(38.36,15)],26.88,30.432,.043);
  assert.ok(low(20.168,18.362)-low(20.168,22.91)>1.65);
});

test("I7 service doors, southern room, dispenser and bin are solid and the aisle remains clear",()=>{
  for(const [s,t] of [[.29,12.79],[1.78,12.957],[-1.46,10.2],[49.93,-1.82],[50.24,-.65],[51.51,1.03],[50.888,1.02],[52.754,.25]])
    assert.ok(scene.blocked(...sevenXY(s,t),30.412),[s,t].join());
  both([sevenXY(46.456,.041),sevenXY(51.76,.041)],30.408,30.352,.022);
  both([sevenXY(55.05,12.26),sevenXY(52.682,12.26)],30.466,30.466,.01);
});

test("I3 aligns the vestibule equipment, north glazing and blue seats with the two sliding doors",()=>{
  const f=get("i3-main"),lobby=get("i3-1f"),raw=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
  const original=raw.filter(q=>q.id==="i3-main"||q.id==="i3-1f");
  assert.ok(threeApproach(original).find(q=>q.id==="i3-1f").threeHall);
  const edited=structuredClone(original);
  edited.find(q=>q.id==="i3-1f").items[0].coords[0][0]+=.00011;
  assert.equal(threeApproach(edited),edited);
  assert.ok(f.threeHall && lobby.threeHall);
  assert.equal(lobby.walls[1].wins.length,1);
  const [x,y]=toXY(f.coords[3]),[X,Y]=toXY(f.coords[0]),d=Math.hypot(X-x,Y-y);
  const at3=(s,t)=>[x+(s*(X-x)-t*(Y-y))/d,y+(s*(Y-y)+t*(X-x))/d];
  const tree=get("elsi-tree-20");
  assert.ok(tree.courtCherry,"the full courtyard view must keep the low pruned fork");
  assert.equal(f.cherryNameplate,true);
  const root=at3(1.016,-6.114);
  assert.ok(toXY(tree.coords[0]).every((a,i)=>Math.abs(a-root[i])<.015));
  assert.ok(scene.blocked(...root,at(...root)));
  const revised={...raw.find(f=>f.id===tree.id),forkHeight:2.81};
  assert.equal(threeApproach([...original,revised]).at(-1),revised);
  const z=floorG0(lobby,groundAt)+lobby.z;
  for(const [s,v] of [[.512,-2.233],[2.195,1.533],[2.473,2.917],[4.844,2.997],[4.956,1.943],[3.539,7.265]])
    assert.ok(scene.blocked(...at3(s,v),z),[s,v].join(","));
  for(const s of [3.27,3.61,3.95])both([at3(s,-7),at3(s,4.95)],at(...at3(s,-7)),z,.136);
  const seats=collectSeats([lobby],groundAt).filter(q=>q.kind==="lounge");
  assert.equal(seats.length,4);
  for(const seat of seats){
    const [X,Y]=seat.c;
    near(seat.seat-z,.42);
    assert.ok(scene.blocked(X,Y,z));
    assert.equal(seatPick(seats,[X,Y,seat.top+.98],[0,0,-1],z).seat,seat);
  }
});

test("I7 south lane is clear in both directions, with bicycle, wall and lightwell contacts",()=>{
  const source=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
  const first=source.find(q=>q.id==="film-hut-bike-0");
  first.height+=.03;
  const editor=sevenApproach(source);
  assert.equal(editor.find(q=>q.id===first.id),first);
  assert.equal(editor.some(q=>q.id?.startsWith("elsi-lane-bike-")),false);
  const bikes=features.filter(q=>q.id?.startsWith("elsi-lane-bike-")||q.id?.startsWith("film-hut-bike-"));
  assert.equal(bikes.length,16);
  assert.equal(bikes.filter(q=>q.streetFixture==="childCycle").length,1);
  assert.equal(bikes.filter(q=>q.streetFixture==="crossCycle").length,2);
  for(const f of bikes){
    const [a,,b]=f.coords.map(toXY);
    assert.ok(scene.blocked((a[0]+b[0])/2,(a[1]+b[1])/2,30.231),f.id);
  }
  for(const [x,t] of [[55.96,-4.199],[73.15,-4.084],[74.41,-.011],[81.94,-4.066]])
    assert.ok(scene.blocked(...sevenXY(x,t),30.31),[x,t].join(","));
  assert.ok(!scene.blocked(...sevenXY(49.133,-1.813),30.28));
  for(const t of [-6.84,-6.69])
    both([47,51,60,77,87].map(x=>sevenXY(x,t)),30.166,30.12,.111);
});

test("I7 south steel staircase can be entered from the lane, climbed and descended without jumping",()=>{
  const p=[[81.244,-5.64],[81.244,-3.453],[83.939,-3.453],[83.939,-2.094],[80.332,-2.094],
    [80.332,-3.397],[83.942,-3.397],[83.942,-2.087],[80.35,-2.087],[80.35,-3.391],
    [83.92,-3.391],[83.92,-.627]].map(q=>sevenXY(...q));
  both(p,30.185,39.388,.207);
  for(const [j,z] of [[2,31.808],[4,33.703],[6,35.595],[8,37.49],[10,39.388]])
    near(scene.floorBelow(...p[j],z+.06).z,z,.01);
  assert.ok(scene.blocked(...sevenXY(83.93,.036),39.388));
});

test("IE1 follows the revised lab floor and still honours independently edited work",()=>{
  const lab=get("i2-lab1"),floor=get("i2-lab1-1f"),hall=get("i2-1f");
  assert.ok(lab.labCourt && floor.labCourt && hall.labCourt);
  assert.equal(lab.windows.length,21);
  // The closed and open halves have unequal widths in the old drawing.
  // In b95a and i2aed1 they share a common stile next to the bench.
  assert.deepEqual(hall.walls[47].doors,[[.953,1.84]]);
  assert.equal(hall.items[42].kind,"seat");
  for(const s of [24.623,25.12,26.088])assert.ok(scene.blocked(...courtXY(s,-10.121),31.05));
  for(const s of [25.492,25.694])assert.ok(!scene.blocked(...courtXY(s,-10.121),31.05));
  assert.equal(floor.items.filter(it=>it.kind==="sdoor").length,5);
  assert.equal(floor.items.filter(it=>it.kind==="dlight").length,4);
  for(const w of lab.windows.slice(0,16))near(w.bottom,1.251);
  for(const w of floor.walls.slice(0,2)){
    assert.equal(w.wins.length,8);
    for(const cut of w.wins)near(cut[2]+floor.z,1.251);
  }
  const raw=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
  const original=raw.find(f=>f.id==="i2-lab1");
  assert.ok(pairCourtEntrances(raw).find(q=>q.id===original.id).labCourt);
  original.windows[2].top+=.137;
  const edited=pairCourtEntrances(raw).find(q=>q.id===original.id);
  assert.ok(!edited.labCourt);
  assert.equal(edited.windows[2].top,original.windows[2].top);
  assert.equal(edited.windows[2].bottom,original.windows[2].bottom);
});

test("IE1 landing, pump stand, closed rooms and north casing block without obstructing the corridor",()=>{
  const eye=(d)=>scene.floorBelow(...courtXY(25.49,d),31.17)?.z;
  near(eye(-10.11),31.05);
  near(eye(-11.34),30.91,.029);
  near(eye(-12.79),30.80);
  for(const [s,d] of [[25.954,-13.194],[26.249,-24.751],[26.391,-11.45],[25.49,-25.056]])
    assert.ok(scene.blocked(...courtXY(s,d),30.879),`s=${s} d=${d}`);
  // Stop on the corridor side of the 4 cm door, then cross its section
  // analytically. A probe well inside the next room is free again.
  for(let i=0;i<=28;i++){
    const d=-24.78-i*.02;
    assert.ok(scene.blocked(...courtXY(25.49,d),30.801),`door d=${d}`);
  }
  for(const d of [-24.611,-25.563])
    assert.ok(!scene.blocked(...courtXY(25.49,d),30.801),`room d=${d}`);
  assert.ok(!scene.blocked(...courtXY(25.19,-13.116),30.821));
  const a=get("i2-lab1").coords.map(toXY);
  const [x,y]=a[0],X=a[1][0]-x,Y=a[1][1]-y;
  const corner=(u,v)=>[x+(X*u-Y*v)/25,y+(Y*u+X*v)/25];
  const unit=corner(13.51,15.89),open=corner(15.92,16.84);
  assert.ok(scene.blocked(...unit,at(...unit)));
  assert.ok(!scene.blocked(...open,at(...open)));
  both([-6.49,-9.921,-10.421,-11.538,-12.41,-17.342,-24.398].map(d=>courtXY(25.491,d)),31.05,30.8,.066);
});

test("I2 circular settee sits outward from both halves and avoids the planting bed",()=>{
  const hall=get("i2-1f"),seats=collectSeats([hall],groundAt);
  const arcs=seats.filter(s=>s.polar?.outward);
  assert.equal(arcs.length,2);
  const pivot=courtXY(22.697,-4.951);
  assert.ok(scene.blocked(...pivot,31.05));
  for(let i=0;i<24;i++){
    const a=(i+.5)*Math.PI/12;
    const radial=r=>courtXY(22.697+r*Math.sin(a),-4.951+r*Math.cos(a));
    const p=radial(1.062),from=radial(1.97);
    const hit=seatPick(seats,[...p,32.69],[0,0,-1],31.05);
    assert.ok(arcs.includes(hit?.seat),i+" r=1.062");
    const pose=sitPose(hit.seat,hit.p,[...from,31.05]);
    near(Math.hypot(pose.x-p[0],pose.y-p[1]),0,.012);
    near(pose.z+pose.eye,32.259);
    near(Math.cos(pose.yaw*Math.PI/180),(p[1]-pivot[1])/1.062,.009);
    near(Math.sin(pose.yaw*Math.PI/180),(p[0]-pivot[0])/1.062,.009);
    assert.deepEqual(pose.stand,from);
    assert.ok(!scene.blocked(...pose.stand,31.05),"stand "+i);
  }
  const seat=courtXY(23.131,-9.729);
  const bench=seatPick(seats,[...seat,32.67],[0,0,-1],31.05);
  assert.equal(bench?.seat.kind,"bench");
  const pose=sitPose(bench.seat,bench.p,[...courtXY(23.131,-8.221),31.05]);
  near(pose.z,31.05);
  near(pose.yaw,96.896,.23);
  near(pose.z+pose.eye,32.27,.033);
  assert.ok(!scene.blocked(...pose.stand,31.05));
});


test("South 5 never hides a hand-edited shell, projecting bay or entrance",()=>{
  const originals=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
  const parts=originals.filter(f=>["s5-main","s5-ent-box","s5-sign"].includes(f.id));
  assert.equal(parts.length,3);
  const out=southFivePlan(parts);
  assert.equal(out.filter(p=>p.southFive).length,1);
  assert.deepEqual(southFivePlan(out),out);
  for(const original of parts){
    const list=parts.map(f=>f===original?{...f,coords:f.coords.map(([a,b])=>[a+.000011,b])}:f);
    assert.equal(southFivePlan(list),list);
  }
  const room=[...parts,{type:"floor",host:"s5-main",id:"new-floor"}];
  assert.equal(southFivePlan(room),room);
  const detached=originals.map(f=>f.id==="sg-bikesign"?{...f,bearing:270}:f);
  assert.ok(southFivePlan(detached).some(f=>f.id==="sg-bikesign"&&f.bearing===270));
  const base=originals.filter(f=>f.id?.includes("s5-")||f.id?.startsWith("ave-south5-")||
    f.id?.startsWith("ave-cycle-south5-")).map(normalizeFeature).filter(Boolean);
  assert.ok(southFivePlan(base).find(f=>f.id==="s5-main").southFive?.labs);
  for(const id of ["ave-s5-sashes-11","ave-south5-lab-bay-1","ave-cycle-south5-1","ave-south5-direction"]){
    const edited=base.map(f=>f.id===id?{...f,height:f.height+.021}:f);
    const out=southFivePlan(edited),chosen=out.find(f=>f.id===id);
    assert.equal(chosen,edited.find(f=>f.id===id));
    assert.equal(out.find(f=>f.id==="s5-main").southFive?.labs,false);
    assert.ok(!out.some(f=>f.fiveDeck||f.fiveSash));
  }
  assert.equal(get("ave-south5-lab-bay-8").streetFixture,"fiveLabDoubleDeck");
  assert.equal(features.filter(f=>f.fiveDeck).length,13);
  assert.equal(features.filter(f=>f.id?.startsWith("ave-s5-sashes-")).length,12);
});

test("South 5 gallery depth, pier spacing and three transient cycles agree at the northeast corner",()=>{
  const decks=features.filter(f=>f.fiveDeck),lower=features.filter(f=>f.fiveSash);
  assert.equal(decks.reduce((s,f)=>s+f.fiveDeck,0),20);
  assert.equal(lower.reduce((s,f)=>s+f.fiveSash,0),18);
  assert.equal(get("ave-s5-sashes-11").streetFixture,"fiveLabHighPair");
  const nearPlan=(p,x,y)=>near(Math.hypot(...toXY(p).map((v,i)=>v-lectureXY(x,y)[i])),0,.016);
  const first=get("ave-south5-lab-bay-0");
  nearPlan(first.coords[0],31.443,3.946);
  nearPlan(first.coords[3],30.107,3.946);
  near(groundAt(first.groundRef)+first.base+.315,35.105,.122);
  const sign=get("ave-south5-direction");
  nearPlan(sign.coords[0],32.657,3.802);
  const q=features.filter(t=>t.id?.startsWith("ave-cycle-south5-"));
  assert.equal(q.length,16);
  for(const [j,model] of ["southCross","fiveFamily","southCross"].entries()){
    const f=get("ave-cycle-south5-"+(j+1));
    assert.equal(f.streetFixture,model);
    const [a,b]=f.coords.map(toXY);
    near(Math.hypot(a[0]-b[0],a[1]-b[1]),1.76);
  }
  assert.ok(scene.blocked(...lectureXY(31.418,7.457),31.4));
  assert.ok(!scene.blocked(...lectureXY(32.52,5.29),31.4));
  assert.ok(scene.blocked(...lectureXY(33.47,3.611),31.411));
});

test("South 5 junction has continuous paving on both sides of the cycle stands",()=>{
  const tiles=features.filter(f=>f.id.startsWith("film-south5-junction-grade-"));
  assert.equal(tiles.length,30);
  assert.ok(get("s5-main").southFive.island);
  const seams=new Map();
  for(const t of tiles){
    for(const [i,p]of t.coords.entries()){
      const id=p.join(",");
      if(seams.has(id))near(seams.get(id),t.grade[i],.001);
      seams.set(id,t.grade[i]);
    }
  }
  assert.equal(seams.size,44);
  const atEdge=(s,d)=>scene.pavedHeight(...lectureXY(s,d));
  for(const d of [.83,1.33,2.173,3.105]){
    // The former diagonal left the terrain visible between the road
    // and the bed. Check the full width, not only the planned route.
    let last=atEdge(37.593,d);
    for(let i=1;i<=68;i++){
      const z=atEdge(37.593+.09*i,d);
      assert.ok(Number.isFinite(z)&&Math.abs(last-z)<.029,[d,i,z,last].join(" "));
      last=z;
    }
  }
  for(const s of [43.67,44.31,45.39,46.171,47.406]){
    near(atEdge(s,-1.087),atEdge(s,-1.057),.012);
  }
  assert.equal(get("s5-island-word").finish,"block");
  const raw=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
  const modified=raw.map(normalizeFeature).filter(Boolean);
  const tile=modified.find(f=>f.id==="film-south5-junction-grade-8");
  tile.grade[1]+=.1;
  const edited=southFivePlan(modified);
  assert.equal(edited.find(f=>f.id===tile.id),tile);
  assert.ok(!edited.some(f=>f.id==="s5-island-row"));
});

test("South 5 west pads remove only their obsolete extrusions from the map and walker",()=>{
  assert.ok(get("s5-main").southFive.yard);
  const pads=features.filter(f=>f.basemapPad);
  assert.equal(pads.length,3);
  // A raw editor scene has no derived pads. This is the same split
  // as the one between features and view in CampusMap3D.
  const {buildings}=BASEMAP;
  const ids=pads.map(f=>buildings.findIndex(b=>b.c?.[0]===f.basemapPad[0] && b.c[1]===f.basemapPad[1]));
  assert.equal(new Set(ids).size,3);
  assert.ok(!ids.includes(-1));
  const selected=ids.map(i=>buildings[i]);
  const data={buildings:[...selected,{...selected[0],s:"school"},{...selected[1],n:"user"},
    {...selected[2],z:4},{...selected[0],r:selected[0].r+.1}]};
  const replaced=replacedBuildings([],data.buildings,pads);
  assert.deepEqual([...replaced.keys()],[0,1,2]);
  for(const [i,f] of replaced){
    assert.equal(f.id,pads[i].id);
    const c=data.buildings[i].c;
    near(buildingRoof(f).hAt(toXY([c[1],c[0]])),0);
  }
  assert.deepEqual(buildingsFC(data,data.buildings.map(()=>7),null,replaced).features
    .map(f=>f.properties.i),[3,4,5,6]);
  const main=get("s5-main");
  for(const x of [-4.06,-1.75,0,1.67,4.288]){
    const p=openPad(x,0),z=scene.pavedHeight(...p);
    near(z,31.38,.036);
    assert.ok(!scene.blocked(...p,z));
    both([-2.217,.05,1.876,2.611,3.289,5.641].map(v=>openPad(x,v)),31.37,
      scene.pavedHeight(...openPad(x,5.641)),.179);
  }
  assert.ok(scene.blocked(...yard(.77,3.378),31.618));
  assert.ok(scene.blocked(...farPad(1.03,0),31.51));
  assert.ok(!scene.blocked(...farPad(-2.71,0),31.53));
  const m=buildMesh([main],{groundAt,inside:new Set(),dark:false});
  const above=p=>raycastMesh(m,{o:[...worldOf(p),36],d:[0,0,-1]});
  assert.ok(!above(openPad(0,0)));
  near(36-above(yard(-.455,.226)).t,33.216,.047);
  near(36-above(farPad(1.08,.226)).t,32.916,.047);
  assert.equal(features.filter(f=>/^rd-s-o8(?:-x.)?$|^s5-yard-stripe-8-/.test(f.id)).length,6);
  const source=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features
    .filter(f=>/^(?:s5-|sg-|rd-s-|ave-south5-)/.test(f.id)).map(normalizeFeature).filter(Boolean);
  assert.equal(southFivePlan(source).filter(f=>f.basemapPad).length,3);
  const edited=source.map(f=>f.id==="rd-s-o8-x1"?{...f,width:.347}:f);
  assert.equal(southFivePlan(edited).filter(f=>f.basemapPad).length,0);
});

test("South 5 has eight cantilevers, one rooftop core, three sliding pairs and a closed west pair",()=>{
  const f=get("s5-main");
  assert.ok(f.southFive?.drive && f.southFive.flag);
  for(const dark of [false,true]){
    const m=buildMesh([f],{groundAt,inside:new Set(),dark});
    assert.ok(m.pos.every(Number.isFinite)&&m.glass.pos.every(Number.isFinite));
    const vertical=(s,d,z,way)=>raycastMesh(m,{o:[...worldOf(lectureXY(s,d)),z],d:[0,0,way]});
    for(const d of [4.719,-76.942]){
      for(const level of [4.055,7.298,10.515,13.801]){
        const z=31.05+level-.691;
        const soffit=vertical(22.31,d,z,1);
        near(z+soffit.t,31.05+level-.17,.033);
      }
    }
    assert.ok(!vertical(26.61,5.161,33.04,1));
    near(58-vertical(25.036,-55.42,58,-1).t,53.066);
    near(32.67-vertical(22.454,4.741,32.67,-1).t,31.865,.015);
    const doors=m.doors.filter(u=>u.motif==="southFiveEntry");
    assert.equal(doors.length,3);
    const east=doors.filter(u=>u.eastPane);
    assert.equal(east.length,1);
    const tagged=part=>{
      const scale=part.col.BYTES_PER_ELEMENT===1?1:255;
      let n=0;
      for(let i=3;i<part.col.length;i+=4)
        if(Math.abs(part.col[i]*scale-LECTURE_PANE*255)<.01)n++;
      return n;
    };
    assert.equal(tagged(m.glass),12);
    for(const open of [0,.44,1])assert.equal(tagged(doorLeaves(east,[open]).glass),12);
    for(const door of doors){
      const t=[0],x=(door.a[0]+door.b[0])/2,y=(door.a[1]+door.b[1])/2,z=door.z0-.012;
      assert.equal(scene.blocked(x,y,z),false);
      assert.ok(roomDoorBlocked([door],t,x,y,z));
      stepDoors([door],t,{x,y,z},1);
      assert.equal(t[0],1);
      assert.ok(!roomDoorBlocked([door],t,x,y,z));
    }
  }
  assert.ok(scene.blocked(...lectureXY(22.213,-76.386),31.878));
  assert.ok(scene.blocked(...lectureXY(21.065,4.733),31.865));
  assert.equal(countRises(lectureXY(22.644,5.965),lectureXY(22.644,4.702),32.1),1);
  assert.equal(countRises(lectureXY(30.976,-47.57),lectureXY(28.21,-47.57),32.1),4);
  assert.equal(countRises(lectureXY(11.175,-49.842),lectureXY(13.623,-49.842),32.1),5);
});

test("South 5 faces B15 across the planted bed, with level seats and two independent ramps",()=>{
  const top=(s,d)=>scene.floorBelow(...lectureXY(s,d),32.36).z;
  near(top(17.813,-79.373)-top(17.813,-80.117),.432,.022);
  for(const [s,h] of [[14.41,31.089],[17.321,31.442],[21.88,31.878]]){
    near(top(s,-76.73),h,.034);
    near(top(s,-77.179),h,.034);
  }
  const graph=navGraph();
  const via=(origin,entrance,avoidStairs)=>computeRoute(graph,{origin,destination:"s5",entrance,avoidStairs});
  for(const id of ["ent_52","ent_53"]){
    assert.ok(via("eki",id,false).hasStairs);
    assert.ok(!via("eki",id,true));
  }
  for(const id of ["door_s5_s","door_s5_w"]){
    const way=via("eki",id,true);
    assert.equal(way.path.at(-1),id);
    assert.equal(way.hasStairs,false);
  }
  for(const [start,end,peak] of [
    ["wp_mmap33a0","ent_52",.177],["wp_mmap0o6k","ent_53",.201],
    ["s5_foot","door_s5_s",.061],["s5_turn","door_s5_s",.176],
    ["wp_mmap2nmv","door_s5_w",.052],["bench_15","door_s5_w",.052],
    ["wp_mmap2nmv","wp_mmap2rwm",.085],["wp_mmap2rwm","wp_mmap35wd",.036],
    ["park_14","wp_mn5w288s",.115],["wp_mmap0l2a","park_13",.044],
    ["wp_mmap33a0","wp_mmap0dqx",.036]
  ]){
    const points=reviewedLeg(start,end);
    for(const e of [0,.159,-.159,.206,-.206]){
      const path=parallelWalk(points,e);
      const z=(k,q)=>graph.nodes[k].routeZ??scene.pavedHeight(...q)??at(...q);
      both(path,z(start,path[0]),z(end,path.at(-1)),peak);
    }
  }
  const high=top(7.26,-82.46),low=top(2.1,-82.46);
  near(high,31.11,.125);
  near(low,26.392,.172);
  assert.ok(scene.blocked(...lectureXY(4.23,-83),31.149));
  assert.ok(scene.blocked(...lectureXY(8.507,-31.111),31.07));
  near(top(12.45,-31.14),27.864,.108);
});

test("South Lecture keeps later changes to the six original entrance features",()=>{
  const originals=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
  const parts=originals.filter(f=>f.id.startsWith("s0-"));
  assert.equal(parts.length,6);
  const custom=lectureApproach(parts);
  assert.equal(custom.length,1);
  assert.ok(custom[0].lectureFront);
  for(const f of parts){
    const edited=parts.map(u=>u!==f?u:{...u,coords:u.coords.map(([a,b])=>[a+.000018,b])});
    assert.deepEqual(lectureApproach(edited),edited);
  }
  const floor=[...parts,{id:"revision",type:"floor",host:"s0-main"}];
  assert.deepEqual(lectureApproach(floor),floor);
  const full=lectureApproach(originals);
  assert.deepEqual(lectureApproach(full),full);
});

test("South Lecture porch, door and rail occupy the same positions by day, by night and on foot",()=>{
  const f=get("s0-main");
  assert.ok(f.lectureFront?.landing && f.lectureFront.bed && f.lectureFront.planter);
  assert.ok(!get("s0-step")&&!get("s0-rail-s"));
  const v=WALK_VIEWS.find(q=>q.id==="sl").walk;
  assert.equal(scene.blocked(v[0],v[1],31.039),false);
  for(const dark of [false,true]){
    const m=buildMesh([f],{groundAt,inside:new Set(),dark});
    const up=(s,d,z=32.18)=>raycastMesh(m,{o:[...worldOf(lectureXY(s,d)),z],d:[0,0,1]});
    near(up(4.16,1.465).t,31.05+2.461-32.18,.027);
    assert.ok(!up(7.142,1.466));
    const foot=raycastMesh(m,{o:[...worldOf(lectureXY(4.16,1.465)),32.18],d:[0,0,-1]});
    near(32.18-foot.t,31.176,.013);
    assert.equal(m.doors.length,0);
  }
  // A player leaning against the outside of the tube must stay on
  // the pavement. The lower curb itself is only 2 cm past the nosing.
  const atRail=lectureXY(7.21,2.181);
  near(scene.floorBelow(...atRail,31.46).z,31.072,.018);
  for(const [x,d] of [[7.21,1.884],[4.16,.476],[9.147,6.173],[11.685,2.733]])
    assert.ok(scene.blocked(...lectureXY(x,d),31.176),[x,d].join("/"));
  assert.ok(!scene.blocked(...lectureXY(4.16,.982),31.176));
});

test("South Lecture has a one-step shortcut and a separately walkable northern approach",()=>{
  const graph=navGraph();
  for(const origin of ["i7","i1","s5","eki"]){
    for(const avoidStairs of [false,true]){
      const route=computeRoute(graph,{origin,destination:"sl",avoidStairs});
      assert.equal(route.path.at(-1),"ent_51");
      assert.equal(route.hasStairs,!avoidStairs);
      assert.equal(route.path.filter(v=>!v.startsWith("bend_")).at(-2),avoidStairs?"wp_mmap2zf9":"wp_mmap31fk");
    }
  }
  for(const [key,peak] of [["wp_mmap31fk",.213],["wp_mmap2zf9",.021]]){
    const lane=reviewedLeg(key,"ent_51");
    assert.ok(Math.hypot(...lane.at(-1).map((a,i)=>a-lectureXY(4.16,.98)[i]))<.016);
    for(const delta of [0,.16,-.16]){
      const way=lane.map(([x,y],i)=>{
        const a=lane[Math.max(i-1,0)],b=lane[Math.min(i+1,lane.length-1)];
        const dx=b[0]-a[0],dy=b[1]-a[1],r=delta/Math.hypot(dx,dy);
        return [x-r*dy,y+r*dx];
      });
      both(way,scene.pavedHeight(...way[0]),31.176,peak);
    }
  }
});

test("Footpaths on the way to the ridge use the deck steps and keep clear of B4",()=>{
  for(const [a,b,p,q,peak] of [
    ["wp_mn5uu5yr","bench_4",23.64,23.651,.02],
    ["bench_4","wp_mn5uu4mh",23.651,23.1,.024],
    ["wp_mmaodm7t","wp_mmaoeir3",33.875,34.3,.149],
    ["wp_mmaoeir3","wp_mmaosyd8",34.3,33.995,.096],
    ["wp_mmaoeh8i","wp_mmaosyd8",34.3,33.995,.201]
  ])both(reviewedLeg(a,b),p,q,peak);
});
