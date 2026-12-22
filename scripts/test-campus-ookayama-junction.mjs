// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test scripts/test-campus-ookayama-junction.mjs
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import clip from "polygon-clipping";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { detailView, parseFeatures, toXY, toLngLat, offsetLine, pointInRing } from "../campus-sns/campus3dFeatures.js";
import { signalPhase, signalTimer, SIGNAL_LED, SIGNAL_LENS, SIGNAL_PAINT } from "../campus-sns/campus3dSignalCycle.js";
import { junctionPlan, junctionMasts, nearStationView } from "../campus-sns/campus3dJunctionPlan.js";
import { junctionStreet, junctionBands } from "../campus-sns/campus3dJunctionStreet.js";
import { crosswalkBars, paintFeatures } from "../campus-sns/campus3dPaint.js";
import { campusFixtures } from "../campus-sns/campus3dLamps.js";
import { JUNCTION_INK } from "../campus-sns/campus3dJunctionInk.js";
import { POINT_A_PAPER } from "../campus-sns/campus3dPointAPaper.js";
import { SILL_LIGHT, HEAD_LIGHT, CENTENNIAL_METAL } from "../campus-sns/campus3dSunMaterials.js";
import { NORTH_NOTICE } from "../campus-sns/campus3dJunctionNorth.js";
import { buildMesh } from "../campus-sns/campus3dMesh.js";
import { walkWorld, routePath } from "../campus-sns/campus3dWalk.js";
import { signalPreview, previewStep } from "../campus-sns/campus3dSignalPreview.js";
import { WALK_VIEWS, linkedTour, tourSpawn } from "../campus-sns/campus3dScenery.js";
import { isOpenAirTour, openAirInteriors } from "../campus-sns/campus3dOpenAirRooms.js";
import { traverse } from "./ookayama/traverse.mjs";
import { ringDirection, wallFrame } from "../campus-sns/campus3dEnvelope.js";
import { townTrees, avenueTrees } from "../campus-sns/campus3dTown.js";
import { buildVeg } from "../campus-sns/campus3dVeg.js";
import { doorLeaves } from "../campus-sns/campus3dDoors.js";
import { marketStockCollection } from "../campus-sns/campus3dMarketLayer.js";
import { packLimit, packMesh, packScale, storePack } from "../campus-sns/campus3dMarketDistance.js";
import { storeXY } from "../campus-sns/campus3dTokyuFrame.js";
import { bankBays } from "../campus-sns/campus3dJunctionBank.js";
import { riderBars, southCentre } from "../campus-sns/campus3dJunctionSouth.js";
import { ceilingLightPixels, prepareFloorLights } from "../campus-sns/campus3dFloorMaterials.js";
import { matchingWalkViews } from "../campus-sns/campus3dStudyViews.js";
import { normalizeDestination } from "../campus-sns/navDestinations.js";
import { stationPlan, entranceCanopy } from "../campus-sns/campus3dStationVolume.js";
import { surfaceRuns, familiesNearStop } from "../campus-sns/campus3dSurfaceRuns.js";

const data=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
const source=parseFeatures(data.features.filter(f=>/^(?:x-|mc-|sc-|ok-c21-|film-station-|stn-(?:bench-|tree-|plaza|north$|green$|lean$|south$|floor$|koban$|sign$|hospital-sign$|planter-)|stn1f-tac-1$|tsf-tac$|tsf-tree-|ent-plaza-tactile$)/.test(f.id) ||
  f.type==="road" || f.type==="crosswalk" || f.id?.startsWith("ok-mizuho") || ["hyaku-main","gate-fence","ts-store-e"].includes(f.id)));
const original=JSON.stringify(source);
const view=detailView(source),get=(id,list=view)=>list.find(f=>f.id===id);
const flat=()=>33.26;
const near=(x,y,eps=.005)=>assert.ok(Math.abs(x-y)<eps,x+" vs "+y);
const clock=t=>Date.parse("2026-11-06T12:38:09+09:00")+Math.round(1000*t);
const signal=t=>signalPhase(clock(t)).slice(1);

test("a crossing start keeps nearby finishes even when a draw range straddles grid cells",()=>{
  const ch={
    n:4, start:[0,6,15,24],ends:[0,0,0,6, 6,6,9,15, 15,15,15,24, 24,24,24,27],
    box:[-110,0,-7,-90,8,9, -5,0,25,5,8,49, 32,5,3,48,10,9, 40,48,2,50,68,92],
  };
  const runs={ends:[3,9,12,18,24,27],families:[10,1,14,3,4,19]};
  assert.deepEqual(familiesNearStop(ch,runs,[0,0],8),new Set([0,1,14,3]));
  assert.deepEqual(familiesNearStop(ch,runs,[32,0],5),new Set([0,3,4]));
  assert.deepEqual(familiesNearStop(ch,runs,[40,55],5),new Set([0,19]));
  assert.equal(familiesNearStop(ch,null,[0,0],8),null);
  assert.equal(familiesNearStop(null,runs,[0,0],8),null);
});

test("the 333 apartment panes beside the signal use ordinary glass in both palettes",()=>{
  const ids=new Set(["ok-tower","ok-tower-s"]);
  const towers=detailView(parseFeatures(data.features.filter(f=>ids.has(f.id)))).filter(f=>ids.has(f.id));
  for(const dark of [false,true]){
    const {glass}=buildMesh(towers,{groundAt:flat,clip,pal:PALETTES[dark?"dark":"light"],dark});
    assert.equal(glass.count,333*6);
    assert.equal(surfaceRuns(glass),null);
  }
});

test("the station exit stays clear in front of the projecting ivy, hospital sign and folded fascia",()=>{
  const hall=get("stn-north"),ivy=get("stn-green");
  const {local}=stationPlan(hall.groundRef,toXY);
  const {depth,end}=entranceCanopy(hall);
  assert.ok(hall.stationWestEntry && ivy.stationWestEntry);
  assert.ok(depth>1.8 && depth<2.1 && end<-9.8 && end>-10.35);
  const [u,v]=local(toXY(ivy.coords[0]));
  near(u,-.872,.01);near(v,-7.5,.01);
  const station=get("stn-sign"),hospital=get("stn-hospital-sign");
  near(local(toXY(station.coords[0]))[0],-depth+.051,.01);
  assert.ok(local(toXY(hospital.coords[0]))[0]<u-.4);
  for(const f of [station,hospital]){
    for(const l of f.texts||[])assert.ok(l.y>0 && l.y+l.h<f.height);
    for(const l of f.lines)assert.ok(l.y+l.size<f.height && l.x<f.width);
    for(const [x,y,x1,y1] of f.rules)assert.ok(x>=0&&y>0&&x1<f.width&&y1<f.height);
  }
  const moved=source.map(f=>f.id===station.id?{...f,z:4.71}:f);
  const other=detailView(moved);
  assert.equal(get(station.id,other).z,4.71);
  assert.ok(!get("stn-north",other).stationWestEntry);
  assert.deepEqual(get(ivy.id,other).coords,get(ivy.id,source).coords);
});

