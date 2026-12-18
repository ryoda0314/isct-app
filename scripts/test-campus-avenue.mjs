import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import clip from "polygon-clipping";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { dem } from "../campus-sns/campusDem.js";
import { burnsGround, parseFeatures, stairsPath, toLngLat, toXY } from "../campus-sns/campus3dFeatures.js";
import { avenueBed, avenueLanding, avenueXY, railStations, southWalk, upperWalkHeight } from "../campus-sns/campus3dSouthWalk.js";
import { avenueGrate } from "../campus-sns/campus3dSouthWalkMetal.js";
import { bedFans } from "../campus-sns/campus3dSouthWalkTrees.js";
import { buildMesh, seeded, trunkRadius, worldOf } from "../campus-sns/campus3dMesh.js";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { treeSeason } from "../campus-sns/campus3dEnv.js";
import { buildVeg } from "../campus-sns/campus3dVeg.js";
import { storeXY } from "../campus-sns/campus3dSouthStorePlan.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";
import { rememberFooting, sameFooting } from "../campus-sns/campus3dWalkReturn.js";
import { traverse } from "./ookayama/traverse.mjs";
import { sampleSite } from "./ookayama/ground-test.mjs";

const raw = JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
const keep = /^(?:s4av-shop-walk|s4av-ginkgo-(?:11|17|18|19|27|28|29)|ginkgo-drain-4|s2-(?:ramp|steps-n|walk|fence|walk-paint))$/;
const source = parseFeatures(raw).filter(f=>keep.test(f.id));
const features = southWalk(source);
const pos = (a,o)=>toLngLat(avenueXY(a,o));
const groundAt = p=>dem.groundAt(p);
const near = (a,b,d=.002)=>assert.ok(Math.abs(a-b)<d,`${a} vs ${b}`);

test("preserve the editable survey, only dress the original sites once",()=>{
  assert.equal(source.find(f=>f.id==="s2-fence").coords.length,3);
  assert.equal(features.filter(f=>f.avenueGrate).length,4);
  assert.equal(features.filter(f=>f.oppositeGinkgo).length,3);
  const movedTree=source.map(f=>f.id==="s4av-ginkgo-28" ? {...f,coords:[pos(-28.1,9.72)]} : f);
  assert.equal(southWalk(movedTree).find(f=>f.id==="s4av-ginkgo-28").oppositeGinkgo,undefined);
  assert.equal(southWalk(features),features);
  const rest=source.filter(f=>f.id!=="s2-walk");
  assert.equal(southWalk(rest),rest);
  const moved=source.map(f=>f.id==="s2-fence" ? {...f, height:1.73} : f);
  assert.equal(southWalk(moved).find(f=>f.id==="s2-fence"),moved.find(f=>f.id==="s2-fence"));
});

test("grates have diagonally slotted metal, a rounded soil opening and seasonal litter on the same grade",()=>{
  const d=7.7*Math.PI/180, sin=Math.sin(d), cos=Math.cos(d);
  for(const tree of features.filter(f=>f.avenueGrate)){
    const [a,o]=tree.avenueGrate;
    const g=upperWalkHeight(avenueXY(a,o))-.005*o;
    const {hx,hy,left,right,hl,mid,inside}=avenueBed(tree.avenueGrate,g);
    near(left+mid,.86);near(right+mid,3.16);
    if(tree.id==="s4av-ginkgo-11")near(hl,1.225);
    const [x0,y0]=avenueXY(a,mid);
    const local=([u,v],z)=>{
      const x=(u-x0)*cos-(v-y0)*sin, y=(u-x0)*sin+(v-y0)*cos;
      const h=z-upperWalkHeight([u,v])+.005*(x+mid);
      assert.ok(x>=left-1e-6 && x<=right+1e-6 && Math.abs(y)<=hl+1e-6);
      return [x,y,h];
    };
    const metal=[];
    const vert=(p,z)=>{
      const [x,y,h]=local(p,z);
      if(Math.abs(h-.024)<.0001)metal.push([x,y]);
    };
    avenueGrate({vert,quad:p=>{for(const i of [0,1,2,0,2,3])vert(...p[i]);}},tree,g,[.29,.25,.21,1]);
    let area=0,plus=0,minus=0;
    for(let i=0;i<metal.length;i+=3){
      const [x,y]=metal[i],[u,v]=metal[i+1],[s,t]=metal[i+2];
      const cross=(u-x)*(t-y)-(v-y)*(s-x);
      assert.ok(cross>=-1e-8);
      area+=cross/2;
      assert.ok(!inside((x+u+s)/3,(y+v+t)/3,.003));
      for(const [dx,dy] of [[x-u,y-v],[x-s,y-t],[u-s,v-t]]){
        if(Math.abs(dy)>.06 && Math.abs(Math.abs(dy)-Math.abs(dx))<.0001){
          if(dx*dy<0)minus++;else plus++;
        }
      }
    }
    const ratio=area/(2*(right-left)*hl-4*hx*hy);
    assert.ok(ratio>.84 && ratio<.92 && plus>30 && minus>30,JSON.stringify({ratio,plus,minus}));
    let soil=0,plate=0;
    bedFans({add:(kind,[u,v,z])=>{
      const [x,y,h]=local([u,v],z);
      assert.equal(kind,"fallenFan");
      if(inside(x,y)){
        assert.ok(Math.hypot(x+mid-o,y)>trunkRadius(tree));
        near(h,.022);soil++;
      }else{near(h,.030);plate++;}
    }},tree.avenueGrate,g,trunkRadius(tree),seeded(303));
    assert.ok(soil>130 && soil<305);
    assert.equal(plate,24);
  }
});

