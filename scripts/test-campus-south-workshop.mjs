import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import clip from "polygon-clipping";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { detailView,parseFeatures,toXY } from "../campus-sns/campus3dFeatures.js";
import { arrivalView } from "../campus-sns/campus3dArrival.js";
import { doorLeaves,stepDoors } from "../campus-sns/campus3dDoors.js";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { buildMesh,worldOf } from "../campus-sns/campus3dMesh.js";
import { collectSeats,seatPick,sitPose,SEAT_EYE } from "../campus-sns/campus3dSeats.js";
import { storeXY as p,storeST } from "../campus-sns/campus3dSouthStorePlan.js";
import { gates,shopfront,workshopDoor,rearOpenings,rearUnits } from "../campus-sns/campus3dSouthWorkshopPlan.js";
import { computeRoute,navGraph,NAV_SPOTS } from "../campus-sns/hooks/useNavigation.js";
import { buildGuide } from "../campus-sns/campus3dGuide.js";
import { destinationScore,normalizeDestination } from "../campus-sns/navDestinations.js";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { traverse } from "./ookayama/traverse.mjs";

const site=await sampleSite({detail:true,fixtures:false});
const world=site.world(),features=site.features.filter(f=>f.id.startsWith("s2-"));
const f=key=>features.find(it=>it.id==="s2-"+key);
const floor=f("int-1f"),g0=site.groundAt(f("main").groundRef);
const mesh=buildMesh(features,{clip,groundAt:site.groundAt,pal:PALETTES.light});
const door=mesh.doors.find(d=>d.motif==="workshop");
const close=(a,b,epsilon=.004)=>assert.ok(Math.abs(a-b)<epsilon,a+" expected near "+b);
function cast(m,pos,dir,h,layer=""){
  const a=worldOf(p(...pos)),b=worldOf(p(...dir));
  return raycastMesh(m,{o:[...a,g0+h],d:[b[0],b[1],0]},[layer])?.t??Infinity;
}

test("windows across the alley from S3, raised sills and four condenser bases",()=>{
  const sash=f("main").windows.filter(w=>w.rearSash);
  assert.equal(sash.length,9);
  const wall=floor.walls[7];
  for(const w of sash){
    const {a,b,i,top,bottom}=w.rearSash;
    const [l,r,z,h]=wall.wins[i];
    close(z+floor.z,bottom);
    close(h+floor.z,top);
    close(-170.204-l,b);
    close(-170.204-r,a);
    assert.equal(w.panes,5);
    for(let k=0;k<5;k++){
      const t=a+(k+.5)*(b-a)/5;
      close(cast(mesh,[75.533,t],[1,0],3.572,"cull"),77.227-75.533,.023);
    }
  }
  assert.equal(rearOpenings.length,9);
  assert.equal(rearUnits.length,4);
  for(const [t] of rearUnits){
    close(cast(mesh,[75.51,t],[1,0],2.204,"cull"),76.684-75.51,.043);
    assert.ok(!world.blocked(...p(76.215,t),31.78));
    assert.ok(world.blocked(...p(76.616,t),31.78));
  }
  assert.ok(world.blocked(...p(76.832,-179.523),31.78));
});

