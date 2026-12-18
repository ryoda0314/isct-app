// Keep transparent faces in exactly the same draw order when specializing
// the southern materials. Run against the same two map tiles as the walk.
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import clip from "polygon-clipping";
import { dem } from "../campus-sns/campusDem.js";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { burnsGround, detailView, parseFeatures } from "../campus-sns/campus3dFeatures.js";
import { buildMesh,worldOf } from "../campus-sns/campus3dMesh.js";
import { storeAngle } from "../campus-sns/campus3dSouthStorePlan.js";
import { surfaceRuns,SOUTH_STORE,libraryPass } from "../campus-sns/campus3dSurfaceRuns.js";
import { southPass,southRuns,firstSouthPass,southPrograms,SOUTH_SALES,SOUTH_THREE,
  SOUTH_CLUB,SOUTH_ENTRIES,SOUTH_LAB } from "../campus-sns/campus3dSouthPass.js";

const p0=worldOf([0,0]),p1=worldOf([1,0]);
const kxy=Math.hypot(p0[0]-p1[0],p0[1]-p1[1]);
const a=Math.cos(storeAngle),b=Math.sin(storeAngle);
const xyz=(x,y,z=2)=>[(a*x-b*y)*kxy,-(b*x+a*y)*kxy/.9966762,z+31.9375];
const choices=[SOUTH_SALES,SOUTH_ENTRIES,SOUTH_CLUB,SOUTH_THREE,SOUTH_LAB];
test("direct visits request the matching surface, leaving other tours untouched",()=>{
  for(const [i,id] of ["seven","s8w","circle1","s3","s2"].entries()){
    assert.equal(firstSouthPass(id),choices[i]);
    assert.equal(libraryPass(choices[i]),false);
  }
  assert.equal(southPrograms.length,choices.length);
  assert.equal(firstSouthPass("i2"),null);
  assert.equal(firstSouthPass("s5"),null);
  assert.equal(firstSouthPass(),null);
});

test("ambiguous edges and mixed tags keep the full program for either index layout",()=>{
  const points=[[91,-164],[94,-181],[88,-128],[68,-175],[43,-144],[58,-176],[45,-174]];
  for(const packed of [false,true])for(const indexed of [false,true]){
    const col=[],pos=[];
    for(const [i,[x,y]] of points.entries())for(const j of [0,1,2]){
      const id=i===4||i===6||i===5&&j!==1?126:108;
      col.push(0,0,0,packed?id:id/255);
      pos.push(...xyz(i===6&&j===2?58:x+.01*j,y-.03*j));
    }
    const count=pos.length/3;
    const d={pos:new Float32Array(pos),count,col:packed?new Uint8Array(col):new Float32Array(col)};
    if(indexed)d.index=Uint32Array.from({length:count},(_,j)=>count-1-j);
    const base=surfaceRuns(d);
    assert.deepEqual(base.families,[SOUTH_STORE]);
    const result=southRuns(d,base,kxy,SOUTH_STORE);
    const expected=[SOUTH_SALES,SOUTH_LAB,SOUTH_CLUB,SOUTH_THREE,SOUTH_ENTRIES,SOUTH_STORE];
    assert.deepEqual(result.families,indexed?expected.reverse():expected);
    assert.deepEqual(result.ends,indexed?[6,9,12,15,18,21]:[3,6,9,12,15,21]);
    assert.equal(southRuns({...d,pos:null},base,kxy,SOUTH_STORE),base);
    assert.equal(southRuns(d,null,kxy,SOUTH_STORE),null);
  }
});

test("every surveyed southern triangle stays in its original bucket and draw order",async()=>{
  const inside=([x,y])=>x>139.6822&&x<139.68559&&y>35.6011&&y<35.60432;
  const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
  const features=detailView(parseFeatures(raw.features.filter(f=>f.coords.some(inside))),{detail:true,level:"all"});
  for(const y of [12911,12912]){
    const file=fileURLToPath(new URL("../public/map-dem/15/29098/"+y+".png",import.meta.url));
    const {data,info}=await sharp(file).removeAlpha().raw().toBuffer({resolveWithObject:true});
    const z=new Float32Array(info.width*info.height);
    for(let i=0;i<z.length;i++){
      const j=i*info.channels;
      z[i]=data[j]*256+data[j+1]+data[j+2]/256-32768;
    }
    dem.tiles.set("29098/"+y,z);
  }
  dem.setBurns(features.filter(burnsGround));
  const mesh=buildMesh(features,{groundAt:p=>dem.groundAt(p),clip,pal:PALETTES.light,
    slopes:dem.slopes,terraces:dem.terraces});
  const totals=new Map();
  for(const d of [mesh,...Object.values(mesh).filter(v=>v?.col&&v?.pos&&v?.count)]){
    const full=surfaceRuns(d),short=southRuns(d,full,kxy,SOUTH_STORE);
    if(!full?.families.includes(SOUTH_STORE)){
      assert.equal(short,full);
      continue;
    }
    const ends=[],families=[];
    let prev=0;
    for(const [i,end] of short.ends.entries()){
      const key=short.families[i];
      assert.ok(end>prev&&end%3===0);
      if(southPass(key))totals.set(key,(totals.get(key)||0)+(end-prev)/3);
      const f=southPass(key)?SOUTH_STORE:key;
      if(families.at(-1)===f)ends[ends.length-1]=end;
      else {families.push(f);ends.push(end);}
      prev=end;
    }
    assert.deepEqual(ends,full.ends);
    assert.deepEqual(families,full.families);
  }
  for(const family of choices)assert.ok(totals.get(family)>1000,"unused family "+family);
});
