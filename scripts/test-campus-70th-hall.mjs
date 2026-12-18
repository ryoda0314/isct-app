import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import clip from "polygon-clipping";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { doorLeaves, roomDoorBlocked, stepDoors } from "../campus-sns/campus3dDoors.js";
import { detailView, foldedScreenBays, panelSlices, parseFeatures, prepareBridge, stairsPath, toXY } from "../campus-sns/campus3dFeatures.js";
import { buildMesh, Mesh, worldOf } from "../campus-sns/campus3dMesh.js";
import { addAuditoriumSeat } from "../campus-sns/campus3dAuditorium.js";
import { collectSeats, sitPose } from "../campus-sns/campus3dSeats.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";
import { dem } from "../campus-sns/campusDem.js";

const survey = JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
const features = parseFeatures(survey.features.filter(f => f.id.startsWith("k70-")));
const view = detailView(features,{detail:true});
const byId = id => features.find(f => f.id === id);
const body = byId("k70-body"), forecourt = byId("k70-g-n").elev;
const lobby = byId("k70-walk").elev;
const [sw,se] = body.coords.map(toXY);
const dx=se[0]-sw[0], dy=se[1]-sw[1], len=Math.hypot(dx,dy);
const xy=(s,t)=>[sw[0]+((s+32.8)*dx-(t-110.5)*dy)/len,sw[1]+((s+32.8)*dy+(t-110.5)*dx)/len];
const groundAt = p => {
  if (p[0]===body.groundRef[0] && p[1]===body.groundRef[1]) return lobby;
  const [x,y] = toXY(p);
  return ((x-sw[0])*dx+(y-sw[1])*dy)/len > 39.5 ? lobby : forecourt;
};
const mesh = buildMesh(view,{groundAt,clip,pal:PALETTES.light});
const near = (a,b,tol=.025) => assert.ok(Math.abs(a-b)<tol,`${a} differs from ${b}`);
const trace = (source,a,b,z,passes) => {
  const from=worldOf(a),to=worldOf(b);
  return raycastMesh(source,{o:[...from,z],d:[to[0]-from[0],to[1]-from[1],0]},passes)?.t ?? Infinity;
};

test("round and diamond openings go through the folded clay blocks between their webs", () => {
  const panel=byId("k70-screen-terra").panels[0];
  const bays=foldedScreenBays(panel);
  assert.equal(bays.length,12);
  assert.equal(panelSlices(panel).length,2*bays.length);
  const [a,b,c]=bays[5], L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const u=b.map((v,i)=>(v-a[i])/L), n=[u[1],-u[0]];
  near(Math.hypot(c[0]-b[0],c[1]-b[1]),.38);
  const start=forecourt+panel.zs[0], pitch=(panel.zs[2]-panel.zs[0])/18;
  const pass=(s,z) => {
    const point=d=>a.map((v,i)=>v+u[i]*s+n[i]*d);
    return trace(mesh,point(.14),point(-.14),z,["","cull"])>1;
  };
  for (const row of [1,9,14]) {
    const z=start+(row+.5)*pitch, w=(L-.046)/2;
    for (const col of [0,1]) {
      const x=.023+(col+.5)*w, center=z+(col ? .012 : -.012);
      assert.ok(pass(x,center));
      assert.equal(pass(x+w*.43,center),false);
      // The same diagonal offset is inside a circular bore and outside a diamond bore.
      assert.equal(pass(x+.087,center+.064),(row+col)%2===0);
    }
  }
  for (const [id,count] of [["k70-screen-s",44],["k70-screen-w",22]]) {
    const p=byId(id).panels[0];
    assert.equal(foldedScreenBays(p).length,count);
    assert.equal(panelSlices(p).length,2*count);
  }
});