test("portrait fly-in keeps local shading until the camera or aerial focus actually leaves the station",()=>{
  const mapAt=p=>({getCenter:()=>{const [lng,lat]=toLngLat(p);return {lng,lat};}});
  for(const id of ["stationSignal","signalWest"]){
    const view=WALK_VIEWS.find(v=>v.id===id);
    for(const p of [view.portrait,view.air]){
      const map=mapAt(p);
      for(const [distance,altitude] of [[96,140],[96,107],[75,114],[57,89],[15,35]])
        assert.equal(nearStationView(distance,altitude,map),true);
      assert.equal(nearStationView(81,35,map),false);
      assert.equal(nearStationView(500,520,map),false);
    }
  }
  assert.equal(nearStationView(96,140,mapAt([15,195])),false);
  assert.equal(nearStationView(96,140,null),false);
  assert.equal(nearStationView(Infinity,undefined,null),false);
});

test("station crossing searches select the same views as shared links without claiming station or store queries",()=>{
  for(const [q,id] of [["信号機","stationSignal"],["駅前交差点","stationSignal"],["traffic LIGHT","stationSignal"],
      ["横断歩道","signalWest"],["東急すとあ前","signalWest"],["횡단보도","signalWest"],["人行横道","signalWest"]]){
    const views=matchingWalkViews(q,normalizeDestination);
    assert.deepEqual(views.map(t=>t.id),[id]);
    const {tour}=linkedTour("?campus3d="+id);
    assert.deepEqual(views[0].air,tour.air);
    assert.deepEqual(tourSpawn(views[0]),tourSpawn(tour));
  }
  for(const q of ["","駅","大岡山駅","東急ストア","1号館"])assert.deepEqual(matchingWalkViews(q,normalizeDestination),[]);
});

test("crossing links preload the nearby rooms and restore the full loader on entry",()=>{
  const rect=(x,y)=>[[[x,y],[x+5,y],[x+5,y+6],[x,y+6]]];
  const rings=new Map([["station",rect(161,277)],["store",rect(128,263)],["far",rect(48,86)]]);
  for(const [id,room] of [["stationSignal","station"],["signalWest","store"]]){
    const {tour}=linkedTour("?campus3d="+id+"&campusTime=2026-11-06T12:38");
    assert.ok(isOpenAirTour(id));
    const {x,y,stop}=tourSpawn(tour);
    const first=openAirInteriors(rings,tour.air,null,tour);
    assert.ok(first.has(room) && !first.has("far"));
    const nearby=openAirInteriors(rings,[x,y],{scenicStop:stop},null);
    assert.deepEqual([...nearby],[room]);
    for(const change of [{host:room},{interiorStop:"stn1f"},{auto:true},{fly:true}])
      assert.equal(openAirInteriors(rings,[x,y],{scenicStop:stop,...change}),null);
  }
  for(const id of ["station","concourse","platform12","platform34"])assert.equal(isOpenAirTour(id),false);
});

test("the recorded 0720 change fits the model; no vehicle can turn across the pedestrian phase",()=>{
  assert.deepEqual(signal(4.685),[0,5,6]);
  assert.deepEqual(signal(6.487),[0,5,6]);
  assert.deepEqual(signal(6.537),[0,4,6]);
  assert.deepEqual(signal(8.403),[0,4,6]);
  assert.deepEqual(signal(9.438),[0,4,6]);
  assert.deepEqual(signal(9.505),[0,3,6]);
  assert.deepEqual(signal(10.405),[0,3,6]);
  assert.deepEqual(signal(12.4),[0,3,6]);
  assert.deepEqual(signal(15.773),[0,3,7]);
  assert.deepEqual(signal(36),[0,3,-1]);
  assert.deepEqual(signal(36.5),[0,3,7]);
  assert.deepEqual(signal(42),[0,3,6]);
  assert.deepEqual(signal(44),[2,3,6]);
  for(let s=-91870;s<90001;s+=83){
    const [end,e,n,p]=signalPhase(clock(0)+s);
    assert.ok(end>0 && end<=90000);
    assert.ok([0,1,2].includes(e) && [3,4,5].includes(n) && [-1,6,7].includes(p));
    assert.ok(e===0 || n===3);
    if(p!==6)assert.deepEqual([e,n],[0,3]);
    assert.deepEqual(signalPhase(clock(0)+s),signalPhase(clock(90)+s));
  }
});

const pathFor=points=>routePath(points.map(p=>{
  const [lng,lat]=toLngLat(p);
  return {lng,lat};
}));
test("the gate preview waits at both kerbs, never in the roadway or on a parallel path",()=>{
  const points=[[155.8,271.08],[153.81,268.98],[153.29,267.64],[152.89,267.10],[145.43,264.31],
    [144.76,264.1],[143.88,263.04],[142.73,260.41],[142.68,258.23],[141.74,256.67],[143.27,250.15],[145,248.11]];
  for(const reverse of [false,true]){
    const path=pathFor(reverse?points.toReversed():points);
    const p=signalPreview(path,view);
    assert.deepEqual(p.stops.map(stop=>stop.side),reverse?["w","n"]:["n","w"]);
    for(const stop of p.stops)assert.ok(stop.at>0 && stop.end<path.len);
    assert.equal(signalPreview(path,source),null);
    assert.equal(signalPreview(path,view.filter(f=>!f.junctionMast)),null);
  }
  assert.equal(signalPreview(pathFor([[142.2,260],[144,262],[145,263.4]]),view),null);
});

test("all four crossings release on steady green and leave other clocks and levels untouched",()=>{
  for(const f of view.filter(f=>f.junctionCrossing)){
    const [a,b]=f.coords.map(toXY),at=t=>a.map((v,i)=>v+(b[i]-v)*t);
    for(const points of [[at(-.5),at(1.5)],[at(1.5),at(.5),at(-.5)]]){
      const path=pathFor(points);
      for(const start of [0,8.403,10.405,12,17,32.9,36.5,38,45,69]){
        const p=signalPreview(path,view);
        assert.equal(p.stops.length,1);
        const {at:edge,end}=p.stops[0];
        let t=clock(start),dist=edge-.03,wait=0;
        const dt=.05,v=1.4;
        for(let j=0;j<320 && dist<end;j++){
          const before=dist;
          const state=Object.freeze({speed:1,time:t});
          dist+=v*previewStep(p,dist,33.2,state,dt,v);
          if(p.waiting){wait+=dt;near(dist,edge)}
          if(before<=edge && dist>edge+.001)assert.equal(signalPhase(t+p.offset)[3],7);
          if(dist>edge+.001 && dist<end)assert.notEqual(signalPhase(t+p.offset)[3],6);
          t+=dt*1000;
        }
        assert.ok(dist>=end && wait<=6);
        if(start===17)assert.equal(wait,0);
        else assert.ok(wait>0);
      }
      for(const [z,speed] of [[33.3,0],[33.3,30],[20,1],[43,1]]){
        const p=signalPreview(path,view);
        near(previewStep(p,p.stops[0].at,z,{time:clock(5),speed},.05,1.4),.05);
        assert.equal(p.waiting,false);
        assert.equal(p.offset,0);
      }
    }
  }
});

