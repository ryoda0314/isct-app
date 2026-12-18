// Load the same published terrain tiles, stair surfaces, excavations and
// bridge decks as the 3D walker. Use one set of features per test process.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import sharp from "sharp";
import { burnsGround, prepareBridge, stairsPath } from "../campus-sns/campus3dFeatures.js";
import { dem } from "../campus-sns/campusDem.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";

const root=new URL("../public/",import.meta.url);
export const groundAt=ll=>dem.groundAt(ll);

export async function walkingWorld(features){
  const rootDEM=new URL("map-dem/15/",root);
  for(const x of readdirSync(rootDEM)){
    const folder=new URL(x+"/",rootDEM);
    for(const y of readdirSync(folder)){
      if(!y.endsWith(".png"))continue;
      const {data,info}=await sharp(readFileSync(new URL(y,folder))).removeAlpha().raw().toBuffer({resolveWithObject:true});
      assert.equal(info.channels,3);
      dem.tiles.set(x+"/"+y.slice(0,-4),Float32Array.from({length:info.width*info.height},
        (_,i)=>data[3*i]*256+data[3*i+1]+data[3*i+2]/256-32768));
    }
  }
  dem.setBurns(features.filter(burnsGround));
  const decks=features.filter(f=>f.type==="bridge" && f.surface!=="rail")
    .map(f=>prepareBridge(f,groundAt)).filter(Boolean)
    .concat(dem.slopes.filter(s=>s.f.type==="stairs").map(stairsPath));
  return walkWorld({data:{buildings:[]},features,groundAt,decks,digs:dem.digs,surfaceAt:p=>dem.surfaceAt(p)});
}
