import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import test from "node:test";
import { PLYLoader } from "three/examples/jsm/loaders/PLYLoader.js";
import { detailView, normalizeFeature, toXY } from "../campus-sns/campus3dFeatures.js";
import { addFloor } from "../campus-sns/campus3dInterior.js";
import { Mesh, worldOf } from "../campus-sns/campus3dMesh.js";

test("the delivered lobby retains the closed upholstery, underframes and curved café chairs of the walkable model", () => {
  const data = new URL("../public/map-3d/",import.meta.url);
  const {features} = JSON.parse(readFileSync(new URL("features.json",data),"utf8"));
  const source = normalizeFeature(features.find(f=>f.id==="taki-int-1f"));
  const host = normalizeFeature(features.find(f=>f.id===source.host));
  const floor = detailView([host,source],{detail:true,level:"all"}).find(f=>f.id===source.id);
  assert.equal(floor.items.filter(it=>it.style==="cafeBow").length,10);
  assert.equal(floor.items.filter(it=>it.style==="folded").length,6);
  const [ox,oy] = toXY(host.groundRef), [east] = worldOf([1,0]), [,north] = worldOf([0,1]);
  const packed=gunzipSync(readFileSync(new URL("taki-preview/plaza.ply.gz",data)));
  const header=packed.toString("ascii",0,packed.indexOf("end_header"));
  const datum=Number(header.match(/^comment ground_elevation_m (\S+)$/m)?.[1]);
  assert.ok(Number.isFinite(datum),"the packed model declares its terrain datum");
  function rawFaces(items) {
    const m = new Mesh();
    addFloor({m,glassy:new Mesh(),veil:new Mesh(),finishes:new Map()},
      {...floor,items,rooms:[],walls:[],stairs:[]},{groundAt:()=>datum});
    const {pos} = m.result(), result = new Set();
    for (let i=0;i<pos.length;i+=9) {
      const triangle=[];
      for (let j=i;j<i+9;j+=3) {
        triangle.push([pos[j]/east-ox,pos[j+2]-datum,oy-pos[j+1]/north].map(v=>Math.round(v*500)).join(","));
      }
      if (new Set(triangle).size===3) result.add(triangle.sort().join("|"));
    }
    return result;
  }
  const geometry=new PLYLoader().parse(packed.buffer.slice(packed.byteOffset,packed.byteOffset+packed.byteLength));
  const pos=geometry.attributes.position, order=geometry.index.array;
  // Only 1F triangles can contain the source furniture.
  const delivered=new Set();
  for (let i=0;i<order.length;i+=3) {
    const indices=order.subarray(i,i+3);
    if (pos.getY(indices[0]) < -20 || pos.getY(indices[0]) > 650) continue;
    delivered.add(Array.from(indices,j=>[pos.getX(j),pos.getY(j),pos.getZ(j)].join(",")).sort().join("|"));
  }
  const floorOnly=rawFaces([]);
  for (const style of ["folded","lobbyLow","cafeBow","cafeHigh"]) {
    const authored=rawFaces(floor.items.filter(item=>item.style===style));
    const furniture=[...authored].filter(face=>!floorOnly.has(face));
    assert.ok(furniture.length>100,style);
    const missing=furniture.reduce((n,face)=>n+Number(!delivered.has(face)),0);
    assert.equal(missing,0,style + " missing " + missing + " of " + furniture.length + " triangles");
  }
  geometry.dispose();
});
