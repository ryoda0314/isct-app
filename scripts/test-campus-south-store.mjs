import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import clip from "polygon-clipping";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { detailView, parseFeatures, preparePaving, prepareSurveyGround, toXY } from "../campus-sns/campus3dFeatures.js";
import { buildMesh, worldOf } from "../campus-sns/campus3dMesh.js";
import { buildVeg, plantFocal } from "../campus-sns/campus3dVeg.js";
import { PLANT_PART } from "../campus-sns/campus3dPlantModels.js";
import { collectSeats, seatPick, sitPose, SEAT_EYE } from "../campus-sns/campus3dSeats.js";
import { arcadeDoors, arcadeLights, arcadeSashes, eastFace, passageGlass, shopLeaves, southStore, storeST, storeXY } from "../campus-sns/campus3dSouthStorePlan.js";
import { campusFixtures } from "../campus-sns/campus3dLamps.js";
import { shopIndices } from "../campus-sns/campus3dSouthStoreReflection.js";
import { surfaceRuns } from "../campus-sns/campus3dSurfaceRuns.js";
import { linkedTour, tourView, walkingLanding } from "../campus-sns/campus3dScenery.js";
import { arrivalView } from "../campus-sns/campus3dArrival.js";
import { computeRoute, navGraph, NAV_SPOTS } from "../campus-sns/hooks/useNavigation.js";
import { destinationScore, normalizeDestination } from "../campus-sns/navDestinations.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";

const data=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
const raw=data.features.filter(f=>f.id.startsWith("s4-"));
const survey=parseFeatures(raw);
const detail=list=>detailView(list,{detail:true,level:"all"});
const features=detail(survey);
const floor=features.find(f=>f.id==="s4-7e-1f");
const shop=features.filter(f=>f===floor||f.storeYard==="chair");
const groundAt=()=>31.9375;
const seats=collectSeats(shop,groundAt);
const world=walkWorld({data:{buildings:[]},features,groundAt});
const mesh=buildMesh(features,{groundAt,pal:PALETTES.light,clip});
const mm=v=>+v.toFixed(3);

