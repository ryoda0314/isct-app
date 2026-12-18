import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {detailView, parseFeatures, preparePaving, toLngLat, toXY} from "../campus-sns/campus3dFeatures.js";
import {foyerPlan, foyerPoint, foyerLocal, exhibit, honkanPortal} from "../campus-sns/campus3dHonkanFoyerPlan.js";
import {addHonkanFoyer} from "../campus-sns/campus3dHonkanFoyer.js";
import {carriagePorch,porch,pendantCentre,porchFittings} from "../campus-sns/campus3dHonkanPorchPlan.js";
import {porchPendant,porchCeiling,porchGuides,porchCornice} from "../campus-sns/campus3dHonkanPorch.js";
import {westBlocks,westAshlar} from "../campus-sns/campus3dHonkanPorchStone.js";
import {wallFrame,ringDirection} from "../campus-sns/campus3dEnvelope.js";
import {porchSigns} from "../campus-sns/campus3dHonkanPorchSigns.js";
import {Mesh} from "../campus-sns/campus3dMesh.js";
import {doorLeaves,roomDoorBlocked,stepDoors} from "../campus-sns/campus3dDoors.js";
import {mathClockMesh} from "../campus-sns/campus3dMathClock.js";
import {foyerDial,foyerHands} from "../campus-sns/campus3dHonkanClock.js";
import {entryStuds} from "../campus-sns/campus3dHonkanVestibule.js";
import {campusFixtures} from "../campus-sns/campus3dLamps.js";
import {addHonkanStairs,honkanFlight} from "../campus-sns/campus3dHonkanStairs.js";
import {stepBody,walkWorld} from "../campus-sns/campus3dWalk.js";
import {stairGeom} from "../campus-sns/campus3dInterior.js";
import {traverse} from "./ookayama/traverse.mjs";

// Keep the real floor slabs, doors, vestibules, stair openings and outer
// walls together. The section's datum is the only mocked site input.
const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
const source=parseFeatures({...raw,features:raw.features.filter(f=>f.id.startsWith("hon-"))});
const selected=detailView(source,{detail:true,level:"all"});
const at=id=>selected.find(f=>f.id===id);
const groundAt=()=>33.88;
const world=walkWorld({data:{buildings:[]},features:selected,groundAt});
const entry=at("hon-int-1f-ent"), hall=at("hon-int-1f");
const foyerZ=groundAt()+entry.z;
const firstZ=groundAt()+hall.z;
const secondZ=groundAt()+at("hon-int-2f").z;
const thirdZ=groundAt()+at("hon-int-3f").z;
const close=(a,b)=>assert.ok(Math.abs(a-b)<.002,`${a} vs ${b}`);

test("B1 wing returns, lightwells and end recesses follow edits independently",()=>{
  const basement=source.find(v=>v.id==="hon-int-b1");
  const model=at(basement.id);
  assert.ok(model.lowerWells.east && model.lowerWells.west);
  assert.equal(basement.honkanGallery,undefined);
  assert.equal(basement.lowerWells,undefined);
  const locate=(b,s,t)=>{
    const p=foyerPoint(s-37.876,t-11.505);
    const w=b.walls.find(w=>{
      const [x,y]=toXY(w.coords[0]);
      return Math.hypot(p[0]-x,p[1]-y)<.018;
    });
    assert.ok(w,"wall "+[s,t]);
    return w;
  };
  const edited=(patch,omit)=>{
    const floor=structuredClone(basement);
    patch(floor);
    const features=source.filter(f=>f.id!==omit).map(f=>f===basement?floor:f);
    return detailView(features,{detail:true,level:"all"}).find(f=>f.id===basement.id);
  };
  // Newly drawn entrance in the long painted wall: do not put a
  // continuous lining over it. Keep the other side of the stair.
  const split=edited(b=>locate(b,60.983,3.509).doors=[[.16,1.28,"right"]]);
  assert.ok(!split.honkanGallery.east && split.honkanGallery.west);
  assert.deepEqual(locate(split,60.983,3.509).doors,[[.16,1.28,"right"]]);
  assert.ok(!split.items.some(i=>i.galleryPanel==="lining"));
  const west=edited(b=>locate(b,18.93,3.53).doors=[[.12,1.37,"right"]]);
  assert.ok(!west.honkanGallery.west && west.honkanGallery.east);
  const changed=edited(b=>locate(b,81.618,2.952).t=.19);
  assert.equal(locate(changed,81.618,2.952).t,.19);
  assert.equal(changed.honkanGallery.casings.length,model.honkanGallery.casings.length-1);
  const without=edited(()=>{},"hon-dry-front-e-wall");
  assert.ok(without.lowerWells.west && !without.lowerWells.east);
  const stair=edited(b=>locate(b,54.768,3.945).h=2);
  assert.ok(stair.lowerWest && !stair.lowerEast && !stair.honkanGallery.east);
  assert.deepEqual(locate(basement,18.93,3.53).doors,[[0,2.02,"right"]]);
});

test("one lightwell window aperture in both shell and floor, with independent edited sashes",()=>{
  const shellIds=["hon-wing-10","hon-wing-17","hon-wing-31","hon-wing-35"];
  const apertures=shellIds.flatMap(id=>at(id).windows.filter(w=>w.kind==="opening" && w.top<0));
  const f=at("hon-int-b1");
  assert.equal(apertures.length,17);
  for(const {s,w,z,Z} of f.honkanGallery.wins){
    const pane=apertures.find(q=>{
      const [u,v]=q.coords.map(p=>foyerLocal(toXY(p))[0]+37.876);
      return Math.abs((u+v)/2-s)<.008 && Math.abs(v-u-w)<.008;
    });
    assert.ok(pane,"opening "+s);
    close(pane.bottom,f.z+z);
    close(pane.top,f.z+Z);
  }
  const east=source.find(f=>f.id==="hon-wing-31");
  const stock=east.windows.filter(w=>w.bottom===-2.08);
  assert.equal(stock.length,2);
  const custom={...east,windows:east.windows.map(w=>w===stock[0]?{...w,bottom:-1.654}:w)};
  const v=detailView(source.map(q=>q===east?custom:q),{detail:true});
  const result=v.find(q=>q.id===east.id);
  assert.ok(result.windows.some(w=>w.kind==="glass" && w.bottom===-1.654));
  assert.equal(result.windows.filter(w=>w.kind==="opening" && w.top<0).length,1);
  assert.ok(east.windows.every(w=>w.bottom!==-1.654));
});

