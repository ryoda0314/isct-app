// node --test scripts/test-campus-south-circle.mjs
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import clip from "polygon-clipping";
import {PALETTES} from "../campus-sns/campusBasemap.js";
import {detailView,parseFeatures,toXY} from "../campus-sns/campus3dFeatures.js";
import {roomDoorBlocked,doorLeaves,stepDoors} from "../campus-sns/campus3dDoors.js";
import {floorG0,stairGeom} from "../campus-sns/campus3dInterior.js";
import {collectLifts,liftButtons,liftPick,liftMeshes,liftState,liftBlocked,pressButton,stepLift} from "../campus-sns/campus3dLift.js";
import {raycastMesh} from "../campus-sns/campus3dDebug.js";
import {buildMesh,worldOf} from "../campus-sns/campus3dMesh.js";
import {iron,steelSections} from "../campus-sns/campus3dSouthCircleFirePlan.js";
import {circleRamp} from "../campus-sns/campus3dSouthCirclePlan.js";
import {storeXY as p,storeST} from "../campus-sns/campus3dSouthStorePlan.js";
import {sampleSite} from "./ookayama/ground-test.mjs";
import {traverse} from "./ookayama/traverse.mjs";
import {arrivalPath,arrivalView,atThreshold,followsDoor} from "../campus-sns/campus3dArrival.js";
import {stepRoute} from "../campus-sns/campus3dWalk.js";
import {computeRoute,navGraph,NAV_SPOTS} from "../campus-sns/hooks/useNavigation.js";

const site=await sampleSite({detail:true,fixtures:false});
const world=site.world(),features=site.features.filter(f=>f.id.startsWith("c1-")||
  f.id==="ave-c1-photo-booth"||f.id==="ave-circle-door-stand");
const f=name=>features.find(it=>it.id==="c1-"+name);
const inSet=o=>o.f.id.startsWith("c1-");
const mesh=buildMesh(features,{clip,groundAt:site.groundAt,pal:PALETTES.light,
  slopes:site.dem.slopes.filter(inSet),terraces:site.dem.terraces.filter(inSet)});
const g0=site.groundAt(f("1f").groundRef),z0=g0+.09;
const near=(a,b,e=.005)=>assert.ok(Math.abs(a-b)<e,a+" not within "+e+" of "+b);
function cast(x,y,z,vx=-1,vy=0,vz=0,layers=["","cull","glass"]){
  const o=[...worldOf(p(x,y)),z0+z];
  return raycastMesh(mesh,{o,d:[...worldOf(p(vx,vy)),vz]},layers)?.t??Infinity;
}

test("Circle 1 keeps the first rise under 20 cm and shares the 1.13 m landing with collision",()=>{
  for(const [i,floor] of ["1f-ev","2f","3f"].entries()){
    const z=z0+i*4,G=stairGeom(f(floor).stairs[0],z);
    assert.equal(G.nT,22);
    const q=G.circle.steps[11];
    near(q.s1-q.s0,1.13);
    for(const d of [.031,.43,.941,1.09]){
      const foot=G.P(q.s0+d,0);
      near(G.topAt(...foot),z+4*12/23,.001);
    }
    for(const y of [-133.99,-133.8,-133.61]){
      const route=[p(94.54,y),p(86.46,y)];
      for(const dir of [1,-1]){
        const trace=traverse(world,dir===1?route:route.slice().reverse(),dir===1?z:z+4,.051);
        assert.ok(trace.ok,JSON.stringify(trace));
        assert.ok(trace.maxStep<=.2001,JSON.stringify(trace));
        near(trace.z,dir===1?z+4:z,.033);
      }
    }
    for(const side of [-1,1]){
      const point=G.P(q.s0+.401,side*G.hw);
      assert.ok(world.blocked(...point,z+q.z));
    }
  }
});

