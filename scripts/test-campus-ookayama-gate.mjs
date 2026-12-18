import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { detailView, featuresAt, parseFeatures, pointInRing, toXY, toLngLat } from "../campus-sns/campus3dFeatures.js";
import { GATE_ATLAS, mainGate, gateSoffit, gateToSite, wing } from "../campus-sns/campus3dGatePlan.js";
import { buildMesh, trunkRadius } from "../campus-sns/campus3dMesh.js";
import { LEAF_SOFFIT } from "../campus-sns/campus3dSunMaterials.js";
import { canopyInput } from "../campus-sns/campus3dCanopyClient.js";
import { buildVeg } from "../campus-sns/campus3dVeg.js";

const source=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
const gate=parseFeatures(source.features.filter(f=>/^(ent-|gate-|tt-|film-ent-|taki-forecourt-guides)/.test(f.id)));
const listAt=day=>detailView(featuresAt(gate,day));
const now=listAt("2026-10-20");
const get=(id,list=now)=>list.find(f=>f.id===id);
const groundAt=()=>34;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

test("The visitor pavilion, walking outline and hole in the plaza agree",()=>{
  const body=get("ent-pavilion"),roof=get("ent-pavilion-roof");
  assert.equal(body.gatePiece,"wall");
  assert.equal(roof.gatePiece,"leaf");
  assert.deepEqual(body.coords,get("ent-plaza").pavingHoles[0]);
  const shell=body.coords.map(toXY);
  const outline=roof.coords.map(toXY);
  for(const p of shell)assert.ok(pointInRing(...p,outline));
  for(const s of [-1,1]) {
    for(const [x,y] of wing) {
      assert.ok(gateSoffit([s*x,y])>=roof.base-.005);
      assert.ok(gateSoffit([s*x,y])+.288<=roof.height);
    }
    assert.ok(pointInRing(...gateToSite([s*2,-2.5]),shell));
  }
  assert.equal(get("ent-pavilion",gate).coords.length,6);
  assert.equal(mainGate(now,toXY,toLngLat),now);
  assert.equal(new Set(now.map(f=>f.id)).size,now.length);
});

test("Do not re-cut a moved pavilion or substitute a hand-edited outline",()=>{
  const custom=structuredClone(gate);
  get("ent-pavilion",custom).coords[2]=toLngLat([141.17,202.79]);
  assert.equal(mainGate(custom,toXY,toLngLat),custom);
  const lone=gate.filter(f=>f.id!=="ent-pavilion-roof");
  assert.equal(mainGate(lone,toXY,toLngLat),lone);
});

test("Before the 2025 plaza, the old gate and car lane do not get modern paving fittings",()=>{
  const old=listAt("2024-05-06");
  for(const id of ["tt-gatepost","tt-road","ent-evergreen1"])assert.ok(get(id,old));
  for(const id of ["ent-plaza","ent-guide-desk","ent-pavilion-strip","film-ent-plaza-joint-a"])assert.equal(get(id,old),undefined);
  assert.ok(!get("tt-gatepost")&&!get("ent-evergreen1"));
  assert.equal(now.filter(f=>f.id.startsWith("film-ent-plaza-joint")).length,2);
  assert.ok(!get("ent-plaza-joint-a"));
});

test("Visible tactile branches reach the information counter and the Taki Plaza approach",()=>{
  const walk=get("ent-plaza-tactile").coords.map(toXY);
  const info=get("ent-guide-information").coords.map(toXY);
  const desk=get("ent-guide-desk").coords.map(toXY);
  assert.ok(dist(walk.at(-1),toXY(get("taki-forecourt-guides").coords[0]))<.02);
  assert.ok(walk.some(p=>dist(p,info.at(-1))<.01));
  assert.ok(info.some(p=>dist(p,desk.at(-1))<.01));
  const shell=get("ent-pavilion").coords.map(toXY);
  const trees=now.filter(f=>f.type==="tree");
  for(const path of [walk,info,desk])for(let i=1;i<path.length;i++) {
    for(let k=0;k<=100;k++) {
      const p=path[i].map((v,j)=>v+(path[i-1][j]-v)*k/100);
      assert.equal(pointInRing(...p,shell),false);
      for(const t of trees)assert.ok(dist(p,toXY(t.coords[0]))>trunkRadius(t)+.31,t.id);
    }
  }
});

test("The rolled roof lip never interpolates unrelated shader material codes",()=>{
  const roof=buildMesh([get("ent-pavilion-roof")],{groundAt});
  assert.ok(roof.count>1000);
  assert.ok(roof.pos.every(Number.isFinite));
  assert.ok(roof.nrm.every(Number.isFinite));
  assert.ok(roof.col.some((v,i)=>i%4===3 && Math.abs(v-LEAF_SOFFIT)<.001));
  for(let i=0;i<roof.count;i+=3) {
    const j=4*i+3;
    assert.equal(roof.col[j],roof.col[j+4]);
    assert.equal(roof.col[j],roof.col[j+8]);
  }
  const entry=buildMesh([get("ent-pavilion"),get("gate-sign"),get("gate-plate")],{groundAt});
  assert.ok(entry.glass.count>=60);
  assert.equal(entry.floors.batches.find(f=>f.finish===GATE_ATLAS)?.count,12);
});

test("The foliage worker keeps low planting as well as the surveyed zelkova",()=>{
  const beds=now.filter(f=>f.plazaGarden);
  assert.ok(beds.length>=4 && beds.every(canopyInput));
  const shrubs=buildVeg(beds.filter(canopyInput),groundAt);
  assert.ok(shrubs.solid.count>1000);
  assert.ok(shrubs.shoots.count>100);
  const zelkova=get("ent-zelkova");
  const crown=buildVeg([zelkova],groundAt).shadows[0];
  assert.ok(crown.limbs.length>12 && crown.crowns.length>60);
  const reach=(axis,dir)=>Math.max(...crown.crowns.map(p=>(p[axis]-[crown.x,crown.y][axis])*dir+p[3]));
  assert.ok(reach(1,1)>reach(1,-1));
  assert.equal(crown.h,13.6);
});
