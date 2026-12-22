import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { buildingRoof, detailView, parseFeatures, pointInRing, toXY } from "../campus-sns/campus3dFeatures.js";
import { stairGeom } from "../campus-sns/campus3dInterior.js";
import { Mesh } from "../campus-sns/campus3dMesh.js";
import { addFitting } from "../campus-sns/campus3dTakiDisplays.js";
import { eventFitting } from "../campus-sns/campus3dTakiHall.js";
import { plazaXY, plazaAB, TAKI_SHELL } from "../campus-sns/campus3dTakiSpace.js";
import { plazaFloorPlan } from "../campus-sns/campus3dTakiPlan.js";
import { centerOf } from "../campus-sns/campus3dTakiLayout.js";
import { collectSeats, seatPick, sitPose } from "../campus-sns/campus3dSeats.js";
import { PAPER_TILES, HALL_TILES, HALL_DISPLAY, DISPLAY_WIDTH, DISPLAY_HEIGHT } from "../campus-sns/campus3dTakiPrints.js";
import { decodeIrradiance, PLAZA_DATUM } from "../campus-sns/campus3dTakiLightMap.js";

const asset=path=>readFileSync(new URL("../public/map-3d/"+path,import.meta.url));
const source=parseFeatures(JSON.parse(asset("features.json")).features.filter(f=>f.id===TAKI_SHELL||f.host===TAKI_SHELL));
const floor=(name,group=source)=>group.find(f=>f.id==="taki-int-"+name);
const now=detailView(source,{detail:true,level:"all"}),hall=floor("1f",now);

test("B2 video wall faces the event space and uses one upright image across all nine panels",()=>{
  const it=floor("b2",now).items.find(i=>i.style==="videoWall");
  const M={m:new Mesh(),finishes:new Map()};
  assert.equal(eventFitting(M,it,it.coords.map(toXY),it.z0,it.z1),true);
  const faces=M.finishes.get(HALL_DISPLAY);
  assert.equal(faces.length,1);
  const [{face,normal,uvRect}]=faces;
  const corners=face.map(([p,z])=>[...plazaAB(p),z]);
  assert.deepEqual(uvRect,[0,0,1,1]);
  assert.ok(corners.every(([a])=>Math.abs(a-.928)<1e-6));
  assert.ok(normal[0]>.99 && normal[1]<0 && normal[2]===0);
  for(const [i,[,b,z]] of corners.entries()){
    assert.ok(Math.abs(b-(30.99+(i===0||i===3?-.5:.5)*DISPLAY_WIDTH))<1e-6);
    assert.ok(Math.abs(z-(3.30+(i<2?-.5:.5)*DISPLAY_HEIGHT))<1e-6);
  }
  const data=asset("taki-display.webp");
  assert.equal(data.toString("ascii",0,4),"RIFF");
  assert.equal(data.toString("ascii",8,12),"WEBP");
  assert.equal(data.readUInt32LE(4)+8,data.length);
});

test("Surveyed Taki flights, tactile landing and both handrails share levels without changing editor data",()=>{
  const raw=floor("1f");
  assert.equal(raw.stairs[0].rise,2.18);
  assert.ok(!raw.items.some(i=>i.fitting));
  assert.deepEqual(hall.stairs.map(s=>s.steps),[14,13]);
  assert.ok(hall.stairs.every(s=>s.flush && s.plazaFlight));
  assert.equal(plazaFloorPlan(hall),hall);
  const [a,b]=hall.stairs.map(s=>stairGeom(s,0));
  assert.ok(Math.abs(a.riser-b.riser)<1e-6);
  assert.ok(Math.abs(a.riser-3.86/27)<1e-6);
  assert.ok([a,b].every(s=>s.tread>.349 && s.tread<.356));
  const landing=hall.items.find(i=>i.plazaLanding);
  assert.equal(a.R,landing.z1);
  assert.equal(a.R,b.zA);
  const sides=hall.walls.filter(w=>w.plazaLanding);
  assert.equal(sides.length,2);
  assert.ok(sides.every(w=>w.z0===a.R));
  assert.notEqual(sides[0].reverse,sides[1].reverse);
  assert.equal(hall.items.filter(q=>q.fitting?.type==="mobile").length,2);
  assert.ok(hall.items.filter(q=>q.fitting).every(q=>pointInRing(...plazaXY(q.fitting.x,q.fitting.y),q.coords.map(toXY))));
  for(const id of ["b1","b2"]){
    const f=floor(id,now);
    assert.ok(!f.items.some(i=>i.kind==="white" && i.z0===0 && i.z1===f.height));
  }
});

test("Every 1F foyer footprint renders, with continuous ink on each face of the curved signs",()=>{
  const fittings=hall.items.filter(it=>it.fitting);
  assert.equal(fittings.length,33);
  const M={m:new Mesh(),finishes:new Map()};
  for(const it of fittings){
    const n=M.m.s.n;
    addFitting(M,it,it.z0,it.z1);
    assert.ok(M.m.s.n>n,it.fitting.type);
  }
  const {pos,n}=M.m.s;
  assert.ok(pos.subarray(0,3*n).every(Number.isFinite));
  const sheets=M.finishes.get("plazaPaper");
  assert.equal(sheets.length,96);
  for(let j=0;j<6;j++){
    assert.deepEqual(sheets[j].face[3],sheets[j+1].face[0]);
    assert.deepEqual(sheets[j].face[2],sheets[j+1].face[1]);
    assert.equal(sheets[j].uvRect[1],sheets[j+1].uvRect[3]);
  }
});

test("B2 has two independent rolling monitor frames with narrower bases",()=>{
  const b2=floor("b2",now),monitors=b2.items.filter(it=>it.style==="eventTV");
  const frames=b2.items.filter(it=>it.style==="eventStand");
  assert.equal(monitors.length,2);
  assert.equal(frames.length,2);
  assert.equal(plazaFloorPlan(b2),b2);
  const M={m:new Mesh(),finishes:new Map()};
  for(const [i,screen] of monitors.entries()){
    const base=frames[i],b=i?31.719:22.45;
    assert.ok(Math.abs(centerOf(base)[1]-b)<.001 && Math.abs(centerOf(screen)[1]-b)<.001);
    assert.equal(base.z1,screen.z0);
    assert.equal(screen.width,i?1.493:1.461);
    const span=it=>Math.hypot(...it.coords.slice(0,2).map(toXY).reduce((p,q)=>p.map((v,j)=>v-q[j])));
    assert.ok(span(base)<span(screen)-.4);
    for(const it of [screen,base]){
      const n=M.m.s.n;
      assert.equal(eventFitting(M,it,it.coords.map(toXY),it.z0,it.z1),true);
      assert.ok(M.m.s.n>n);
    }
  }
  assert.equal(M.finishes.get("plazaHall").length,2);
});

test("No roof collision in the lobby, even at sub-centimetre breaks in the fan of boards",()=>{
  const roof=buildingRoof(now.find(f=>f.id===TAKI_SHELL));
  const sample=plazaXY(27.19,24.64);
  assert.ok(roof.hAt(sample)>7.15);
  const boundary=hall.coords.map(toXY);
  let n=0;
  for(let j=0;j<306;j++)for(let i=0;i<350;i++){
    const p=plazaXY((i+.52)/10,(j+.47)/10);
    if(!pointInRing(...p,boundary))continue;
    const head=roof.hAt(p);
    assert.ok(head>=3.2,"too low at "+plazaAB(p));
    n++;
  }
  assert.ok(n>80000);
});

test("Indoor signage has a non-overlapping atlas and complete mip gutters",()=>{
  for(const [page,size] of [[PAPER_TILES,2048],[HALL_TILES,1024]]){
    const rects=Object.values(page);
    for(const [i,[x,y,w,h]] of rects.entries()) {
      assert.ok(x>=0 && x+w<=size && y>=0 && y+h<=size);
      for(const [a,b,c,d] of rects.slice(0,i))assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);
    }
  }
  assert.ok(!Object.keys(HALL_TILES).some(name=>Object.hasOwn(PAPER_TILES,name)));
});

test("Both indoor light tables have the native GL layouts, including at mobile resolution",()=>{
  for(const lite of [false,true]) {
    const data=gunzipSync(asset("taki-irradiance-"+(lite?"lite":"detail")+".bin"));
    assert.throws(()=>decodeIrradiance(data.subarray(1),lite),/Incomplete/);
    const fields=decodeIrradiance(data,lite);
    assert.equal(fields.length,3);
    const d=lite?2:1;
    assert.deepEqual(fields.map(p=>[p.w*d,p.h*d,p.components]),[[1804,1920,2],[1824,2016,2],[912,1008,1]]);
    for(const p of fields){
      assert.ok(p.data.some(q=>q>80));
      assert.ok(p.data.some(q=>q<33));
    }
  }
});

