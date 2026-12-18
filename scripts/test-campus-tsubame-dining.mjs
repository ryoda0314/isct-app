import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import clip from "polygon-clipping";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { project } from "./ookayama/w5-camera.mjs";
import { east, local, plan, centre } from "../campus-sns/campus3dTsubameGrid.js";
import { apronLights, entrancePiers } from "../campus-sns/campus3dTsubameBalcony.js";
import { driveLip } from "../campus-sns/campus3dTsubameDatum.js";
import { driveDrain } from "../campus-sns/campus3dTsubameDrain.js";
import { barrier, driveWall, loadingBay, pendants, wallAnchors } from "../campus-sns/campus3dTsubameLoading.js";
import { serviceCorners, serviceFace, serviceHand, serviceRail } from "../campus-sns/campus3dTsubameStreet.js";
import { LOW } from "../campus-sns/campus3dTsubameDeck.js";
import { collectLifts, inCar, liftBlocked, liftButtons, liftFloors, liftPick,
  liftState, pressButton, stepLift } from "../campus-sns/campus3dLift.js";
import { floorG0, stairGeom } from "../campus-sns/campus3dInterior.js";
import { detailView, eraKey, featuresAt, parseFeatures, prepareBridge } from "../campus-sns/campus3dFeatures.js";
import { tsubamePlan } from "../campus-sns/campus3dTsubamePlan.js";
import { fascia, paneGrid, shopStart } from "../campus-sns/campus3dTsubameShop.js";
import { decodeDining, shopLight } from "../campus-sns/campus3dTsubameMaterials.js";
import { collectSeats, seatPick, sitPose } from "../campus-sns/campus3dSeats.js";
import { WALK_VIEWS, tourInteriors, walkingLanding } from "../campus-sns/campus3dScenery.js";
import { toXY } from "../campus-sns/campusCoordinates.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";
import { buildMesh } from "../campus-sns/campus3dMesh.js";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { doorLeaves, roomDoorBlocked, stepDoors } from "../campus-sns/campus3dDoors.js";

const {features,groundAt,dem}=await sampleSite({detail:true,fixtures:false});
const west=features.filter(f=>/^(w5r?-|cr2n?-)/.test(f.id));
const decks=west.filter(f=>f.type==="bridge").map(f=>prepareBridge(f,groundAt)).filter(Boolean);
const floor=west.find(f=>f.id==="w5-2f-floor");
const world=walkWorld({features:west,groundAt,surfaceAt:p=>dem.surfaceAt(p),data:{buildings:[]},decks,digs:dem.digs});
const top=floorG0(floor,groundAt)+floor.z;
const near=(n,k,e=.015)=>assert.ok(Math.abs(n-k)<e,n+" ≉ "+k);
const items=(id,z=null)=>floor.items.filter(it=>it.dining===id && (z==null || it.z0===z));

// Pixel coordinates on 1440 x 810 frames from the original movie.
// view = [seconds, s, t, yaw, pitch, z relative to upper floor, vertical fov, roll]
// mark = [seconds, pixel right, pixel down, s-side, joint number from aisle]
function compareCorners(items,{views,lens,rows},lower) {
  const result=[];
  const tables=items.filter(q=>q.dining==="long" && (q.z0<0)===lower);
  for(const {s,marks} of rows) {
    const row=tables.filter(q=>Math.abs(centre(q)[0]-s)<.17 && centre(q)[1]<4.3)
      .sort((a,b)=>(centre(a)[1]-centre(b)[1])*(lower?-1:1));
    assert.equal(row.length,3);
    for(const [time,x,y,side,j] of marks){
      const q=row[Math.min(j,2)];
      const i=((j===3)===lower)?(side===1?1:0):(side===1?2:3);
      const pos=[...plan(q.coords[i]),q.z1];
      const [u,v]=project(views.find(p=>p[0]===time),lens,pos);
      result.push(Math.hypot(u-x,v-y));
    }
  }
  return result.sort((a,b)=>a-b);
}

