// node --test scripts/test-campus-south-three.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import clip from "polygon-clipping";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { detailView,parseFeatures,toXY } from "../campus-sns/campus3dFeatures.js";
import { arrivalPath,arrivalView } from "../campus-sns/campus3dArrival.js";
import { stepRoute } from "../campus-sns/campus3dWalk.js";
import { doorLeaves,roomDoorBlocked,stepDoors } from "../campus-sns/campus3dDoors.js";
import { floorG0 } from "../campus-sns/campus3dInterior.js";
import { collectLifts,liftButtons,liftPick,liftMeshes,liftBatches,liftState,liftBlocked,pressButton,stepLift } from "../campus-sns/campus3dLift.js";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { buildMesh,worldOf } from "../campus-sns/campus3dMesh.js";
import { storeXY as p,storeST } from "../campus-sns/campus3dSouthStorePlan.js";
import { threeEdges,threeDoor } from "../campus-sns/campus3dSouthThreePlan.js";
import { computeRoute,navGraph,NAV_SPOTS } from "../campus-sns/hooks/useNavigation.js";
import { buildGuide } from "../campus-sns/campus3dGuide.js";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { traverse } from "./ookayama/traverse.mjs";

const site=await sampleSite({detail:true,fixtures:false});
const world=site.world(),features=site.features.filter(f=>f.id.startsWith("s3-"));
const f=key=>features.find(it=>it.id==="s3-"+key);
const at=o=>storeST(toXY(o));
const idOnly=o=>o.f.id.startsWith("s3-");
const mesh=buildMesh(features,{clip,groundAt:site.groundAt,pal:PALETTES.light,
  slopes:site.dem.slopes.filter(idOnly),terraces:site.dem.terraces.filter(idOnly)});
const g=navGraph(),z0=site.groundAt(f("main").groundRef);
const near=(a,b,e=.004)=>assert.ok(Math.abs(a-b)<e,a+" expected near "+b);
function cast(m,layer,x,y,z,d=-1){
  const o=[...worldOf(p(x,y)),z+z0];
  return raycastMesh(m,{o,d:[...worldOf(p(d,0)),0]},[layer])?.t??Infinity;
}

test("South 3 keeps the measured ledges separate from the roof and the two entrance openings",()=>{
  const shell=f("main");
  assert.ok(shell.threeFacade);
  assert.equal(shell.members.length,0);
  assert.equal(shell.windows.filter(w=>w.threeSash?.side===threeEdges.east).length,80);
  assert.equal(shell.windows.filter(w=>w.threeSash?.side===threeEdges.west).length,80);
  near(z0,31.75);
  const y=threeDoor.mid;
  for(const a of [-.61,.007,.48]){
    for(const h of [.473,1.086,1.82,2.119]){
      for(const layer of ["","cull","glass"])assert.ok(cast(mesh,layer,75.9,y+a,h)>5.2,
        "A diagonal, header or fixed panel cuts across the moving door");
    }
  }
  for(const a of [-2.6,-1.6,1.79,2.677]){
    near(cast(mesh,"glass",75.8,y+a,1.61),75.8-threeDoor.x);
    assert.ok(world.blocked(...p(71.336,y+a),32.05));
  }
  for(let i=0;i<6;i++){
    const t=y+(i-2.5)*1.03;
    near(cast(mesh,"glass",75.8,t,2.88),75.8-threeDoor.x);
  }
  for(const h of [3.974,7.47,10.712,13.968,17.23,20.47,23.735,26.973,30.22]){
    near(cast(mesh,"cull",74.417,-159.29,h+.137),74.417-72.479,.025);
  }
});