test("one repaint per boundary; freezing and teardown cancel the pending repaint",t=>{
  t.mock.timers.enable({apis:["setTimeout"]});
  let count=0;
  const timer=signalTimer(()=>count++);
  for(let j=0;j<5;j++)timer.update(clock(5.5),2);
  t.mock.timers.tick(499);
  assert.equal(count,0);
  t.mock.timers.tick(1);
  assert.equal(count,1);
  timer.update(clock(8),1);
  timer.update(clock(8),0);
  t.mock.timers.tick(3100);
  assert.equal(count,1);
  timer.update(clock(36.5),1);
  timer.clear();
  t.mock.timers.tick(1000);
  assert.equal(count,1);
});

test("four vehicle poles, eight lower arms, surveyed rail spacing and linked fixtures",()=>{
  const signals=view.filter(f=>f.junctionMast);
  assert.equal(signals.length,8);
  assert.equal(signals.filter(f=>f.arm>1).length,4);
  // Photo 27. The name plate ends short of the high arm. The button
  // seen in profile on the east crossing faces the footway.
  const {ne,east}=junctionMasts;
  const insetY=ne.end[1]+(ne.p[1]-ne.end[1])*ne.plateInset/get("x-sig-ne").arm;
  assert.ok(insetY>260.52 && insetY<260.76);
  assert.ok(ne.plateZ>ne.armZ && ne.plateZ<ne.height);
  assert.ok(east.button && east.buttonFace>235 && east.buttonFace<280);
  assert.ok(east.height-east.walkH>3 && east.height-east.walkH<3.5);
  for(const mast of signals){
    const cfg=junctionMasts[mast.junctionMast];
    assert.deepEqual(mast.peds,[cfg.ped]);
    toXY(mast.coords[0]).forEach((t,i)=>near(t,cfg.p[i]));
    if(cfg.end){
      const th=mast.bearing*Math.PI/180;
      near(cfg.p[0]+Math.sin(th)*mast.arm,cfg.end[0]);
      near(cfg.p[1]+Math.cos(th)*mast.arm,cfg.end[1]);
    }
  }
  assert.deepEqual(["nw","ne","sw"].map(s=>get("x-rail-"+s).coords.length),[3,4,5]);
  assert.equal(view.filter(f=>f.junctionPart==="hoop").length,4);
  assert.equal(get("x-conical-blue").coords.length,3);
  assert.equal(get("x-conical-red").coords.length,1);
  assert.equal(get("x-hydrant").junctionPart,"hydrant");
  near(toXY(get("x-hydrant").coords[0])[1],229.29);
  assert.equal(campusFixtures(view.filter(f=>f.junctionPart)).length,7);
  assert.equal(new Set(view.map(f=>f.id)).size,view.length);
  for(const id of ["stationSignal","signalWest"])assert.ok(WALK_VIEWS.some(v=>v.id===id));
});

test("each shopping street scroll carries both lights on the same side at different levels",()=>{
  const posts=view.filter(f=>f.junctionPart==="lantern");
  assert.equal(posts.length,3);
  for(const post of posts){
    const fixtures=campusFixtures([post]);
    assert.equal(fixtures.length,2);
    const [nearer,farther]=fixtures;
    const [x,y]=toXY(post.coords[0]);
    for(const light of fixtures){
      near(light.x,x);
      near(light.y,y);
      assert.ok(light.fixed && light.h>4 && light.h<post.height);
    }
    assert.ok(farther.h>nearer.h);
    assert.ok((nearer.hx-x)*(farther.hx-x)+(nearer.hy-y)*(farther.hy-y)>0);
    near(Math.hypot(nearer.hx-x,nearer.hy-y),.306);
    near(Math.hypot(farther.hx-x,farther.hy-y),.767);
  }
});

test("south crossing towards the bank has its own switch, paint, covers and work barriers",()=>{
  assert.equal(junctionMasts.south.touchFace,341);
  assert.ok(!junctionMasts.south.button && junctionMasts.sw.button);
  const road=get("rmvizb1wdkoxa"),lines=southCentre(road.coords.map(toXY));
  assert.ok(road.junctionSouth);
  assert.deepEqual(lines.map(l=>l.color),["white","yellow"]);
  assert.deepEqual(lines[0].pts.at(-1),lines[1].pts[0]);
  assert.deepEqual(get("x-stop-s").coords[1],get("x-bank-lead").coords[0]);
  const cycle=get("x-cycle-rider");
  assert.equal(riderBars(cycle.coords.map(toXY)).length,10);
  const paint=paintFeatures(view,false,clip);
  assert.equal(paint.paint.features.filter(f=>f.properties.id===cycle.id).length,10);
  for(const id of ["x-bank-cover-0","x-bank-cover-1"])assert.equal(get(id).roadInset,"ironCover");
  for(const id of ["x-bank-white","x-bank-green"])assert.equal(get(id).coords.length,6);
  const update=detailView(source.map(f=>f.id===road.id?{...f,center:"dashed"}:f));
  assert.equal(get(road.id,update).junctionSouth,undefined);
  assert.equal(get(cycle.id,update),undefined);
});

test("bank frontage is registered as a whole and moving a sign or opening preserves all edits",()=>{
  const bank=get("ok-mizuho");
  assert.ok(bank.bankSurvey);
  near(toXY(bank.coords[0])[0],163.605);
  assert.equal(bank.height,get("ok-mizuho-upper").base);
  const upper=bank.windows.filter(w=>w.bottom>5);
  assert.equal(upper.length,9);
  assert.equal(bank.windows.filter(w=>w.kind==="glass" && w.bottom<1).length,2);
  for(const [i,w] of upper.entries()){
    const [a,b]=w.coords.map(toXY);
    near(Math.hypot(a[0]-b[0],a[1]-b[1]),bankBays[i+1]-bankBays[i]);
    if(i)assert.deepEqual(upper[i-1].coords[1],w.coords[0]);
  }
  for(const [id,edit] of [
    ["ok-mizuho-banner",{z:5.71}],
    ["ok-mizuho",{windows:get("ok-mizuho",source).windows.map((w,i)=>i? w:{...w,top:3.09})}],
    ["ok-mizuho-upper",{height:13.43}]
  ]){
    const changed=detailView(source.map(f=>f.id===id?{...f,...edit}:f));
    assert.ok(!get("ok-mizuho",changed).bankSurvey);
    assert.deepEqual(get("ok-mizuho",changed).coords,get("ok-mizuho",source).coords);
    for(const [k,v] of Object.entries(edit))assert.deepEqual(get(id,changed)[k],v);
  }
});