test("W5 projects the built tabletops onto the marked corners and joints of IMG_1078.MOV",t=>{
  const survey=JSON.parse(readFileSync(new URL("./ookayama/w5-corners.json",import.meta.url)));
  // These are fit residuals on the survey set. Distant seats and the
  // exterior have their own uncertainty. Do not apply this error to them.
  for(const [name,n,maxMedian,maxWorst] of [["south",37,3,10],["north",30,5.5,12]]) {
    const e=compareCorners(floor.items,survey[name],name==="south");
    assert.equal(e.length,n);
    const median=(e[(n-1)>>1]+e[n>>1])/2;
    t.diagnostic(name+" "+n+" marks, median "+median.toFixed(2)+" px, max "+e.at(-1).toFixed(2)+" px");
    assert.ok(median<maxMedian && e.at(-1)<maxWorst);
  }
});
test("W5 south approach keeps 26 matched upper nosings and 14 lower ones",t=>{
  const survey=JSON.parse(readFileSync(new URL("./ookayama/w5-stair.json",import.meta.url)));
  const runs=floor.stairs.filter(s=>s.diningFlight);
  assert.equal(runs.length,2);
  const [hi,lo]=runs.map(s=>stairGeom(s,top));
  assert.equal(hi.N,26);
  assert.equal(lo.N,14);
  near(lo.zA,28.55);
  near(lo.zA+lo.R,hi.zA);
  near(hi.zA+hi.R,top);
  near(hi.riser,lo.riser,.0001);
  near(hi.tread,lo.tread,.002);
  const errors=[];
  for(let j=0;j<hi.N;j++){
    const p=local(hi.P(hi.L-hi.tread*j,0));
    const z=hi.zA+hi.R-j*hi.riser-top;
    const lines=survey.upperLines.filter(([k])=>k===j);
    assert.equal(lines.length,2);
    assert.ok(Math.abs(lines[0][1]-lines[1][1])>.33);
    for(const [,t,x,y,u,v] of lines){
      const [a,b]=project(survey.views.find(q=>q[0]===t),survey.lens,[...p,z]);
      assert.ok(Math.abs(u-x)>100);
      errors.push(Math.abs(b-y-(a-x)*(v-y)/(u-x)));
    }
  }
  errors.sort((a,b)=>a-b);
  t.diagnostic("Upper stair, "+errors.length+" lines, median "+errors[26].toFixed(2)+
    " px, max "+errors.at(-1).toFixed(2)+" px in 1440×810");
  assert.ok(errors[26]<1 && errors.at(-1)<3);
  // Independent 4K profiles kept below. For the calibrated approach
  // use height above the forecourt, and intersect each projected nose
  // with the actual pixel column. Ignore three occluded edge samples.
  const pixels=[];
  for(const [t,x,edges] of survey.lowerEdges){
    const v=survey.approachViews.find(q=>q[0]===t);
    assert.equal(edges.length,lo.N);
    edges.forEach((y,j)=>{
      if(y===null)return;
      const h=(j+1)*lo.riser;
      const [[u,a],[b,c]]=[-lo.hw,lo.hw].map(y=>
        project(v,survey.approachLens,[...local(lo.P(j*lo.tread,y)),h]));
      const at=(x-u)/(b-u);
      assert.ok(at>=0 && at<=1);
      pixels.push(Math.abs(y-a-(c-a)*at));
    });
  }
  pixels.sort((a,b)=>a-b);
  assert.equal(pixels.length,193);
  t.diagnostic("Lower stair, 193 edge samples, median "+pixels[96].toFixed(2)+
    " px, max "+pixels.at(-1).toFixed(2)+" px in 1440×810");
  assert.ok(pixels[96]<3 && pixels.at(-1)<5);
  for(const [,x,peaks] of survey.lowerProfiles){
    assert.equal(lo.N,peaks.length);
    assert.ok(x>0 && x<3840);
    assert.ok(peaks.every((y,i)=>i===0 || y-peaks[i-1]>32));
  }
});
test("W5 keeps the survey features separate from stored furniture",()=>{
  assert.strictEqual(tsubamePlan(floor),floor);
  near(top,34.65);
  assert.equal(items("opal").length,32);
  assert.equal(items("long",LOW).length,36);
  assert.equal(items("square",LOW).length,7);
  assert.equal(items("long",0).length,46);
  assert.equal(items("square",0).length,12);
  assert.equal(items("dolly").length,5);
  assert.equal(items("dolly").filter(q=>q.count).length,3);
  assert.equal(items("banquette").length,25);
  assert.equal(items("round").length,25);
  assert.equal(items("nosing").length,6);
  assert.equal(items("ply",LOW).length,4*(36+7));
  assert.equal(items("patioChair",LOW).length,36);
  assert.equal(items("patioChair",0).length,12);
  assert.equal(items("patioChair",.35).length,32);
  assert.equal(items("patioTable").length,23);
  assert.equal(items("post").filter(q=>q.south).length,7);
  const bay=items("post").find(q=>q.id===11);
  const [x,y]=centre(bay);
  near(x,42.74);
  near(y,-8.525);
  assert.ok(world.blocked(...east(x,y),top+LOW));
  for(const item of items("patioChair").concat(items("patioTable"))) {
    for(const p of item.coords) {
      // Sample at ankle height. A probe cast down from the high
      // landing can hit a chair back or tabletop on the lower floor.
      near(world.floorBelow(...east(...plan(p)),top+item.z0+.24).z,top+item.z0);
    }
  }
});

test("W5 deck door has one moving glazed leaf with a fixed pane next to the steps",()=>{
  const mesh=buildMesh(west,{groundAt,pal:PALETTES.light,clip});
  const doors=mesh.doors.filter(q=>q.hardware==="tsubameDeck");
  assert.equal(doors.length,1);
  const [door]=doors;
  assert.ok(door.glazed);
  near(door.z0,top+LOW+.016);
  near(door.width,.964);
  near(local(door.a)[1],-4.491);
  near(local(door.b)[1],-5.455);
  const open=[0];
  const blocked=(x,y)=>roomDoorBlocked(doors,open,...east(x,y),top+LOW);
  const approach=(s,t,dt)=>{
    const [x,y]=east(s,t);
    stepDoors(doors,open,{x,y,z:top+LOW},dt);
  };
  assert.ok(blocked(43.3,-4.98));
  assert.ok(world.blocked(...east(43.3,-4.14),top+LOW));
  assert.ok(world.blocked(...east(43.3,-5.83),top+LOW));
  const closed=doorLeaves(doors,open);
  assert.ok(closed.glass.count>0 && closed.solid.count>0);
  approach(43.85,-4.98,.27);
  assert.ok(open[0]>0 && open[0]<1);
  approach(43.85,-4.98,.43);
  assert.equal(open[0],1);
  assert.ok(blocked(42.65,-4.49));
  for(let i=0;i<=20;i++) {
    const x=42.05+.09*i;
    assert.ok(!blocked(x,-4.98) && !world.blocked(...east(x,-4.98),top+LOW));
    near(world.floorBelow(...east(x,-4.98),top).z,top+LOW);
  }
  assert.notDeepEqual(doorLeaves(doors,open).glass.pos,closed.glass.pos);
  approach(40.1,-4.98,1.36);
  assert.equal(open[0],0);
  assert.ok(blocked(43.3,-4.98));
});