test("the hall survey overlays the editable plan once",()=>{
  for(const f of [entry,hall]){
    const original=source.find(s=>s.id===f.id);
    assert.equal(original.foyer,undefined);
    assert.equal(original.items.some(i=>i.foyerStyle),false);
    assert.equal(f.foyer,true);
    assert.equal(foyerPlan(f,toXY,toLngLat),f);
  }
  assert.equal(entry.items.filter(i=>i.foyerStyle==="leaf").length,6);
  assert.equal(entry.items.filter(i=>i.foyerStyle==="foyerCabinet").length,2);
  assert.equal(hall.items.filter(i=>i.foyerStyle==="foyerLabel").length,1);
  const label=hall.items.find(i=>i.foyerStyle==="foyerLabel");
  assert.ok(label.coords.every(q=>{
    const [s,t]=foyerLocal(toXY(q));
    return s>exhibit.halfPaneRun && s<exhibit.halfRail && t<exhibit.front;
  }));
  assert.equal(hall.items.filter(it=>it.foyerStyle==="exhibitRail").length,3);
  close(foyerZ,34.3);
  close(firstZ,34.6);
  close(secondZ,38.6);
});

test("five lights per fanlight, aligned interior and exterior arches and six upper apertures",()=>{
  const original=source.find(f=>f.id==="hon-block-24");
  const host=at(original.id),gallery=at("hon-int-2f");
  assert.ok(entry.fittedPortal && entry.hostRef.fittedPortal && entry.porchFinish);
  assert.equal(entry.hostRef.windows,host.windows);
  assert.equal(entry.hostRef.members,host.members);
  assert.equal(host.fittedPortal,true);
  assert.equal(host.members.length,3*(1+1+4));
  const section=detailView(source,{detail:true,level:1}).find(f=>f.id===entry.id);
  assert.ok(section.fittedPortal && section.hostRef.fittedPortal);
  assert.equal(entry.items.filter(it=>it.kind==="glazedleaf" && it.z1===2.99).length,6);
  const openings=host.windows.filter(w=>w.kind==="opening" && w.bottom===entry.z);
  const arches=host.windows.filter(w=>w.panes===5 && w.arch===.91);
  const reveals=entry.walls.filter(w=>w.kind==="ext" && w.wins?.[0]?.[4]===.91);
  assert.deepEqual([openings.length,arches.length,reveals.length],[3,3,3]);
  for(let i=0;i<3;i++){
    close(openings[i].top,arches[i].bottom);
    close(arches[i].bottom,entry.z+reveals[i].z0);
    close(arches[i].top,entry.z+reveals[i].z0+reveals[i].wins[0][3]);
    close(arches[i].top,entry.z+4.61);
  }
  const high=host.windows.filter(w=>w.arch===.126);
  const backing=gallery.walls.find(w=>w.foyerClerestory);
  assert.equal(high.length,6);
  assert.equal(backing.wins.length,6);
  const x0=foyerLocal(toXY(backing.coords[0]))[0];
  for(const [l,r,b,t] of backing.wins){
    const x=x0-(l+r)/2;
    const pane=high.find(w=>Math.abs(w.coords.reduce((s,p)=>s+foyerLocal(toXY(p))[0]/2,0)-x)<.012);
    assert.ok(pane);
    close(gallery.z+backing.z0+b,pane.bottom);
    close(gallery.z+backing.z0+t,pane.top);
  }
  assert.ok(gallery.holes.some(h=>h.coords.length===4 && h.coords.slice(-2).every(p=>
    foyerLocal(toXY(p))[1]>5.65 && Math.abs(foyerLocal(toXY(p))[0])<5.03)));
  assert.equal(original.members.length,15);
  assert.equal(original.windows.filter(w=>w.arch===.86 && w.panes===4).length,3);
  assert.equal(honkanPortal(selected,toXY,toLngLat),selected);
  assert.equal(entry.items.filter(it=>it.foyerStyle==="guide").length,12);
});

test("edits to the individual door, shell or upper opening preserve all source heights",()=>{
  for(const change of [
    (host,entry)=>{entry.items.find(it=>it.kind==="glazedleaf").z1=2.72;},
    host=>{host.windows.find(w=>w.arch===.86).panes=3;},
    (host,entry,upper)=>{upper.walls.find(w=>w.wins?.some(r=>r[0]===145.94)).wins.find(r=>r[0]===145.94)[2]=1.7;}
  ]){
    const input=["hon-block-24","hon-int-1f-ent","hon-int-2f"].map(id=>structuredClone(source.find(f=>f.id===id)));
    change(...input);
    assert.equal(honkanPortal(input,toXY,toLngLat),input);
  }
});

test("the stairwell and platform extend to the wall beyond the landing window",()=>{
  for(const f of [hall,at("hon-int-2f")]){
    const beyond=(p,x)=>{
      const [s,t]=foyerLocal(toXY(p));
      return Math.abs(s-x)<.04 && Math.abs(t-2.037)<.003;
    };
    assert.ok(f.holes.some(h=>h.coords.length===4 && beyond(h.coords[2],15.98) && beyond(h.coords[3],11.32)));
    assert.ok(f.items.some(i=>i.kind==="platform" && beyond(i.coords[1],11.32) && beyond(i.coords[2],15.98)));
  }
});