test("concourse, platform and sales floor transfer their own light field without a second canvas",()=>{
  for(const [plan,n] of [[{hall:true},512],[{hall:true,platform:true},1024],[{market:{}},1024]]){
    const rgba=plan.rgba=new Uint8ClampedArray(4*n*n);
    prepareFloorLights([plan]);
    const clone=structuredClone(plan,{transfer:[rgba.buffer]});
    assert.equal(rgba.byteLength,0);
    const pixels=ceilingLightPixels(clone);
    assert.equal(pixels.width,n);
    assert.equal(pixels.height,n);
    assert.equal(pixels.data,clone.rgba);
    assert.equal(pixels.data.length,n*n*4);
  }
});

test("only the original editor shapes take part in the survey",()=>{
  assert.equal(JSON.stringify(source),original);
  assert.equal(junctionPlan(view),view);
  assert.equal(junctionStreet(view,offsetLine),view);
  const edits=structuredClone(source);
  get("x-sig-sw",edits).coords=[toLngLat([142.17,250.83])];
  get("x-sig-nw",edits).peds=[11,24];
  get("x-rail-sw",edits).thickness=.132;
  get("mc-point-a",edits).panels[0].zs[0]+=.15;
  get("sc-shop",edits).carves[0].top+=.37;
  get("ok-c21-step-1",edits).height=.14;
  get("cmviylc24l1tn",edits).width=4.1;
  const result=detailView(edits);
  for(const id of ["x-sig-sw","x-sig-nw"])assert.equal(get(id,result).junctionMast,undefined);
  assert.equal(get("x-ped-south",result),undefined);
  assert.equal(get("x-ped-west",result),undefined);
  assert.equal(get("x-rail-sw",result).thickness,.132);
  assert.equal(get("mc-point-a",result).pointACorner,undefined);
  assert.equal(get("mc-cycle-0",result),undefined);
  assert.equal(get("sc-shop",result).shopEntry,undefined);
  assert.equal(get("ok-c21-step-1",result).height,.14);
  assert.equal(get("ok-c21-beam-y",result).shopFlight,undefined);
  assert.equal(get("cmviylc24l1tn",result).junctionCrossing,undefined);
});

test("the telephoto view retains five stands along the rail, the door and the clear approach to the store",()=>{
  const raw=parseFeatures(data.features.filter(f=>f.type==="road" || f.type==="crosswalk" ||
    /^(ts-|tsf-|walkfilm-market-|walkfilm-store-|x-)/.test(f.id)));
  const old=JSON.stringify(raw);
  const scene=detailView(raw),item=id=>get(id,scene);
  const stands=scene.filter(f=>/^tsf-stand-/.test(f.id));
  assert.equal(stands.length,5);
  const pos=stands.map(f=>f.coords.map(toXY).reduce((m,v)=>m.map((x,i)=>x+.25*v[i]),[0,0]));
  // Reproject into S__47104041 at 746px. Avoid confusing the five
  // yellow stand centres with the pole or the four steel hoops.
  const angle=-72.2521*Math.PI/180, focal=746*.375/Math.tan(13.5905*Math.PI/360);
  for(const [i,[x,y]] of pos.entries()){
    const a=x-163.1009,b=y-249.3658;
    const u=373+focal*(a*Math.cos(angle)-b*Math.sin(angle))/(a*Math.sin(angle)+b*Math.cos(angle));
    near(u,[687,616,565,519,476][i],7);
  }
  const floor=item("ts-sales-1f");
  assert.deepEqual(floor.walls,get("ts-sales-1f",raw).walls);
  assert.deepEqual(floor.items,get("ts-sales-1f",raw).items);
  assert.equal(floor.walls[floor.junctionCanopy].auto,true);
  assert.equal(item("ts-store-e").junctionStore,"recess");
  assert.ok(item("ts-store-e").height>floor.z+floor.height);
  assert.equal(item("ts-sign").relief,"marketWelcome");
  assert.equal(item("tsf-fore-lamp").height,4.75);
  assert.equal(item("ts-photo").height,2.18);
  assert.ok(item("ts-stand").height<stands[0].height);
  const step=()=>33.4;
  const w=walkWorld({data:{buildings:[]},features:scene,groundAt:step});
  for(const p of pos)assert.ok(w.blocked(...p,step()));
  const approach=[[139.45,262.48],[120.5,256.4],[118.529,256.862],[116.544,256.63]];
  for(const path of [approach,approach.toReversed()]){
    const result=traverse(w,path,step(),.069);
    assert.ok(result.ok,JSON.stringify(result));
  }
  const keep=scene.filter(f=>f.junctionStore || f.id==="tsf-fore-lamp" || f.id==="ts-entry-canopy" ||
    f.id==="ts-sign" || f.id==="ts-photo" || f.id==="ts-stand");
  const m=buildMesh(keep,{groundAt:step,clip,pal:PALETTES.light});
  assert.ok(m.veil.pos.length>0 && m.veil.pos.every(Number.isFinite));
  const doors=buildMesh([...keep,{...floor,items:[]}],{groundAt:step,clip,pal:PALETTES.light}).doors;
  assert.equal(doors.length,floor.walls.filter(w=>w.auto).length);
  const entrance=doors.filter(d=>d.motif==="marketCanopy");
  assert.equal(entrance.length,1);
  const shut=doorLeaves(entrance,[0]),open=doorLeaves(entrance,[1]);
  assert.ok(shut.glass.pos.length && shut.solid.pos.every(Number.isFinite));
  assert.ok(open.glass.pos.some((x,i)=>Math.abs(x-shut.glass.pos[i])>.01));
  assert.equal(JSON.stringify(raw),old);
  const custom=raw.map(f=>f.id==="tsf-stand-2"?{...f,coords:f.coords.map(q=>[q[0]+.0001,q[1]])}:f);
  const edited=detailView(custom);
  for(const f of edited.filter(f=>/^tsf-stand-/.test(f.id)))assert.deepEqual(f.coords,get(f.id,custom).coords);
});

