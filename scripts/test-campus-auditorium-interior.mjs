// Exercise the same detailView, DEM cuts, walk mesh and chair selection as CampusMap3D.
import assert from "node:assert/strict";
import test from "node:test";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { pointInRing, toXY } from "../campus-sns/campus3dFeatures.js";
import { EYE } from "../campus-sns/campus3dWalk.js";
import { collectSeats, seatPick, sitPose } from "../campus-sns/campus3dSeats.js";
import { PALETTES } from "../campus-sns/campusBasemap.js";
import { buildMesh, Mesh, worldOf } from "../campus-sns/campus3dMesh.js";
import { addRakedCarpet } from "../campus-sns/campus3dAuditorium.js";
import { furnitureShade } from "../campus-sns/campus3dPublicRooms.js";
import { rakeSurface } from "../campus-sns/campus3dAuditoriumPlan.js";
import { PAN_DROP, PAN_LIFT, PAN_MATERIAL, PAN_TIME, panSection, seatMotion } from "../campus-sns/campus3dSeatPan.js";
import { raycastMesh } from "../campus-sns/campus3dDebug.js";
import { digBandPieces,cutFloorRegions } from "../campus-sns/campus3dInterior.js";
import clip from "polygon-clipping";

const site=await sampleSite({detail:true});
const world=site.world(),get=id=>site.features.find(f=>f.id==="k70-"+id);
const [a,b]=get("body").coords.map(toXY), L=Math.hypot(b[0]-a[0],b[1]-a[1]);
const u=(b[0]-a[0])/L, v=(b[1]-a[1])/L;
const xy=(s,t)=>[a[0]+u*(s+32.8)-v*(t-110.5),a[1]+u*(t-110.5)+v*(s+32.8)];
const front=get("int-hall"),rear=get("int-hall-rear");
const seats=collectSeats([front,rear],site.groundAt);
const near=(a,b,eps=.005)=>assert.ok(Math.abs(a-b)<eps,`${a} vs ${b}`);

function walk(start,end,z,maxRise=.16) {
  let [x,y]=xy(...start);
  const [ex,ey]=xy(...end),count=Math.ceil(Math.hypot(ex-x,ey-y)/.04);
  const dx=(ex-x)/count,dy=(ey-y)/count;
  const path=[],rises=[];
  for(let j=0;j<count;j++) {
    const move=world.move(x,y,z,dx,dy,{});
    assert.ok(move.floor,`Lost floor between ${start} and ${end}`);
    near(move.x,x+dx);near(move.y,y+dy);
    const dh=Math.abs(move.floor.z-z);
    if(dh>.001)rises.push(dh);
    assert.ok(dh<=maxRise,`Step of ${dh} m between ${start} and ${end}`);
    x=move.x;y=move.y;z=move.floor.z;
    assert.ok(!world.blocked(x,y,z));
    path.push([x,y,z]);
  }
  near(x,ex);near(y,ey);
  return {path,z,rises};
}

test("leaning against the right jamb of the north door stays on the level landing",()=>{
  // r13e/route-day: a 30 cm body at the jamb was picking up one
  // extra riser (31.04375 instead of 30.90). Probe either side too.
  for(const s of [-11.41,-11.34,-11.295,-11.265,-11.164,-11.04,-10.95])for(const t of [129.234,129.93,130.01,130.09,130.172]){
    const [x,y]=xy(s,t);
    near(world.floorBelow(x,y,31.10)?.z,30.90,.009);
  }
  // r14/route-day. After sliding off the jamb onto the adjoining
  // stair a walker must stand on the first step, not the second.
  for(const [s,t,n] of [[-11.164,129.234,0],[-10.745,130.036,1],[-10.58,129.55,2]]) {
    const p=xy(s,t);
    near(world.floorBelow(...p,31.26)?.z,30.90+n*3.45/24,.005);
  }
});