function traverseBothWays(path,z0,z1,limit){
  const points=path.map(([x,y])=>foyerPoint(x,y));
  for(const [route,start,end] of [[points,z0,z1],[[...points].reverse(),z1,z0]]){
    const r=traverse(world,route,start,.075);
    assert.ok(r.ok,JSON.stringify(r));
    close(r.z,end);
    assert.ok(r.maxStep<=limit+1e-5,`step was ${r.maxStep}`);
  }
}

function foyerDoorMeshes(){
  const m=new Mesh(),glassy=new Mesh(),doors=[],clocks=[];
  addHonkanFoyer({m,glassy},entry,foyerZ,()=>[.7,.7,.7,.5],Infinity,doors,clocks);
  return {m,glassy,doors,clocks};
}

test("Honkan clock follows Japan time above the stone band",()=>{
  const {clocks}=foyerDoorMeshes();
  assert.equal(clocks.length,1);
  const [c]=clocks,[s,t]=foyerLocal(c.o);
  assert.equal(c.analog,"honkan");
  close(s,0);close(t,-5.15);close(c.w,.59);close(c.z0-foyerZ,4.378);
  const stamp=Date.parse("2026-11-16T13:31:00+09:00");
  const mesh=ms=>mathClockMesh(clocks,ms).solid.pos;
  assert.deepEqual(mesh(stamp),mesh(stamp+59999));
  assert.notDeepEqual(mesh(stamp),mesh(stamp+60000));
  const points=[];
  foyerHands({quad:corners=>points.push(...corners)},(u,v,z)=>[u,v,z],13,31);
  assert.ok(points.every(([x,y])=>Math.hypot(x,y)<foyerDial.radius));
  assert.ok(points.some(([x,y])=>x>.12 && y>.09),"short hand between 1 and 2");
  assert.ok(points.some(([x,y])=>x<-.018 && y<-.24),"long hand just past 6");
  assert.equal(mesh(stamp).length,5*6*6*3);
  assert.equal(at("hon-int-2f").walls.filter(w=>w.foyerPane).length,5);
});

test("the full stair, ramp and stone curbs have common endpoints",()=>{
  const rims=entry.walls.filter(w=>w.foyerCurb);
  assert.equal(rims.length,2);
  const [front,slope,east]=entry.stairs.map(s=>stairGeom(s,foyerZ));
  const high=rims.find(w=>w.h>.60),low=rims.find(w=>w.h<.40);
  const [x,y]=foyerLocal(toXY(high.coords[0]));
  const [a,b]=foyerLocal(toXY(low.coords[1]));
  close(front.hw*2,10.151);close(front.tread,.317);
  close(foyerLocal(front.A)[0]+front.hw,x);
  close(foyerLocal(front.A)[1],y+high.t/2);
  close(foyerLocal(slope.A)[0],x);
  close(foyerLocal(slope.A)[1]-slope.hw,y+high.t/2);
  close(foyerLocal(slope.B)[1]+slope.hw,b-low.t/2);
  close(foyerLocal(slope.B)[0],a);
  close(foyerLocal(east.A)[0]-east.hw,a);
  close(foyerLocal(east.A)[1],b+low.t/2);
  assert.equal(entry.items.filter(it=>it.foyerStyle==="threshold").length,2);
  assert.equal(entryStuds.reduce((n,row)=>n+5*row[3],0),1615);
  traverseBothWays([[1.2,1.9],[7.15,1.9]],foyerZ,firstZ,.021);
});

test("west, centre and east arches have 0/2/1 held-open bronze leaves",()=>{
  const leaves=entry.items.filter(it=>it.entranceLeaf!=null).sort((a,b)=>a.entranceLeaf-b.entranceLeaf);
  assert.equal(leaves.length,6);
  for(const [i,it] of leaves.entries()){
    const [a,b,c,d]=it.coords.map(q=>foyerLocal(toXY(q)));
    const deg=Math.atan2(a[1]-b[1],(i%2?-1:1)*(b[0]-a[0]))*180/Math.PI;
    close(deg,[0,0,103.31,103.31,0,95][i]);
    close(Math.hypot(a[0]-b[0],a[1]-b[1]),.844);
    close(Math.hypot(a[0]-d[0],a[1]-d[1]),.048);
    close((a[0]+c[0]-b[0]-d[0]),0);
    close((a[1]+c[1]-b[1]-d[1]),0);
  }
  const {glassy,doors}=foyerDoorMeshes();
  assert.equal(doors.length,1);
  assert.equal(doors[0].hardware,"honkanWestPortal");
  assert.equal(glassy.s.n,4*5*6);
  for(const state of [0,.25,.5,.8,1]){
    const {solid,glass}=doorLeaves(doors,[state]);
    assert.equal(glass.pos.length,2*5*6*3);
    assert.ok(solid.pos.every(Number.isFinite));
  }
});