test("Café has the five photographed pairs, two standing tops and separate stored chairs",()=>{
  const items=style=>hall.items.filter(it=>it.style===style);
  const rows=items("cafePedestal").map(centerOf).sort((a,b)=>a[0]-b[0]);
  assert.equal(rows.length,5);
  assert.ok(rows.every(([x,y],i)=>Math.abs(y-12.49)<.03 &&
    (!i || Math.abs(x-rows[i-1][0]-.697)<.025)));
  assert.equal(items("cafeHigh").length,2);
  assert.equal(items("deckSlats").length,1);
  assert.deepEqual(items("shellStack").map(i=>i.stack),[4,5]);
  assert.equal(items("cafeBow").length,10);
  const seats=collectSeats([hall],()=>0);
  assert.equal(seats.filter(s=>plazaAB(s.c)[0]<6.9 && plazaAB(s.c)[1]<16).length,11);
  const seen=new Set();
  for(const i of items("cafeBow")) {
    const [x,y]=centerOf(i);
    const j=rows.findIndex(([u])=>Math.abs(x-u)<.08);
    const p=plazaXY(x,y),[u,v]=rows[j],t=plazaXY(u,v),d=y<v?1:-1;
    const o=[...plazaXY(x,y-d*1.5),1.55];
    const dir=[p[0]-o[0],p[1]-o[1],.49-o[2]];
    const shot=seatPick(seats,o,dir.map(q=>q/Math.hypot(...dir)),0);
    assert.ok(shot && Math.hypot(shot.seat.c[0]-p[0],shot.seat.c[1]-p[1])<.015);
    const q=sitPose(shot.seat,shot.p,o),yaw=q.yaw*Math.PI/180;
    const facing=((t[0]-p[0])*Math.sin(yaw)+(t[1]-p[1])*Math.cos(yaw))/Math.hypot(t[0]-p[0],t[1]-p[1]);
    assert.ok(facing>.965,"wrong direction at "+[x,y]);
    assert.ok(q.eye>1.19 && q.eye<1.26);
    seen.add(j+","+d);
  }
  assert.equal(seen.size,10);
  assert.equal(hall.items.filter(i=>i.fitting?.type==="roundStand").length,2);
  assert.equal(hall.items.filter(i=>i.fitting?.type==="bistro").length,4);
  assert.equal(items("lobbyLow").length,3);
  assert.equal(items("folded").length,6);
  assert.equal(items("welcomeTask").length,2);
  assert.equal(floor("1f").items.filter(i=>i.style==="cafeBow").length,16);
});

const attic=floor("2f",now);
const atticSeats=collectSeats([attic],()=>0);
test("Attic Lab model distinguishes chairs, ottomans, sofas, stool groups and raised mats",()=>{
  const items=style=>attic.items.filter(it=>it.style===style);
  assert.equal(plazaFloorPlan(attic),attic);
  assert.ok(!floor("2f").items.some(i=>i.floorSeat || i.style==="whiteLoop"));
  const seats=atticSeats.filter(s=>s.kind!=="tatami");
  assert.equal(seats.length,86);
  const at=(x,y,w,d)=>seats.filter(s=>{
    const [a,b]=plazaAB(s.c);
    return Math.abs(a-x)<w/2 && Math.abs(b-y)<d/2;
  });
  assert.equal(items("footrest").length,3);
  assert.equal(items("recliner").length,3);
  assert.equal(at(3.56,2,3.7,2.5).length,3);
  assert.equal(items("lowSettee").length,4);
  assert.equal(at(9.22,1.67,3.86,2.2).length,6);
  assert.equal(items("whiteLoop").length,8);
  for(const x of [2.93,3.96])assert.equal(at(x,12.2,.45,1.79).length,4);
  assert.equal(items("highBack").length,2);
  assert.equal(items("galleryPly").length,14);
  const gap=items("galleryPly").map(i=>centerOf(i)[0]).sort((a,b)=>a-b);
  assert.ok(gap.every((x,i)=>i===0||x-gap[i-1]>.85));
  assert.ok(gap[11]-gap[10]>1.85);
  assert.equal(items("galleryDesk").length,3);
  for(const i of items("galleryDesk")){
    const [x,y]=centerOf(i);
    const pair=at(x,y,1.65,1.23);
    assert.equal(pair.length,2);
    assert.ok(pair.every(s=>pointsTo(s,x,y)>.95));
  }
  for(const [x,y] of [[11.16,4.14],[16.1,2.11],[21.74,4.13]])
    assert.equal(at(x,y,3.61,2.52).length,8);
  assert.equal(at(16.68,5.46,3.36,2.47).length,5);
  for(const x of [15.28,18.99])assert.equal(at(x,7.74,1.75,1.18).length,4);
  assert.equal(items("perch").length,2);
  assert.equal(items("ashSwivel").length,6);
  for(const seat of at(23.06,8.74,3.34,2.75)){
    assert.ok(pointsTo(seat,plazaAB(seat.c)[0],8.7)>.98);
  }
  function pointsTo(s,x,y){
    const pose=sitPose(s,s.c,[...s.c,3.86]);
    const t=pose.yaw*Math.PI/180,[u,v]=plazaXY(x,y);
    return ((u-pose.x)*Math.sin(t)+(v-pose.y)*Math.cos(t))/Math.hypot(u-pose.x,v-pose.y);
  }
});

test("Tatami has two distinct wells and continuous seat targets on the four long sides",()=>{
  const mats=attic.items.filter(i=>i.kind==="tatami"), tables=attic.items.filter(i=>i.style==="sunken");
  assert.equal(mats.reduce((sum,i)=>sum+i.cols*i.rows,0),27);
  assert.equal(tables.length,2);
  assert.ok(tables.every(t=>mats.every(m=>!pointInRing(...plazaXY(...centerOf(t)),m.coords.map(toXY)))));
  const edges=atticSeats.filter(s=>s.kind==="tatami");
  assert.equal(edges.length,4);
  for(const [a,b,u,v,yaw] of [[8.28,8.2,6.3,8.2,270],[1.466,9.02,3.34,9.02,90],
    [11.81,5.69,11.81,7.14,0],[11.07,11.8,11.07,9.51,180]]){
    const o=[...plazaXY(a,b),5.41],aim=[...plazaXY(u,v),4.227];
    const delta=aim.map((n,i)=>n-o[i]),dir=delta.map(n=>n/Math.hypot(...delta));
    const hit=seatPick(atticSeats,o,dir,3.86);
    assert.equal(hit?.seat.kind,"tatami");
    const pose=sitPose(hit.seat,hit.p,o);
    assert.ok(Math.abs(pose.yaw-6.629-yaw)<.02);
    assert.ok(Math.abs(pose.eye-1.145)<.005);
    assert.deepEqual(pose.stand,o.slice(0,2));
    const [x,y]=plazaAB([pose.x,pose.y]);
    const [cx,cy]=centerOf(tables[+(x>8)]);
    assert.ok(Math.abs((x>8?Math.abs(y-cy):Math.abs(x-cx))-.704)<.02);
  }
});

const b1Groups={readingSteel:12,spindles:6,backs:6,spade:8,walnut:3,readingPad:5,
  greyPly:12,interviewChair:12,bentStool:3,guest:10,
  loungeWeave:4,cloudArc:4,loungeSofa:1,cloudDisc:2,wallCushion:2,mintStool:1,helpChair:2};