function walk(t) {
  // Stand-in for the small DEM fall along the lane, independent of the measured plate.
  const base = dem.baseAt;
  dem.baseAt = p => {
    const [x,y]=toXY(p);
    return 31.76+.0095*((y+184.37)*.991+(x-80.01)*.134);
  };
  dem.setBurns(features.filter(burnsGround));
  t.after(()=>{dem.setBurns([]);dem.baseAt=base;});
  const stairs=dem.slopes.find(sl=>sl.f.id==="s2-steps-n");
  const world=walkWorld({features,groundAt,data:{buildings:[]},decks:[stairsPath(stairs)]});
  return {world,stairs};
}

test("reopening the unchanged map keeps the path under a roof, only while the footing is safe",t=>{
  const {world}=walk(t);
  const [x,y]=avenueXY(-3.3,-1.18);
  const z=world.floorBelow(x,y,31).z;
  const map={getPitch:()=>55,getBearing:()=>-176,getZoom:()=>18.8};
  const walker={x,y,z,onGround:true}, last=rememberFooting(walker,map);
  assert.deepEqual(sameFooting(last,world,{...map,getBearing:()=>184},x+.008,y),[x,y,z]);
  assert.equal(sameFooting(last,world,map,x+.35,y),null);
  for(const change of [{getPitch:()=>51},{getBearing:()=>-168},{getZoom:()=>19}])
    assert.equal(sameFooting(last,world,{...map,...change},x,y),null);
  for(const change of [{blocked:()=>true},{floorBelow:()=>null},{floorBelow:()=>({z:z-1})}])
    assert.equal(sameFooting(last,{...world,...change},map,x,y),null);
  for(const change of [{onGround:false},{fly:true},{seat:{}},{veh:{ride:true}},{underTerrain:true}])
    assert.equal(rememberFooting({...walker,...change},map),null);
});

test("lower ginkgo crowns use the surveyed metres and lose their leaves in winter",()=>{
  const trees=features.filter(f=>f.avenueGrate);
  const {shadows,shoots}=buildVeg(trees,()=>31.7);
  assert.equal(shadows.length,4);
  const tips={
    "s4av-ginkgo-11":[.08,-1.73,4.69],"s4av-ginkgo-19":[2.99,-.30,6.90],
    "s4av-ginkgo-18":[-1.62,-.64,5.57],"s4av-ginkgo-17":[1.53,-1.80,5.99],
  };
  for(const tree of trees){
    const [a,o]=tree.avenueGrate,[u,v,h]=tips[tree.id],p=avenueXY(a+u,o+v);
    assert.ok(shadows.some(s=>s.workshopRow && s.crowns.some(([x,y,z])=>
      Math.hypot(p[0]-x,p[1]-y,z-31.7-h)<.025)),tree.id);
  }
  const buds=shadows.flatMap(s=>s.crowns).filter(c=>c[2]<34 && c[3]<.25);
  for(const [da,dx,h] of [[-.477,.13,.28],[-.381,-.322,.81],[-.487,-.081,1.112],[-.409,-.281,2.135]]){
    const [x,y]=avenueXY(-27.15+da,2.57+dx);
    assert.ok(buds.some(c=>Math.hypot(c[0]-x,c[1]-y,c[2]-31.7-h)<.025));
  }
  const across=buildVeg(features.filter(f=>f.oppositeGinkgo),()=>31.7);
  assert.equal(across.shadows.length,3);
  const [x,y]=avenueXY(-28.72-.71,8.91-1.57);
  assert.ok(across.shadows.some(s=>s.crowns.some(c=>Math.hypot(c[0]-x,c[1]-y,c[2]-37.76)<.025)));
  const crown=shoots.groups.find(g=>g.effect==="crown");
  assert.equal(treeSeason(crown,15).leaf,0);
  assert.equal(treeSeason(crown,171).litter,0);
  const november=treeSeason(crown,320);
  assert.ok(november.leaf>.85 && november.litter>.2 && november.litter<.5);
  assert.equal(treeSeason({...crown,workshopRow:false},320).litter,0);
});

