// The four station tracks already carry platform stop markers. Continue
// them towards the west without changing their stop or door data.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {updateGroup} from "./update-group.mjs";
import {normalizeFeature,toXY,toLngLat,offsetLine} from "../../campus-sns/campus3dFeatures.js";

const src=new URL("../../public/map-3d/",import.meta.url);
const F=JSON.parse(readFileSync(new URL("features.json",src))).features;
const routes=JSON.parse(readFileSync(new URL("trains.json",src))).routes;
const out=[];
const ref=toLngLat([-190,50]); // gr-g-field (20.50 m)
function emit(id,type,name,points,settings) {
  const coords=points.map(p=>toLngLat(p));
  const f=normalizeFeature({id:"oky-rail-"+id,type,name,coords,...settings});
  assert(f && f.coords.length===points.length,id);
  out.push(f);
  return f;
}

// Cross-sections of the LAS returns at the rail level, not the cables,
// rolling stock or roofs above it. TP m. Tie to the existing platform ends.
const OM=[[-552,24.78],[-520,24.98],[-470,25.61],[-431,26.09],[-405,26.29],[-366,26.65],[-320,27.11],[-293,27.46],[-270,27.76],[-244,27.84],[-219,27.72],[-198,27.39],[-176,26.81],[-154,26.12],[-128,25.43],[-104,25.04],[-79,24.90],[-61,24.8]];
const MG=[[-410,20.21],[-342,20.28],[-304,20.33],[-270,20.59],[-240,21.21],[-212,22.08],[-172,23.56],[-154,24.07],[-128,24.65],[-96,25.03],[-80,24.94],[-59,24.80]];
function interpolate(list,x,smooth=false) {
  if(x<=list[0][0])return list[0][1];
  let i=1;
  while(i<list.length-1 && list[i][0]<x)i++;
  const a=list[i-1],b=list[i],l=b[0]-a[0],k=Math.min(1,(x-a[0])/l);
  if(!smooth)return a[1]+(b[1]-a[1])*k;
  const p=list[Math.max(0,i-2)],q=list[Math.min(i+1,list.length-1)];
  const u=(b[1]-p[1])/(b[0]-p[0]),v=(q[1]-a[1])/(q[0]-a[0]);
  return a[1]+(b[1]-a[1])*(3-2*k)*k*k+l*k*(1-k)*((1-k)*u-k*v);
}
function run(start,end,step,fn) {
  const values=[];
  for(let x=start;x<end-1;x+=step)values.push(fn(x));
  values.push(fn(end));
  return values;
}
const tracks={};
for(let k=1;k<=4;k++){
  const station=F.find(f=>f.id==="stntrk-"+k);
  const key=station.routes[0],route=routes.find(r=>r.key===key);
  const end=toXY(station.coords[0]),isOM=key.startsWith("OM");
  const line=route.pts.map(toXY).filter(([x,y])=>x>=-650 && x<end[0]-7 && y>10).sort((a,b)=>a[0]-b[0]);
  if(k===1) line.unshift([-415,91.8]);
  if(k===4&&line[0][0]>-415) line.unshift([-416,95.2]);
  line.push(end);
  const start=isOM?-526:-400;
  const p=run(start,end[0],6,x=>[x,interpolate(line,x,true)]);
  const z=p.map(([x])=>interpolate(isOM?OM:MG,x,true));
  z[z.length-1]=station.z[0];
  const name=route.name+"（"+route.dir+"）";
  emit("run-"+k,"track",name,p,{routes:[key],blend:32,z});
  tracks[k]={end,start,p,z,line};
}
const path=(points,z,width,surface="rail",thickness=.65,railing=false)=>({
  width,surface,thickness,z:points.map(([x],i)=>(typeof z==="function"?z(x,i):z)-20.5),
  groundRef:ref,railing,piers:false
});
function section(id,label,p,z,width,t=.65,kind="rail",rails=false){
  const deck=emit(id,"bridge",label,p,path(p,z,width,kind,t,rails));
  assert(deck.z.length===p.length && deck.width===width && deck.surface===kind);
}
const center=x=>(interpolate(tracks[2].line,x,true)+interpolate(tracks[3].line,x,true))/2;
const om=run(-526,-61.4,6,x=>[x,center(x)]);
section("viaduct","大井町線・目黒線をまたぐ高架と緑が丘駅",om,x=>interpolate(OM,x,true)-.255,8.46,1.01);
for(const k of [1,4]){
  const {p,z}=tracks[k];
  section("bed-"+k,"目黒線の道床・北地区への連絡通路の上",p,(_,i)=>z[i]-.235,3.98,.59);
}
// Open-sided elevated platforms around 緑が丘駅. No connections to the
// private station interior are inferred from the point cloud.
for(const sign of [-1,1]){
  const pts=run(-459,-352,10,x=>[x,center(x)+sign*5.96]);
  section("platform-"+(sign<0?"s":"n"),"緑が丘駅のホーム",pts,x=>interpolate(OM,x,true)+1.06,3.88,1.08,"walk");
}
// Pass under the road and all four tracks on the surveyed lower level.
// A graded strip also fixes the walk surface and trims the DEM at both portals.
const along=(t,s=0)=>[-134.9-22.6*t+.8516*s,145.3+36.7*t+.5244*s];
const factors=[.177,.22,.31,.5,.80,1,1.10];
const levels=[19.99,19.91,19.77,19.72,19.72,19.77,19.99];
const ribbon=(p,w)=>[...p.map(t=>along(t,-w)),...p.slice().reverse().map(t=>along(t,w))];
emit("passage","surface","西9号館から北地区へ抜ける通路の地盤",ribbon(factors,3.72),
  {kind:"road",groundBlend:1.15,terrainOnly:true,sections:true,grade:[...levels,...levels.slice().reverse()]});