function walk(world,from,to,z,label="ramp") {
  let [x,y]=from, floor=world.floorBelow(x,y,z+.18);
  const dx=to[0]-x,dy=to[1]-y,n=Math.ceil(Math.hypot(dx,dy)/.06);
  const heights=[floor.z];
  for (let i=0;i<n;i++) {
    ({x,y,floor}=world.move(x,y,floor.z,dx/n,dy/n,{deck:floor.deck}));
    assert.ok(floor);
    heights.push(floor.z);
  }
  assert.ok(Math.hypot(x-to[0],y-to[1])<.08,`${label} from ${from} to ${to} stopped at ${[x,y,floor.z]}`);
  return heights;
}

test("all three glazed pairs open onto the foyer and the three timber doors open into the rear gallery", () => {
  const doorways=mesh.doors.filter(d=>d.hardware==="bronzeDiagonal" || (d.timber && d.z0>lobby && Math.abs(d.width-1.65)<.1));
  assert.equal(doorways.filter(d=>d.hardware==="bronzeDiagonal").length,3);
  assert.equal(doorways.filter(d=>d.timber && d.hardware==="auditoriumOak").length,3);
  assert.equal(doorways.length,6);
  const world=walkWorld({data:{buildings:[]},features:view,groundAt});
  for (const d of doorways) {
    assert.ok(d.width>1.5);
    const state=[0], mid=d.a.map((v,i)=>(v+d.b[i])/2);
    const at=(s,h=0)=>mid.map((v,i)=>v+d.n[i]*s+(i===0 ? d.n[1] : -d.n[0])*h);
    assert.ok(roomDoorBlocked([d],state,...mid,d.z0));
    assert.ok(trace(doorLeaves([d],state),at(-.33,.27),at(.33,.27),d.z0+1.32,["solid","glass"])<1);
    const [x,y]=at(1.05);
    stepDoors([d],state,{x,y,z:d.z0},1);
    assert.equal(state[0],1);
    assert.ok(trace(doorLeaves([d],state),at(-.33,.27),at(.33,.27),d.z0+1.32,["solid","glass"])>1);
    assert.ok(trace(mesh,at(-.36,.27),at(.36,.27),d.z0+1.32,["","cull","glass"])>1);
    world.setDyn((x,y,z)=>roomDoorBlocked([d],state,x,y,z));
    walk(world,at(-.8),at(.8),d.z0,d.hardware || "timber");
    walk(world,at(.8),at(-.8),d.z0,d.hardware || "timber");
  }
});

test("the vehicle entrance ramp connects the court to the accessible sliding door without a curb", () => {
  const ramp=byId("k70-north-ramp");
  const deck=prepareBridge(ramp,groundAt), world=walkWorld({data:{buildings:[]},features:view,groundAt,decks:[deck]});
  const door=mesh.doors.find(d=>d.kind==="single" && Math.abs(d.z0-forecourt-.30)<.015);
  assert.ok(door);
  const mid=door.a.map((v,i)=>(v+door.b[i])/2);
  const points=[xy(-12.02,139.7),deck.xy.at(-1),mid,xy(-11.85,133.3)];
  const heights=[];
  for (let i=1;i<points.length;i++) heights.push(...walk(world,points[i-1],points[i],heights.at(-1) ?? forecourt));
  near(heights[0],forecourt); near(heights.at(-1),door.z0);
  for(let i=1;i<heights.length;i++) assert.ok(Math.abs(heights[i]-heights[i-1])<.04);
});