test("West iron stair has matching support under every steel pan and both sides of the landing",()=>{
  const {decks,columns}=steelSections();
  assert.ok(f("fire").circleSteel);
  assert.equal(decks.filter(t=>t.rise).length,80);
  assert.equal(columns.length,4);
  for(const {p:points,z} of decks){
    const x=points.reduce((r,q)=>r+q[0],0)/points.length;
    const y=points.reduce((r,q)=>r+q[1],0)/points.length;
    near(world.floorBelow(...p(x,y),z0+z+.05)?.z,z0+z,.003);
    near(cast(x,y,z+.483,0,0,-1),.483,.004);
  }
  for(const {x,y} of columns)assert.ok(world.blocked(...p(x,y),z0+.3));
  for(let i=0;i<4;i++){
    const z=z0+iron.mid+i*4;
    assert.ok(!world.blocked(...p(64.19,-120.292),z));
    for(const [x,y] of [[63.641,-120.591],[64.194,-119.364],[64.794,-121.391]])
      assert.ok(world.blocked(...p(x,y),z));
  }
});

function fireRoute(dt=0,dx=0){
  const {north,center,south}=iron,tn=(north+center)/2+dt,ts=(south+center)/2+dt;
  const start=[[66.794,-123.719],[66.562,-122.705],[66.545,-121.783],
    [66.136,-121.736],[65.952,-121.842],[65.783,-122.037],
    [64.524,-122.022],[64.524,-118.474],[67.164,-118.474],
    [67.164,-119.299],[67.16,-119.593],[67.026,tn],[66.925,tn]];
  const path=[...start];
  for(let i=0;i<4;i++){
    const x=64.255+dx;
    path.push([x,tn],[x,ts],[68.476,ts]);
    if(i<3)path.push([68.476,tn]);
  }
  return path;
}

test("From the washbasin to the roof and back, including all three upper corridors",()=>{
  for(const [dt,dx] of [[0,0],[-.103,.172],[.096,-.174]]){
    const path=fireRoute(dt,dx).map(([x,y])=>p(x,y));
    for(const [start,end,route] of [[0,16.13,path],[16.13,0,path.toReversed()]]){
      const result=traverse(world,route,z0+start,.034);
      assert.ok(result.ok,JSON.stringify(result));
      assert.ok(result.maxStep<.194);
      near(result.z,z0+end);
    }
  }
  // No boost from a rail or shortcut across the central well.
  const cross=traverse(world,[p(66.172,-119.734),p(66.172,-120.925)],z0+1.36,.045);
  assert.equal(cross.ok,false);
});

test("West apron and narrow east passage leave space between the posts and collection boxes",()=>{
  const posts=features.filter(f=>f.shelterPost);
  assert.ok(f("bin-screen")?.binScreen);
  assert.ok(world.blocked(...p(63.382,-124.263),z0));
  near(cast(63.382,-123.821,.458,0,-1),.411);
  for(const x of [60.458,63.997,65.523,66.513,67.149]){
    const path=[p(x,-118.495),p(x,-117.424)];
    const result=traverse(world,path,32.042,.034);
    assert.ok(result.ok,JSON.stringify(result));
    assert.ok(result.maxStep<.02);
  }
  assert.equal(posts.length,8);
  assert.equal(features.filter(f=>f.shelter).length,5);
  for(const pole of posts){
    const [x,y]=pole.shelterPost;
    assert.ok(world.blocked(...p(x,y),z0+.01));
    assert.ok(cast(x-.424,y,.735,1,0,0)<.42);
  }
  for(const [x,y] of [[63.24,-122.894],[81.027,-132.834],[81.292,-131.711],[82.078,-130.992],
    [65.422,-121.917]]){
    assert.ok(world.blocked(...p(x,y),z0));
  }
  for(const path of [
    [[66.847,-136.333],[66.847,-127.334],[66.847,-122.893]],
    [[65.714,-123.791],[57.331,-123.791]],
    [[66.11,-129.854],[57.066,-129.854]],
    [[61.666,-123.836],[61.666,-135.824]],
    [[65.422,-122.043],[60.038,-122.043]],
    [[79.882,-133.824],[79.882,-131.367],[80.55,-131.26],[81.573,-131.26],
      [82.05,-131.51],[84.33,-131.455],[85.871,-131.45]]
  ])for(const pts of [path,path.toReversed()]){
    const q=traverse(world,pts.map(([x,y])=>p(x,y)),z0,.042);
    assert.ok(q.ok,JSON.stringify(q));
    assert.ok(q.maxStep<.126);
  }
});

