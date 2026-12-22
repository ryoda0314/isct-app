// Run with node --test scripts/test-campus-west-district.mjs
// Use the same DEM, detail transforms, floor rules and player radius as NavigationView.
import assert from "node:assert/strict";
import test from "node:test";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { traverse } from "./ookayama/traverse.mjs";
import { collectSeats, seatPick, sitPose } from "../campus-sns/campus3dSeats.js";
import { roadTextBars } from "../campus-sns/campus3dPaint.js";
import { plan } from "../campus-sns/campus3dTsubameGrid.js";
import { eightXY } from "../campus-sns/campus3dWestCourts.js";
import { gym, one } from "../campus-sns/campus3dWestEntryPlan.js";
import { axis, bridgeRails } from "../campus-sns/campus3dWestBridgePlan.js";
import { addTownTree, townTrees } from "../campus-sns/campus3dTown.js";
import { woodland } from "../campus-sns/campus3dWoodland.js";
import { hut } from "../campus-sns/campus3dCircle2SouthPlan.js";
import { six, club } from "../campus-sns/campus3dWestFieldPlan.js";
import { computeRoute, navGraph } from "../campus-sns/hooks/useNavigation.js";
import { routePath } from "../campus-sns/campus3dWalk.js";
import { toXY } from "../campus-sns/campusCoordinates.js";
import { floorG0 } from "../campus-sns/campus3dInterior.js";
import { WALK_VIEWS,tourInteriors,walkingLanding } from "../campus-sns/campus3dScenery.js";

const site = await sampleSite({ detail:true, fixtures:false });
const world = site.world(), get = id => site.features.find(f => f.id === id);
const field = (s,t) => club.xy(s,-t);
const sixXY = (s,t) => six.xy(s,-t);
function trace(xy, pts, z) {
  return traverse(world,pts.map(p=>xy(...p)),z,.083);
}
function pass(result,label,limit=.22) {
  assert.ok(result.ok, label+" "+JSON.stringify(result));
  assert.ok(result.maxStep<=limit, label+" step "+result.maxStep);
}
function both(xy,pts,z,z1,limit) {
  const fwd=trace(xy,pts,z);
  pass(fwd,"forward from "+pts[0],limit);
  assert.ok(Math.abs(fwd.z-z1)<.07, "wrong landing "+fwd.z+" vs "+z1);
  const rev=trace(xy,pts.toReversed(),z1);
  pass(rev,"back from "+pts.at(-1),limit);
  assert.ok(Math.abs(rev.z-z)<.07, "wrong return "+rev.z+" vs "+z);
}
function solid(xy,pts,z) {
  const r=trace(xy,pts,z);
  assert.equal(r.cause,"obstacle",JSON.stringify({pts,r}));
}

test("West 8E has ten treads and two aligned, walkable thresholds",()=>{
  const stair=get("smv4x9rcb0t31");
  assert.ok(stair.walkTreads);
  assert.deepEqual(stair.steps,[null,10,null]);
  assert.ok(get("w8e-main").westEightGlass);
  both(eightXY,[[-.18,-2],[-.18,5.69],[-.18,12.5],[-.18,16.5]],29.65,31.285,.18);
  for(const x of [-1,.78])solid(eightXY,[[x,10.4],[x,13.25]],31.25);
});

test("West 8E bench and stone block picking uses the upper apron",()=>{
  const seats=collectSeats(site.features.filter(f=>f.westSeat),site.groundAt);
  assert.equal(seats.filter(s=>s.kind==="wallbench").length,4);
  assert.equal(seats.filter(s=>s.kind==="seat").length,12);
  assert.equal(new Set(seats.map(s=>s.westSeat)).size,16);
  for(const s of seats){
    assert.ok(Math.abs(s.z0-29.635)<.08,s.westSeat+" "+s.z0);
    const pick=seatPick(seats,[...s.c,s.z0+1.59],[0,0,-1],s.z0);
    assert.equal(pick?.seat?.westSeat,s.westSeat);
    const pose=sitPose(s,pick.p,[s.c[0]+.67,s.c[1]+.45,s.z0]);
    assert.ok(Math.abs(pose.z-s.z0)<.05 && pose.eye<1.42 && pose.eye>1,s.westSeat);
  }
});

