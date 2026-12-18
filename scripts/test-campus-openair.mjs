import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import clip from "polygon-clipping";
import { burnsGround, normalizeFeature, prepareSlope, stairsPath, toXY, toLngLat, pointInRing } from "../campus-sns/campus3dFeatures.js";
import { MarketModel } from "../campus-sns/campus3dMarketGeometry.js";
import { westGrade } from "../campus-sns/campus3dWestGrade.js";
import { buildMesh } from "../campus-sns/campus3dMesh.js";
import { dem } from "../campus-sns/campusDem.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";
import { collectSeats, SEAT_EYE, seatPick, sitPose } from "../campus-sns/campus3dSeats.js";
import { crosswalkBars } from "../campus-sns/campus3dPaint.js";
import { supports } from "../campus-sns/campus3dVergePits.js";
import { cherryBrace } from "../campus-sns/campus3dCherryBrace.js";
import { treeSeason, linkedWeather, previewWeather, weatherStep, WEATHER_CHOICES } from "../campus-sns/campus3dEnv.js";
import { campusFixtures } from "../campus-sns/campus3dLamps.js";
import { promenadeFixtures } from "../campus-sns/campus3dPromenadeFixtures.js";
import { promenadePlan, promenadeSubgrade, promenadeSurface, deckPoint } from "../campus-sns/campus3dPromenadePlan.js";
import { metalJunction } from "../campus-sns/campus3dPromenadeJunction.js";
import { reflectorSet } from "../campus-sns/campus3dWetReflections.js";
import { rainHeights, wetPavingColor, wetPlate } from "../campus-sns/campus3dRainGround.js";
import { attachTreeShade, groundCasters } from "../campus-sns/campus3dTreeShade.js";
import { shadeTiles } from "../campus-sns/campus3dShadeClient.js";
import { rainScene } from "../campus-sns/campus3dWetScene.js";
import { mistIntervals, mistExtinction } from "../campus-sns/campus3dMist.js";
import { deckUV } from "../campus-sns/campus3dPavingTiles.js";
import { fillGrain, grainNames, grainSize } from "../campus-sns/campus3dPromenadeGrain.js";
import { buildVeg } from "../campus-sns/campus3dVeg.js";

const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url))).features
  .filter(f=>/^(deck-|rd-h-(south-|lawn-w$|path-light-)|tsz-(road|cw-[23])$)/.test(f.id)).map(f=>normalizeFeature(f));
const deck=promenadePlan(raw);
const get=id=>deck.find(f=>f.id===id);

test("the west strip follows the surveyed ginkgos and seven staked saplings",()=>{
  const lawn=get("rd-h-lawn-w");
  assert.equal(lawn.westLawn.frame.length,3);
  assert.equal(lawn.westLawn.trees.length,5+7);
  assert.equal(lawn.westLawn.seats.length,2);
  const line=deck.filter(f=>f.lawnCrown);
  assert.equal(line.length,5);
  for(const tree of line) {
    assert.equal(tree.kind,"ginkgo");
    assert.ok(lawn.westLawn.trees.some(([x,y,r])=>x===tree.coords[0][0] && y===tree.coords[0][1] && r>1));
    assert.equal(tree.lawnCrown.radii.length,3);
    assert.equal(tree.lawnCrown.lower.length,8);
    assert.ok(tree.lawnCrown.radii.every(row=>row.length===8 && Math.max(...row)<=tree.crown/2));
  }
  assert.equal(lawn.westLawn.trees.filter(p=>p[2]<1).length,7);
  const sign=get("deck-lawn-notice"),lamp=get("rd-h-path-light-5");
  for(const [item,a,o] of [[sign,54.79,-22.13],[lamp,53.22,-22.86]]) {
    const [x,y]=toXY(item.groundRef),[u,v]=deckPoint(a,o);
    approx(x,u,.02);approx(y,v,.02);
  }
  const revised=raw.map(f=>f.id===lamp.id||f.id==="deck-ginkgo-5"?{...f,height:18}:f);
  const planned=promenadePlan(revised);
  for(const id of [lamp.id,"deck-ginkgo-5"])assert.equal(planned.find(f=>f.id===id),revised.find(f=>f.id===id));
  assert.equal(planned.find(f=>f.id===lawn.id).westLawn.trees.length,4+7);
});

test("near lawn stays on the surveyed grade, tapers beside stone and never enters the walking mesh",()=>{
  const west=get("rd-h-lawn-w");
  const result=buildVeg([west],()=>33.87);
  assert.equal(result.trees,0);
  assert.equal(result.solid.count,0);
  assert.equal(result.shadows.length,0);
  const {rows,planes}=result.solid.grass;
  assert.ok(planes.byteLength>80000 && planes.byteLength<145000);
  assert.equal(rows.at(-1)*10,planes.length);
  assert.ok(rows.every((r,i)=>!i || r>=rows[i-1]));
  let empty=0;
  for(let i=0;i<planes.length;i+=10){
    const a=planes[i],d=planes[i+1];
    assert.ok(a>=5 && a<97 && d>10.67 && d<19.69);
    for(let j=0;j<4;j++){
      approx(planes[i+2+j],33.87);
      const w=planes[i+6+j];
      assert.ok(w>=0 && w<=1);
      if(w===0)empty++;
      if(a+.5*(j%2)===28 && d>=12 && d<18)assert.equal(w,0);
    }
  }
  assert.ok(empty>200);
  assert.equal(buildVeg([west],()=>NaN).solid.grass,undefined);
  assert.equal(buildVeg([west],()=>34,{include:()=>false}).solid.grass,undefined);
});

