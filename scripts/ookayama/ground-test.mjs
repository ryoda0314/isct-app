import {readFileSync, readdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import sharp from "sharp";
import {dem} from "../../campus-sns/campusDem.js";
import {parseFeatures,featuresAt,detailView,burnsGround,toLngLat,toXY,prepareBridge,stairsPath,replacedBuildings} from "../../campus-sns/campus3dFeatures.js";
import {BASEMAP} from "../../campus-sns/campusBasemapData.js";
import {walkWorld} from "../../campus-sns/campus3dWalk.js";
import {buildingHeight} from "../../campus-sns/campusMap3d.js";
import {cutPassages} from "../../campus-sns/campus3dBuildings.js";

export async function sampleSite({detail=false, day="2026-12-16", fixtures=true}={}) {
  const root=new URL("../../public/map-dem/15/",import.meta.url);
  for(const x of readdirSync(root)) {
    const dir=new URL(x+"/",root);
    for(const name of readdirSync(dir)) {
      const {data,info}=await sharp(fileURLToPath(new URL(name,dir))).removeAlpha().raw().toBuffer({resolveWithObject:true});
      const v=new Float32Array(info.width*info.height);
      for(let i=0;i<v.length;i++){
        const k=i*info.channels;
        v[i]=data[k]*256+data[k+1]+data[k+2]/256-32768;
      }
      dem.tiles.set(x+"/"+name.replace(".png",""),v);
    }
  }
  const raw=JSON.parse(readFileSync(new URL("../../public/map-3d/features.json",import.meta.url)));
  const features=detailView(featuresAt(parseFeatures(raw),day),{detail,level:"all"});
  dem.setBurns(features.filter(burnsGround));
  const groundAt=p=>dem.groundAt(p);
  const deck=features.filter(f=>f.type==="bridge").map(f=>prepareBridge(f,groundAt)).filter(Boolean);
  const decks=[...deck,...dem.slopes.filter(s=>s.f.type==="stairs").map(stairsPath)];
  const replaced=replacedBuildings(features,BASEMAP.buildings);
  const heights=BASEMAP.buildings.map(buildingHeight);
  const cut=fixtures?await cutPassages(BASEMAP.buildings,heights,features.filter(f=>f.type==="passage"),groundAt,replaced):null;
  // Match CampusMap3D: only the explicitly modelled lamps are solid.
  const world=()=>walkWorld({data:BASEMAP,features,replaced,heights,cut,decks,town:true,
    groundAt,surfaceAt:p=>dem.surfaceAt(p),digs:dem.digs});
  return {features,dem,decks,groundAt,world,at:(x,y)=>groundAt(toLngLat([x,y])),xy:toXY};
}