test("differentiates fixed glass from both sports hall doors and the W1 portal",()=>{
  const along=x=>[[x,23.82],[x,21.5],[x,19.6],[x,16]];
  for(const x of [-11.57,-8.68])both(gym.xy,along(x),23.65,24.3,.15);
  for(const x of [-12.1,-10.2,-8.23])solid(gym.xy,along(x),23.65);
  both(one.xy,[[.4,14],[.4,9.79],[.4,5.7]],23.77,24.394,.212);
  for(const x of [-.7,1.55])solid(one.xy,[[x,14],[x,7]],23.77);
});

test("the shared deck serves the doors, with a break in the guard only at W4",()=>{
  both(axis.xy,[[-6.52,22],[-6.50,7.8],[-6.5,1]],29.6,30.055);
  both(axis.xy,[[-25,17],[-25,9.187],[-31,9.18]],29.6,30.055);
  both(axis.xy,[[-54.015,28.5],[-54.165,7.58]],30.197,30.455);
  both(axis.xy,[[-25,13],[-25.226,-43.3],[-20.7,-43.3]],29.66,30.155);
  both(axis.xy,[[-25,13],[-25.31,-40.55],[-29.43,-40.55]],29.66,30.165);
  for(const [u,v] of [[-25,5],[-6.5,13],[-54.1,16]]){
    for(const side of [-4,4])solid(axis.xy,[[u,v],[u+side,v]],30.46);
  }
});

test("the tree below the West lecture bridge stays outside the north rail",()=>{
  const tree=townTrees().find(t=>Math.hypot(t.x+90.3,t.y+38.1)<.01);
  assert.ok(tree && !tree.full);
  const deck=site.decks.find(b=>b.f.id==="w3-ew-deck");
  const c=Math.cos(axis.angle),s=Math.sin(axis.angle);
  const u=([x,y])=>x*c+y*s;
  const rail=Math.max(...bridgeRails(deck,deck.f).map(r=>u(r.a)));
  const high=[], shoots=[], roots=[];
  const vert=(p,z)=>{
    if(z>Math.min(...deck.elev)-.32)high.push(u(p)-rail);
    if(z<site.at(tree.x,tree.y))roots.push(u(p));
  };
  addTownTree({vert,quad:q=>q.forEach(([p,z])=>vert(p,z))},tree,site.at,0);
  assert.ok(high.length>0 && Math.min(...high)>.16,"canopy crosses slab");
  assert.ok(roots.length>0 && Math.abs(roots.reduce((n,p)=>n+p,0)/roots.length-u([tree.x,tree.y]))<1e-5);
  woodland({begin(){},end(){},add(_,p,a,b,d,w){
    shoots.push(u(p)-rail-w/.61);
  }},[],[tree],site.at);
  assert.ok(shoots.length>=10 && Math.min(...shoots)>.16,"wind-blown foliage crosses guard");
});

test("both sides of the West 2/3 connection are open at the floor 4 doors",()=>{
  assert.equal(get("w2-4f").windows.filter(w=>w.linkDoor).length,4);
  assert.equal(get("w3-link").windows.filter(w=>w.linkDoor).length,5);
  for(const x of [-8.21,-6.054,1.6])
    both(axis.xy,[[x,-10.239],[x,-13.876]],33.655,33.655);
  solid(axis.xy,[[-3.4,-10.239],[-3.4,-13.876]],33.655);
});