test("W5 uses the same deck, corner, notice and windows in normal walking and floor view",()=>{
  const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
  const source=parseFeatures(Array.isArray(raw)?raw:raw.features).filter(q=>/^w5r?-/.test(q.id));
  const saved=JSON.stringify(source);
  for(const day of ["2026-11-12","2026-11-18"]){
    const active=featuresAt(source,day);
    const normal=detailView(active);
    const cut=detailView(active,{detail:true,level:"all"});
    for(const id of ["w5-sign-lobby-logo","w5-2f","w5r-deck-dining-approach","w5-canopy",
      "w5r-step-entry-lower","w5r-step-entry-upper","w5r-step-entry-top"]){
      const q=normal.find(x=>x.id===id);
      assert.ok(q,id);
      assert.deepEqual(q,cut.find(x=>x.id===id));
    }
    const notice=normal.find(q=>q.id==="w5-sign-lobby-logo");
    near(centre(notice)[1],1.197);
    near(normal.find(q=>q.id==="w5r-deck-dining-approach").height,6.10+LOW);
    assert.ok(normal.find(q=>q.id==="w5-2f-floor").tsubame);
  }
  assert.equal(JSON.stringify(source),saved);
});
test("W5 keeps the dated belt, seat targets and walk edges together",()=>{
  const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
  const source=parseFeatures(Array.isArray(raw)?raw:raw.features).filter(q=>/^w5r?-/.test(q.id));
  const first=featuresAt(source,"2026-11-12"),last=featuresAt(source,"2026-11-18");
  assert.notEqual(eraKey(source,"2026-11-12"),eraKey(source,"2026-11-18"));
  assert.ok(source.every(q=>!q.supperSurvey) && last.every(q=>!q.supperSurvey));
  const site=detailView(first,{detail:true});
  const q=site.find(q=>q.id===floor.id);
  assert.equal(q.items.filter(q=>q.dining==="square" && !q.z0).length,9);
  assert.equal(q.items.filter(q=>q.dining==="belt").length,9);
  assert.equal(collectSeats([floor],groundAt).length-collectSeats([q],groundAt).length,12);
  const dusk=walkWorld({features:site,groundAt,surfaceAt:p=>dem.surfaceAt(p),data:{buildings:[]},decks,digs:dem.digs});
  assert.ok(dusk.blocked(...east(7,.23),top));
  assert.ok(!dusk.blocked(...east(7,-.18),top));
  assert.ok(!world.blocked(...east(7,.23),top));
});

function walk(path,start=top+.25,maxRise=.16){
  let [x,y]=east(...path[0]),fl=world.floorBelow(x,y,start);
  const changes=[];
  for(const q of path.slice(1)){
    const [a,b]=east(...q),u=a-x,v=b-y,n=Math.ceil(Math.hypot(u,v)/.082);
    for(let i=0;i<n;i++){
      const step=world.move(x,y,fl.z,u/n,v/n,{deck:fl.deck});
      assert.ok(step.floor,"ground lost approaching "+q);
      const dz=step.floor.z-fl.z;
      assert.ok(Math.abs(dz)<=maxRise,"step too high at "+local([x,y]));
      if(Math.abs(dz)>.002)changes.push(dz);
      x=step.x; y=step.y; fl=step.floor;
    }
    assert.ok(Math.hypot(x-a,y-b)<.11,"stopped on way to "+q+" at "+local([x,y]));
  }
  return changes;
}
test("W5 south stair connects 1F to the west entrance by either door",()=>{
  for(const t of [-11.23,-10.783,-10.36,-10.21]){
    const path=[[33.226,t],[27.73,t],[20.02,t],[6.43,t],[-11.78,t]];
    for(const route of [path,[...path].reverse()]){
      const changes=walk(route,route===path?28.8:top+.12);
      assert.equal(changes.length,40);
      changes.forEach(q=>near(Math.abs(q),.1525,.002));
      near(Math.abs(changes.reduce((a,b)=>a+b)),6.10);
    }
  }
  for(const s of [-15.62,-11.73]){
    const path=[[s,-10.23],[s,-7.11],[-8.16,-7.11],[-8.16,-4.23]];
    for(const route of [path,[...path].reverse()])assert.equal(walk(route).length,0);
  }
  for(const s of [20.95,24.54,27.82,30.64]){
    const z=world.floorBelow(...east(s,-10.783),top+.12).z;
    for(const y of [-11.778,-9.788])assert.ok(world.blocked(...east(s,y),z),[s,y]);
  }
});
test("W5 walk stops share their loaded interiors across the stair, airlock and deck",()=>{
  const rings=new Map();
  for(const f of features)if(f.type==="floor" && f.host && f.coords?.length>2)
    rings.set(f.host,[...rings.get(f.host)||[],f.coords.map(toXY)]);
  const expected=new Set(["w5-2f","w5-base","w5-upper"]);
  for(const stop of WALK_VIEWS.filter(q=>q.id==="tsubame" || q.parent==="tsubame")){
    const hit=walkingLanding(stop,world,west,f=>floorG0(f,groundAt));
    const walker={interiorStop:stop.floor};
    assert.ok(hit && !world.blocked(...stop.walk.slice(0,2),hit.z),stop.id);
    for(const p of [stop.walk,east(27,-10.783),east(38.4,-11.66),east(47.6,-11.64),east(39,-4.8),east(43.65,-4.93)])
      assert.deepEqual(tourInteriors(rings,p,walker),expected,stop.id+" "+p);
    assert.equal(tourInteriors(rings,east(29,-18),walker),null);
    assert.equal(tourInteriors(rings,stop.walk,{...walker,fly:true}),null);
  }
  const start=Date.parse("2026-11-12T17:47:43+09:00");
  const exposure=t=>shopLight(Math.floor((start+t*1000)/60000),true);
  near(exposure(13.5),1);
  near(exposure(233.2),0);
});
test("W5 forecourt joins the service drive without falling through at the paver edge",()=>{
  const street=west.filter(q=>q.id.startsWith("w5-street-"));
  assert.equal(street.filter(q=>q.id.includes("zebra")).length,9);
  assert.equal(street.filter(q=>q.grade).length,10);
  assert.equal(street.filter(q=>q.roadInset==="driveGrate").length,3);
  assert.equal(street.filter(q=>q.roadInset==="driveFrame").length,3);
  assert.equal(street.filter(q=>q.roadInset==="drivePit").length,2);
  const shop=west.find(q=>q.id==="w5-east");
  const sash=shop.windows.find(w=>w.panes===4 && plan(w.coords[0])[0]>50);
  assert.equal(sash?.kind,"glass");
  for(const path of [
    [[46.5,-17.25],[46.5,-10.55],[39.28,-10.55]],// Round the two free posts, following IMG_1375 274.867–276.333.
    [[54,-9],[53,-10],[52.24,-11.813],[51,-12],[47,-12]],
    [[56,-13],[51,-13],[44,-13],[37,-11]],[[49.71,-14],[49.71,-7.5]],[[51.92,-14],[51.92,-7.5]],
    [[50.32,-14.64],[57.11,-15.57]]
  ]) for(const r of [path,[...path].reverse()]) {
    const changes=walk(r,30.6);
    assert.ok(changes.length>10 && changes.every(h=>Math.abs(h)<.026),r);
  }
  // The previous route at 50.8 intersected the last column.
  assert.ok(world.blocked(...east(50.8,-9.03),28.83));
  assert.ok(world.blocked(...east(51.537,-10.39),28.86));
  assert.ok(!world.blocked(...east(50.36,-10.39),28.76));
  // IMG_1375 286.167, 288.300, 289.033. The drain strip between
  // the street tree and the kerb is clear along the downhill route.
  assert.ok(world.blocked(...east(41.362,-15.527),28.34));
  assert.ok(!world.blocked(...east(41.071,-16.31),28.25));
  assert.ok(!world.blocked(...east(42.121,-15.416),28.34));
});
test("W5 approach follows the tactile strip and slides both doors clear of the lift path",()=>{
  const signs=west.filter(q=>q.courtStand);
  assert.equal(signs.filter(q=>q.courtStand==="fold").length,2);
  assert.equal(signs.filter(q=>q.courtStand==="bike").length,1);
  for(const q of signs)assert.ok(world.blocked(...east(...plan(q.coords[0])),28.55));
  for(const s of [34.807,42.867,50.927])assert.ok(world.blocked(...east(s,-9.3),28.55));
  const stripe=west.find(f=>f.id==="w5-tactile-2").coords.map(plan);
  const s=stripe[0][0];
  const fromStair=[[33.21,-10.783],[s,-10.783],...stripe.slice(0,1),[s,-1.14],[38.052,2.64]];
  const fromRoad=[[46.5,-14.18],...stripe.slice().reverse(),[s,-1.14],[38.052,2.64]];
  for(const path of [fromStair,fromRoad]){
    for(const p of [path,[...path].reverse()])walk(p,29.28);
  }
  const A=WALK_VIEWS.find(q=>q.id==="tsubameSouth");
  near(local(A.walk)[1],-10.783);
  const [x0,y0]=local(A.walk);
  const dy=Math.tan((A.walk[2]-252.5)*Math.PI/180)*(x0+11.88);
  assert.equal(walk([[x0,y0],[-11.88,y0+dy]],29.28).length,40);
  const from=west.filter(f=>["w5-base","w5-1f-floor"].includes(f.id));
  const mesh=buildMesh(from,{groundAt,pal:PALETTES.light,clip});
  const doors=mesh.doors.filter(d=>d.motif==="w5Entry");
  assert.equal(doors.length,2);
  const valid=(open,t)=>!roomDoorBlocked(doors,open,...east(s,t),28.57);
  const open=[0,0];
  for(const d of doors){
    assert.equal(d.kind,"single");
    assert.ok(!valid(open,local(d.a)[1]));
  }
  const [x,y]=east(s,-4.507);
  stepDoors(doors,open,{x,y,z:28.57},1.);
  assert.deepEqual(open,[1,1]);
  for(let i=0;i<54;i++)assert.ok(valid(open,-6.3+i*.069));
  assert.ok(world.blocked(...east(37.22,-5.45),28.57));
  stepDoors(doors,open,null,2);
  assert.deepEqual(open,[0,0]);
});