test("four distinct conifer outlines leave the recorded trunks and any manual edits intact",()=>{
  const old=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url))).features
    .filter(f=>/^w[19]-tree-[12]$/.test(f.id)).map(f=>normalizeFeature(f));
  assert.equal(old.length,4);
  const trees=promenadePlan([...raw,...old]).filter(f=>f.skylineCedar);
  assert.equal(trees.length,4);
  for(const t of trees){
    assert.deepEqual(t.coords,old.find(f=>f.id===t.id).coords);
    assert.equal(t.kind,"cedar");
    const {radii}=t.skylineCedar;
    assert.equal(radii.length,5);
    assert.ok(radii[4]<radii[2]*.3);
    approx(Math.max(...radii)*2,t.crown);
  }
  const edit={...old[0],height:14};
  assert.equal(promenadePlan([...raw,edit]).find(f=>f.id===edit.id),edit);
});

test("wet patches yield after a tile, retain the overlap and evict abandoned work",()=>{
  const h=rainHeights();
  let calls=0;
  const ground=(x,y)=>{calls++;return 33+x/256+y/1024;};
  const fill=(x,y,end=Infinity)=>h.fill(x,y,ground,()=>-Infinity,end);
  assert.equal(fill(0,0,0),false);
  assert.equal(calls,25);
  assert.equal(fill(0,0),true);
  assert.equal(calls,64*25);
  const shared=h.get(8,8);
  assert.equal(fill(0,0),true);
  assert.equal(fill(8,0),true);
  assert.equal(h.get(8,8),shared);
  assert.equal(calls,(64+8)*25);
  assert.equal(h.get(0,0),undefined);
  assert.equal(fill(80,0,0),false);
  assert.equal(h.get(8,8),undefined);
  assert.equal(fill(-8,0),true);
  assert.equal(h.get(80,0),undefined);
  h.clear();
  assert.equal(h.get(-8,0),undefined);
});

test("shade worker bounds the queue, drops old atlases and redraws stale tiles",async()=>{
  const globals=["OffscreenCanvas","Worker","ImageData","ImageBitmap"];
  const previous=globals.map(k=>Object.getOwnPropertyDescriptor(globalThis,k));
  const messages=[],pages=[];
  let worker,stopped=false,tiles;
  try {
    globalThis.ImageBitmap=class {};
    globalThis.ImageData=class {
      constructor(width,height){this.width=width;this.height=height;this.data=new Uint8ClampedArray(4*width*height);}
    };
    globalThis.OffscreenCanvas=class {};
    globalThis.Worker=class {
      constructor(){worker=this;}
      postMessage(data){messages.push(data);}
      terminate(){stopped=true;}
    };
    tiles=shadeTiles(atlas=>pages.push(atlas));
    const send=data=>worker.onmessage({data});
    const scene={trees:[],blocks:[]};
    const frame=version=>({version,projection:"June",direct:.7,sun:{strength:0}});
    tiles.setFrame(frame(1),scene);
    assert.equal(messages.shift().scene,scene);
    const req=signal=>tiles.request("test://16/1/2",signal);
    const abort=new AbortController();
    const waiting=[req(),req(),req(),req(),req()];
    const rejected=assert.rejects(req(abort.signal),{name:"AbortError"});
    abort.abort();
    assert.deepEqual(messages.splice(0).map(m=>m.id),[1,2,3,4]);
    tiles.setFrame(frame(2),scene);
    assert.equal(messages.shift().scene,null);
    send({version:1,atlas:"late"});
    send({version:2,atlas:"current"});
    assert.deepEqual(pages,["current"]);
    for(let id=1;id<=4;id++)send({id,image:null});
    assert.deepEqual(messages.splice(0).map(m=>m.id),[5,1,2,3]);
    for(const id of [5,1,2,3,4])send({id,image:new ImageData(id+1,2)});
    assert.deepEqual((await Promise.all(waiting)).map(i=>i.width),[2,3,4,5,6]);
    await rejected;
    const local=req();
    send({error:"lost canvas"});
    assert.equal((await local).width,1);
    assert.equal(stopped,true);
    tiles.close();
    await assert.rejects(req(),{name:"AbortError"});
  } finally {
    tiles?.close();
    globals.forEach((key,i)=>{
      if(previous[i])Object.defineProperty(globalThis,key,previous[i]);
      else delete globalThis[key];
    });
  }
});

test("clouds reuse projected branches, clock, season and canopy edits invalidate them",async()=>{
  let version=0, reads=0, opacity, protocol, remove;
  const map={
    addLayer(){}, addSource(){}, once(_,cb){ remove=cb; },
    setPaintProperty(id,key,value){opacity=value;},
    getSource(){return {setTiles(){version++;}};},
  };
  const ml={addProtocol(_,p){protocol=p;},removeProtocol(){}};
  const shade=attachTreeShade(map,ml,{w:139,s:35,e:140,n:36});
  const scene=[{x:1,y:2,h:5,get spread(){reads++;return 2;},species:"cherry"}];
  const sky=(cloud,azimuth=132,doy=185)=>shade.setEnv({
    sun:{azimuth,elevation:43},weather:{cloud},doy
  });
  shade.setScene(scene);
  sky(0);
  const initial=opacity;
  sky(.23);
  assert.ok(opacity<initial);
  assert.equal(version,1);
  sky(.92);
  assert.equal(version,2);
  assert.equal(reads,1);
  sky(.92,150);
  sky(.92,150,325);
  shade.setScene(scene);
  assert.equal(reads,4);
  const controller=new AbortController();
  const job=protocol({url:"campusshade://17/1/2"},controller);
  controller.abort();
  await assert.rejects(job,{name:"AbortError"});
  const pending=protocol({url:"campusshade://17/1/2"});
  remove();
  await assert.rejects(pending,{name:"AbortError"});
});

