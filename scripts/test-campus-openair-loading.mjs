import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { detailView, distToRing, parseFeatures, pointInRing, toLngLat, toXY } from "../campus-sns/campus3dFeatures.js";
import { nearbyPlants, planted } from "../campus-sns/campus3dPlantInput.js";
import { ringDistance, TOURS } from "../campus-sns/campus3dScenery.js";
import { isOpenAirTour, openAirInteriors } from "../campus-sns/campus3dOpenAirRooms.js";
import { avenueTrees } from "../campus-sns/campus3dTown.js";
import { buildVeg, createVegLayer } from "../campus-sns/campus3dVeg.js";
import { createDoorsLayer } from "../campus-sns/campus3dLayer.js";
import { createStarField } from "../campus-sns/campus3dStars.js";
import { pavingTiles } from "../campus-sns/campus3dPavingTiles.js";
import {
  LIBRARY_TILE, LIBRARY_PATH, LIBRARY_REST, libraryPass,
  surfaceRuns, renderRuns, outdoorRuns,
} from "../campus-sns/campus3dSurfaceRuns.js";

test("outdoor variants keep every selected triangle, its material and the order of translucent layers",()=>{
  const tags=[0,84,88,88,86,94,97,[94,88,94],93,113,0];
  const expected=[0,LIBRARY_REST,LIBRARY_TILE,LIBRARY_TILE,LIBRARY_REST,LIBRARY_PATH,LIBRARY_REST,6,LIBRARY_REST,8,0];
  for(const packed of [false,true])for(const indexed of [false,true]){
    const alpha=tags.flatMap(tag=>Array.isArray(tag)?tag:[tag,tag,tag]);
    const count=alpha.length;
    const col=packed ? new Uint8Array(count*4) : new Float32Array(count*4);
    const index=indexed ? Uint32Array.from(alpha,(_,i)=>count-1-i) : null;
    for(let i=0;i<count;i++)col[4*(index?index[i]:i)+3]=alpha[i]/(packed?1:255);
    const mesh={col,index,count};
    const original=surfaceRuns(mesh),before=structuredClone(original);
    const runs=outdoorRuns(mesh,original);
    assert.deepEqual(original,before);
    assert.deepEqual(original.families,[0,6,8,0]);
    assert.deepEqual(runs.families,expected.filter((x,i)=>x!==expected[i-1]));
    assert.equal(outdoorRuns(mesh,null),null);
    for(const ranges of [[0,count],[0,9,12,6,21,12]])for(const ordered of [true,false])for(const batch of [false,true]){
      let material;
      const drawn=[],add=(first,n)=>{
        for(let j=first;j<first+n;j+=3){
          const i=j/3;
          assert.equal(material,expected[i]);
          assert.equal(libraryPass(material),i>=1 && i<=8);
          drawn.push(i);
        }
      };
      const gl={drawArrays:(_,i,n)=>add(i,n),drawElements:(_,n,t,offset)=>add(offset/4,n)};
      const multi=batch?{
        multiDrawArraysWEBGL(_,starts,a,sizes,b,n){for(let i=0;i<n;i++)add(starts[a+i],sizes[b+i]);},
        multiDrawElementsWEBGL(_,sizes,a,type,offsets,b,n){for(let i=0;i<n;i++)add(offsets[b+i]/4,sizes[a+i]);}
      }:null;
      renderRuns(gl,multi,{runs,index},ranges,ordered,x=>{material=x;});
      const want=tags.map((_,i)=>i).filter(i=>ranges.length===2 || (i!==3 && i!==6));
      assert.deepEqual(ordered?drawn:drawn.sort((a,b)=>a-b),want);
    }
  }
});