test("B1 reading sets, consultation pairs and meeting furniture keep their individual positions",()=>{
  const f=floor("b1",now);
  const items=style=>f.items.filter(it=>it.style===style);
  assert.equal(plazaFloorPlan(f),f);
  assert.equal(floor("b1").items.some(it=>it.style==="greyPly"),false);
  assert.equal(floor("b1").rooms.some(r=>r.name==="ミーティングルーム"),false);
  assert.ok(centerOf(f.rooms.find(r=>r.name==="キャリアアドバイザールーム"))[0]>30);
  assert.equal(f.walls.filter(w=>w.hardware==="plazaGlass").length,4);
  for(const [style,count] of Object.entries(b1Groups))assert.equal(items(style).length,count,style);
  const seats=collectSeats([f],()=>0);
  function heads(it,x,y){
    const [a,b]=centerOf(it),p=plazaXY(a,b),q=plazaXY(x,y);
    const s=seats.find(s=>Math.hypot(s.c[0]-p[0],s.c[1]-p[1])<.012);
    const {yaw}=sitPose(s,p,[...p,-4.5]);
    const t=yaw*Math.PI/180,dx=q[0]-p[0],dy=q[1]-p[1];
    return (dx*Math.sin(t)+dy*Math.cos(t))/Math.hypot(dx,dy);
  }
  assert.equal(items("island").length,2);
  assert.equal(items("booth").length,2);
  assert.equal(items("readingDesk").length,7);
  for(const it of items("readingSteel")){
    const [a,b]=centerOf(it);
    assert.ok(heads(it,a-.629,b+.778)>.98);
  }
  const round=items("crossTable");
  assert.equal(round.length,5);
  const members=["spade","spindles","backs"].flatMap(items);
  for(const [j,t] of round.entries()){
    const group=members.filter(i=>i.group===j);
    assert.equal(group.length,4);
    for(const i of group)assert.ok(heads(i,...centerOf(t))>.98);
  }
  assert.equal(items("standingCross").length,1);
  assert.equal(items("supportWindow").length,1);
  assert.equal(items("terminal").length,2);
  assert.equal(items("pcBank").length,1);
  assert.equal(items("lowStudy").length,2);
  assert.equal(items("greyPly").filter(i=>i.estimate).length,1);
  const pc=items("greyPly").filter(i=>centerOf(i)[1]>24);
  assert.equal(pc.length,4);
  assert.equal(pc.filter(i=>centerOf(i)[0]<13).length,2);
  for(const i of pc)assert.ok(heads(i,13.15,centerOf(i)[1])>.99);
  assert.equal(items("interview").length,6);
  for(const desk of items("interview")){
    const [x,y]=centerOf(desk);
    const pair=items("interviewChair").filter(i=>Math.abs(centerOf(i)[1]-y)<.25);
    assert.equal(pair.length,2);
    assert.equal(pair.filter(i=>centerOf(i)[0]<x).length,1);
    for(const i of pair)assert.ok(heads(i,x,y)>.93);
  }
  // 0723 at 369.08 from the return passage. Eight at the trestle (one
  // inferred), and the two loose chairs by the glass at 324.07.
  const chairs=items("guest");
  assert.equal(chairs.filter(i=>i.estimate).length,1);
  assert.equal(chairs.filter(i=>centerOf(i)[0]>25).length,2);
  for(const chair of chairs){
    const [x,y]=centerOf(chair);
    assert.ok((x>25?heads(chair,23,y):heads(chair,x,21.76))>.985);
  }
});

// Check the actual walking surface and the same picking ray as the viewer.
// A chair trapped against a new partition must not silently count as usable.
function verifyReadingSeats(f,world,groundAt){
  const seats=collectSeats([f],groundAt);
  const found=new Set();
  for(const it of f.items.filter(i=>Object.hasOwn(b1Groups,i.style))){
    const c=centerOf(it),[x,y]=plazaXY(...c);
    const s=seats.find(u=>Math.hypot(u.c[0]-x,u.c[1]-y)<.01);
    assert.ok(s && !found.has(s),it.style+" at "+c);
    found.add(s);
    let picked=false;
    for(let r=.72;r<2.44&&!picked;r+=.165)for(let k=0;k<32&&!picked;k++){
      const t=k*Math.PI/16;
      const o=[x+r*Math.sin(t),y+r*Math.cos(t),s.z0+1.55];
      if(world.blocked(o[0],o[1],s.z0))continue;
      const under=world.floorBelow(o[0],o[1],s.z0+.125);
      if(!under || Math.abs(under.z-s.z0)>.05)continue;
      const d=[x-o[0],y-o[1],s.seat-o[2]],mag=Math.hypot(...d);
      const hit=seatPick(seats,o,d.map(j=>j/mag),s.z0);
      if(hit?.seat!==s)continue;
      const q=sitPose(s,hit.p,o);
      assert.ok(Math.abs(q.z-s.z0)<.01 && q.eye>1.07 && q.eye<1.31);
      picked=true;
    }
    assert.ok(picked,"inaccessible "+it.style+" at "+c);
  }
  assert.equal(found.size,93);
}

test("B1 stair landing, light court and six mobile panels match the wall geometry",()=>{
  const f=floor("b1",now);
  const by=style=>f.items.filter(i=>i.style===style);
  assert.deepEqual(f.stairs.map(s=>s.steps),[13,14]);
  assert.ok(f.stairs.every(s=>s.plazaFlight==="court" && s.flush));
  const [a,b]=f.stairs.map(s=>stairGeom(s,0));
  assert.ok(Math.abs(a.R-b.zA)<.001 && Math.abs(b.zA+b.R-4.5)<.001);
  const landing=f.items.find(i=>i.courtLanding);
  assert.equal(landing.z1,a.R);
  const leg=by("courtLeg")[0];
  assert.equal(by("courtLeg").length,1);
  assert.ok(Math.abs(centerOf(leg)[0]-19.012)<.002);
  const panels=by("curvedPanel").map(centerOf);
  assert.equal(panels.length,6);
  assert.equal(by("rollBoard").length,2);
  assert.equal(by("leafletCart").length,4);
  for(let i=1;i<panels.length;i++){
    const dy=panels[i][1]-panels[i-1][1];
    assert.ok(i===3?dy>.99:dy>.315 && dy<.337);
  }
  const raw=floor("b1").lids.find(l=>l.coords.length===10);
  assert.ok(raw);
  const strip=f.lids.find(l=>l.coords.length===5);
  assert.ok(strip && strip.coords.every(p=>plazaAB(toXY(p))[0]>25.49));
  const shell=now.find(b=>b.id===TAKI_SHELL);
  const [p,q]=shell.coords.slice(8,10).map(p=>plazaAB(toXY(p)));
  const ret=shell.shellReturns[8];
  assert.ok(Math.abs((q[0]-p[0])*ret.end+p[0]-25.52)<.002);
  assert.ok(ret.base> -1.2 && !source.find(b=>b.id===TAKI_SHELL).shellReturns);
  const inner=f.walls.find(w=>w.motif==="plazaEntry");
  assert.ok(inner.auto && inner.plazaPane && inner.doorHeight>2.8);
});

test("The two twelve-riser flights meet at the same landing inside and outside the glass",()=>{
  const s=floor("b2",now).stairs[0];
  assert.equal(floor("b2").stairs[0].steps,22);
  assert.equal(s.steps,24);
  const g=stairGeom(s,-8);
  assert.equal(g.nT,23);
  assert.ok(g.profile.edge(12)-g.profile.edge(11)>1.6);
  for(let j=0;j<g.nT;j++){
    const a=g.profile.edge(j),b=g.profile.edge(j+1);
    if(j!==11)assert.ok(b-a>.35 && b-a<.37);
    for(const y of [-g.hw+.025,0,g.hw-.025]){
      const v=g.topAt(...g.P((a+b)*.5,y));
      assert.ok(Math.abs(v-(-8+3.5*(j+1)/24))<.001);
    }
  }
  const b1=floor("b1",now);
  const ends=b1.coords.slice(9,11).map(toXY);
  for(const [i,v] of [g.hw,-g.hw].entries()){
    const p=g.P(g.L,v);
    assert.ok(Math.hypot(p[0]-ends[i][0],p[1]-ends[i][1])<.002);
  }
  const doors=floor("b2",now).walls.find(w=>w.swing);
  assert.ok(doors.auto && doors.doors.length===3 && doors.doors.every(([a,b])=>b-a>1.9));
});

test("B1 lounge has five independent sections, two discs, two bench seats and the stored stools",()=>{
  const f=floor("b1",now),by=style=>f.items.filter(i=>i.style===style);
  const seats=collectSeats([f],()=>0),oval=seats.filter(s=>s.polar);
  assert.equal(oval.length,6);
  const desk=by("branchSlab")[0], [ax,ay]=centerOf(desk);
  assert.equal(by("loungeWeave").length,4);
  for(const i of by("loungeWeave")){
    const [x,y]=centerOf(i);
    assert.ok(Math.hypot(x-ax,y-ay)<1.54);
  }
  assert.equal(by("helpDesk").length,2);
  assert.equal(by("helpChair").length,2);
  assert.equal(by("laptopStand").length,2);
  assert.deepEqual(by("loungeStack").map(q=>q.stack),[2,3]);
  for(const q of by("loungeStack")){
    assert.ok(q.kind==="box" && q.layers.length===q.stack);
    const p=plazaXY(...centerOf(q));
    assert.equal(seatPick(seats,[...p,-2.95],[0,0,-1],-4.5),null);
  }
  for(const s of oval){
    const {pivot,radius,half}=s.polar;
    const from=[s.c[0]+1.2,s.c[1]+.72,s.z0];
    const angles=[];
    for(const p of half?[s.r[0],s.c,s.r[10]]:[s.r[0],s.c]){
      const q=sitPose(s,p,from);
      assert.ok(pointInRing(q.x,q.y,s.r));
      assert.deepEqual(q.stand,from.slice(0,2));
      const x=pivot[0]-q.x,y=pivot[1]-q.y,r=Math.hypot(x,y);
      if(half){
        assert.ok(Math.abs(r-radius)<.001);
        const t=q.yaw*Math.PI/180;
        assert.ok((x*Math.sin(t)+y*Math.cos(t))/r>.999);
        angles.push(q.yaw);
      }else{
        assert.equal(q.yaw,null);
        assert.ok(r<radius-.269);
      }
    }
    if(half)assert.ok(Math.abs(angles[0]-angles[2])>20);
  }
});

