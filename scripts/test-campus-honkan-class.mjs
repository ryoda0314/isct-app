import assert from "node:assert/strict";
import test from "node:test";
import clip from "polygon-clipping";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { traverse } from "./ookayama/traverse.mjs";
import { stepDoors, roomDoorBlocked } from "../campus-sns/campus3dDoors.js";
import { diningBay, diningLoggia } from "../campus-sns/campus3dHonkanLoggia.js";
import { pointInRing, toLngLat, toXY } from "../campus-sns/campus3dFeatures.js";
import { honkanClassPlan, honkanDiningWindow } from "../campus-sns/campus3dHonkanClassPlan.js";
import { buildMesh } from "../campus-sns/campus3dMesh.js";
import { collectSeats, seatPick, sitPose } from "../campus-sns/campus3dSeats.js";

const site=await sampleSite({detail:true});
const world=site.world();
const feature=id=>site.features.find(f=>f.id===id);
const cls=feature("hon-lect-int"), b1=feature("hon-int-b1");
const lect=collectSeats([cls],site.groundAt), dining=collectSeats([b1],site.groundAt);
const c=Math.cos(7.7*Math.PI/180), d=Math.sin(7.7*Math.PI/180);
const xy=(s,t)=>[s*c+t*d,-s*d+t*c];
const near=(x,y)=>assert.ok(Math.abs(x-y)<.002,`${x} vs ${y}`);
const style=(f,name)=>f.items.filter(it=>it.style===name);

test("M-B101, M-B104 and M-B107 use the three-place desk layout in the equipment sheets",()=>{
  assert.equal(lect.length,192);
  const desks=style(cls,"honkanDesk");
  assert.equal(desks.length,64);
  for(const desk of desks){
    const [a,b,,e]=desk.coords.map(toXY);
    near(Math.hypot(a[0]-b[0],a[1]-b[1]),1.950);
    near(Math.hypot(a[0]-e[0],a[1]-e[1]),.450);
  }
  for(const room of cls.rooms){
    const ring=room.coords.map(toXY);
    const capacity=room.name.includes("M-B104")?96:48;
    const inside=it=>pointInRing(...toXY(it.coords[0]),ring);
    assert.equal(lect.filter(s=>pointInRing(...s.c,ring)).length,capacity);
    assert.equal(desks.filter(inside).length,capacity/3);
    assert.equal(style(cls,"honkanProjector").filter(inside).length,1);
    assert.equal(style(cls,"honkanScreen").filter(inside).length,1);
  }
  assert.equal(style(cls,"honkanBoard").length,6);
  assert.equal(honkanClassPlan(cls,toXY,toLngLat),cls);
});

test("teaching fittings stay below the inner soffit, above the original glazing and off the student aisles",()=>{
  near(cls.ceiling.z,4.18);
  assert.ok(cls.height+cls.z<feature("hon-lect-core").height);
  assert.equal(cls.walls[0].transomTop,2.95);
  assert.equal(cls.walls[0].doors.length,6);
  const lamps=style(cls,"honkanPendant");
  const fan=style(cls,"honkanFan");
  for(const room of cls.rooms) {
    const ring=room.coords.map(toXY),large=room.name.includes("M-B104");
    const inRoom=it=>pointInRing(...toXY(it.coords[0]),ring);
    assert.equal(style(cls,"honkanBlackboardLamp").filter(inRoom).length,4);
    assert.equal(fan.filter(inRoom).length,large?2:0);
    assert.equal(style(cls,"honkanFaculty").filter(inRoom).length,large?0:1);
    // The count at the rear is interpolated. Detect duplicate ceiling
    // lights when re-entering the detail view or passing a modified plan.
    assert.equal(lamps.filter(inRoom).length,large?64:42);
    assert.equal(new Set(lamps.filter(inRoom).map(it=>it.row+"/"+it.col)).size,large?64:42);
  }
  for(const it of [...lamps,...fan,...style(cls,"honkanBlackboardLamp")])
    assert.ok(it.z0>3 && it.z0<it.z1 && it.z1<=cls.ceiling.z);
  for(const it of [...style(cls,"honkanRostrum"),...style(cls,"honkanFaculty")]){
    const [a,,b]=it.coords.map(toXY);
    assert.ok(world.blocked((a[0]+b[0])/2,(a[1]+b[1])/2,29.75));
  }
});

test("B66 has 93 counter places and 168 table places, with glass in the north arches",()=>{
  assert.equal(dining.length,261);
  assert.equal(style(b1,"honkanTable").length,42);
  assert.equal(dining.filter(s=>Math.abs(s.seat-s.z0-.695)<.001).length,57);
  assert.equal(style(b1,"honkanDining").filter(it=>it.color==="#ad685b").length,36);
  assert.equal(style(b1,"honkanDining").filter(it=>it.color==="#7da69e").length,168);
  assert.equal(style(b1,"honkanCounter").length,3);
  assert.equal(style(b1,"honkanPaneLabel").length,5);
  assert.equal(style(b1,"honkanPaneLabel").filter(it=>it.arrow).length,3);
  assert.equal(honkanClassPlan(b1,toXY,toLngLat),b1);
  for(const n of [5,6,7,8,9]){
    const f=feature("hon-v-warch-"+n);
    const pane=honkanDiningWindow(f);
    assert.ok(pane.panels.some(p=>p.kind==="clear"));
    assert.equal(pane.members.filter(m=>m.zs[1]>m.zs[0]+2).length,5);
    assert.ok(f.panels.some(p=>p.kind==="glass"));
  }
});