test("the three brown post caps also fit the view down the street in S__47104038",()=>{
  const yaw=-98.1317*Math.PI/180,F=1477*.375/Math.tan(17.6304*Math.PI/360);
  const loc=get("x-rail-nw").coords.map(toXY);
  for(const [i,[x,y]] of loc.entries()){
    const a=x-154.9748,b=y-261.7042;
    near(738.5+F*(a*Math.cos(yaw)-b*Math.sin(yaw))/(a*Math.sin(yaw)+b*Math.cos(yaw)),[613,822,1102][i],12);
    if(i)near(Math.hypot(loc[i-1][0]-x,loc[i-1][1]-y),.967,.026);
  }
});

test("distant shelf facings stay solid, with original instances and full models for zoom and other shops",()=>{
  const pos=storeXY(4,5),project=q=>q;
  for(const key of ["petBottle","cereal","can","snackBag","price128"]){
    const form=storePack(key,pos);
    assert.ok(form);
    assert.equal(storePack(key,[152,256]),null);
    const {vertices,indices}=packMesh(form);
    assert.ok(indices.length>=36 && indices.length<=90);
    assert.ok(indices.every(i=>i<vertices.length/10));
    for(const k of [0,1,2]){
      const axis=vertices.filter((_,i)=>i%10===k);
      assert.ok(Math.max(...axis)-Math.min(...axis)>.5);
    }
  }
  for(const key of ["apple","tokyu/column","street/lamp","station/bench","tokyu/tilt/can"])
    assert.equal(storePack(key,pos),null);
  const stock=marketStockCollection(project);
  for(const w of [.08,.12])stock.add("can",pos,34,0,[w,.09,.13],["#abcdef","#123456"]);
  const g=stock.result().chunks[0].groups[0];
  assert.equal(g.model,"can");near(g.span,.12);
  near(g.instances[4],.08);near(g.instances[18],.12);
  const cell={center:[0,0,-47],extent:[3,3,2]};
  const scale=zoom=>{
    const m=[zoom,0,0,0,0,zoom,0,0,0,0,-1,-1,0,0,0,0];
    return packLimit(m,cell,packScale(m,[1,-1],1152,756));
  };
  assert.ok(scale(1.4)>g.span && scale(8)<g.span);
  cell.center[2]=-1;
  assert.equal(scale(1.4),0);
});

test("two store trees replace a single lidar crown without duplicate trunks or promenade numbers",()=>{
  const physical=townTrees().filter(f=>f.storeCrown);
  assert.deepEqual(physical.map(f=>f.storeCrown),["open","clipped"]);
  assert.ok(!townTrees().some(f=>f.x===113.5 && Math.abs(f.y-268.8)<1e-5));
  const pair=avenueTrees().filter(f=>f.storeCrown);
  assert.deepEqual(pair.map(f=>f.id),["oky-store-open","oky-store-clipped"]);
  const models=buildVeg(pair,()=>33.4);
  assert.equal(models.trees,2);
  assert.equal(models.shadows.length,2);
  near(physical[0].ground+physical[0].h,40.31);
  near(physical[1].ground+physical[1].h,39.67);
});

test("the gate keeps a single camphor, the stair, two transoms and the original editor outlines",()=>{
  const ids=["gate-bed","ent-evergreen2","ent-plaza","hyaku-corner","hyx-gate-steps","hyx-gate-deck"];
  const extras=parseFeatures(data.features.filter(f=>ids.includes(f.id)));
  const raw=source.concat(extras),before=JSON.stringify(raw);
  const display=detailView(raw);
  const tree=get("ent-evergreen2",display),glass=get("hyaku-corner",display);
  assert.ok(tree.gateCamphor && !townTrees().some(t=>Math.hypot(t.x-133,t.y-225.3)<.1));
  const veg=buildVeg([tree],()=>34.18);
  assert.equal(veg.trees,1);
  assert.equal(veg.shadows.length,1);
  assert.ok(veg.shadows[0].limbs.length>10 && veg.shadows[0].crowns.length>60);
  assert.deepEqual(get("hyx-gate-steps",display).steps,[4]);
  const transoms=glass.members.filter(p=>p.zs[0]===p.zs[1] && p.size>.09);
  assert.equal(transoms.length,2);
  assert.deepEqual(glass.coords,get(glass.id,raw).coords);
  assert.deepEqual(glass.cuts,get(glass.id,raw).cuts);
  assert.equal(get("x-gate-return",display).paving,"gateAshlar");
  assert.equal(get("x-gate-return",display).pavingBearing,get("ent-plaza",display).pavingBearing);
  assert.equal(JSON.stringify(raw),before);
  const moved=structuredClone(raw);
  get("ent-evergreen2",moved).trunkDiameter=.57;
  get("hyaku-corner",moved).glassPitch=1.45;
  get("ent-plaza",moved).pavingBearing=175;
  const edited=detailView(moved);
  assert.equal(get("ent-evergreen2",edited).gateCamphor,undefined);
  assert.equal(get("hyaku-corner",edited).junctionGlass,undefined);
  assert.equal(get("x-gate-return",edited),undefined);
});

test("the six posts stop the walker separately and the dropped west and south kerbs stay linked",()=>{
  const w=walkWorld({data:{buildings:[]},features:view,groundAt:flat});
  const pins=get("x-gate-pins").coords.map(toXY);
  assert.equal(pins.length,6);
  for(const [i,[x,y]] of pins.entries()){
    assert.ok(w.blocked(x,y,flat()));
    if(!i)continue;
    const [X,Y]=pins[i-1];
    near(Math.hypot(X-x,Y-y),1.212);
    assert.ok(!w.blocked((x+X)/2,(y+Y)/2,flat()));
  }
  const links=get("x-tac-link-south").coords.map(toXY);
  const path=[[140.64,258.14],[142.47,249.469],...links.toReversed()];
  for(const a of [path,path.toReversed()]){
    const walk=traverse(w,a,flat(),.055);
    assert.ok(walk.ok && walk.distance>22.3 && walk.maxStep<.05);
  }
});