test("W6 curved jambs and equipment stop the walker without blocking the lobby",()=>{
  both(sixXY,[[76.1,7.9],[67.617,7.9]],23.25,23.45,.025);
  for(const y of [6.87,9.02])solid(sixXY,[[76.1,y],[67.617,y]],23.25);
  for(const x of [65.93,62.422])solid(sixXY,[[x,5.35],[x,3.04]],23.45);
  both(sixXY,[[64,5.35],[64,3.04]],23.45,23.45);
});

test("club building 3 connects both returns to each floor, guarding the drop",()=>{
  const stairs=[[66.946,7.45],[66.946,2.77],[68.456,2.77],[68.456,7.62],[65.04,7.62]];
  both(field,stairs,20.55,23.50,.169);
  both(field,stairs,23.50,26.50,.169);
  solid(field,[[66.946,7.45],[66.946,5.64]],26.5);
  both(field,[[71.2,7.481],[63.415,7.519],[17.45,7.35]],20.5,20.5,.08);
  for(const u of [46.28,49.83,53.44,60.183,63.878])
    both(field,[[u,10.6],[u,6.182]],20.50,20.55,.08);
});

test("W9 bicycle warning, corner hatching and stone posts match the approach",()=>{
  const slow=get("rd-wr-tomare2"),path=slow.coords.map(plan);
  assert.equal(slow.text,"自転車徐行");
  assert.ok(path[0][0]>path[1][0] && path[0][1]>path[1][1]);
  for(const letter of slow.text)
    assert.ok(roadTextBars(path,letter,.94,.084).length>3,letter);
  assert.equal(site.features.filter(f=>/^rd-wr-o1-x\d+$/.test(f.id)).length,23);
  assert.equal(get("w9-approach-brick")?.paving,"arcadeBrick");
  const items=get("w9-north-entry-floor").items;
  assert.equal(items.filter(t=>t.kind==="cyl" && t.z0===0).length,5);
  assert.equal(items.filter(t=>t.kind==="seat").length,2);
  assert.ok(!get("film-w9-post-0") && !get("film-w9-post-1"));
});

test("W8E north entrance shares its level with the passage and both approaches",()=>{
  assert.ok(Math.abs(site.groundAt(get("w8e-base").groundRef)-21.505)<.01);
  assert.equal(get("w8e-base").windows.filter(w=>w.panes===6).length,10);
  assert.equal(get("w8e-main").windows.filter(w=>w.panes===6).length,48);
  assert.equal(get("w8e-1f").walls[0].wins.length,2);
  for(const c of "車両通行禁止")
    assert.ok(roadTextBars([[0,0],[0,1]],c,.824,.084).length>3,c);
  const room=get("w8e-1f");
  assert.equal(room.westEightHall,true);
  assert.equal(room.walls[16].motif,"w8East");
  assert.equal(room.items.filter(it=>it.kind==="chair").length,160);
  for(const x of [-.23,-.11,.05])both(eightXY,[[x,45.8],[x,24.5]],21.835,21.835,.03);
  for(const x of [-.84,.77,3.425])solid(eightXY,[[x,45.8],[x,39.5]],21.835);
  for(const v of [43.45,44.8,46.21,47.64,48.9])
    both(eightXY,[[17.85,v],[-12,v]],22.746,21.425,.025);
  for(const [x,z] of [[13.85,21.815],[14.76,21.832],[19.63,23.669],[24.5,23.657],[27.7,23.65]])
    both(eightXY,[[x,22.53],[x,43.83],[11.96,46.16],[-11.6,46.16]],z,21.425,.03);
  solid(eightXY,[[13.82,33.68],[20.33,33.68]],22.06);
  solid(eightXY,[[11.37,41],[11.37,44]],22.369);
});