test("all five rear flights change height at the 24 visible noses",()=>{
  const levels=[111.55,115.82,120.34,124.76,129.42];
  for(const t of levels)for(let j=0;j<24;j++){
    const s=-11+(j-1)*11.2/24+(t>129 && j<3?.55*(3-j)/3:0);
    for(const offset of [-.039,.039]){
      const p=xy(s+offset,t);
      const h=30.90+(j+(offset>0?1:0))*3.45/24;
      near(world.floorBelow(...p,h+.299)?.z,h,.006);
    }
  }
});

test("each rear portal reaches the cross aisle via 24 risers, and both wings lead to the stage",()=>{
  for(const t of [115.79,120.34,124.81]) {
    const down=walk([4,t],[-12.1,t],34.35);
    near(down.z,30.90);
    assert.equal(down.rises.length,24);
    const up=walk([-12.1,t],[4,t],down.z);
    near(up.z,34.35);assert.equal(up.rises.length,24);
  }
  walk([-12.1,111.5],[-12.1,132],30.9,.31);
  walk([-12.1,132],[-12.1,111.5],30.6,.31);
  for(const [t,end] of [[113.76,114.37],[127.18,126.58]]) {
    const approach=walk([-23.17,120.34],[-23.17,t],29.8,.01);
    const climb=walk([-23.17,t],[-25.37,end],approach.z,.20);
    near(climb.z,30.75);
    walk([-25.37,end],[-23.17,t],climb.z,.20);
    walk([-23.17,t],[-23.17,120.34],approach.z,.01);
  }
  // A solid backrest blocks the approach towards a chair, even on a raised row.
  const [x,y]=xy(-12.1,117.25);
  let p={x,y,floor:{z:30.9}};
  for(let i=0;i<60;i++)p=world.move(p.x,p.y,p.floor.z,-u*.04,-v*.04,{});
  assert.ok(Math.hypot(p.x-x,p.y-y)<1.1);
});

test("north stage post is solid, both sides of the lighting return and the stairs stay accessible",()=>{
  const posts=front.items.filter(it=>it.stagePost);
  assert.equal(posts.length,1);
  const [p,,q]=posts[0].coords.map(toXY);
  assert.ok(world.blocked((p[0]+q[0])/2,(p[1]+q[1])/2,30.75),"north reveal");
  const start=[-25.37,126.58], back=[-27.54,126.19];
  // A visitor can stand behind the panel, return to the stage lip
  // and descend on the original north stair without climbing furniture.
  for(const [a,b] of [[start,[-25.37,125.98]],[[-25.37,125.98],[-27.54,125.98]],[[-27.54,125.98],back]]){
    for(const [x,y] of [[a,b],[b,a]]){
      const r=walk(x,y,30.75,.01);
      near(r.z,30.75);
    }
  }
  assert.ok(world.blocked(...xy(-25.81,126.59),30.75));
  // The aisle is clear of the last step.
  const turn=[-23.14,127.18],at=walk(start,turn,30.75,.20);
  const foot=walk(turn,[-23.14,126.2],at.z,.20);
  near(foot.z,29.8);
  assert.equal(at.rises.length+foot.rises.length,5);
});