test("the two cradles, the low limb and the portable marker leave the tactile route clear",()=>{
  const tree=get("deck-cherry-e1");
  assert.deepEqual(deck.filter(f=>f.promenade?.braced).map(f=>f.id),[tree.id]);
  const {limb,timbers,cords}=cherryBrace(toXY(tree.coords[0]),34.3);
  const saddles=timbers.filter(t=>t.cut);
  assert.equal(saddles.length,2);
  const world=walkWorld({data:{buildings:[]},features:deck,groundAt:()=>34.3});
  for(const q of [...limb,...cords,...timbers.map(t=>t.points[0])]){
    assert.ok(world.blocked(q[0],q[1],34.3),String(q));
  }
  assert.ok(world.blocked(...deckPoint(44.62,3.19),34.3));
  for(let i=0;i<=120;i++) {
    const a=40+i*.1;
    assert.ok(!world.blocked(...deckPoint(a,-1.86),34.3),"tactile lane "+a);
    assert.ok(!world.blocked(...deckPoint(a,1.85),34.3),"beside branch "+a);
  }
  const up=limb[10];
  assert.ok(!world.blocked(up[0],up[1],37.8));
});
test("fog depth bands attenuate the view with range, without clouding the default sky",()=>{
  for(const w of ["","clear","afterRain","rain"])assert.equal(mistExtinction(previewWeather(w)),0);
  const fog=mistExtinction(previewWeather("fog")),snow=mistExtinction(previewWeather("snow"));
  assert.ok(fog>snow && snow>0);
  for(const n of [9,14]){
    const layers=mistIntervals(fog,n);
    assert.equal(layers.length,n);
    let far=Infinity,T=1;
    for(const [a,opacity] of layers){
      const depth=-Math.log(a*(1-opacity/2))/fog;
      assert.ok(depth>0 && depth<far && opacity>0 && opacity<1);
      T*=1-opacity;far=depth;
    }
    assert.ok(Math.abs(T-Math.exp(-270*fog))<1e-7);
  }
});
const approx=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,`${a} differs from ${b}`);

test("the diagonal comb has four open ribs on either side of the yellow crossing",()=>{
  const sw=get("deck-tactile-sw"), ne=get("deck-tactile-ne");
  assert.equal(sw.finish,"deckYellow");
  assert.equal(ne.finish,"deckYellow");
  const [x,y]=sw.promenadeGuide.origin;
  const [u,v]=sw.promenadeGuide.axis;
  const corners=[],dots=[];
  metalJunction({
    prism(l,r,base,tops){
      approx(tops[0]-base[0],.007);
      approx(Math.hypot(l[0][0]-r[0][0],l[0][1]-r[0][1]),.024);
      const a=(l[0][0]+r[0][0])/2-x,b=(l[0][1]+r[0][1])/2-y;
      const s=a*u+b*v,o=a*v-b*u;
      corners.push([o,Math.round((s-.824*o)/Math.hypot(1,.824)*1000)]);
    },
    polygon([cap]){dots.push(cap);},quad(){},
  },sw.promenadeGuide,34.306,{});
  for(const side of [-1,1]){
    assert.deepEqual([...new Set(corners.filter(([o])=>o*side>0).map(q=>q[1]))],[-90,-30,30,90]);
    assert.ok(dots.some(([[a,b]])=>((a-x)*v-(b-y)*u)*side>.17));
  }
  // The main-building session changes the approach before the junction
  // is evaluated. Keep its new endpoint and find the straight by position.
  const first=toLngLat(deckPoint(-1,-3.71));
  const approach=raw.map(f=>f.id!=="deck-tactile-1"? f:{...f,coords:[first,...f.coords.slice(2)]});
  const next=promenadePlan(approach);
  const trunk=next.find(f=>f.id==="deck-tactile-1");
  assert.deepEqual(trunk.coords[0],first);
  assert.deepEqual(trunk.coords[1],get(trunk.id).coords[2]);
  const moved=raw.map(f=>f.id==="deck-ramp-s2"?{...f,width:3.8}:f);
  assert.equal(promenadePlan(moved).find(f=>f.id===sw.id).promenadeGuide,undefined);
});

test("the ochre ribs continue in stone onto the landing with a common tangent",()=>{
  const spur=get("deck-tactile-sw"), foot=get("rd-h-south-tactile");
  assert.equal(foot.finish,"stone");
  assert.deepEqual(foot.coords[0],spur.coords[1]);
  const [x,y]=toXY(spur.coords[0]),[u,v]=toXY(foot.coords[0]);
  for(const ll of [foot.coords[1],...get("rd-h-south-warning").coords]){
    const [a,b]=toXY(ll);
    approx(((a-u)*(v-y)-(b-v)*(u-x))/Math.hypot(v-y,u-x),0,.0001);
  }
  assert.deepEqual(get("rd-h-south-edge-1-1").coords[0],get("deck-s2-w").coords[0]);
  const original=raw.find(f=>f.id===foot.id);
  const moved={...original,coords:[toLngLat(deckPoint(31.8,-19.4)),...original.coords.slice(1)]};
  assert.ok(promenadePlan(raw.map(f=>f.id===foot.id?moved:f)).includes(moved));
});