test("B2 kitchen preserves the unoccupied six-stool arrangement and the original survey",()=>{
  const f=floor("b2",now),raw=floor("b2");
  assert.equal(f.kitchenIsland,true);
  assert.equal(plazaFloorPlan(f),f);
  assert.equal(raw.items.filter(i=>i.kind==="stool").length,8);
  const stools=f.items.filter(i=>i.style==="islandStool").map(centerOf);
  assert.equal(stools.length,6);
  const sort=(s,t)=>s[0]-t[0],xs=a=>a.map(s=>Math.round(s[0]*10));
  const south=stools.filter(p=>p[1]<23.57).sort(sort),north=stools.filter(p=>p[1]>23.57).sort(sort);
  assert.deepEqual(xs(south),[309,314,320]);
  assert.deepEqual(xs(north),[303,315,321]);
  assert.ok(north[1][1]-north[2][1]>.24);
  assert.ok(south.every(([,y])=>y>22.81 && y<22.96));
  assert.equal(f.items.filter(i=>/^oven/.test(i.style)).length,3);
  const changed=structuredClone(raw);
  const stool=changed.items.find(i=>i.kind==="stool");
  stool.coords=stool.coords.map(([x,y])=>[x+.000006,y]);
  assert.ok(!plazaFloorPlan(changed).kitchenIsland);
});

test("B2 workshop preserves the single end desk, one vacant position, and five nested chairs separately",()=>{
  const f=floor("b2",now),raw=floor("b2");
  assert.ok(f.workshop && f.workshopCeiling && f.workshopGlazing);
  assert.deepEqual(raw.walls[0].wins[1],[14.2,20,.3,2.9]);
  assert.deepEqual(f.walls[0].wins.slice(1),[[14.171,20.214,.027,2.533],[20.99,25.16,.027,2.533]]);
  assert.equal(f.items.filter(i=>i.style==="lectureConsole").length,2);
  assert.equal(f.items.filter(i=>i.style==="turnBoard").length,3);
  assert.equal(f.items.filter(i=>i.style==="panelPier").length,2);
  const revised=structuredClone(raw);
  revised.walls[0].wins[1][0]=14.27;
  const fixture=revised.items.find(i=>i.kind==="dlight" && i.z0===2.84);
  fixture.z0=2.8;
  const preserved=plazaFloorPlan(revised);
  assert.equal(preserved.workshop,true);
  assert.equal(preserved.workshopCeiling,false);
  assert.equal(preserved.workshopGlazing,false);
  assert.equal(preserved.walls[0].wins[1][0],14.27);
  assert.ok(preserved.items.includes(fixture));
  assert.equal(f.items.filter(i=>i.style==="seminar").length,0);
  assert.equal(raw.items.filter(i=>i.style==="seminar").length,90);
  assert.equal(plazaFloorPlan(f),f);
  const tables=f.items.filter(i=>i.style==="flipDesk");
  const chairs=f.items.filter(i=>i.style==="seminarSeat");
  assert.equal(tables.length,71);
  assert.equal(chairs.length,70);
  assert.equal(new Set(chairs.map(i=>i.position)).size,70);
  assert.equal(chairs.filter(i=>i.estimate).length,12);
  assert.equal(new Set(chairs.map(i=>i.cloth)).size,3);
  assert.ok(!tables.some(i=>i.position==="5-0"));
  assert.ok(tables.some(i=>i.position==="0-4"));
  assert.ok(!chairs.some(i=>i.position==="0-4"));
  assert.deepEqual(f.items.filter(i=>i.style==="nestedSeats" && i.kind==="box").map(i=>i.stack),[1,5]);
  assert.deepEqual(Array.from({length:6},(_,k)=>chairs.filter(i=>i.position.startsWith(k+"-")).length),[11,12,12,12,12,11]);
  const original=raw.items.find(i=>i.kind==="chair" && i.style==="seminar");
  const changed={...raw,items:raw.items.map(i=>i===original?{...i,coords:i.coords.map(([x,y])=>[x+.000002,y])}:i)};
  assert.ok(!plazaFloorPlan(changed).workshop);
});

function verifyWorkshopSeats(f,world,groundAt){
  const seats=collectSeats([f],groundAt);
  const desks=f.items.filter(i=>i.style==="flipDesk");
  const chairs=f.items.filter(i=>i.style==="seminarSeat");
  const picks=seats.filter(s=>s.kind==="chair" && s.pullOut && plazaAB(s.c)[1]<13);
  assert.equal(picks.length,70);
  const failed=[];
  for(const chair of chairs){
    const [x,y]=centerOf(chair);
    const s=picks.find(p=>{
      const [a,b]=plazaAB(p.c);
      return Math.hypot(x-a,y-b)<.002;
    });
    assert.ok(s,chair.position);
    // Test at standing height from one of three walking aisles, with
    // the same ray marcher and 3 m reach as the first-person controls.
    let at;
    for(const b of [12.493,6.503,.488]){
      if(Math.abs(b-y)>3)continue;
      for(const dx of [0,.182,-.182,.38,-.38,.773,-.773,1.22,-1.22]){
        const approach=[...plazaXY(x+dx,b),s.z0];
        if(world.blocked(...approach))continue;
        const eye=[approach[0],approach[1],s.z0+1.62];
        const ray=[s.c[0]-eye[0],s.c[1]-eye[1],s.top-eye[2]-.051];
        const len=Math.hypot(...ray);
        if(seatPick(seats,eye,ray.map(d=>d/len),s.z0)?.seat!==s)continue;
        at=approach;
        break;
      }
      if(at)break;
    }
    if(!at){failed.push([chair.position,x,y]);continue;}
    const pose=sitPose(s,s.c,at);
    assert.deepEqual(pose.stand,at.slice(0,2));
    assert.ok(Math.abs(pose.eye-1.213)<.002);
    const [a,b]=plazaAB([pose.x,pose.y]);
    const [tx,ty]=centerOf(desks.find(t=>t.position===chair.position));
    const r=pose.yaw*Math.PI/180;
    const [u,v]=plazaAB([pose.x+.45*Math.sin(r),pose.y+.45*Math.cos(r)]);
    assert.ok(a>tx+.392 && u<tx+.33 && Math.abs(v-ty)<.34,chair.position+" "+[tx,ty,a,b,u,v]);
  }
  assert.deepEqual(failed,[]);
}

function verifyIslandSeats(f,world,groundAt){
  const seats=collectSeats([f],groundAt);
  const stools=seats.filter(s=>s.kind==="stool" && s.pullOut && Math.abs(plazaAB(s.c)[1]-23.57)<2);
  assert.equal(stools.length,6);
  for(const s of stools){
    const [x,y]=plazaAB(s.c),side=Math.sign(y-23.57);
    const approach=[...plazaXY(x,y+.89*side),s.z0];
    assert.ok(!world.blocked(...approach));
    const eye=[approach[0],approach[1],s.z0+1.55];
    const ray=[s.c[0]-eye[0],s.c[1]-eye[1],s.seat-eye[2]];
    const len=Math.hypot(...ray);
    assert.equal(seatPick(seats,eye,ray.map(x=>x/len),s.z0)?.seat,s);
    const pose=sitPose(s,s.c,approach);
    assert.deepEqual(pose.stand,approach.slice(0,2));
    assert.ok(Math.abs(pose.eye-1.469)<.002);
    const [u,v]=plazaAB([pose.x,pose.y]);
    assert.ok((v-23.57)*side>1.128 && Math.abs(u-x)<.101);
    const a=pose.yaw*Math.PI/180;
    const look=plazaAB([pose.x+Math.sin(a),pose.y+Math.cos(a)]);
    assert.ok(Math.abs(look[1]-23.57)<.23);
  }
}

test("B2 garden has a single mitred seat, 3+6+3 round tables and ten dividers",()=>{
  const f=floor("b2",now),raw=floor("b2");
  assert.ok(f.dryGarden && f.gardenSeating);
  assert.equal(f.walls.filter(w=>w.garden).length,1);
  const bench=f.items.filter(i=>i.style==="gardenBench");
  assert.deepEqual(bench.map(b=>b.writingSeats.length),[3,6,3]);
  for(let i=1;i<3;i++){
    const a=bench[i-1].coords,b=bench[i].coords;
    assert.deepEqual([a[1],a[2]],[b[0],b[3]]);
  }
  const tops=f.items.filter(i=>i.style==="gardenTable");
  assert.equal(tops.length,12);
  assert.ok(tops.every(t=>t.coords.length===20 && t.z1===.622));
  const screens=f.items.filter(i=>i.style==="gardenScreen");
  assert.equal(screens.length,10);
  assert.ok(screens.every(t=>t.clear && centerOf(t)[1]<39));
  assert.ok(centerOf(f.items.find(i=>i.style==="gardenerDesk"))[1]>43.2);
  assert.equal(plazaFloorPlan(f),f);
  const changed=structuredClone(raw);
  changed.items[10].clear=false;
  const edit=plazaFloorPlan(changed);
  assert.ok(edit.dryGarden && !edit.gardenSeating);
  assert.equal(edit.items[10],changed.items[10]);
  const wall=changed.walls.find(w=>w.kind==="curtain" && w.coords.length===6);
  wall.coords[1][1]+=.000002;
  assert.ok(!plazaFloorPlan(changed).dryGarden);
});