test("five rises inside both stage notches, centreline and offsets of 10 and 16 cm",()=>{
  assert.equal(front.items.filter(it=>it.stageTread).length,8);
  const apron=front.items.find(it=>it.recessedStairs);
  assert.ok(apron?.stageApron);
  for(const [bottom,top,sign] of [[113.76,114.37,-1],[127.18,126.58,1]])for(const offset of [-.16,-.10,0,.10,.16]){
    const t=bottom+offset;
    const pts=[[-25.37,top+offset],[-23.17,t],[-23.17,t-sign*1.2]];
    for(const [path,z,to] of [[pts,30.75,29.80],[pts.slice().reverse(),29.80,30.75]]){
      const a=walk(path[0],path[1],z,.20);
      const b=walk(path[1],path[2],a.z,.20);
      const changes=[...a.rises,...b.rises];
      assert.equal(changes.length,5);
      for(const dh of changes)near(dh,.19);
      near(b.z,to);
    }
    // Sample on either side of each nose, including the top landing.
    // A whole body radius of early floor change would hide a tread.
    const local=([x,y])=>[(x-a[0])*u+(y-a[1])*v-32.8,-(x-a[0])*v+(y-a[1])*u+110.5];
    const flight=front.items.filter(it=>it.stageTread && sign*(local(toXY(it.coords[0]))[1]-120.4)>0);
    assert.equal(flight.length,4);
    const slope=(top-bottom)/(-25.37+23.17);
    for(let i=0;i<=4;i++){
      const [p,q,r,s]=flight[Math.min(i,3)].coords.map(ll=>local(toXY(ll)));
      const yaw=(q[0]-p[0])/(q[1]-p[1]);
      near(yaw,sign<0?.276:-.273,.017);
      near(Math.hypot(q[0]-p[0],q[1]-p[1]),1.13,.021);
      near(Math.hypot(s[0]-p[0],s[1]-p[1]),.315,.012);
      near((q[0]-p[0])*(r[0]-q[0])+(q[1]-p[1])*(r[1]-q[1]),0,.01);
      const edge=i===4?s:p;
      const nose=(edge[0]+yaw*(t+23.17*slope-edge[1]))/(1-yaw*slope);
      for(const delta of [-.043,.043]){
        const x=nose+delta;
        const y=t+slope*(x+23.17);
        const on=world.floorBelow(...xy(x,y),30.78);
        near(on.z,29.80+.19*(i+(delta<0?1:0)));
      }
    }
  }
  // The clipped first-row platform must still cover all chair feet.
  const slab=front.items.find(q=>q.kind==="platform" && q.rake);
  const row=front.items.filter(q=>q.style==="auditorium" && q.rakeRow===0);
  assert.equal(row.length,20);
  for(const chair of row)for(const p of chair.coords)
    assert.ok(pointInRing(...toXY(p),slab.coords.map(toXY)));
});

test("before the cross aisle the carpet and walking floor meet along a continuous incline",()=>{
  const strips=front.items.filter(i=>i.rake);
  assert.equal(strips.length,12);
  const mesh=new Mesh();
  for(const strip of strips){
    addRakedCarpet(mesh,strip.coords.map(toXY),29.8,strip.rake,[.6,.2,.2,.5],[.55,.1,.2,.5]);
  }
  const carpet=mesh.result();
  for(const t of [115.84,120.34,124.81]){
    const down=walk([-12.1,t],[-23.17,t],30.90,.018);
    const up=walk([-23.17,t],[-12.1,t],29.80,.018);
    near(down.z,29.80);near(up.z,30.90);
    assert.ok(down.rises.length>210 && up.rises.length>210);
    for(const [x,y,z] of down.path.filter((_,i)=>i%4===0)){
      if(z<=29.81 || z>=30.899)continue;
      const hit=raycastMesh(carpet,{o:[...worldOf([x,y]),z+.2],d:[0,0,-.4]},[""]);
      assert.ok(hit && hit.t<1);
      near(.2-hit.t*.4,0,.006);
    }
  }
  let feet=0;
  for(const q of front.items.filter(q=>q.style==="auditorium")){
    const r=q.coords.map(toXY);
    for(const [i,p] of r.entries()){
      const foot=29.8+q.z0+q.soles[i];
      const hit=raycastMesh(carpet,{o:[...worldOf(p),foot+.1],d:[0,0,-.2]},[""]);
      assert.ok(hit);
      near(.1-hit.t*.2,0,.004);
      feet++;
    }
  }
  assert.equal(feet,303*4);
});