test("west moving leaves block only at the current swing, all three routes work",()=>{
  const {doors}=foyerDoorMeshes(),x=-3.515;
  const blocked=(s,t,open)=>roomDoorBlocked(doors,[open],...foyerPoint(s,t),foyerZ);
  assert.ok(blocked(x,5.30,0));
  assert.ok(!blocked(x,5.30,1));
  for(const side of [-1,1]){
    assert.ok(blocked(x+side*.80,4.62,1));
    assert.ok(!blocked(x+side*.80,4.62,0));
    assert.ok(blocked(x+side*.37,4.88,.5));
  }
  const state=[0];
  const near=(s,t,dt)=>{
    const [x,y]=foyerPoint(s,t);
    stepDoors(doors,state,{x,y,z:foyerZ},dt);
    return state[0];
  };
  close(near(0,5.9,.7),0);
  close(near(x,6.9,.7),1);
  close(near(x,4.1,.6),1);
  close(near(x,8.9,1.3),0);
  for(const s of [x,0,3.92]){
    // The west portal has a tactile turn on stone. Only the centre
    // and eastern portals have the 20 mm ribbed mat.
    const step=s===x?0:.02;
    traverseBothWays([[s,6.64],[s,4.25]],foyerZ,foyerZ+step,.021);
    // The newel of the east slope is opposite this door, so turn
    // along the foot of the mat before testing the next stone slab.
    const q=s===3.92?[[s,3.58],[4.81,3.58]]:[[s,2.87]];
    traverseBothWays([[s,4.25],...q],foyerZ+step,foyerZ,.021);
  }
  // The closed half of the east doorway must not be a walk-through.
  assert.equal(traverse(world,[foyerPoint(3.02,6.65),foyerPoint(3.02,4.25)],foyerZ,.07).ok,false);
});

test("edited leaf plans stay in place and don't get a second moving pair",()=>{
  const input=source.map(f=>f.id!=="hon-int-1f-ent"?f:structuredClone(f));
  const original=input.find(f=>f.id==="hon-int-1f-ent").items.find(it=>it.kind==="glazedleaf");
  original.coords[1]=toLngLat(foyerPoint(-3.62,5.15));
  const result=detailView(input,{detail:true,level:"all"}).find(f=>f.id==="hon-int-1f-ent");
  assert.ok(result.foyer);
  assert.equal(result.items.some(it=>it.entranceLeaf!=null),false);
  assert.deepEqual(result.items.find(it=>it.kind==="glazedleaf").coords,original.coords);
});

test("five independent globes with a broad brim, crossed cage and centred night glow",()=>{
  const roof=at("hon-porch"),lamps=selected.filter(f=>f.honkanPendant);
  assert.equal(roof.archPorch,true);
  assert.equal(entry.archPorch,true);
  assert.equal(lamps.length,5);
  assert.equal(selected.some(f=>f.id.startsWith("hon-e-plamp-")),false);
  const glow=campusFixtures(lamps);
  assert.equal(glow.length,5);
  for(const [index,f] of lamps.entries()){
    const a=glow[index];
    const [x,y]=foyerLocal([a.hx,a.hy]);
    assert.ok(Math.abs(x-(index-2)*3.518)<.012 && Math.abs(y-8.534)<.01);
    close(a.h,pendantCentre);
    close(f.base,entry.z+porch.shade-porch.drop);
    assert.ok(f.base>entry.z+3.9 && f.height>=porch.ceiling+entry.z);
    assert.equal(f.panels.length,0);
  }
  const points=[];
  const m={quad:(p,n,c)=>points.push(...p.map(([q,h])=>[...q,h,c])),
    vert:(q,h,n,c)=>points.push([...q,h,c]),
    quadColors:(p,n,c)=>points.push(...p.map(([q,h],j)=>[...q,h,c[j]]))};
  porchPendant(m,[0,0],groundAt());
  const cap=foyerZ+porch.shade;
  const width=(a)=>2*Math.max(...a.map(([x,y])=>Math.hypot(x,y)));
  close(width(points.filter(p=>Math.abs(p[2]-cap)<.03)),.768);
  close(width(points.filter(p=>p[2]<cap-.15)),.454);
  close(cap-Math.min(...points.map(p=>p[2])),.444);
  // Measure the actual hoop edges, including the underside. A wide
  // inward flange was visible from below even at the correct height.
  const course=(drop,c)=>points.filter(([, ,z,col])=>Math.abs(z-cap+drop)<.00001 && c(col));
  const largest=(drop)=>width(course(drop,c=>c[0]<.45))*.5;
  close(largest(.204),.220);close(largest(.202),.224);
  // The separate lower hoop has an 11 mm vertical section. Its
  // 210 mm inside radius leaves a narrow clear gap over the opal.
  close(largest(.271),.210);close(largest(.260),.214);
  const shoulder=width(course(.217+.181*Math.sin(Math.PI/16),c=>c[0]>.97))*.5;
  assert.ok(largest(.271)-shoulder>.004 && largest(.271)-shoulder<.015);
  const glass=points.filter(([, ,z,c])=>z<cap-.15 && c[0]>.80);
  close(width(glass),.402);
  const bottom=Math.min(...glass.map(p=>p[2]));
  close(cap-bottom,.398);
  close(bottom-Math.min(...points.map(p=>p[2])),.046);
  const straps=points.filter(([x,y,z])=>z<cap-.272 && z>cap-.432);
  const arcs=new Set(straps.filter(p=>p[3][0]<.4).map(([x,y])=>
    Math.round((Math.atan2(y,x)+.13444)*2/Math.PI+4)%4));
  assert.equal(arcs.size,4);
  assert.ok(straps.some(p=>p[3][0]>.97 && p[3][1]>.81),"the lower hemisphere is luminous");
  // Check the extra links separately from the original 9k-vertex
  // budget for the diffuser, spun brass, fretwork, cap and suspension.
  const chain=points.filter(([x,y,z])=>z>cap+.033 && z<cap+1.45 &&
    Math.abs(Math.hypot(x,y)-.09)<.008);
  assert.ok((points.length-chain.length)*1.5<9000);
  assert.ok(chain.length*1.5<=9216);
  close(porch.socket-porch.shade,1.455);
  assert.equal(porch.links,60);
  const linkPitch=(porch.socket-porch.shade-.024)/porch.links;
  for(let k=0;k<4;k++){
    const a=-.13444+k*Math.PI/2,c=.09*Math.cos(a),s=.09*Math.sin(a);
    const wire=chain.filter(([x,y])=>Math.hypot(x-c,y-s)<.008);
    assert.ok(wire.length>1400);
    for(let link=0;link<porch.links;link++){
      const middle=cap+.028+(link+.5)*linkPitch;
      const edge=wire.filter(([, ,z])=>Math.abs(z-middle)<.00001);
      const r=edge.map(([x,y])=>Math.hypot(x-c,y-s));
      assert.ok(Math.min(...r)>.003 && Math.max(...r)>.006 && Math.max(...r)<.007);
      const facing=a+.14+link%2*Math.PI/2;
      assert.ok(edge.some(([x,y])=>(x-c)*Math.cos(facing)+(y-s)*Math.sin(facing)>.006));
    }
  }
});