test("zebra count is independent of kerb truncation and utility cover cut-outs",()=>{
  const crossings=view.filter(f=>f.junctionCrossing);
  assert.equal(crossings.length,4);
  for(const f of crossings){
    const k=f.junctionCrossing;
    const bars=crosswalkBars(...f.coords.map(toXY),f.width,f.stripePitch);
    const strokes=junctionBands(bars,k);
    assert.equal(bars.length,({w:8,e:10,n:8,s:9})[k]);
    for(const stroke of strokes)assert.ok(stroke.every(p=>p.every(Number.isFinite)));
    if(k==="w"){
      assert.equal(strokes.length,10);
      assert.ok(strokes.every(p=>!pointInRing(143.38,254.65,p)));
      const span=band=>Math.hypot(band[0][0]-band[1][0],band[0][1]-band[1][1]);
      near(span(strokes[0]),1.29);
      near(span(strokes[1]),4.975);
      const gap=get("x-wear-gate").coords.map(toXY).at(-1);
      assert.ok(Math.hypot(gap[0]-143.38,gap[1]-254.65)>.51);
    }
  }
  for(const side of ["nw","ne","sw","se"]){
    const curb=get("x-kerb-"+side);
    assert.equal(curb.coords.length,2*curb.kerbRise.length);
    assert.ok(Math.min(...curb.kerbRise)<=.024 && Math.max(...curb.kerbRise)>.07);
  }
  const paint=paintFeatures(view,false,clip);
  // An unclipped generic sidewalk draws a 30 cm wide grey line through
  // the shop entrance, the bicycle wheels and the tactile T junction.
  const oldWalk=paint.surfaces.features.find(f=>f.properties.edge);
  const metres=p=>toXY(p).map(q=>Math.round(q*1000)/1000);
  const outside=oldWalk.geometry.coordinates.map(pg=>pg.map(r=>r.map(metres)));
  assert.ok(outside.length);
  for(const id of ["x-corner-se","x-carriage"]){
    const points=get(id).coords.map(metres);
    assert.deepEqual(clip.intersection(outside,[[...points,points[0]]]),[],id);
  }
  for(const f of crossings)assert.ok(paint.paint.features.some(b=>b.properties.id===f.id));
  for(const k of ["s1","s2","n1","n2","e1","e2","w1","w2"]){
    const id="x-tac-"+k;
    assert.equal(get(id).kind,"tactileWarning");
    const dot=paint.paint.features.find(b=>b.properties.id===id && b.geometry.type==="MultiPolygon");
    assert.ok([100,125].includes(dot?.geometry.coordinates.length));
  }
});

test("station guidance runs clear of the bicycle, tree wells and railings in both directions",()=>{
  const stems=view.filter(f=>f.stationCrown!=null);
  assert.equal(stems.length,3);
  assert.deepEqual(view.filter(f=>f.stationSeat).map(f=>f.id).sort(),["stn-bench-1","stn-bench-3"]);
  assert.equal(get("x-forecourt-pins").coords.length,7);
  assert.equal(get("x-accessible").coords.length,2);
  const paving=paintFeatures(view,false,clip).surfaces.features;
  const pit=paving.find(f=>f.properties.id==="stn-tree-2" && f.properties.paving==="rootBed");
  assert.ok(pointInRing(...toXY(get("stn-tree-2").coords[0]),pit.geometry.coordinates[0].map(toXY)));
  for(const id of ["stn-plaza","x-corner-ne"]){
    const stone=paving.find(s=>s.properties.id===id);
    assert.equal(stone.properties.paving,"stationSetts");
    assert.equal(stone.properties.stationNotices.length,2);
  }
  assert.equal(get("x-west-wires").coords.length,3);
  assert.equal(view.filter(f=>f.westCrown).length,8);
  assert.equal(get("x-west-marker").junctionPart,"marker");
  assert.ok(get("stn-plaza-light-1").junctionPlate);
  const obstacles=view.filter(f=>f.junctionMast || f.junctionPart || f.junctionRail || f.stationLamp ||
    f.stationCrown!=null || f.stationRail || f.stationSeat || f.stationPot || f.id?.startsWith("stn-plaza-cycle-") ||
    f.id?.startsWith("tsf-tree-") || f.id?.startsWith("mc-cycle-"));
  const w=walkWorld({data:{buildings:[]},features:obstacles,groundAt:flat});
  const {via}=JSON.parse(readFileSync(new URL("../campus-sns/campusFootpaths.json",import.meta.url)));
  const shop=[[165.32,250.54],...via["wp_mn5xzpwx/wp_mn5y0345"],[185.543,254.076]];
  for(const dy of [-.3,0,.3]){
    const line=shop.map(([x,y])=>[x,y+dy]);
    for(const dir of [line,line.toReversed()])assert.ok(traverse(w,dir,flat(),.04).ok);
  }
  for(const id of ["stn1f-tac-1","tsf-tac",...["station","east","dropoff","police","store","shop","south"].map(s=>"x-tac-link-"+s)]){
    const path=get(id).coords.map(toXY);
    for(const line of [path,path.toReversed()]){
      const walk=traverse(w,line,flat(),.043);
      assert.ok(walk.ok,id+" "+JSON.stringify(walk));
    }
  }
});

test("the yellow shop stair meets its return with headroom and a transverse arched roof",()=>{
  const shop=view.filter(f=>f.id?.startsWith("ok-c21-"));
  const beam=get("ok-c21-beam-y"), roof=get("ok-c21-awning");
  assert.ok(beam.shopFlight && beam.shopCanopy);
  assert.equal(shop.filter(f=>f.shopTread).length,16);
  const ring=beam.coords.map(toXY);
  const {at,n}=wallFrame(null,ring[0],ring[1],ringDirection(ring),0);
  const [a,b]=roof.arch.coords.map(toXY);
  assert.ok((a[0]-b[0])*n[0]+(a[1]-b[1])*n[1]>4.5);
  const w=walkWorld({data:{buildings:[]},features:shop,groundAt:flat});
  const path=[at(1,1),at(1,-3.727)];
  const ascent=traverse(w,path,flat(),.04);
  assert.ok(ascent.ok,JSON.stringify(ascent));
  near(ascent.maxStep,3.05/16);
  near(ascent.z,flat()+3.05);
  const descent=traverse(w,path.toReversed(),ascent.z,.04);
  assert.ok(descent.ok,JSON.stringify(descent));
  near(descent.z,flat());
  assert.ok(w.blocked(...at(1.75,-1.05),flat()+1));
  assert.ok(w.blocked(...at(2.5,-1.53),flat()));
});