test("front seat shadows follow the carpet at the legs and through the soft edges",()=>{
  const strips=front.items.filter(i=>i.rake).map(i=>rakeSurface(i.coords.map(toXY),i.rake));
  let count=0;
  for(const it of front.items.filter(q=>q.style==="auditorium")){
    const receiver=strips[it.rakeRow];
    const veil={quadColors(points,normal,colours){
      assert.ok(colours.every(c=>Math.round(c[3]*255)===82));
      const at=i=>[...points[i][0],points[i][1]];
      for(const ids of [[0,1,2],[0,2,3]]){
        const [p,q,r]=ids.map(at);
        for(let i=0;i<=4;i++)for(let j=0;j<=4-i;j++){
          const [x,y,z]=p.map((a,k)=>a+(q[k]-a)*i/4+(r[k]-a)*j/4);
          const separation=z-29.8-receiver(x,y);
          assert.ok(separation>0 && separation<.008,"offset "+separation);
        }
      }
      count++;
    }};
    furnitureShade(veil,it.coords.map(toXY),29.8+it.z0,it.kind,it.soles);
  }
  assert.equal(count,303);
});

test("the 12 central pairs of seven-seat banks leave a metre clear before the cross aisle",()=>{
  const chairs=front.items.filter(q=>q.style==="auditorium");
  const offset=ll=>{
    const [x,y]=toXY(ll);
    return u*(y-a[1])-v*(x-a[0])+110.5-120.35;
  };
  for(let j=0;j<12;j++){
    const edges=chairs.filter(q=>q.rakeRow===j)
      .map(q=>q.coords.map(offset)).filter(row=>Math.abs(row[0])<4.3);
    assert.equal(edges.length,14);
    for(const d of [-1,1]){
      const side=edges.filter(p=>p[0]*d>0);
      assert.equal(side.length,7);
      // Allow the oblique arms to project slightly over the nominal width.
      const edge=side.flat().map(t=>t*d);
      near(Math.min(...edge),.50,.014);
      near(Math.max(...edge),4.112,.016);
    }
  }
  for(const t of [120.23,120.47])walk([-12.18,t],[-23.21,t],30.9);
});

test("one tip-up cushion follows the sitting eye and rises again on standing",()=>{
  const clock=seatMotion();
  assert.equal(clock(null,0),null);
  let previous=null;
  for(const seat of seats){
    const pose=sitPose(seat,seat.c,[...seat.c,seat.z0]);
    const p=pose.pan;
    const along=u*(seat.c[0]-a[0])+v*(seat.c[1]-a[1])-32.8;
    const across=u*(seat.c[1]-a[1])-v*(seat.c[0]-a[0])+110.5;
    assert.ok(p);
    if(along<-11 && Math.abs(across-120.35)<4.3)near(p.half,.516*.498,.0002);
    else assert.ok(p.half>.206 && p.half<.25);
    near(p.x,pose.x);near(p.y,pose.y);near(p.z+PAN_DROP,seat.seat);
    if(previous)assert.ok(previous!==p);
    previous=p;
  }
  assert.equal(clock(previous,0).angle,0);
  near(clock(previous,PAN_TIME/2).angle,PAN_LIFT/2);
  near(clock(null,PAN_TIME/2).angle,PAN_LIFT/2);
  assert.equal(clock(null,PAN_TIME*2),null);
  clock(previous,1000);
  const down=clock(previous,1000+PAN_TIME);
  near(down.angle,PAN_LIFT);
  assert.ok(!down.moving);
  for(const [d,h] of [[-.222,-.045],[0,.056],[.219,.029]]){
    const [y,z]=panSection(d,h);
    assert.ok(Math.abs(y)<.16 && Math.abs(z)<.26);
    const open=panSection(y,z,-down.angle);
    near(open[0],d);near(open[1],h);
  }
  clock(null,1800);
  assert.equal(clock(null,1800+PAN_TIME),null);
});