test("An edited west stair, opening or shelter keeps the hand-authored feature",()=>{
  const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
  const base=parseFeatures(raw.features.filter(f=>f.id.startsWith("c1-")));
  for(const name of ["fire","up-w","bike"]){
    const index=base.findIndex(f=>f.id==="c1-"+name),a=base[index];
    const list=detailView(base.with(index,{...a,height:a.height+.1}),{detail:true,level:"all"});
    const get=s=>list.find(f=>f.id==="c1-"+s);
    if(name==="bike")assert.ok(!get("bike").shelter&&!get("bike-ne"));
    else{
      assert.ok(!get("fire").circleSteel);
      assert.equal(get("up-w").windows[0].kind,"door");
      assert.deepEqual(get("2f").walls[4].doors,[[9.85,10.85]]);
    }
    near(get(name).height,a.height+.1);
  }
});


test("South lane has two separate pairs with two through slits per pair and usable aisles",()=>{
  const d=mesh.doors.filter(x=>x.motif==="circleService"),open=[0,0];
  assert.equal(d.length,2);
  assert.ok(f("1f").laneGround&&f("canopy-sw").laneEave);
  const w=f("1f-floor").walls[3];
  assert.equal(w.doors.length,2);
  assert.equal(w.wins.length,1);
  assert.ok(world.blocked(...p(71.33,-130.77),z0));
  assert.ok(world.blocked(...p(81.01,-133.098),z0));
  const place=(s,t)=>{
    const [x,y]=p(s,t);
    for(let i=0;i<84;i++)stepDoors(d,open,{x,y,z:z0},1/60);
  };
  for(const [i,x] of [75.91,79.835].entries()){
    near(w.doors[i][1]-w.doors[i][0],1.86);
    near(d[i].width,1.824);
    place(x,-132.471);
    const leaves=doorLeaves(d,open);
    const cast=(dx,h,layer)=>{
      const o=[...worldOf(p(x+dx,-131.863)),z0+h];
      return raycastMesh(leaves[layer],{o,d:[...worldOf(p(0,1)),0]},[""])?.t??Infinity;
    };
    for(const side of [-1,1]){
      const a=side*.465;
      for(const h of [.414,1.142,1.741]){
        near(cast(a,h,"glass"),1.11);
        assert.equal(cast(a,h,"solid"),Infinity);
        near(cast(a+.206,h,"solid"),1.087);
      }
      for(const h of [.126,1.834])near(cast(a,h,"solid"),1.087);
    }
    assert.ok(roomDoorBlocked(d,open,...p(x,-130.807),z0));
    for(const y of [-131.678,-129.721]){
      place(x,y);
      near(open[i],1);
      near(open[1-i],0);
      for(const dx of [-.47,-.29,0,.29,.47]){
        assert.ok(!roomDoorBlocked(d,open,...p(x+dx,-130.762),z0));
        const path=[p(x+Math.min(.214,dx),-134.951),p(x+Math.min(.214,dx),-131.878),
          p(x+dx,-131.291),p(x+dx,-129.28)];
        for(const points of [path,path.toReversed()]){
          const start=world.floorBelow(...points[0],z0+.146).z;
          const tr=traverse(world,points,start,.029);
          assert.ok(tr.ok&&tr.maxStep<.03,JSON.stringify({dx,x,tr}));
        }
      }
      place(x,-132.971);
    }
  }
  const through=[p(75.91,-133.2),p(75.91,-129.231),p(80.055,-129.231),
    p(80.055,-127.469),p(78.363,-127.469)];
  for(const path of [through,through.toReversed()]){
    const tr=traverse(world,path,world.floorBelow(...path[0],z0+.11).z,.031);
    assert.ok(tr.ok,JSON.stringify(tr));
  }
});