test("the southwest garden stair has two tiled flights and walking follows the visible treads", t => {
  const stair=byId("k70-garden-stairs");
  const base=[28.02,28.17,28.69,28.85,30.20,30.20], points=stair.coords.map(toXY);
  const direction=points.at(-1).map((v,i)=>v-points[0][i]), L=Math.hypot(...direction);
  const along=p=>direction.reduce((s,v,i)=>s+(p[i]-points[0][i])*v/L,0);
  const stations=points.map(along);
  t.mock.method(dem,"baseAt",ll=>{
    const x=along(toXY(ll)), i=stations.findIndex(s=>s>=x);
    if(i<=0) return base[i===0 ? 0 : base.length-1];
    return base[i-1]+(base[i]-base[i-1])*(x-stations[i-1])/(stations[i]-stations[i-1]);
  });
  dem.setBurns([stair]);
  t.after(()=>dem.setBurns([]));
  const sl=dem.slopes[0], deck=stairsPath(sl), g=p=>dem.groundAt(p);
  assert.equal(stair.material,"clayMosaic");
  assert.equal(sl.treads.filter(p=>p.flat).length,3);
  const draw=buildMesh([stair],{groundAt:g,clip,pal:PALETTES.light,slopes:[sl]});
  for (const st of sl.treads) {
    const s=(st.s0+st.s1)/2, p=points[0].map((v,i)=>v+direction[i]*s/L);
    near(deck.treadAt(s),st.top);
    const hit=raycastMesh(draw,{o:[...worldOf(p),st.top+.09],d:[0,0,-.18]},[""]);
    assert.ok(hit && hit.t<1);
    near(st.top+.09-.18*hit.t,st.top,.007);
  }
  const world=walkWorld({data:{buildings:[]},features:[stair],groundAt:g,decks:[deck]});
  for(const rev of [false,true]) {
    const heights=walk(world,points.at(rev?-1:0),points.at(rev?0:-1),rev?30.22:28.10,"garden stair");
    near(Math.abs(heights.at(-1)-heights[0]),2.12);
    for(let i=1;i<heights.length;i++) assert.ok(Math.abs(heights[i]-heights[i-1])<.16);
  }
});

test("the fitted seats keep the view over the crown and share their armrests",()=>{
  const [a,b]=["k70-int-hall","k70-int-hall-rear"].map(id=>view.find(f=>f.id===id));
  const seats=collectSeats([a,b],groundAt);
  assert.equal(seats.length,611);
  for(const s of seats){
    const p=sitPose(s,s.c,[...s.c,s.z0]);
    assert.ok(p.eye>.92 && p.eye<1.3 && Number.isFinite(p.yaw));
    const dir=[Math.sin(p.yaw*Math.PI/180),Math.cos(p.yaw*Math.PI/180)];
    assert.ok((dir[0]*dx+dir[1]*dy)/len<-.83);
  }
  const chairs=[...a.items,...b.items].filter(it=>it.style==="auditorium");
  assert.equal(chairs.length,seats.length);
  const geometry=new Mesh(),cloth=[.711,.343,.282,.5],oak=[.652,.344,.239,.5];
  let ends=0;
  const counts=new Map();
  for(const it of chairs){
    const [a,b,,d]=it.coords.map(toXY);
    const w=Math.hypot(b[0]-a[0],b[1]-a[1]),l=Math.hypot(d[0]-a[0],d[1]-a[1]);
    const pt=(x,y)=>a.map((v,i)=>v+(b[i]-v)*x/w+(d[i]-v)*y/l);
    const start=geometry.s.n;
    addAuditoriumSeat(geometry,pt,w,l,it.z0,it.z1,cloth,oak,oak,it);
    const end=it.rowIndex===it.rowSize-1;
    if(end)ends++;
    const count=geometry.s.n-start;
    const key=end?"end":it.rowIndex===0?"first":"middle";
    if(!counts.has(key))counts.set(key,count);
    assert.equal(count,counts.get(key));
  }
  assert.equal(ends,4*(12+11));
  assert.ok(counts.get("end")>counts.get("first") && counts.get("first")>counts.get("middle"));
  const {pos,nrm,col,n}=geometry.s;
  assert.ok(n<360000);
  for(const [arr,k] of [[pos,3],[nrm,3],[col,4]])assert.ok(arr.subarray(0,n*k).every(Number.isFinite));
  for(let j=0;j<n;j+=3){
    const i=j*3;
    const x=pos[i+3]-pos[i],y=pos[i+4]-pos[i+1],z=pos[i+5]-pos[i+2];
    const u=pos[i+6]-pos[i],v=pos[i+7]-pos[i+1],w=pos[i+8]-pos[i+2];
    assert.ok(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-10);
    assert.ok(col[4*j+3]===col[4*j+7] && col[4*j+3]===col[4*j+11]);
  }
});