test("W5 uses one shaft from 1F to 4F and lands in the dining corridor",()=>{
  const lifts=collectLifts(west,groundAt,floorG0).filter(q=>q.levels.some(v=>v.id==="w5-2f-floor"));
  assert.equal(lifts.length,1);
  const L=lifts[0],state=liftState(L),states=[state];
  const [s,t]=local(L.frame.m);
  near(s,38.052);
  near(t,2.892);
  assert.deepEqual(L.levels.map(v=>v.id),[1,2,3,4].map(k=>"w5-"+k+"f-floor"));
  for(const [k,lv] of L.levels.entries()){
    near(lv.z,[28.57,34.65,38.95,42.3][k]);
    assert.ok(lv.centreOpening && lv.panel==="strip");
    const floor=west.find(q=>q.id===lv.id);
    const shaft=floor.items.find(w=>w.kind==="lift");
    assert.ok(shaft);
    if(k)assert.ok(floor.holes.some(h=>JSON.stringify(h.coords)===JSON.stringify(shaft.coords)));
    const toStair=k===0?[41.82,3.817]:[41.145,3.82];
    const link=[[s,2.463],[s,1.215],[40.79,1.215],[40.79,2.37],[toStair[0],2.46],toStair];
    for(const path of [link,[...link].reverse()])walk(path,lv.z+.18);
    assert.ok(liftBlocked(lifts,states,...east(s,t),lv.z));
  }
  // The cabinet with the red header and the hall buttons are on the
  // right. Leave a clear route to the toilet and both stair doors.
  assert.ok(world.blocked(...east(39.158,2.46),28.57));
  for(const path of [
    [[38.28,-5.452],[38.28,-2.097],[35.574,-2.097]],
    [[38.28,-5.452],[38.28,.72],[s,2.56]]
  ]) for(const q of [path,[...path].reverse()])walk(q,28.88);
  const press=(kind,k,[u,v,z])=>{
    const target=liftButtons(L,state).find(q=>q.kind===kind && q.k===k && !q.wc);
    assert.ok(target);
    const o=[...east(u,v),z],ray=o.map((x,i)=>target.c[i]-x);
    const hit=liftPick(lifts,states,o,ray.map(x=>x/Math.hypot(...ray)));
    assert.equal(hit?.k,k);
    assert.equal(hit?.kind,kind);
    assert.ok(pressButton(L,state,hit));
  };
  press("hall",0,[38.18,.998,30.17]);
  const tick=(k,who)=>{
    for(let i=0;i<1200;i++){
      const result=stepLift(L,state,who,1/60);
      if(who && result.riding)who.z+=result.dz;
      if(state.level===k && state.phase==="open")return;
    }
    assert.fail("could not open at stop "+k);
  };
  tick(0,null);
  const [x,y]=east(s,4.14),who={x,y,z:28.57};
  for(const k of [1,2,3,1,0]){
    const last=state.level;
    assert.ok(inCar(L,state,who));
    press("car",k,[s,4.14,who.z+1.61]);
    tick(k,who);
    near(who.z,L.levels[k].z);
    near(liftFloors(lifts,states,x,y)[0],who.z);
    assert.ok(liftBlocked(lifts,states,...east(s,t),L.levels[last].z));
    assert.ok(!liftBlocked(lifts,states,...east(s,t),who.z));
  }
  for(const path of [
    [[s,2.60],[s,.53],[28.12,.53]],[[s,2.60],[s,.74],[44.50,.74]]
  ]) for(const q of [path,[...path].reverse()])walk(q,top+.24);
});