test("the north approach has two lamps on one post and leaves the hatch clear",()=>{
  const signal=get("x-ped-north"),post=get("stn-plaza-light-1"),rail=get("stn-plaza-fence");
  const [x,y]=toXY(signal.coords[0]);
  near(x,152.615);near(y,271.073);
  // Map datum and two returns from the upper face of the low arm.
  near(33.391+junctionMasts.north.walkH+.044,37.03,.02);
  assert.ok(junctionMasts.north.height>post.height);
  const foot=toXY(rail.coords[0]);
  assert.ok(foot[1]<y-.4 && foot[0]<x);
  const lamps=campusFixtures([post]);
  assert.equal(lamps.length,2);
  assert.ok(lamps[0].hx>lamps[0].x+.66 && lamps[1].hx<lamps[1].x-1);
  assert.ok(lamps[1].h-lamps[0].h>1 && lamps[1].h<post.height);
  assert.equal(get("stn-plaza-light-2"),undefined);
  assert.equal(get("x-cover-north").roadInset,"plazaHatch");
  const w=walkWorld({data:{buildings:[]},features:view,groundAt:flat});
  const pots=[[151.511,274.246],[150.943,275.833],[151.088,277.567]];
  assert.equal(view.filter(f=>f.junctionPot).length,6);
  for(const pt of [[x,y],foot,[lamps[0].x,lamps[0].y],...pots])
    assert.ok(w.blocked(...pt,flat()),pt);
  assert.ok(!w.blocked(153.077,275.292,flat()));
  for(const [k,[px,py]] of pots.entries()){
    for(const suffix of ["","-green"]){
      const f=get("stn-planter-"+(k+1)+suffix);
      const [a,,c]=f.coords.map(toXY);
      near((a[0]+c[0])/2,px);
      near((a[1]+c[1])/2,py);
    }
    near(w.pavedHeight(px,py),33.42+(py-270)*.02474,.009);
  }
  const path=[[155.42,276.89],[155.09,273.83],[154.16,271.34],[153.67,267.78]];
  // The plaza has its own sloping granite surface, 30 cm above the
  // generic flat fixture at the starting end. Use the actual foot level.
  for(const a of [path,path.toReversed()]){
    const walk=traverse(w,a,w.pavedHeight(...a[0]),.04);
    assert.ok(walk.ok,JSON.stringify(walk));
    assert.ok(walk.distance>9.3 && walk.maxStep<.01);
    near(walk.z,w.pavedHeight(...a.at(-1)),.015);
  }
  assert.ok(!w.blocked(153.478,273.176,w.pavedHeight(153.478,273.176)));
  const turn=[[152.594,280.4],[151.906,277.312],[151.87,275.942],[152.76,274.194],
    [153.478,273.176],[153.49,270.09],[153.67,267.78]];
  for(const a of [turn,turn.toReversed()]){
    const walk=traverse(w,a,w.pavedHeight(...a[0]),.04);
    assert.ok(walk.ok && walk.distance>13 && walk.maxStep<.013,JSON.stringify(walk));
  }
  // The replacement is conditional on the intact crossing layout.
  const alone=detailView(source.filter(f=>f.id.startsWith("stn")));
  assert.equal(alone.filter(f=>f.stationLamp).length,3);
  const edited=structuredClone(source);
  const plant=get("stn-planter-1-green",edited);
  plant.coords[1]=toLngLat([154.4,273.15]);
  const custom=detailView(edited);
  assert.deepEqual(get(plant.id,custom).coords,plant.coords);
  assert.deepEqual(get("stn-planter-1",custom).coords,get("stn-planter-1",source).coords);
});

test("edited approaches keep their own markings, rail thickness and board orientation",()=>{
  const edits=structuredClone(source);
  get("ent-plaza-tactile",edits).finish="sand";
  get("stn1f-tac-1",edits).width=.64;
  get("stn-plaza-fence",edits).thickness=.116;
  get("stn-plaza-board",edits).bearing=23;
  const current=detailView(edits);
  for(const id of ["ent-plaza-tactile","stn1f-tac-1","stn-plaza-fence","stn-plaza-board"]){
    assert.notDeepEqual(get(id).coords,get(id,source).coords,id);
    assert.deepEqual(get(id,current).coords,get(id,source).coords,id);
  }
  assert.equal(get("stn-plaza-fence",current).thickness,.116);
  assert.equal(get("stn-plaza-board",current).bearing,23);
  assert.equal(get("x-tac-link-station",current),undefined);
  assert.equal(get("x-tac-link-south",current),undefined);
});

test("the silver wall uses the original vault profile and respects a different wall finish",()=>{
  const hall=get("hyaku-main"),copy={...hall,material:"stone"};
  const meshes=[hall,copy].map(f=>buildMesh([f],{groundAt:flat,clip,pal:PALETTES.light}));
  const hasMetal=m=>m.col.some((v,i)=>i%4===3 && Math.round(v*(m.col.BYTES_PER_ELEMENT===1?1:255))===Math.round(CENTENNIAL_METAL*255));
  assert.ok(hasMetal(meshes[0]));
  assert.ok(!hasMetal(meshes[1]));
  assert.deepEqual(meshes[0].pos,meshes[1].pos);
});

test("the same solid geometry carries all eight LED circuits and plaza inlays in both palettes",()=>{
  const fixtures=view.filter(f=>f.junctionMast || f.junctionPart || f.junctionRail || f.kerbRise ||
    f.junctionPlate || f.junctionPot || f.id==="x-station-arc" || f.roadInset==="plazaHatch" ||
    f.roadInset==="ringHatch" || f.roadInset==="paverHatch" ||
    f.shopEntry || f.pointACorner || f.id?.startsWith("mc-") || f.stationCrown===1 || f.id==="stn-plaza" || f.id?.startsWith("ok-c21-") || f.bankSurvey);
  const counts=[];
  for(const dark of [false,true]){
    const mesh=buildMesh(fixtures,{groundAt:flat,clip,pal:PALETTES[dark?"dark":"light"],dark});
    for(const m of [mesh,mesh.cull,mesh.glass,mesh.floors]){
      for(const a of [m.pos,m.nrm,m.col])assert.ok(a.every(Number.isFinite));
    }
    const circuits=Array(8).fill(0),lenses=Array(8).fill(0),scale=mesh.col.BYTES_PER_ELEMENT===1?1:255;
    for(let i=3;i<mesh.col.length;i+=4){
      if(Math.round(mesh.col[i]*scale)===SIGNAL_LED)circuits[Math.round(mesh.col[i-1]*scale)]++;
      if(Math.round(mesh.col[i]*scale)===SIGNAL_LENS)lenses[Math.round(mesh.col[i-1]*scale)]++;
    }
    for(const number of circuits)assert.ok(number>0);
    assert.deepEqual(lenses,[0,0,0,0,0,0,8*6,8*6]);
    assert.ok(mesh.col.some((c,k)=>k%4===3 && Math.round(c*scale)===Math.round(SIGNAL_PAINT*255)));
    // LED circles use the same tessellation for all three lenses.
    assert.equal(circuits[0],circuits[1]);
    assert.equal(circuits[1],circuits[2]);
    assert.equal(circuits[3],circuits[4]);
    assert.equal(circuits[4],circuits[5]);
    assert.ok(mesh.floors.batches.some(b=>b.finish===JUNCTION_INK));
    assert.equal(mesh.floors.batches.filter(b=>b.finish===NORTH_NOTICE).reduce((s,b)=>s+b.count,0),6);
    assert.ok(mesh.floors.batches.every(b=>typeof b.finish==="string" && b.finish.length));
    assert.ok(get("mc-sign-delivery",fixtures).pointDelivery);
    for(const buffer of [mesh,mesh.glass]){
      const pack=buffer.col.BYTES_PER_ELEMENT===1?1:255;
      for(let k=3;k<buffer.col.length;k+=12){
        const v=buffer.col;
        if(v[k]===v[k+4] && v[k+4]===v[k+8])continue;
        // The shop windows deliberately interpolate these two adjacent
        // endpoints within one shader. Other identifiers must not mix.
        for(const t of [k,k+4,k+8])
          assert.ok([SILL_LIGHT,HEAD_LIGHT].some(c=>Math.round(c*255)===Math.round(v[t]*pack)),"one material per triangle");
      }
    }
    // One sheet, seven separate planes: advertising print, two small
    // door notices and four menu faces behind the glass.
    const sheet=mesh.floors.batches.filter(b=>b.finish===POINT_A_PAPER);
    assert.equal(sheet.length,1);
    assert.equal(sheet[0].count,7*6);
    const uvs=mesh.floors.uv.subarray(2*sheet[0].first,2*(sheet[0].first+sheet[0].count));
    assert.equal(uvs.length,7*12);
    assert.ok(uvs.every(u=>u>0 && u<1));
    // Facing the plaza, slightly west of north. Packed world Y is south.
    const norm=mesh.floors.nrm.slice(sheet[0].first*3,sheet[0].first*3+3);
    assert.ok(norm[0]<0 && norm[1]<0 && Math.abs(norm[1])>4*Math.abs(norm[0]));
    for(const name of ["stationCourt","stationNotice","rootBed"])
      assert.ok(mesh.floors.batches.some(b=>b.finish==="paving/"+name),name);
    counts.push(circuits);
  }
  assert.deepEqual(counts[0],counts[1]);
});