test("South windows are cut through each floor and the third-floor casement stands ajar",()=>{
  assert.ok(f("up").laneUpper);
  for(const [i,z] of [4,8,12].entries()){
    const s=i===2?71.388:72.508;
    const walls=f((i+2)+"f").walls[3];
    assert.equal(walls.wins.length,3);
    near(walls.wins[0][1]-walls.wins[0][0],.47);
    near(walls.wins[1][1]-walls.wins[1][0],1.644);
    // The open west edge pivots about the eastern jamb. Test the
    // signed depth at the centre, independent of the triangle count.
    const a=i===1?.483:0;
    const slim=1.371+.079-.214*Math.tan(a)+.002/Math.cos(a);
    for(const [x,d] of [[s,slim],[75.454,1.458],[76.38,1.501],
      [79.44,1.458],[80.134,1.501]]){
      near(cast(x,-132.193,z+1.861,0,1),d);
      assert.ok(cast(x,-132.193,z+1.861,0,1,0,["","cull"])>1.7);
      assert.ok(world.blocked(...p(x,-130.8),z0+z));
    }
    near(cast(74.018,-132.193,z+1.861,0,1),1.371);
  }
});

test("The upper corridor has three recessed pairs of sliding panes and three open galleries",()=>{
  assert.ok(f("up").circleUpper);
  const eastPanes=f("up").windows.filter(w=>w.kind==="opening"&&storeST(toXY(w.coords[0]))[0]>98);
  assert.equal(eastPanes.length,3);
  for(let i=1;i<=3;i++){
    const floor=f((i+1)+"f");
    assert.equal(f("corr-"+(i+1)+"f").circleHead,i);
    assert.equal(floor.walls[1].wins.length,1);
    near(floor.walls[1].wins[0][3]-floor.walls[1].wins[0][2],1.513);
    const h=i*4;
    for(const [t,d] of [[-125.336,3.545],[-124.296,3.505]]){
      for(const z of [1.29,1.734,2.17,2.46])near(cast(101.892,t,h+z),d);
      near(cast(101.892,t,h+2.731),3.428);
      assert.ok(cast(101.892,t,h+1.734,-1,0,0,["","cull"])>4);
      assert.ok(world.blocked(...p(98.414,t),z0+h));
    }
    assert.ok(world.blocked(...p(98.414,-132.3),z0+h));
    assert.ok(cast(101.892,-132.3,h+1.734)>8);
    near(cast(101.892,-132.3,h+3.328),3.428);
    assert.ok(floor.openGallery);
    for(const x of [96.525,98.077,98.242]){
      // The edge of the indoor slab used to project through the beam.
      near(cast(x,-132.3,h+2.36,0,0,1),i===3?.822:.612);
    }
    for(const t of [-124.892,-125.023,-132.385]){
      const route=[p(96.03,t),p(97.921,t)];
      for(const points of [route,route.toReversed()]){
        const trace=traverse(world,points,z0+h,.044);
        assert.ok(trace.ok,JSON.stringify(trace));
        near(trace.z,z0+h,.006);
      }
    }
  }
  for(const y of [-133.361,-132.403,-131.602])near(cast(98.077,y,2.36,0,0,1),.612);
  // The old footway used to drop at the seam with the shop.
  const walk=[p(105.44,-137.526),p(105.44,-118.77)];
  const a=traverse(world,walk,32.076,.044);
  assert.ok(a.ok && a.maxStep<.015,JSON.stringify(a));
  const b=traverse(world,walk.toReversed(),a.z,.044);
  assert.ok(b.ok && b.maxStep<.015,JSON.stringify(b));
  const strip=f("1f-floor").items.filter(it=>it.coopLight);
  assert.equal(strip.length,15);
  assert.equal(strip.filter(it=>it.coopLight[2]<2.6).length,4);
});