test("W5 crosses both thresholds, rows, flights and ramp in both directions",()=>{
  const paths=[
    [0,[42.34,-5.151],[32.95,-5.151],[32.95,-3.338],[5.1,-3.338]],
    [3,[42.34,-5.151],[42.73,-4.989],[43.84,-4.989],[43.84,-4.05],[44.65,-4.05],[44.65,-1.6],[45.58,1.43],
       [44.14,.755],[40.54,.755],[38.21,1.43]],
    [3,[31.87,-3.37],[31.87,-.51]],
    [3,[5.13,-3.44],[5.13,-.67]],
    ["ramp",[3.61,-1.23],[3.61,-7.65],[5.22,-7.65]],
    [0,[6.08,-7.744],[25.8,-7.744]],
    [0,[5.1,-3.4],[5.1,-7.7]],
    [0,[32.02,-3.41],[32.02,-7.74]],
    [0,[14.765,-3.47],[14.765,-7.7]],
    [0,[.8,-.16],[31.3,-.16]],
    [0,[2.27,4.706],[18.674,4.706]],
    [0,[4.17,.029],[4.17,9.68]],
  ];
  for(const [count,...path] of paths) for(const route of [path,[...path].reverse()]) {
    const changes=walk(route);
    if(count==="ramp")assert.ok(changes.length>40 && changes.every(h=>Math.abs(h)<.04));
    else assert.equal(changes.length,count,"unexpected steps on "+route);
    if(count)near(Math.abs(changes.reduce((a,b)=>a+b)),.45);
  }
  for(const id of ["tsubame","tsubameEntry","tsubameDeck"]) {
    const p=WALK_VIEWS.find(q=>q.id===id).walk.slice(0,2);
    const z=world.floorBelow(...p,top+.25).z;
    near(z,top+(id==="tsubame"?LOW:0));
    assert.equal(world.blocked(...p,z),false,id);
  }
  // Solid posts, wall, shelf, table and glass; the open leaf has a free side.
  for(const [s,t,h] of [[26.62,-1.83,0],[26.62,-8.53,LOW],[18.56,-1.82,LOW],
    [22,-9.05,LOW],[17.94,-5.54,LOW],[13.3,-1.71,LOW],[43.3,-6.59,LOW],[10.5,10.97,0]]) {
    assert.ok(world.blocked(...east(s,t),top+h),"no obstruction at "+[s,t]);
  }
});
test("W5 chairs can be picked from above, pull out and leave a path to stand",()=>{
  const seats=collectSeats([floor],groundAt);
  for(const kind of ["ply","sillChair","banquette","patioChair"]) {
    const checks=items(kind);
    assert.ok(checks.length);
    for(const q of checks) {
      const [s,t]=centre(q);
      const p=east(s,t),z=top+q.z0;
      const pick=seatPick(seats,[...p,z+1.54],[0,0,-1],z);
      assert.ok(pick,"seat missed at "+[s,t]);
      const from=[p[0]+.85,p[1],z];
      const pose=sitPose(pick.seat,pick.p,from);
      near(pose.z,z);
      near(pose.eye,.78+({ply:.432,sillChair:.441,banquette:.438,patioChair:.432})[kind]);
      assert.ok(Number.isFinite(pose.yaw));
      if(q.pullOut) {
        near(Math.hypot(pose.x-p[0],pose.y-p[1]),q.pullOut);
        assert.deepEqual(pose.stand,from.slice(0,2));
      }
    }
  }
  for(const it of items("dolly")){
    assert.equal(seatPick(seats,[...east(...centre(it)),top+1.21],[0,0,-1],top+LOW),null);
  }
});
test("W5 light fields decode for both detail settings, with different lamp and sky contributions",()=>{
  for(const lite of [false,true]){
    const buf=readFileSync(new URL("../public/map-3d/w5-dining-"+(lite?"lite":"detail")+".bin",import.meta.url));
    const [floorMap,air]=decodeDining(gunzipSync(buf),lite);
    const r=lite?2:1;
    assert.deepEqual([floorMap.w*r,floorMap.h*r,air.w*r,air.h*r],[2016,1998,1920,768]);
    for(const {w,h,data,components} of [floorMap,air]){
      assert.equal(components,2);
      assert.equal(data.length,w*h*2);
      let daylight=0,lamps=0;
      for(let i=0;i<data.length;i+=2) {
        if(data[i+1]>data[i]+10)daylight++;
        if(data[i]>data[i+1]+10)lamps++;
      }
      assert.ok(Math.min(daylight,lamps)>w*h*.08);
    }
    const value=(s,t,old=false)=>{
      const x=Math.floor((s+(old?5:24))*24/r);
      const y=Math.floor((old?1848+(t+1.25)*24:(t+12)*24)/r);
      return floorMap.data[2*(x+floorMap.w*y)];
    };
    // The floor under the fifth foot of the belt needs the stanchion
    // shadow only on the day that the stanchion is there.
    assert.ok(value(11.912,.215,true)<value(11.912,.215));
  }
});