emit("lane","surface","線路下の連絡通路の舗装",ribbon([.16,1.12],3.04),{kind:"road"});
for(const sign of [-1,1]){
  const s=sign===1?"east":"west";
  emit("curb-"+s,"marking","線路下の通路の白線",[along(.205,sign*2.08),along(1.11,sign*2.08)],{kind:"solid",width:.11});
  emit("foot-"+s,"surface","線路下の縁石脇の歩道",[along(.205,sign*2.25),along(1.11,sign*2.25),along(1.11,sign*3.3),along(.205,sign*3.3)],{kind:"slab",paving:"apronConcrete"});
}
const road=[[-150.82,152.35],[-136.58,158.94]];
section("overpass","線路沿いの道路橋",road,23.55,10.89,.56,"street",true);

// Preserve the walk below the flyover. This is a ceiling on the bare earth,
// so a valley, diversion or service passage can be lower than the ballast.
function excavate(id,p,z,w) {
  const a=offsetLine(p,w/2),b=offsetLine(p,-w/2);
  const f=emit(id,"surface","線路下の掘割",[...a,...b.reverse()],{
    sections:true,terrainOnly:true,cutOnly:true,groundBlend:1.14,kind:"road",
    grade:[...z,...z.slice().reverse()]
  });
  assert(f.cutOnly && f.grade.length===2*p.length);
}
for (const k of [1,4]) {
  const {p,z}=tracks[k];
  const end=p.findIndex(([x])=>x>-114);
  excavate("cut-"+k,p.slice(0,end),z.slice(0,end).map(h=>h-.5),4.75);
}
excavate("viaduct-cut",om.slice(0,19),om.slice(0,19).map(([x])=>interpolate([[-526,20.13],[-472,19.87],[-438,20.27],[-418,20.6]],x)),16.7);
const approach=run(-121,-61.4,6,x=>[x,center(x)]);
const mouths=[[-46.4,211.22],[-32.58,216.33],[-22.62,219.88],[-14.75,222.54]];
const cutting=[...approach,...mouths];
excavate("station-cut",cutting,cutting.map(([x])=>Math.min(interpolate(MG,x,true),interpolate(OM,x,true))-.65),19.27);
section("mouth","大岡山駅西側の掘割と坑口",[approach.at(-1),...mouths],24.54,18.9,.74);

updateGroup("oky-rail-",out);
console.log("Added",out.length,"railway, platform and underpass records.");