function pickFromPath(seat,path) {
  const [cx,cy]=seat.c;
  const candidates=[];
  for(const p of path) {
    const dx=p[0]-cx,dy=p[1]-cy;
    if(dx*dx+dy*dy>9.1) continue;
    candidates.push({p,d:Math.abs(u*dx+v*dy)+.09*Math.hypot(dx,dy)});
  }
  candidates.sort((a,b)=>a.d-b.d);
  for(const {p} of candidates) {
    const o=[p[0],p[1],p[2]+EYE];
    // First try the crown of the upholstered back, then the shoulder and centre.
    for(const h of [.01,.045,.12,.26]) {
      const dir=[cx-o[0],cy-o[1],seat.top-h-o[2]],length=Math.hypot(...dir);
      const hit=seatPick(seats,o,dir.map(k=>k/length),p[2]);
      if(hit?.seat===seat)return {pose:sitPose(hit.seat,hit.p,p),from:p};
    }
  }
}

test("all 611 fixed seats can be picked from walked paths and have a clear aisle to stand in",()=>{
  const rows=f=>new Set(f.items.filter(i=>i.style==="auditorium").map(i=>i.rakeRow??i.z0)).size;
  assert.equal(rows(front),12);assert.equal(rows(rear),11);
  assert.equal(seats.length,611);
  const path=[];
  for(const t of [111.55,115.82,120.34,124.76,129.42]) path.push(...walk([-12.1,t],[.6,t],30.9).path);
  for(const t of [115.73,115.84,120.34,124.81,124.95]) path.push(...walk([-12.1,t],[-23.21,t],30.9).path);
  for(const t of [111.48,129.53]) path.push(...walk([-12.1,t],[-17.5,t],30.9).path);
  for(const [i,seat] of seats.entries()) {
    const hit=pickFromPath(seat,path);
    assert.ok(hit,`Seat ${i+1} at ${seat.c} not picked from aisle`);
    const {pose,from}=hit;
    const yaw=pose.yaw*Math.PI/180;
    assert.ok(Math.sin(yaw)*u+Math.cos(yaw)*v<-.96);
    near(pose.eye,1.22);
    near(pose.z,world.floorBelow(pose.x,pose.y,pose.z+.18).z);
    assert.deepEqual(pose.stand,from.slice(0,2));
    near(world.floorBelow(...pose.stand,pose.z+.6).z,from[2]);
    assert.ok(Math.abs(from[2]-pose.z)<.35 && !world.blocked(...pose.stand,from[2]));
  }
});

test("neighbouring seats share an arm within a block and the stage rig clears the cross aisle",()=>{
  let blocks=0;
  for(const f of [front,rear]){
    const chairs=f.items.filter(i=>i.style==="auditorium");
    for(let i=0;i<chairs.length;){
      const size=chairs[i].rowSize;
      assert.ok(size>0 && size<=7);
      const block=chairs.slice(i,i+size);
      assert.equal(block.length,size);
      for(const [k,chair] of block.entries()){
        assert.equal(chair.rowSize,size);
        assert.equal(chair.rowIndex,k);
        near(chair.z0,block[0].z0);
        if(k){
          const prev=toXY(block[k-1].coords[1]),curr=toXY(chair.coords[0]);
          near(Math.hypot(prev[0]-curr[0],prev[1]-curr[1]),0);
        }
      }
      i+=size;
      blocks++;
    }
  }
  assert.equal(blocks,(12+11)*4);
  const rig=front.items.filter(it=>it.style==="stageBatten" && it.houseRig!=null);
  assert.equal(rig.length,1);
  const [bar]=rig;
  near(bar.houseRig,-19.10);
  near(bar.z0,10.24);near(bar.z1,11.60);
  for(const [i,t] of [112.76,128.32].entries()){
    const [x,y]=toXY(bar.coords[i]),[a,b]=xy(-19.10,t);
    near(Math.hypot(x-a,y-b),0,.025);
  }
});