test("the raked hall retains 611 seats facing the curved stage and its five acoustic reflectors", () => {
  const hall=byId("k70-int-hall"),rear=byId("k70-int-hall-rear");
  const seats=collectSeats([hall,rear],groundAt);
  assert.equal(seats.length,611);
  for (const s of seats) {
    const pose=sitPose(s,s.c,[...s.c,s.z0]);
    const dir=[Math.sin(pose.yaw*Math.PI/180),Math.cos(pose.yaw*Math.PI/180)];
    assert.ok((dir[0]*dx+dir[1]*dy)/len < -.83);
  }
  const world=walkWorld({data:{buildings:[]},features:view,groundAt});
  const stage=lobby+hall.z+.95;
  near(world.floorBelow(...xy(-27.2,120.5),stage+.12).z,stage);
  const shell=hall.items.find(i=>i.style==="acousticShell");
  const [a,b]=shell.coords.map(toXY),length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const u=b.map((x,i)=>(x-a[i])/length), n=[u[1],-u[0]];
  const depth=t=>{
    const point=d=>a.map((v,i)=>v+(b[i]-v)*t+n[i]*d);
    return 1-trace(mesh,point(1),point(0),stage+1.5,[""]);
  };
  for(let i=0;i<5;i++) {
    const ridge=depth((i+.5)/5), groove=depth((i+(i<2 ? .955 : .045))/5);
    assert.ok(ridge-groove>.29,`bay ${i} has depths ${ridge} and ${groove}`);
  }
});

test("IMG_0727 entrance: three cuts, six leaves, both faces of the 18-bay clerestory and tactile route agree",()=>{
  const floor=view.find(f=>f.id==="k70-int-1f");
  const shell=view.find(f=>f.id==="k70-body");
  const band=view.find(f=>f.id==="k70-east-band").windows[0];
  const {a,b,mid,lower,top,left,right}=floor.lobby.entrance;
  assert.equal(floor.hostRef.id,shell.id);
  assert.deepEqual(floor.hostRef.windows.slice(0,3).map(w=>w.coords),shell.windows.slice(0,3).map(w=>w.coords));
  const apertures=shell.windows.filter(w=>w.leafFloor===floor.id);
  const leaves=mesh.doors.filter(d=>d.hardware==="bronzeDiagonal");
  const along=p=>((p[1]-sw[1])*dx-(p[0]-sw[0])*dy)/len+110.5;
  const front=p=>((p[0]-sw[0])*dx+(p[1]-sw[1])*dy)/len-32.8;
  near(left,123.44);near(right,129.82);
  assert.equal(apertures.length,3);
  assert.equal(apertures.reduce((n,w)=>n+w.panes,0),6);
  for(const [i,t] of [124.48,126.63,128.78].entries()){
    const w=apertures[i], ends=w.coords.map(p=>along(toXY(p)));
    near((ends[0]+ends[1])/2,t);
    const door=leaves.find(d=>Math.abs((along(d.a)+along(d.b))*.5-t)<.025);
    assert.ok(door);
    near(along(door.b),ends[0]);near(along(door.a),ends[1]);
    for(const u of [t-.38,t+.38])
      assert.ok(trace(mesh,xy(8.1,u),xy(6.7,u),lobby+1.36,["","cull","glass"])>1);
  }
  for(const t of [123.23,125.56,127.70,130.24]){
    assert.ok(trace(mesh,xy(8.1,t),xy(6.7,t),lobby+1.36,["","cull"])<1);
  }
  const strip=view.find(f=>f.id==="k70-tactile");
  near(along(toXY(strip.coords[0])),128.10);
  const world=walkWorld({data:{buildings:[]},features:view,groundAt});
  const state=[1,1,1];
  world.setDyn((x,y,z)=>roomDoorBlocked(leaves,state,x,y,z));
  for(const t of [128.08,128.10,128.12]){
    walk(world,xy(9.4,t),xy(6.35,t),lobby,"paving to foyer");
    walk(world,xy(6.35,t),xy(9.4,t),lobby+.05,"foyer to paving");
  }
  assert.ok(world.blocked(...xy(7.35,127.59),lobby+.05),"stay out of shifted jamb");
  near(a,123.10);near(b,133.515);
  assert.equal(band.panes,18);assert.equal(band.rows.length,1);
  band.coords.forEach((p,i)=>{
    near(front(toXY(p)),7.78);near(along(toXY(p)),[a,b][i]);
  });
  near(mid+.05,band.rows[0]);near(lower+.05,band.bottom);near(top+.05,band.top);
  near(along(toXY(shell.panels[3].coords[0])),130.88);
  near(shell.panels[3].zs[0],.78);
});

