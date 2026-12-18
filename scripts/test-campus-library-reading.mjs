import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {normalizeFeature,detailView,toXY} from "../campus-sns/campus3dFeatures.js";
import {learning as L,northAisle as A} from "../campus-sns/campus3dLibraryGrid.js";
import {mathClockMesh} from "../campus-sns/campus3dMathClock.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";
import { collectSeats,seatPick,sitPose } from "../campus-sns/campus3dSeats.js";
import { buildMesh } from "../campus-sns/campus3dMesh.js";
import { roomDoorBlocked,stepDoors } from "../campus-sns/campus3dDoors.js";
import { oblique as O,diagonal as D } from "../campus-sns/campus3dLibraryPlan.js";
import { pointInRing } from "../campus-sns/campus3dFeatures.js";

const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url),"utf8")).features;
const source=raw.filter(f=>/^(lib-|libx-)/.test(f.id)).map(normalizeFeature);
const render=fs=>detailView(fs,{detail:true,level:"all"});
const all=render(source);
const F=k=>all.find(f=>f.id==="lib-int-"+k);
const count=(k,style)=>F(k).items.filter(it=>it.style===style).length;
const groundAt=()=>33.9;
const world=walkWorld({features:all,data:{buildings:[],water:[]},groundAt});
const mesh=buildMesh([F("2f"),F("3f")],{groundAt});
const doors=mesh.doors.filter(it=>it.hardware==="studyRoom");
const opens=doors.map(()=>0);
world.setDyn((x,y,z)=>roomDoorBlocked(doors,opens,x,y,z));

test("the photographed pentagons, the inside of the L and the caster rings agree",()=>{
  const tables=F("2f").items.filter(it=>it.style==="studyPentagon");
  assert.equal(tables.length,17);
  assert.equal(count("2f","libraryCaster"),38);
  assert.equal(count("2f","readingShell"),58);
  assert.equal(count("2f","readingPad"),2);
  for(const t of tables){
    const ring=t.coords.map(toXY);
    const edges=ring.map(([x,y],i)=>Math.hypot(x-ring[(i+1)%5][0],y-ring[(i+1)%5][1])).sort();
    assert.ok(Math.abs(edges[0]-.55)<.006);
    assert.ok(edges.slice(1).every(x=>Math.abs(x-.751)<.004));
    const seats=F("2f").items.filter(q=>q.kind==="chair"&&q.desk===t.desk);
    assert.ok(seats.length===2||seats.length===3);
    for(const it of seats) {
      const [u,v]=L.center(it);
      for(const other of seats)if(it!==other) {
        const [x,y]=L.center(other);
        assert.ok(Math.hypot(x-u,y-v)>.416);
      }
    }
  }
});

test("study rooms have equipment and clear hinges, the eight terminals are in a separate bank",()=>{
  const groups=[0,0,0,0],rows=[0,0];
  for(const it of F("3f").items)if(it.kind==="chair"){
    if(it.room)groups[it.room-1]++;
    if(it.terminalSide)rows[(it.terminalSide+1)/2]++;
  }
  assert.deepEqual(groups,[6,10,6,6]);
  assert.deepEqual(rows,[8,8]);
  assert.equal(count("3f","educationPC"),8);
  assert.equal(count("3f","studioDesk"),5);
  assert.equal(count("3f","roomDisplay"),4);
  assert.equal(count("3f","rollingBoard"),4);
  assert.equal(doors.length,4);
  assert.ok(doors.every(d=>d.glazed&&d.width>.93));
  assert.equal(mesh.clocks.filter(c=>c.analog).length,2);
  const at=ms=>mathClockMesh(mesh.clocks,ms).solid;
  const time=Date.UTC(2026,9,21,2);
  assert.equal(at(time).count,24);
  assert.notDeepEqual(at(time).pos,at(time+60000).pos);
});