test("outside tour cameras request close rooms, including the landing before the visitor walks",()=>{
  const url=new URL("../public/map-3d/features.json",import.meta.url);
  const rings=new Map();
  for (const f of detailView(parseFeatures(JSON.parse(readFileSync(url,"utf8"))))) {
    if(f.type!=="floor" || !f.host || !f.coords?.length)continue;
    if(!rings.has(f.host))rings.set(f.host,[]);
    rings.get(f.host).push(f.coords.map(toXY));
  }
  const tours=TOURS.filter(t=>isOpenAirTour(t.id));
  assert.deepEqual(tours.map(t=>t.id).sort(),["campus","gate","green","pond","sakura","west"]);
  assert.ok(!isOpenAirTour(null) && !isOpenAirTour("seven"));
  for (const tour of tours){
    const initial=openAirInteriors(rings,tour.air,null,tour,null);
    const walker={scenicStop:tour.id};
    const walking=openAirInteriors(rings,tour.walk,walker,null,initial);
    assert.ok(walking && initial);
    for (const [id,floors] of rings){
      if(floors.some(r=>ringDistance(r,tour.walk)<19)){
        assert.ok(initial.has(id),tour.id+" at preview "+id);
        assert.ok(walking.has(id),tour.id+" walking "+id);
      }
    }
    if(tour.id==="gate")assert.ok(initial.has("stn-under"));
    if(tour.id==="sakura"){
      const previous=[...rings].filter(([,v])=>v.some(r=>ringDistance(r,tour.air)<88));
      assert.ok(previous.length>=9);
      for (const p of [[48.92,68.79],[49.60,74.5],[48.7,63]])
        assert.equal(openAirInteriors(rings,p,walker,null,walking).size,0);
    }
  }
});

test("outdoor loading preserves the normal interior, map, route and free camera behaviour",()=>{
  const preview=TOURS.find(t=>t.id==="sakura");
  const w={scenicStop:preview.id},p=preview.walk;
  const r=x=>[[x,65],[x,70],[x+2,70],[x+2,65]];
  const rings=new Map([["beside",[r(46)]],["behind",[r(80)]],["distant",[r(210)]]]);
  assert.deepEqual([...openAirInteriors(rings,p,w,null)],["beside"]);
  assert.deepEqual([...openAirInteriors(rings,p,w,null,new Set(rings.keys()))],["beside","behind"]);
  for(const edit of [{fly:true},{noclip:true},{host:"beside"},{veh:{ride:true}},
    {auto:true},{interiorStop:"w5-1f-floor"},{scenicStop:"foyer"}])
    assert.equal(openAirInteriors(rings,p,{...w,...edit},preview),null);
  assert.equal(openAirInteriors(rings,[205,67],w,preview),null);
  assert.equal(openAirInteriors(rings,[0,0],null,preview),null);
  assert.equal(openAirInteriors(rings,null,w,null),null);
  assert.equal(openAirInteriors(rings,preview.air,null,{...preview,floor:"w5-1f-floor"}),null);
});

test("schedule whole beds and actual hedge segments around both arrival points",()=>{
  const tree=x=>({type:"tree",height:8,coords:[[x,0]]});
  const trees=Array.from({length:80},(_,i)=>tree(10+i));
  const bed={type:"surface",kind:"shrubs",coords:[[-99,93],[-99,-99],[99,-99],[99,93]]};
  const edge={type:"wall",kind:"hedge",coords:[[88,1],[-90,1]]};
  const open={...edge,coords:[[-105,0],[-105,98],[107,98],[107,0]]};
  const atSpawn=tree(144), all=[...trees,bed,edge,open,atSpawn];
  const near=nearbyPlants(all,[0,0],p=>p,[145,0]);
  assert.equal(near.size,50);
  for (const f of [atSpawn,bed,edge,trees[0]]) assert.ok(near.has(f));
  assert.ok(!near.has(open),"an open hedge must not gain a closing edge");
  assert.ok(!nearbyPlants(all,[0,0],p=>p,[NaN,0]).has(atSpawn));
});