test("the shop branch follows the return strip and the first bicycle extends beyond the chamfer",()=>{
  const [a,b]=get("x-tac-link-shop").coords.map(toXY);
  near(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,15.5,.2);
  near(a[1],244.92,.02);
  const [l,r]=get("x-tac-end-shop").coords.map(toXY);
  near((l[1]+r[1])/2,245.55,.03);
  const cycles=[0,1,2].map(i=>get("mc-cycle-"+i));
  assert.deepEqual(cycles.map(c=>c.streetFixture),["southMini","southMini","southCross"]);
  assert.deepEqual(cycles.map(c=>c.pointBasket),[true,true,false]);
  const [first,second]=cycles.map(c=>toXY(c.groundRef));
  near(first[1],246.54,.03);
  near(second[1],244.81,.03);
  const w=walkWorld({data:{buildings:[]},features:cycles,groundAt:flat});
  for(const [x,y] of [first,second])assert.ok(w.blocked(x,y,flat()));
  assert.ok(traverse(w,[l,r],flat(),.03).ok);
  assert.ok(traverse(w,[[162.17,243.05],[162.28,246.31],[162.72,248.22]],flat(),.03).ok);
  const route=JSON.parse(readFileSync(new URL("../campus-sns/campusFootpaths.json",import.meta.url)));
  const bend=route.via["wp_mmao87yv/rest_mcd"];
  const old=[[162.12,246.87],[163.65,248.15],[164.86,248.24],[167.397,248.664]];
  assert.ok(!traverse(w,old,flat(),.03).ok,"the old shortcut overlaps the front wheel");
  for(const [dx,dy] of [[0,0],[.30,0],[0,-.30],[.20,-.20],[-.30,0],[0,.30]]){
    const line=[old[0],...bend].map(([x,y])=>[x+dx,y+dy]).concat([old.at(-1)]);
    for(const t of [line,line.toReversed()])assert.ok(traverse(w,t,flat(),.03).ok);
  }
});

test("the station start faces along the actual east crossing and walks through both kerbs",()=>{
  const [x,y,yaw]=WALK_VIEWS.find(v=>v.id==="stationSignal").walk;
  const a=yaw*Math.PI/180,dx=Math.sin(a),dy=Math.cos(a);
  const zebra=view.find(f=>f.junctionCrossing==="e");
  // Test the rendered stripe axis, including the survey correction, at both ends.
  for(const [u,v] of zebra.coords.map(toXY)){
    assert.ok((u-x)*dx+(v-y)*dy>0);
    assert.ok(Math.abs((u-x)*dy-(v-y)*dx)<.32,"forward movement is near the centre line");
  }
  const w=walkWorld({data:{buildings:[]},features:view,groundAt:flat});
  for(const offset of [-.30,0,.30]){
    const path=[0,18.3].map(t=>[x+t*dx+offset*dy,y+t*dy-offset*dx]);
    for(const direction of [path,path.toReversed()]){
      assert.ok(traverse(w,direction,flat(),.05).ok,direction.join(" to "));
    }
  }
});

test("four footways remain open, poles and rails stop the capsule, actual treads alone can be climbed",()=>{
  const features=view.filter(f=>f.junctionMast || f.junctionPart || f.junctionRail ||
    f.pointACorner || f.shopEntry || f.id?.startsWith("mc-cycle-"));
  const w=walkWorld({data:{buildings:[]},features,groundAt:flat});
  for(const [x,y,X,Y] of [[144.4,249.15,142.37,258.23],[164.72,250.95,163.27,263.1],
    [150.47,242.47,160.94,245.16],[144.05,264.19,153.92,267.99]]){
    const path=[[x,y],[X,Y]];
    for(const direction of [path,path.toReversed()])assert.ok(traverse(w,direction,flat(),.064).ok,direction.join(" to "));
  }
  for(const f of features.filter(t=>t.junctionMast))assert.ok(w.blocked(...toXY(f.coords[0]),flat()),f.id);
  for(const id of ["x-rail-nw","x-rail-sw","x-rail-ne","x-green-0","x-hoop-2","x-bank-white","x-bank-green"]){
    const [a,b]=get(id).coords.map(toXY);
    assert.ok(w.blocked((a[0]+b[0])/2,(a[1]+b[1])/2,flat()),id);
  }
  const run=[[162.032,237.63],[163.974,237.63]];
  const up=traverse(w,run,flat(),.045);
  assert.ok(up.ok);
  near(up.z-flat(),.608);
  near(up.maxStep,.152);
  const down=traverse(w,run.toReversed(),up.z,.046);
  assert.ok(down.ok);
  near(down.z,flat());
  let [x,y]=run[0],z=flat();
  for(let j=0;j<140;j++){
    const r=w.move(x,y,z,.08,0);
    x=r.x;y=r.y;z=r.floor?.z??z;
    assert.ok(z<flat()+.61,"cannot mount the menu display");
  }
  assert.ok(x>=163.91 && x<164.26);
});