function verifyGardenSeats(f,world,groundAt){
  const seats=collectSeats([f],groundAt);
  const bench=seats.filter(s=>s.kind==="bench" && s.table);
  assert.equal(bench.length,12);
  for(const [j,s] of bench.entries()){
    const [x,y]=s.c,[a,b]=s.table;
    const l=Math.hypot(a-x,b-y),dx=(a-x)/l,dy=(b-y)/l;
    assert.ok(l>.481 && l<.716);
    const top=f.items.find(q=>q.style==="gardenTable" && q.position===j+1);
    assert.ok(pointInRing(a,b,top.coords.map(toXY)));
    // Aim past one side of the table from the public aisle.
    const from=[x+dx*1.49-dy*.36,y+dy*1.49+dx*.36,s.z0];
    assert.ok(!world.blocked(...from),"approach "+(j+1));
    const eye=[from[0],from[1],s.z0+1.55];
    const ray=[x-eye[0]-dy*.346,y-eye[1]+dx*.346,s.seat-eye[2]];
    const len=Math.hypot(...ray);
    const hit=seatPick(seats,eye,ray.map(q=>q/len),s.z0);
    assert.equal(hit?.seat,s,"pick "+(j+1));
    const pose=sitPose(s,hit.p,from);
    assert.deepEqual(pose.stand,from.slice(0,2));
    assert.ok(Math.abs(pose.eye-1.18)<.001);
    const t=pose.yaw*Math.PI/180;
    assert.ok(Math.hypot(pose.x+l*Math.sin(t)-a,pose.y+l*Math.cos(t)-b)<.001);
  }
}

test("B2 hall preserves the observed loose groups and keeps the two rolling chairs distinct",()=>{
  const f=floor("b2",now),raw=floor("b2");
  assert.ok(f.hallSeats);
  assert.equal(plazaFloorPlan(f),f);
  const hall=f.items.filter(it=>it.style==="hallSquare");
  const fixed=f.items.filter(it=>it.style==="hallChair");
  const rolling=f.items.filter(it=>it.style==="hallCaster");
  assert.equal(hall.length,24);
  assert.equal(fixed.length,96);
  assert.deepEqual(rolling.map(t=>[t.position,t.tablet]),[["E-5",false],["R-5",true]]);
  assert.deepEqual(fixed.filter(it=>it.estimate).map(it=>it.position),
    ["A-4","D-2","D-3","E-3","P-2","R-1","W-4"]);
  const exceptions={F:5,G:3,K:3,R:5};
  for(const t of hall){
    const seats=fixed.filter(it=>it.position.startsWith(t.position+"-"));
    assert.equal(seats.length,exceptions[t.position]||4,t.position);
    const [a,b,c,d]=t.coords.map(toXY);
    for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])
      assert.ok(Math.abs(Math.hypot(p[0]-q[0],p[1]-q[1])-.985)<.001,t.position);
  }
  for(const seat of fixed){
    const r=seat.coords.map(toXY),[p,q,s]=r;
    assert.ok(Math.hypot(s[0]-q[0],s[1]-q[1])>.06,seat.position);
    assert.equal(seat.legRing.length,4);
    assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])>.46);
  }
  const changed=structuredClone(raw);
  const i=changed.items.findLastIndex(t=>t.kind==="chair" && !t.style && t.z1===.82);
  changed.items[i].coords[0][0]+=.00001;
  const custom=plazaFloorPlan(changed);
  assert.ok(!custom.hallSeats && custom.items.includes(changed.items[i]));
});

test("Stored B2 writing chairs nest in five and two groups and cannot be selected",()=>{
  const f=floor("b2",now),groups=f.items.filter(i=>i.style==="hallNest");
  assert.equal(f.stairStore,true);
  assert.deepEqual(groups.map(i=>i.stack),[2,2,2,3,3,2,3]);
  assert.equal(groups.reduce((s,i)=>s+i.stack,0),17);
  const seats=collectSeats([f],()=>0);
  for(const it of groups){
    const [x,y]=plazaXY(...centerOf(it));
    assert.ok(!seats.some(s=>s.c && Math.hypot(s.c[0]-x,s.c[1]-y)<.27));
  }
  const terminals=f.items.filter(i=>i.style==="hallMachine");
  assert.equal(terminals.length,2);
  assert.equal(f.items.filter(i=>i.style==="flyerTable").length,2);
  const cart=f.items.find(i=>i.style==="hallCart");
  const heights=terminals.map(t=>centerOf(t)[1]);
  assert.ok(heights[0]+.6<centerOf(cart)[1] && centerOf(cart)[1]<heights[1]-.6);
});

test("B2 passage has four standing tops, two loose platforms and the Gardener counter accessories",()=>{
  const f=floor("b2",now);
  assert.ok(f.passageTables && f.gardenerDoors);
  const by=style=>f.items.filter(i=>i.style===style);
  const tops=by("highCross");
  assert.equal(tops.length,4);
  assert.deepEqual(tops.map(t=>+centerOf(t)[1].toFixed(3)),[21.353,19.187,17.704,15.986]);
  assert.ok(tops.every(t=>t.kind==="table" && t.z1===.985 && t.coords.length===20));
  assert.equal(by("hallMat").length,2);
  assert.equal(by("gardenerFlag").length,2);
  assert.equal(by("gardenerBoard").length,1);
  assert.equal(by("gardenerRack").length,1);
  const doors=f.walls.filter(w=>w.hardware==="plazaService");
  assert.equal(doors.length,3);
  const raw=structuredClone(floor("b2")),old=raw.items.find(i=>i.kind==="table" && i.z1===1);
  old.coords[1][0]+=.000003;
  const custom=plazaFloorPlan(raw);
  assert.ok(!custom.passageTables && custom.items.includes(old));
  assert.equal(plazaFloorPlan(f),f);
});

test("B2 upright replaces one generic piano set. Only the physical stool is selectable",()=>{
  const f=floor("b2",now),raw=structuredClone(floor("b2"));
  assert.ok(f.upright);
  for(const style of ["hallPiano","pianoBench","pianoDisplay","pianoWall","hallVent"])
    assert.equal(f.items.filter(i=>i.style===style).length,1);
  const door=f.walls.find(w=>w.hardware==="plazaService" && w.split);
  assert.equal(door.split,.627);
  assert.deepEqual(door.doors,[[7.39,8.68,"right"]]);
  const old=raw.items.find(q=>q.kind==="piano");
  old.coords[2][0]-=.000004;
  const custom=plazaFloorPlan(raw);
  assert.ok(!custom.upright && custom.items.includes(old));
  assert.ok(!custom.items.some(q=>q.style==="pianoBench"));
});

function verifyPiano(f,world,groundAt){
  const seats=collectSeats([f],groundAt);
  const stools=seats.filter(s=>s.kind==="stool" && s.pullOut && plazaAB(s.c)[1]<16);
  assert.equal(stools.length,1);
  const [s]=stools;
  const o=[...plazaXY(11.207,15.72),s.z0];
  assert.ok(!world.blocked(...o));
  const eye=[o[0],o[1],o[2]+1.55],aim=[...plazaXY(11.207,14.54),s.seat];
  const d=aim.map((v,i)=>v-eye[i]);
  const hit=seatPick(seats,eye,d.map(v=>v/Math.hypot(...d)),s.z0);
  assert.equal(hit?.seat,s);
  const pose=sitPose(s,s.c,o);
  assert.deepEqual(pose.stand,o.slice(0,2));
  assert.ok(Math.abs(pose.eye-1.262)<.001);
  assert.equal(pose.pitch,44);
  const [a,b]=plazaAB([pose.x,pose.y]);
  assert.ok(Math.hypot(a-11.205,b-14.702)<.001);
  const r=pose.yaw*Math.PI/180;
  const [x,y]=plazaAB([pose.x+.421*Math.sin(r),pose.y+.421*Math.cos(r)]);
  assert.ok(Math.hypot(x-11.205,y-14.281)<.001);
}