test("edited east door, glazing and fascia survive detailView without partially shifting the entrance",()=>{
  const original=byId("k70-int-1f").walls.find(w=>w.hardware==="bronzeDiagonal");
  const start=body.windows[0].coords;
  for(const change of [
    get=>{get("int-1f").walls.find(w=>w.hardware==="bronzeDiagonal").doors[2][1]-=.30;},
    get=>{get("body").windows[1].top=2.24;},
    get=>{get("body").panels[1].zs[0]=-.75;},
    get=>{get("east-band").windows[0].panes=14;}
  ]){
    const copy=structuredClone(features);
    change(k=>copy.find(q=>q.id==="k70-"+k));
    const v=detailView(copy,{detail:true});
    assert.equal(v.find(q=>q.id==="k70-int-1f").lobby.entrance,undefined);
    assert.deepEqual(v.find(q=>q.id==="k70-body").windows[0].coords,start);
    assert.deepEqual(v.find(q=>q.id==="k70-int-1f").walls.find(w=>w.hardware==="bronzeDiagonal").doors,
      copy.find(q=>q.id==="k70-int-1f").walls.find(w=>w.hardware==="bronzeDiagonal").doors);
  }
  assert.equal(body.windows[0].kind,"glassdoor");
  assert.equal(original.doors[0][0],13.76);
});

test("the lower north door has a level approach across its usable width, with solid jambs and 24 risers beside it",()=>{
  const d=mesh.doors.find(door=>door.hardware==="auditoriumOak" && door.z0<31);
  const world=walkWorld({data:{buildings:[]},features:view,groundAt});
  const open=[1];
  world.setDyn((x,y,z)=>roomDoorBlocked([d],open,x,y,z));
  near(d.width,1.60);
  for(const offset of [-.38,-.28,-.14,0,.14,.28,.38]){
    const s=-11.91+offset,a=xy(s,129.45),b=xy(s,132.04);
    const out=walk(world,a,b,30.9,"lower door outward");
    const back=walk(world,b,a,30.6,"lower door return");
    near(out[0],30.9);near(out.at(-1),30.6);
    near(back[0],30.6);near(back.at(-1),30.9);
    for(const z of [...out,...back]) assert.ok(Math.abs(z-30.9)<.01 || Math.abs(z-30.6)<.01);
  }
  for(const s of [-12.53,-11.29]){
    const a=xy(s,129.32),b=xy(s,131.72);
    assert.throws(()=>walk(world,a,b,31.09,"north jamb"),/north jamb.*stopped/);
  }
  const ascent=walk(world,xy(-12.03,129.38),xy(.62,129.38),30.9,"north flight");
  const levels=[ascent[0]];
  for(const height of ascent)if(Math.abs(height-levels.at(-1))>.01)levels.push(height);
  assert.equal(levels.length,25);
  levels.forEach((z,i)=>near(z,30.90+i*3.45/24));
});