test("Opening and closing both pairs changes the ray hit and walking clearance at the same time",()=>{
  for(const [motif,kind,x,y,d] of [["s3Entrance","bi",71.239,-178.688,-1],
    ["s3West","room",54.528,-176.6975,1]]){
    const doors=mesh.doors.filter(o=>o.motif===motif),v=doors[0];
    assert.equal(doors.length,1);
    assert.equal(v.kind,kind);
    const open=[0],pt=p(x,y);
    const body=()=>roomDoorBlocked(doors,open,...pt,32.05);
    const ray=()=>cast(doorLeaves(doors,open),"glass",x-d*2,y+.235,1.64,d);
    assert.ok(body());near(ray(),2,.006);
    const [a,b]=p(x-d*.64,y);
    for(let i=0;i<30;i++)stepDoors(doors,open,{x:a,y:b,z:32.05},.066);
    assert.ok(!body() && ray()===Infinity);
    for(let i=0;i<30;i++)stepDoors(doors,open,null,.066);
    assert.ok(body());near(ray(),2,.006);
  }
});

test("The two tile noses, both sides of the sloped handrail and the lobby stopping points",()=>{
  for(const [x,h] of [[74.68,31.9],[74.39,32.05],[72.66,32.05]]){
    const hit=raycastMesh(mesh,{o:[...worldOf(p(x,threeDoor.mid)),33],d:[0,0,-1]},[""]);
    near(33-hit.t,h,.014);
  }
  for(const y of [-169.62,-171.72,-174.48]){
    for(const x of [72.951,74.334])assert.ok(world.blocked(...p(x,y),31.92));
    assert.ok(!world.blocked(...p(73.45,y),31.92));
  }
  assert.ok(world.blocked(...p(67.64,-181.68),32.05));
  const hall=[[72.14,-178.688],[56.15,-178.688],[55.06,-176.69],[53.792,-176.697],[53.792,-181.146]].map(a=>p(...a));
  for(const seq of [hall,hall.toReversed()]){
    const r=traverse(world,seq,site.at(...seq[0]),.069);
    assert.ok(r.ok&&r.maxStep<.026,JSON.stringify(r));
  }
});

test("the east ramp is north of both steps with a separate lower visual substrate",()=>{
  const [low,high]=f("porch1-ramp").coords.map(at);
  assert.ok(low[1]>high[1]&&high[1]>threeDoor.mid);
  near(low[1],-169.346);
  const bed=site.dem.paving.find(it=>it.f.id==="s3-entry-ramp-bed");
  assert.ok(bed?.f.terrainOnly);
  for(const x of [73.285,73.514,73.638,73.81,73.888]){
    for(let j=0;j<113;j++){
      const t=-169.36-.067*j,at=p(x,t);
      const h=raycastMesh(mesh,{o:[...worldOf(at),32.773],d:[0,0,-1]},[""]);
      const z=world.floorBelow(...at,32.52).z;
      assert.ok(h);
      near(32.773-h.t,z,.006);
      if(t>high[1])assert.ok(bed.burn(...at,31.8125)<z-.09);
    }
    const path=[p(x,-168.652),p(x,-178.686)];
    for(const points of [path,path.toReversed()]){
      const result=traverse(world,points,site.at(...points[0]),.083);
      assert.ok(result.ok&&result.maxStep<.011,JSON.stringify(result));
    }
  }
  // The well returns at the south end are real collision edges.
  // The retaining wall must not excavate the lane outside those edges.
  for(const [x,t] of [[74.277,-184.516],[73.441,-186.021],[73.619,-187.351]]){
    assert.ok(world.blocked(...p(x,t),31.76));
  }
  for(const t of [-183.422,-184.31,-186.211,-187.712]){
    const lane=p(74.721,t);
    assert.ok(!world.blocked(...lane,31.74));
    assert.ok(site.at(...lane)>31.64);
  }
  assert.ok(world.blocked(...p(72.634,-172.691),31.67));
  assert.ok(world.blocked(...p(72.617,-175.695),32.05));
  assert.ok(world.blocked(...p(54.03,-172.169),31.69));
});