test("the first delivery covers the walk entrances for both desktop and portrait tours",()=>{
  const url=new URL("../public/map-3d/features.json",import.meta.url);
  const plants=detailView(parseFeatures(JSON.parse(readFileSync(url,"utf8"))))
    .concat(avenueTrees()).filter(f=>planted(f)&&f.coords?.length);
  const indexed=plants.map(f=>[f,f.coords.map(toXY)]);
  for(const {air,portrait,walk,id} of TOURS) {
    if (!walk || !air) continue;
    const [x,y]=walk;
    for(const center of [air,portrait].filter(Boolean)) {
      const near=nearbyPlants(plants,center.slice(0,2),toXY,[x,y]);
      if(!near)continue; // An unsplit delivery contains the full scene.
      assert.ok(near.size<=50);
      for(const [f,points] of indexed) {
        if(near.has(f)) continue;
        const inside=f.type!=="wall" && points.length>2 && pointInRing(x,y,points);
        const gap=inside ? 0 : f.type==="tree" ? Math.hypot(points[0][0]-x,points[0][1]-y) :
          f.type==="wall" ? Math.min(...points.slice(1).map((p,i)=>distToRing(x,y,[points[i],p]))) :
          distToRing(x,y,points);
        assert.ok(gap>=25, id+" starts "+gap.toFixed(1)+" m from deferred "+f.id);
      }
    }
  }
});

test("streamed cells retain all vertex bytes, shoots, culling boxes and shadows",()=>{
  const trees=Array.from({length:96},(_,i)=>({
    id:"tree-stream-"+i, type:"tree", kind:i%2?"ginkgo":"broad", crown:8, height:12,
    coords:[toLngLat([i*9,i%5])],
  }));
  const ground=()=>34, whole=buildVeg(trees,ground), parts=[];
  parts.push(buildVeg(trees,ground,{onChunk:v=>parts.push(v)}));
  assert.ok(parts.length>1);
  assert.equal(parts.reduce((n,p)=>n+p.trees,0),whole.trees);
  assert.deepEqual(parts.flatMap(p=>p.shadows),whole.shadows);
  const boxes=p=>p.solid.ranges.map(r=>[r.count,...r.bounds]);
  assert.deepEqual(parts.flatMap(boxes),boxes(whole));
  const wood=Buffer.concat(parts.map(p=>Buffer.from(p.solid.buf)));
  assert.ok(wood.equals(Buffer.from(whole.solid.buf)));
  const shoots=p=>p.shoots.groups.map(g=>Buffer.from(p.shoots.buf,g.start*48,g.count*48));
  const expected=shoots(whole).sort(Buffer.compare), actual=parts.flatMap(shoots).sort(Buffer.compare);
  assert.equal(actual.length,expected.length);
  expected.forEach((s,i)=>assert.ok(s.equals(actual[i]),"shoot group "+i));
});

// Emulate a driver whose wood and leaf programs take several frames
// to link. A synchronous status query while linking would freeze input.
function testGL(parallel,entry){
  const alive=new Set(), programs=[];
  const object=()=>{const handle={};alive.add(handle);return handle;};
  const drop=handle=>assert.ok(alive.delete(handle),"handle released twice");
  const gl={
    LINK_STATUS:1, drawingBufferWidth:960,drawingBufferHeight:540,
    getExtension:()=>parallel?{COMPLETION_STATUS_KHR:2}:null,
    createProgram(){
      const p=object();
      if(entry && !programs.length)p.ready=true; // plain vertex colour
      programs.push(p);
      return p;
    },
    getProgramParameter(p,key){
      if(key===2)return !!p.ready;
      assert.ok(!parallel || p.ready,"read LINK_STATUS before completion");
      return true;
    },
    createShader:object,createBuffer:object,createVertexArray:object,
    deleteShader:drop,deleteBuffer:drop,deleteVertexArray:drop,deleteProgram:drop,
    getUniformLocation:(p,name)=>name,getAttribLocation:(p,name)=>name,
    isEnabled:()=>false,getParameter:()=>null,
  };
  for(const name of ["linkProgram","attachShader","compileShader","shaderSource","bindBuffer",
    "bindVertexArray","bufferData","useProgram","uniform1f","uniform2f","uniform3fv","uniform4fv",
    "uniform1i","uniform4f","uniformMatrix4fv","enableVertexAttribArray","disableVertexAttribArray",
    "vertexAttribDivisor","vertexAttribPointer","disable","enable","depthMask","drawArrays"])
    gl[name]=()=>{};
  gl.depthFunc=gl.blendFunc=()=>{};
  return {gl,programs,alive};
}

