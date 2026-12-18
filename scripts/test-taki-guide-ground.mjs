import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import test from "node:test";
import * as THREE from "three";
import { readPlazaGeometry, createTakiPreview } from "../campus-sns/takiPlazaPreview.js";
import { TAKI_GUIDE_STOPS } from "../campus-sns/takiPlazaGuide.js";

const directory=new URL("../public/map-3d/taki-preview/",import.meta.url);

test("the approach steps occupy the foreground of the opening view", () => {
  const pose=TAKI_GUIDE_STOPS[0].camera;
  const target=new THREE.Vector3(...pose.target);
  const view=new THREE.OrthographicCamera(-65,65,35,-35,.1,500);
  view.position.set(Math.sin(pose.yaw)*Math.cos(pose.tilt),Math.sin(pose.tilt),Math.cos(pose.yaw)*Math.cos(pose.tilt))
    .multiplyScalar(120).add(target);
  view.lookAt(target); view.updateMatrixWorld();
  const landing=new THREE.Vector3(12,-4.5,-31.36).project(view);
  const building=new THREE.Vector3(6,5,-3).project(view);
  assert.ok(landing.z<building.z,"the steps should be closer to the camera");
  assert.ok(landing.y<building.y-.15,"the building should rise beyond the steps");
});

test("a level plane surrounds the building and leaves the basement and exterior stairs open", () => {
  const bytes=gunzipSync(readFileSync(new URL("plaza.ply.gz",directory)));
  const ground=readPlazaGeometry(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
  assert.ok(ground.userData.groundCount>0);
  ground.setDrawRange(0,ground.userData.groundCount);
  const object=new THREE.Mesh(ground,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  const down=new THREE.Vector3(0,-1,0);
  function surface(x,z) {
    return new THREE.Raycaster(new THREE.Vector3(x,90,z),down).intersectObject(object)[0];
  }
  for (const [x,z] of [[0,0],[9,-6],[12,-31.36],[-.45,-15.7]]) {
    const hit=surface(x,z);
    assert.ok(hit?.point.y<-8,"the earth below the cutaway must be below the B2 floor at "+[x,z]);
    const groundTint=new THREE.Color().fromBufferAttribute(ground.attributes.color,hit.face.a);
    assert.equal(groundTint.getHex(),0xdcdfd5,"the bottom of the open section matches the surrounding plane");
  }
  for (const [x,z] of [[75,0],[-75,0],[0,75],[0,-75],[250,-400],[-650,250]]) {
    assert.ok(Math.abs(surface(x,z)?.point.y)<.001,"distant ground is level at "+[x,z]);
  }
  object.material.dispose(); ground.dispose();
});

test("the ground reaches the edges of the actual portrait overview and its expanded view", async t => {
  let pixels, nextFrame, onResize, view;
  const context={
    createImageData: (w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData(image) { pixels=image.data; },
  };
  const canvas=()=>({getContext: type=>type==="2d" ? context : null,
    setAttribute() {}, addEventListener() {}, removeEventListener() {}});
  const globals={
    document:{createElement:canvas}, window:{devicePixelRatio:1},
    requestAnimationFrame(cb) { nextFrame=cb; return 1; }, cancelAnimationFrame() {},
    ResizeObserver:class { constructor(fn) { onResize=fn; } observe() {} disconnect() {} },
    fetch: async path=>{
      assert.equal(path,"/map-3d/taki-preview/plaza.ply.gz");
      return new Response(readFileSync(new URL("plaza.ply.gz",directory)));
    },
  };
  t.after(()=>view?.dispose());
  for (const [key,value] of Object.entries(globals)) {
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>old ? Object.defineProperty(globalThis,key,old) : delete globalThis[key]);
  }
  const stage={clientWidth:130,clientHeight:171,replaceChildren() {}};
  const home=TAKI_GUIDE_STOPS[0].camera;
  view=createTakiPreview(stage,()=>{},home);
  await view.load();
  for (const height of [171,264]) {
    stage.clientHeight=height;
    onResize();
    for (const pose of [home,{...home,yaw:home.yaw+.45,tilt:.20,zoom:.72}]) {
      view.focusPlace(pose,{duration:0});
      let original;
      for (const cut of [Infinity,.16,.14,0,-2.7,-6.2]) {
        view.setCut(cut);
        nextFrame();
        if (!original) original=pixels.slice();
        for (const y of [1,height-2]) {
          const offset=4*y*stage.clientWidth;
          const row=pixels.slice(offset,offset+stage.clientWidth*4);
          assert.ok(row.every((v,i)=>i%4!==3 || v===255),`ground is opaque at cut ${cut}, row ${y}`);
          assert.deepEqual(row,original.slice(offset,offset+row.length),"the distant ground stays in place");
        }
        if (cut===-6.2) assert.ok(pixels.some((v,i)=>Math.abs(v-original[i])>25),"the building's section should change");
      }
    }
  }
});