test("The offset ginkgo leaves the avenue clear and the grate sits flush with the paving",()=>{
  const tree=site.features.find(f=>f.id==="s4av-ginkgo-14");
  const bed=site.features.find(f=>f.id==="ginkgo-bed-14");
  const [s,t]=storeST(toXY(tree.coords[0]));
  near(s,106.642);
  near(t,-128.898);
  near(tree.trunkDiameter,.86);
  assert.ok(tree.coopGinkgo && tree.coopGrate);
  assert.equal(f("pave-tree").storeContact,7);
  near(Math.min(...bed.coords.map(pt=>storeST(toXY(pt))[0])),105.487);
  assert.ok(world.blocked(...p(s,t),site.at(...p(s,t))));
  for(const x of [104.25,105.025,105.703]){
    const path=[p(x,-132.12),p(x,-125.872)];
    const forward=traverse(world,path,site.at(...path[0]),.044);
    assert.ok(forward.ok && forward.maxStep<.014,JSON.stringify(forward));
    assert.ok(traverse(world,path.toReversed(),forward.z,.044).ok);
  }
  const grate=buildMesh([tree],{clip,groundAt:site.groundAt,pal:PALETTES.light});
  const depth=(x,y)=>{
    const xy=p(x,y),z=site.at(...xy);
    const ray={o:[...worldOf(xy),z+.15],d:[0,0,-1]};
    const t=raycastMesh(grate,ray,["","cull"])?.t;
    return .15-t;
  };
  near(depth(105.039,-129.73),.031,.009);
  near(depth(105.0567,-129.73),.019,.007);
  assert.ok(!Number.isFinite(depth(104.872,-129.73)));
});

test("Hand-edited co-op walls, fixtures and upper panes retain their own dimensions",()=>{
  const json=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
  const base=parseFeatures(json.features.filter(f=>f.id.startsWith("c1-")||
    f.id==="ave-c1-photo-booth"||f.id==="ave-circle-door-stand"));
  const original=JSON.stringify(base);
  for(const id of ["c1-1f-e","ave-c1-photo-booth","ave-circle-door-stand","c1-up"]){
    const i=base.findIndex(f=>f.id===id),it=base[i];
    const custom=base.with(i,{...it,height:it.height+.066});
    const view=detailView(custom,{detail:true,level:"all"});
    const get=name=>view.find(f=>f.id===name);
    near(get(id).height,custom[i].height);
    if(id==="c1-up"){
      assert.ok(!get(id).circleUpper);
      assert.ok(!get("c1-2f").walls[1].coopScreen);
    }else{
      assert.ok(!get("c1-1f-e").coopFacade);
      assert.ok(!get("c1-1f-floor").coopRoom);
      assert.ok(!get("c1-stand-feet"));
    }
  }
  assert.equal(JSON.stringify(base),original);
});

test("The utility cabinet has four inspection recesses and a solid backing only on the ground floor",()=>{
  assert.ok(f("meter").coopMeter && f("piloti-back").coopService);
  for(const x of [95.35,95.79,96.11,96.63,97.318]){
    assert.ok(world.blocked(...p(x,-134.206),z0));
    assert.ok(!world.blocked(...p(x,-133.061),z0));
    for(const z of [4,8,12]){
      assert.ok(world.blocked(...p(x,-134.433),z0+z));
      assert.ok(cast(x,-132.744,z+1.93,0,-1)>3);
    }
  }
  for(const [x,h] of [[96.724,1.119],[96.021,.687],[96.021,1.013],[96.021,1.624]]){
    near(cast(x,-132,h,0,-1),1.722,.004);
  }
  near(cast(96.021,-132,.85,0,-1),1.717,.002);
  near(cast(96.414,-132,.264,0,-1),1.943,.006);
});