test("the raised bicycle strip leaves a clear through route in both directions",()=>{
  const row=features.filter(b=>b.id.startsWith("s3-entry-cycle-"));
  assert.equal(row.length,12);
  assert.deepEqual(row.slice(0,4).map(o=>o.streetFixture),
    ["southTouring","southCream","southCity","southCross"]);
  const pad=f("entry-parking");
  assert.equal(pad.paving,"apronConcrete");
  assert.equal(pad.grade.length,pad.coords.length);
  const top=(x,y)=>site.at(...p(x,y));
  assert.ok(top(72.86,-157.3)-top(74.16,-157.3)>.086);
  for(const bike of row){
    const [x,t]=at(bike.groundRef),z=site.groundAt(bike.groundRef);
    const [a,b]=bike.coords.map(at);
    assert.ok(world.blocked(...p(x,t),z+.005),bike.id);
    for(const offset of [-.54,.52]){
      const s=x+offset*(b[0]-a[0])/1.76,y=t+offset*(b[1]-a[1])/1.76;
      assert.ok(s>71.513 && s<73.525);
      near(top(s,y),z,.0045);
    }
  }
  for(const x of [73.86,74.016,74.212,74.421,74.729,74.978,75.17]){
    const a=p(x,-150.281),b=p(x,-165.9);
    for(const path of [[a,b],[b,a]]){
      const tr=traverse(world,path,site.at(...path[0]),.046);
      assert.ok(tr.ok&&tr.maxStep<.009,JSON.stringify(tr));
    }
  }
});

test("the road behind South 2 meets the low point under the external stair in both directions",()=>{
  const sidewalk=site.features.find(o=>o.id==="s2-main");
  near(site.groundAt(sidewalk.groundRef),30.55);
  assert.equal(new Set(features.map(it=>it.id)).size,features.length);
  const strips=[...[-169.367,-169.04,-168.512,-168.226,-168.033,-167.894,-167.712]
    .map(t=>[p(75.321,t),p(91.621,t),.058,.009]),
    ...[74.894,75.113,75.421,75.593,75.797,76.077]
      .map(x=>[p(x,-191.77),p(x,-166.311),.068,.015])];
  for(const [a,b,step,limit] of strips)for(const path of [[a,b],[b,a]]){
    const z=world.pavedHeight(...path[0])??site.at(...path[0]);
    const r=traverse(world,path,z,step);
    assert.ok(r.ok&&r.maxStep<limit,JSON.stringify(r));
  }
  for(const t of [-169.677,-168.772,-167.703,-166.034]){
    for(const x of [76.025,76.792,78.099]){
      near(world.pavedHeight(...p(x+.003,t)),world.pavedHeight(...p(x-.003,t)),.003);
    }
  }
});

test("one west handrail, the panes beside it and four usable tracks up the steel ramp",()=>{
  assert.ok(f("porch2-rail-w")?.threeGuard);
  assert.equal(f("porch2-rail-e"),undefined);
  for(const t of [-179.617,-178.882,-178.371,-177.968]){
    for(const h of [1.515,1.778,2.795]){
      const glass=cast(mesh,"glass",52.772,t,h,1);
      near(glass,1.797,.017);
      for(const layer of ["","cull"])assert.ok(cast(mesh,layer,52.772,t,h,1)>glass+.33);
    }
    assert.ok(world.blocked(...p(53.364,t),31.864));
    assert.ok(world.blocked(...p(54.257,t),31.864));
  }
  near(cast(mesh,"glass",52.772,-177.171,2.795,1),1.74);
  for(const s of [53.682,53.852,53.969,54.093]){
    const path=[p(s,-181.149),p(s,-176.73)];
    for(const q of [path,path.toReversed()]){
      const tr=traverse(world,q,world.routeFloor(...q[0]).z,.083);
      assert.ok(tr.ok&&tr.maxStep<.019,JSON.stringify(tr));
      near(tr.z,q===path?32.05:31.624,.008);
    }
  }
});

test("Both stair runs, half-landing and openings remain aligned from 1F to 10F",()=>{
  for(let i=1;i<10;i++){
    const level=f(i+"f");
    const line=level.stairs.flatMap((d,j)=>{
      const x=at(d.coords[0])[0];
      const ts=[-181.514,-182.196,-185.605,-186.142];
      return (j?ts.reverse():ts).map(t=>p(x,t));
    });
    const l=z0+level.z,u=z0+f((i+1)+"f").z;
    for(const [pts,start,end] of [[line,l,u],[line.toReversed(),u,l]]){
      const r=traverse(world,pts,start,.076);
      assert.ok(r.ok&&r.maxStep<.161,JSON.stringify(r));
      near(r.z,end);
    }
  }
});

