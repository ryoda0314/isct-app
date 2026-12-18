import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as THREE from "three";
import { detailMesh, finePlaza } from "../campus-sns/takiPlazaDetails.js";
import { readPlazaGeometry } from "../campus-sns/takiPlazaPreview.js";
import { packTourDetails } from "./ookayama/plaza-preview-pack.mjs";

test("Tour detail encoding preserves signed millimetres, all colour channels and distant references",()=>{
  const points=Array.from({length:330},(_,i)=>[
    i%2 ? -30300+i : 30200-i, 500-i*3, -i*7, i%256, (3*i)%256, 255-(i%256)
  ]);
  const faces=Array.from({length:110},(_,k)=>[3*k,3*k+1,3*k+2]);
  faces.push([0,329,278],[75,76,77],[328,18,2]);
  const {packed,key}=packTourDetails(points,faces), data=gunzipSync(packed);
  const geo=detailMesh(data,key);
  assert.deepEqual([...geo.index.array],faces.flat());
  for(let i=0;i<points.length;i++) {
    const pt=points[i];
    const color=new THREE.Color().setRGB(pt[3]/255,pt[4]/255,pt[5]/255,THREE.SRGBColorSpace);
    for(let j=0;j<3;j++){
      assert.ok(Math.abs(geo.attributes.position.array[3*i+j]-pt[j]*.002)<.000004);
      assert.ok(Math.abs(geo.attributes.color.array[3*i+j]-color.toArray()[j])<.000001);
    }
  }
  assert.throws(()=>detailMesh(data,key==="00112233"?"ffeeddcc":"00112233"));
  assert.throws(()=>detailMesh(data.subarray(0,data.length-12),key));
  geo.dispose();
});

test("Tour additions fit the existing cache and leave clipping, framing and the glass pass intact",()=>{
  const load=file=>{
    const payload=readFileSync(new URL("../public/map-3d/taki-preview/"+file,import.meta.url));
    assert.ok(payload.length<=2*1024*1024,file+" must fit the offline cache");
    const bytes=gunzipSync(payload);
    return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
  };
  const base=readPlazaGeometry(load("plaza.ply.gz"));
  assert.match(base.userData.tourKey,/^[0-9a-f]{8}$/);
  const combined=finePlaza(base,load("details.bin"));
  const a=base.userData.glassStart,b=combined.userData.glassStart;
  assert.ok(b-a>100000*3,"the close-up pass includes the furniture and stage equipment");
  assert.equal(base.userData.groundCount,combined.userData.groundCount);
  assert.equal(base.userData.buildingVertices,combined.userData.buildingVertices);
  assert.deepEqual(combined.index.array.subarray(0,a),base.index.array.subarray(0,a));
  assert.deepEqual(combined.index.array.subarray(b),base.index.array.subarray(a));
  const low=base.attributes.position.count,high=combined.attributes.position.count;
  assert.ok(combined.index.array.subarray(a,b).every(index=>index>=low && index<high));
  base.dispose();
  combined.dispose();
});