test("night sky leaves the layer responsive during linking and releases pending or drawn stars",()=>{
  for(const parallel of [true,false]){
    for(const earlyExit of [true,false]){
      const {gl,programs,alive}=testGL(parallel);
      let drawn=0,vao,blend;
      gl.ONE=1;gl.ONE_MINUS_SRC_ALPHA=771;
      gl.getParameter=()=>assert.fail("synchronous readback in the sky pass");
      gl.bufferSubData=gl.uniformMatrix3fv=gl.blendFuncSeparate=()=>{};
      gl.bindVertexArray=h=>{vao=h;};
      gl.blendFunc=(src,dst)=>{blend=[src,dst];};
      gl.drawArraysInstanced=(mode,start,n,count)=>{
        assert.ok(vao && n===4 && count>500);
        drawn++;
      };
      const stars=createStarField(gl,"");
      const draw=()=>stars.draw([],{},[],new Date("2026-11-06T19:38:28+09:00"),0,{clientWidth:960,clientHeight:540});
      if(parallel){
        assert.equal(draw(),false);
        assert.equal(drawn,0);
      }
      if(!earlyExit){
        programs[0].ready=true;
        assert.equal(draw(),true);
        assert.equal(draw(),true);
        assert.equal(drawn,2);
        assert.equal(vao,null);
        assert.deepEqual(blend,[1,771]);
      }
      stars.remove();
      assert.equal(alive.size,0);
    }
  }
});

function driver(parallel=true,entry=null){
  const {gl,programs,alive}=testGL(parallel,entry);
  const rendering=[];
  gl.useProgram=p=>rendering.push(p);
  const layer=entry ? createDoorsLayer({
    light:{position:[1,210,30],intensity:.8,color:"#ffffff"},frame:entry,
  }) : createVegLayer({lite:true});
  const map={transform:{worldSize:1,fovInRadians:1},triggerRepaint(){}};
  layer.onAdd(map,gl);
  const uploads=[];
  gl.bufferData=(target,bytes)=>uploads.push(bytes.byteLength);
  const draw=()=>layer.render(gl,{modelViewProjectionMatrix:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]});
  const remove=()=>{layer.onRemove();assert.equal(alive.size,0);};
  return {layer,programs,draw,remove,uploads,rendering};
}

test("outdoor glass links without blocking the first frame, including motion and early exit",()=>{
  const triangle=()=>({count:3,pos:new Float32Array(9),nrm:new Float32Array(9),col:new Uint8Array(12)});
  let leaf={solid:triangle(),glass:triangle()};
  const entry=()=>leaf;
  const d=driver(true,entry);
  assert.equal(d.programs.length,2);
  d.draw();
  assert.equal(d.rendering.at(-1),d.programs[0]);
  leaf={solid:triangle(),glass:triangle()};
  d.draw();
  assert.equal(d.uploads.length,12);
  d.programs[1].ready=true;
  d.draw();
  assert.equal(d.uploads.length,12);
  assert.equal(d.rendering.at(-1),d.programs[1]);
  d.remove();
  const cancelled=driver(true,entry);
  cancelled.draw();
  cancelled.remove();
  const sync=driver(false,entry);
  sync.draw();
  assert.equal(sync.programs.length,1);
  sync.remove();
});