test("a double leaf, two recessed overhead doors and the original upper openings",()=>{
  close(g0,30.55);
  assert.equal(f("main").windows.filter(w=>w.kind==="glass"&&w.bottom>5.8&&storeST(toXY(w.coords[0]))[0]>100).length,26);
  assert.equal(features.filter(f=>f.s2Workshop==="post").length,9);
  assert.equal(features.filter(f=>f.s2Workshop==="ac").length,5);
  assert.equal(door.kind,"swing");
  close(storeST(door.a)[1],workshopDoor[0]+.046);
  close(storeST(door.b)[1],workshopDoor[1]-.046);
  for(const t of [-174.236,-173.527,-172.883,-176.515,-176.511,-176.501,-176.491,-180.747]){
    for(const pass of ["","cull"]){
      const dist=cast(mesh,[101.501,t],[-1,0],1.584,pass);
      assert.ok(dist>2.64,"thin wall in the sightline at "+t+" in "+pass);
    }
  }
  // In the opposite direction a very short return showed up edge-on.
  assert.ok(cast(mesh,[100.495,-176.658],[0,1],1.35,"cull")>1);
  for(const [l,r] of gates){
    const mid=(l+r)*.5;
    close(cast(mesh,[101.415,mid],[-1,0],1.512,"glass"),101.415-shopfront+.017);
    assert.ok(world.blocked(...p(shopfront,mid),g0+.05));
  }
  // Scan the actual triangles, excluding the top/bottom stops and
  // jambs, rather than counting a constant imported from the recipe.
  const exterior=buildMesh([f("1f-east")],{clip,groundAt:site.groundAt,pal:PALETTES.light});
  function crossings(values){
    let was=false,n=0;
    for(const [s,t,z] of values){
      const on=Math.min(...["","cull"].map(k=>cast(exterior,[s,t],[-1,0],z,k)))<.196;
      if(on&&!was)n++;
      was=on;
    }
    return n;
  }
  for(const [l,r] of gates){
    assert.equal(crossings(Array.from({length:397},(_,i)=>[shopfront+.104,(l+r)*.5,.143+i*.01])),11);
    assert.equal(crossings(Array.from({length:328},(_,i)=>[shopfront+.104,l+.142+i*.01,1.579])),2);
  }
});

test("the hinged leaves respond at the mat, stay shut to a passerby and clear the walkway",()=>{
  const doors=[door],state=[0];
  const advance=(s,t)=>{const [x,y]=p(s,t);stepDoors(doors,state,{x,y,z:g0},1.46)};
  const shut=doorLeaves(doors,state);
  assert.ok(cast(shut.solid,[101.355,-173.539],[-1,0],1.573)<1.13);
  advance(102.306,-173.526);
  advance(101.512,-175.002);
  assert.equal(state[0],0);
  advance(101.325,-173.526);
  assert.equal(state[0],1);
  const opened=doorLeaves(doors,state);
  assert.equal(cast(opened.solid,[101.693,-173.54],[-1,0],1.573),Infinity);
  advance(96.12,-173.526);
  assert.equal(state[0],0);
  for(const pt of [[100.731,-174.834],[100.496,-172.284],[99.937,-172.942],[100.803,-185.161]])
    assert.ok(world.blocked(...p(...pt),g0+.05),pt.join(","));
  const points=[[101.325,-173.526],[99.79,-173.526],[96.196,-173.526],[96.196,-176.72],[95.764,-176.72]].map(v=>p(...v));
  for(const path of [points,points.toReversed()]){
    const check=traverse(world,path,path===points?g0:g0+.05,.065);
    assert.ok(check.ok,check.cause);
    assert.ok(check.maxStep<.067);
  }
});

test("walking against a low stool cannot step up onto the bench",()=>{
  const seats=collectSeats([floor],site.groundAt);
  for(const [i,seat] of seats.entries()){
    const [s,t]=storeST(seat.c);
    const [u,v]=i<2?[1,0]:[0,i===2?-1:1];
    for(const shift of [0,-.175,.176]){
      const from=(d)=>p(s+u*d+v*shift,t+v*d+u*shift);
      let [x,y]=from(.914);
      const z=g0+.05;
      for(let j=0;j<14;j++){
        const a=from(0),b=from(-.094);
        const hit=world.move(x,y,z,b[0]-a[0],b[1]-a[1]);
        close(hit.floor.z,z);
        x=hit.x;y=hit.y;
      }
      const [a,b]=storeST([x,y]);
      assert.ok((a-s)*u+(b-t)*v>.422,"stool "+i+" offset "+shift);
    }
  }
});