test("floor plans don't duplicate fittings on a second pass or override hand-moved groups",()=>{
  for(const k of ["2f","3f"]){
    const id="lib-int-"+k;
    const f=source.find(e=>e.id===id),draft=structuredClone(f);
    const it=draft.items.find(q=>q.kind==="chair"&&(k==="2f"?q.style==="bucket":!q.style));
    it.coords=it.coords.map(([x,y])=>[x+.00001,y]);
    const placed=render(source.map(e=>e===f?draft:e)).find(e=>e.id===id);
    assert.ok(placed.items.some(q=>q.coords===it.coords));
    assert.ok(!placed.items.some(q=>q.style===(k==="2f"?"studyPentagon":"educationPC")));
    const twice=render(all).find(e=>e.id===id);
    assert.deepEqual(twice.items,F(k).items);
    assert.deepEqual(twice.walls,F(k).walls);
  }
});

// The whole seat sweeps past the panels below the desk. The top overlaps
// a tucked-in chair intentionally. Test just the supports and loose items.
function clearFootprint(a,b) {
  for(const ring of [a,b])for(let i=0;i<ring.length;i++){
    const [x,y]=ring[i],[u,v]=ring[(i+1)%ring.length];
    const project=pts=>pts.map(([s,t])=>s*(v-y)-t*(u-x));
    const A=project(a),B=project(b),gap=.01*Math.hypot(u-x,v-y);
    if(Math.max(...A)+gap<Math.min(...B)||Math.max(...B)+gap<Math.min(...A))return true;
  }
  return false;
}
function windowObstacles(f){
  const blocks=[];
  for(const item of f.items) {
    if(["windowCase","windowCabinet"].includes(item.style))blocks.push(item.coords.map(L.plan));
    if(!item.ledge)continue;
    const {west,l,r,end}=item.ledge;
    const post=u=>{
      const map=([x,y])=>west?O(x,-y):[x,y];
      blocks.push([[u-.013,.187],[u+.013,.187],[u+.013,.832],[u-.013,.832]].map(map));
    };
    post(l+.01375);
    if(end)post(r-.01375);
  }
  for(const w of f.walls.filter(q=>q.wingStay && q.wingStay.dir<2)){
    const {dir,rows,d}=w.wingStay;
    const [[z,l,r],[h,p,q]]=rows,t=(.448-z)/(h-z);
    const lo=l+t*(p-l),hi=r+t*(q-r);
    const point=(x,y)=>dir?O(x,-y):[x,y];
    blocks.push([point(lo,d-w.t/2),point(hi,d-w.t/2),point(hi,d+w.t/2),point(lo,d+w.t/2)]);
  }
  return blocks;
}

test("window rows preserve end seats, the tapered tip, gaps at cabinets and desk-leg clearances",()=>{
  for(const k of ["2f","3f"]){
    const f=F(k),blocks=windowObstacles(f);
    const seats=f.items.filter(q=>q.windowSide!=null);
    assert.equal(seats.filter(q=>q.uncertain).length,8);
    const east=seats.filter(q=>!q.windowSide),west=seats.filter(q=>q.windowSide);
    assert.equal(east.length,30);
    assert.equal(west.length,28);
    assert.equal(count(k,"windowCabinet"),1);
    assert.equal(count(k,"windowCase"),k==="2f"?2:3);
    assert.equal(east.filter(q=>q.station>33).length,k==="2f"?7:5);
    assert.equal(west.filter(q=>q.station>32.65).length,k==="2f"?4:5);
    assert.ok(west.every(q=>q.station<31.96 || q.station>32.65));
    assert.equal(east.filter(q=>q.station<8.5).length,k==="2f"?3:1);
    for(const it of seats){
      const pts=it.coords.map(L.plan);
      const [[a,b],[c,d]]=it.windowSide?pts.map(p=>D(p)):pts;
      const x=(a+c)/2,y=Math.abs(b+d)/2;
      assert.ok(Math.abs(x-it.station)<.002);
      assert.ok(blocks.every(q=>clearFootprint(pts,q)),k+" window at "+it.station);
      assert.ok(Math.abs(y+it.pullOut-1.35)<.11);
      blocks.push(pts);
    }
  }
});