test("honkan room mesh positions, normals and colours are finite",()=>{
  for(const floor of [cls,b1]){
    const mesh=buildMesh([floor],{groundAt:site.groundAt,clip});
    assert.ok(mesh.count>0);
    for(const part of [mesh,mesh.glass,mesh.veil]) for(const field of ["pos","nrm","col"])
      if(part?.[field])assert.ok(part[field].every(Number.isFinite),floor.id+" "+field);
  }
});

test("main building starting points, classroom aisles and dining routes stay clear in both directions",()=>{
  for (const [x,y,z] of [[31.5561,-49.6782,29.75],[-31.3019,-20.2875,30.60]]){
    assert.equal(world.blocked(x,y,z),false);
    near(world.floorBelow(x,y,z+.18).z,z);
  }
  for(const [s,lo,hi,z] of [[37.93,-49.96,-45,29.75],[37.93,-39.5,-30.68,29.75],
    [37.93,-26,-21.06,29.75],[-29.54,-49,-35.85,30.6],[-26.80,-49,-35.85,30.6],
    [-29.54,-34.29,-10,30.6],[-26.80,-30.72,-10,30.6],
    [-21.425,-30.33,-13.44,30.6],[-21.425,-32.75,-32.10,30.6]]) {
    const n=Math.ceil((hi-lo)/.105);
    for(const [from,to] of [[lo,hi],[hi,lo]]){
      let [x,y]=xy(s,from);
      for(let i=1;i<=n;i++){
        const [X,Y]=xy(s,from+(to-from)*i/n);
        const moved=world.move(x,y,z,X-x,Y-y,{deck:null});
        near(moved.x,X);near(moved.y,Y);near(moved.floor.z,z);
        x=moved.x;y=moved.y;
      }
    }
  }
  for(const s of [...lect,...dining])assert.ok(world.blocked(...s.c,s.z0));
});

// Test the same seat ray and stand-up position as the app. Filter out
// walls, furniture and points on another floor before accepting an origin.
function findSeat(seats,seat,aisles) {
  const [x,y]=seat.c, s=x*c-y*d, t=x*d+y*c, z=seat.z0;
  for (const along of aisles) {
    if(Math.abs(s-along)>2.70)continue;
    for (const dt of [0,.30,-.30,.68,-.68,1.05,-1.05,1.32,-1.32,1.79,-1.79]) {
      const [a,b]=xy(along,t+dt);
      if(world.blocked(a,b,z)||Math.abs(world.floorBelow(a,b,z+.2)?.z-z)>.01)continue;
      const eye=[a,b,z+1.55];
      const ray=[x-a,y-b,seat.top-.07-eye[2]],L=Math.hypot(...ray);
      if(L>3)continue;
      const hit=seatPick(seats,eye,ray.map(v=>v/L),z);
      if(hit?.seat!==seat)continue;
      const pose=sitPose(seat,hit.p,[a,b,z]);
      if(world.blocked(...pose.stand,z))continue;
      near(pose.stand[0],a);near(pose.stand[1],b);
      near(pose.eye+z,seat.seat+.78);
      assert.ok(Number.isFinite(pose.yaw));
      return true;
    }
  }
  return false;
}

test("all 453 lecture and dining seats are pickable from a free floor point with a clear return",()=>{
  for(const [seats,aisles] of [[lect,[32.50,35.33,37.93,40.53,43.35]],
      [dining,[-29.54,-26.80,-21.425,-19.115,-23.652]]]) {
    for(const seat of seats)assert.ok(findSeat(seats,seat,aisles),String(seat.c));
  }
});

test("B66 has 9 arches, correctly placed serving and return stations and flat floor markings",()=>{
  const loggia=feature("hon-west-loggia");
  assert.ok(loggia.surveyedLoggia);
  assert.equal(diningLoggia(site.features,toXY,toLngLat),site.features);
  assert.equal(loggia.panels.filter(p=>p.kind==="ashlar").length,10);
  for(let i=1;i<=9;i++){
    const L=feature("hon-v-warch-"+i);
    assert.equal(L.loggiaBay,i);
    for(const a of L.panels[0].coords){
      const [x,y]=toXY(a);
      assert.ok(Math.abs(d*x+c*y-diningBay(i))<1.53);
    }
    assert.equal(L.panels[0].kind,i===1?"steel":i<=3?"brick":i===4?"timber":"glass");
  }
  for(const [name,n] of [["Post",1],["Leaf",2],["Water",2],["Cart",2],["Stack",2],
    ["Belt",7],["Return",1],["Noodle",1],["Till",1],["Soda",1],["Recycle",1]]){
    assert.equal(style(b1,"b66"+name).length,n,name);
  }
  const stacks=style(b1,"b66Stack");
  assert.deepEqual(stacks.map(it=>it.colors.length),[12,12]);
  assert.equal(style(b1,"honkanCounter").filter(it=>it.cards).length,1);
  for(const [s,t] of [[-25.641,-29.50],[-25.231,-28.356],[-19.82,-31.07],[-19.04,-27.83],
    [-30.27,-31.42],[-29.54,-34.96],[-27.07,-35.01],[-26.32,-32.46]]){
    assert.ok(world.blocked(...xy(s,t),30.6),"expected a solid at "+s+","+t);
  }
  for(const [s,t] of [[-29.38,-33.41],[-20.12,-29.17],[-23.92,-30.07]]){
    near(world.floorBelow(...xy(s,t),30.8).z,30.6);
  }
});