test("The co-op has two real window openings, two moving leaves and a clear route across the footway",()=>{
  near(z0,32.248312,.0001);
  assert.ok(f("1f-e").coopFacade && f("1f-floor").coopRoom);
  const east=f("1f-floor").walls[1];
  assert.equal(east.wins.length,2);
  assert.equal(east.doors.length,1);
  for(const [t,depth] of [[-128.311,.057],[-127.248,.113],[-121.223,.113],[-120.714,.113]]){
    assert.ok(world.blocked(...p(98.546,t),z0));
    for(const h of [1.517,1.841,2.13]){
      near(cast(100.717,t,h),2.173+depth);
      assert.ok(cast(100.717,t,h,-1,0,0,["","cull"])>2.53);
    }
    for(const h of [.335,2.592])near(cast(100.717,t,h),2.173);
  }
  for(const [s,t] of [[99.18,-123.403],[99.07,-130.175],[98.546,-125.75]])
    assert.ok(world.blocked(...p(s,t),z0));
  for(const y of [-125.135,-124.931,-124.705,-124.479,-124.275]){
    const lane=[106.425,104.06,99.97,98.477,97.864,96.653,95.268].map(x=>p(x,y));
    for(const route of [lane,lane.toReversed()]){
      const a=traverse(world,route,world.floorBelow(...route[0],z0+.21).z,.049);
      assert.ok(a.ok,JSON.stringify(a));
      assert.ok(a.maxStep<.031,JSON.stringify(a));
    }
  }
  const mid=-124.705,x=98.471;
  const doors=mesh.doors.filter(d=>d.motif==="coopPair"),open=[0];
  assert.equal(doors.length,1);
  near(doors[0].width,1.646);
  const pose=(s,t)=>({x:p(s,t)[0],y:p(s,t)[1],z:z0});
  const swing=who=>{for(let i=0;i<82;i++)stepDoors(doors,open,who,1/60);};
  const probe=t=>{
    const ray={o:[...worldOf(p(99.905,t)),z0+1.698],d:[...worldOf(p(-1,0)),0]};
    return raycastMesh(doorLeaves(doors,open).glass,ray,[""])?.t??Infinity;
  };
  swing(pose(99.945,mid));
  near(open[0],0);
  for(const side of [-1,1]){
    const y=mid+side*.337;
    assert.ok(roomDoorBlocked(doors,open,...p(x,y),z0));
    near(probe(y),99.905-x,.023);
    assert.ok(cast(99.905,y,1.733)>3);
    near(cast(99.905,y,2.271),1.441);
  }
  for(const who of [pose(99.351,mid),pose(97.128,mid)]){
    swing(who);
    near(open[0],1);
    for(const side of [-1,1]){
      assert.ok(!Number.isFinite(probe(mid+side*.337)));
      assert.ok(!roomDoorBlocked(doors,open,...p(x,mid+side*.37),z0));
      assert.ok(roomDoorBlocked(doors,open,...p(x-.34,mid+side*.818),z0));
    }
    swing(null);
    near(open[0],0);
  }
});


test("Circle 1 keeps the pier off the first stair, the covered walk open and the windows closed",()=>{
  assert.ok(world.blocked(...p(90.582,-132.793),z0));
  assert.ok(!world.blocked(...p(93.388,-132.877),z0));
  for(const y of [-132.311,-132.018,-131.451]){
    const a=p(97.23,y),b=p(85.82,y),r=traverse(world,[a,b],z0,.054);
    assert.ok(r.ok,JSON.stringify(r));
  }
  for(const x of [89.123,89.827,93.092,93.856]){
    assert.ok(world.blocked(...p(x,-130.879),z0));
    near(cast(x,-131.232,1.657,0,1),.37,.039);
  }
});

