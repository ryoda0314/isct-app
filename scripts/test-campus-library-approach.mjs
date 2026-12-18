import test from "node:test";
import assert from "node:assert/strict";
import clip from "polygon-clipping";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { collectInteract, pickInteract, laneDoors, gateBlocked, GATE_OPEN_MS } from "../campus-sns/campus3dInteract.js";
import { stairSteps } from "../campus-sns/campus3dFeatures.js";
import { buildMesh, Mesh, worldOf } from "../campus-sns/campus3dMesh.js";
import { stepDoors, doorLeaves, roomDoorBlocked } from "../campus-sns/campus3dDoors.js";
import { campusFixtures } from "../campus-sns/campus3dLamps.js";
import { outsideStair as spiral } from "../campus-sns/campus3dLibrarySpiralPlan.js";
import { libraryBank } from "../campus-sns/campus3dLibraryBank.js";
import { reception,wallFace,ridge,spring,vaultHeight } from "../campus-sns/campus3dLibraryVaultShape.js";
import { cones, bankEdges } from "../campus-sns/campus3dLibraryBankPlan.js";
import { railStations,markers } from "../campus-sns/campus3dLibraryEastPlan.js";
import { fanTile } from "../campus-sns/campus3dLibraryCeramic.js";
import { northAisle as A, stacks as H } from "../campus-sns/campus3dLibraryGrid.js";
import { planted } from "../campus-sns/campus3dPlantInput.js";
import { surfaceZ } from "../campus-sns/campus3dLibrarySquare.js";
import { hallGrade as hg } from "../campus-sns/campus3dLibraryLobbyPlan.js";
import { entranceStair } from "../campus-sns/campus3dLibraryEntranceStair.js";
import { entranceFlight, libraryApproach } from "../campus-sns/campus3dLibraryApproach.js";