function verifyLooseSeats(f,world,groundAt){
  const seats=collectSeats([f],groundAt);
  const mats=seats.filter(s=>s.kind==="tatamibox");
  assert.equal(mats.length,2);
  for(const t of f.items.filter(t=>t.style==="highCross")){
    const [x,y]=plazaXY(...centerOf(t));
    assert.ok(!seats.some(s=>pointInRing(x,y,s.r)));
  }
  for(const s of mats){
    const [a,b]=plazaAB(s.c);
    for(const sign of [-1,1]){
      const from=[...plazaXY(sign>0?25.19:21.72,b),s.z0];
      assert.ok(!world.blocked(...from));
      const eye=[...from.slice(0,2),s.z0+1.62];
      const target=[...plazaXY(a+.663*sign,b),s.top];
      const ray=target.map((q,i)=>q-eye[i]),l=Math.hypot(...ray);
      const hit=seatPick(seats,eye,ray.map(x=>x/l),s.z0);
      assert.equal(hit?.seat,s);
      const pose=sitPose(s,hit.p,from);
      assert.ok(pointInRing(pose.x,pose.y,s.r));
      assert.ok(Math.abs(pose.eye-1.065)<.001);
      assert.deepEqual(pose.stand,from.slice(0,2));
      const heading=pose.yaw*Math.PI/180;
      const [x,y]=plazaAB([pose.x+Math.sin(heading),pose.y+Math.cos(heading)]);
      assert.ok(sign*(x-a)>1.6 && Math.abs(y-b)<.06);
    }
  }
}

function verifyEventSeats(f,world,groundAt){
  const seats=collectSeats([f],groundAt);
  const hall=f.items.filter(i=>i.style==="hallChair" || i.style==="hallCaster");
  const points=[];
  for(const [name,path] of Object.entries(paths)){
    if(name!=="event" && !name.startsWith("b2_event_"))continue;
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[a,b]=path[j],n=Math.ceil(Math.hypot(a-x,b-y)/.21);
      for(let k=0;k<n;k++)points.push(plazaXY(x+(a-x)*k/n,y+(b-y)*k/n));
    }
  }
  // All candidates lie on actual, bidirectionally tested routes.
  const failed=[];
  for(const it of hall){
    const [x,y]=plazaXY(...centerOf(it));
    const s=seats.find(s=>Math.hypot(s.c[0]-x,s.c[1]-y)<.001);
    assert.ok(s?.pullOut>0,it.position);
    const distance=p=>Math.hypot(p[0]-x,p[1]-y);
    const tries=points.filter(p=>distance(p)<2.82).sort((a,b)=>distance(a)-distance(b));
    let at;
    for(const p of tries){
      const eye=[...p,s.z0+1.62],ray=[x-p[0],y-p[1],s.top-eye[2]-.045];
      const len=Math.hypot(...ray);
      if(seatPick(seats,eye,ray.map(d=>d/len),s.z0)?.seat===s){
        at=[...p,s.z0];
        break;
      }
    }
    if(!at){failed.push(it.position);continue;}
    assert.ok(!world.blocked(...at),it.position);
    const pose=sitPose(s,s.c,at);
    assert.deepEqual(pose.stand,at.slice(0,2));
    assert.ok(Math.abs(pose.eye-(it.style==="hallCaster"?1.22:1.196))<.001,it.position);
    const heading=pose.yaw*Math.PI/180;
    const [p,q]=it.coords.map(toXY),d=Math.hypot(q[0]-p[0],q[1]-p[1]);
    assert.ok(((p[1]-q[1])*Math.sin(heading)+(q[0]-p[0])*Math.cos(heading))/d>.9999,it.position);
    assert.ok(Math.hypot(pose.x-x,pose.y-y)<.265,it.position);
  }
  assert.deepEqual(failed,[]);
}