test("the drain pipe, ramp terrain and plank edges follow the same skew line",()=>{
  const f=get("deck-ramp-s2"), sl=prepareSlope({...f,fixedHeights:[34.3,33.72]},()=>33.6);
  const [x,y]=toXY(get("deck-pipe-s2").coords[0]);
  const [u,v]=deckPoint(46.96-.824*10.9,-10.9);
  approx(Math.hypot(x-u,y-v),.082,.003);
  const boards=get("deck-s2-w").coords.map(toXY);
  for(let i=1;i<87;i++){
    const o=-10.624-i*.1;
    for(const a of [47.01,48.34,50.91]){
      const p=deckPoint(a+.824*o,o);
      assert.ok(pointInRing(...p,boards));
      approx(sl.burn(...p,33.6),34.3-.58*i*.1/8.776,.002);
    }
  }
});

test("the diagonal corner of the first east seat clears the guide at actual step height",()=>{
  const seat=get("deck-bench-e1");
  assert.equal(seat.coords.length,6);
  assert.deepEqual(seat.coords[0],seat.coords.at(-1));
  const world=walkWorld({data:{buildings:[]},features:deck,groundAt:()=>34.3});
  for(let i=-8;i<=210;i++){
    const o=i*.05;
    const a=o<4.61 ? 48.34+.824*o : 52.13872+(58.24-52.13872)*(o-4.61)/5.96;
    for(const side of [-.18,0,.18]){
      const p=deckPoint(a+side,o);
      approx(world.floorBelow(...p,34.9).z,34.3);
      assert.ok(!world.blocked(...p,34.3));
    }
  }
  const corner=toXY(seat.coords[1]);
  approx(world.floorBelow(...corner,34.9).z,34.72);
});

test("the local plan leaves the editor source and later hand edits intact",()=>{
  assert.notEqual(deck,raw);
  assert.equal(raw.some(f=>f.id.startsWith("deck-row-lamp-")),false);
  assert.deepEqual(promenadePlan(deck),deck);
  assert.equal(new Set(deck.map(f=>f.id)).size,deck.length);
  const tree=raw.find(f=>f.id==="deck-cherry-e8"),custom={...tree,height:17};
  const edited=promenadePlan(raw.map(f=>f===tree?custom:f));
  assert.equal(edited.find(f=>f.id===tree.id),custom);
  const detached=[tree];
  assert.equal(promenadePlan(detached),detached);
});

test("both ends of the north fascia, signs, seats and cases retain their distinct counts",()=>{
  assert.equal(get("deck-xrail-ne-end").crosses,6);
  assert.equal(get("deck-xrail-ne-end").paired,true);
  assert.deepEqual(get("deck-ground").faces.filter(f=>f?.piers).map(f=>f.piers),[9,7]);
  assert.equal(deck.filter(f=>f.id.startsWith("deck-verge-case-")).length,12);
  assert.equal(deck.filter(f=>/^deck-bench-[we][1-8]$/.test(f.id)).length,16);
  const sign=get("deck-sign-east"),face=get("deck-xrail-ne");
  approx(sign.bearing,277.9);
  assert.ok(sign.z>=.1 && sign.z+sign.height<face.height);
  const r=toXY(face.coords[0]),s=toXY(sign.coords[0]);
  approx(Math.hypot(s[0]-r[0],s[1]-r[1]),.6,.01);
  assert.equal(deck.filter(f=>f.promenade).length,16);
  assert.ok(get("deck-cherry-e2").height<get("deck-cherry-e8").height-4);
});

test("disc lamps follow cap returns, with one light per post and no lamp in a tree well",()=>{
  const row=deck.filter(f=>f.streetFixture==="deckSaucer" && f.id.startsWith("deck-row-lamp-"));
  assert.equal(row.length,10);
  const lights=campusFixtures(row);
  assert.equal(lights.length,row.length);
  const shadows=groundCasters(row);
  assert.equal(shadows.filter(s=>s.xy.length===12 && s.fine).length,row.length);
  assert.ok(shadows.flatMap(s=>s.xy).flat().every(Number.isFinite));
  for(const [ix,a,o] of [[0,112.6,5],[1,112.58,-5.89],[2,95.26,4.95],[3,95.27,-5.88],[4,80.95,5.09],[5,80.84,-5.83],[6,64.58,5.05],[7,64.40,-5.78]]){
    const [x,y]=deckPoint(a,o),lamp=lights[ix];
    approx(lamp.hx,x);approx(lamp.hy,y);
    assert.ok(lamp.h>2.5 && lamp.h<row[ix].height);
    for(const f of deck.filter(f=>f.promenade)){
      const [u,v]=toXY(f.coords[0]);
      assert.ok(Math.hypot(x-u,y-v)>2.7);
    }
  }
  const south=deck.filter(f=>f.streetFixture==="deckSaucer" && f.id.startsWith("deck-disc-lamp-"));
  assert.equal(south.length,4);
  const first=campusFixtures(south)[0];
  const [x,y]=deckPoint(7.95,-5.62);
  approx(first.hx,x);approx(first.hy,y);approx(first.h,2.644);
  const [[,,height],draw]=promenadeFixtures.deckSaucer;
  for(const detail of [false,true]){
    const rods=[],rings=[];
    draw({detail,tube:points=>rods.push(points),turned:(x,y,profile,mat)=>rings.push({profile,mat})});
    assert.equal(rods.length,3);
    // The reflector must not glow before dusk. The point light sits
    // below the reflector and above the end of the full-width post.
    assert.equal(rings.some(r=>r.mat.startsWith("lit:")),false);
    const z=first.h*height/south[0].height;
    for(const rod of rods){
      assert.ok(rod[0][2]<z-.16 && rod.at(-1)[2]>z);
      assert.ok(Math.hypot(...rod.at(-1).slice(0,2))>.15);
    }
    approx(Math.max(...rings.flatMap(r=>r.profile.map(v=>v[0]))),height);
  }
});