// Only points that can actually be reached from the public approach.
// Each edge is walked by walkWorld.move, checking the true floor and
// rejecting any edge which slid along an obstacle.
function reachable(){
  const N=245,H=202,step=.09;
  const sub=(i,j)=>storeXY(81+step*i,-165+step*j);
  const i=133,j=184,[x,y]=sub(i,j);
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
test("every shop seat can be aimed at from a walkable spot, sat in and left",()=>{
  assert.equal(collectSeats([floor],groundAt).length,68);
  assert.equal(seats.length,70);
  const spots=reachable(),missed=[];
  for(const [i,s] of seats.entries()){
    const way=findApproach(s,spots);
    if(!way)missed.push([i,s.kind,...storeST(s.c).map(mm)]);
  }
  assert.deepEqual(missed,[]);
});

test("keep an edited group intact and do not mutate the editor features",()=>{
  const input=structuredClone(survey);
  const id="s4-7e-1f",rawFloor=input.find(f=>f.id===id);
  rawFloor.items[190].coords[0][0]+=.000003;
  const exterior=input.find(f=>f.id==="s4-7e-chair-2");
  exterior.height=.903;
  const before=JSON.stringify(input),changed=southStore(input);
  const after=changed.find(f=>f.id===id);
  assert.equal(JSON.stringify(input),before);
  assert.equal(changed.find(f=>f.id===exterior.id),exterior);
  assert.equal(after.items.filter(it=>it.storeCafe==="hoop").length,0);
  assert.ok(after.items.includes(rawFloor.items[190]));
  assert.equal(after.items.filter(it=>it.storeCafe==="high").length,17);
  const marker={id:"other-floor"};
  const area=[marker];
  assert.equal(southStore(area),area);
});

test("the paved approach has no deep terrain lip at the bicycle row",()=>{
  const plates=features.filter(f=>f.grade).map(preparePaving).filter(Boolean);
  const profile=prepareSurveyGround(plates);
  assert.equal(features.filter(f=>f.id==="s4-7e-forecourt-earth").length,1);
  assert.equal(features.filter(f=>f.id==="s4-7e-subgrade").length,1);
  for(const x of [98.6,99.7,101,102.25,103.11]){
    let prev;
    for(let i=0;i<=42;i++){
      const p=storeXY(x,-138.8+.065*i);
      const at=profile.at(...p,32.0625),burn=profile.burn(...p,32.0625);
      assert.ok(Math.abs(at-burn)<.036,JSON.stringify({x,i,at,burn}));
      if(prev!=null)assert.ok(Math.abs(at-prev)<.012);
      prev=at;
    }
  }
});

test("north and east approaches clear both bicycle groups and the folding signs in both directions",()=>{
  const list=parseFeatures(data.features.filter(f=>f.id.startsWith("s4-")||/^ave-(cycle-(canopy|seven)-|seven-)/.test(f.id)));
  const full=detail(list);
  const bikes=full.filter(f=>/^ave-cycle-(canopy|seven)-/.test(f.id));
  assert.equal(bikes.length,28);
  assert.ok(bikes.every(f=>storeST(toXY(f.groundRef))[1]>-149.2));
  assert.equal(full.filter(f=>f.storeSign==="barrier").length,1);
  const w=walkWorld({data:{buildings:[]},features:full,groundAt});
  const points=[
    [[101.075,-134.34],[101.075,-146.77],[98,-147.73]],
    [[103.775,-146.071],[103.55,-146.534],[90.1035,-147.885]],
    [[104.519,-151.569],[103.55,-146.534],[90.1035,-147.885]],
    [[102.937,-146.78],[100.941,-146.78],[97.4,-147.813]]
  ];
  const graph=navGraph();
  for(const ids of [
    ["s4_arcade_w","s4_foyer","ent_47"],["wp_mmaozc29","wp_mn5w23ir","wp_mmaozot8"],
    ["s4_arcade_e","s4_row","park_15"],["wp_mmaozecc","s4_corner","s4_row_n","park_15"],
    ["wp_mmaozc29","s4_corner","s4_row_n","wp_mn5w1vrl"],["s4_row","s4_turn_e","s4_turn_w","s4_foyer"]
  ])points.push(ids.map(id=>{
    const p=graph.nodes[id];return storeST(toXY([p.lng,p.lat]));
  }));
  for(const pts of points)for(const path of [pts,pts.toReversed()]){
    let [x,y]=storeXY(...path[0]),z=w.floorBelow(x,y,32.3).z;
    for(const target of path.slice(1)){
      const [a,b]=storeXY(...target),n=Math.ceil(Math.hypot(x-a,y-b)/.067);
      const dx=(a-x)/n,dy=(b-y)/n;
      for(let i=0;i<n;i++){
        const p=w.move(x,y,z,dx,dy);
        assert.ok(Math.hypot(p.x-x-dx,p.y-y-dy)<.002,"unexpected slide "+storeST([x,y]));
        x=p.x;y=p.y;z=p.floor.z;
      }
      assert.ok(Math.hypot(x-a,y-b)<.005);
    }
  }
  for(const [origin,destination] of [["eki","s4"],["s2","s4"],["eki","park_15"],["seven","park_15"]]){
    const r=computeRoute(graph,{origin,destination,avoidStairs:true});
    const a=arrivalView(w,r.coords,NAV_SPOTS.find(f=>f.id===destination));
    assert.ok(a,"usable approach "+origin+" -> "+destination);
    const [x,y]=storeST([a.x,a.y]);
    assert.ok(Math.abs(x-(destination==="s4"?82.57:101.07))<.015);
    if(destination==="s4")assert.ok(Math.abs(y+147.887)<.018);
    assert.ok(Math.abs(Math.sin((a.yaw-7.7)*Math.PI/180))<.004);
  }
  for(const [x,t] of [[101.46,-147.7],[99.755,-137.82],[99.65,-140.431],[102.57,-137.33]])
    assert.ok(w.blocked(...storeXY(x,t),32));
  const moved=list.find(f=>f.id==="ave-cycle-canopy-2");
  moved.coords[0][1]+=.000002;
  const edited=southStore(list);
  assert.equal(edited.find(f=>f.id===moved.id),moved);
  assert.ok(edited.find(f=>f.id==="s4-7e-floor-plaza").storeContact<5);
});

test("both directions give the same fixed lights, door openings and sign positions",()=>{
  assert.equal(shopLeaves,12);
  assert.equal(eastFace,98.35);
  assert.equal(features.filter(f=>f.storePier!=null).length,3);
  assert.equal(features.find(f=>f.storeUpper).windows.length,24);
  const front=features.find(f=>f.storeArcade==="front");
  assert.equal(front.panels.length,3);
  assert.deepEqual(arcadeSashes,[90.66,91.699,93.398,95.211,97.036]);
  assert.deepEqual(arcadeDoors,[[85.219,87.113],[89.547,90.66]]);
  for(const [i,window] of front.panels.entries()){
    const [l,r]=window.coords.map(p=>storeST(toXY(p)));
    assert.deepEqual([mm(l[0]),mm(r[0])],arcadeLights[i]);
    assert.ok(world.blocked(...storeXY((l[0]+r[0])*.5,passageGlass),31.96));
    assert.ok(window.zs[2]>(i===2?2.63:2.41));
  }
  for(const [l,r] of arcadeDoors)assert.ok(!world.blocked(...storeXY((l+r)*.5,passageGlass),31.96));
  for(const [kind,n] of [["noBikes",4],["berries",1],["order",1],["now",1]]){
    const signs=features.filter(f=>f.storeSign===kind);
    assert.equal(signs.length,n,kind);
    for(const sign of signs){
      const [s,t]=sign.storePose;
      assert.ok(world.blocked(...storeXY(s,t),31.96),sign.id);
    }
  }
});

test("a roll around the lens keeps the same plant detail for the portrait shots",()=>{
  const unit=Math.hypot(...worldOf([1,0]));
  const width=1440;
  for(const exaggeration of [1,1.45])for(const roll of [0,.51,1.466,-1.553,Math.PI/2]){
    const ratio=2*1210/width,xy=ratio*Math.cos(roll)/unit;
    const M=new Float32Array(16);
    M[0]=xy*Math.cos(.574);
    M[4]=xy*Math.sin(.574);
    M[8]=ratio*Math.sin(roll)*exaggeration;
    assert.ok(Math.abs(plantFocal(M,width,exaggeration)-1210)<.003);
  }
});

test("the shoots at the alley bend retain their geometry when vegetation is built separately",()=>{
  const nearby=parseFeatures(data.features.filter(o=>o.id.startsWith("s4-")||
    o.id==="se4-main"||o.id==="s3-main"));
  const beds=detail(nearby).filter(f=>f.courtShrubs);
  const main=beds.find(f=>f.id==="s4-court-entry");
  assert.ok(main);
  const map=()=>32;
  const all=buildVeg(beds,map);
  const part=buildVeg([main],map).solid;
  const rest=buildVeg(beds,map,{include:f=>f!==main}).solid;
  assert.equal(all.solid.count,part.count+rest.count);
  const dataView=new DataView(part.buf);
  let tip=-Infinity,leaves=0;
  const lateral=new Set(),midrib=new Set();
  for(let i=0;i<part.count;i++){
    const j=i*28;
    if(dataView.getUint8(j+20)!==PLANT_PART.veined)continue;
    for(const offset of [0,4,8])assert.ok(Number.isFinite(dataView.getFloat32(j+offset,true)));
    const z=dataView.getFloat32(j+8,true)-32;
    tip=Math.max(tip,z);
    lateral.add(dataView.getUint8(j+22));
    midrib.add(dataView.getUint8(j+19));
    leaves++;
  }
  assert.ok(tip>1.55&&tip<1.66);
  assert.ok(leaves>3000&&leaves<16000);
  assert.ok(lateral.has(0)&&lateral.has(255)&&lateral.has(128));
  assert.ok(midrib.has(0)&&midrib.has(255)&&midrib.size>=7);
});

test("the open courtyard remains traversable past the measured lamp and flower beds",()=>{
  const list=parseFeatures(data.features.filter(f=>f.id.startsWith("s4-")||f.id==="s3-main"||f.id==="se4-main"));
  const set=detail(list);
  const w=walkWorld({data:{buildings:[]},features:set,groundAt});
  assert.equal(set.find(f=>f.id==="se4-main").windows.filter(v=>v.storeShutter).length,1);
  const lights=campusFixtures(set);
  assert.equal(lights.length,2);
  for(const [s,t,h] of [[64.858,-149.16,3.836],[75.96,-165.885,3.621]]){
    const [x,y]=storeXY(s,t);
    const lamp=lights.find(l=>Math.hypot(l.x-x,l.y-y)<.015);
    assert.ok(lamp&&Math.abs(lamp.h-h)<.01);
    assert.ok(w.blocked(lamp.x,lamp.y,32));
  }
  for(const [a,b] of [[51.6,82.57],[82.57,51.6]]){
    let [x,y]=storeXY(a,-147.69),z=31.975;
    const [dx,dy]=storeXY((b-a)/620,0);
    for(let i=0;i<620;i++){
      const p=w.move(x,y,z,dx,dy);
      assert.ok(Math.hypot(p.x-x-dx,p.y-y-dy)<.002);
      x=p.x;y=p.y;z=p.floor.z;
    }
    assert.ok(Math.abs(storeST([x,y])[0]-b)<.01);
  }
  const edited=list.find(f=>f.id==="se4-main");
  edited.windows.at(-1).bottom+=.42;
  assert.equal(southStore(list).find(f=>f.id===edited.id),edited);
});

test("four courses on the west front, two sheltered bicycle rows and a flush court entrance",()=>{
  const west=features.find(f=>f.id==="s4-up-w");
  const sash=west.windows.filter(f=>f.westSash);
  assert.equal(west.windows.length-sash.length,9);
  assert.deepEqual([...new Set(sash.map(w=>w.bottom))],[4.541,8.547,12.546,16.54]);
  assert.equal(sash.filter(w=>w.recess>1).length,8);
  assert.equal(sash.filter(w=>w.recess<1).length,24);
  const cycles=features.filter(f=>f.id.startsWith("s4-7e-cycle-w-"));
  assert.equal(cycles.length,14);
  assert.equal(cycles.filter(f=>f.streetFixture==="southDarkHood").length,1);
  assert.equal(features.filter(f=>f.id.startsWith("s4-7e-cover-w-")&&f.roadInset==="ironCover").length,9);
  const lids=features.filter(f=>f.id.startsWith("s4-7e-cover-w-")).map(f=>{
    const [[x,y],,[u,v]]=f.coords.map(q=>storeST(toXY(q)));
    return [(x+u)/2,(y+v)/2,(u-x)/2];
  });
  for(const f of cycles) {
    const corners=f.coords.map(ll=>storeST(toXY(ll)));
    const left=Math.min(...corners.map(p=>p[0])),right=Math.max(...corners.map(p=>p[0]));
    assert.ok(left>75.55&&right<77.676, f.id+" clears the walking aisle and rear glazing");
    // The swept area of a tilted mudguard can overhang a cover.
    // Test the rear contact patch, on the centreline at -0.54/1.76.
    const [x,y]=storeST(toXY(f.groundRef));
    const [u,v]=corners[0],[a,b]=corners[1];
    const cx=x-.54*(a-u)/1.76,cy=y-.54*(b-v)/1.76;
    for(const [s,t,r] of lids)assert.ok(Math.hypot(cx-s,cy-t)>r+.04,f.id+" rear tyre clears the lid");
  }
  for(const f of cycles)assert.ok(world.blocked(...toXY(f.groundRef),32.1),f.id);
  // The 25 cm side wall formerly visible in the rendering must stay
  // buried where the two grades meet. Check both sides of the joint.
  const plates=features.filter(f=>f.grade).map(preparePaving).filter(Boolean);
  const profile=prepareSurveyGround(plates);
  for(let t=-149.97;t< -145.73;t+=.13){
    const sample=s=>profile.at(...storeXY(s,t),32);
    assert.ok(Math.abs(sample(76.026)-sample(76.024))<.004);
    assert.ok(Math.abs(sample(76.03)-profile.burn(...storeXY(76.03,t),32))<=.036);
  }
  for(const side of [-1,1]){
    let [x,y]=storeXY(74.491,-155-9.2*side),z=31.97;
    const [u,v]=storeXY(0,.08*side);
    for(let i=0;i<230;i++)({x,y,floor:{z}}=world.move(x,y,z,u,v));
    assert.ok(Math.abs(storeST([x,y])[1]+155-9.2*side)<.013);
  }
});

test("the separate bay north of the passage leaves the curved approach open",()=>{
  const north=features.find(f=>f.id==="s4-1f-n");
  assert.ok(north.courtBay);
  const bikes=features.filter(f=>f.id.startsWith("s4-7e-cycle-nw-"));
  assert.equal(bikes.length,7);
  assert.equal(features.filter(f=>f.id.startsWith("s4-7e-cover-nw-")&&f.roadInset==="ironCover").length,2);
  const meter=features.find(f=>f.id==="s4-west-fitting");
  assert.equal(meter.storeArcade,"fitting");
  for(const f of [...bikes,meter])assert.ok(world.blocked(...toXY(f.groundRef),32.1),f.id);
  for(const dir of [-1,1]){
    let [x,y]=storeXY(74.187,-142-3.921*dir),z=31.98;
    const [u,v]=storeXY(0,.067*dir);
    for(let i=0;i<117;i++)({x,y,floor:{z}}=world.move(x,y,z,u,v));
    const [s,t]=storeST([x,y]);
    assert.ok(Math.abs(t+142-3.918*dir)<.013&&Math.abs(s-74.187)<.013);
  }
});

test("survey counts and handedness remain independent of the viewing direction",()=>{
  const list=key=>floor.items.filter(it=>it.storeCafe===key);
  assert.equal(list("round").length,12);
  assert.equal(list("hoop").length,48);
  assert.equal(list("hoop").filter(it=>it.estimated).length,6);
  assert.equal(list("foldingTable").length,1);
  assert.equal(list("blueChair").length,3);
  assert.equal(list("high").filter(it=>it.storePose[1]<-160).length,10);
  assert.equal(list("high").filter(it=>it.storePose[1]>-153).length,7);
  assert.equal(list("warmer").length,8);
  assert.equal(list("warmer")[5].label,false);
  assert.equal(list("warmer").filter(it=>it.label).length,7);
  assert.equal(list("boiler").length,2);
  assert.equal(list("basin").length,1);
  assert.equal(list("shoePrint").length,9);
  assert.equal(list("shoePrint").filter(it=>it.storePose[2]===Math.PI/2).length,6);
  assert.equal(list("shoePrint").filter(it=>it.storePose[2]===-Math.PI/2).length,2);
  assert.equal(list("shoePrint").filter(it=>it.storePose[2]===Math.PI).length,1);
});

test("the shared tour starts in the passage with the single leaf straight ahead",()=>{
  const {tour}=linkedTour("?campus3d=seven");
  assert.equal(tour.to,"seven");
  assert.equal(tourView(tour,1152,725).bearing,-123.3);
  assert.equal(tourView(tour,412,850).bearing,-134.3);
  assert.ok(tourView(tour,2500,2000).zoom<=24);
  const [x,y,yaw]=tour.walk;
  let pos={x,y,floor:walkingLanding(tour,world,features,groundAt)};
  const a=yaw*Math.PI/180;
  for(let i=0;i<49;i++)pos=world.move(pos.x,pos.y,pos.floor.z,.08*Math.sin(a),.08*Math.cos(a));
  const [s,t]=storeST([pos.x,pos.y]);
  assert.ok(Math.abs(s-90.1035)<.019&&t< -151.76&&t> -151.85);
  for(const s of [86.166,90.1035]){
    const ray={o:[...worldOf(storeXY(s,-150.465)),32.33],d:[0,0,-1]};
    const hit=raycastMesh(mesh,ray,["floors"]);
    const batch=mesh.floors.batches.find(b=>hit&&hit.tri*3>=b.first&&hit.tri*3<b.first+b.count);
    assert.equal(batch?.finish,"paving/clayHerring");
  }
});

test("directions turn toward the door reached from either end of the passage",()=>{
  const graph=navGraph(),place=NAV_SPOTS.find(s=>s.id==="seven");
  for(const name of ["セブン","セブンイレブン","７－１１","7-Eleven","コンビニ","南４号館コンビニ"])
    assert.equal(destinationScore(place,normalizeDestination(name)),100);
  for(const [origin,side,centre] of [["eki","e",90.1035],["park_15","e",90.1035],["s2","e",90.1035],
                                    ["s1","w",86.166],["s8","w",86.166],["s4","w",86.166]]){
    const route=computeRoute(graph,{origin,destination:"seven",avoidStairs:true});
    assert.equal(route.path.at(-1),"door_seven_"+side);
    assert.equal(route.hasStairs,false);
    if(origin==="park_15"){
      assert.deepEqual(route.path,["park_15","s4_row","s4_turn_e","door_seven_e"]);
      assert.equal(route.distance,14);
    }
    if(origin==="s4"){
      assert.deepEqual(route.path,["ent_47","s4_foyer","s4_turn_w","door_seven_w"]);
      // 1.95 m to the passage centre, 3.596 m to the turn, 2 m to the door.
      assert.equal(route.distance,Math.round(1.95+3.596+2));
    }
    const shot=arrivalView(world,route.coords,place);
    const [start,t]=storeST([shot.x,shot.y]);
    assert.ok(Math.abs(start-centre)<.012&&Math.abs(t+147.895)<.02);
    const a=shot.yaw*Math.PI/180;
    let x=shot.x,y=shot.y,z=shot.z;
    for(let i=0;i<49;i++){
      const pos=world.move(x,y,z,.08*Math.sin(a),.08*Math.cos(a));
      x=pos.x;y=pos.y;z=pos.floor.z;
    }
    const [s,end]=storeST([x,y]);
    assert.ok(Math.abs(s-centre)<.025&&end< -151.78&&end> -151.86);
    const reverse=computeRoute(graph,{origin:"seven",destination:origin,avoidStairs:true});
    assert.equal(reverse.path[0],route.path.at(-1));
    assert.equal(reverse.distance,route.distance);
  }
});

test("the north door faces the filmed passage and the render agrees with the collision gap",()=>{
  const door=mesh.doors.find(d=>d.motif==="south4Foyer");
  assert.ok(door);
  const [l,r]=[door.a,door.b].map(q=>storeST(q)[0]);
  assert.equal(mm((l+r)*.5),82.57);
  assert.equal(mm(r-l),1.276);
  for(const [s,t] of [[76.74,-144.73],[77.503,-145.24],[79.13,-145.21],[81.54,-145.12],[83.59,-145.12]])
    assert.ok(world.blocked(...storeXY(s,t),32),String([s,t]));
  for(const dir of [-1,1]){
    let [x,y]=storeXY(82.57,-145.101-dir*1.21),z=32;
    const [u,v]=storeXY(0,.055*dir);
    for(let i=0;i<44;i++)({x,y,floor:{z}}=world.move(x,y,z,u,v));
    assert.ok(Math.abs(storeST([x,y])[1]+145.101-dir*1.21)<.02);
  }
});

test("only the store's interior triangles are projected on the tiles and panes",()=>{
  const scale={e:worldOf([1,0]),n:worldOf([0,1])};
  const indices=shopIndices(mesh,surfaceRuns(mesh),scale);
  assert.ok(indices?.length>3000);
  assert.equal(indices.length%3,0);
  assert.ok(indices.length<mesh.count*.46);
  const materials=new Set();
  for(let k=0;k<indices.length;k+=3){
    const n=indices[k];
    assert.ok(n*3<mesh.pos.length);
    const [s,t]=storeST([mesh.pos[3*n]/scale.e[0],mesh.pos[3*n+1]/scale.n[1]]);
    assert.ok(s>=80.36&&s<98.083&&t>=-164.18&&t<=-150.493);
    materials.add(Math.round(mesh.col[n*4+3]*255));
  }
  for(const id of [116,117,118,120,121])assert.ok(materials.has(id));
  assert.equal(shopIndices(mesh,{families:[0,2]},scale),null);
});