const paths={
  b2_garden:[[26.633,23.144,-8],[24.523,23.164],[21.93,22.55],[19.486,21.926],[18.105,23.341],[17.975,27.909],[17.94,32.239],[17.715,36.764],[18.137,38.153],[19.989,39.692],[22.336,41.018],[24.191,41.571],[25.647,41.435],[26.669,40.437],[26.708,37.431],[26.645,29.582],[26.633,23.144,-8]],
  b2_counter:[[18.36,38.76,-8],[22.48,42.4],[25.48,42.48],[25.8,42.8],[25.88,43.72,-8]],
  b2_office:[[17.32,38.68,-8],[18.16,43.96,-8]],
  b2_tatami:[[26.56,22.2,-8],[25.32,20.36],[25.08,15.76],[24.4,15.28],[22.4,15.28],[22.08,15.6],[21.84,15.92],[21.76,20.68],[21.52,21.28],[20.12,22.12],[19.64,21.36],[19.56,15.88],[19.36,15.2],[18.44,14.92,-8]],
  b2_open:[[16.067,14.223,-8],[16.094,12.493],[24.184,12.493],[23.869,8.168],[23.949,6.503],[15.83,6.503],[15.996,8.82],[16.067,14.223,-8]],
  b2_window:[[23.851,6.503,-8],[23.854,2.811],[23.594,.488],[16.208,.488,-8]],
  b2_platform:[[16.084,6.503,-8],[14.441,5.507],[14.418,2.702],[14.421,.728,-8]],
  b2_island:[[26.29,22.68,-8],[28.85,23.1],[28.98,25.23],[31.13,25.57],[33.47,25.2],[33.66,23.69],[33.36,21.81],[29.21,21.734],[26.61,22.253,-8]],
  b2_oven:[[26.73,24.43,-8],[28.885,25.633],[30.605,25.903],[32.84,25.718],[33.455,25.86,-8]],
  b2_water:[[26.41,21.981,-8],[31.033,22.115],[33.024,21.819],[33.477,20.989,-8]],
  b1_lounge_enter:[[19.23,37.626,-4.5],[19.995,40.183,-4.5],[20.105,41.731,-4.5],[21.021,42.146,-4.5],[23.071,42.065,-4.5],[23.165,43.24,-4.5],[24.18,44.546,-4.5],[24.63,45.149,-4.5]],
  b1_lounge_screen:[[26.314,40.62,-4.5],[25.557,43.421,-4.5],[25.415,45.949,-4.5],[25.605,47.234,-4.5],[25.733,48.746,-4.5],[25.74,49.588,-4.5],[25.485,50.467,-4.5],[25.762,50.851,-4.5]],
  b1_lounge_court:[[18.035,41.627,-4.5],[18.117,43.402,-4.5],[18.26,44.713,-4.5],[18.392,46.359,-4.5]],
  b1_lounge_near:[[24.517,44.851,-4.5],[24.243,45.318,-4.5],[23.913,45.482,-4.5],[23.599,45.702,-4.5],[23.375,45.923,-4.5]],
  b1_lounge_far:[[25.5,47.571,-4.5],[24.592,47.629,-4.5],[23.956,47.63,-4.5],[23.667,47.376,-4.5]],
  b1_lounge_copy:[[25.335,50.472,-4.5],[24.361,50.123,-4.5],[23.451,49.507,-4.5],[22.96,49.047,-4.5],[22.534,48.46,-4.5],[22.118,47.786,-4.5],[21.917,47.347,-4.5],[21.875,46.578,-4.5],[21.823,45.937,-4.5]],
  b1_lounge_behind:[[23.169,43.339,-4.5],[22.582,44.087,-4.5],[22.103,44.754,-4.5],[21.904,45.415,-4.5],[21.834,45.911,-4.5],[21.858,46.409,-4.5],[21.871,46.82,-4.5],[21.926,47.366,-4.5],[22.128,47.888,-4.5],[22.547,48.51,-4.5],[22.89,49.044,-4.5],[23.368,49.483,-4.5],[24.476,50.213,-4.5]],
  b1_library:[[9.44,24.52,-4.5],[8.5,23.838,-4.5],[6.627,23.758,-4.5],[6.16,23.73,-4.5],[5.616,23.818,-4.5],[3.5,23.823,-4.5],[2.4,23.966,-4.5],[1.278,23.94,-4.5],[1.11,22.258,-4.5],[-0.148,22.258,-4.5],[-6.2,22.258,-4.5]],
  b1_south:[[9.33,23.07,-4.5],[7.715,22.716,-4.5],[7.79,21.44,-4.5],[6.59,21.185,-4.5],[5.61,21.083,-4.5],[3.61,21.142,-4.5],[2.118,21.196,-4.5],[1.202,21.355,-4.5],[1.09,22.263,-4.5],[-6.35,22.267,-4.5]],
  b1_tables:[[9.43,24.684,-4.5],[7.833,23.779,-4.5],[6.19,23.717,-4.5],[5.54,23.856,-4.5],[4.68,24.331,-4.5],[4.59,25.76,-4.5]],
  b1_west:[[9.872,29.408,-4.5],[8.098,28.68,-4.5],[6.485,28.419,-4.5],[4.23,28.55,-4.5],[3.843,27.787,-4.5],[3.191,26.747,-4.5],[2.419,26.479,-4.5],[1.3,25.65,-4.5],[1.12,22.257,-4.5],[-5.95,22.263,-4.5]],
  b1_east:[[15.68,34.88,-4.5],[14.946,34.974,-4.5],[14.036,33.708,-4.5],[13.89,33.063,-4.5],[12.68,32.124,-4.5],[11.588,31.565,-4.5],[10.567,30.967,-4.5],[9.459,30.188,-4.5],[8.899,29.788,-4.5],[8.692,28.923,-4.5],[6.786,28.54,-4.5]],
  b1_pi:[[10.051,29.983,-4.5],[8.656,29.339,-4.5],[8.776,26.26,-4.5],[8.101,25.414,-4.5],[7.979,23.539,-4.5]],
  b1_rail:[[14.024,34.358,-4.5],[12.493,34.872,-4.5],[11.806,34.319,-4.5],[10.418,33.27,-4.5],[11.222,32.218,-4.5],[11.295,31.401,-4.5],[9.777,30.173,-4.5]],
  b1_board:[[14.883,27.362,-4.5],[15.317,30.755,-4.5],[15.643,32.551,-4.5],[15.76,34.412,-4.5],[16.33,36.112,-4.5],[16.473,37.409,-4.5],[17.426,37.413,-4.5],[19,37.49,-4.5]],
  b1_draw:[[9.459,24.511,-4.5],[9.682,26.479,-4.5],[9.594,28.031,-4.5],[9.655,29.326,-4.5],[9.25,30.484,-4.5],[7.999,29.186,-4.5]],
  b1_seats:[[16.095,30.337,-4.5],[15.348,28.962,-4.5],[14.648,28.23,-4.5],[14.716,26.418,-4.5],[13.24,26.354,-4.5],[11.925,26.304,-4.5],[10.282,26.436,-4.5],[9.523,26.642,-4.5]],
  b1_work:[[14.937,27.291,-4.5],[15.558,25.418,-4.5],[15.732,23.48,-4.5],[16.158,22.761,-4.5],[16.237,20.27,-4.5],[16.255,19.543,-4.5],[14.686,19.347,-4.5],[11.619,19.198,-4.5],[9.545,18.66,-4.5],[9.281,21.636,-4.5],[9.432,24.483,-4.5]],
  b1_pcwall:[[11.376,21.484,-4.5],[11.396,22.443,-4.5],[11.437,23.517,-4.5],[11.361,24.944,-4.5],[11.469,26.141,-4.5]],
  b1_dot:[[9.39,23.191,-4.5],[9.45,26.229,-4.5],[11.108,26.081,-4.5],[14.959,26.124,-4.5],[16.268,26.465,-4.5],[16.334,30.259,-4.5],[15.643,32.551,-4.5]],
  b1_behind:[[20.19,17.984,-4.5],[19.518,19.279,-4.5],[19.604,21.655,-4.5],[19.55,24.977,-4.5],[19.7,26.405,-4.5],[19.927,28.522,-4.5]],
  b1_exit:[[16.237,20.27,-4.5],[17.096,19.598,-4.5],[18.649,19.18,-4.5],[19.726,18.723,-4.5],[21.356,18.618,-4.5],[24.167,18.516,-4.5],[26.124,18.511,-4.5],[26.488,22.398,-4.5]],
  b1_through:[[19.338,37.525,-4.5],[17.238,37.551,-4.5],[16.394,37.052,-4.5],[16.123,30.321,-4.5],[16.242,25.547,-4.5],[16.248,21.186,-4.5],[17.587,19.262,-4.5],[20.973,18.63,-4.5],[26.019,18.478,-4.5]],
  b1_staff:[[19.073,19.124,-4.5],[22.119,18.741,-4.5],[25.112,18.412,-4.5],[26.418,18.619,-4.5],[26.663,16.233,-4.5],[26.527,12.4,-4.5],[26.621,8.841,-4.5],[26.689,4.453,-4.5],[26.738,1.5,-4.5],[27.434,1.505,-4.5]],
  b1_front:[[22.847,18.6,-4.5],[26.489,18.623,-4.5],[26.538,21.746,-4.5],[26.607,24.681,-4.5],[26.57,26.205,-4.5],[26.611,28.225,-4.5],[26.537,37.998,-4.5],[26.499,39.362,-4.5],[26.305,40.108,-4.5],[26.277,41.181,-4.5],[25.542,43.592,-4.5]],
  b1_glass:[[26.471,22.916,-4.5],[25.675,22.916,-4.5],[24.887,22.916,-4.5],[24.312,23.098,-4.5],[23.587,23.124,-4.5]],
  b1_jersey:[[26.471,24.38,-4.5],[25.675,24.38,-4.5],[24.852,24.38,-4.5],[23.489,24.52,-4.5]],
  b1_office:[[26.594,22.754,-4.5],[27.439,22.754,-4.5],[28.722,22.765,-4.5],[29.621,22.841,-4.5],[30.05,22.841,-4.5],[31.376,22.841,-4.5]],
  b1_grille:[[9.636,18.913,-4.5],[9.213,18.501,-4.5],[8.085,18.544,-4.5],[8.053,17.686,-4.5],[8.03,16.199,-4.5],[8.033,15.031,-4.5]],
  b1_advisers:[[26.56,24.459,-4.5],[27.398,24.459,-4.5],[28.1,24.459,-4.5],[29.5,24.458,-4.5]],
  b1_north:[[18.188,39.388,-4.5],[18.247,43.977,-4.5],[18.28,47.096,-4.5],[18.309,49.971,-4.5]],
  attic_gallery:[[8.28,12.58,3.86],[26.35,12.612,3.86]],
  attic_end:[[26.29,13.96,3.86],[26.279,3.83,3.86]],
  attic_mat:[[8.365,12.572,3.86],[8.691,11.242],[8.644,5.169,3.86]],
  attic_office:[[21.479,5.835,3.86],[21.471,8.775,3.86]],
  attic_east:[[26.69,13.93,3.86],[26.1,12.571],[13.097,12.602,3.86]],
  attic_cross:[[6.28,10.904,3.86],[7.72,10.951],[8.53,11.417,3.86]],
  attic_west:[[8.641,10.172,3.86],[8.461,3.025],[8.824,2.706,3.86]],
  attic_shelves:[[8.498,8.99,3.86],[8.423,3.014],[7.747,2.749],[7.686,2.364],[5.778,2.097],[5.385,1.219],[5.21,0.835],[0.763,0.822],[0.801,8.926],[1.828,9.361,3.86]],
  attic_middle:[[8.73,5.771,3.86],[11.686,5.659],[13.767,5.675],[14.583,4.658],[14.246,3.866],[18.953,3.639],[18.992,2.353],[20.138,1.391,3.86]],
  attic_studio:[[13.97,5.422,3.86],[14.782,5.538],[14.863,6.498],[16.015,6.648],[16.557,7.289],[17.211,7.711],[17.729,7.749,3.86]],
  attic_studio2:[[17.287,7.768,3.86],[17.546,7.042],[18.789,6.38],[19.714,5.697],[20.982,5.664],[21.529,5.871,3.86]],
  attic_window:[[18.945,5.85,3.86],[19.073,3.543],[19.19,2.273],[20.17,2.453],[22.728,2.463],[24.45,2.43],[24.388,4.853],[25.684,4.982],[26.26,5.671,3.86]],
  attic_south:[[7.683,2.685,3.86],[9.225,2.733],[11.623,2.71],[13.739,2.402],[13.785,5.444,3.86]],
  entry:[[33.04,29.34,0],[33,26.7,0],[30.56,26.7],[29.16,26.55],[28.61,25.3],[26.93,24.05],[24.66,23.93],[21.96,22.19],[20.11,20.31],[20.14,16.14,0]],
  stands:[[28.34,24.71,0],[25.9,24.56],[22.44,23.6],[20.77,22.67],[19,23.76,0]],
  lounge:[[0.65,16.18,0],[4.64,16.34],[7.45,17.24],[8.16,17.46],[11.24,18.18],[14.34,18.7],[17.94,19.42],[20.42,19.21],[22.86,18.67,0]],
  aisleService:[[7.89,13.84,0],[8.97,13.779],[11.62,13.9],[12.77,14.67],[14.12,14.822],[15.26,14.11],[17.37,14.14],[20.73,14.56],[23.76,14.18,0]],
  westToLobby:[[-1.12,15.77,0],[1.07,15.77],[5.24,16.065],[6.687,16.736],[8.36,17.52],[11.24,18.18],[14.34,18.7],[17.94,19.42],[20.42,19.21],[22.86,18.67,0]],
  cafe:[[0.75,16.04,0],[3.57,15.62],[5.43,14.76],[5.539,13.885],[5.595,12.68],[5.68,11.21],[3.24,10.946],[2.137,10.916,0]],
  westToDesk:[[3.25,15.69,0],[6.67,16.71],[7.81,16.786],[8.247,15.85],[8.102,14.009],[10.92,13.93],[11.873,13.868,0]],
  stairUp:[[20.36,16.17,0],[13.44,16.17,3.86*14/27],[8.03,16.17,3.86]],
  stairDown:[[18.99,24,0],[18.99,31.22,-2.33],[18.99,37.4,-4.5]],
  well_inside:[[3.195,32.009,-8],[5.399,34.376],[9.92,38.113,-6.25],[15.265,42.424,-4.5],[18.447,40.481,-4.5]],
  well_near:[[3.677,36.416,-8],[5.396,38.604],[9.92,42.472,-6.25],[15.286,46.924,-4.5],[15.384,45.129,-4.5],[15.481,42.162,-4.5]],
  well_far:[[3,30,-8],[3.509,31.589],[4.407,32.327],[5.259,32.238],[9.933,35.698,-6.25],[15.275,40.364,-4.5],[17.011,41.324,-4.5]],
  well_outside:[[2.923,43.799,-8],[5.56,45.207],[9.943,48.693,-6.25],[16.129,52.084,-4.5],[19.718,54.611,-4.5],[25.743,58.786],[28.27,60.223,-.055]],
  well_pass:[[18.22,40.749,-4.5],[18.239,47.473,-4.5],[18.355,51.069,-4.5],[20.169,54.738,-4.5],[27.705,60.228,-.055],[29.864,60.229,-.055]],
  well_kiosk:[[2.12,17.14,-8],[2.29,25.46],[2.52,27.64],[2.08,30.14],[1.352,32.995,-8]],
  well_right:[[1.352,32.995,-8],[1.876,34.477],[1.528,35.091,-8],[0.368,36.541,-8],[-1.606,39.176,-8]],
  well_mid:[[2.981,35.592,-8],[2.392,37.056,-8],[1.695,38.305,-8],[0.673,40.228,-8]],
  well_left:[[4.254,37.043,-8],[4.26,38.442],[3.195,39.991],[2.011,41.472,-8]],
  // In the full site both ends of the clear deck previously had
  // a false trunk from the vegetation pass on the overhanging beams.
  well_deck:[[-2.757,32.29,-8],[-2.78,42.81,-8],[-.12,47.70,-8],[3.38,46.18,-8]],
  b2_event_west:[[3.8,16.72,-8],[5.08,25.72],[5.48,26.12],[5.88,26.52],[6.6,26.48],[7.48,26.48],[8.56,27.6],[8.76,28.16],[8.72,28.96],[8.52,29.6],[8.644,31.619,-8]],
  b2_event_mid:[[15.4,15.44,-8],[13.44,17.92],[12.92,18.44],[11.84,19.92],[11.56,21.8],[11.08,22.44],[10.84,22.64],[7.6,23.4],[4.52,23.52,-8]],
  b2_event_aisle:[[17.88,34.44,-8],[18.16,26.08],[18.16,23.2],[17.68,21.6],[17.4,15,-8]],
  event:[[1.88,32.24,-8],[1.96,30.48],[2.76,29.12],[4.68,28.8],[6.12,29.92],[6.72,30],[10.28,33.16],[17.68,33.64,-8]],
  b2_piano_door:[[8.06,14.443,-8],[8.014,12.696,-8]],
  b2_event_piano:[[3.8,16.72,-8],[6.8,16.36],[7.56,16.96],[7.64,18],[4.04,18.28,-8]],
  b2_event_south:[[15.4,15.4,-8],[13.68,15.92],[11.24,15.92],[10.76,16.76],[10.68,17.64],[10.52,19.8],[10.04,20.04],[8.92,20.72],[8.72,20.72],[8.24,20.72],[8.16,20.64],[7.56,19.64],[6.6,18.68],[4.2,19.4,-8]],
  b2_event_low:[[6.8,16.36,-8],[6.84,16.04],[7.6,15.28],[7.92,14.6],[8.28,14.32],[8.92,14.32],[9.76,14.36],[11.4,16.32,-8]],
  b2_event_front:[[7.6,23.4,-8],[14.08,23.6],[14.56,24.08],[14.56,25.6],[13.4,26.56],[12.48,26.52],[12.44,26.48],[11.6,26.48],[11.16,26.04],[11.08,25.04,-8]],
  b2_event_back:[[10.96,29.64,-8],[11.32,28.28],[11.32,27.16],[11.36,27.12],[11.68,26.8],[11.88,26.6],[12.24,26.52],[13,26.52],[13.76,26.48],[14.16,26.28],[14.64,23.68],[15.84,23.4],[18.16,23.84,-8]],
  b2_event_bottom:[[17.72,21.56,-8],[17.62,20.98],[17.26,20.62],[16,20.32],[15.55,20.71],[15.34,20.98],[15.25,23.23],[14.26,23.92,-8]],
  b2_event_high:[[8.64,31.6,-8],[8.96,29.76],[9.96,29.4],[10.68,29.36],[13.84,29.84],[15,29.68],[15.36,29.12],[15.36,28.32,-8]],
  b2_event_storage:[[8.64,29.4,-8],[9.52,31.52],[11.28,33.12],[15.56,35.04],[18.12,37.44],[19.2,39.44,-8]],
  b2_event_machine:[[18.16,35.96,-8],[17.52,38.12],[17.56,41.24],[17.52,42.24],[18.8,42.4],[22.44,42.32,-8]]
};