test("wide end arches have square contact at their jambs and a continuous sightline",()=>{
  for(const y of [7.59,7.82,8.50,9.38,10.12,10.62,10.79])
    traverseBothWays([[-9.6,y],[9.6,y]],foyerZ,foyerZ,.001);
  for(const x of [-8.88,8.88]){
    for(const y of [6.72,7.32,10.90,11.20])
      assert.ok(world.blocked(...foyerPoint(x,y),foyerZ));
  }
  for(const x of [-5.28,-1.76,1.76,5.28])assert.ok(world.blocked(...foyerPoint(x,12.1),foyerZ));
  for(const x of [-7.04,-3.52,0,3.52,7.04])assert.ok(!world.blocked(...foyerPoint(x,12.1),foyerZ));
});

test("a re-edited carriage porch is retained including its individual metal parts",()=>{
  const pieces=source.filter(f=>/^hon-(porch$|v-plamp-|e-plamp-)/.test(f.id));
  const applied=carriagePorch(pieces,toXY,toLngLat);
  assert.notEqual(applied,pieces);
  assert.equal(carriagePorch(applied,toXY,toLngLat),applied);
  assert.equal(pieces.length,21);
  assert.equal(pieces[0].archPorch,undefined);
  for(const id of ["hon-porch","hon-e-plamp-cap-3","hon-v-plamp-1"]){
    const edit=pieces.map(f=>f.id===id?{...f,height:f.height+.21}:f);
    assert.equal(carriagePorch(edit,toXY,toLngLat),edit);
  }
});

test("guide on the original paving turns to the west doorway, keeping the deck approach",()=>{
  const extra=parseFeatures({...raw,features:raw.features.filter(f=>f.id==="deck-tactile-1")});
  const original=extra[0],all=carriagePorch([...source,...extra],toXY,toLngLat);
  const path=all.find(f=>f.id===original.id),roof=all.find(f=>f.id==="hon-porch");
  assert.equal(original.coords.length,6);
  assert.equal(path.coords.length,5);
  assert.deepEqual(path.coords.slice(1),original.coords.slice(2));
  close(foyerLocal(toXY(path.coords[0]))[0],-3.19);
  assert.deepEqual(roof.members,[]);
  const paved=all.filter(f=>f.porchFloor || /^hon-porch-[ew]-approach-/.test(f.id)).map(preparePaving);
  assert.equal(paved.filter(g=>g.f.porchFloor).length,1);
  const axes=new Set(),branches=new Set();
  let z=0;
  porchGuides({quad(points){
    for(const [q,h] of points){
      const [s,t]=foyerLocal(q);
      const g=paved.find(f=>f.heightAt(...q)!=null);
      const lift=h-g.heightAt(...q);
      assert.ok(lift>.0019 && lift<.0111);
      if(h<34)z++;
      if(lift<.0089)continue;
      if(Math.abs(s)<.35)axes.add(t.toFixed(3));
      if(t>7 && t<8)branches.add(s.toFixed(3));
    }
  }},paved,0);
  assert.equal(axes.size,4);
  assert.equal(branches.size,4);
  assert.ok(z>0);
  const edited={...original,coords:[toLngLat(foyerPoint(3,6)),...original.coords.slice(1)]};
  const result=carriagePorch([...source,edited],toXY,toLngLat);
  assert.ok(result.includes(edited));
  assert.ok(!result.some(f=>f.porchFloor));
});

test("portable signs sit outside the arc and stop a walker before the jamb",()=>{
  for(const {x,y} of porchFittings)assert.ok(world.blocked(...foyerPoint(x,y),foyerZ));
  for(const sign of [-1,1]){
    const post=sign<0?[6.79,10.22,10.45]:[6.79,9.73,9.91];
    for(const [t,lo,hi] of [[6.127,9.73,9.91],post,[11.486,10.22,10.45]]){
      const r=traverse(world,[foyerPoint(sign*10.77,t),foyerPoint(sign*8,t)],foyerZ,.026);
      assert.ok(!r.ok && r.cause==="obstacle");
      const x=sign*foyerLocal([r.x,r.y])[0];
      assert.ok(x>=lo && x<=hi,`${x} at ${t}`);
    }
  }
});

function checkPorchMesh(mesh){
  const {n,pos,nrm,col}=mesh.s;
  for(const [arr,k] of [[pos,3],[nrm,3],[col,4]])assert.ok(arr.subarray(0,k*n).every(Number.isFinite));
  for(let i=0;i<n*3;i+=9){
    const [a,b,c,d,e,f,g,h,l]=pos.subarray(i,i+9);
    const area=Math.hypot((e-b)*(l-c)-(h-b)*(f-c),(f-c)*(g-a)-(d-a)*(l-c),(d-a)*(h-b)-(e-b)*(g-a));
    assert.ok(area>0);
  }
}