test("West 8W tunnel apron meets both sills and falls continuously to the track",()=>{
  const floor=get("w8w-1f");
  assert.equal(floor.westRotunda,true);
  assert.equal(get("w8w-base").westPiece,"westSlot");
  assert.equal(floor.walls[2].doorFinish,"glass");
  assert.equal(floor.items.filter(it=>it.kind==="lift").length,2);
  for(const u of [-14,-13,-12.13,-11,-10])
    both(eightXY,[[u,68.17],[u,92]],21.485,20.586,.025);
  both(eightXY,[[-12,81.38],[-6.211,81.38],[2.4,81.38]],21.565,21.835,.022);
  both(eightXY,[[-12,81],[-16,81]],21.571,21.835,.022);
  for(const v of [79.4,83.55])solid(eightXY,[[-12,v],[-8.2,v]],v===79.4?21.58:21.471);
  // The circular tower nearly touches the pool. The approach must
  // remain below the pool's ground floor and through the one leaf.
  both(eightXY,[[10.939,78.038],[9.726,77.713],[7.572,77.136]],21.425,21.835,.25);
  solid(eightXY,[[11.186,76.16],[7.7,76.16]],21.425);
});

test("bridge lobbies retain a clear route with solid furnishings",()=>{
  const four=(x,y)=>axis.xy(-29.597-y,9.169-x);
  const seven=(x,y)=>axis.xy(-54.191+x,9.358-y);
  assert.equal(get("w4-3f").items.filter(it=>it.westHallPiece).length,3);
  assert.equal(get("w7-3f").items.filter(it=>it.westHallPiece).length,1);
  both(four,[[.02,-2.52],[.02,6.893]],30.05,30.05,.03);
  both(seven,[[0,-2],[0,4.11],[-1.076,4.11],[-1.076,7.03]],30.455,30.455,.043);
  solid(four,[[0,1],[-1.53,1]],30.05);
  solid(four,[[0,1.56],[1.7,1.56]],30.05);
  solid(seven,[[0,1],[-2.3,1]],30.455);
  solid(seven,[[0,2],[0,6]],30.455);
});

test("walking stops in the west have space to take the first steps",()=>{
  for(const stop of WALK_VIEWS.filter(q=>q.parent==="west")){
    const hit=walkingLanding(stop,world,site.features,f=>floorG0(f,site.groundAt));
    const [x,y,angle]=stop.walk,dir=angle*Math.PI/180;
    assert.ok(hit && !world.blocked(x,y,hit.z),stop.id);
    const r=traverse(world,[[x,y],[x+2.45*Math.sin(dir),y+2.45*Math.cos(dir)]],hit.z,.066);
    pass(r,stop.id,.27);
  }
});

test("W1 long staircase has 40 treads, guards and two clear cross landings",()=>{
  const st=get("smv4u49s1ziq2");
  assert.deepEqual(st.steps,[null,13,null,13,null,14]);
  for(const x of [20.8,22.96,23.55])
    both(eightXY,[[x,0],[x,7],[x,17],[x,22.6]],29.60,23.67,.164);
  for(const [v,z] of [[9.6,27.68],[15.85,25.76]])
    both(eightXY,[[20.8,v],[23.55,v]],z,z,.015);
  for(const [v,z] of [[5.72,28.87],[12.35,26.79],[18.7,24.96]])
    solid(eightXY,[[20.8,v],[23.55,v]],z);
  solid(eightXY,[[22.26,.1],[22.26,22.6]],29.6);
});

test("west floor preview and the first walking frame load the same interiors",()=>{
  const rings=new Map();
  for(const f of site.features){
    if(f.type!=="floor" || !f.host || f.coords?.length<3)continue;
    if(!rings.has(f.host))rings.set(f.host,[]);
    rings.get(f.host).push(f.coords.map(toXY));
  }
  for(const stop of WALK_VIEWS.filter(q=>q.parent==="west" && q.floor)){
    const p=stop.walk.slice(0,2),host=get(stop.floor).host;
    const preset=tourInteriors(rings,p,{interiorStop:stop.floor,host},null,new Set());
    const landed=tourInteriors(rings,p,{interiorStop:stop.floor,scenicStop:stop.id},null,preset);
    assert.ok(preset?.has(host),stop.id+" misses "+host);
    assert.deepEqual(landed,preset,stop.id);
    assert.ok(landed.size<=4,stop.id+" loads "+landed.size+" buildings");
  }
});