// Keep the DEM, burns, automatic door clearances, overlying decks and the
// adjacent buildings. A floor-only test misses collisions with the roof.
test("Walk through the vestibules, around the displays and between 2F and B2, in both directions",async()=>{
  const site=await sampleSite({detail:true});
  const z=site.groundAt(floor("1f",site.features).groundRef);
  assert.ok(Math.abs(z-PLAZA_DATUM)<.005);
  const world=site.world();
  // Even without drawing the map's terrain, sample the DEM to catch a
  // single high vertex protruding through the service corner under B1.
  for(const [a,b] of [[-2.10,31.10],[-2.03,31.13],[-1.89,31.17],[-1.83,31.25]]){
    assert.ok(Math.abs(site.at(...plazaXY(a,b))-25.9)<.02,"deck "+a+","+b);
  }
  verifyReadingSeats(floor("b1",site.features),world,site.groundAt);
  verifyIslandSeats(floor("b2",site.features),world,site.groundAt);
  verifyWorkshopSeats(floor("b2",site.features),world,site.groundAt);
  verifyGardenSeats(floor("b2",site.features),world,site.groundAt);
  verifyPiano(floor("b2",site.features),world,site.groundAt);
  verifyLooseSeats(floor("b2",site.features),world,site.groundAt);
  verifyEventSeats(floor("b2",site.features),world,site.groundAt);
  // On both flights the rail separates two walkable lanes. On the
  // intervening level landing it must be possible to cross between them.
  for(const [a,step] of [[5.7,2],[7.4,7],[8.85,11],[9.45,12],[10.6,12],[11.6,15],[13.1,19],[14.2,22]]){
    const at=b=>world.blocked(...plazaXY(a,35.19+.8405*a-2.09+b),z-8+step*3.5/24);
    assert.deepEqual([at(-.54),at(0),at(.54)],[false,step!==12,false],"rail at "+a);
  }
  const outer=site.features.find(f=>f.id==="lw-b1-recess").faces[2];
  assert.ok(outer.motif==="plazaEntry" && outer.auto && outer.doors[0][1]-outer.doors[0][0]>.45);
  const traverse=(way,name)=>{
    let [a,b,height]=way[0],[x,y]=plazaXY(a,b),h=height+z,count=0;
    assert.ok(!world.blocked(x,y,h),name+" start");
    for(const [u,v,end] of way.slice(1)){
      const [X,Y]=plazaXY(u,v),steps=Math.ceil(Math.hypot(X-x,Y-y)/.048);
      const dx=(X-x)/steps,dy=(Y-y)/steps;
      for(let i=0;i<steps;i++){
        const r=world.move(x,y,h,dx,dy),msg=name+" at "+plazaAB([x,y]);
        assert.ok(r.floor && !r.hit && Math.hypot(r.x-x-dx,r.y-y-dy)<.004,msg);
        const dh=Math.abs(r.floor.z-h);
        assert.ok(dh<.20,msg+" rise "+dh);
        if(dh>.078)count++;
        x=r.x;y=r.y;h=r.floor.z;
      }
      if(Number.isFinite(end))assert.ok(Math.abs(h-z-end)<.05,name+" end level");
    }
    return count;
  };
  // Across the opening, including the two lanes that used to run
  // into the buried corner of the old plaza fill.
  for(const b of [58.95,59.35,59.6,60.26,61.05,61.53]){
    const ramp=[[28.65,b,-.055],[27.847,b],[27.595,b],[26.52,b-.584],[25.18,b-1.805],
      [23.655,b-2.935],[20.11,b-5.127,-4.505]];
    assert.equal(traverse(ramp,"paving to B1 "+b),27);
    assert.equal(traverse(ramp.reverse(),"B1 to paving "+b),27);
  }
  for(const [name,way] of Object.entries(paths))for(const path of [way,way.slice().reverse()]){
    const n={stairUp:27,stairDown:27,well_inside:24,well_far:24,well_near:24,well_outside:51,well_pass:27}[name]||0;
    assert.equal(traverse(path,name),n,name+" step count");
  }
});