const {features,dem,groundAt,at:groundXY,world:makeWorld}=await sampleSite({detail:true,fixtures:false});
const world=makeWorld();
const site=features.filter(f=>/^(lib-|libx-)/.test(f.id));
const stairs=dem.slopes.find(q=>q.f.id==="lib-entr-stairs");
const treads=stairs.treads || stairSteps(stairs.prof,stairs.f.riser,stairs.cum);
// Vertices use Mercator drawing units. Convert distances about the
// local origin, since walkWorld and the entrance survey use metres.
const o=worldOf(A.origin);
const scale=A.origin.map((q,i)=>worldOf(A.origin.map((v,j)=>v+Number(i===j)))[i]-o[i]);
const local=(u,v)=>A.local(A.origin.map((a,i)=>a+((i?v:u)-o[i])/scale[i]));
const b1=site.find(f=>f.id==="lib-int-b1");
const near=(a,b,eps=.002)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`);

test("the two stair flights meet at the observed landing and share one DEM profile",()=>{
  assert.ok(stairs.f.libraryStair);
  assert.deepEqual(stairs.f.steps,[null,17,null,14]);
  const steps=treads.map(t=>t.top);
  assert.equal(steps.length,31);
  near(steps[0],34.12);
  near(steps[17],29.4+14*4.72/31);
  for(let j=1;j<=steps.length;j++)near(steps[j-1]-(steps[j]??29.4),4.72/31);
  near(treads[17].s1-treads[17].s0,1.481,.003);
  near(treads[5].s1-treads[5].s0,.31356);
  near(treads[27].s1-treads[27].s0,.31346);
  assert.deepEqual(libraryApproach(site),site);
});

test("the detectable warnings run across both lanes with five rows and a central relief",()=>{
  const m=new Mesh();
  entranceStair(m,stairs,treads);
  const {pos}=m.result();
  for(const [z,y] of [[29.424,8.769],[34.135,-2.785]]){
    const studs=[];
    for(let i=0;i<pos.length;i+=3){
      if(Math.abs(pos[i+2]-z)>.0003)continue;
      const [t,b]=local(pos[i],pos[i+1]);
      if(Math.abs(b-y)<.145)studs.push([t,b]);
    }
    assert.ok(studs.length>2500);
    const xs=studs.map(q=>q[0]);
    assert.ok(Math.min(...xs)<-11.18 && Math.max(...xs)>-7.86);
    assert.deepEqual([...new Set(studs.map(q=>Math.round((q[1]-y)/.061)))].sort((a,b)=>a-b),[-2,-1,0,1,2]);
    if(z<30)assert.ok(xs.every(x=>Math.abs(x-entranceFlight.rail)>.121));
  }
});

function follow(route,startZ,stride=.071,check=null){
  let [x,y]=A.xy(...route[0]),z=startZ;
  const levels=[z];
  for(let j=1;j<route.length;j++){
    const [u,v]=A.xy(...route[j]);
    const ax=x,ay=y,n=Math.ceil(Math.hypot(u-x,v-y)/stride);
    for(let i=1;i<=n;i++){
      const tx=ax+(u-ax)*i/n,ty=ay+(v-ay)*i/n;
      const r=world.move(x,y,z,tx-x,ty-y);
      const loc=()=>JSON.stringify([j,i,A.local([tx,ty]),z,r.hit,r.floor?.z]);
      if(r.hit||!r.floor||Math.hypot(r.x-tx,r.y-ty)>.032)assert.fail(loc());
      if(check)check(x,y,z,r);
      if(Math.abs(r.floor.z-z)>.001)levels.push(r.floor.z);
      x=r.x;y=r.y;z=r.floor.z;
    }
  }
  return levels;
}

test("the hill has 23 and 17 rises with the landing on the surveyed contour",()=>{
  const s=dem.slopes.find(q=>q.f.id==="lib-hill-stairs");
  const steps=s.treads||stairSteps(s.prof,s.f.riser,s.cum);
  assert.ok(s.f.hillStair && s.f.walkTreads);
  assert.deepEqual(s.f.steps,[23,null,17]);
  assert.equal(steps.length,40);
  near(steps[22].s1-steps[22].s0,1.904);
  near(steps[22].top,37.088375);
  near(steps.at(-1).top,39.428);
  for(const [i,step] of steps.entries()){
    near(step.top-(steps[i-1]?.top??33.923),.137625);
    if(i!==22)near(step.s1-step.s0,.41,.002);
  }
  const inA=(x,y)=>A.local(H.xy(x,y));
  for(const x of [.85,1.41,2.08,2.97,4.302,6.128]){
    const path=[inA(x,10.17),inA(x,32.32)];
    for(const up of [true,false]){
      const z=follow(up?path:path.slice().reverse(),up?33.9:39.428,.091);
      near(z.at(-1),up?39.428:33.9);
      assert.equal(z.filter((h,i)=>i && Math.abs(h-z[i-1])>.1).length,40);
    }
  }
  for(const y of [13.11,15.43,22.683,24,26,30.6,31.1]){
    const p=H.xy(2.468,y),q=world.floorBelow(...p,40);
    assert.ok(q && world.blocked(...p,q.z));
  }
  // The toe and handrail have separate vertical limits. Their projection
  // in plan must leave both basement aisles open.
  for(const [x,y,z] of [[2.468,18.4,25.9],[2.468,15.61,29.4],
      [22,31,29.4],[22,31,25.9],[-2.809,10.159,29.4],[-2.809,10.159,25.9]]){
    const xy=H.xy(x,y);
    near(world.floorBelow(...xy,z+.105).z,z);
    assert.equal(world.blocked(...xy,z),false);
  }
});

test("the screened spiral climbs a full turn to a closed door on the third floor",()=>{
  const stair=site.find(f=>f.id==="lib-spiral");
  assert.equal(stair.librarySpiral,true);
  near(stair.height,5.156);
  assert.equal(spiral.plates.length,20);
  near(spiral.radius,1.47);
  const {radial,x,y,ground,deck}=spiral;
  const shut=A.xy(4.568,24.548);
  assert.ok(world.blocked(...shut,deck));
  for(const r of [.86,.96,1.071]){
    const treads=Array.from({length:101},(_,i)=>radial(i/5,r));
    const curve=Array.from({length:15},(_,j)=>radial(20+(j+1)*.2,r+(.971-r)*(j+1)/15));
    const path=[[x-r,30.782],...treads,...curve,[4.304,27.106],[4.511,26.795],
      [4.535,26.327],[4.583,25.041]];
    for(const up of [true,false]){
      const levels=follow(up?path:path.slice().reverse(),up?ground:deck,.059);
      near(levels.at(-1),up?deck:ground);
      const rises=levels.slice(1).map((z,i)=>(z-levels[i])*(up?1:-1)).filter(h=>Math.abs(h)>.12);
      assert.equal(rises.length,21);
      for(const h of rises)near(h,spiral.step,.026);
    }
  }
  for(const j of [1,4,7,12,16,18]){
    const z=spiral.height(j);
    const at=r=>A.xy(...radial(j+.5,r));
    near(world.floorBelow(...at(.927),z+.06).z,z);
    assert.equal(world.blocked(...at(.927),z),false);
    assert.ok(world.blocked(...at(.53),z));
    assert.ok(world.blocked(...at(1.451),z));
  }
});

test("garden stones, backing and shrubs stay above or behind the sloping B1 soffit",()=>{
  const m=new Mesh();
  let seed=0x45ab;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(const side of ["east","west"])libraryBank(m,side,rnd,groundXY);
  const {pos}=m.result();
  let checked=0;
  for(let i=0;i<pos.length;i+=3){
    const [x,y]=H.local(A.xy(...local(pos[i],pos[i+1])));
    if(x<reception||x>wallFace||y<spring(x)+.012||y>ridge(x)-.02)continue;
    const clear=pos[i+2]-29.4-vaultHeight(x,y);
    assert.ok(clear>.05,`garden at ${x}, ${y} meets ceiling by ${clear}`);
    checked++;
  }
  assert.ok(checked>25000);
});

test("the two planted shoulders, four cones and five reflectors stay off the clear route",()=>{
  const feature=id=>features.find(f=>f.id===id);
  assert.ok(feature("lib-skylight").readingLight);
  assert.ok(feature("lib-hill-top").libraryGarden);
  assert.ok(feature("lib-lobby-ground").libraryMargin);
  assert.equal(feature("libx-shrub-e1").libraryBank,"east");
  assert.equal(feature("libx-shrub-w").libraryBank,"west");
  for(const f of features.filter(f=>f.libraryBank))assert.equal(planted(f),false);
  assert.equal(cones.length,4);
  for(const [i,[x,y]] of cones.entries()){
    assert.ok(world.blocked(...H.xy(x,y),33.961));
    if(i===0)continue;
    const [a,b]=cones[i-1];
    near(Math.hypot(x-a,y-b),1.47,.032);
    assert.ok(world.blocked(...H.xy((x+a)/2,(y+b)/2),33.961));
  }
  const posts=features.filter(q=>q.libraryDisc);
  assert.equal(posts.length,5);
  const lamps=campusFixtures(posts);
  assert.equal(lamps.length,5);
  for(const [i,f] of posts.entries()){
    const [x,y]=H.plan(f.groundRef);
    const lamp=lamps[i],[u,v]=H.local([lamp.x,lamp.y]);
    near(u,x);near(v,y);
    near(lamp.h,f.height-.067);
    if(f.id.endsWith("-3")){
      near(x,.038);near(y,12.314);
      near(f.height,2.681);
    }
  }
});

test("the east service door can be reached through the gap between the two planted beds",()=>{
  const feature=id=>features.find(f=>f.id===id);
  const box=feature("libx-east-box");
  assert.ok(box.libraryEast);
  const cone=box.shells[0];
  near(groundAt(box.groundRef),34.15);
  const tip=H.plan(cone.apex);
  near(tip[0],31.269);
  near(tip[1],41.738);
  const left=feature("libx-east-walk-pave");
  assert.equal(left.libraryBank,"lane");
  assert.equal(feature("libx-box-top").faces[0].returnDepth,.218);
  assert.equal(feature("libx-shell-hedge").libraryPlanting,"crest");
  assert.equal(planted(feature("libx-shell-hedge")),false);
  assert.equal(feature("libx-cedar-soil").libraryBank,"roots");
  assert.equal(feature("libx-box-shrubs").libraryBank,"box");
  const routes=[
    [[55.036,28.202],[47.85,28.202],[47.85,35.012],[45.12,35.012]],
    [[55.127,24.241],[55.127,36.811]],
    [[48.285,26.838],[48.285,39.061],[51.815,39.061]],
  ];
  for(const points of routes)for(const path of [points,points.slice().reverse()]){
    const levels=follow(path,34.15,.069);
    near(levels.at(-1),34.15);
  }
  // The service door is closed. Only its recess is a walkable space.
  assert.ok(world.blocked(...A.xy(44.648,34.82),34.15));
  assert.ok(!world.blocked(...A.xy(45.06,34.82),34.15));
  for(const b of [26.67,29.79])assert.ok(world.blocked(...A.xy(51.3,b),34.15));
});

test("the measured cedar and three blue cones are separate from the four red cones",()=>{
  const tree=features.find(f=>f.id==="ent-conifer");
  assert.ok(tree.libraryCedar && planted(tree));
  near(tree.height,19.22);
  near(tree.trunkDiameter,1.026);
  near(groundAt(tree.coords[0]),34.57);
  assert.equal(markers.length,3);
  const guard=features.find(f=>f.id==="libx-shell-rail");
  assert.equal(guard.bars,3);
  assert.equal(guard.libraryBank,"guard");
  assert.equal(guard.coords.length,railStations.length);
  for(const [i,[x,y]] of railStations.entries()){
    const p=H.plan(guard.coords[i]);
    near(x,p[0]);near(y,p[1]);
  }
  for(const [x,y,z] of markers)assert.ok(world.blocked(...H.xy(x,y),33.9+z));
  for(const name of ["guard","lane"]){
    let count=0;
    bankEdges(name,(p,q,low,high,r)=>{
      count++;
      assert.ok([...p,...q,low,high,r].every(Number.isFinite));
      assert.ok(low>33.45 && high>low && r>0,"ground guard above both basement levels");
    });
    assert.ok(count>=10);
  }
});

test("radial joints pass smoothly through byte boundaries on the swept corner",()=>{
  const decode=([u,v])=>(256*u+v)*255/1024;
  const sample=(t,l)=>fanTile(t,l);
  for(let angle=0;angle<4.7;angle+=.071)for(const len of [0,.9,4.55,8.18,11.2]){
    const a=sample(angle,len),b=sample(angle+.029,len*1.047);
    near(decode(a),angle*len,.00051);
    const mid=a.map((v,i)=>.427*v+.573*b[i]);
    near(decode(mid),.427*angle*len+.573*(angle+.029)*len*1.047,.00051);
    near(mid[3]*255,88);
  }
});

test("the plaza is connected on both sides of the drain, and the west grille clears the pier",()=>{
  const feature=id=>features.find(f=>f.id===id);
  const cross=feature("lib-tactile-1").coords.map(A.plan);
  const [start,junction]=feature("lib-tactile-2").coords.map(A.plan);
  const warning=A.center(feature("oky-light-lib-warning"));
  assert.ok(feature("lib-plaza").readingCourt);
  assert.ok(feature("lib-west-wall").libraryWest && feature("lib-west-hedge").libraryPlanting);
  assert.equal(planted(feature("lib-west-hedge")),false,"only one canopy");
  near(start[0],warning[0]);near(start[1],warning[1]);
  near(junction[0],9.337);near(junction[1],3.252);
  for(const [t,b] of cross.slice(0,2))near(b,3.23127+t*.00220747);
  const drain=feature("lib-drain").coords.map(A.plan);
  for(const [t,b] of drain)assert.ok(b+0.7<3.23127+t*.00220747);
  near(surfaceZ(...cross.at(-1)),hg.apronAt(hg.apronY)+.002);
  const routes=[[start,junction,cross[1],[-5.769,8.637]],[cross[0],junction,cross[1],[-5.769,8.637]],
    [[-12.67,-10.036],[-12.67,18.94]]];
  for(const route of routes)for(const steps of [route,route.slice().reverse()]){
    const z=world.floorBelow(...A.xy(...steps[0]),34.5).z;
    const levels=follow(steps,z);
    assert.ok(Math.min(...levels)>33.77 && Math.max(...levels)<34.08);
  }
  assert.ok(world.blocked(...A.xy(-11.79,4.19),33.95));
  assert.ok(!world.blocked(...A.xy(-12.71,4.19),33.95));
});

test("the streamed shell draws the entry once, before upstairs rooms load",()=>{
  const visible=site.filter(f=>f.type!=="floor" || f.libraryFoyer);
  const lib=q=>/^lib-/.test(q.f.id);
  const opts={groundAt,pal:{street:"#a5a39f",walk:"#c7c3bf",rail:"#696766"},
    terraces:dem.terraces.filter(lib),slopes:dem.slopes.filter(lib),digs:dem.digs,clip};
  const finish=result=>result.doors?.filter(d=>d.motif==="librarySouth").length||0;
  const shell=buildMesh(visible,{...opts,inside:new Set()});
  const rooms=buildMesh(visible,{...opts,inside:new Set(["lib-learn"]),onlyInside:true});
  assert.equal(finish(shell),1);
  assert.equal(finish(rooms),0);
});

test("walk the entire open well on either side of the handrail in both directions",()=>{
  for(const t of [-10.77,-9.714,-9.25,-8.26]) {
    for(const down of [false,true]) {
      const points=[[t,-5.945],[t,9.91]];
      const levels=follow(down?points:points.reverse(),down?34.12:29.4);
      assert.equal(levels.length,32);
      near(levels.at(-1),down?29.4:34.12);
    }
  }
  for(const b of [-2.56,.456,2.97,6.247,8.466]){
    const p=A.xy(entranceFlight.rail,b);
    // The final post is below the forecourt, not on its lid.
    const h=world.floorBelow(...p,b>=7.53?30.01:34.54)?.z;
    assert.ok(Number.isFinite(h) && world.blocked(...p,h));
  }
});

let entryDoors;
function libraryDoors() {
  if(!entryDoors){
    const lib=q=>/^lib-/.test(q.f.id);
    entryDoors=buildMesh(site,{groundAt,pal:{street:"#a5a39f",walk:"#c7c3bf",rail:"#696766"},
      terraces:dem.terraces.filter(lib),slopes:dem.slopes.filter(lib),digs:dem.digs,clip}).doors;
  }
  return entryDoors;
}

test("the library side stair clears the mitred edge of the plaza excavation on both runs",()=>{
  const lower=site.find(f=>f.id==="lib-int-b2");
  const cut=b1.holes.find(q=>q.southOpening);
  assert.ok(cut && cut.ceil===false);
  assert.ok(lower.ceiling.holes.some(q=>q.coords===cut.coords));
  const runs=lower.stairs.filter(s=>s.southFlight);
  assert.deepEqual(runs.map(s=>[s.southFlight,s.steps]),[["lower",12],["upper",12]]);
  near(H.plan(runs[0].coords[0])[0],25.414);
  near(H.plan(runs[1].coords[1])[0],24.041);
  assert.ok(world.blocked(...H.xy(25.409,-12.031),29.4));
  const climb=[[24.04,-9.073],[25.413,-9.562],[25.414,-14.777],[25.414,-15.513],
    [24.041,-15.513],[24.041,-10.977],[25.481,-10.946]];
  for(const [offset,step] of [[-.121,.073],[.122,.039],[0,.186]]) {
    const line=climb.map(([x,y])=>A.local(H.xy(x+offset,y)));
    for(const down of [false,true]){
      const levels=follow(down?line.slice().reverse():line,down?29.4:25.9,step);
      near(levels.at(-1),down?25.9:29.4);
      assert.equal(levels.length,25);
      near(levels[12],27.65);
      for(let j=1;j<levels.length;j++)near(levels[j]-levels[j-1],(down?-3.5:3.5)/24);
    }
  }
});

test("the white inner door swings into the lobby and the grey exit stays closed on the card approach",()=>{
  const pair=libraryDoors().filter(d=>/^stack(Exit|Hatch|Passage)$/.test(d.hardware));
  assert.equal(pair.length,3);
  const index=k=>pair.findIndex(d=>d.hardware===k);
  const lower=index("stackExit"),hatch=index("stackHatch"),pass=index("stackPassage");
  near(pair[lower].width,.975);
  near(pair[lower].z1-25.9,2.081);
  for(const d of pair){
    const mid=d.a.map((x,i)=>(x+d.b[i])/2);
    assert.ok(roomDoorBlocked([d],[0],...mid,d.z0));
    assert.ok(!roomDoorBlocked([d],[1],...mid,d.z0));
    const [closed,open]=[0,1].map(t=>doorLeaves([d],[t]));
    assert.notDeepEqual(closed.solid.pos,open.solid.pos);
    assert.deepEqual(closed.solid.col,open.solid.col);
    assert.ok(closed.solid.pos.every(Number.isFinite));
  }
  near(pair[pass].width,.958);
  for(const y of [-9.436,-9.057])assert.ok(world.blocked(...H.xy(26.46,y),29.4));
  for(const entering of [true,false])for(const speed of [1.3,4.3,5.6])for(const offset of [-.139,0,.131]){
    const states=[0,0,0];
    let opened=false;
    const route=[[30.84,-9.266],[27.64,-9.256],[25.11,-9.247],[23.71,-9.256]];
    const path=route.map(([x,y])=>A.local(H.xy(x,y+offset)));
    follow(entering?path:path.reverse(),29.4,.043,(x,y,z,r)=>{
      stepDoors(pair,states,{x,y,z},.043/speed);
      assert.equal(states[hatch],0);
      assert.equal(states[lower],0);
      if(states[pass]===1)opened=true;
      assert.ok(!roomDoorBlocked(pair,states,r.x,r.y,r.floor.z));
    });
    assert.ok(opened);
  }
  // Large frame intervals on a slower phone and the very first step
  // just inside the sensor both exercise the leading edge of the door.
  for(const dt of [1/60,1/30,.1])for(const sign of [-1,1])for(const phase of [0,.33,.81]) {
    const open=[0,0,0],dx=5.6*sign*dt;
    for(let u=26.46-3.02*sign+phase*dx;Math.abs(u-26.46)<3.1;u+=dx) {
      const [x,y]=H.xy(u,-9.115);
      stepDoors(pair,open,{x,y,z:29.4},dt);
      assert.ok(!roomDoorBlocked(pair,open,...H.xy(u+dx,-9.115),29.4));
    }
  }
  for(const [x,y,z,k] of [[22.303,-9.074,25.9,-1],[22.84,-9.075,25.9,lower],[25.47,-10.97,29.4,hatch]]){
    const state=[0,0,0],[a,b]=H.xy(x,y);
    stepDoors(pair,state,{x:a,y:b,z},.78);
    assert.deepEqual(state,pair.map((q,i)=>+(i===k)));
  }
});

test("walk through the single leaf on the forecourt to both sides of the lift",()=>{
  const pair=libraryDoors().filter(d=>d.motif==="librarySouth");
  assert.equal(pair.length,1);
  const [d]=pair;
  const f=site.find(f=>f.id==="lib-int-1f");
  assert.ok(f.libraryFoyer && f.libraryGuide && f.libraryBox);
  assert.ok(!site.some(f=>f.id==="lib-door-box"));
  assert.equal(d.kind,"single");
  near(d.z0,33.9+hg.rise);
  near(d.z1-d.z0,2.286);
  const mid=A.xy(...hg.axis);
  const u=hg.opening+hg.span/2;
  const blocked=(k,p)=>roomDoorBlocked(pair,[k],...A.xy(...hg.doorAxis(u+p,.08)),d.z0);
  assert.ok(blocked(0,0) && !blocked(1,0));
  assert.ok(blocked(.5,-.3) && !blocked(.5,.47));
  assert.ok(blocked(1,-1.21));
  const [closed,open]=[0,1].map(k=>doorLeaves(pair,[k]));
  assert.equal(open.glass.pos.length,18);
  near(open.glass.col[3],4/255,.0002);
  assert.deepEqual(open.solid.col,closed.solid.col);
  near(Math.hypot((open.glass.pos[0]-closed.glass.pos[0])/scale[0],
    (open.glass.pos[1]-closed.glass.pos[1])/scale[1]),hg.span);
  const door=v=>hg.doorAxis(u,v);
  const apron=[[-5.769,6.43],[-5.769,8.637],[-3.221,11.268],
    door(-.84),door(.013),door(1.369),door(2.342)];
  const stepped=[...apron,[-1.252,16.51],[-1.201,18.427],[.62,19.568],
    [1.293,20.623],[1.812,21.77],[2.827,22.572],[2.721,23.143]];
  const ramp=[...apron,[-4.799,14.9],[-8.803,14.929],[-10.288,15.396],
    [-10.467,16.62],[-10.393,19.924],[-10.3,21.559],[-7.328,20.804],
    [-5.181,20.964],[-3.287,21.097],[-.017,21.035],[1.293,20.623]];
  for(const path of [stepped,ramp])for(const inside of [true,false]){
    const state=[0],jumps=[];
    let crossed=false;
    const levels=follow(inside?path:path.slice().reverse(),33.9,.061,(x,y,z,r)=>{
      stepDoors(pair,state,{x,y,z},.027);
      assert.ok(!roomDoorBlocked(pair,state,r.x,r.y,r.floor.z));
      if(Math.hypot(r.x-mid[0],r.y-mid[1])<.13){
        assert.equal(state[0],1);
        crossed=true;
      }
      if(Math.abs(z-r.floor.z)>.073)jumps.push(z-r.floor.z);
    });
    assert.ok(crossed);
    near(Math.max(...levels),34.198);
    near(levels.at(-1),inside?33.9:33.95,.012);
    assert.equal(jumps.length,path===stepped?2:0);
    for(const d of jumps)near(d,inside?.149:-.149);
    assert.equal(state[0],0);
  }
});

test("the single terrace leaf moves into the right pocket and clears the outer curtain",()=>{
  const f=site.find(q=>q.id==="lib-int-2f");
  const shell=site.find(q=>q.id==="lib-learn");
  assert.ok(f.bookTerrace && f.liftFace && shell.libraryFins);
  const aperture=shell.windows.find(q=>q.libraryPortal);
  assert.ok(aperture && aperture.kind==="opening");
  const pair=libraryDoors().filter(d=>d.motif==="libraryTerrace");
  assert.equal(pair.length,1);
  const [d]=pair;
  assert.equal(d.kind,"single");
  near(d.z0,38.7);
  near(d.z1-d.z0,2.232);
  const [l,r]=aperture.coords.map(A.plan);
  near(r[0]-l[0],1.016);
  near(l[0],A.local(d.b)[0]);
  near(r[0],A.local(d.a)[0]);
  near(aperture.bottom+33.9,d.z0);
  near(aperture.top+33.9,d.z1);
  const hit=(f,t)=>roomDoorBlocked(pair,[f],...A.xy(t,24.25),38.7);
  assert.ok(hit(0,-10.427) && !hit(1,-10.427));
  assert.ok(!hit(.5,-10.91) && hit(.5,-10.164));
  assert.ok(hit(1,-9.55));
  const [shut,open]=[0,1].map(k=>doorLeaves(pair,[k]));
  const x=mesh=>local(...mesh.glass.pos.slice(0,2))[0];
  near(x(open)-x(shut),1.016);
  const state=[0];
  for(const [t,b] of [[-11.15,21.875],[-10.34,23.27],[-9.4,23.14]]){
    const [x,y]=A.xy(t,b);
    stepDoors(pair,state,{x,y,z:38.7},2);
    assert.equal(state[0],0);
  }
  const mat=f.items.find(q=>q.style==="terraceLoop");
  const studs=f.items.find(q=>q.style==="studs");
  const rack=f.items.find(q=>q.style==="terraceRack");
  assert.ok(mat && studs && rack);
  assert.ok(Math.max(...mat.coords.map(p=>A.plan(p)[0]))<Math.min(...studs.coords.map(p=>A.plan(p)[0])));
  near(rack.z1,.493);
  near(A.center(rack)[1],21.849);
});

test("walk the 2F exit past the umbrella rack, then either across the roof or down the NW ramp",()=>{
  const pair=libraryDoors().filter(d=>d.motif==="libraryTerrace");
  assert.equal(pair.length,1);
  assert.ok(site.find(f=>f.id==="lib-2f-terrace").roofCourt);
  // Centre of a 60 cm wide walker. Round the corner outside the
  // camera path at 840.97 to leave shoulder clearance at the rack.
  const mat=[[-7.16,20.92],[-8.841,21.113],[-9.153,21.178],[-9.462,21.214],
    [-9.818,21.497],[-9.986,21.898],[-10.163,22.699],[-10.4,23.58],[-10.4,24.6]];
  const roof=[...mat,[-10.4,26.64],[-10.42,28.85],[-10.59,30.22],[-9.44,31.5]];
  const slope=[...mat,[-10.45,26.197],[-11.443,26.031],[-12.675,26.024],
    [-13.026,26.557],[-13.096,28.031],[-13.08,30.2],[-13.065,44.932],[-12.537,46.179]];
  for(const path of [roof,slope])for(const out of [true,false]){
    const levels=path===roof?[38.7,38.7]:[38.7,38.08];
    const state=[0];
    let crossed=false;
    const track=follow(out?path:path.slice().reverse(),levels[out?0:1],.055,(x,y,z,r)=>{
      stepDoors(pair,state,{x,y,z},.046);
      assert.ok(!roomDoorBlocked(pair,state,r.x,r.y,r.floor.z));
      if(Math.abs(A.local([r.x,r.y])[1]-24.25)<.052){
        assert.equal(state[0],1);
        crossed=true;
      }
      assert.ok(Math.abs(r.floor.z-z)<.055);
    });
    assert.ok(crossed);
    near(track.at(-1),levels[out?1:0]);
    assert.equal(state[0],0);
  }
  for(const [t,b] of [[-9.021,21.854],[-10.981,23.509],[-8.556,27.81],[-12.17,27.54],[-13.876,26.45]]){
    assert.ok(world.blocked(...A.xy(t,b),38.7));
  }
});

test("open the outer pair and walk continuously past the mat, lift and readers, then return",()=>{
  const doors=libraryDoors();
  const pair=doors.filter(d=>d.motif==="libraryPorch");
  assert.equal(pair.length,1);
  const [d]=pair;
  assert.equal(d.kind,"bi");
  near(d.z0,29.4);
  near(d.z1-d.z0,2.603);
  const midway=d.a.map((a,i)=>(a+d.b[i])/2);
  assert.ok(roomDoorBlocked(pair,[0],...midway,29.4));
  assert.ok(!roomDoorBlocked(pair,[1],...midway,29.4));
  const pose=t=>doorLeaves(pair,[t]);
  const [closed,open]=[0,1].map(pose);
  assert.equal(open.glass.pos.length,36);
  assert.deepEqual(open.solid.col,closed.solid.col);
  for(const k of [0,18])near(Math.hypot((open.glass.pos[k]-closed.glass.pos[k])/scale[0],
    (open.glass.pos[k+1]-closed.glass.pos[k+1])/scale[1]),1.102);
  const path=[[-8.428,-5.931],[-8.428,9.253],[-7.423,10.098],[-7.32,12.475],
    [-7.28,14.874],[-10.38,15.95],[-10.4,20.8],[-7.3,20.79],[-3.55,20.81],
    [-3.3,19.44],[-2.28,19.44],[-4.01,17.64],[-4.928,15.578],[-6.89,14.96],[-7.32,12.475]];
  for(const down of [true,false]){
    const state=[0];let crossed=false;
    const levels=follow(down?path:path.slice().reverse(),
      down?34.12:29.4,.068,(x,y,z,r)=>{
        stepDoors(pair,state,{x,y,z},.038);
        assert.ok(!roomDoorBlocked(pair,state,r.x,r.y,r.floor.z));
        if(Math.hypot(r.x-midway[0],r.y-midway[1])<.14){
          assert.equal(state[0],1);
          crossed=true;
        }
      });
    assert.ok(crossed);
    near(levels.at(-1),down?29.4:34.12);
    if(!down)assert.equal(state[0],0);
  }
});

test("lobby glazing, lettered face and leaflet cases stay off the shared paving",()=>{
  const count=style=>b1.items.filter(q=>q.style===style).length;
  for(const style of ["hallName","hallCase","hallGlazing","hallDisplay","hallMat","hallBags","hallExit"])
    assert.equal(count(style),1,style);
  const paving=b1.rooms.filter(r=>r.finish==="herring");
  assert.equal(paving.length,3);
  for(const r of paving.slice(1))assert.deepEqual(paving[0].grid,r.grid);
  const lights=b1.items.filter(it=>{
    const [t,b]=A.center(it);
    return it.style==="readingSpot"&&b>=7.53&&b<11.816&&t>-12.2&&t<-4.19;
  });
  assert.equal(lights.length,12);
});

const inside=id=>site.find(f=>f.id==="lib-int-"+id);
const routes=[
  ["b1","1f",[.345,23.09],[-10.01,23.185],4,20,1.568],
  ["1f","2f",[2.764,23.042],[-10.047,23.063],10,24,1.264],
  ["2f","3f",[2.013,23.078],[-7.794,23.064],8,16,1.483],
];

test("each run abuts its landing and the open well under the next flight",()=>{
  for(const [id,next,,,a,b,w] of routes){
    const lower=inside(id),upper=inside(next);
    const runs=lower.stairs.filter(s=>s.coreFlight===id);
    assert.deepEqual(runs.map(q=>q.steps),[a,b]);
    const [low,high]=runs;
    const deck=lower.items.find(q=>q.style==="coreLanding");
    assert.ok(deck);
    near(deck.z1,low.rise);
    near(high.z0,deck.z1);
    near(high.z0+high.rise,upper.z-lower.z);
    near(A.plan(low.coords[1])[0]-A.plan(high.coords[0])[0],w);
    if(id==="2f") {
      near((A.plan(high.coords[0])[0]-A.plan(high.coords[1])[0])/(b-1),.304);
      continue;
    }
    const rail=upper.walls.find(w=>w.coreGuard===next);
    assert.equal(rail.coords.length,2);
    const touches=h=>Math.hypot(...h.coords[0].map((v,i)=>v-rail.coords[0][i]))<1e-9;
    const cut=upper.holes.find(touches);
    assert.deepEqual(cut.coords,lower.ceiling.holes.find(touches).coords);
    assert.ok(A.plan(cut.coords[1])[0]>.38);
    if(id==="b1")assert.deepEqual(lower.digs[0].coords,cut.coords);
  }
  const lamps=b1.items.filter(it=>it.style==="coreLight");
  assert.deepEqual(lamps.map(q=>A.center(q)[0].toFixed(2)),["-3.56","-1.24"]);
  for(const style of ["coreHatch","coreSwitch","coreLintel"])
    assert.equal(b1.items.filter(q=>q.style===style).length,1);
});

test("walk B1 to 3F and back in both lanes, counting actual rises and the intermediate deck",()=>{
  for(const [low,high,start,end,a,b] of routes){
    const bottom=inside(low),top=inside(high);
    const z0=groundAt(bottom.groundRef)+bottom.z,z1=groundAt(top.groundRef)+top.z;
    for(const [dy,stride] of [[-.146,.043],[.123,.079]]){
      const up=[start,end].map(([x,y])=>[x,y+dy]);
      for(const down of [false,true]){
        const levels=follow(down?up.slice().reverse():up,down?z1:z0,stride);
        near(levels.at(-1),down?z0:z1,.022);
        // Ignore the small change to the top of a detectable strip.
        const diffs=levels.slice(1).map((q,j)=>q-levels[j]).filter(d=>Math.abs(d)>.021);
        assert.equal(diffs.length,a+b,low+" / "+dy+" / "+down);
        for(const dz of diffs)near((down?-1:1)*dz,(z1-z0)/(a+b),.017);
        const landing=z0+(z1-z0)*a/(a+b);
        assert.ok(levels.some(z=>Math.abs(z-landing)<.001));
      }
    }
  }
});

test("the upper card lane is pickable, stays shut before tapping, then clears the stairs",()=>{
  const list=collectInteract(site,groundAt);
  const gates=list.lanes.filter(q=>q.floor==="lib-int-1f");
  assert.equal(gates.length,1);
  const [l]=gates,doors=laneDoors(gates),open=[0];
  assert.equal(l.card,"student");
  near(l.half*2,.942);
  const c=A.local(l.m);
  near(c[0],1.581);
  near(c[1],23.0345);
  const [x,y]=A.xy(.58,23.04),z=l.zf;
  const hit=pickInteract(list,[x,y,z+1.572],[l.u[0]*.754,l.u[1]*.754,-.657]);
  assert.equal(hit?.kind,"gate");
  assert.equal(hit?.target,l);
  stepDoors(doors,open,{x,y,z},.08);
  assert.deepEqual(open,[0]);
  const {pos}=doorLeaves(doors,open).glass;
  const heights=Array.from(pos).filter((_,i)=>i%3===2);
  near(Math.min(...heights),z+.444);
  near(Math.max(...heights),z+.704);
  world.setDyn((x,y,z)=>gateBlocked(doors,open,x,y,z));
  try{
    assert.ok(world.blocked(...l.m,z));
    doors[0].until=performance.now()+GATE_OPEN_MS;
    for(let i=0;i<16;i++)stepDoors(doors,open,{x,y,z},.06);
    assert.equal(open[0],1);
    assert.ok(!world.blocked(...l.m,z));
    near(follow([[.64,23.041],[2.681,23.041]],z,.047).at(-1),z,.019);
    doors[0].until=performance.now()-1;
    stepDoors(doors,open,{x:l.m[0],y:l.m[1],z},.084);
    assert.equal(open[0],1);
    for(let i=0;i<26;i++)stepDoors(doors,open,null,.06);
    assert.equal(open[0],0);
  }finally{world.setDyn(null);}
});