test("all four modelled workshop seats are selectable from the entrance side and can be left again",()=>{
  const seats=collectSeats([floor],site.groundAt),from=[[96.3,-176.99],[96.21,-175.91],[94.05,-177.71],[94.14,-174.29]];
  assert.equal(seats.length,4);
  for(const [i,seat] of seats.entries()){
    // Approach the rear stool behind the equipment stand, the other
    // seats through the aisle in front of the bench.
    const q=from[i],z=g0+.05;
    const turn=i===3?[[94.14,-173.526]]:[[96.26,-173.526],[96.26,q[1]]];
    const path=[[101.325,-173.526],...turn,q].map(v=>p(...v));
    const walk=traverse(world,path,g0,.081);
    assert.ok(walk.ok,"approach "+i+" "+walk.cause);
    const o=[...path.at(-1),z+1.59],delta=[seat.c[0]-o[0],seat.c[1]-o[1],seat.seat-o[2]];
    const length=Math.hypot(...delta);
    const shot=seatPick(seats,o,delta.map(v=>v/length),z);
    assert.equal(shot?.seat,seat);
    const eye=[...worldOf(o),o[2]],target=[...worldOf(seat.c),seat.seat];
    const hit=raycastMesh(mesh,{o:eye,d:target.map((v,k)=>(v-eye[k])/length)});
    close(hit.t,length,.042);
    const pose=sitPose(seat,shot.p,o);
    close(pose.z+pose.eye,seat.seat+SEAT_EYE);
    assert.ok(!world.blocked(...pose.stand,z));
    assert.ok(traverse(world,path.toReversed(),z,.081).ok);
  }
});

test("eight actual rises on both sides, the rail is solid, the nearby paving stays off the stairs",()=>{
  const sl=site.dem.slopes.find(s=>s.f.id==="s2-steps-n");
  assert.equal(sl.treads.length,8);
  assert.ok(world.blocked(...p(102.294,-171.3),31.012));
  for(const s of [101.101,101.612,101.774,101.868,102.806,103.38]){
    for(const sign of [1,-1]){
      const q=p(s,sign>0?-173.04:-168.91),d=p(0,sign*.039);
      let [x,y]=q,z=world.floorBelow(x,y,sign>0?30.78:32.06).z,n=0;
      for(let j=0;j<105;j++){
        const step=world.move(x,y,z,...d);
        close(step.x,x+d[0]);close(step.y,y+d[1]);
        if(Math.abs(step.floor.z-z)>.061){
          close(step.floor.z-z,sign*.154,.007);
          n++;
        }
        x=step.x;y=step.y;z=step.floor.z;
      }
      assert.equal(n,8);
    }
  }
});

test("Seven to both S2 doors with floor-correct arrival views and a separate ramp",()=>{
  const graph=navGraph(),place=NAV_SPOTS.find(s=>s.id==="s2");
  const route=(entrance,avoidStairs=false)=>computeRoute(graph,{origin:"seven",destination:"s2",entrance,avoidStairs});
  for(const [id,noSteps,via,deck,point] of [
    ["ent_48",false,"s2_high","s2-steps-n",[102.306,-173.526,30.55,-82.3]],
    ["ent_48",true,"s2_ramp",null,[102.306,-173.526,30.55,-82.3]],
    ["door_s2_n",false,"s2_crest","s2-stair-n",[87.01,-167.875,35.6,-172.3]]
  ]){
    const r=route(id,noSteps);
    assert.equal(r.path.at(-1),id);
    const g=buildGuide(r.coords,world,{z0:31.96,stairs:r.stairs});
    close(g.end[2],point[2],.09);
    const down=buildGuide(r.coords.toReversed(),world,{z0:point[2],stairs:r.stairs.toReversed()});
    close(down.end[2],31.96,.09);
    if(deck){
      const goingUp=id==="door_s2_n";
      assert.equal(g.man.find(m=>m.kind==="stairs")?.up,goingUp);
      assert.equal(down.man.find(m=>m.kind==="stairs")?.up,!goingUp);
    }
    assert.equal(r.hasStairs,!noSteps);
    assert.ok(r.path.includes(via));
    const a=arrivalView(world,r.coords,place);
    assert.ok(a);
    const actual=[...storeST([a.x,a.y]),a.z,a.yaw];
    actual.forEach((v,k)=>close(v,point[k],k===3?.27:.03));
    const pts=r.coords.map(q=>toXY([q.lng,q.lat]));
    for(const path of [pts,pts.toReversed()]){
      const trip=traverse(world,path,path===pts?31.96:point[2],.106);
      assert.ok(trip.ok,trip.cause+" "+storeST([trip.x,trip.y]));
      assert.ok(trip.maxStep<.19);
      if(deck)assert.ok(trip.onDeck.includes(deck));
      else assert.ok(!trip.risers.length);
    }
  }
  assert.equal(route("door_s2_n",true),null);
  assert.equal(route(null,true).path.at(-1),"ent_48");
});