test("the upper path, the lower workshop and the ramp stay separate",t=>{
  const {world}=walk(t);
  for(const a of [-29,-23,-19,-10,-3,0,1]) {
    near(groundAt(pos(a,.42)),upperWalkHeight(avenueXY(a,.42))-.0021);
    if(a<-.1) near(groundAt(pos(a,-.8)),30.55+Math.max(0,-a-23.32)*.988/9.66);
  }
  assert.equal(railStations.length,20);
  near(railStations[1]-railStations[0],.78);
  // Upper landing at a=2.38. The short post by its edge is visible
  // just beyond the last tread when passing the shop at night.
  assert.ok(railStations.at(-1)>2.38 && railStations.at(-1)<2.60);
  for(const a of railStations) {
    const p=avenueXY(a,-.1);
    assert.ok(world.blocked(...p,upperWalkHeight(p)),String(a));
  }
  // A person can walk either direction with the fence on one side.
  for(const o of [.65,-.60,-1.72]) for(const direction of [1,-1]){
    const start=direction>0?-34:3;
    let [x,y]=avenueXY(start,o);
    let floor=world.floorBelow(x,y,32);
    for(let i=1;i<=370;i++){
      const [u,v]=avenueXY(start+direction*i*.1,o);
      const step=world.move(x,y,floor.z,u-x,v-y,{deck:floor.deck});
      assert.ok(!step.hit,`lane ${o}, at ${start+direction*i*.1}`);
      assert.ok(Math.abs(step.floor.z-floor.z)<.19);
      ({x,y,floor}=step);
    }
  }
});

test("the two lifting slots follow the slope below the railing and an edited drain is retained",t=>{
  const {world}=walk(t);
  const target=features.find(f=>f.id==="avenue-ramp-cover");
  assert.equal(target.roadInset,"workshopCover");
  assert.equal(features.some(f=>f.id==="ginkgo-drain-4"),false);
  const changed=source.map(f=>f.id==="ginkgo-drain-4"?{...f,coords:[pos(-29,.3),...f.coords.slice(1)]}:f);
  const edited=southWalk(changed);
  assert.equal(edited.find(f=>f.id==="ginkgo-drain-4"),changed.find(f=>f.id==="ginkgo-drain-4"));
  assert.ok(!edited.some(f=>f.id==="avenue-ramp-cover"));
  const mesh=buildMesh(features.filter(f=>f===target||f.id==="avenue-workshop-incline"),
    {clip,groundAt,slopes:dem.slopes,pal:PALETTES.light});
  for(const [da,side,lift] of [[-.047,.186,.012],[.047,-.186,.012],[.283,0,.004],[0,.314,0],[.25,.26,0]]){
    const a=-24.055+da,o=-2.052+side,p=avenueXY(a,o);
    const z=30.55+.988*(-23.32-a)/9.66;
    const hit=raycastMesh(mesh,{o:[...worldOf(p),z+1],d:[0,0,-1]});
    near(1-hit.t,lift);
    near(world.floorBelow(...p,z+.1).z,z);
    assert.equal(world.blocked(...p,z),false);
  }
  for(const a of [-23.33,-23.32,-23.31,-22,-20.47]){
    near(groundAt(pos(a,-1.54)),30.55+.988*Math.max(0,-23.32-a)/9.66);
  }
});