test("Circle 1 has one working split lift with an exposed call strip on all four storeys",()=>{
  const lifts=collectLifts(features,site.groundAt,floorG0),states=lifts.map(L=>liftState(L));
  assert.equal(lifts.length,1);
  const L=lifts[0],S=states[0];
  assert.equal(L.levels.length,4);
  const dyn=liftMeshes(lifts,states).solid;
  const [x,y]=storeST(L.frame.m);
  for(const [i,lv] of L.levels.entries()){
    assert.ok(lv.circleLift && lv.centreOpening);
    const b=liftButtons(L,S).find(b=>b.kind==="hall"&&b.k===i);
    const [s,t]=storeST(b.c),eye=[...p(s+1.217,t),lv.z+1.48];
    near(s,85.142);
    const vec=b.c.map((v,j)=>v-eye[j]),d=Math.hypot(...vec),dir=vec.map(v=>v/d);
    const hit=liftPick(lifts,states,eye,dir);
    assert.equal(hit?.kind,"hall");
    assert.equal(hit?.k,i);
    const ray={o:[...worldOf(eye),eye[2]],d:[...worldOf(dir),dir[2]]};
    const wall=raycastMesh(mesh,ray,["","cull","glass"]);
    const face=raycastMesh(dyn,ray,[""]);
    assert.ok(!wall||wall.t>d+.009,[i,wall?.t,d]);
    near(face.t,d,.005);
    for(const a of [-.31,.008,.31]){
      assert.ok(cast(86.2,y+a,i*4+1.513)>1.51,"static door occludes car on "+i);
    }
  }
  assert.ok(liftBlocked(lifts,states,...p(x,y),z0));
  pressButton(L,S,liftButtons(L,S).find(b=>b.kind==="hall"&&b.k===0));
  const [a,c]=p(x+1.19,y);
  for(let j=0;j<96;j++)stepLift(L,S,{x:a,y:c,z:z0},1/60);
  assert.ok(!liftBlocked(lifts,states,...p(x,y),z0));
});

test("An edited flight retains its own support, and a floor cut leaves the survey intact",()=>{
  const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
  const base=parseFeatures(raw.features.filter(f=>f.id.startsWith("c1-")));
  const snapshot=JSON.stringify(base);
  const index=base.findIndex(f=>f.id==="c1-2f"),before=base[index];
  const after=base.with(index,{...before,stairs:before.stairs.map(s=>({...s,steps:25}))});
  const custom=detailView(after,{detail:true,level:"all"});
  const onSecond=custom.find(f=>f.id==="c1-2f");
  assert.equal(onSecond.stairs[0].steps,25);
  assert.ok(!onSecond.stairs[0].circleFlight);
  assert.ok(!custom.find(f=>f.id==="c1-ev").circleShaft);
  const cut=detailView(base,{detail:true,level:1});
  assert.ok(!cut.some(f=>f.id==="c1-corr-2f"||f.id==="c1-3f"));
  for(const level of [0,1,2,3]){
    const view=detailView(base,{detail:true,level});
    const part=view.find(f=>f.id==="c1-fire");
    assert.equal(part.steelCut,level);
    const section=steelSections(part.steelCut);
    assert.equal(section.flights.length,level*2+1);
    near(Math.max(...section.decks.map(it=>it.z)),level*4+iron.mid);
    assert.ok(section.columns.every(it=>it.z<=level*4+3.5));
  }
  assert.ok(cut.find(f=>f.id==="c1-1f-ev").stairs[0].circleFlight);
  assert.equal(JSON.stringify(base),snapshot);
});

test("Circle 1 west ramp meets the gate and keeps the nine supports and two stud fields on the slope",()=>{
  const {head,pitch,rail,upper,lower,edge,stud}=circleRamp;
  for(let i=0;i<9;i++){
    const y=head-i*pitch;
    assert.ok(world.blocked(...p(rail,y),z0));
    const hit=cast(66.915,y,.396,-1,0);
    near(hit,66.915-rail,.027);
  }
  for(const y of [upper,lower])for(const i of [0,5,12,19])for(const j of [0,2,4]){
    const h=y===upper?0:-.079;
    near(cast(edge-i*stud,y-j*stud,.21,0,0,-1),.21-h-.006,.0025);
  }
  for(const x of [66.581,66.768,66.981,67.171]){
    const route=[p(x,-130.278),p(x,-129.23),p(x,-127.71),p(x,-122.884),
      p(67.933,-122.884),p(69.77,-122.884)];
    const floor=world.floorBelow(...route[0],z0+.19);
    for(const back of [false,true]){
      const visit=traverse(world,back?route.toReversed():route,back?z0:floor.z,.046);
      assert.ok(visit.ok,JSON.stringify(visit));
      assert.ok(visit.maxStep<.016);
      near(visit.z,back?floor.z:z0);
    }
  }
  assert.ok(world.blocked(...p(67.413,-121.617),z0));
});