test("west ashlar courses meet exactly and clear the curved entrance",()=>{
  const hull=westBlocks().map(b=>b.p);
  // Includes the inferred returns above the signs, behind the branches.
  assert.equal(hull.length,59);
  const epsilon=.00001,r=porch.radius+.004,spring=porch.crown-porch.radius;
  for(let i=0;i<601;i++){
    const h=(i+.231)*6.445/601-.063;
    const spans=[];
    for(const p of hull){
      const cuts=[];
      for(let j=0;j<p.length;j++){
        const [x,z]=p[j],[u,w]=p[(j+1)%p.length];
        if((z>h)!==(w>h))cuts.push(x+(h-z)*(u-x)/(w-z));
      }
      cuts.sort((a,b)=>a-b);
      assert.equal(cuts.length%2,0);
      for(let k=0;k<cuts.length;k+=2)spans.push([cuts[k],cuts[k+1]]);
    }
    spans.sort((a,b)=>a[0]-b[0]);
    let next=5.63-porch.crossing,opening=0;
    for(const [a,b] of spans){
      assert.ok(a>=next-epsilon && b>a,"no overlapping stones");
      if(a>next+epsilon){
        opening++;
        assert.ok(next<0 && a>0);
        for(const x of [next,a]){
          const rad=Math.hypot(x,Math.max(0,h-spring));
          assert.ok(Math.abs(rad-r)<.005,"gap must be inside the clear arch");
        }
      }
      next=b;
    }
    assert.equal(opening,h<spring+r?1:0);
    assert.ok(Math.abs(next-(12.64-porch.crossing))<epsilon);
  }
  const face=new Mesh(),a=new Mesh(),b=new Mesh();
  westAshlar(face,(x,y,z)=>[foyerPoint(x,y),34.30+z]);
  checkPorchMesh(face);
  assert.ok(face.s.n>2200 && face.s.n<2600);
  porchCeiling(a,groundAt());
  porchCeiling(b,groundAt(),true);
  assert.equal(b.s.n-a.s.n,face.s.n);
  checkPorchMesh(b);
});

test("lamps, signs and soffit have finite faces by day and by night",()=>{
  for(const night of [0,1]){
    const mesh=new Mesh();
    porchSigns(mesh,groundAt(),night);
    const signs=mesh.s.n;
    assert.ok(signs>10000 && signs<=10500);
    porchCeiling(mesh,groundAt());
    const base=mesh.s.n;
    // Three narrow strips around 2 x 32 side and 5 x 16 front spans.
    const lip=(2*32+5*16)*3*6;
    assert.ok(base-signs-lip>2400 && base-signs-lip<=2700);
    // Only the top rim turns out past the plane of its outer face.
    const edge=mesh.s.pos;
    let crest=0;
    for(let i=signs;i<base;i++)if(Math.abs(edge[3*i+2]-39.026)<.0002)crest++;
    assert.ok(crest>=12,"two drip edges turn beneath the side crowns");
    porchPendant(mesh,foyerPoint(0,8.535),groundAt(),night);
    // Bound the four open chains separately from the spun shade,
    // opal sphere, inset reflector, hoops and fretwork.
    const links=4*porch.links*6*6,body=mesh.s.n-base-links;
    assert.ok(body>7000 && body<=7800, `${body} pendant body vertices`);
    assert.ok(body+links<=16500, "including chains and rose");
    checkPorchMesh(mesh);
  }
});

test("the side arches below the cornice are recessed and replace only the original strip",()=>{
  const roof=at("hon-porch");
  assert.ok(roof.porchCornice && !roof.eave);
  assert.ok(!roof.panels.some(p=>p.kind==="wall"));
  const edit=structuredClone(source.find(f=>f.id===roof.id));
  edit.panels[15].zs[0]+=.02;
  const keep=carriagePorch(source.map(f=>f.id===edit.id?edit:f),toXY,toLngLat).find(f=>f.id===roof.id);
  assert.ok(!keep.porchCornice && keep.eave===.13);
  assert.deepEqual(keep.panels.find(p=>p.kind==="wall").zs,edit.panels[15].zs);
  const ring=roof.coords.map(toXY);
  const m=new Mesh();
  for(const i of [1,2,3]){
    const f=wallFrame(m,ring[i],ring[(i+1)%4],ringDirection(ring),groundAt());
    const start=m.s.n;
    porchCornice(m,f,i,0);
    const tips=new Set();
    for(let k=start;k<m.s.n;k++){
      const [x,y,z]=m.s.pos.subarray(3*k,3*k+3);
      if(Math.abs(z-groundAt()-6.955)<.001)tips.add(i===2?x:y);
    }
    // Two points at the apex, front and back of the reveal.
    assert.equal(tips.size,2*(i===2?82:29));
  }
  assert.ok(m.s.n<27000);
  checkPorchMesh(m);
});

// The lower door slab, stair, half landing and upper corridor must
// connect in both directions. The walking probe is never teleported.
for(const side of [-1,1]){
  test(`front door to floor two and back via the ${side>0?"east":"west"} stair`,()=>{
    // Follow the outside of the measured guard and pass on the
    // vestibule side of the square pier, as seen at 68.90–70.90 s.
    const path=[[0,7],[0,3.2],[0,-.57],[3.88,-.57],[3.88,-1.32],[6.55,-1.32],[6.55,-6.95],
      [14.88,-6.95],[14.88,.45],[12.87,.45],[12.87,-5.2]];
    traverseBothWays(path.map(([x,y])=>[side*x,y]),foyerZ,secondZ,2/13);
  });
  test(`ground and lower flights keep separate thresholds on the ${side>0?"east":"west"} stair`,()=>{
    const lower=at("hon-int-b1");
    const flights=f=>f.stairs.filter(s=>s.foyerStone && foyerLocal(toXY(s.coords[0]))[0]*side>0)
      .map(s=>stairGeom(s,groundAt()+f.z));
    const [up,back]=flights(hall),[bottom,down]=flights(lower);
    assert.deepEqual(flights(at("hon-int-2f")).map(s=>s.N),[13,13]);
    assert.equal(at("hon-int-3f").foyerStairs.length,2);
    assert.deepEqual([up,back,bottom,down].map(s=>s.N),[13,13,16,8]);
    close(foyerLocal(down.B)[1]-foyerLocal(up.A)[1],1.35);
    for(const s of [up,back,bottom,down]){
      assert.equal(s.nT,s.N-1);
      assert.ok(s.tread>.28 && s.tread<.31);
      close(s.topAt(...s.P(.01,0)),s.zA+s.riser);
      close(s.topAt(...s.P(s.L-.01,0)),s.zA+s.R-s.riser);
    }
    // The basement walk also needs the DEM excavation. It runs in
    // test-campus-public-rooms rather than on this flat site fixture.
    close(bottom.zA,30.60);
    close(bottom.zA+bottom.R,down.zA);
    close(down.zA+down.R,firstZ);
    for(const d of [-.18,0,.18]) {
      const route=[[14.88+d,-6.95],[14.88+d,.58],[12.34+d,.58],[12.34+d,-6.28]];
      traverseBothWays(route.map(([x,y])=>[side*x,y]),firstZ,secondZ,2/13);
      traverseBothWays(route.map(([x,y])=>[side*x,y]),secondZ,thirdZ,2/13);
    }
  });
}