test("each workshop tread and both feet agree, the centre rail blocks passage",t=>{
  const {world,stairs}=walk(t);
  assert.equal(stairs.treads.length,8);
  const path=stairsPath(stairs);
  const landing = Math.max(...stairs.prof.e);
  near(path.treadAt(stairs.cum[1]),landing);
  for(const tread of stairs.treads) {
    const d = (tread.s0+tread.s1)/2;
    const [x,y]=stairs.xy[0], [u,v]=stairs.xy[1];
    const p=[x+(u-x)*d/stairs.cum[1],y+(v-y)*d/stairs.cum[1]];
    assert.equal(world.blocked(...p,tread.top),true);
    for (const o of [-.61,-1.74]) {
      const q=avenueXY(d-.08,o);
      near(world.floorBelow(...q,landing+.01).z,tread.top);
      assert.equal(world.blocked(...q,tread.top),false);
    }
  }
});

test("turn around the end post onto either half of the stair without crossing the barrier",t=>{
  const {world}=walk(t);
  for (const o of [-.63,-1.74]){
    const route=[[-3.03,.67],[2.64,.61],[3.12,.27],[3.12,o],[1.1,o],[-.73,o]]
      .map(([a,y])=>avenueXY(a,y));
    for(const [path,h] of [[route,31.75],[route.toReversed(),30.55]]){
      const walk=traverse(world,path,h,.04);
      assert.ok(walk.ok,JSON.stringify(walk));
      assert.ok(walk.maxStep<.17);
      assert.deepEqual(walk.risers,["s2-steps-n"]);
    }
  }
  const through=[[2.47,.57],[2.47,-.65]].map(([a,o])=>avenueXY(a,o));
  const shortcut=traverse(world,through,31.78,.03);
  assert.equal(shortcut.ok,false);
  assert.equal(shortcut.cause,"obstacle");
});

test("display terrain is recessed only beneath the retaining wall and the cap has no holes",t=>{
  walk(t);
  const cut=dem.paving.find(q=>q.f.id==="avenue-retaining-subgrade");
  const plate=features.filter(f=>f.avenueRail||f.avenueGrate||f.avenueSteps||f.grade);
  const mesh=buildMesh(plate,{groundAt,slopes:dem.slopes,clip,pal:PALETTES.light});
  // Start below the overhanging ginkgo branches.
  const ray=p=>raycastMesh(mesh,{o:[...worldOf(p),upperWalkHeight(p)+1.30],d:[0,0,-1]});
  for(const a of [-26,-20,-15,-4,.6]){
    const upper=avenueXY(a,.28);
    const z=groundAt(pos(a,.28));
    assert.ok(cut.burn(...upper,z) < z-.36);
    near(groundAt(pos(a,.28)),z);
    near(cut.burn(...avenueXY(a,3),z),z);
  }
  for(const a of railStations){
    const p=avenueXY(a,-.10),hit=ray(p);
    assert.ok(hit, "round post cap at "+a);
    near(hit.t,.12,.012);
  }
});