test("West sliding leaf moves to the southern pocket with the collision shape and leaves a clear throat",()=>{
  const doors=mesh.doors.filter(d=>d.motif==="circleWest"),t=-122.8975;
  assert.equal(doors.length,1);
  const q=p(67.578,t),eye=p(66.867,t);
  const open=[0];
  const probe=()=>{
    const d=doorLeaves(doors,open);
    const ray={o:[...worldOf(eye),z0+1.617],d:[...worldOf(p(1,0)),0]};
    return raycastMesh(d.glass,ray,[""])?.t??Infinity;
  };
  near(probe(),.711);
  assert.ok(roomDoorBlocked(doors,open,...q,z0));
  for(let i=0;i<64;i++)stepDoors(doors,open,{x:eye[0],y:eye[1],z:z0},1/60);
  near(open[0],1);
  assert.ok(!roomDoorBlocked(doors,open,...q,z0));
  assert.ok(roomDoorBlocked(doors,open,...p(67.578,t-1.143),z0));
  assert.ok(!Number.isFinite(probe()));
  for(const y of [t-.195,t,t+.195]){
    for(const h of [.23,.91,1.58,1.946])assert.ok(cast(66.935,y,h,1,0)>2);
  }
  for(let i=0;i<74;i++)stepDoors(doors,open,null,1/60);
  near(open[0],0);
  near(probe(),.711);
});

test("Three separate arrivals face the corresponding door and wait for the correct level",()=>{
  const graph=navGraph(),place=NAV_SPOTS.find(x=>x.id==="circle1");
  assert.ok(followsDoor("circle1"));
  assert.deepEqual(graph.doors.circle1,["ent_45","ent_46","door_c1_lift"]);
  for(const [entrance,distance,s,t,yaw] of [
    ["ent_45",40,99.945,-124.705,-82.3],
    ["ent_46",69,66.846,-122.8975,97.7],
    ["door_c1_lift",42,86.24,-133.306,-82.3]
  ]){
    const r=computeRoute(graph,{origin:"seven",destination:"circle1",entrance,avoidStairs:true});
    assert.equal(r.path.at(-1),entrance);
    assert.equal(r.hasStairs,false);
    assert.equal(r.distance,distance);
    const xy=r.coords.map(({lng,lat})=>toXY([lng,lat]));
    const [x,y]=xy.at(-1),z=world.routeFloor(x,y).z,end=[x,y,z];
    const [a,b]=storeST(end);
    near(a,s,.014);
    near(b,t,.014);
    assert.ok(atThreshold({x,y,z},end));
    assert.ok(!atThreshold({x:x+1.42,y,z},end));
    assert.ok(!atThreshold({x,y,z:z+4},end));
    const camera=arrivalView(world,r.coords,place);
    near(camera.yaw,yaw);
    assert.ok(!world.blocked(camera.x,camera.y,camera.z));
    const path=arrivalPath(r.coords,place);
    near(path.finishYaw,yaw);
    for(const run of [false,true]){
      let pose={along:path.len-4.131,yaw:7.7,z};
      for(let i=0;i<420&&!pose.done;i++)pose=stepRoute(pose,path,1/72,world,{run});
      assert.ok(pose.done);
      near((pose.yaw-yaw+540)%360-180,0,.63);
      assert.ok(atThreshold(pose,end));
    }
    for(const seq of [xy,xy.toReversed()]){
      const tr=traverse(world,seq,world.routeFloor(...seq[0]).z,.064);
      assert.ok(tr.ok,JSON.stringify(tr));
    }
  }
});