test("moving an individual window chair or counter preserves the edited group",()=>{
  for(const k of ["2f","3f"]){
    for(const style of ["readingShell","readingLamp"]){
      const f=source.find(e=>e.id==="lib-int-"+k),draft=structuredClone(f);
      const it=draft.items.find(q=>q.style===style);
      it.coords=it.coords.map(([x,y])=>[x+.00001,y]);
      const updated=render(source.map(e=>e===f?draft:e)).find(e=>e.id===f.id);
      assert.ok(updated.items.some(q=>q.coords===it.coords));
      assert.ok(!updated.items.some(q=>style==="readingShell"?q.station!=null:q.ledge));
    }
  }
});

// Metres from the tip. O is the diagonal row along the other long window.
// These are open aisles in the 1077 traversal at 708–750 and 770–810 s.
const upperRoutes=[
 ["2f",[[36.104,5.1],[36.547,3.882],[36.637,3.483],[36.565,2.945],[36.269,2.414],[35.95,2.06],[32.58,1.84],[28.72,1.901],[24.4,2.13],[22.42,2.095],[20.56,1.936],[17.46,1.785],[15.08,1.806],[12.98,2.107],[12.74,2.75],[12.804,3.213],[12.558,3.664],O(14.4,-1.9),O(16.7,-1.881),O(21,-1.867),O(28,-1.805),O(33.828,-1.741),O(34.47,-2.522),O(34.54,-10.27)]],
 ["3f",[O(35.306,-3.415),O(34.323,-1.68),O(26.12,-1.69),O(21.37,-1.748),O(18.2,-1.775),O(14.31,-1.871),O(13.261,-1.889),[12.49,2.655],[12.862,1.972],[14.351,1.665],[20.802,1.788],[28.522,1.81],[33.66,1.902],
   // The camera clears the equipment doors before turning towards the guard.
   [35.318,1.99],[35.779,2.241],[36.033,2.453],[36.194,2.683],[36.511,3.933]]]
];
function roomRoute(d,start=.78,end=.75) {
 const x=(d.a[0]+d.b[0])/2,y=(d.a[1]+d.b[1])/2;
 return [-start,end].map(l=>L.local([x+d.n[0]*l,y+d.n[1]*l]));
}

function walk(k,stops) {
  const z=groundAt()+F(k).z,points=stops.map(q=>L.xy(...q));
  for(const route of [points,points.slice().reverse()]) {
    opens.fill(0);
    let [x,y]=route[0];
    assert.equal(world.blocked(x,y,z),false);
    for(const [tx,ty] of route.slice(1)) {
      const n=Math.ceil(Math.hypot(tx-x,ty-y)/.035);
      const dx=(tx-x)/n,dy=(ty-y)/n;
      for(let j=0;j<n;j++) {
        stepDoors(doors,opens,{x,y,z},1/35);
        const next=world.move(x,y,z,dx,dy);
        if(!next.floor||Math.abs(next.floor.z-z)>.035||Math.hypot(next.x-x-dx,next.y-y-dy)>.001) {
          assert.fail(k+" obstruction at "+L.local([x,y]).map(q=>q.toFixed(3)));
        }
        x=next.x;
        y=next.y;
      }
    }
  }
}

test("two window loops and all four occupied doorways work on foot in both directions",()=>{
  for(const [k,stops]of upperRoutes)walk(k,stops);
  assert.equal(doors.length,4);
  for(const d of doors){
    const [a,b]=roomRoute(d,0,0);
    const [x,y]=L.xy(...a),z=groundAt()+F("3f").z;
    assert.deepEqual(a,b);
    assert.ok(roomDoorBlocked([d],[0],x,y,z));
    assert.ok(!roomDoorBlocked([d],[1],x,y,z));
    walk("3f",roomRoute(d));
  }
});

