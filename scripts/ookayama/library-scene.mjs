// Export only the 3D structure and the actual fixture positions. Every
// quantity is in metres in the library stack grid. No photography enters
// this export. Re-run after editing the architecture or furniture.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import clip from "polygon-clipping";
import { normalizeFeature, detailView, toXY } from "../../campus-sns/campus3dFeatures.js";
import { buildMesh, worldOf } from "../../campus-sns/campus3dMesh.js";
import { ceilingMount, ceilingProfile } from "../../campus-sns/campus3dCeiling.js";
import { learning, stacks, isReadingFloor } from "../../campus-sns/campus3dLibraryGrid.js";
import { sampleSite } from "./ground-test.mjs";

const dir=resolve(process.argv[2]||"out/library-light");
mkdirSync(dir,{recursive:true});
const raw=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
// Include the shared Taki court. The eastern reading desks are just
// inside its western glazing and receive daylight from the same opening.
const site=detailView(raw.filter(f=>/^(lib-|libx-|lw-|tmv8s2rdw3dvc$)/.test(f.id)).map(normalizeFeature),{detail:true,level:"all"});
const {groundAt,dem}=await sampleSite({fixtures:false});
dem.setBurns(site);
const floors=site.filter(isReadingFloor);
const base=groundAt(floors[0].groundRef);
const [east]=worldOf([1,0]), [,north]=worldOf([0,1]);
const mesh=buildMesh(site,{groundAt,terraces:dem.terraces,slopes:dem.slopes,digs:dem.digs,clip,
  pal:{street:"#999891",rail:"#787775",walk:"#b8b3af"}});
const faces=new Float32Array((mesh.count+mesh.cull.count+mesh.floors.count)/3*10);
let written=0;
for(const part of [mesh,mesh.cull,mesh.floors]) {
  const {pos,col}=part,types={};
  for(let i=0;i<part.count;i+=3) {
    const tag=part===mesh.floors ? 0 : Math.round(col[4*i+3]*255);
    types[tag]=(types[tag]||0)+1;
    if(tag===219||tag===222||tag===224)continue;
    for(let j=i*3;j<i*3+9;j+=3) {
      const [a,b]=stacks.local([pos[j]/east,pos[j+1]/north]);
      faces[written++]=a;
      faces[written++]=b;
      faces[written++]=pos[j+2]-base;
    }
    faces[written++]=tag;
  }
  console.log(part===mesh?"objects":part===mesh.cull?"shell":"floor",types);
}
if(!Number.isFinite(base)||!written||!faces.subarray(0,written).every(Number.isFinite))throw Error("Invalid geometry");
const plan=[];
for(const f of floors) {
  const profile=ceilingProfile(f);
  const lights=[],shelves=[];
  for(const it of f.items){
    const step=it.coords.map(toXY);
    if(it.kind==="stack"){
      shelves.push({foot:step.map(stacks.local),lo:f.z+it.z0,hi:f.z+it.z1});
      continue;
    }
    if(it.style==="wellDesk" || it.style==="fanDesk") {
      const north=it.style==="fanDesk";
      const [a,b,,d]=step.map(stacks.local);
      const w=Math.hypot(a[0]-b[0],a[1]-b[1]),depth=Math.hypot(a[0]-d[0],a[1]-d[1]);
      const length=north?1.127:Math.min(1.143,w*1.692/it.places);
      const p=(u,v)=>[a[0]+(b[0]-a[0])*u+(d[0]-a[0])*v,a[1]+(b[1]-a[1])*u+(d[1]-a[1])*v,f.z+it.z1+.395];
      const positions=north?[.5-.621/w,.5+.621/w]:
        Array.from({length:it.places/2},(_,i)=>(2*i+1)/it.places);
      for(const x of positions) {
        const y=1-(north?.093:.127)/depth,s=length/(2*w),t=.024/depth;
        lights.push({type:"task",p:[p(x-s,y-t),p(x+s,y-t),p(x+s,y+t),p(x-s,y+t)]});
      }
    }
    if(!["glow","light","dlight"].includes(it.kind)||it.z0<1.8)continue;
    const mount=ceilingMount(profile,it,step);
    lights.push({type:it.kind,p:step.map(p=>[...stacks.local(p),f.z+it.z0+(mount?mount.offset(p):0)])});
  }
  plan.push({level:f.level,z:f.z,foot:f.coords.map(stacks.plan),lights,shelves});
}
const relative=learning.angle-stacks.angle;
const mapping={origin:stacks.local(learning.origin),cos:Math.cos(relative),sin:Math.sin(relative)};
writeFileSync(resolve(dir,"surfaces.f32"),Buffer.from(faces.buffer,0,written*4));
writeFileSync(resolve(dir,"plans.json"),JSON.stringify({mapping,base,plan}));
console.log({base,mapping,lamps:plan.map(f=>f.lights.length),faces:written/10});