test("the W1 service road joins the curved retaining wall without a hidden step",()=>{
  for(const [x,z] of [[26.75,23.54],[27.55,23.551],[28.52,23.607]])
    both(eightXY,[[x,31],[x,14],[x,8.8],[x+.45,6.2],[30.7,5.35],[35,4.5],[44,3.44]],z,23.80,.035);
  solid(eightXY,[[25.86,14],[25.86,6.2]],23.65);
});

test("Circle 2 south doors share the two openings, outside steps and east bridge",()=>{
  const xy=(x,y)=>hut.xy(x,-y);
  const host=get("cr2-main"),floor=get("cr2-1f");
  assert.equal(host.clubWest,true);
  assert.equal(host.westPiece,"clubSouth");
  assert.equal(host.windows.filter(w=>w.leafFloor===floor.id).length,3);
  assert.equal(floor.walls[0].doors.length,2);
  assert.equal(floor.walls[0].wins.length,2);
  assert.equal(get("cr2-2f").walls[0].wins.length,4);
  for(const [u,z] of [[.439,30.238],[.55,30.247],[.715,30.261],[10.13,30.984],[10.5,31.014],[10.84,31.041]])
    both(xy,[[u,-4],[u,3.1]],z,30.749,.04);
  both(xy,[[14.76,6.82],[10.95,6.82]],33.90,33.699,.065);
  for(const [u,z] of [[12.52,31.166],[12.77,31.187],[13.115,31.217]])
    both(xy,[[u,-3.6],[u,10.73]],z,30.85,.066);
  solid(xy,[[.81,-4],[.81,1.1]],30.27);
  solid(xy,[[11,-4],[11,1.1]],31.06);
  solid(xy,[[14.76,5.7],[10.95,5.7]],33.90);
});

test("station paths and return trips stay on the intended level",()=>{
  const graph=navGraph();
  for(const id of ["w1","w2","w3","w4","w6","w7","w8","wl1","wl2","gym","circle2","circle3","ground","bench_13"]){
    for(const avoidStairs of [false,true]){
      const label=id+(avoidStairs?" ramp":" standard");
      const route=computeRoute(graph,{origin:"eki",destination:id,avoidStairs});
      assert.ok(route?.coords.length,label);
      const r=routePath(route.coords),start=r.floorAt(world,0),end=r.floorAt(world,r.len);
      if(id==="w2" || id==="w3")assert.ok(Math.abs(end.z-30.055)<.08,label+" "+end.z);
      pass(traverse(world,r.xy,start.z,.16),label,.55);
      pass(traverse(world,r.xy.toReversed(),end.z,.16),label+" back",.55);
    }
  }
});

function classroom(name) {
  const floor=site.features.find(f=>f.westClasses?.some(r=>r.name===name));
  const room=floor.westClasses.find(q=>q.name===name);
  const [x,y]=room.origin,b=room.bearing*Math.PI/180,u=Math.cos(b),v=Math.sin(b);
  const at=(s,t)=>[x+u*s-v*t,y-v*s-u*t];
  const z=floorG0(floor,site.groundAt)+floor.z;
  return {floor,room,at,z};
}