test("single flags, three-piece groups and the clipped end all stop before the deck",()=>{
  const a=deck.filter(f=>f.lawnFlag==="single");
  const b=deck.filter(f=>f.lawnFlag==="triple");
  assert.equal(a.length,13);
  assert.equal(b.length,30);
  const middle=f=>f.coords.map(toXY).reduce(([a,b],[x,y])=>[a+x/f.coords.length,b+y/f.coords.length],[0,0]);
  const [x,y]=middle(get("deck-slab-a1"));
  const [u,v]=middle(get("deck-slab-a13"));
  approx(Math.hypot(u-x,v-y)/12,.578,.002);
  const ramp=get("deck-s1-w").coords.map(toXY);
  for(const f of b) {
    assert.ok(!clip.intersection([f.coords.map(toXY)],[ramp]).length,f.id);
    assert.ok(f.coords.length>=3);
  }
  assert.ok(get("deck-slab-b10-part3").coords.length<8);
  assert.equal(deck.filter(f=>f.lawnFlag==="walk").length,4);
  for(const f of [get("deck-slab-a2"),get("deck-slab-b8")]) {
    const edited=raw.map(v=>v.id===f.id?{...v,stoneLip:.05}:v);
    const updated=promenadePlan(edited);
    assert.equal(updated.find(v=>v.id===f.id).stoneLip,.05);
    assert.ok(!updated.some(v=>v.lawnFlag===f.lawnFlag));
  }
});

test("two treads with nosings at each lawn entrance and three estimated risers on the road side",()=>{
  for(const id of ["lawn-a","lawn-b","e1","e2","e3"]){
    const f=get("deck-steps-"+id), lawn=id.startsWith("lawn");
    assert.equal(f.promenadeTread,lawn?"lawn":"road");
    assert.deepEqual(f.steps,[lawn?2:3]);
    assert.deepEqual(f.coords,raw.find(r=>r.id===f.id).coords);
  }
});

test("the plaque and lamp flank a passable wing stair with two exposed boards and three drops",t=>{
  const flight=get("deck-steps-wing-s"), plinth=get("deck-wing-plaque"), lamp=get("deck-wing-light");
  assert.ok(flight.wingLanding && flight.walkTreads);
  assert.deepEqual(flight.steps,[3]);
  const [light]=campusFixtures([lamp,plinth]);
  approx(light.h,.44);
  assert.equal(campusFixtures([plinth]).length,0);
  const [,build]=promenadeFixtures[plinth.streetFixture];
  for(const detail of [false,true]) {
    const m=new MarketModel(detail);
    build(m);
    const {vertices,indices}=m.finish();
    assert.ok(vertices.length>300 && vertices.every(Number.isFinite));
    assert.ok(indices.every(v=>v<vertices.length/10));
    // The top of the stone falls towards the west (local -y).
    const top=side=>Math.max(...vertices.filter((z,i)=>i%10===2 && side*vertices[i-1]>.33));
    approx(top(1)-top(-1),.14,.012);
  }
  t.mock.method(dem,"baseAt",()=>33.4);
  dem.setBurns(deck.filter(burnsGround));
  t.after(()=>dem.setBurns([]));
  const decks=dem.slopes.filter(s=>s.f.type==="stairs").map(stairsPath);
  const w=walkWorld({data:{buildings:[]},features:deck,groundAt:q=>dem.groundAt(q),
    surfaceAt:q=>dem.surfaceAt(q),decks,digs:dem.digs});
  for(const feature of [plinth,lamp])assert.ok(w.blocked(...toXY(feature.groundRef),33.81));
  for(const o of [-20.96,-20.42,-19.88])for(const dir of [1,-1]){
    let last=34.3,rises=0;
    for(let i=0;i<=160;i++){
      const xy=deckPoint(dir>0 ? 93+i/20 : 101-i/20,o);
      const z=w.floorBelow(...xy,last+.48)?.z;
      assert.ok(Number.isFinite(z) && !w.blocked(...xy,z));
      if(i && Math.abs(z-last)>.065){
        rises++;
        assert.ok((z-last)*dir>.1 && (z-last)*dir<.2,String([xy,last,z]));
      }
      last=z;
    }
    assert.equal(rises,3);
  }
  const changed=raw.map(f=>f.id===flight.id ? {...f,width:1.52} : f);
  const plan=promenadePlan(changed);
  assert.equal(plan.find(f=>f.id===flight.id).width,1.52);
  assert.ok(!plan.some(f=>f.id===plinth.id));
});

