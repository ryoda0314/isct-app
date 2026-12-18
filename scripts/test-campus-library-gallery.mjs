import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {normalizeFeature,detailView} from "../campus-sns/campus3dFeatures.js";
import {stacks as S,northAisle as A} from "../campus-sns/campus3dLibraryGrid.js";
import {collectSeats,sitPose} from "../campus-sns/campus3dSeats.js";
import {walkWorld} from "../campus-sns/campus3dWalk.js";
import {describe} from "./ookayama/library-seat-sources.mjs";

const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url),"utf8"));
const source=raw.features.filter(f=>/^(lib-|libx-)/.test(f.id)).map(normalizeFeature);
const render=src=>detailView(src,{detail:true,level:"all"});
const get=src=>src.find(f=>f.id==="lib-int-b1");
const all=render(source),floor=get(all);
const items=floor.items.filter(q=>q.readingBay);
const chairs=items.filter(q=>q.kind==="chair"),tables=items.filter(q=>q.kind==="table");
const group=(seq,k)=>seq.filter(q=>q.readingBay===k);
const groundAt=()=>33.9;

test("B1 counterparts on the two traversals share one position, with a range for each set",()=>{
  assert.equal(tables.length,36);
  assert.equal(chairs.length,134);
  assert.equal(chairs.filter(q=>q.estimated).length,44);
  const counts={south:[4,4,4,4,4,4,4,4,4,4,2,2],edge:[4,4,4,4,4,4,4,4,3,3],wall:[3,3,3,3],pair:Array(10).fill(4)};
  for(const [k,expected] of Object.entries(counts)){
    const rows=group(tables,k).map(()=>0);
    for(const q of group(chairs,k)){
      rows[q.index]++;
      const rec=describe(floor,q,...S.center(q));
      assert.ok(rec.source.includes("IMG_1077")&&!rec.source.includes("undefined"));
      assert.equal(rec.area,k);
      assert.equal(rec.estimated,q.estimated);
    }
    assert.deepEqual(rows,expected);
  }
});

test("the first edge is at the back, with the seated view into its own desk",()=>{
  for(const q of chairs){
    const t=tables.find(t=>q.readingBay===t.readingBay&&q.index===t.index);
    const [a,b]=S.center(t),[x,y]=S.center(q);
    const [u,v]=q.coords.map(S.plan);
    const dx=x-(u[0]+v[0])/2,dy=y-(u[1]+v[1])/2;
    assert.ok((a-x)*dx+(b-y)*dy>.081,q.readingBay+" "+q.index+" "+q.slot);
    const set=collectSeats([{...floor,items:[q]}],groundAt);
    assert.equal(set.length,1);
    const seat=set[0],pose=sitPose(seat,seat.c,[...seat.c,29.4]);
    const angle=pose.yaw*Math.PI/180+S.angle;
    assert.ok(dx*Math.sin(angle)+dy*Math.cos(angle)>.23);
  }
});

function bounds(it){
  const ring=it.coords.map(S.plan);
  return [0,1].map(k=>{
    const v=ring.map(p=>p[k]);
    return [Math.min(...v),Math.max(...v)];
  });
}
const cleared=(a,b,tol)=>a.some(([x,y],i)=>x-b[i][1]>tol||b[i][0]-y>tol);

test("chair bodies, table legs and both ends of the gate are clear",()=>{
  const seats=chairs.map(bounds);
  for(const [j,b] of seats.entries()){
    for(const other of seats.slice(j+1))assert.ok(cleared(b,other,.01));
    // Allow a tucked seat under the horizontal top, test the supports.
    for(const t of tables)if(t.readingBay!=="wall"){
      for(const p of t.coords.map(S.plan))assert.ok(cleared(b,p.map(u=>[u,u]),.044));
    }
  }
  const world=walkWorld({features:all,data:{buildings:[],water:[]},groundAt});
  const path=[[15.05,16.7],[15.05,-9.373],[17.76,-9.34],[19.03,-9.34]];
  const filmed=[[19.28,-9.442],[18.249,-9.531],[17.378,-9.609],[16.527,-9.741],
    [15.991,-9.826],[15.642,-9.908],[15.263,-9.992],[14.658,-10.079]];
  for(const track of [path,path.slice().reverse(),filmed,filmed.slice().reverse()]){
    let start=S.xy(...track[0]);
    for(const point of track.slice(1)){
      const end=S.xy(...point),n=Math.ceil(Math.hypot(end[0]-start[0],end[1]-start[1])/.13);
      for(let k=n;k>0;k--){
        const x=start[0]+(end[0]-start[0])/k,y=start[1]+(end[1]-start[1])/k;
        const p=world.move(...start,29.4,x-start[0],y-start[1]);
        assert.ok(!p.hit&&p.floor&&Math.abs(p.floor.z-29.4)<.02&&Math.hypot(x-p.x,y-p.y)<.019,"blocked at "+S.local(start));
        start=[p.x,p.y];
      }
    }
  }
});