test("the seven lamp rows have 40 six-cell fixtures and all room faces have valid material IDs",()=>{
  const mesh=buildMesh(site.features.filter(f=>f.id.startsWith("k70-")),{groundAt:site.groundAt,clip,pal:PALETTES.light});
  const {count,col,nrm,pos}=mesh;
  const byte=col instanceof Uint8Array?1:255;
  const normal=nrm instanceof Int8Array?127:1;
  const colors=new Set();
  // PDF p.9. Convert the coloured squares using the row of piers
  // and the transverse wall separation, independently of the mesh.
  const lightRows=[-1.27,-4.72,-8.12,-11.57,-14.97,-18.42,-21.82];
  const fixtures=lightRows.flatMap((s,i)=>{
    const n=i===6?4:6;
    return Array.from({length:n},(_,j)=>{
      const t=120.55+(j-(n-1)/2)*3.38;
      return {p:worldOf(xy(s,t)),s,t,triangles:0};
    });
  });
  const scale=Math.hypot(...worldOf([1,0]));
  let cells=0,panFaces=0;
  for(let i=0;i<count;i+=3) {
    const material=Math.round(col[4*i+3]*byte);
    if(material===PAN_MATERIAL)panFaces++;
    else if(material<70 || material>77) continue;
    else colors.add(material);
    for(let j=0;j<3;j++) {
      assert.equal(Math.round(col[4*(i+j)+3]*byte),material);
      for(let k=0;k<3;k++)assert.ok(Number.isFinite(pos[3*(i+j)+k]+nrm[3*(i+j)+k]));
    }
    // Ignore the five exit signs below TP 37 m and the vertical wall strips.
    if(material===75 && pos[3*i+2]>37 && nrm[3*i+2]/normal<-.8) {
      const closest=fixtures.filter(({p})=>Math.hypot(pos[3*i]-p[0],pos[3*i+1]-p[1])<.56*scale);
      assert.equal(closest.length,1,"Light belongs to exactly one symbol on the circuit plan");
      closest[0].triangles++;
      assert.ok(pos[3*i+2]>40.1 && pos[3*i+2]<42);
      cells++;
    }
  }
  assert.equal(cells,40*6*2);
  assert.equal(fixtures.length,40);
  for(const {s,t,triangles} of fixtures)assert.equal(triangles,12,`Light at ${s},${t}`);
  // The flat underside of the outside roof used to cover all of the
  // luminaires. Verify that it is gone here, but intact at the stage.
  const hitZ=(s,t,z)=>{
    const o=[...worldOf(xy(s,t)),z];
    const hit=raycastMesh(mesh,{o,d:[0,0,12]},[""]);
    assert.ok(hit && hit.t>0 && hit.t<1,`Roof above ${s},${t}`);
    return z+hit.t*12;
  };
  // The small fitting is below the sill and the curved speaker above.
  // Check the actual surfaces, including the part seen from the stage.
  const cabinets=front.items.filter(q=>q.houseSpeaker!=null);
  assert.equal(cabinets.length,2);
  assert.deepEqual(cabinets.map(it=>it.houseSpeaker).sort(),[-1,1]);
  for(const it of cabinets){
    const sign=it.houseSpeaker;
    const tilt=sign>0?.414:.355;
    const edge=120.55+sign*(9.70-3.77*tilt-.073);
    const zOn=(d,z)=>hitZ(-21.22+tilt*d/Math.hypot(1,tilt),edge-sign*d/Math.hypot(1,tilt),z);
    near(zOn(.262,32),29.8+5.46-.253,.016);
    near(zOn(.485,32),29.8+5.46-.086,.016);
    const body=zOn(.485,35.465);
    assert.ok(body>36.85 && body<37.25,`cabinet top ${body}`);
  }
  for(const {s,t} of fixtures){
    const h=hitZ(s,t,36.5);
    assert.ok(h>40.12 && h<42,`Occlusion near a fixture at ${s},${t} (z=${h})`);
    assert.ok(hitZ(s,t,42)>h+.25,`Outside roof missing above ${s},${t}`);
  }
  // The stage batten must itself exist below the lining. Checking
  // the plan item alone misses clipping against the flat shell roof.
  const rig=front.items.find(it=>it.houseRig!=null);
  const [a,b]=rig.coords.map(toXY);
  const p=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
  const bar=raycastMesh(mesh,{o:[...worldOf(p),39],d:[0,0,4]},[""]);
  assert.ok(bar);
  near(39+bar.t*4,29.80+rig.z1-.11,.023);
  near(hitZ(-25.5,119.6,39.42),39.95,.03);
  // The hood used to be a vertical fascia extending across the whole
  // room. Probe the wooden planes between the last bank and the shell.
  // The soffit above the centre must drop inwards without hitting the
  // flat bottom of the outside roof at 39.95 m.
  assert.equal(front.items.filter(it=>it.stageCheek).length,2);
  near(front.items.find(it=>it.style==="acousticShell").z1,7.76);
  for(const d of [-4.75,0,4.75]){
    const above=s=>hitZ(s,120.46+d,33.25)-29.8;
    const start=above(-22.355),knee=above(-23.161),corner=above(-24.216);
    assert.ok(start>11.55 && start<12.19);
    assert.ok(knee>9.91 && knee<10.067);
    assert.ok(corner>9.199 && corner<9.366);
    const inner=above(-24.33),mid=above(-26.565),back=above(-28.79);
    near(inner,9.187,.014);
    near(mid,8.716,.014);
    near(back,8.247,.014);
    near(above(-29.86),8.058,.033);
  }
  for(const sign of [-1,1]){
    const wall=hitZ(-25.6,120.46+sign*5.967,33)-29.8;
    // The stone return is shaded outside the lower edge of the lining.
    assert.ok(wall>8.82 && wall<9.53,`Splayed soffit at side ${sign}, z=${wall}`);
  }
  assert.equal(panFaces,611*(10*2+8*2+2));
  assert.equal(colors.size,8);
});