test("the upper entrance has two swinging leaves between fixed lights with clearance for a return trip",()=>{
  const doors=mesh.doors.filter(d=>d.motif==="s2Entrance"),open=[0];
  assert.equal(doors.length,1);
  const threshold=doors[0],z=g0+5.05;
  assert.equal(threshold.kind,"swing");
  close(storeST(threshold.a)[0],86.157);
  close(storeST(threshold.b)[0],87.863);
  const glass=(x,h)=>cast(mesh,[x,-169.527],[0,-1],5.05+h,"glass");
  for(const x of [85.688,86.768,87.328,88.266]){
    close(glass(x,2.336),.676);
    const fixed=x<86.157||x>87.863;
    assert.equal(world.blocked(...p(x,-170.203),z),fixed);
    if(fixed)close(glass(x,1.332),.676);
    else for(const part of ["","cull","glass"])
      assert.ok(cast(mesh,[x,-169.527],[0,-1],6.381,part)>2.5);
  }
  const approach=(s,t)=>{const [x,y]=p(s,t);stepDoors(doors,open,{x,y,z},1.28)};
  const beam=()=>cast(doorLeaves(doors,open).solid,[87.011,-169.5],[0,-1],6.194);
  approach(87.01,-169.11);
  assert.ok(beam()<.76);
  approach(87.012,-169.731);
  assert.equal(beam(),Infinity);
  approach(87.012,-172.414);
  assert.ok(beam()<.76);
  for(const s of [86.774,87.01,87.287]){
    const path=[-167.875,-169.436,-170.48,-172.941].map(t=>p(s,t));
    for(const dir of [path,path.toReversed()]){
      const trip=traverse(world,dir,z,.058);
      assert.ok(trip.ok,trip.cause);
      assert.ok(trip.maxStep<.012);
    }
  }
});

test("the workshop is searchable by name and always uses the ground-floor entrance",()=>{
  const graph=navGraph(),center=NAV_SPOTS.find(s=>s.id==="s2_workshop");
  for(const query of ["ものつくり","ものづくりセンター","ものつくりセンター大岡山","monotsukuri center"]){
    const score=s=>destinationScore(s,normalizeDestination(query));
    assert.ok(score(center)>=100);
    assert.ok(NAV_SPOTS.every(s=>s===center||score(s)<score(center)),query);
  }
  for(const avoidStairs of [false,true]){
    const r=computeRoute(graph,{origin:"seven",destination:center.id,avoidStairs});
    assert.equal(r.path.at(-1),"ent_48");
    const eye=arrivalView(world,r.coords,center);
    close(eye.z,30.55);
    close(eye.yaw,-82.3,.26);
    assert.equal(r.hasStairs,!avoidStairs);
    assert.ok(r.path.includes(avoidStairs?"s2_ramp":"s2_high"));
    const rev=computeRoute(graph,{origin:center.id,destination:"seven",avoidStairs});
    assert.deepEqual(rev.path,r.path.toReversed());
  }
  assert.ok(computeRoute(graph,{origin:"seven",destination:"mono"}));
});

test("a changed doorway, wall or shutter is never overwritten on import",()=>{
  const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url))).features;
  for(const key of ["s2-1f-east","s2-int-1f","s2-col-3"]){
    const a=parseFeatures(raw.filter(f=>f.id.startsWith("s2-")));
    const target=a.find(f=>f.id===key);
    if(target.walls)target.walls[1].doors=[[.63,1.742]];
    else target.coords[0][0]+=.000004;
    const saved=JSON.stringify(target);
    const view=detailView(a,{detail:true,level:"all"});
    assert.equal(JSON.stringify(target),saved);
    assert.ok(!view.some(f=>f.s2Workshop));
  }
});