test("B66 double door, window and serving aisles and west terrace connect in both directions",()=>{
  function both(path,level=30.60,end=30.60){
    for(const [route,start,z] of [[path,level,end],[path.slice().reverse(),end,level]]){
      const result=traverse(world,route.map(p=>xy(...p)),start,.067);
      assert.ok(result.ok,JSON.stringify(result));near(result.z,z);
      assert.ok(result.maxStep<.07);
    }
  }
  for(const t of [-30.024,-28.976]){
    both([[-17.1,t],[-26.802,t],[-26.802,-24.29],[-29.54,-24.29],[-29.54,-34.20]]);
  }
  both([[-21.425,-13.44],[-21.425,-29.1],[-17,-29.1]]);
  both([[-29.54,-10],[-29.54,-33.52],[-33.04,-33.52],[-33.04,-16.1]],30.60,30.55);
  for(const t of [diningBay(4)-1.24,diningBay(4)+1.24,diningBay(5),diningBay(9)])
    assert.ok(world.blocked(...xy(-30.708,t),30.60),"glass "+t);
});

test("the west terrace leaves move with their collision plane and close after leaving",()=>{
  const mesh=buildMesh([b1],{groundAt:site.groundAt,clip});
  const doors=mesh.doors.filter(d=>d.hardware==="diningExit");
  assert.equal(doors.length,1);
  const open=[0],p=xy(-30.71,-33.52);
  assert.equal(roomDoorBlocked(doors,open,...p,30.6),true);
  const [x,y]=xy(-29.54,-33.52);
  for(let i=0;i<45;i++)stepDoors(doors,open,{x,y,z:30.60},.02);
  near(open[0],1);
  assert.equal(roomDoorBlocked(doors,open,...p,30.6),false);
  assert.equal(roomDoorBlocked(doors,open,...xy(-31.24,-34.52),30.6),true);
  for(let i=0;i<75;i++)stepDoors(doors,open,null,.02);
  assert.equal(roomDoorBlocked(doors,open,...p,30.6),true);
});

test("B66 east entrance holds the north leaf against the chair stacks and keeps the notice on the south leaf",()=>{
  const doors=buildMesh([b1],{groundAt:site.groundAt,clip}).doors.filter(d=>d.hardware==="diningEntrance");
  assert.equal(doors.length,1);
  const open=[0];
  const blocked=(s,t)=>roomDoorBlocked(doors,open,...xy(s,t),30.6);
  const approach=(s,t)=>{
    const [x,y]=xy(s,t);
    for(let i=0;i<65;i++)stepDoors(doors,open,{x,y,z:30.60},.02);
  };
  assert.equal(blocked(-18.42,-28.976),false);
  assert.equal(blocked(-19.14,-28.48),true);
  assert.equal(blocked(-18.42,-30.024),true);
  approach(-19.64,-28.976);
  near(open[0],0);
  approach(-19.64,-30.024);
  near(open[0],1);
  assert.equal(blocked(-18.42,-30.024),false);
  assert.equal(blocked(-19.14,-30.54),true);
  approach(-16.97,-28.976);
  near(open[0],0);
  assert.equal(blocked(-18.42,-28.976),false);
  assert.equal(blocked(-18.42,-30.024),true);
});

test("the west road connects to the return hatch via five north or six south stone steps",()=>{
  assert.equal(site.features.filter(f=>f.diningVendor).length,8);
  for(const [side,t,n] of [["n",-13.4,5],["s",-46.8,6]]){
    const expected=.95/n;
    for(let i=1;i<=n;i++){
      const tread=feature("hon-v-wstep-"+side+i);
      near(site.groundAt(tread.groundRef)+tread.height,29.6+i*expected);
      near(tread.landingRise,expected);
    }
    const corners=[[-37,t],[-32.63,t],[-32.63,-33.52],[-29.44,-33.52]].map(p=>xy(...p));
    for(const [path,from,to] of [[corners,29.60,30.6],[corners.slice().reverse(),30.6,29.60]]){
      const r=traverse(world,path,from,.055);
      assert.ok(r.ok,JSON.stringify(r));near(r.maxStep,expected);near(r.z,to);
    }
  }
});