test("both lift calls are in front of the lining and the central clock uses the simulation time",()=>{
  const lifts=collectLifts(features,site.groundAt,floorG0),states=lifts.map(L=>liftState(L));
  assert.equal(lifts.length,2);
  assert.equal(mesh.clocks?.filter(c=>c.analog===true).length,1);
  const dyn=liftMeshes(lifts,states).solid;
  for(const [i,L] of lifts.entries()){
    const S=states[i];
    assert.equal(L.levels.length,10);
    const calls=liftButtons(L,S).filter(b=>b.kind==="hall"&&b.k===0);
    assert.equal(calls.length,i?1:2);
    const [x,t]=storeST(L.frame.m);
    assert.ok(liftBlocked(lifts,states,...p(x,t),32.05));
    let hit;
    for(const b of calls){
      const [s,y]=storeST(b.c),eye=[...p(s,y+1.54),33.67];
      near(s,i?60.397:59.763,.006);
      assert.ok(!world.blocked(...eye.slice(0,2),32.05));
      const vec=b.c.map((v,j)=>v-eye[j]),dist=Math.hypot(...vec),dir=vec.map(v=>v/dist);
      hit=liftPick(lifts,states,eye,dir);
      assert.equal(hit.i,i);
      assert.equal(hit.kind,"hall");
      assert.equal(hit.wc,!!b.wc);
      const ray={o:[...worldOf(eye),eye[2]],d:[...worldOf(dir),dir[2]]};
      const wall=raycastMesh(mesh,ray,["","cull","glass"]);
      const face=raycastMesh(dyn,ray,[""]);
      assert.ok(wall.t>dist+.009);
      near(face.t,dist,.004);
    }
    pressButton(L,S,hit);
    const [a,c]=p(x,t+1.54);
    for(let j=0;j<96;j++)stepLift(L,S,{x:a,y:c,z:32.05},1/60);
    assert.equal(S.phase,"open");
    assert.ok(!liftBlocked(lifts,states,...p(x,t),32.05));
    const path=[p(x,t+1.451),p(x,t-1.066)];
    assert.equal(traverse(world,path,32.05,.051).ok,true);
  }
});

test("a moving car updates only its own buffers without changing the drawn lift geometry",()=>{
  const lifts=collectLifts(site.features,site.groundAt,floorG0),states=lifts.map(L=>liftState(L));
  const i=lifts.findIndex(L=>L.levels.some(v=>v.id==="s3-1f"));
  assert.ok(i>=0);
  const minute="2026-11-16 19:47",later="2026-11-16 19:48";
  const start=liftBatches(lifts,states,null,minute);
  const eye=lifts[i].frame.c;
  assert.equal(liftBatches(lifts,states,null,minute,start,eye),start);
  const focus={i,kind:"car",k:1,dir:0};
  const aimed=liftBatches(lifts,states,focus,minute,start,eye);
  assert.notEqual(aimed[i].solid.pos,start[i].solid.pos);
  states[i].car.push(1);
  const called=liftBatches(lifts,states,focus,minute,aimed,eye);
  assert.notEqual(called[i].solid.pos,aimed[i].solid.pos);
  states[i].carZ+=.347;
  states[i].target=1;
  states[i].phase="moving";
  const moved=liftBatches(lifts,states,focus,minute,called,eye);
  for(let j=0;j<lifts.length;j++){
    if(j!==i)assert.equal(moved[j],start[j]);
    else assert.notEqual(moved[j],called[j]);
  }
  const all=liftMeshes(lifts,states,focus,minute);
  for(const kind of ["solid","glass"])for(const attr of ["pos","nrm","col"]){
    const flat=all[kind][attr];
    let k=0;
    for(const batch of moved){
      const part=batch[kind][attr];
      assert.deepEqual(part,flat.subarray(k,k+part.length));
      k+=part.length;
    }
    assert.equal(k,flat.length);
  }
  const tick=liftBatches(lifts,states,focus,later,moved,eye,false);
  const far=lifts.findIndex(L=>Math.hypot(L.frame.c[0]-eye[0],L.frame.c[1]-eye[1])>120);
  assert.equal(tick[i].clock,later);
  assert.ok(far>=0);
  assert.equal(tick[far],moved[far]);
  const catchUp=liftBatches(lifts,states,focus,later,tick,lifts[far].frame.c,false);
  assert.equal(catchUp[far].clock,later);
  assert.equal(catchUp[i],tick[i]);
});