test("surveyed bare earth is local to the lawn and continuous at the upper path",()=>{
  const z=(a,o)=>westGrade.burn(...deckPoint(a,o),33.4);
  for(const [a,o] of [[5,0],[53,-7],[99,-30],[57,-73],[23,20],[77,-41],[104,-20]])
    assert.equal(z(a,o),33.4);
  // The pedestrian verge now ties into the existing carriageway
  // survey. The two strips meet before the drop to the lower lane.
  approx(z(57,-68),28.13,.025);
  approx(z(32,-68.2),28.23,.025);
  approx(z(45.6,-69),28.17,.025);
  approx(z(59.3,-69.8),28.10,.025);
  approx(z(14,-67),28.89,.025);
  for(const a of [8,20,28,30,43,53,61,67]){
    for(let d=58.05;d<70.36;d+=.05){
      assert.ok(Math.abs(z(a,-d)-z(a,.05-d))<.11);
    }
  }
  approx(z(96.6,-20.4),33.81,.04);
  approx(z(28,-46.2),29.95,.08);
  for(let i=0;i<2000;i++){
    const x=i/20,y=-11-i%545/10;
    assert.ok(Number.isFinite(z(x,y)));
    if(x>10 && x<97)assert.ok(Math.abs(z(x,-20.4)-z(x+.05,-20.4))<.011);
  }
});

test("seven young trees on each verge, a separate replacement inside a single seat, and a clear forecourt",()=>{
  const young=deck.filter(f=>f.sapling==="jindai");
  assert.equal(young.length,14);
  const [a,b]=deckPoint(0,0),[x,y]=deckPoint(1,0);
  const positions=young.map(f=>{
    const [u,v]=toXY(f.coords[0]);
    assert.ok(f.staked && f.trunkDiameter<.18 && f.height<5.2);
    return [(u-a)*(x-a)+(v-b)*(y-b),(u-a)*(y-b)-(v-b)*(x-a)];
  });
  for (const side of [-1,1]) {
    const row=positions.filter(([,o])=>o*side>13 && o*side<16).sort(([a],[b])=>a-b);
    assert.equal(row.length,7);
    assert.ok(row.every(([a],i)=>a>45 && a<96 && (!i || a-row[i-1][0]>6)));
  }
  const near=get("deck-cherry-w1");
  assert.equal(near.sapling,"replacement");
  assert.equal(near.staked,true);
  assert.ok(get("deck-bench-w1"));
  assert.equal(get("deck-bench-young"),undefined);
  assert.equal(get("deck-young-deck"),undefined);
  assert.equal(deck.filter(f=>f.style==="cantilever").length,2);
  const state=(day,sapling)=>treeSeason({species:"cherry",promenade:true,sapling},day);
  assert.ok(state(309,"jindai").leaf<state(309).leaf*.2);
  assert.ok(state(185,"jindai").leaf>.9);
  assert.ok(state(90,"jindai").bloom>.7);
  const moved={...raw.find(f=>f.id==="deck-lawn-bench-4"),height:.47};
  assert.ok(promenadePlan(raw.map(f=>f.id===moved.id?moved:f)).includes(moved));
});

test("only the rendered DEM recedes under each ramp, rain still follows the walking surface",()=>{
  for(const f of deck.filter(f=>f.type==="slope"&&f.material==="wood")){
    const sl=prepareSlope({...f,fixedHeights:[34.3,33.87]},()=>33.6);
    const rain=promenadeSurface([sl]),terrain=promenadeSubgrade(sl);
    const [[x0,y0],[x1,y1]]=sl.xy;
    const pos=t=>{
      const d=(sl.cv[0]*(1-t)+sl.cv[1]*t)/sl.cum[1];
      return [x0+(x1-x0)*t-(y1-y0)*d,y0+(y1-y0)*t+(x1-x0)*d];
    };
    for(const t of [.05,.42,.74]){
      const xy=pos(t);
      const foot=sl.burn(...xy,33.6);
      approx(foot,34.3-.43*t);
      approx(rain(...xy),foot);
      assert.ok(terrain.burn(...xy,33.6)<foot-.02,f.id);
    }
    const outside=[x0+22,y0+28];
    approx(terrain.burn(...outside,33.6),33.6);
    assert.equal(rain(...outside),null);
    if(f.id==="deck-ramp-s2"){
      const [x,y]=pos(.34),side=sl.hwv[0]-.17;
      const q=[x-(y1-y0)*side/sl.cum[1],y+(x1-x0)*side/sl.cum[1]];
      const ground=terrain.burn(...q,33.81);
      assert.ok(ground<=33.81 && ground>33.78);
      approx(rain(...q),34.3-.43*.34);
    }
    const other={...sl,f:{...f,id:"unrelated"}};
    assert.equal(promenadeSubgrade(other),other);
  }
});

test("both oblique crossings remain walkable while the stakes and trunks are solid",()=>{
  const all=deck.filter(f=>f.type==="tree" || f.type==="building" || f.type==="wall");
  const world=walkWorld({data:{buildings:[]},features:all,groundAt:()=>33.9});
  assert.equal(deck.filter(f=>f.vergePit).length,7);
  assert.equal(deck.filter(f=>/^deck-young-\d+-soil$/.test(f.id)).length,7);
  for(const f of deck.filter(f=>f.vergePit)){
    const center=toXY(f.coords[0]);
    for (const [foot,top] of supports(center,f.stakeSide)) {
      assert.ok(world.blocked(...foot,33.9));
      assert.ok(world.blocked(...top,33.9));
      const outward=foot.map((v,i)=>v+(v-center[i])*.38);
      assert.ok(world.blocked(...outward,33.9));
      assert.ok(!world.blocked(...outward,35.45));
    }
  }
  for(const [name,n] of [["tsz-cw-2",7],["tsz-cw-3",8]]){
    const f=get(name),[a,b]=f.coords.map(toXY);
    assert.equal(crosswalkBars(a,b,f.width).length,n);
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const normal=[(a[1]-b[1])/len,(b[0]-a[0])/len];
    for(let i=0;i<=50;i++){
      for(const side of [-.62,0,.62]){
        const p=a.map((v,j)=>v+(b[j]-v)*i/50+normal[j]*side);
        assert.equal(world.blocked(...p,33.9),false,name+" step "+i);
      }
    }
  }
  assert.equal(get("deck-side-e3").boards[1],97.9);
  assert.equal(get("deck-s1-w").boards[1],146.3);
});