test("W5 east ramp, two patio tables, lamp posts and return line up across three films",t=>{
  const survey=JSON.parse(readFileSync(new URL("./ookayama/w5-terrace-anchors.json",import.meta.url)));
  const {units,...films}=survey;
  assert.ok(units.includes("pixels"));
  const xyz=(q,i,z)=>[...plan(q.coords[i]),z];
  const vertex=(name,i,z)=>{
    const q=west.find(f=>f.id==="w5r-"+name);
    return xyz(q,i,z??q.height-floor.z);
  };
  const signDoor=west.find(f=>f.id==="w5-2f").windows.find(q=>centre(q)[0]>43.25 && centre(q)[1]>0 && centre(q)[1]<2);
  const inner=floor.walls.find(w=>w.motif==="w5Airlock" && centre(w)[0]<42);
  const gate=(i)=>{
    const [s,t]=plan(inner.coords[0]);
    return [s,t+inner.doors[0][i],0];
  };
  const sash=floor.walls.find(q=>q.hardware==="tsubameDeck");
  const model=items("modelCase")[0];
  const points={
    N1:vertex("step-e-lower-s",0),N2:vertex("step-e",0),
    S1:vertex("step-e-2",6),S2:vertex("deck-landing",2),
    origin:vertex("deck-incline",0,0),
    topLeft:vertex("deck-landing",0),topRight:vertex("deck-landing",1),
    NE3:vertex("deck-landing",3),NE2:vertex("step-e-2",7),
    turn1:vertex("step-e-lower-s-2",0),turn2:vertex("step-e-2",0),turn3:vertex("deck",0),
    outerLeft:xyz(signDoor,0,signDoor.bottom-floor.z),outerRight:xyz(signDoor,1,signDoor.bottom-floor.z),
    outerUpperL:xyz(signDoor,0,signDoor.top-floor.z),outerUpperR:xyz(signDoor,1,signDoor.top-floor.z),
    w5Label:[43.344,1.51,1.791],w5Switch:[43.378,1.511,1.396],
    matteFoot:xyz(sash,7,0),panelFoot:[43.334,-1.704,0],
    hinge:xyz(sash,5,LOW+sash.doorHeight),fixHead:xyz(sash,4,3),
    returnFoot:xyz(sash,6,LOW),
    innerLeft:gate(0),innerRight:gate(1),
    eastFoot:xyz(model,2,.018),eastBack:xyz(model,1,.018),westFoot:xyz(model,3,.018),westBack:xyz(model,0,.018),
    eastTop:xyz(model,2,.753),westTop:xyz(model,3,.753),
  };
  const beacons=items("beacon").filter(q=>q.kind==="grey").sort((a,b)=>centre(b)[1]-centre(a)[1]);
  assert.equal(beacons.length,5);
  beacons.forEach((p,i)=>{points["p"+i]=[...centre(p),p.z0];});
  points.p4top=[...centre(beacons[4]),items("beacon").find(q=>q.kind==="steel").z1];
  for(const [name,x,y] of [["wall",44.55,8.76],["sun",47.13,-5.44]]){
    const table=items("patioTable").find(q=>Math.hypot(centre(q)[0]-x,centre(q)[1]-y)<.1);
    ["SW","SE","NE","NW"].forEach((key,i)=>points[name+key]=xyz(table,i,table.z1));
  }
  const result=[];
  for(const [name,frames] of Object.entries(films))for(const [time,{view,lens,marks}] of Object.entries(frames)){
    for(const [label,[u,v]] of Object.entries(marks)){
      const [a,b]=project([+time,...view],lens,points[label]);
      const error=Math.hypot(a-u,b-v);
      result.push(error);
      if(error>18)t.diagnostic(name+" "+time+" "+label+" "+error.toFixed(2)+" px");
    }
  }
  result.sort((a,b)=>a-b);
  const median=result[result.length>>1];
  t.diagnostic(result.length+" landmarks, median "+median.toFixed(2)+" px, max "+result.at(-1).toFixed(2)+" px");
  assert.equal(result.length,90);
  assert.ok(median<7 && result.at(-1)<30);
});
test("W5 east airlock opens one panel at a time, keeps the mat clear and leaves the stair accessible",()=>{
  const mesh=buildMesh(west,{groundAt,pal:PALETTES.light,clip});
  const doors=mesh.doors.filter(d=>d.motif==="w5Airlock").sort((a,b)=>local(a.a)[0]-local(b.a)[0]);
  assert.equal(doors.length,2);
  const open=[0,0];
  const move=(s,t,dt)=>{
    const [x,y]=east(s,t);
    stepDoors(doors,open,{x,y,z:top},dt);
  };
  const locked=(s,t)=>roomDoorBlocked(doors,open,...east(s,t),top);
  for(const d of doors){
    assert.equal(d.kind,"single");
    near(local(d.a)[1],.263);
    near(local(d.b)[1],1.247);
    near(d.z1-d.z0,2.42);
  }
  const p=doorLeaves(doors,open);
  assert.ok(locked(41.265,.755) && locked(43.132,.755));
  move(43.88,2.10,.8);
  assert.deepEqual(open,[0,0]);
  move(43.91,.8,.7);
  assert.deepEqual(open,[0,1]);
  assert.ok(locked(41.265,.755) && !locked(43.132,.755));
  assert.notDeepEqual(doorLeaves(doors,open).glass.pos,p.glass.pos);
  move(42.21,.751,.705);
  assert.deepEqual(open,[1,1]);
  assert.ok(!locked(41.265,.755) && !locked(43.132,.755));
  for(const x of [41.27,43.21]) {
    assert.ok(world.blocked(...east(x,.2),top) && world.blocked(...east(x,1.51),top));
    assert.ok(!world.blocked(...east(x,.755),top));
  }
  move(40.395,.754,1.3);
  assert.deepEqual(open,[1,0]);
  move(38.4,.751,1.3);
  assert.deepEqual(open,[0,0]);
  const path=[[42,.75],[40.5,.75],[40.99,2.8],[41.1,4.16],[42.20,4.20],[42.20,8.604],[40.74,8.604],[40.74,4.192]];
  // 2F to 3F uses the existing pair of 13-riser flights, which rise
  // 4.30 m. Check each rise separately from the 150 mm terrace steps.
  const rise=4.3/26;
  for(const dir of [1,-1]){
    const changes=walk(dir>0?path:[...path].reverse(),dir>0?top+.25:39.06,rise+.001);
    assert.equal(changes.length,26);
    for(const dz of changes)near(dz,dir*rise,.0001);
  }
});

test("W5 west stair and club entrance stay clear of the retaining wall",()=>{
  const cr=west.find(q=>q.id==="cr2-main");
  const [b,,,a]=cr.coords.map(plan),size=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const c=(b[0]-a[0])/size,s=(b[1]-a[1])/size;
  const localCr=(x,y)=>[a[0]+x*c+y*s,a[1]+x*s-y*c];
  const main=west.find(q=>q.id==="cr2-1f");
  const panels=cr.windows.filter(w=>w.kind==="opening" && w.bottom===4.045);
  assert.deepEqual(panels.map(w=>w.panes),[2,2,2]);
  const way=[[7.36,3.5],[7.36,1.36],[4.17,1.36],[2.773,.99],[2.773,-1.36]].map(p=>localCr(...p));
  for(const p of [way,[...way].reverse()]){
    const changes=walk(p,31.74,.17);
    assert.equal(changes.filter(z=>Math.abs(z)>.15).length,5);
  }
  assert.ok(world.blocked(...east(...localCr(1.934,1.74)),30.75));
  const door=main.walls.find(w=>w.hardware==="clubWest");
  near(door.doors[0][0],1.934);
  near(door.doors[0][1],3.665);
  assert.equal(main.stairs.filter(a=>a.clubFlight).length,1);
});