test("the entrance ramp avoids both sets of granite steps",()=>{
  traverseBothWays([[0,6.5],[0,3.025],[1.2,3.025],[1.2,1.41],
    [7.15,1.41],[7.15,-1.3],[6.55,-1.3],[6.55,-7]],foyerZ,firstZ,.021);
});

test("glass returns, display label and cabinets are solid, thresholds are clear",()=>{
  for(const s of [-1,1]){
    // The return leaves the old plan line and meets the single metal
    // corner. IMG_1380 123.50/143.80 and IMG_1381 884.34.
    const u=s>0?5.261:5.105;
    for(const y of [-3.07,-3.6,-4.44]){
      assert.ok(world.blocked(...foyerPoint(s*u,y),firstZ));
      for(const x of [4.61,4.78])assert.ok(!world.blocked(...foyerPoint(s*x,y),firstZ));
    }
    // The adjacent stone pier encroaches on this lane at its south end.
    assert.ok(world.blocked(...foyerPoint(s*4.61,-4.818),firstZ));
    assert.ok(!world.blocked(...foyerPoint(s*4.4,-4.818),firstZ));
    for(const x of [5.75,8.125])assert.ok(world.blocked(...foyerPoint(s*x,-2.8),firstZ));
    for(const y of [-2.8,-5.4])assert.ok(!world.blocked(...foyerPoint(s*6.55,y),firstZ));
  }
  for(const [s,t] of [[2.27,-1.86],[0,-1.12],[2.96,-2.62],[-2.96,-4.21],[0,-2.10]]) {
    assert.ok(world.blocked(...foyerPoint(s,t),firstZ),"contact "+s+","+t);
  }
  for(const s of [-3.47,3.47]){
    assert.ok(!world.blocked(...foyerPoint(s,-2.36),firstZ));
    traverseBothWays([[s,-.62],[s,-4.77]],firstZ,firstZ,.01);
  }
  // Probe in front of the cabinet. At 5.25 the wall alone also blocks
  // the player and cannot tell us whether the cabinet has been moved.
  // Approach the west cabinet on its clear half, away from the counter.
  for(const x of [6.53,-7.75]){
    assert.ok(world.blocked(...foyerPoint(x,4.92),foyerZ));
    assert.ok(!world.blocked(...foyerPoint(x,4.66),foyerZ));
  }
  for(const x of [7.43,-6.64])assert.ok(!world.blocked(...foyerPoint(x,4.92),foyerZ));
});

test("both side bays have a clear two-step path and separate contact for each fitting",()=>{
  assert.deepEqual(entry.foyerSides,[-1,1]);
  const styles=entry.items.map(it=>it.foyerStyle);
  for(const kind of ["counter","aed","phone","handset","screen","ledge"])
    assert.equal(styles.filter(s=>s===kind).length,1);
  const windows=entry.walls.filter(w=>w.kind==="ext" && w.wins?.length===3);
  assert.equal(windows.length,2);
  const rails=entry.walls.filter(w=>w.kind==="rail");
  assert.equal(rails.length,2);
  for(const w of rails){
    assert.ok(w.foyerHandrail);
    const sign=w.railSide;
    const [[x,y],[a,b]]=w.coords.map(p=>foyerLocal(toXY(p)));
    close(x,sign>0?8.126:-8.13);
    close(y,sign>0?3.74:1.973);
    close(b,sign>0?1.83:.17);
    close(a,x);
    close(w.z02-w.z0,firstZ-foyerZ);
  }
  for(const s of [-1,1])traverseBothWays([[0,3.65],[7.34*s,3.65],[7.34*s,1.38],
    [7.34*s,-.97],[6.55*s,-.97],[6.55*s,-3.36]],foyerZ+.02,firstZ,.151);
  for(const [s,t,z,yaw,edge] of [
    [7.16,1.257,firstZ,97.704,([x])=>7.98-x],
    [7.15,3.47,foyerZ,97.704,([x])=>8.104-x],
    [7.45,4.13,foyerZ,97.704,([x])=>8.207-x],
    [-7.22,3.62,foyerZ,277.704,([x])=>8.20+x],
    [6.53,4,foyerZ,7.704,([,y])=>5.06-y],
    [-7.82,3.946,foyerZ,7.704,([,y])=>5.06-y]
  ]){
    for(const fps of [15,60,120])for(const action of [{},{sprint:true},{sneak:true}]){
      const [x,y]=foyerPoint(s,t);
      let state={x,y,z,yaw,vx:0,vy:0,vz:0,onGround:true};
      for(let k=0;k<fps;k++)state=stepBody(state,{fwd:1,...action},1/fps,world);
      const gap=edge(foyerLocal([state.x,state.y]));
      assert.ok(gap>.299 && gap<.51,`${s},${t}, ${fps} fps: ${gap}`);
      close(state.z,z);
    }
  }
});