function batch(withGrass=false){
  const solid={buf:new ArrayBuffer(0),ranges:[]};
  if(withGrass)solid.grass={frame:[[0,0],[0,100],[-100,0]],planes:new Float32Array(0),rows:[0,0]};
  return {solid,shoots:{buf:new ArrayBuffer(0),groups:[]}};
}

test("a queued worker backlog uploads one complete batch per repaint and drops stale work",()=>{
  const {layer,draw,remove,uploads}=driver(false);
  let seen=0;
  for(let i=1;i<=4;i++){
    const data=batch();
    data.solid.buf=new ArrayBuffer(28*i);
    layer.setTrees(data,i!==1,i===1?()=>seen++:null);
  }
  draw();
  assert.deepEqual(uploads,[28,0]);
  assert.equal(seen,1);
  draw();
  assert.deepEqual(uploads,[28,0,56,0]);
  layer.setTrees(batch(),false,()=>seen++);
  draw();draw();
  assert.deepEqual(uploads,[28,0,56,0,0,0]);
  assert.equal(seen,2);
  remove();
});

test("show the foreground once while the remote trees and lawn are still compiling",()=>{
  const {programs,draw,layer,remove}=driver();
  let shown=0;
  assert.equal(programs.length,2);
  layer.setTrees(batch(true),false,()=>shown++);
  assert.equal(programs.length,3);
  draw();
  programs[0].ready=true;draw();
  assert.equal(shown,0);
  programs[1].ready=true;draw();
  assert.equal(shown,1);
  layer.setTrees(batch(),true);
  draw();
  programs[2].ready=true;
  draw();
  assert.equal(shown,1);
  layer.setTrees(batch(true),false,()=>shown++);
  draw();
  assert.equal(shown,2);
  assert.equal(programs.length,3,"a terrain edit should reuse the same turf program");
  remove();
});

test("cancel pending work and only announce the most recent replacement",()=>{
  const cancelled=driver();
  cancelled.layer.setTrees(batch(true),false,()=>assert.fail("stale draw"));
  cancelled.draw();
  cancelled.remove();
  const {layer,remove,draw}=driver(false);
  let shown=0;
  layer.setTrees(batch(),false,()=>assert.fail("superseded"));
  layer.setTrees(batch(),false,()=>shown++);
  layer.setTrees(batch(),true);
  draw();draw();
  assert.equal(shown,1);
  remove();
});

test("the first tile requests only its own materials, shared by concurrent readers",async t=>{
  const files=[];
  const ctx={
    clearRect(){},setTransform(){},drawImage(){},fill(){},createPattern:()=>({setTransform(){}}),
  };
  const mocks={
    Path2D:class {moveTo(){} lineTo(){} closePath(){}},
    DOMMatrix:class {},
    OffscreenCanvas:class {getContext(){return ctx;} transferToImageBitmap(){return {};}},
    createImageBitmap:async()=>({width:4}),
    fetch:async url=>{files.push(url);return {ok:true,blob:async()=>({})};}
  };
  for(const [key,value] of Object.entries(mocks)){
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key];});
    globalThis[key]=value;
  }
  const tile=(lng,lat)=>[20,Math.floor((lng+180)/360*2**20),
    Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*2**19)];
  const feature=(x,y,paving)=>({properties:{paving},geometry:{type:"Polygon",coordinates:[
    [[x,y],[x+.000025,y],[x+.000025,y+.000025],[x,y+.000025],[x,y]]
  ]}});
  const render=pavingTiles({features:[
    feature(139.6835,35.6048,"roseFlags"),feature(139.686,35.607,"exposedFlags")
  ]});
  const near=tile(139.6835,35.6048);
  assert.deepEqual(files,[]);
  await Promise.all([render(...near),render(...near)]);
  assert.deepEqual(files,["/map-3d/paving/roseFlags.png"]);
  await render(...tile(139.686,35.607));
  assert.equal(files.at(-1),"/map-3d/paving/exposedFlags.png");
});