test("the twenty surveyed rooms retain their seat counts, floor levels and chair headings",()=>{
  const counts={
    "W2-401":255,"W2-402":108,"W3-201":102,"W3-205":35,"W3-207":101,
    "W3-301":102,"W3-305":35,"W3-501":102,"W3-707":72,"WL1-201":269,
    "WL1-301":245,"WL1-401":269,"WL2-101":108,"WL2-201":143,"WL2-301":143,
    "WL2-401":143,"W8E-101":160,"W8E-306":39,"W8E-307":78,"W8E-308":61
  };
  let projectors=0;
  for(const [name,n] of Object.entries(counts)){
    const {room,floor}=classroom(name);
    projectors+=room.projectors;
    const items=floor.items.filter(t=>t.westRoom===name && ["chair","lounge"].includes(t.kind));
    const chairs=collectSeats([{...floor,items}],site.groundAt);
    assert.equal(chairs.length,n,name);
    assert.equal(room.chairs,n,name);
    const angles=new Set(),levels=new Set();
    for(const seat of chairs){
      const [x,y]=seat.c,from=[x-.43,y+.124,seat.z0];
      const pose=sitPose(seat,seat.c,from);
      assert.deepEqual(pose.stand,from.slice(0,2),name);
      assert.ok(pose.eye>1.17&&pose.eye<1.29,name);
      const a=(pose.yaw-room.bearing+540)%360-180;
      if(name!=="WL1-301")assert.ok(Math.abs(a)<3,name+" heading "+a);
      angles.add(Math.round(a));
      const key=seat.z0.toFixed(2);
      if(!levels.has(key)){
        // Restrict the query to this tread. A full-height probe may
        // reach across to the higher edge behind the backrest.
        const z=world.floorBelow(x,y,seat.z0+.02)?.z;
        assert.ok(Math.abs(seat.z0-z)<.026,name+" seat "+seat.z0+" vs "+z);
        levels.add(key);
      }
    }
    if(name==="WL1-301"){
      assert.deepEqual([...angles].sort((a,b)=>a-b),[-11,32,75]);
      assert.equal(items.filter(t=>t.aisleEnd).length,47);
      assert.equal(levels.size,11);
    }else if(room.stepped)assert.equal(levels.size,15);
  }
  assert.equal(projectors,24);
});

test("the west lecture rooms allow an approach from each end of the aisle",()=>{
  const lanes={
    "W2-401":.06,"W2-402":-1.15,"W3-201":1.72,"W3-205":.86,"W3-301":-.73,
    "W3-305":-1.73,"W3-501":1.72,"W3-707":1.11,"WL1-201":-2.594,"WL1-401":2.499,
    "WL2-101":1.376,"WL2-201":-2.029,"WL2-301":1.571,"WL2-401":1.571,
    "W8E-307":-.211,"W8E-308":-.273
  };
  for(const [name,x] of Object.entries(lanes)){
    const {at,room,z}=classroom(name);
    const route=[[x,room.stepped?2:2.13],[x,room.depth-(room.stepped?.753:.538)]];
    both(at,route,z,z+(room.stepped?1.5:0),.104);
  }
  const east=classroom("W8E-306");
  both(east.at,[[4.691,1.479],[1.03,1.479],[.916,1.749],[.012,1.749],
    [.012,7.263],[3.12,7.263],[3.236,6.673],[4.912,6.673]],east.z,east.z,.03);
  const three=classroom("W3-207");
  both(three.at,[[-5.135,11.67],[-1.72,11.67],[-1.72,1.72],[-5.135,1.72]],three.z,three.z,.03);
  const fan=classroom("WL1-301");
  both(fan.at,[[7.73,1.24],[2.256,1.24],[2.256,16.066],[.342,16.066],[.342,17.56]],
    fan.z,fan.z+2.15,.206);
});

test("W8E-101 is accessible from entrance 2 and the three 600 mm aisles remain open",()=>{
  const {at,z}=classroom("W8E-101");
  for(const x of [-3.606,0,3.606])both(at,[[x,2.21],[x,10.932]],z,z,.03);
  const [x,y,b]=WALK_VIEWS.find(v=>v.id==="westEightHall").walk,a=b*Math.PI/180;
  const forward=(s,t)=>[x+s*Math.sin(a)+t*Math.cos(a),y+s*Math.cos(a)-t*Math.sin(a)];
  both(forward,[[0,0],[29.31,0]],z,z,.03);
  solid(at,[[0,7.21],[1.14,7.21]],z);
  solid(at,[[0,2.462],[0,.97]],z);
  solid(at,[[7.218,2.147],[7.852,3.212]],z);
});