test("explicit scenarios cannot be mistaken for observations or leak stale rain and snow",()=>{
  for(const key of WEATHER_CHOICES){
    assert.equal(linkedWeather("?campusWeather="+key),key);
    const w=previewWeather(key);
    assert.equal(w.src,"manual");
    assert.equal(w.thunder,false);
  }
  for(const key of ["", "constructor", "__proto__", "storm", "telemetry"]){
    assert.equal(linkedWeather("?campusWeather="+key),"");
    assert.equal(previewWeather(key).src,"unknown");
  }
  const wet=previewWeather("afterRain");
  assert.equal(wet.rain,0);
  assert.ok(wet.wet>.5);
  const start=wet.wet;
  weatherStep(wet,100);weatherStep(wet,3600100);
  assert.ok(wet.wet>0 && wet.wet<start);
  assert.ok(previewWeather("snow").snowCover>.4);
  const clear=previewWeather("clear");
  assert.equal(clear.wet,0);assert.equal(clear.snowCover,0);
});

test("reflections follow nearby lamps and seasonal foliage, then clear when walking away",()=>{
  const s=reflectorSet();
  const trees=[{x:2,y:1,h:11,spread:8,radius:.41,base:34.3,species:"cherry",promenade:true}];
  s.setTrees(trees);
  const lights=campusFixtures(deck.filter(f=>f.streetFixture==="deckSaucer"));
  s.setLights([{...lights[0],hx:1,hy:3}],()=>34.3);
  assert.equal(s.update([0,0],185),true);
  assert.equal(s.update([0,.1],185),false);
  approx(s.stems[0],2);approx(s.stems[1],1);
  assert.ok(s.stems.includes(3));
  const summer=s.tops[2];
  assert.equal(s.update([0,0],312),true);
  assert.ok(s.tops[2]<summer && s.tops[2]>0);
  s.update([200,100],312);
  assert.ok(s.stems.every(v=>v===0) && s.tops.every(v=>v===0));
  assert.ok(treeSeason(trees[0],94).bloom>.3);
});

test("synthetic surfaces have reproducible grain and distinguish rain along and across the walk",()=>{
  for(const name of grainNames){
    const size=grainSize(name),file=readFileSync(new URL("../public/map-3d/paving/openair/"+name+".png",import.meta.url));
    assert.equal(file.readUInt32BE(16),size);assert.equal(file.readUInt32BE(20),size);
  }
  const g=Buffer.alloc(4*grainSize("rootBed")**2),h=Buffer.alloc(g.length);
  fillGrain("rootBed",g);fillGrain("rootBed",h);assert.deepEqual(g,h);
  assert.ok(new Set(g.filter((_,i)=>i%4===3)).size>12);
  const board={paving:"deckTimber",pavingBoardWidth:.12,pavingBearing:97.9};
  assert.notEqual(wetPavingColor(board),wetPavingColor({...board,pavingBearing:7.9}));
  assert.equal(wetPavingColor(board),wetPavingColor({...board,pavingBearing:277.9}));
});

test("the two lawn seats keep the same height from the raised deck and from either turf side",()=>{
  const f=deck.filter(f=>f.lawnSeat);
  assert.equal(f.length,2);
  assert.equal(deck.filter(f=>f.holdsWater).length,2);
  const anchors=collectSeats(f,()=>33.83);
  const patch=buildVeg(f,()=>33.83);
  assert.ok(patch.solid.count>0);
  assert.equal(patch.shoots.groups.filter(g=>g.effect==="litter").length,2);
  assert.equal(anchors.length,2);
  for(let i=0;i<f.length;i++){
    const seat=anchors[i],[x,y]=seat.c;
    approx(seat.half,.765);
    approx(seat.h,.369);
    const hollow=get(f[i].id+"-hollow");
    assert.equal(wetPavingColor(hollow),"rgb(0,0,0)");
    assert.equal(wetPavingColor({kind:"lawn",paving:"grass"}),"rgb(0,0,0)");
    const station=i?45.645:50.335;
    assert.ok(pointInRing(...deckPoint(station,-12.95),hollow.coords.map(toXY)));
    for(const [side,z] of [[1.96,34.3],[1,33.86],[-1.25,33.80]]){
      const [u,v]=deckPoint(station,-12.4+side);
      const origin=[u,v,z+1.62], dir=[x-u,y-v,seat.seat-origin[2]];
      const pick=seatPick(anchors,origin,dir.map(k=>k/Math.hypot(...dir)),z);
      assert.equal(pick?.seat,seat);
      const pose=sitPose(seat,pick.p,[u,v,z]);
      approx(pose.z+pose.eye,33.83+.369+SEAT_EYE);
      assert.ok(Math.hypot(pose.stand[0]-x,pose.stand[1]-y)>.69);
    }
  }
});

