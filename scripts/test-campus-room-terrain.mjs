import assert from "node:assert/strict";
import test from "node:test";
import { performance } from "node:perf_hooks";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { burnTileRows,oversampleTile } from "../campus-sns/campusDemGrid.js";
import { toXY } from "../campus-sns/campusCoordinates.js";

const {dem}=await sampleSite({detail:true,day:"2026-12-17",fixtures:false});
const {north,terraces,shells,terrainSlopes,surveyGround,digs,paving}=dem;
const features=[north,...terraces,...shells,...terrainSlopes,surveyGround,...digs,...paving].filter(Boolean);
const xy=(x,y,z)=>toXY([360*x/2**z-180,Math.atan(Math.sinh(Math.PI*(1-2*y/2**z)))/(Math.PI/180)]);
const tile=(lng,lat,z)=>[Math.floor((lng+180)*2**z/360),Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*2**(z-1))];
function heights(x,y,z) {
  const a=new Float32Array(65536),f=2**(z-15);
  for(let j=0;j<256;j++)for(let k=0;k<256;k++){
    a[j*256+k]=dem._bilinear((x*256+k+.5)/f-.5,(y*256+j+.5)/f-.5);
  }
  return a;
}

test("oversampled DEM equals all four neighbour samples on tile and campus edges",()=>{
  const keys=Array.from(dem.tiles.keys(),s=>s.split("/").map(Number));
  for(const f of [2,4,8])for(const [a,b] of [keys[0],keys.at(-1)]){
    for(const [x,y] of [[a*f,b*f],[(a+1)*f-1,(b+1)*f-1]]){
      const original=heights(x,y,15+Math.log2(f));
      const patched=oversampleTile(x,y,f,(i,j)=>dem._px(i,j));
      assert.ok(original.every((z,i)=>Object.is(z,patched[i])),"tile edge "+x+"/"+y);
    }
  }
});

test("all display heights from the lecture wing to the auditorium agree with the full burn loop",t=>{
  let count=0,old=0,fast=0;
  for(const z of [16,17,18]){
    const [left,top]=tile(139.68329,35.60606,z),[right,bottom]=tile(139.68418,35.60426,z);
    for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
      const [w,n]=xy(x,y,z),[e,s]=xy(x+1,y+1,z);
      const ops=features.filter(({box})=>!(box[2]<w||box[0]>e||box[3]<s||box[1]>n));
      const xs=new Float64Array(256),ys=new Float64Array(256);
      for(let j=0;j<256;j++)[xs[j],ys[j]]=xy(x+(j+.5)/256,y+(j+.5)/256,z);
      let start=performance.now();
      const original=heights(x,y,z);
      for(let i=0;i<256;i++)for(let j=0;j<256;j++){
        let height=original[i*256+j];
        for(const layer of ops)height=layer.burn(xs[j],ys[i],height);
        original[i*256+j]=height;
      }
      old+=performance.now()-start;
      start=performance.now();
      const grid=oversampleTile(x,y,2**(z-15),(i,j)=>dem._px(i,j));
      burnTileRows(grid,xs,ys,ops);
      fast+=performance.now()-start;
      const diff=original.findIndex((height,k)=>!Object.is(height,grid[k]));
      assert.equal(diff,-1,`z${z}/${x}/${y} pixel ${diff}, ${original[diff]} != ${grid[diff]}`);
      count++;
    }
  }
  assert.ok(count>=3);
  t.diagnostic(`${count} DEM tiles, ${count*65536} heights. Reference ${old.toFixed(1)} ms, clipped spans ${fast.toFixed(1)} ms. Excludes network and PNG codecs.`);
});
