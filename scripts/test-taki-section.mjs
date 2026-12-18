import assert from "node:assert/strict";
import test from "node:test";
import { gzipSync } from "node:zlib";
import * as THREE from "three";
import { softwareRenderer, createTakiPreview } from "../campus-sns/takiPlazaPreview.js";
import { TAKI_CUT_Y, TAKI_FLOOR_Y } from "../campus-sns/takiPlazaSection.js";

function canvas2D() {
  const ctx = {
    createImageData: (w,h) => ({ data: new Uint8ClampedArray(w*h*4) }),
    putImageData(pixels) { this.pixels = pixels.data; },
  };
  return {
    getContext: type => type === "2d" ? ctx : null,
    setAttribute() {}, addEventListener() {}, removeEventListener() {},
  };
}

test("software sections retain the exact covered pixels of crossing faces and expose the lower mesh", () => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute([
    -.8,-.8,0, .8,-.8,0, 0,.8,0,
    -.8,-.8,-.3, .8,-.8,-.3, .8,-.1,-.3,
  ],3));
  geometry.setAttribute("color",new THREE.Float32BufferAttribute([
    1,0,0, 1,0,0, 1,0,0, 0,1,0, 0,1,0, 0,1,0,
  ],3));
  geometry.setIndex([0,1,2,3,4,5]);
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,10);
  camera.position.z=2; camera.updateMatrixWorld();
  const canvas=canvas2D(), renderer=softwareRenderer(canvas), mesh=new THREE.Mesh(geometry);
  renderer.resize(64,64,1);
  function draw(height) {
    renderer.draw(mesh,camera,height);
    return canvas.getContext("2d").pixels.slice();
  }
  const full=draw(Infinity);
  for (const height of [-1,-.6,0,.45,1]) {
    const section=draw(height);
    for (let y=0; y<64; y++) for (let x=0; x<64; x++) {
      const offset=4*(y*64+x), worldY=1-2*(y+.5)/64;
      if (worldY>height) assert.equal(section[offset+3],0);
      else assert.deepEqual(section.subarray(offset,offset+4),full.subarray(offset,offset+4));
    }
  }
  // Looking down, the clipped roof used to write depth and hide the floor.
  camera.position.set(0,2,1); camera.lookAt(0,0,0); camera.updateMatrixWorld();
  const roof=draw(Infinity), cut=draw(-.2);
  let revealed=0;
  for(let i=0;i<cut.length;i+=4) if (roof[i]>240 && cut[i+1]>240) revealed++;
  assert.ok(revealed>0);
  geometry.userData.glassStart=3;
  const glazed=draw(-.2);
  assert.ok(glazed.some((v,i)=>i%4===3 && v>0 && v<255));
  assert.ok(draw(-1).every(v=>v===0));
  geometry.dispose(); mesh.material.dispose();
});

test("the section presets lie above their floor and below the next floor", () => {
  const floors=Object.keys(TAKI_FLOOR_Y);
  floors.forEach((floor,i) => {
    assert.ok(TAKI_CUT_Y[floor]>TAKI_FLOOR_Y[floor]);
    assert.ok(TAKI_CUT_Y[floor]<(TAKI_FLOOR_Y[floors[i+1]] ?? TAKI_CUT_Y.all));
  });
});

test("eye-level software rendering clips across the eye and near plane like a ray through each pixel", () => {
  const camera=new THREE.PerspectiveCamera(70,1,.25,6);
  camera.updateMatrixWorld();
  const geometry=new THREE.BufferGeometry();
  const verts=[
    -.47,.21,.6, -.92,-.76,-1.18, .43,.64,-.9,
    -3,-3,2, 3,-3,2, 0,3,2,
  ];
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));
  geometry.setAttribute("color",new THREE.Float32BufferAttribute([1,0,0,1,0,0,1,0,0,0,1,0,0,1,0,0,1,0],3));
  geometry.setIndex([0,1,2,3,4,5]);
  const canvas=canvas2D(), renderer=softwareRenderer(canvas), mesh=new THREE.Mesh(geometry);
  renderer.resize(70,70,1); renderer.draw(mesh,camera,Infinity);
  const pixels=canvas.getContext("2d").pixels;
  const ray=new THREE.Ray(), sample=new THREE.Vector3(), triangle=[0,3,6].map(i=>new THREE.Vector3().fromArray(verts,i));
  let filled=0;
  for(let y=0;y<70;y++) for(let x=0;x<70;x++) {
    ray.direction.set(2*(x+.5)/70-1,1-2*(y+.5)/70,.5).unproject(camera).normalize();
    const hit=ray.intersectTriangle(...triangle,false,sample);
    const visible=!!hit && -hit.z>=camera.near && -hit.z<=camera.far;
    const i=(70*y+x)*4;
    if (visible) filled++;
    assert.equal(pixels[i+1],0);
    assert.equal(pixels[i]===255,visible,`pixel ${x},${y}`);
  }
  assert.ok(filled>120 && filled<4600);
  mesh.geometry.dispose(); mesh.material.dispose(); renderer.dispose();
});

