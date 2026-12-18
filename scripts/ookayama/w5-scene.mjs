// Export the same triangles as the app. Grid coordinates are in metres, not
// Mercator. Window panes admit daylight, their mullions still cast shadows.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import clip from "polygon-clipping";
import { detailView, featuresAt, parseFeatures } from "../../campus-sns/campus3dFeatures.js";
import { buildMesh, worldOf } from "../../campus-sns/campus3dMesh.js";
import { centre, local, plan } from "../../campus-sns/campus3dTsubameGrid.js";
import { OPAL, LAMP } from "../../campus-sns/campus3dTsubameFinish.js";
import { gallerySpots } from "../../campus-sns/campus3dTsubameStair.js";
import { soffitLamps } from "../../campus-sns/campus3dTsubameDeck.js";
import { airlockLights } from "../../campus-sns/campus3dTsubameAirlock.js";
import { storeStrips } from "../../campus-sns/campus3dTsubameShop.js";
import { sampleSite } from "./ground-test.mjs";

const dir=resolve(process.argv[2]||"out/w5-light");
mkdirSync(dir,{recursive:true});
const raw=JSON.parse(readFileSync("public/map-3d/features.json","utf8"));
const source=parseFeatures(raw).filter(f=>/^(w5r?-|cr2n?-)/.test(f.id));
const site=detailView(source,{detail:true});
const {groundAt,dem}=await sampleSite({fixtures:false});
dem.setBurns(site);
const floor=site.find(f=>f.id==="w5-2f-floor");
const base=groundAt(floor.groundRef)+floor.z;
const [east]=worldOf([1,0]),[,north]=worldOf([0,1]);
function exportScene(scene,name) {
const mesh=buildMesh(scene,{groundAt,terraces:dem.terraces,slopes:dem.slopes,digs:dem.digs,clip,
  pal:{street:"#999891",rail:"#787775",walk:"#b8b3af"}});
const triangles=new Float32Array((mesh.count+mesh.cull.count+mesh.floors.count)*3);
let count=0;
const store=[];
for(const part of [mesh,mesh.cull,mesh.floors]) {
  const {pos,col}=part;
  for(let i=0;i<part.count;i+=3) {
    const tag=part===mesh.floors?0:Math.round(col[i*4+3]*255);
    if([OPAL,LAMP,219,222,224].includes(tag))continue;
    const z=pos[3*i+2]-base;
    if(z< -1.2 && pos[3*i+5]<base-1.2 && pos[3*i+8]<base-1.2){
      if(name==="mesh" && z> -6.5){
        const [x,y]=local([pos[3*i]/east,pos[3*i+1]/north]);
        if(x>34 && x<53 && y> -12 && y<5){
          for(let k=3*i;k<3*i+9;k+=3){
            const [s,t]=local([pos[k]/east,pos[k+1]/north]);
            store.push(s,t,pos[k+2]-base+floor.z);
          }
        }
      }
      continue;
    }
    for(let j=3*i;j<3*i+9;j+=3) {
      const [u,v]=local([pos[j]/east,pos[j+1]/north]);
      triangles[count++]=u;
      triangles[count++]=v;
      triangles[count++]=pos[j+2]-base;
    }
  }
}
if(!Number.isFinite(base)||!count||!triangles.subarray(0,count).every(Number.isFinite))throw Error("Invalid W5 mesh");
writeFileSync(resolve(dir,name+".f32"),Buffer.from(triangles.buffer,0,count*4));
if(store.length){
  writeFileSync(resolve(dir,"shop.f32"),Buffer.from(new Float32Array(store).buffer));
  console.log("shop",store.length/9,"triangles");
}
console.log(name, count/9,"triangles");
}
exportScene(site,"mesh");
exportScene(detailView(featuresAt(source,"2026-11-12"),{detail:true}),"supper");
const lamps=[],steps=[];
for(const item of floor.items) {
  const [s,t]=centre(item);
  if(item.kind==="platform" && item.z1>=-.59 && item.z1<=.5)steps.push({z:item.z1,ring:item.coords.map(plan)});
  if(item.kind==="globe") {
    lamps.push([s,t,(item.z1+item.z0)/2,.79]);
  }
  if(item.kind==="glow" && s>43)lamps.push([s,t,item.z1+.03,.11]);
  if(item.z0<1.92 || !["light","dlight"].includes(item.kind))continue;
  const [a,b,,d]=item.coords.map(plan);
  const w=Math.hypot(a[0]-b[0],a[1]-b[1]),h=Math.hypot(a[0]-d[0],a[1]-d[1]);
  const v=w>h?b:d, length=Math.max(w,h);
  const n=Math.max(1,Math.ceil(length/.92));
  // The north rows are unlit in the evening. The reflected sky channel
  // and the daytime overhead contribution are calculated separately.
  const power=t>0 && s<26.9?.04:item.kind==="dlight"?1.83:.91;
  for(let i=0;i<n;i++) {
    const r=(i+.5)/n-.5;
    lamps.push([s+(v[0]-a[0])*r,t+(v[1]-a[1])*r,item.z0-.021,power*Math.max(1,length)/n]);
  }
}
for(const [x,y,z] of gallerySpots)if(x>32.)lamps.push([x,y,z-.045,7.9]);
for(const t of soffitLamps)lamps.push([44.616,t,2.931,7.21]);
lamps.push(...airlockLights);
for(let j=0;j<=11;j++)lamps.push([-5.62+4.03*j,-.893,3.32,1.17]);
for(let j=0;j<21;j++)lamps.push([.795+2.015*(j-3),-.17,3.0,1.55]);
for(const tile of site) {
  if(/^w5r-(?:deck(?:-|$)|step-)/.test(tile.id) && tile.height!=null){
    steps.push({z:tile.height-floor.z,ring:tile.coords.map(plan)});
  }
}
const shop=[];
for(const [l,r,t] of storeStrips){
  const n=Math.ceil((r-l)/.45);
  for(let i=0;i<n;i++)shop.push([l+(r-l)*(i+.5)/n,t,3.125,.72]);
}
for(let i=0;i<11;i++)shop.push([47.94,-6.43+.486*i,1.974,.108]);
for(let i=0;i<4;i++)shop.push([44.936+i*.467,-2.635,1.483,.108]);
writeFileSync(resolve(dir,"plan.json"),JSON.stringify({base,lamps,steps,shop}));
console.log({base,lamps:lamps.length,steps:steps.length});