test("rain follows the deck lip, ramps and wells and matches dry plank UVs to millimetres",t=>{
  t.mock.method(dem,"baseAt",()=>33.6);
  dem.setBurns(deck.filter(burnsGround));
  t.after(()=>dem.setBurns([]));
  const {floors}=buildMesh(deck.filter(f=>f.type==="surface" || f.type==="terrace" ||
    f.type==="slope" || f.style==="treeSeat" || f.lawnSeat),{
    terraces:dem.terraces,slopes:dem.slopes,groundAt:ll=>dem.groundAt(ll),clip,
  });
  const {vertices}=wetPlate(floors.rainBoards);
  assert.equal(wetPlate(undefined),null);
  assert.ok(vertices.length>27*32 && vertices.every(Number.isFinite));
  let ramp=false,insideWell=false,onFlat=false,seatTriangles=0,narrow=0,stoneTriangles=0,wetSlats=0,wetSoil=0;
  const east7=deckPoint(98.39,6.905);
  const well=deckPoint(98.3,6.90), flat=deckPoint(95.6,8.37);
  for(let i=0;i<vertices.length;i+=27){
    const tri=[0,9,18].map(d=>[vertices[i+d],vertices[i+d+1]]);
    if(vertices[i+7]===-2) {
      wetSoil++;
      assert.equal(vertices[i+8],1);
      approx(Math.hypot(vertices[i+5],vertices[i+6]),0);
      for(const j of [i+9,i+18])approx(Math.hypot(vertices[j+5],vertices[j+6]),1);
      assert.equal(vertices[i+2],vertices[i+11]);
      assert.equal(vertices[i+2],vertices[i+20]);
      continue;
    }
    if(vertices[i+7]<0) {
      stoneTriangles++;
      approx(vertices[i+8],.56,.0001);
      // Wet geometry is a separate top on each slab, not a sheet over
      // the lawn. Never bridge the first gap between two single stones.
      assert.ok(!pointInRing(...deckPoint(28.08,-12.229),tri));
      continue;
    }
    if(vertices[i+8]<.34) {
      if(vertices[i+7]<.09) {
        approx(vertices[i+7],.06,.0001);
        wetSlats++;
        continue;
      }
      seatTriangles++;
      approx(vertices[i+2],34.72,.012);
      const onE7=Math.hypot(tri[0][0]-east7[0],tri[0][1]-east7[1])<2.5;
      if(onE7)narrow++;
      approx(vertices[i+7],onE7?.145:.16);
      continue;
    }
    if(pointInRing(...well,tri))insideWell=true;
    if(pointInRing(...flat,tri))onFlat=true;
    const sloping=Math.hypot(vertices[i+3],vertices[i+4])>.01;
    ramp ||= sloping;
    if(!sloping)approx(vertices[i+2],34.306,.01);
    const pitch=vertices[i+7];
    const options=deck.filter(f=>f.boards && Math.abs(f.boards[0]-pitch)<.0001);
    assert.ok(options.some(f=>Math.abs(deckUV(f.paving,f.boards)(toLngLat(tri[0]))[1]*12-vertices[i+6])*pitch<.002));
  }
  assert.ok(ramp && onFlat && !insideWell);
  assert.equal(seatTriangles,(15*4+5)*2*2);
  assert.equal(wetSlats,2*12*2);
  assert.equal(wetSoil,deck.filter(f=>f.holdsWater).reduce((n,f)=>n+f.coords.length,0));
  assert.ok(stoneTriangles>600);
  assert.equal(narrow,4*2*2);
  for (const f of deck.filter(f=>f.boards)){
    const [w,yaw]=f.boards;
    const uv=deckUV(f.paving,f.boards);
    const [,g,b]=wetPavingColor({paving:f.paving,pavingBoardWidth:w,pavingBearing:yaw}).match(/\d+/g).map(Number);
    const pitch=(5+(g>>3))*.01, theta=((g%8)*256+b)*Math.PI/1800;
    approx(pitch,w);
    for (const ll of f.coords){
      const [x,y]=toXY(ll);
      const cross=.99998043*x*Math.cos(theta)-y*(1.0033152+5.65e-8*y)*Math.sin(theta);
      approx(cross,uv(ll)[1]*12*pitch,.002);
    }
  }
});

test("wet scene copies the visible main framebuffer only and frees the texture",()=>{
  const copies=[],sizes=[],viewports=[],removed=[];
  let target=null;
  const gl={
    drawingBufferWidth:920,drawingBufferHeight:690,createTexture:()=>42,
    activeTexture(){},bindTexture(){},texParameteri(){},getParameter:()=>target,
    texImage2D:(...args)=>sizes.push(args.slice(3,5)),uniform1i(){},
    uniform2f:(_,x,y)=>viewports.push([x,y]),
    copyTexSubImage2D:(...args)=>copies.push(args.slice(-2)),
    deleteTexture:t=>removed.push(t),
  };
  const scene=rainScene(gl);
  scene.capture({},true);scene.capture({},true);
  assert.deepEqual(copies,[[920,690],[920,690]]);
  assert.deepEqual(sizes,[[920,690]]);
  target={};
  scene.capture({},true);
  assert.deepEqual(viewports.at(-1),[0,0]);
  target=null;
  scene.capture({},false);
  gl.drawingBufferWidth=9999;scene.capture({},true);
  assert.equal(copies.length,2);
  gl.drawingBufferWidth=412;scene.capture({},true);
  assert.deepEqual(sizes,[[920,690],[1,1],[412,690]]);
  scene.remove();assert.deepEqual(removed,[42]);
});