test("cutting the loaded mesh preserves screen registration, including after a pan and anchored zoom", async t => {
  const buffer=new TextEncoder().encode([
    "ply","format ascii 1.0","element vertex 3","property short x","property short y","property short z",
    "property uchar red","property uchar green","property uchar blue",
    "element face 1","property list uchar ushort vertex_indices","end_header",
    "-3000 -1500 -1000 255 0 0","3000 -1500 1000 0 255 0","0 3000 1200 0 0 255","3 0 1 2",
  ].join("\n")).buffer;
  let frame, project, resized, downloads=0;
  let responseBytes=buffer;
  const globals = {
    document:{ createElement:canvas2D }, window:{ devicePixelRatio:1 },
    requestAnimationFrame(cb) { frame=cb; return 1; }, cancelAnimationFrame() {},
    ResizeObserver:class { constructor(fn) { resized=fn; } observe() {} disconnect() {} },
    async fetch(path) {
      assert.equal(path,"/map-3d/taki-preview/plaza.ply.gz"); downloads++;
      return {ok:true,arrayBuffer:async()=>responseBytes};
    },
  };
  let view;
  t.after(()=>view?.dispose());
  for (const [key,value] of Object.entries(globals)) {
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>descriptor ? Object.defineProperty(globalThis,key,descriptor) : delete globalThis[key]);
  }
  const stage={clientWidth:160,clientHeight:100,replaceChildren(canvas){ this.canvas=canvas; }};
  view=createTakiPreview(stage,p=>{project=p;});
  await view.load(); frame();
  const marker=[1,1,-.5];
  const initial=project(marker);
  view.setCut(-1); frame();
  assert.deepEqual(project(marker),initial);
  view.scale(1.2,...initial); frame();
  const zoomed=project(marker);
  assert.ok(Math.hypot(zoomed[0]-initial[0],zoomed[1]-initial[1])<1e-8);
  view.pan(4,3); frame();
  const moved=project(marker);
  assert.ok(Math.hypot(moved[0]-initial[0]-4,moved[1]-initial[1]-3)<1e-8);
  view.setCut(1); frame();
  assert.deepEqual(project(marker),moved);
  await view.load("B1F"); frame();
  assert.deepEqual(project(marker),moved);
  assert.equal(downloads,1);
  function close(actual,expected) {
    assert.ok(Math.hypot(...actual.map((n,i)=>n-expected[i]))<1e-7,`${actual} != ${expected}`);
  }
  await t.test("a place stays at its screen anchor across sections, gestures and responsive layouts", () => {
    view.focusPlace({target:marker,yaw:1.1,tilt:1.25,zoom:3},{duration:0,screen:[.62,.48]});
    frame();
    close(project(marker),[99.2,48]);
    view.setCut(-.6); frame(); close(project(marker),[99.2,48]);
    view.rotate(4,-3); frame(); close(project(marker),[99.2,48]);
    const near=[1.1,1.2,-.4];
    const cursor=project(near);
    view.scale(1.4,...cursor); frame(); close(project(near),cursor);
    view.focusPlace({target:marker,tilt:1,zoom:2},{duration:0}); frame();
    stage.clientWidth=84; stage.clientHeight=144;
    view.setScreen([.5,.48]); resized(); frame();
    close(project(marker),[42,69.12]);
    stage.clientWidth=160; stage.clientHeight=100; resized();
    view.setScreen([.5,.5]); view.reset(); frame();
    close(project(marker),initial);
  });
  await t.test("flights interpolate, can be interrupted and honor reduced motion", () => {
    view.focusPlace({target:marker,zoom:4},{duration:1000});
    frame(performance.now()+420);
    const mid=project(marker);
    assert.ok(Math.hypot(mid[0]-initial[0],mid[1]-initial[1])>1);
    assert.ok(Math.hypot(mid[0]-80,mid[1]-50)>1);
    view.pan(2,1); frame(performance.now()+1300);
    close(project(marker),[mid[0]+2,mid[1]+1]);
    view.focusPlace({target:marker,yaw:.6,tilt:.9,zoom:4});
    frame(performance.now()+800);
    close(project(marker),[80,50]);
    window.matchMedia=()=>({matches:true});
    view.focusPlace(null); frame(performance.now());
    close(project(marker),initial);
    delete window.matchMedia;
  });
  await t.test("visits start on location, walk, stop to look and keep that pose for direct input", () => {
    const startLook=[0,0,0], endLook=[1.7,0,-1];
    const story={shots:[
      {at:0,eye:[0,0,3],look:startLook,fov:68},
      {at:.55,eye:[.8,0,3],look:[.8,0,0],fov:68},
      {at:1,eye:[.8,0,3],look:endLook,fov:61},
    ]};
    const events=[];
    view.focusPlace(null,{screen:[.6,.46],duration:0});
    view.visit(story,{duration:1000,onFinish:reason=>events.push(reason)});
    const start=performance.now();
    frame(start);
    close(project(startLook),[96,46]);
    assert.deepEqual(project([0,0,4]),[-1e6,-1e6]);
    const before=stage.canvas.getContext("2d").pixels.slice();
    view.setCut(-100); frame(start);
    assert.deepEqual(stage.canvas.getContext("2d").pixels,before);
    assert.ok(before.some((v,i)=>i%4===3 && v===255));
    frame(start+550);
    close(project([.8,0,0]),[96,46]);
    frame(start+1000);
    close(project(endLook),[96,46]); assert.deepEqual(events,["complete"]);
    view.rotate(10,-3); frame();
    const after=project(endLook);
    assert.ok(Math.hypot(after[0]-96,after[1]-46)>2); assert.deepEqual(events,["complete"]);
    view.scale(1.2); frame();
    assert.ok(Math.abs(project(endLook)[0]-96)>Math.abs(after[0]-96));
    view.reset(); frame(); close(project(endLook),[96,46]);
    view.visit(story,{duration:1000,onFinish:reason=>events.push(reason)});
    frame(start+2000); frame(start+2200);
    view.rotate(12,0); frame(start+2400);
    const stopped=project(startLook);
    frame(start+3600); close(project(startLook),stopped);
    assert.deepEqual(events,["complete","interrupted"]);
    window.matchMedia=()=>({matches:true});
    view.visit(story,{onFinish:reason=>events.push(reason)}); frame();
    close(project(endLook),[96,46]); assert.equal(events.at(-1),"complete");
    delete window.matchMedia;
    view.visit(story,{immediate:true}); frame(); close(project(endLook),[96,46]);
    view.focusPlace(null,{duration:0,screen:[.5,.5]}); frame();
    assert.equal(view.isVisiting,false);
    close(project(marker),initial);
  });
  await t.test("walking carries speed through an intermediate waypoint without leaving the authored segment", () => {
    const shots=[0,1,2].map(i=>({at:i/2,eye:[i,0,3],look:[i,0,0],fov:65}));
    view.visit({shots},{duration:1000});
    const start=performance.now();
    frame(start);
    const x=()=>project([1,0,0])[0];
    frame(start+498); const left=x();
    frame(start+500); const middle=x();
    frame(start+502); const right=x();
    assert.ok(left-middle>.07 && middle-right>.07);
    assert.ok(Math.abs((left-middle)-(middle-right))<1e-6);
    for(let i=0;i<=100;i++) {
      frame(start+500+5*i);
      assert.ok(x()<=middle+1e-6);
      assert.ok(project([2,0,0])[0]>=80-1e-6);
    }
    view.focusPlace(null,{duration:0});
    frame();
  });
  await t.test("a large software canvas restores resting detail without moving pins", async () => {
    stage.clientWidth=840; stage.clientHeight=500;
    resized(); view.reset(); frame();
    const before=project(marker);
    assert.equal(stage.canvas.width,840);
    view.pan(0,0); frame();
    assert.ok(stage.canvas.width<600);
    close(project(marker),before);
    await new Promise(resolve=>setTimeout(resolve,180)); frame();
    assert.equal(stage.canvas.width,840);
    close(project(marker),before);
    stage.clientWidth=160; stage.clientHeight=100; resized(); frame();
  });
  const gzip=gzipSync(new Uint8Array(buffer));
  responseBytes=Uint8Array.from(gzip).buffer;
  for (const backend of ["native","fallback"]) {
    await t.test(`a gzip response reconstructs the same mesh with the ${backend} decoder`, async sub => {
      if (backend==="fallback") {
        const original=Object.getOwnPropertyDescriptor(globalThis,"DecompressionStream");
        Object.defineProperty(globalThis,"DecompressionStream",{ configurable:true, value:undefined });
        sub.after(()=>Object.defineProperty(globalThis,"DecompressionStream",original));
      }
      // Each independently opened module has a fresh, empty model-download cache.
      const module=await import(`../campus-sns/takiPlazaPreview.js?decoder=${backend}`);
      const other=module.createTakiPreview(stage,p=>{project=p;});
      sub.after(()=>other.dispose());
      await other.load(); frame();
      assert.deepEqual(project(marker),initial);
    });
  }
});