test("the photographed shaft lines up across storeys and both approaches to the lift stay open",()=>{
  for(const k of ["2f","3f"]){
    const f=F(k),third=k==="3f",z=groundAt()+f.z,near=style=>f.items.find(i=>i.style===style);
    assert.equal(count(k,"readingPost"),1);
    assert.equal(count(k,"readingCabinet"),1);
    assert.equal(count(k,"landingDoor"),1);
    assert.equal(count(k,"landingCase"),third?1:0);
    assert.equal(count(k,"landingNotice"),third?1:0);
    assert.equal(near("landingBlade").upper,third);
    assert.equal(near("readingCabinet").grille,!third);
    assert.equal(f.readingLanding,k);
    assert.ok(f.liftFace);
    const post=near("readingPost");
    for(const p of post.coords){
      const [x,y]=L.plan(p);
      assert.ok(Math.abs(Math.hypot(x-37.442,y-2.687)-.098)<.001);
    }
    const [x,y]=L.xy(37.442,2.687);
    assert.ok(world.blocked(x,y,z));
    const [t,b]=A.center(near("landingDoor"));
    assert.ok(Math.abs(t-(third?-2.936:-4.194))<.012);
    assert.ok(world.blocked(...A.xy(t,b),z));
    assert.ok(!world.blocked(...A.xy(t,20.504),z));
    assert.ok(f.holes.every(h=>h.ceil===false||h.coords.map(A.plan).every(p=>p[1]<20)));
    // Stand half a metre in front of the sign. Cross to the call strip
    // and return, with the closed washroom and the glass guard in place.
    walk(k,[[.516,20.965],[-1.407,21.337],[-3.927,20.883],[-5.229,20.816],
      [-6.36,20.502],[-7.20,20.756],[-7.933,20.443],[-8.076,20.897],[-9.81,21.115]]
      .map(p=>L.plan(A.coord(p))));
  }
});

test("the small directory on B1 shows the B1 map, clear of the lift, with upright type",()=>{
  const f=F("b1");
  const items=f.items.filter(q=>q.style==="hallDirectory");
  assert.equal(items.length,1);
  const {floors}=buildMesh([{...f,rooms:[],walls:[],stairs:[],items}],{groundAt});
  for(const finish of ["libraryGuide","libraryCatalogue"]){
    const batch=floors.batches.find(q=>q.finish===finish);
    assert.equal(batch.count,6);
    const i=batch.first,j=i+2;
    const h=floors.pos[3*j+2]-floors.pos[3*i+2];
    assert.ok(h>.529 && h<.55);
    assert.ok(floors.uv[2*j+1]<floors.uv[2*i+1]);
    if(finish==="libraryGuide")assert.ok(floors.uv[2*i+1]<.53);
  }
});

function freeSeatAim(seats,it,seat,z) {
  const [x,y]=seat.c;
  const [a,b]=seat.r;
  const back=Math.atan2(a[1]+b[1]-2*y,a[0]+b[0]-2*x);
  for(const r of [.62,.83,1.07,1.27,1.53,1.87]){
    for(let i=0;i<24;i++){
      const angle=back+i*Math.PI/12;
      const x0=x+Math.cos(angle)*r,y0=y+Math.sin(angle)*r;
      const floor=world.floorBelow(x0,y0,z+.62);
      if(!floor||Math.abs(floor.z-z)>.015||world.blocked(x0,y0,z))continue;
      const from=[x0,y0,z+1.62],dir=[x-x0,y-y0,seat.seat-z-1.59],len=Math.hypot(...dir);
      const hit=seatPick(seats,from,dir.map(v=>v/len),z);
      if(hit?.seat===seat)return sitPose(seat,hit.p,from);
    }
  }
  assert.fail("Cannot approach "+it.style+" at "+seat.c);
}

test("every chair is pickable from an unblocked standing position and faces its work surface",()=>{
  opens.fill(1);
  for(const k of ["2f","3f"]){
    const f=F(k),seats=collectSeats([f],groundAt),z=groundAt()+f.z;
    const chairs=f.items.filter(i=>i.kind==="chair"||i.kind==="lounge");
    assert.equal(seats.length,k==="2f"?98:102);
    assert.equal(chairs.length,seats.length);
    const tables=f.items.filter(it=>it.kind==="table");
    for(const [j,it]of chairs.entries()){
      const pose=freeSeatAim(seats,it,seats[j],z);
      if(it.kind==="lounge")continue;
      const a=pose.yaw*Math.PI/180;
      const target=tables.some(t=>t.desk===it.desk&&t.room===it.room&&
        [.41,.5,.619,.737].some(h=>pointInRing(pose.x+h*Math.sin(a),pose.y+h*Math.cos(a),t.coords.map(toXY))));
      assert.ok(target,k+" "+it.style+" facing away at "+seats[j].c);
    }
  }
  opens.fill(0);
});