const streetProof=JSON.parse(readFileSync(new URL("./ookayama/w5-service.json",import.meta.url)));
function serviceFit(t,points,limits){
  const result={};
  for(const {set,lens,views} of streetProof.groups){
    if(!Object.hasOwn(limits,set))continue;
    const residuals=result[set]??=[];
    for(const [view,marks] of views)for(const [key,x,y] of marks){
      assert.ok(points[key],set+" "+key);
      const [u,v]=project(view,lens,points[key]);
      residuals.push(Math.hypot(u-x,v-y));
    }
  }
  const fail=[];
  for(const [name,[n,median,worst]] of Object.entries(limits)){
    const errors=result[name].sort((a,b)=>a-b);
    assert.equal(errors.length,n);
    const med=(errors[(n-1)>>1]+errors[n>>1])/2;
    t.diagnostic("W5 "+name+" "+n+" marks, median "+med.toFixed(2)+" px, max "+errors.at(-1).toFixed(2)+" px");
    if(med>=median||errors.at(-1)>=worst)fail.push(name);
  }
  assert.deepEqual(fail,[]);
}

test("W5 drive retains seven full bars and the two different end cuts in the day and night turns",t=>{
  // Build both halves of the street. Most far ends are on the W9 side.
  const street=walkWorld({features:features.filter(q=>/^(w5r?-|w9-|cr2n?-)/.test(q.id)),
    groundAt,surfaceAt:p=>dem.surfaceAt(p),data:{buildings:[]},decks,digs:dem.digs});
  const stripes=Array.from({length:9},(_,i)=>west.find(f=>f.id==="w5-street-zebra-"+i).coords.map(plan));
  const points={};
  for(const [i,[a,b]] of stripes.entries()){
    near(Math.hypot(a[0]-b[0],a[1]-b[1]),i===0?1.966:i===8?2.007:2.986);
    if(i)near(Math.hypot(b[0]-stripes[i-1][1][0],b[1]-stripes[i-1][1][1]),.8913);
    for(const [name,p] of [["near",a],["far",b]]){
      const h=street.floorBelow(...east(...p),30.29).z;
      points[name+i]=[...p,h-streetProof.origin+.019];
    }
  }
  serviceFit(t,points,{crossing:[44,3,12],crossingEast:[32,3,8],crossingWest:[18,5.5,10]});
});

test("W5 gate, recessed loading area and east deck leave one clear footway",()=>{
  const circuits=[
    [[52.32,-11.83],[52.44,-8.25],[52.52,-4.13],[52.745,1.73],[52.79,14.152],[52.79,15.75]],
    [[54.52,-14.45],[54.348,-9.411],[54.331,1.156],[54.652,14.027]],
    [[56.774,-14.46],[57.592,-7.221],[58.991,-3.32],[59.389,4.25],[59.329,14.012]],
    [[53.668,-2.59],[52.71,1.758],[48.132,4.223],[49.222,8.882],[51.363,7.448]],
    [[55.591,7.333],[47.613,7.354]],
    [[54.118,-3.401],[59.24,-4.662],[59.32,-10.62]],
  ];
  for(const path of circuits)for(const p of [path,[...path].reverse()])walk(p,31,.014);
  for(const [sense,probes] of [
    [true,[[55,14.761],[53.44,14.8],[59.911,-5.445],[60,-2],[60.42,-6.9],[48.6,9.75],
      [52.84,16.45],[52.1,11],[56,15.024],[48.62,.594]]],
    [false,[[52.751,14.719],[48.53,8.18],[49,5.44]]],
  ])for(const q of probes){
    const p=east(...q);
    assert.equal(world.blocked(...p,world.floorBelow(...p,31).z),sense,String(q));
  }
});

test("W5 metal covers, boundary wall and fittings match the two turns",t=>{
  const road=([x,y])=>[x,y,world.floorBelow(...east(x,y),31).z-streetProof.origin+.022];
  const {key,stem,sump,lids}=driveDrain,[lo,hi]=west.find(q=>q.id==="w5-street-yield").coords.map(plan);
  const drain={key:road(key),stem:road(stem),sump:road(sump),yieldA:road(hi),yieldB:road(lo)};
  for(const [i,p] of lids.entries())drain["lid"+(i+1)]=road(p);
  serviceFit(t,drain,{drain:[25,4.4,13]});
  const [,a,b,c,d,e]=driveWall;
  const wall={A:[...a,4.573],B:[...b,4.573],C:[...c,4.958],D:[...d,4.958]};
  const phi=Math.atan2(e[1]-d[1],e[0]-d[0]),u=Math.cos(phi),v=Math.sin(phi);
  for(const [i,[s,z]] of wallAnchors.entries())
    wall["fghj"[i]]=[d[0]+s*u+.164*v,d[1]+s*v-.164*u,z];
  serviceFit(t,wall,{wallDay:[44,2,8],wallNight:[16,7.5,10]});
});

test("W5 lower beam and gate line up with their day and night sightlines",t=>{
  const {x,y,right,top,bottom,bays}=barrier;
  const {nose,cabinets:[a,b,w,z],side,head,soffit}=loadingBay;
  const {wall,face,head:h,end,base}=driveLip;
  assert.equal(bays,5);
  assert.equal(pendants.length,11);
  // The first fixture seen through the grille is already present
  // on the last bay of the ground-floor arcade (bay 18).
  const can=apronLights.at(-1);
  const gate={
    end:[x,y,top],corner:[right,y,top],roll:[x,y,bottom],bound:[right,y,bottom],
    hinge:[52.066,16.413,1.47],returnL:[side,head,1.194],returnH:[side,head,soffit],
    can0:[can[0],can[1],can[2]+.018],nose,feet:[nose[0],nose[1],.8],cabA:[a,w,z],cabB:[b,w,z],trough:[50.929,head-.124,4.723],
    sump:[...driveDrain.sump,.725],beam:[wall,face-.026,h],bar:[wall,face,6.45],
    baseP:[end,face-.012,base],rail:[wall,-1.998,7.627],
  };
  const tags=["can1","can2","can3","lamp1","lamp2","lamp3","lamp4","lamp5","lamp6","spotA","spotB"];
  for(const [i,p] of pendants.entries())gate[tags[i]]=p;
  serviceFit(t,gate,{portDay:[65,2.5,7],portNight:[104,2.6,16],lip:[55,2.4,14]});
});

