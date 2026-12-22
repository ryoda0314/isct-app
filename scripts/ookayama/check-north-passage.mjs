// Check what a pedestrian actually sees, including surfaces the floor
// query correctly treats as open. Run with node from the project root.
import assert from "node:assert/strict";
import clip from "polygon-clipping";
import {sampleSite} from "./ground-test.mjs";
import {buildMesh} from "../../campus-sns/campus3dMesh.js";
import {toXY,toLngLat,preparePaving} from "../../campus-sns/campus3dFeatures.js";
import {PALETTES} from "../../campus-sns/campusBasemap.js";
import {raycastMesh,toWorld} from "../../campus-sns/campus3dDebug.js";
import {portalSubgrade,westSixShoulder} from "../../campus-sns/campus3dPortal.js";

const {features,dem,groundAt}=await sampleSite({detail:true,day:"2026-04-03"});
const includes=id=>id==="gr-g-ne" || id==="gr-g-field" || id==="gr-st-ne";
const mesh=buildMesh(features.filter(f=>includes(f.id)),{
  groundAt,clip,pal:PALETTES.light,
  terraces:dem.terraces.filter(t=>includes(t.f.id)),
  slopes:dem.slopes.filter(t=>includes(t.f.id))
});
const [a,b]=dem.slopes.find(t=>t.f.id==="gr-st-ne").xy;
const l=Math.hypot(b[0]-a[0],b[1]-a[1]);
const dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;
let count=0;
for(const side of [2.1,3.5,4.75,5.3,5.6,6.2,7.7,8.4,10.2]){
  for(const h of [1.04,1.59,1.8]){
    const q=t=>toWorld(a[0]+t*dx+side*dy,a[1]+t*dy-side*dx,20.5+h);
    const o=q(-1.62),d=q(.88).map((v,k)=>v-o[k]);
    const hit=raycastMesh(mesh,{o,d});
    assert.ok(!hit || hit.t>1,"Concrete across first tread at "+side+" m");
    count++;
  }
}
assert.equal(portalSubgrade([],toXY),null);
const cut=features.find(f=>f.id==="oky-rail-passage");
const border=cut.coords.map(toXY);
const mid=i=>border[i].map((v,k)=>(v+border.at(-1-i)[k])/2);
const [x,y]=mid(0),[X,Y]=mid(border.length/2-1);
const L=Math.hypot(X-x,Y-y),u=(X-x)/L,v=(Y-y)/L;
const burn=(s,t,z)=>dem.portalFloor.burn(x+u*s+v*t,y+v*s-u*t,z);
for(let i=0;i<72;i++){
  const s=1.25+i*.5;
  for(const side of [-1,1]){
    // No high DEM sample within one diagonal of an 18-zoom texel
    // outside the finished walls, even beside a tall earth bank.
    for(const offset of [3,3.4,3.65,4.13,4.44]){
      assert.ok(burn(s,side*offset,24.5)<20.01);
      assert.equal(burn(s,side*offset,19.6),19.6);
      count++;
    }
    for(const t of [0,2.72,5.08,8]){
      if(s<2 && t<3){
        assert.ok(burn(s,side*t,23.6)<19.9);
        assert.equal(burn(s,side*t,19.5),19.5);
      }else assert.equal(burn(s,side*t,23.6),23.6);
    }
  }
}
for(const s of [-2,L-.3,L+5])assert.equal(burn(s,3.73,23.5),23.5);
// Across the entire width of the approach the asphalt must be joined
// to the previous survey. An isolated tile sample can hide a seam.
const at=(s,t)=>[x+u*s+v*t,y+v*s-u*t];
const join=features.find(f=>f.id==="oky-rail-lane").apronEnd;
const apron=preparePaving(features.find(f=>f.id==="oky-rail-apron"));
const approach=features.filter(f=>/^w9-north-(lane-1[78]|gutter-10|kerb-1)/.test(f.id)).map(preparePaving);
assert.ok(join[0]>1.8 && join[0]<1.9);
for(let t=-2.1;t<2.93;t+=.05){
  const high=Math.max(...approach.map(g=>g.heightAt(...at(-.001,t))??-Infinity));
  const low=apron.heightAt(...at(.001,t));
  assert.ok(Number.isFinite(high)&&Number.isFinite(low)&&Math.abs(high-low)<.002,"open seam at "+t);
  assert.ok(Math.abs(apron.heightAt(...at(join[0]-.001,t))-join[1])<.001);
  assert.ok(approach.every(g=>g.heightAt(...at(1.1,t))==null),"old kerb still crosses "+t);
  count+=3;
  for(let d=.08;d<join[0]-.03;d+=.085){
    assert.ok(apron.heightAt(...at(d,t))-burn(d,t,21.9)>.04,"DEM at asphalt surface");
    count++;
  }
}
// No triangle of either revetment may extend into the turning footpath.
const banks=features.filter(f=>f.id.startsWith("oky-bank-")).map(preparePaving);
assert.equal(banks.length,4);
for(const g of banks)assert.equal(g.pieces.length,g.ring.length-2);
for(const [s,t] of [[37.23,-.28],[38.83,-1.11],[40.24,-2.15],[41.4,-3.34],[42.65,-4.8]]){
  for(const d of [-.6,0,.6]){
    assert.ok(banks.every(g=>g.heightAt(...at(s,t+d))==null));
    count++;
  }
}
// The rear slope at West 6 must meet the crest with no free side
// visible at eye height. The added bands follow the walking surface.
const lawn=preparePaving(features.find(f=>f.id==="w9-north-verge-3"));
const bands=westSixShoulder(lawn,groundAt,toLngLat).map(preparePaving);
assert.ok(bands.length>=4);
assert.deepEqual(westSixShoulder(apron,groundAt,toLngLat),[]);
for(const band of bands)assert.equal(band.pieces.length,band.ring.length-2);
for(let j=6;j<16;j++){
  const a=lawn.ring.at(-1-j),b=lawn.ring.at(-2-j);
  for(let t=.05;t<1;t+=.1){
    const p=a.map((v,k)=>v+(b[k]-v)*t);
    // Sample ten microns inside the face. Subdivided coordinates pass
    // through longitude/latitude and may sit just beyond a strict box.
    const z=bands[0].heightAt(p[0],p[1]-.00001);
    assert.ok(Number.isFinite(z)&&Math.abs(z-lawn.heightAt(...p))<.0001,"gap at the West 6 crest");
    count++;
  }
}
for(let i=0;i<bands.length-1;i++){
  const g=bands[i],h=bands[i+1];
  for(let j=3;j<g.ring.length/2-3;j++){
    const p=g.ring.at(-1-j),z=g.heightAt(...p),q=h.heightAt(...p);
    assert.ok(Number.isFinite(z)&&Number.isFinite(q)&&Math.abs(z-q)<1e-6,"open row on bank");
    if(i<5)assert.ok(Math.abs(z-groundAt(toLngLat(p)))<.01);
    count++;
  }
}
console.log(count+" checks on the stand approach and rail passage shoulders.");