test("the round cover is flush with the workshop landing and respects edited road details",async()=>{
  const site=await sampleSite({detail:true,fixtures:false});
  const world=site.world(),id="avenue-landing-cover";
  const covers=site.features.filter(f=>f.id===id);
  assert.equal(covers.length,1);
  const [lid]=covers;
  assert.equal(lid.roadInset,"ironCover");
  const feature=id=>site.features.find(f=>f.id===id);
  assert.equal(feature("avenue-ramp-cover").roadInset,"workshopCover");
  // On the survey fallback the facade sits at o=-2.99 m. The detailed
  // windows are recessed 51 cm, down to the actual slope at their foot.
  const strip=feature("avenue-workshop-incline");
  assert.equal(feature("s2-1f-east").s2Workshop,"front");
  near(Math.hypot(...toXY(strip.coords[0]).map((x,i)=>x-avenueXY(-32.98,-3.504)[i])),0,.015);
  const survey=features.find(f=>f.id===strip.id);
  near(Math.hypot(...toXY(survey.coords[0]).map((x,i)=>x-avenueXY(-32.98,-2.99)[i])),0,.015);
  const paving=buildMesh([strip],{clip,groundAt:site.groundAt,slopes:[],pal:PALETTES.light});
  for(const a of [-32.4,-31,-27.7,-23.32,-22.16]){
    const z=30.55+.988*Math.max(0,-a-23.32)/9.66;
    const down=o=>raycastMesh(paving,{o:[...worldOf(avenueXY(a,o)),z+1],d:[0,0,-1]});
    near(down(-3.43).t,1,.014);
    assert.equal(down(-3.56),null);
    near(site.groundAt(toLngLat(avenueXY(a,-3.26))),z,.016);
  }
  const turn=feature("avenue-workshop-turn"),chamfer=feature("avenue-turn-chamfer");
  const head=feature("avenue-stair-head"),lip=feature("avenue-brick-lip");
  // Walk off the ramp in parallel lanes, and around the end of the
  // fence in both directions. The original terrace left a 0.98 m drop.
  const roundTrip=points=>{
    for(const path of [points,points.slice().reverse()]){
      const result=traverse(world,path,31.54,.04);
      assert.ok(result.ok && result.maxStep<.012,JSON.stringify(result));
    }
  };
  for(const o of [-2.69,-2.47,-2.2,-1.85,-1.45,-.94,.29])
    roundTrip(Array.from({length:135},(_,i)=>avenueXY(-35.68+i*.04,o)));
  for(const a of [-35.25,-34.27,-33.75,-33.31])
    roundTrip(Array.from({length:90},(_,i)=>avenueXY(a,-2.46+i*.04)));
  assert.deepEqual(chamfer.coords[0],turn.coords[10]);
  assert.deepEqual(chamfer.coords[1],lip.coords[0]);
  assert.deepEqual(chamfer.coords[2],lip.coords.at(-1));
  near(chamfer.grade[0],turn.grade[10]);
  near(chamfer.grade[2],lip.grade.at(-1));
  const shoulder=feature("avenue-turn-shoulder");
  for(let i=0;i<6;i++){
    assert.deepEqual(shoulder.coords[i],turn.coords.at(-1-i));
    near(shoulder.grade[i],turn.grade.at(-1-i));
  }
  assert.deepEqual(shoulder.coords[6],chamfer.coords[3]);
  near(shoulder.grade[6],chamfer.grade[3]);
  for(const [a,o] of [[-35.41,-.08],[-35.41,.08],[-34.2,.54],[-33.78,.63]]){
    const [x,y]=avenueXY(a,o);
    const survey=site.dem.surveyGround;
    near(survey.at(x,y,0)-survey.burn(x,y,0),.035,.001);
  }
  for(const o of [-3.15,-.31]){
    const path=Array.from({length:135},(_,i)=>avenueXY(-35.68+i*.04,o));
    assert.equal(traverse(world,path,31.54,.04).cause,"obstacle");
  }
  // IMG_1138 26.217–27.568. A second round cover has a square surround
  // between the fence and the low bicycle hoop. It is not a step.
  const bay=feature("avenue-cycle-apron"),drain=feature("avenue-cycle-cover");
  const blocks=feature("avenue-cycle-setts");
  assert.equal(drain.roadInset,"cycleCover");
  assert.equal(bay.paving,"apronConcrete");
  for(let i=0;i<4;i++){
    assert.deepEqual(bay.coords.at(-1-i),turn.coords[i+3]);
    near(bay.grade.at(-1-i),turn.grade[i+3]);
    assert.deepEqual(blocks.coords.at(-1-i),turn.coords[i]);
    near(blocks.grade.at(-1-i),turn.grade[i]);
  }
  assert.deepEqual(blocks.coords[3],bay.coords[0]);
  near(blocks.grade[3],bay.grade[0]);
  // The inferred terrace rim used to raise a foot by 67 mm outside
  // the wall. Do not alter the ground inside the actual workshop.
  roundTrip(Array.from({length:90},(_,i)=>avenueXY(-33.76,-5.85+i*.04)));
  for(const o of [-5.55,-4.0,-3.75]){
    const p=avenueXY(-33.76,o);
    near(world.floorBelow(...p,31.67).z,site.at(...p));
  }
  const grate=buildMesh([turn,drain],{clip,groundAt:site.groundAt,slopes:[],pal:PALETTES.light});
  for(const [da,dO,lift] of [[0,0,.011],[.16,.06,.009],[.374,.374,.005],[.445,.20,0]]){
    const p=avenueXY(-34.61+da,-2.63+dO),z=site.at(...p);
    const hit=raycastMesh(grate,{o:[...worldOf(p),z+1],d:[0,0,-1]});
    near(1-hit.t,lift,.006);
    near(world.floorBelow(...p,z+.12).z,z);
    assert.equal(world.blocked(...p,z),false);
  }
  const hoop=feature("ave-south2-rack-0-tube");
  const width=Math.hypot(...toXY(hoop.coords[0]).map((v,i)=>v-toXY(hoop.coords[1])[i]));
  near(width,1.38);
  const original=id=>raw.features.find(f=>f.id===id);
  const moved={...original(hoop.id),coords:hoop.coords.map(c=>c.slice())};
  moved.coords[0]=toLngLat(avenueXY(-35.63,-4.19));
  const ownDrain={...drain,id:"own-cycle-drain",roadInset:"grate"};
  const cycle=original("ave-cycle-south2-1");
  const testBay=tile=>avenueLanding([feature("s2-1f-east"),survey,feature("workshop-lane-junction"),
    feature("s2-walk-paint"),feature("s4av-shop-walk"),tile,moved,cycle,original("ave-cycle-south2-2"),ownDrain]);
  const setts=feature("film-s2-bike-setts");
  // The planted island at South 5 changes the far end independently.
  const island={...setts,coords:[pos(-41,-20.53),pos(-41.19,-3.96),...setts.coords.slice(2)]};
  const custom=testBay(island);
  assert.ok(custom.includes(island));
  assert.ok(custom.some(f=>f.id===bay.id));
  assert.ok(testBay(original(setts.id)).some(f=>f.id===bay.id));
  const newEdge={...setts,coords:[...setts.coords.slice(0,2),pos(-35.12,-2.9),setts.coords[3]]};
  assert.ok(!testBay(newEdge).some(f=>f.id===bay.id));
  assert.equal(custom.find(f=>f.id===hoop.id),moved);
  assert.equal(custom.find(f=>f.id===cycle.id),cycle);
  assert.ok(custom.includes(ownDrain) && !custom.some(f=>f.id===drain.id));
  for(const [a,o,blocked] of [[-35.45,-4.41,true],[-35,-5.02,true],[-35.45,-3.81,false]]){
    const p=avenueXY(a,o);
    assert.equal(world.blocked(...p,site.at(...p)),blocked);
  }
  const join=feature("avenue-landing-walk"),floor=feature("s2-north-entry-paving");
  // Adjacent panels share whole edges, with no triangle overlapping
  // the finish at the top step.
  for(const [i,other,k] of [[0,floor,11],[1,lip,5],[2,lip,6],[5,floor,0],[0,head,4],[1,head,3]]){
    assert.deepEqual(join.coords[i],other.coords[k]);
    near(join.grade[i],other.grade[k],1e-5);
  }
  // The workshop facade widens the flight to 3.302 m. Its rail is
  // at s=102.294 (o=-1.698), not at the centre of the survey fallback.
  for(const side of [-.87,-2.39]){
    const path=Array.from({length:132},(_,i)=>avenueXY(2.43+i*.04,side));
    const result=traverse(world,path,31.782,.04);
    assert.ok(result.ok && result.maxStep<.057,JSON.stringify(result));
  }
  assert.equal(avenueLanding(site.features),site.features);
  assert.equal(avenueLanding(features),features); // no north entry paving
  const changed=site.features.map(f=>f===lid?{...f,id:"own-drain",roadInset:"grate"}:f);
  assert.equal(avenueLanding(changed),changed);
  const ginkgo=site.features.filter(f=>f.landingLitter);
  assert.equal(ginkgo.length,1);
  const {shoots}=buildVeg(ginkgo,site.groundAt);
  const fans=shoots.groups.find(g=>g.landingFans);
  assert.equal(fans.kind,"fallenFan");
  assert.equal(fans.count,19);
  const fanPos=new Float32Array(shoots.buf,fans.start*48,12);
  const first=storeXY(102.36,-166.96),xy=worldOf(first);
  near(fanPos[0],xy[0]);near(fanPos[1],xy[1]);near(fanPos[2],site.at(...first)+.009);
  const local=site.features.filter(f=>f===lid || f.id==="s2-north-entry-paving" || f.id==="s4av-shop-walk");
  const mesh=buildMesh(local,{clip,groundAt:site.groundAt,slopes:site.dem.slopes,pal:PALETTES.light});
  // Centre slot, casting, rim, then outside the circle (including a
  // corner inside the bounding square). Walkers should see no step.
  for(const [a,o,lift] of [[0,0,.018],[0,.32,.012],[.35,0,.004],[.39,0,0],[.32,.32,0]]){
    const p=avenueXY(5.236+a,-2.675+o),z=site.at(...p);
    const hit=raycastMesh(mesh,{o:[...worldOf(p),z+1],d:[0,0,-1]});
    near(1-hit.t,lift);
    near(world.floorBelow(...p,z+.2).z,z);
    assert.equal(world.blocked(...p,z),false);
  }
});