test("manual seat edits disable only their bay, regenerated floors stay stable",()=>{
  const repeat=get(render(all));
  assert.deepEqual(repeat.items,floor.items);
  const draft=structuredClone(source);
  const q=get(draft).items.find(t=>t.kind==="chair"&&S.center(t)[0]>15.6&&S.center(t)[0]<16.2&&S.center(t)[1]<10);
  q.coords=q.coords.map(([x,y])=>[x+.000001,y]);
  const edited=get(render(draft));
  assert.ok(edited.items.some(t=>t.coords===q.coords));
  assert.equal(group(edited.items,"pair").length,0);
  assert.equal(group(edited.items,"wall").length,16);
});

test("the wall desk replaces the tall obstruction, and the carts remain clear of its single seat",()=>{
  const placements=style=>floor.items.filter(t=>t.style===style);
  assert.equal(placements("aisleTable").length,1);
  assert.equal(placements("aisleSteps").length,1);
  const carts=placements("aisleCart");
  assert.equal(carts.length,3);
  const service=floor.items.filter(t=>t.aisleSeat==="service");
  assert.equal(service.length,1);
  const [t,b]=A.center(service[0]);
  assert.ok(Math.abs(t-17.09)<.02&&Math.abs(b-36.2)<.02);
  const [desk]=placements("aisleTable");
  const [x,y]=A.center(desk);
  assert.ok(Math.abs(desk.z1-.72)<.01);
  assert.ok(!floor.items.some(q=>{
    if(q.kind!=="stack")return false;
    const [u,v]=A.center(q);
    return Math.abs(u-x)<.35&&Math.abs(v-y)<1;
  }));
  for(const q of carts)assert.ok(A.center(q)[1]>b+.8);
  assert.ok(placements("stackClock").some(q=>Math.abs(A.center(q)[1]-38.51)<.1));
  const route=walkWorld({features:all,data:{buildings:[],water:[]},groundAt});
  const track=[[17.766,33.016],[17.766,38.76],[17.766,33.016]];
  for(let i=1;i<track.length;i++){
    let [u,v]=A.xy(...track[i-1]);
    const [a,c]=A.xy(...track[i]);
    for(let n=64;n>0;n--){
      const p=route.move(u,v,29.4,(a-u)/n,(c-v)/n);
      assert.ok(!p.hit&&p.floor&&Math.abs(p.floor.z-29.4)<.02,"blocked at "+A.local([u,v]));
      u=p.x;v=p.y;
    }
  }
});

test("the file shelves and entrance terminals have separate rows with distinct references",()=>{
  const files=floor.items.filter(q=>q.aisleSeat==="files");
  assert.equal(files.length,16);
  assert.equal(floor.items.filter(q=>q.fileTable).length,4);
  assert.equal(floor.items.filter(q=>q.aisleSeat==="entryPC").length,2);
  for(const q of files){
    const [a,b]=q.coords.map(A.plan),c=A.center(q);
    assert.ok(q.slot<2?(a[1]+b[1])/2<c[1]:(a[1]+b[1])/2>c[1]);
  }
  const allChairs=floor.items.filter(q=>q.kind==="chair");
  const entries=allChairs.map(q=>describe(floor,q,...S.center(q)));
  assert.equal(entries.filter(t=>t.status==="old").length,4);
  for(const q of floor.items.filter(q=>q.aisleSeat)){
    const e=describe(floor,q,...S.center(q));
    assert.equal(e.area,q.aisleSeat);
    assert.equal(e.status,"pick");
  }
});
