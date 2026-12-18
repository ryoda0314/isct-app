// Material dispatch must work on the linear mesh, a reordered indexed
// mesh, the phone interior pass and WebGL contexts without multi-draw.
import test from "node:test";
import assert from "node:assert/strict";
import { surfaceRuns, renderRuns, ISHIKAWADAI, COURT_GLASS } from "../campus-sns/campus3dSurfaceRuns.js";
import { surfaceProgram } from "../campus-sns/campus3dSunMaterials.js";

function data(tags,packed,reverse){
  const count=tags.length*3;
  const index=reverse?Uint32Array.from({length:count},(_,i)=>count-i-1):undefined;
  const col=new (packed?Uint8Array:Float32Array)(count*4);
  for(let k=0;k<count;k++)col[4*(index?index[k]:k)+3]=tags[Math.floor(k/3)]/(packed?1:255);
  return {count,col,index};
}

test("Program runs distinguish room lighting, glass, the court, black lacquer and campus finishes",()=>{
  const tags=[255,40,41,42,45,46,47,48,56,57,58,59,62,63,64,65,66,67,68,69,219,255];
  for(const packed of [false,true])for(const index of [false,true]){
    const r=surfaceRuns(data(tags,packed,index));
    assert.deepEqual(r.families,[0,1,2,1,0,3,0,4,0]);
    assert.deepEqual(r.ends,[2,5,7,10,11,14,16,19,22].map(n=>n*3));
    assert.equal(surfaceRuns(data([58,128,164,178,225,226,252,255],packed,index)),null);
  }
  for(const [i,k] of ["CAMPUS","ROOM_SURFACE","PANELS","COURTYARD","POLISH","PUBLIC_ROOM"].entries()){
    const shaders=surfaceProgram({drawBuffers:true},(_,v,f)=>[v,f],true,true,i);
    for(const src of shaders){
      assert.ok(src.includes("#define "+k+"\n"));
      assert.equal(src.includes("#define DEPTH\n"),i===0||i===3);
    }
  }
});

test("Ishikawadai preserves the clock, white metal, stone and light tags between its panes",()=>{
  const tags=[166,167,168,169,170,171,172,173,174,175,176,177,180,181,182,183,184,185,186,187,188,189,190];
  for(const packed of [false,true])for(const index of [false,true]){
    const r=surfaceRuns(data(tags,packed,index));
    assert.deepEqual(r.families,[0,ISHIKAWADAI,0,ISHIKAWADAI,0,ISHIKAWADAI,0,ISHIKAWADAI,0,ISHIKAWADAI,0]);
    // These pre-existing materials also occur in the packed mesh.
    // A concrete bench, a hedge and the statue must not become windows.
    assert.equal(surfaceRuns(data([150,159,187],packed,index)),null);
    // I2 reuses its entrance tag on the upper face. Preserve the
    // original reflective metal for Hisho (0.625 rounds to 159).
    const glass=surfaceRuns(data([148,149,150,151,152,153,154,155,156,157,158,159,160],packed,index));
    assert.deepEqual(glass.families,[COURT_GLASS,0,COURT_GLASS,ISHIKAWADAI,0]);
    assert.deepEqual(glass.ends,[6,9,24,33,39]);
    assert.deepEqual(r.ends,[1,5,8,10,13,17,18,19,21,22,23].map(n=>n*3));
  }
  const programs=surfaceProgram({drawBuffers:true},(_,v,f)=>[v,f],true,true,ISHIKAWADAI);
  for(const src of programs){
    assert.ok(src.includes("#define ISHIKAWADAI\n"));
    assert.ok(src.includes("#define DEPTH\n"));
    assert.ok(!src.includes("#define CAMPUS\n"));
  }
});

function record(b,ranges,useMulti,ordered){
  let current=-1;
  const draws=[];
  function read(first,count){
    assert.ok(first%3===0 && count%3===0 && count>0);
    for(let j=first;j<first+count;j+=3)draws.push([j,current]);
  }
  const gl={
    TRIANGLES:4,UNSIGNED_INT:5125,
    drawArrays:(_,first,n)=>read(first,n),
    drawElements:(_,n,t,offset)=>read(offset/4,n)
  };
  const ext={
    multiDrawArraysWEBGL(_,first,k,sizes,j,n){
      assert.ok(!b.index);
      for(let a=0;a<n;a++)read(first[a+k],sizes[a+j]);
    },
    multiDrawElementsWEBGL(_,sizes,j,t,first,k,n){
      assert.equal(t,gl.UNSIGNED_INT);
      assert.ok(b.index);
      for(let a=0;a<n;a++)read(first[a+k]/4,sizes[a+j]);
    }
  };
  renderRuns(gl,useMulti?ext:null,b,ranges,ordered,f=>{current=f;});
  if(!ordered)draws.sort(([a],[b])=>a-b);
  return draws;
}
test("Culled and partial spans draw once, and blended surfaces preserve the original order",()=>{
  for(const indexed of [false,true])for(const useMulti of [true,false])for(const same of [false,true]){
    const kinds=[178,51,46,59,68,82];
    const t=Array.from({length:683},(_,j)=>same?0:Math.floor(j/2)%kinds.length);
    const b=data(t.map(i=>kinds[i]),true,indexed);
    b.runs=structuredClone(surfaceRuns(b));
    const copy=b.index?.slice();
    for(const ranges of [[0,b.count],[3,3,15,99,138,171,492,12,606,1200,2040,9],[],[6,3],[99,1500]]){
      const want=[];
      for(let i=0;i<ranges.length;i+=2)for(let j=0;j<ranges[i+1];j+=3){
        const at=ranges[i]+j;
        want.push([at,t[at/3]]);
      }
      for(const ordered of [false,true])assert.deepEqual(record(b,ranges,useMulti,ordered),want);
    }
    assert.deepEqual(b.index,copy);
  }
});