test("W5 delivery ramp, return pier and four sashes agree across the service drive",t=>{
  const road=(x,y)=>[x,y,world.floorBelow(...east(x,y),30.18).z-streetProof.origin];
  const {x,y,h,pins,slope}=serviceRail;
  const [u,v,d,offset,gap]=entrancePiers[2];
  const pin=i=>[x,y+pins[i],h+pins[i]*slope];
  const points={
    tip:[x,y,h],pin:pin(0),stay:pin(1),peg:road(x,y+pins[0]),heel:road(x,y+pins[1]),
    Th:road(u+d,v-d),Tn:road(u+d,v+d),Tr:road(u+offset,v-d-gap),rail:serviceHand[2],
    base:road(serviceFace,-7.148),...serviceCorners(),
  };
  for(let i=0;i<2;i++)near(road(x,y+pins[i])[2],serviceRail.ground[i],.009);
  serviceFit(t,points,{rampEast:[26,3.4,8],rampWest:[26,1.4,3],
    junction:[14,5,14],window:[33,4,10],return:[32,7,30]});
});

test("W5 mini-shop follows the recorded aisles, doors, and checkout return",t=>{
  const f=west.find(q=>q.id==="w5-1f-floor");
  const store=f.items.filter(q=>q.miniShop);
  assert.equal(store.length,11);
  const fixtures=Object.fromEntries(store.map(q=>[q.miniShop,q]));
  const lane=[
    [35.35,-10.699],[41.341,-10.699],[41.349,-6.141],[41.527,-5.52],
    [41.942,-3.792],[43.705,-3.554],[44.14,-3.326],[44.172,-1.812],
    [45.83,-1.716],[47.204,-1.902],[47.229,-3.632],[47.13,-5.912],
    [46.811,-5.911],[44.987,-5.841],[41.612,-5.851],[41.403,-6.427],
    [41.373,-8.406],[41.42,-10.739],[38.28,-10.739],[38.278,-.951],[38.06,.274],[38.052,2.741]
  ];
  for(const p of [lane,[[47.18,-4.9],[46.42,-6.032],[46.42,-8.317],[46.42,-10.72]],
    [[38.27,-5.23],[38.381,-1.954],[36.852,-1.956]]]){
    for(const q of [p,[...p].reverse()])walk(q,29.43,.067);
  }
  for(const id of ["lunch","counter","drinks","front","water","bags","island","window"]) {
    const [s,u]=centre(fixtures[id]);
    assert.ok(world.blocked(...east(s,u),28.57),id);
  }
  const fixed=f.walls.find(w=>w.tsubameCase && !w.doors && !w.auto);
  const bounds=fixed.coords.map(plan);
  near(bounds[0][0],41.86);
  near(bounds[1][0],45.933);
  for(let i=0;i<4;i++)assert.ok(world.blocked(...east(42.412+i,-7.018),28.57));
  const front=west.filter(q=>q.id==="w5-base" || q.id==="w5-1f-floor");
  const mesh=buildMesh(front,{groundAt,pal:PALETTES.light,clip});
  const doors=mesh.doors.filter(d=>d.motif==="w5Shop" || d.hardware==="w5ShopEnd");
  assert.equal(doors.length,2);
  for(const [k,axis] of [[0,41.352],[1,46.414]]){
    const open=[0,0],d=doors[k];
    const [s,u]=local(d.a);
    const test=y=>roomDoorBlocked(doors,open,...east(axis,y),28.575);
    assert.ok(test(u));
    const aim=(x,y)=>{const [a,b]=east(x,y);stepDoors(doors,open,{x:a,y:b,z:28.57},1.2);};
    aim(46.83,-5.851);
    assert.equal(open[k],0);
    aim(axis,u+.45);
    assert.equal(open[k],1);
    assert.equal(open[1-k],0);
    for(let j=-15;j<=15;j++)assert.equal(test(u+.067*j),false);
    assert.ok(doorLeaves(doors,open).glass.count>0);
    stepDoors(doors,open,null,1.5);
    assert.ok(test(u));
    t.diagnostic([d.kind,s.toFixed(3),u.toFixed(3)].join(" "));
  }
});

test("W5 shopfront lines up on the day approach in IMG_1375.MOV",t=>{
  const file=new URL("./ookayama/w5-shop.json",import.meta.url);
  const {names,views,lens,marks}=JSON.parse(readFileSync(file));
  // The coarse shell is inset. Project the visible toe of the finish
  // at the top of the 14 mm wearing course, not the inner collider.
  const [px,py,r]=entrancePiers[1],d=r+.003;
  const line=(x,i)=>[x,i===0?fascia.reveal:fascia.front];
  const points=[
    [shopStart,-7.148,.004],
    ...paneGrid.map((x,i)=>[...line(x,i),fascia.sill]),
    ...paneGrid.map((x,i)=>[...line(x,i),i===0?fascia.jamb:fascia.head]),
    [px-d,py+d,.014],[px-d,py-d,.014],[shopStart-.332,-7.184,1.396]
  ];
  assert.equal(points.length,names.length);
  const err=[];
  for(const [i,row] of marks.entries())for(const [j,point] of row.entries()){
    if(!point)continue;
    const [s,u,h]=points[j];
    const [x,y]=project(views[i],lens,[s,u,h]);
    err.push(Math.hypot(x-point[0],y-point[1]));
  }
  err.sort((a,b)=>a-b);
  assert.equal(err.length,54);
  const median=(err[26]+err[27])*.5;
  t.diagnostic("W5 1F shop 54 marks, median "+median.toFixed(2)+" px, max "+err.at(-1).toFixed(2)+" px");
  assert.ok(median<3 && err.at(-1)<7);
});
