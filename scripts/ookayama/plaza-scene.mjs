// Export only scene geometry, in metres relative to the architectural grid.
// This file is an intermediate for plaza_light.py. No render buffers, photos,
// online map tiles, camera frames or image colours enter the lighting solve.
import { mkdirSync,readFileSync,writeFileSync } from "node:fs";
import { resolve } from "node:path";
import clip from "polygon-clipping";
import { normalizeFeature,detailView } from "../../campus-sns/campus3dFeatures.js";
import { buildMesh,worldOf } from "../../campus-sns/campus3dMesh.js";
import { TAKI_SHELL,plazaAB,BULB,STRIP,FILAMENT,SHADE,LCD } from "../../campus-sns/campus3dTakiSpace.js";
import { sampleSite } from "./ground-test.mjs";

const dir=resolve(process.argv[2]||"out/plaza-light");
mkdirSync(dir,{recursive:true});
const {groundAt,dem}=await sampleSite({fixtures:false});
const ids=new Set([TAKI_SHELL,"tmv8s2rdw3dvc","smv8u1f9u5xbl","ent-walk","gate-lw-fence"]);
const raw=JSON.parse(readFileSync("public/map-3d/features.json","utf8")).features;
const site=detailView(raw.filter(f=>ids.has(f.id)||/^(taki-|lw-)/.test(f.id)).map(normalizeFeature),{detail:true,level:"all"});
dem.setBurns(site);
const floor=site.find(f=>f.id==="taki-int-1f");
const base=groundAt(floor.groundRef);
const [east]=worldOf([1,0]), [,north]=worldOf([0,1]);
const mesh=buildMesh(site,{groundAt,terraces:dem.terraces,slopes:dem.slopes,digs:dem.digs,clip});
const floors=site.filter(f=>f.type==="floor").map(f=>[f.id,f.z]);
const total=(mesh.count+mesh.cull.count+mesh.floors.count)/3;
let written=0;
const faces=new Float32Array(total*10);
const lights=[BULB,STRIP,FILAMENT];
for(const part of [mesh,mesh.cull,mesh.floors]) {
  const {pos,col}=part,types={};
  for(let i=0;i<part.count;i+=3) {
    const material=part===mesh.floors ? 0 : Math.round(col[4*i+3]*255);
    types[material]=(types[material]||0)+1;
    // Glass and open mesh are not opaque to skylight. Loose moving glass
    // doors use their own renderer and never enter this static scene.
    if([219,222,224].includes(material))continue;
    // Workshop windows use the mirror shader. The glass passes light.
    // Leave the mullions, lintels and all the actual screens in the BVH.
    if(material===LCD && pos[i*3+2]-base< -5.15){
      const [a,b]=plazaAB([pos[i*3]/east,pos[i*3+1]/north]);
      if(a>14 && b<.42)continue;
    }
    // Solve the public counter with its shutter up, as in the day walk.
    if(material===SHADE && pos[i*3+2]-base< -1.8)continue;
    for(let j=i*3;j<i*3+9;j+=3) {
      const [a,b]=plazaAB([pos[j]/east,pos[j+1]/north]);
      faces[written++]=a;
      faces[written++]=b;
      faces[written++]=pos[j+2]-base;
    }
    faces[written++]=material;
  }
  console.log(part===mesh?"objects":part===mesh.cull?"shell":"floor",types);
}
if(!Number.isFinite(base)||!written||!faces.subarray(0,written).every(Number.isFinite))throw Error("Invalid geometry");
writeFileSync(resolve(dir,"surfaces.f32"),Buffer.from(faces.buffer,0,written*4));
console.log({base,floors,lights,faces:written/10});