test("earth caps along the K70 north wall stop outside the adjacent hall and basement floors",()=>{
  const digs=site.dem.digs,k70=digs.filter(d=>/^dig:k70-int-(?:b1|hall(?:-rear)?)$/.test(d.f.id));
  assert.equal(k70.length,3);
  const cuts=cutFloorRegions(site.features,site.groundAt);
  const area=g=>g.reduce((a,poly)=>a+poly.reduce((b,r,j)=>{
    const cross=r.reduce((v,[x,y],i)=>v+x*r[(i+1)%r.length][1]-y*r[(i+1)%r.length][0],0);
    return b+(j?-1:1)*Math.abs(cross)*.5;
  },0),0);
  let trimmed=0,net=0;
  for(const d of k70){
    const rest=k70.filter(o=>o!==d).map(q=>[q.ring,...q.holes]);
    for(const p of digBandPieces(d,digs,site.groundAt,cuts)){
      if(p.capped || p.lintel!=null)continue;
      const cap=[p.a,p.b,p.ob,p.oa];
      const target=clip.difference([cap],...rest);
      if(!p.exposed){
        near(area([[cap]]),area(target),1e-7);
        continue;
      }
      trimmed++;
      const top=p.exposed.map(q=>q.rings);
      near(area(top),area(target),1e-7);
      net+=area([[cap]])-area(top);
      for(const {rings,at} of p.exposed){
        for(const q of rest)near(area(clip.intersection(rings,q)),0,1e-7);
        for(const pt of rings.flat()){
          assert.ok(at(pt)>=Math.min(p.ta,p.tb)-1e-6 && at(pt)<=Math.max(p.ta,p.tb)+1e-6);
        }
      }
    }
  }
  assert.ok(trimmed>=3 && net>1.5,"north carpet and retaining face");
});