test("The store reaches both doors via ramps and the south lane offers either stairs or the north ramp",()=>{
  const place=NAV_SPOTS.find(x=>x.id==="s3");
  for(const [origin,entrance,avoidStairs,distance,steps] of [
    ["seven","door_s3_e",false,47,false],["seven","door_s3_e",true,47,false],["seven","door_s3_w",true,78,false],
    ["s3_road","door_s3_e",false,17,true],["s3_road","door_s3_e",true,38,false]
  ]){
    const r=computeRoute(g,{origin,destination:"s3",entrance,avoidStairs});
    assert.equal(r.path[0],origin==="seven"?"door_seven_w":origin);
    assert.equal(r.path.at(-1),entrance);
    assert.equal(r.distance,distance);
    assert.equal(r.hasStairs,steps);
    if(entrance==="door_s3_e")assert.equal(r.path.includes("s3_base"),!steps);
    const camera=arrivalView(world,r.coords,place);
    near(camera.z,32.05,.01);
    near(camera.yaw,entrance.endsWith("e")?-82.3:97.7);
    const path=arrivalPath(r.coords,place);
    for(const run of [false,true]){
      const s={along:path.len-3.497,yaw:7.7,z:32.05};
      let pose=s;
      for(let i=0;i<420&&!pose.done;i++)pose=stepRoute(pose,path,1/72,world,{run});
      assert.ok(pose.done);
      near((pose.yaw-camera.yaw+540)%360-180,0,.63);
      const manual=stepRoute({...s,along:path.len-.023},path,.031,world,{run,steer:false});
      near(manual.yaw,s.yaw);
    }
    const points=r.coords.map(({lng,lat})=>toXY([lng,lat]));
    for(const seq of [points,points.toReversed()]){
      const tr=traverse(world,seq,world.pavedHeight(...seq[0])??site.at(...seq[0]),.067);
      assert.ok(tr.ok,JSON.stringify(tr));
      assert.ok(tr.maxStep<(steps ? .175 : .036),JSON.stringify(tr));
      assert.deepEqual(tr.risers,steps?["s3-porch1-steps"]:[]);
    }
    const guide=buildGuide(r.coords,world,{stairs:r.stairs});
    near(guide.end[2],32.05,.034);
    if(origin==="s3_road"&&avoidStairs){
      const a=guide.nearest(...p(75.19,-178.69));
      assert.ok(guide.len-a.s>21,"passing the door at street level is not arrival");
      assert.ok(r.path.indexOf("s3_lane")>r.path.indexOf("s3_step"));
    }
  }
});

test("A floor edit disables the dependent survey and does not erase the user's new feature",()=>{
  const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
  const original=parseFeatures(raw.features.filter(f=>f.id.startsWith("s3-")));
  const index=original.findIndex(f=>f.id==="s3-6f");
  const snapshot=JSON.stringify(original);
  const cut=detailView(original,{detail:true,level:1});
  assert.ok(!cut.some(f=>f.id==="s3-main"||f.id==="s3-canopy"||f.id.startsWith("s3-entry-return")));
  assert.ok(cut.find(f=>f.id==="s3-1f").threeLobby);
  const altered=original.with(index,{...original[index],height:3.5});
  const out=detailView(altered,{detail:true,level:"all"});
  const main=out.find(f=>f.id==="s3-main");
  assert.ok(!main.threeFacade);
  assert.equal(main.members.length,32);
  assert.equal(out.find(f=>f.id==="s3-6f").height,3.5);
  assert.equal(JSON.stringify(original),snapshot);
});
