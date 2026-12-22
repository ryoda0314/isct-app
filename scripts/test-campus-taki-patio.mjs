import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseFeatures, featuresAt, eraKey } from "../campus-sns/campus3dFeatures.js";
import { toLngLat, toXY } from "../campus-sns/campusCoordinates.js";
import { patioPlan, patioAnchor, patioDate } from "../campus-sns/campus3dTakiPatioPlan.js";
import { plazaXY, plazaAB, TAKI_SHELL } from "../campus-sns/campus3dTakiSpace.js";
import { collectSeats, seatPick, sitPose } from "../campus-sns/campus3dSeats.js";
import { buildMesh, setMeshPacking } from "../campus-sns/campus3dMesh.js";
import { sampleSite } from "./ookayama/ground-test.mjs";

const raw=parseFeatures(JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url))));
const byId=(fs,id)=>fs.find(f=>f.id===id);
const props=fs=>fs.filter(f=>f.patioItem);
const tables=fs=>fs.filter(f=>f.patioItem?.type==="table");
const daytime="2026-11-06";
test("Separate the two filmed setups without duplicating the stored tables or replacing edits",()=>{
  const original=byId(raw,TAKI_SHELL);
  const dry=patioPlan(featuresAt(raw,daytime));
  const stored=patioPlan(featuresAt(raw,patioDate));
  const changed=byId(stored,TAKI_SHELL);
  assert.notEqual(eraKey(raw,daytime),eraKey(raw,patioDate));
  assert.equal(eraKey(raw,daytime,true),eraKey(raw,daytime)+"|taki-stored");
  assert.equal(tables(patioPlan(featuresAt(raw,patioDate,false))).length,3);
  assert.equal(tables(patioPlan(featuresAt(raw,daytime,true))).length,6);
  assert.equal(tables(dry).length,3);
  const [far,middle,near]=tables(dry).map(f=>f.patioItem);
  assert.ok(far.a>middle.a+.5 && middle.b-far.b>2*(near.b-middle.b));
  assert.equal(tables(stored).length,6);
  assert.ok(tables(stored).every(f=>f.patioItem.stored && f.patioItem.a>-.6));
  assert.equal(collectSeats(props(stored),()=>34).length,0);
  assert.equal(changed.panels.length,original.panels.length-8);
  assert.equal(changed.members.length,original.members.length-20);
  assert.equal(patioPlan(stored),stored);
  const edited=raw.map(f=>f.id===patioAnchor?{...f,stoneSize:.11}:f);
  assert.equal(patioPlan(edited),edited);
  const top=original.panels.find(p=>!changed.panels.includes(p) && p.kind==="timber");
  const custom={...original,panels:original.panels.map(p=>p===top?{...p,zs:p.zs.map(z=>z+.07)}:p)};
  const keep=patioPlan(raw.map(f=>f===original?custom:f));
  assert.equal(byId(keep,TAKI_SHELL),custom);
  assert.equal(props(keep).length,0);
  const exit=byId(raw,"taki-exit");
  const resized={...exit,windows:exit.windows.map(w=>({...w,top:w.top+.2}))};
  const raised=patioPlan(raw.map(f=>f===exit?resized:f));
  assert.equal(byId(raised,"taki-exit"),resized);
  assert.ok(!raised.some(f=>f.patioCabinet || f.patioRail));
});

const {features,groundAt,world}=await sampleSite({detail:true,day:daytime});
const sim=world();
const at=(a,b)=>groundAt(toLngLat(plazaXY(a,b)));
const blocked=(a,b)=>sim.blocked(...plazaXY(a,b),at(a,b));
test("Both approaches, drain, tactile turn and the original west door stay open in both directions",()=>{
  const paths=[
    [[-1.889,-2],[-1.889,15.936],[1.72,15.936]],
    [[-17,12.86],[-2.51,12.86],[-2.51,15.94],[1.72,15.94]],
    [[-10.72,5.49],[-6.42,5.49],[-6.42,12.8]]
  ];
  for(const path of paths)for(const pts of [path,path.slice().reverse()]){
    let [x,y]=plazaXY(...pts[0]),z=at(...pts[0]);
    for(const ab of pts.slice(1)){
      const [u,v]=plazaXY(...ab),n=Math.ceil(Math.hypot(u-x,v-y)/.048);
      const dx=(u-x)/n,dy=(v-y)/n;
      for(let i=0;i<n;i++){
        const r=sim.move(x,y,z,dx,dy);
        const msg=plazaAB([x,y]).join(", ");
        assert.ok(r.floor && !r.hit && Math.hypot(r.x-x-dx,r.y-y-dy)<.004,msg);
        assert.ok(Math.abs(r.floor.z-z)<.055,msg+" rise "+(r.floor.z-z));
        x=r.x;y=r.y;z=r.floor.z;
      }
    }
  }
  const posts=features.find(f=>f.patioPosts).coords.map(p=>plazaAB(toXY(p)));
  assert.equal(posts.length,13);
  for(const p of posts.slice(0,4))assert.ok(blocked(...p),"post "+p);
  for(const [a,b] of posts.slice(0,4))assert.ok(!blocked(a-.985,b+.02),"gap "+a);
  for(const p of [[-5.57,16.94],[-7.4,13.68],[-7.4,17.1]])assert.ok(blocked(...p),"obstacle "+p);
});

test("Every outdoor chair can be picked, faces its table and returns to a clear spot",()=>{
  const seats=collectSeats(props(features),groundAt);
  assert.equal(seats.length,6);
  for(const f of props(features))assert.ok(blocked(f.patioItem.a,f.patioItem.b),f.id);
  for(const s of seats){
    const [a,b]=plazaAB(s.c);
    const from=Array.from({length:12},(_,i)=>[a+.83*Math.cos(i*Math.PI/6),b+.83*Math.sin(i*Math.PI/6)])
      .find(p=>!blocked(...p));
    assert.ok(from);
    const eye=[...plazaXY(...from),at(...from)+1.62];
    const delta=[...s.c,s.seat].map((v,i)=>v-eye[i]);
    const ray=delta.map(v=>v/Math.hypot(...delta));
    const hit=seatPick(seats,eye,ray,s.z0);
    assert.equal(hit?.seat,s);
    const pose=sitPose(s,hit.p,eye);
    assert.deepEqual(pose.stand,eye.slice(0,2));
    const t=pose.yaw*Math.PI/180;
    const aim=[s.c[0]+.664*Math.sin(t),s.c[1]+.664*Math.cos(t)];
    assert.ok(tables(features).some(f=>Math.hypot(...toXY(f.groundRef).map((v,i)=>v-aim[i]))<.003));
  }
});

test("Graded paving and hardware stay finite and within the local mesh budget",()=>{
  const local=features.filter(f=>f.id.startsWith("taki-patio-") || f.patioRail || f.patioPit ||
      f.patioStones || f.patioWedge || f.patioCone);
  setMeshPacking(true);
  const mesh=buildMesh(local,{groundAt,pal:{bld:"#ccc"},dark:false});
  assert.ok(mesh.pos.every(Number.isFinite) && mesh.floors.pos.every(Number.isFinite));
  assert.ok(mesh.pos.length/9<24000);
  for(const finish of ["paving/takiHerring","paving/takiSetts","paving/campusAsphalt"])
    assert.ok(mesh.floors.batches.some(b=>b.finish===finish && b.count>0));
});
