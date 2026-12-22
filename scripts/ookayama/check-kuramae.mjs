// Physical routes through the public rooms. Stand on the floor, not on
// the roof above it. This checks the same door cuts as first-person mode.
import assert from "node:assert/strict";
import {sampleSite} from "./ground-test.mjs";
import {traverse} from "./traverse.mjs";
import clip from "polygon-clipping";
import {frontPoint as to,frontRails,walkU} from "../../campus-sns/campus3dFrontPlan.js";
import {buildMesh,worldOf} from "../../campus-sns/campus3dMesh.js";
import {raycastMesh} from "../../campus-sns/campus3dDebug.js";
import {PALETTES} from "../../campus-sns/campusBasemap.js";
import {floorG0} from "../../campus-sns/campus3dInterior.js";
import {collectSeats,sitPose} from "../../campus-sns/campus3dSeats.js";
import {WALK_VIEWS,walkingLanding,linkedTour} from "../../campus-sns/campus3dScenery.js";
const {features,world,groundAt}=await sampleSite({detail:true});
const scene=world(),get=id=>features.find(f=>f.id==="kura-"+id);
const level=id=>floorG0(get(id),groundAt)+get(id).z;
const directed=(points,z)=>{
  const r=traverse(scene,points,z,.071);
  assert.ok(r.ok,JSON.stringify([r.x,r.y,r.z,r.cause]));
  return r;
};
const walks={
  deck:[[-8.6,-19.12],[-7.56,-17.55],[9.8,15.35],[46,15.35],[47,15.35]],
  swsteps:[[-19.5,-19.1],[-12.6,-19.1],[-8.6,-19.12]],
  entry1:[[21,-5.3],[21,-2.36],[16.8,-2.36],[15,1.6],[15,5.65],[11.77,5.65]],
  royal:[[21,-5.3],[21,-2.36],[16.8,-2.36],[16.8,2.53],[25.85,2.53],[25.85,4.44],[40.2,4.44]],
  hall:[[15.64,11.56],[11.74,11.56],[11.74,12.7],[-8.3,12.7]],
  dinner:[[17.64,15.35],[17.64,10.7],[20.9,6.5],[20.9,3.35],[37.95,3.35],[38.23,10.82],[36.9,10.82]],
  art:[[-1.84,-6.2],[.17,-2.43],[-7,-2.43]],
  crossover:[[-1.84,-6.2],[-.88,-4.36],[14.78,-4.36],[14.78,-12.4],[21.7,-12.4]],
  doorB:[[14.91,-12.44],[12.54,-12.44]],
  bridgeRoom:[[.33,-2.4],[-.77,-4.46],[14.65,-4.46]],
  gallery:[[-7.3,-2.37],[-.11,-2.37],[-.86,-4.416],[14.8,-4.416]],
  b3way:[[14.78,-3.73],[14.78,-12.374],[25.423,-12.374]],
  b3small:[[14.78,-12.326],[11.38,-12.326]],
  tejima:[[.73,4.69],[3.437,4.69],[3.437,-4.6]],
};
for(const [id,path] of Object.entries(walks)){
  const pts=path.map(p=>to(...p));
  const z=id==="swsteps"?36.05:id.startsWith("b3")||id==="tejima"?level("a-3f"):
    ["entry1","royal","hall"].includes(id)?level("a-1f"):level("a-2f");
  const out=directed(pts,z),back=directed(pts.toReversed(),out.z);
  assert.ok(Math.abs(back.z-z)<.16,id);
  if(id==="deck"){
    assert.ok(out.onDeck.includes("kura-walk"));
    assert.ok(back.onDeck.includes("kura-st-ne2"));
  }
}
for(const [a,b] of frontRails()){
  const [x,y]=a.map((v,i)=>(v+b[i])/2);
  assert.ok(scene.blocked(x,y,level("a-2f")+.05));
}
// The walker can pass the join at v=5.7 even if a reversed wall
// is drawn across it. Trace the actual triangles in both directions.
const mesh=buildMesh(features.filter(f=>f.id.startsWith("kura-")),{groundAt,clip,pal:PALETTES.light});
// The sliding leaves are animated separately. Even when the walking
// mesh is clear, a static curtain-wall pane can still cover the doorway.
const galleryDoor=mesh.doors.find(d=>Math.hypot(d.a[0]-97.116,d.a[1]-288.853)<.05);
assert.equal(galleryDoor?.kind,"bi");
const galleryRay=(fraction,height)=>{
  const {a,b,n,z0}=galleryDoor;
  const middle=a.map((x,i)=>x+(b[i]-x)*fraction);
  const along=t=>worldOf(middle.map((x,i)=>x+n[i]*t));
  const start=along(.25),end=along(-.25);
  return {o:[...start,z0+height],d:[...end.map((x,i)=>x-start[i]),0]};
};
for(const s of [.08,.5,.92]){
  for(const z of [.18,1.605,2.065]){
    const hit=raycastMesh(mesh,galleryRay(s,z),["","cull","glass","veil"]);
    assert.ok(!hit||hit.t>1,"A fixed surface crosses the gallery opening");
  }
}
const curtain=buildMesh([get("a-main")],{groundAt,clip,pal:PALETTES.light});
for(const [s,z] of [[-.22,1.605],[1.22,1.605],[.5,2.69]]){
  const hit=raycastMesh(curtain,galleryRay(s,z),["glass"]);
  assert.ok(hit && hit.t<1,"The glass around the entrance must remain");
}
for(const dx of [-.81,0,.81])for(const [v,s] of [[-15,1],[13.7,-1]]){
  const p=v=>worldOf(to(walkU(v)+dx,v));
  const a=p(v),d=p(v+s).map((q,i)=>q-a[i]);
  const ray={o:[...a,level("a-2f")+1.669],d:[...d,0]};
  const hit=raycastMesh(mesh,ray,["","cull"]);
  assert.ok(!hit || hit.t>28.62,"Opaque face across the upper passage at v="+(v+s*hit?.t));
}
let shown=0;
for(const stop of WALK_VIEWS.filter(v=>v.parent==="kuramae"||v.id==="kuramae")){
  const {tour}=linkedTour("?campus3d="+stop.id);
  const [x,y,heading]=tour.walk,a=Math.PI*heading/180;
  const landing=walkingLanding(tour,scene,features,f=>floorG0(f,groundAt));
  assert.ok(landing,stop.id);
  if(tour.bridgeId)assert.equal(landing.deck?.f?.id,"kura-walk");
  directed([[x,y],[x+2.45*Math.sin(a),y+2.45*Math.cos(a)]],landing.z);
  shown++;
}
assert.equal(shown,7);
let chairs=0;
for(const [id,count,tables] of [["a-1f",480,0],["a-2f",66,23],["a-3f",24,12],["b-2f",32,16],["b-3f",24,12]]){
  const f=get(id),picks=collectSeats([f],groundAt);
  assert.equal(picks.length,count,id);
  assert.equal(f.items.filter(q=>q.kind==="table").length,tables,id);
  const v=to(20,0),east=to(21,0).map((n,i)=>n-v[i]);
  const u=a=>(a[0]-v[0])*east[0]+(a[1]-v[1])*east[1]+20;
  if(id==="a-1f"){
    assert.equal(picks.filter(p=>u(p.c)<14).length,360);
    for(const p of picks)assert.ok((u(p.r[3])-u(p.r[0]))*(u(p.c)<14?-1:1)>.38);
  }
  if(id==="a-2f"){
    assert.equal(f.items.filter(p=>p.style==="frontBooth").length,7);
    assert.ok(picks.every(p=>u(p.c)>24.1));
  }
  const fixed=new Set();
  for(const p of picks){
    const k=p.c.map(v=>v.toFixed(2)).join();
    assert.ok(!fixed.has(k),id+" double seat "+k);
    fixed.add(k);
    const stand=[p.c[0]-.63,p.c[1]+.23];
    const pose=sitPose(p,p.c,stand);
    assert.ok(Number.isFinite(pose.yaw) && Number.isFinite(pose.eye));
    assert.deepEqual(pose.stand,stand);
    chairs++;
  }
}
console.log(shown,"stops,",chairs,"seats,",Object.keys(walks).length*2,"directed walks");