test("both triplets agree through the wall and respect changes to either face",()=>{
  const sides=f=>f.walls.filter(w=>w.kind==="ext"&&w.wins?.length===3);
  const local=p=>foyerLocal(toXY(p));
  assert.deepEqual(entry.alignedSides,[-1,1]);
  assert.equal(sides(entry).length,2);
  for(const wall of sides(entry)){
    const a=local(wall.coords[0])[0],sign=Math.sign(a);
    const id=sign>0?"hon-block-25":"hon-block-23";
    const frame=w=>w.bottom===1.73 && w.arch===.23 && Math.abs(local(w.coords[0])[0])<9;
    const centres=at(id).windows.filter(frame).map(w=>{
      const [[l],[r]]=w.coords.map(local);
      close(l-r,.47);
      return (l+r)*.5;
    }).sort((a,b)=>a-b);
    assert.equal(centres.length,3);
    for(const [j,[l,r]] of wall.wins.entries()){
      close(a+(l+r)/2,centres[j]);
      close(centres[j],7.07*sign+.75*(j-1));
    }
    const original=source.find(f=>f.id===id),revised=structuredClone(original);
    revised.windows.find(frame).sill=.12;
    const copy=honkanPortal(source.map(f=>f===original?revised:f),toXY,toLngLat);
    assert.ok(copy.includes(revised));
    assert.deepEqual(copy.find(f=>f.id===entry.id).alignedSides,[-sign]);
    const plan=source.find(f=>f.id===entry.id),edit=structuredClone(plan);
    const own=sides(edit).find(w=>Math.sign(local(w.coords[0])[0])===sign);
    own.wins[1][3]+=.21;
    const changed=honkanPortal(source.map(f=>f===plan?edit:f),toXY,toLngLat);
    assert.ok(changed.includes(original) && changed.find(f=>f.id===entry.id).walls.includes(own));
    assert.equal(original.windows.find(frame).sill,.04);
  }
});

test("a revised phone, screen, transom or rail is never silently replaced",()=>{
  const original=source.find(s=>s.id===entry.id);
  const edited=structuredClone(original);
  const tel=edited.items.find(i=>i.color==="#5a5046");
  const screen=edited.items.find(i=>i.color==="#252830");
  tel.z1+=.05;
  screen.coords[0]=toLngLat(foyerPoint(8.331,4.21));
  const wall=edited.walls.find(w=>w.kind==="ext" && w.wins?.length===3);
  wall.wins[1][3]+=.25;
  const rail=edited.walls.find(w=>w.kind==="rail");
  rail.coords[1]=toLngLat(foyerPoint(8.229,1.902));
  const adjusted=foyerPlan(edited,toXY,toLngLat);
  assert.equal(adjusted.foyerSides.length,1);
  assert.ok(adjusted.items.includes(tel) && adjusted.items.includes(screen));
  assert.ok(adjusted.walls.includes(rail));
  assert.ok(!adjusted.items.some(i=>["phone","handset","screen","ledge"].includes(i.foyerStyle)));
  assert.equal(original.foyer,undefined);
});

test("a moving camera stops in front of the fine rails on all three sides",()=>{
  // Fixed-point probes hit the belt even when a single frame would cross it.
  for(const [s,t,yaw,dist] of [
    [0,-.52,187.704,([,y])=>y-exhibit.front],
    [-3.75,-2.62,97.704,([x])=>-x-exhibit.halfRail],
    [3.75,-2.62,277.704,([x])=>x-exhibit.halfRail],
  ]){
    for(const fps of [15,30,60,120]){
      for(const action of [{},{sprint:true},{sneak:true},{autoJump:true}]){
        const [x,y]=foyerPoint(s,t);
        let state={x,y,z:firstZ,yaw,vx:0,vy:0,vz:0,onGround:true};
        for(let i=0;i<fps;i++)state=stepBody(state,{fwd:1,...action},1/fps,world);
        const gap=dist(foyerLocal([state.x,state.y]));
        assert.ok(gap>=.30 && gap<.56,`yaw ${yaw}, ${fps} fps, ${JSON.stringify(action)}, gap ${gap}`);
        close(state.z,firstZ);
      }
    }
  }
});

test("the foyer and stairs have finite, non-degenerate triangles, including plan cuts",()=>{
  let triangles=0;
  const mesh={
    quad(points,normal,col){
      assert.ok(col.length===4 && col.every(Number.isFinite));
      assert.ok(!normal || normal.every(Number.isFinite));
      const p=points.map(([q,z])=>[...q,z]);
      for(const k of [1,2]){
        const v=p[k].map((x,i)=>x-p[0][i]), w=p[k+1].map((x,i)=>x-p[0][i]);
        const area=Math.hypot(...v.map((a,i)=>a*w[(i+1)%3]-v[(i+1)%3]*w[i]));
        assert.ok(Number.isFinite(area) && area>1e-8,JSON.stringify(p));
        triangles++;
      }
    }
  };
  for(const f of [entry,hall]){
    const before=triangles;
    addHonkanFoyer({m:mesh,glassy:mesh},f,groundAt()+f.z,()=>[.7,.7,.7,.5]);
    assert.ok(triangles>before);
  }
  const color=()=>[.7,.7,.7,.5];
  for(const f of [hall,at("hon-int-b1"),at("hon-int-2f")]) {
    const z=groundAt()+f.z;
    for(const cut of [Infinity,z+1.27,z+2.91,z+4]){
      const before=triangles;
      addHonkanStairs(mesh,f,z,color,cut);
      for(const flight of f.stairs.filter(s=>s.foyerStone)){
        honkanFlight(mesh,stairGeom(flight,z),color,cut);
      }
      assert.ok(triangles>before);
    }
  }
});
