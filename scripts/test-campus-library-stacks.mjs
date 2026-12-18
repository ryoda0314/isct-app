import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { normalizeFeature, detailView, toXY, pointInRing } from "../campus-sns/campus3dFeatures.js";
import { stacks as S, northAisle as A } from "../campus-sns/campus3dLibraryGrid.js";
import { readingFurniture } from "../campus-sns/campus3dLibraryInterior.js";
import { endCards, endCardPair, cardDepth } from "../campus-sns/campus3dLibraryRackLabels.js";
import { cards as catalogue } from "../campus-sns/campus3dLibraryCatalogue.js";
import { SCREEN } from "../campus-sns/campus3dLibraryFinish.js";
import { avFront,avRear } from "../campus-sns/campus3dLibraryMediaPlan.js";
import { lectureWidth } from "../campus-sns/campus3dLibraryLecture.js";
import { pane, sinks, washView, westBasin, westScreens, westView, northGlass, deskView } from "../campus-sns/campus3dLibraryWashPlan.js";
import { ceilingProfile } from "../campus-sns/campus3dCeiling.js";
import { walkWorld } from "../campus-sns/campus3dWalk.js";
import { collectSeats, seatPick, sitPose } from "../campus-sns/campus3dSeats.js";
import { collectInteract, laneDoors, gateBlocked, pickInteract } from "../campus-sns/campus3dInteract.js";
import { collectLifts,liftState,liftButtons,liftPick,liftMeshes,liftFloors,liftBlocked,pressButton,stepLift } from "../campus-sns/campus3dLift.js";
import { doorLeaves, stepDoors } from "../campus-sns/campus3dDoors.js";

const raw=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url),"utf8"));
const source=raw.features.filter(f=>/^(lib-|libx-)/.test(f.id)).map(normalizeFeature);
const render=features=>detailView(features,{detail:true,level:"all"});
const all=render(source);
const F=k=>all.find(f=>f.id==="lib-int-"+k);
const groundAt=()=>33.9;
const world=walkWorld({features:all,data:{buildings:[],water:[]},groundAt});
const b1=F("b1");
const count=style=>b1.items.filter(it=>it.style===style).length;

test("basement detail is stable across repeated passes and respects a moved desk",()=>{
  const repeat=render(all);
  for(const floor of [b1,F("b2")]){
    const copy=repeat.find(f=>f.id===floor.id);
    for(const k of ["items","walls","ceiling","rooms"])assert.deepEqual(copy[k],floor[k]);
  }
  const draft=structuredClone(source);
  const t=draft.find(f=>f.id===b1.id).items.find(it=>it.kind==="table"&&
    S.center(it)[0]>20&&S.center(it)[1]>18&&S.center(it)[1]<24);
  t.coords=t.coords.map(([x,y])=>[x+.00001,y]);
  const edited=render(draft).find(f=>f.id===b1.id);
  assert.ok(edited.items.some(it=>it.coords===t.coords));
  assert.ok(!edited.items.some(it=>it.style==="mediaDesk"));
});

test("basement seats have distinct positions and the counter chairs face the well",()=>{
  for(const f of [b1,F("b2")]){
    const seats=f.items.filter(it=>it.kind==="chair").map(it=>S.center(it));
    seats.forEach(([x,y],j)=>{
      for(let k=0;k<j;k++)assert.ok(Math.hypot(x-seats[k][0],y-seats[k][1])>.34);
    });
  }
  const window=b1.items.filter(it=>{
    if(it.kind!=="chair")return false;
    const [x,y]=S.center(it);
    return x>17.9&&x<18.3&&y> -15.01&&y<16.34;
  });
  assert.equal(window.length,38);
  for(const it of window){
    const [a,,,d]=it.coords.map(S.plan);
    assert.ok(d[0]>a[0]+.35);
  }
});

test("the tapered table, L desks, singles and media desks can be used from the aisle",()=>{
  const chairs=b1.items.filter(it=>it.kind==="chair"||it.kind==="lounge");
  const tables=b1.items.filter(it=>it.kind==="table"&&it.desk);
  const seats=collectSeats([b1],groundAt);
  const z=groundAt()+b1.z;
  assert.equal(chairs.length,seats.length);
  assert.equal(count("whiteTaper"),1);
  assert.equal(count("readingElbow"),13);
  assert.equal(count("readingSquare"),7);
  assert.equal(count("readingPair"),1);
  assert.equal(count("mediaDVD"),1);
  assert.equal(count("campusModels"),1);
  for(const [style,n] of [["whiteTaper",10],["mediaEnd",2],["mediaDesk",5],["readingElbow",4],["readingSquare",1],["readingPair",4]]) {
    for(const t of tables.filter(it=>it.style===style))
      assert.equal(chairs.filter(it=>it.desk===t.desk).length,t.desk==="elbow-11"?5:n);
  }
  let tested=0;
  function reachable(seat,poly) {
    const [x,y]=seat.c;
    for(const distance of [.62,.83,1.07,1.27,1.53,1.87])for(let j=0;j<32;j++){
      const a=j*Math.PI/16,u=x+Math.cos(a)*distance,v=y+Math.sin(a)*distance;
      if(world.blocked(u,v,z)||!(Math.abs(world.floorBelow(u,v,z+.62)?.z-z)<.015))continue;
      const from=[u,v,z+1.62],dir=[x-u,y-v,seat.seat-z-1.59],len=Math.hypot(...dir);
      const hit=seatPick(seats,from,dir.map(t=>t/len),z);
      if(hit?.seat!==seat)continue;
      const pose=sitPose(seat,hit.p,from),angle=pose.yaw*Math.PI/180;
      if([.41,.5,.619,.737].some(t=>pointInRing(pose.x+t*Math.sin(angle),
          pose.y+t*Math.cos(angle),poly)))return true;
    }
    return false;
  }
  chairs.forEach((it,j)=>{
    if(!it.desk)return;
    const table=tables.find(t=>t.desk===it.desk&&t.room===it.room);
    assert.ok(table&&reachable(seats[j],table.coords.map(toXY)),it.desk+" seat "+j);
    tested++;
  });
  assert.ok(tested>=81);
});

test("DVD worktop clears both pier caps and the two monitors face the correct chairs",()=>{
  const desk=b1.items.find(it=>it.style==="mediaDesk");
  const [x,y]=S.center(desk);
  const ring=desk.coords.map(S.plan);
  const wall=b1.items.filter(it=>it.style==="castPier"&&S.center(it)[0]>22);
  const ys=wall.flatMap(it=>it.coords.map(a=>S.plan(a)[1]));
  const lo=Math.max(...ys.filter(v=>v<y)),hi=Math.min(...ys.filter(v=>v>y));
  const yy=ring.map(p=>p[1]);
  assert.ok(Math.min(...yy)>lo+.05&&Math.max(...yy)<hi-.05);
  const seats=b1.items.filter(it=>it.kind==="chair"&&it.desk==="media");
  for(const [offset,sign] of [[avFront,-1],[avRear,1]]){
    const matches=seats.filter(it=>{
      const [a,b]=S.center(it);
      return (a-x)*sign>.39&&Math.abs(b-y-offset)<.02;
    });
    assert.equal(matches.length,1);
  }
  assert.equal(seats.filter(it=>it.sighting>362&&it.sighting<365).length,3);
  const backs=b1.items.filter(it=>it.desk==="mediaRear"&&it.shell==="wingBack");
  assert.equal(backs.length,2);
  assert.ok(backs.every(it=>it.sighting>362&&it.sighting<365));
});

test("media vents coexist with the two rows of atrium grilles and a moved original is preserved",()=>{
  const ducts=b1.items.filter(it=>it.style==="floorDiffuser");
  const media=ducts.filter(it=>it.mediaVent),hall=ducts.filter(it=>it.atriumVent);
  assert.equal(media.length,2);
  assert.equal(hall.length,12);
  for(const it of hall){
    assert.ok(it.slotted);
    const [x,y]=S.center(it);
    for(const other of ducts)if(it!==other) {
      const [u,v]=S.center(other);
      assert.ok(Math.hypot(x-u,y-v)>.25);
    }
  }
  const floor=structuredClone(source);
  const raw=floor.find(f=>f.id===b1.id);
  const it=raw.items.find(q=>q.style==="floorDiffuser"&&Math.abs(S.center(q)[0]-17.841)<.01&&S.center(q)[1]>23);
  assert.ok(it);
  it.coords=it.coords.map(([x,y])=>[x+.000001,y]);
  const moved=render(floor).find(f=>f.id===b1.id);
  assert.ok(!moved.items.some(q=>q.atriumVent));
  assert.ok(moved.items.some(q=>q.style==="floorDiffuser"&&q.coords[0][0]===it.coords[0][0]));
});

test("the wall side of the long L and its neighbouring table match the two passes",()=>{
  const t=b1.items.find(it=>it.kind==="table"&&it.desk==="elbow-11");
  const r=t.coords.map(S.plan);
  assert.ok(Math.abs(r[1][1]-28.2)<.054);
  const desks=b1.items.filter(it=>it.kind==="table"&&["elbow-11","elbow-12","atriumPair","whiteTaper"].includes(it.desk));
  const seats=b1.items.filter(it=>it.kind==="chair"&&desks.some(t=>t.desk===it.desk));
  const pair=seats.filter(it=>it.desk==="atriumPair");
  assert.equal(pair.filter(it=>it.sighting>359).length,3);
  const moved=b1.items.filter(it=>it.kind==="chair"&&it.desk==="elbow-7"&&it.slot<2);
  const d=Math.abs(S.center(moved[0])[1]-S.center(moved[1])[1]);
  assert.ok(d>.61&&d<.7);
  for(const it of seats){
    for(const q of seats)if(q!==it)
      assert.ok(it.coords.every(p=>!pointInRing(...toXY(p),q.coords.map(toXY))),[it.desk,it.slot,q.desk,q.slot]);
    for(const q of desks)if(q.desk!==it.desk)
      assert.ok(it.coords.every(p=>!pointInRing(...toXY(p),q.coords.map(toXY))),[it.desk,it.slot,q.desk]);
  }
});

test("all twenty-nine north places face their own counter and can be picked from the walking aisle",()=>{
  const zone=b1.items.filter(q=>q.kind==="chair"||q.kind==="lounge");
  const seats=collectSeats([b1],groundAt);
  assert.equal(seats.length,zone.length);
  const entries=b1.items.filter(q=>q.style==="northDesk");
  assert.equal(entries.length,11);
  assert.deepEqual(entries.slice().sort((a,b)=>b.northDesk-a.northDesk).map(it=>it.places),[2,3,3,3,3,3,1,3,3,3,2]);
  const north=zone.filter(q=>q.northDesk!=null);
  assert.equal(north.filter(it=>it.estimated).length,2);
  assert.ok(north.every(q=>q.sighting>278&&q.sighting<315&&q.pullOut>0));
  assert.ok(north.some(q=>q.pullOut>.36));
  assert.ok(north.some(q=>q.pullOut<.05));
  const z=groundAt()+b1.z;
  let seen=0;
  const failures=[];
  for(const q of entries){
    const ts=zone.filter(it=>it.northDesk===q.northDesk);
    assert.equal(ts.length,q.places);
    for(const chair of ts){
      const target=seats[zone.indexOf(chair)];
      const [x,y]=target.c;
      let pick=false;
      const [t]=A.center(chair);
      for(const b of [32.722,32.673,32.796,32.619]){
        for(const dt of [0,.29,-.29,.58,-.58,.817,-.817]){
          const [u,v]=A.xy(t+dt,b);
          if(world.blocked(u,v,z)||!(Math.abs(world.floorBelow(u,v,z+.57)?.z-z)<.01))continue;
          const from=[u,v,z+1.62];
          const ray=[x-u,y-v,target.seat-z-1.59],len=Math.hypot(...ray);
          const hit=seatPick(seats,from,ray.map(k=>k/len),z);
          if(hit?.seat!==target)continue;
          const p=sitPose(target,hit.p,from),angle=p.yaw*Math.PI/180;
          if(pointInRing(p.x+.58*Math.sin(angle),p.y+.58*Math.cos(angle),q.coords.map(toXY))){
            pick=true;break;
          }
        }
        if(pick)break;
      }
      if(!pick)failures.push(t.toFixed(3));
      seen++;
    }
  }
  assert.deepEqual(failures,[]);
  assert.equal(seen,29);
});

test("the path beside the file runs returns all the way around the north stacks in both directions",()=>{
  assert.equal(count("northLadder"),1);
  assert.equal(count("northStep"),19);
  assert.equal(count("northDevice"),1);
  assert.equal(count("northFiles"),7);
  assert.equal(count("northBasin"),2);
  assert.equal(count("northTube"),35);
  assert.equal(b1.items.filter(q=>q.northCards).length,34);
  assert.equal(b1.items.filter(q=>q.northCards==="B063").length,1);
  assert.equal(b1.items.filter(q=>q.northVent).length,34);
  const bay=b1.items.find(q=>q.style==="northDevice");
  const chairs=b1.items.filter(q=>q.kind==="chair");
  assert.ok(!chairs.some(q=>pointInRing(...A.xy(...A.center(q)),bay.coords.map(toXY))));
  const route=[
    [33.276,23.038],[33.336,25.186],[36.14,25.188],[37.27,25.479],[43.658,25.482],
    [44.321,26.331],[44.404,32.203],[43.841,32.688],[34.917,32.69],[28.693,32.698],
    [19.525,32.71],[18.746,32.703],[17.58,32.837],[13.94,32.875],[10.31,32.835],
    [3.069,32.738],[-10.809,32.73],[-11.163,32.406],[-11.166,25.552],[4.257,25.567],
    [6.01,25.323],[8.378,25.102],[22.807,25.009],[32.796,25.093],[33.336,25.186]
  ].map(p=>S.local(A.xy(...p)));
  const z=b1.z+groundAt();
  for(const [nodes,step] of [[route,.076],[route.slice().reverse(),.063]]){
    for(let i=1;i<nodes.length;i++)assert.deepEqual(traverse(nodes[i-1],nodes[i],z,step),[0,z]);
  }
});

test("north case numbers, classification headings and step treads face the right aisle",()=>{
  const cases=b1.items.filter(it=>it.northCards);
  const pairs=cases.map(q=>q.northPair).filter(Boolean);
  assert.equal(pairs.length,24);
  const names=pairs.flat().filter(Boolean);
  assert.equal(new Set(names).size,47);
  assert.deepEqual(names.slice().sort(),Object.keys(endCards).sort());
  for (const it of cases) {
    const far=it.coords.map(A.plan).filter(p=>p[1]>31);
    assert.equal(far.length,2);
    assert.ok(far.every(q=>Math.abs(q[1]-32.061)<.00001));
    if(!it.northPair)continue;
    const [left,right]=it.northPair;
    assert.equal(Number(left.slice(1))%2,0);
    if(right)assert.equal(Number(right.slice(1)),Number(left.slice(1))-1);
  }
  assert.deepEqual(endCardPair(39.928),["B064","B063"]);
  assert.deepEqual(endCardPair(30.46),["B052","B051"]);
  assert.deepEqual(endCardPair(-2.678),["B012","B011"]);
  assert.equal(endCardPair(14.68),null);
  assert.equal(cardDepth("B052"),.208);
  assert.equal(cardDepth("B041"),.068);
  assert.equal(cardDepth(null),0);
  for(const [name,[x,y,w,h]] of Object.entries(endCards)){
    assert.ok(x>=0&&y>=0&&x+w<=2048&&y+h<=2048);
    for(const [id,[a,b,c,d]] of Object.entries(catalogue))if(id!==name)
      assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y,name+" and "+id);
  }
  const z=b1.z+groundAt();
  const steps=b1.items.filter(q=>q.style==="northStep"&&A.center(q)[1]>32);
  assert.equal(steps.length,7);
  for(const step of steps){
    const [t,b]=A.center(step);
    assert.ok(b-32.061>.189);
    const at=d=>world.floorBelow(...A.xy(t,b+d),z+.5).z-z;
    assert.ok(Math.abs(at(0)-.412)<1.e-4);
    assert.ok(world.blocked(...A.xy(t,b+.19),z));
    assert.ok(Math.abs(at(.36))<1.e-4);
  }
});

test("a basin reflection clips the mirror wall while preserving the bearing of the shelves",()=>{
  const k=b1.z+groundAt(),z=k+pane.z+pane.h*.5;
  const space=(t,b,z)=>{
    const [e,n]=A.xy(t,b);
    return [e/31.07377,-n/30.9705,z];
  };
  for(const {mirror} of sinks){
    const cam=space(mirror-.62,pane.b-1.14,z+.206);
    assert.equal(washView(cam,null,k-3.5),null);
    assert.equal(washView(space(mirror,pane.b+.13,z),null,k),null);
    const {matrix:M}=washView(cam,null,k);
    const ndc=(...p)=>{
      const [x,y,h]=space(...p);
      const coord=i=>M[i]*x+M[i+4]*y+M[i+8]*h+M[i+12];
      return [0,1,2].map(i=>coord(i)/coord(3));
    };
    assert.ok(ndc(mirror,pane.b+.013,z)[2]<-1);
    const [x,y,d]=ndc(mirror+.62,pane.b-1.14,z-.206);
    assert.ok(Math.max(Math.abs(x),Math.abs(y))<.001 && Math.abs(d)<1);
    assert.ok(Math.abs(ndc(mirror+.62+pane.w,pane.b-1.14,z-.206)[0]-1)<.001);
  }
});

test("west B2 mirrors exclude the curtain and clip to their own plane",()=>{
  const k=groundAt()+F("b2").z;
  function point(t,b,z) {
    const [x,y]=S.xy(-b,t);
    return [x/31.07377,-y/30.9705,z];
  }
  for(const pane of [westBasin,westScreens]){
    const {t,b,w,h,z}=pane;
    const mid=k+z+h/2,cam=point(t-.557,b-1.124,mid+.215);
    assert.equal(westView(cam,null,k+3.5),null);
    assert.equal(westView(point(t,b-.016,mid),null,k),null);
    assert.equal(westView(point(t,b-6,mid),null,k),null);
    const {matrix:M,rect}=westView(cam,null,k);
    assert.ok(Math.abs(rect[0]-(t-w/2))<.001);
    assert.ok(Math.abs(rect[1]-(z+F("b2").z))<.001);
    const ndc=(...a)=>{
      const p=point(...a),at=j=>M[j]*p[0]+M[j+4]*p[1]+M[j+8]*p[2]+M[j+12];
      return [0,1,2].map(j=>at(j)/at(3));
    };
    const [x,y,d]=ndc(t+.557,b-1.124,mid-.215);
    assert.ok(Math.max(Math.abs(x),Math.abs(y))<.001&&Math.abs(d)<1);
    assert.ok(ndc(t,b+.016,mid)[2]<-1);
    const across=pane===westScreens?1:0;
    assert.ok(Math.abs(ndc(t+.557+w,b-1.124,mid-.215)[across]-1)<.001);
    assert.ok(Math.abs(ndc(t+.557,b-1.124,mid-.215-h)[1-across]+1)<.001);
  }
});

test("west aisle shows one inset basin, 7 desks, and no seat picks behind the strip",()=>{
  const f=F("b2"),pick=collectSeats([f],groundAt);
  const items=s=>f.items.filter(q=>q.style===s);
  function draw(it) {
    const verts=[],finishes=new Map();
    const m={
      vert(p,z,n,col){verts.push([...S.local(p),z,Math.round(255*col[3])]);},
      quad(ps,n,col){for(const [p,z] of ps)this.vert(p,z,n,col);},
    };
    assert.ok(readingFurniture({m,finishes},f,it,it.coords.map(toXY),it.z0,it.z1));
    return {verts,cards:Array.from(finishes.values()).flat()};
  }
  const basin=items("journalReturn");
  assert.equal(basin.length,1);
  assert.equal(basin[0].kind,"table");
  const {verts,cards}=draw(basin[0]);
  assert.equal(cards.length,1);
  const mirror=verts.filter(p=>p[3]===SCREEN);
  assert.equal(mirror.length,4);
  for(const [x,y,z] of mirror){
    assert.ok(Math.abs(x+westBasin.b)<.001);
    assert.ok(Math.abs(Math.abs(y-westBasin.t)-westBasin.w/2)<.001);
    assert.ok(Math.abs(Math.abs(z-westBasin.z-westBasin.h/2)-westBasin.h/2)<.001);
  }
  assert.equal(items("journalCounter").length,7);
  assert.equal(items("journalGlazing").length,2);
  for(const q of items("journalCounter")){
    const top=draw(q).verts.filter(p=>p[2]>.752&&p[2]<.776),[u,v]=S.center(q);
    assert.ok(top.length);
    assert.ok(top.every(([x,y])=>x<u-.07&&y<v-.54));
  }
  const [bay]=items("westService");
  const glass=draw(bay);
  assert.equal(glass.cards.length,6);
  assert.ok(glass.verts.some(([x,y,z])=>x< -5.79&&y>5.26&&y<6.27&&z>.71&&z<.954));
  assert.ok(!pick.some(({c})=>{
    const [x,y]=S.local(c);
    return x< -4.88&&y>4.91&&y<7.72;
  }));
});

test("B2 retains three seats across the long tops and the staggered screens further on",()=>{
  const f=F("b2"),groups=new Map([
    ["aisle",[10,6]],["screen",[3,3]],["end",[2,6]],["well",[5,4]],["west",[7,3]],
    ["glass",[6,[2,4,4,4,4,2]]],["north",[3,3]],["private",[6,1]],["booth",[1,4]],
    ["eastEnd",[4,1]],["westEnd",[4,1]],
    ["refresh",[6,4]],["refreshBar",[7,[3,3,3,3,3,2,3]]],["lecture",[40,1]],
  ]);
  const chairs=f.items.filter(it=>it.kind==="chair"||it.kind==="stool");
  const seats=collectSeats([f],groundAt).filter(s=>s.kind!=="lounge"),z=groundAt()+f.z;
  assert.equal(chairs.length,253);
  assert.equal(seats.length,chairs.length);
  for(const [bank,[n,k]] of groups){
    const tables=f.items.filter(it=>it.bank===bank&&it.kind==="table");
    assert.equal(tables.length,n,bank);
    for(const t of tables){
      const occupants=chairs.filter(it=>it.bank===bank&&it.index===t.index);
      assert.equal(occupants.length,Array.isArray(k)?k[t.index]:k);
      if(bank==="glass"){
        assert.ok(occupants.every(it=>it.shell==="amber" && S.center(it)[0]<S.center(t)[0]));
        assert.equal(t.places,occupants.length);
      }
      const poly=t.coords.map(toXY);
      for(const it of occupants){
        const seat=seats[chairs.indexOf(it)];
        const [x,y]=seat.c;
        const [p,,,q]=it.coords.map(S.plan);
        if(bank==="screen")assert.equal(Math.sign(q[1]-p[1]),it.slot===1?-1:1);
        let success=false;
        for(const r of [.62,.83,1.07,1.27,1.53,1.87]){
          for(let a=0;a<6.28;a+=Math.PI/16){
            const u=x+r*Math.cos(a),v=y+r*Math.sin(a);
            if(world.blocked(u,v,z)||!(Math.abs(world.floorBelow(u,v,z+.6)?.z-z)<.015))continue;
            const from=[u,v,z+1.62],dir=[x-u,y-v,seat.seat-z-1.59],len=Math.hypot(...dir);
            const hit=seatPick(seats,from,dir.map(v=>v/len),z);
            if(hit?.seat!==seat)continue;
            const pose=sitPose(seat,hit.p,from),yaw=pose.yaw*Math.PI/180;
            success=pointInRing(pose.x+.46*Math.sin(yaw),pose.y+.46*Math.cos(yaw),poly);
            if(success)break;
          }
          if(success)break;
        }
        assert.ok(success,[bank,t.index,it.slot]);
      }
    }
  }
});

test("B2 journal seats clear the tops at rest and leave the visitor in the approach aisle",()=>{
  const f=F("b2"),items=f.items.filter(it=>it.kind==="chair"||it.kind==="stool");
  const seats=collectSeats([f],groundAt).filter(q=>q.kind!=="lounge");
  const rows=items.filter(it=>it.style==="journalChair"&&["aisle","west","end"].includes(it.bank));
  const west=rows.filter(q=>q.bank==="west"),east=rows.filter(q=>q.bank==="aisle");
  assert.equal(west.length,21);
  assert.equal(east.length,60);
  const end=rows.filter(q=>q.bank==="end");
  assert.equal(end.length,12);
  assert.deepEqual(end.filter(q=>q.sighting).map(q=>q.sighting),[456.63,457.17]);
  assert.equal(west.filter(q=>q.sighting>=423.8&&q.sighting<440).length,21);
  assert.ok(east.some(q=>q.sighting>552)&&east.some(q=>q.sighting===0));
  const legs=east.filter(q=>q.index===0&&q.side<0);
  assert.ok(S.center(legs[0])[1]-S.center(legs[2])[1]>.36);
  for(const q of rows){
    const t=f.items.find(it=>it.kind==="table"&&it.bank===q.bank&&it.index===q.index);
    const poly=t.coords.map(toXY),seat=seats[items.indexOf(q)];
    const from=[seat.c[0]+1,seat.c[1]-.7,seat.z0+1.53];
    const pose=sitPose(seat,seat.c,from);
    assert.deepEqual(pose.stand,from.slice(0,2));
    assert.ok(!pointInRing(pose.x,pose.y,poly));
    const [x,y]=S.local([pose.x,pose.y]),[u,v]=S.center(t);
    if(q.bank==="west")assert.ok(x-u>.61&&x-u<.71);
    else assert.ok((y-v)*q.side>.89&&(y-v)*q.side<.98);
    // Test the inside corners of the curved back where it passes the
    // lower arris of the top. The seat itself usually extends below it.
    const [a,b,,d]=q.coords.map(toXY);
    const h=(t.z1-(q.bank==="west"?.046:.029)-.421)/(q.z1-.421);
    const width=(.773+.178*h)*.5;
    const depth=.5*(.738+.255*h)-.045/.512;
    for(const s of [-1,1]){
      const xy=seat.c.map((c,i)=>c+s*(b[i]-a[i])*width-(d[i]-a[i])*depth);
      assert.ok(!pointInRing(...xy,poly),[q.bank,q.index,q.slot]);
    }
    for(const other of rows)if(other!==q&&other.index===q.index&&other.bank===q.bank){
      assert.ok(!other.coords.some(p=>pointInRing(...toXY(p),seat.r)));
    }
  }
});

const theta=Math.atan2(16.35418,34.27956),c=Math.cos(theta),s=Math.sin(theta);
const inStacks=([t,b])=>[t*c-b*s,t*s+b*c];

function reachableSeats(f,room,banks,[t0,b0],pitch,xy=inStacks){
  const atrium=banks==null;
  const terminals=banks?.[0]==="search";
  const z=f.z+groundAt();
  // Candidate eye points must be inside this room and accessible from
  // the entrance. A click through the glass would be a false positive.
  const places=new Set(),queue=[[0,0]],available=[];
  for(let j=0;j<queue.length;j++){
    const [i,k]=queue[j],key=(i+300)*500+k;
    if(places.has(key))continue;
    places.add(key);
    const [a,b]=S.xy(...xy([t0+i*pitch,b0+k*pitch]));
    if(!pointInRing(a,b,room) || world.blocked(a,b,z))continue;
    available.push([a,b,z+1.62]);
    queue.push([i-1,k],[i+1,k],[i,k+1],[i,k-1]);
  }
  const seats=collectSeats([f],groundAt),chairs=f.items.filter(it=>it.kind==="chair"||it.kind==="stool"||it.kind==="lounge");
  let count=0;
  for(const [j,it] of chairs.entries()){
    if(terminals?it.style!=="searchShell":atrium?!it.desk:!banks.includes(it.bank))continue;
    const table=f.items.find(q=>q.kind==="table"&&(terminals?q.style==="searchTable"+it.terminal:
      atrium?q.desk===it.desk:q.bank===it.bank&&q.index===it.index));
    const s=seats[j];
    const success=available.some(from=>{
      // In the three-abreast rows, aim through the visible upper part
      // of the back. A lower ray could pick up a nearer chair.
      const back=atrium||terminals||it.style==="journalChair" || it.bank==="lecture" ||
        it.bank==="well" || it.bank==="glass" || it.bank==="screen" || it.bank==="north";
      const aim=k=>back?(s.r[0][k]+s.r[1][k])*.457+s.c[k]*.086:s.c[k];
      const dx=aim(0)-from[0],dy=aim(1)-from[1],dz=(back?s.top-.052:s.seat+.035)-from[2];
      const r=Math.hypot(dx,dy),d=Math.hypot(dx,dy,dz);
      if(r<.56 || r>(it.bank==="lecture"||atrium?1.935:1.47))return false;
      const hit=seatPick(seats,from,[dx/d,dy/d,dz/d],z);
      if(hit?.seat!==s)return false;
      const pose=sitPose(s,hit.p,from),a=pose.yaw*Math.PI/180;
      assert.deepEqual(pose.stand,from.slice(0,2));
      return pointInRing(pose.x+.46*Math.sin(a),pose.y+.46*Math.cos(a),table.coords.map(toXY));
    });
    assert.ok(success,[it.bank||it.desk||it.terminal,it.index,it.slot??it.sighting].join("/"));
    count++;
  }
  return count;
}

test("four low chairs at the search terminals clear both shelves and can be used from the aisle",()=>{
  const room=[[-3.818,9.212],[5.945,9.212],[5.945,16.484],[-3.818,16.484]].map(p=>S.xy(...p));
  assert.equal(reachableSeats(b1,room,["search"],[-3.25,15.98],.061,p=>p),4);
  const seats=b1.items.filter(q=>q.style==="searchShell");
  assert.equal(seats.filter(q=>q.estimated).length,1);
  for(const letter of ["A","B"]){
    const desk=b1.items.find(q=>q.style==="searchTable"+letter);
    const matching=seats.filter(q=>q.terminal===letter);
    assert.equal(matching.length,2);
    for(const chair of matching){
      assert.ok(chair.z1<desk.z1-.214);
      assert.ok(pointInRing(...S.xy(...S.center(chair)),desk.coords.map(toXY)));
      assert.ok(chair.pullOut>.32);
    }
  }
});

test("the open reading area and both AV tables are accessible from one continuous aisle",()=>{
  const room=[[4.7,16.1],[4.7,36.77],[25.67,36.77],[25.67,16.1]].map(p=>S.xy(...p));
  assert.equal(reachableSeats(b1,room,null,[14.99,17.415],.103,p=>p),81);
});

test("the B2 booth openings give access to all ten seats but their timber returns block picking",()=>{
  const f=F("b2"),z=groundAt()+f.z;
  const seats=collectSeats([f],groundAt),chairs=f.items.filter(it=>it.kind==="chair"||it.kind==="stool");
  const walk=(a,b,c,d,bank,x,y,pitch)=>{
    const room=[[a,b],[c,b],[c,d],[a,d]].map(p=>S.xy(...p));
    return reachableSeats(f,room,[bank],[x,y],pitch,p=>p);
  };
  assert.equal(walk(21.662,15.911,25.861,26.771,"private",22.27,20.57,.06),6);
  assert.equal(walk(18.211,17.01,22.133,21.891,"booth",20.22,18.18,.05),4);
  function visible(x,y,bank,index){
    const s=seats[chairs.findIndex(q=>q.bank===bank&&q.index===index&&q.slot===0)];
    const from=[...S.xy(x,y),z+1.62],dir=[...s.c,s.seat+.018].map((a,k)=>a-from[k]);
    const hit=seatPick(seats,from,dir.map(t=>t/Math.hypot(...dir)),z);
    return hit?.seat===s;
  }
  for(let k=0;k<6;k++){
    const y=16.741+1.578*k;
    assert.equal(visible(23.67,y+.298,"private",k),false);
    assert.equal(visible(23.67,y+1.288,"private",k),true);
    assert.equal(visible(24.49,y+1.983,"private",k),false);
  }
  assert.equal(visible(18.507,19.975,"booth",0),false);
  assert.equal(visible(20.21,18.318,"booth",0),true);
  assert.equal(chairs.filter(it=>it.bank==="private"&&it.sighting>0).length,1);
});

test("nine B2 places share one reflecting wall facing the compact cases",()=>{
  const f=F("b2"),k=groundAt()+f.z;
  const room=[[28.95,22.027],[38.689,22.027],[38.689,24.72],[28.95,24.72]].map(p=>A.xy(...p));
  assert.equal(reachableSeats(f,room,["north"],[37.69,22.442],.059),9);
  const seats=f.items.filter(it=>it.bank==="north"&&it.kind==="chair");
  assert.equal(seats.filter(q=>q.sighting>=494&&q.sighting<507).length,9);
  assert.equal(f.items.filter(it=>it.style==="fanSwitch"&&A.center(it)[1]>22).length,1);
  const {t,b,w,h,z}=northGlass;
  const panes=f.walls.filter(q=>{
    if(q.kind!=="glass"||!q.pane)return false;
    const [a,v]=A.plan(q.coords[0]);
    return Math.abs(a-t)<w/2 && Math.abs(v-b)<.023;
  });
  assert.equal(panes.length,3);
  function point(u,v,r) {
    const [x,y]=A.xy(u,v);
    return [x/31.07377,-y/30.9705,r];
  }
  const mid=k+z+h/2,cam=point(t-.257,b-.943,mid+.213);
  assert.equal(westView(cam,null,k),null);
  assert.equal(deskView(cam,null,k+3.5),null);
  assert.equal(deskView(point(t,b+.12,mid),null,k),null);
  const {matrix:M}=deskView(cam,null,k);
  const project=(...q)=>{
    const p=point(...q),at=j=>M[j]*p[0]+M[j+4]*p[1]+M[j+8]*p[2]+M[j+12];
    return [0,1,2].map(j=>at(j)/at(3));
  };
  const [x,y,d]=project(t+.257,b-.943,mid-.213);
  assert.ok(Math.max(Math.abs(x),Math.abs(y))<.001&&Math.abs(d)<1);
  assert.ok(project(t,b+.02,mid)[2]<-1);
  assert.ok(Math.abs(project(t+.257+w,b-.943,mid-.213)[1]-1)<.001);
});

test("all 93 journal chairs can be picked from the connected aisles and between the returns",()=>{
  const f=F("b2");
  const walk=(x1,y1,x2,y2,bank,a,b,pitch)=>{
    const room=[[x1,y1],[x2,y1],[x2,y2],[x1,y2]].map(q=>S.xy(...q));
    return reachableSeats(f,room,[bank],[a,b],pitch,p=>p);
  };
  assert.equal(walk(-5.35,-12.98,-2.39,14.55,"west",-3.793,3.608,.071),21);
  assert.equal(walk(14.26,-16.2,19.18,13.62,"aisle",14.89,-14.92,.072),60);
  assert.equal(walk(14.52,-16.32,23.109,-8.23,"end",15.1,-15.88,.057),12);
});

test("the end screens leave a walkable opening but reject a pick through a closed panel",()=>{
  const f=F("b2"),z=f.z+groundAt();
  const chairs=f.items.filter(it=>it.kind==="chair"||it.kind==="stool");
  const s=collectSeats([f],groundAt);
  const i=chairs.findIndex(it=>it.bank==="end" && it.index===0 && it.side===1 && it.slot===0);
  const pick=(x,y)=>{
    const eye=[...S.xy(x,y),z+1.62];
    assert.ok(!world.blocked(eye[0],eye[1],z));
    const d=[...s[i].c,s[i].seat+.035].map((p,k)=>p-eye[k]);
    return seatPick(s,eye,d.map(c=>c/Math.hypot(...d)),z)?.seat===s[i];
  };
  assert.equal(pick(18.487,-13.365),false);
  assert.equal(pick(19.905,-13.365),true);
  const screens=f.items.filter(q=>q.style==="endScreen");
  assert.equal(screens.length,2);
  for(const q of screens){
    assert.equal(world.blocked(...S.xy(...S.center(q)),z),true);
    for(const it of f.items.filter(t=>t.style==="journalStrip"))
      assert.ok(it.coords.every(c=>!pointInRing(...toXY(c),q.coords.map(toXY))));
  }
  // The gap lies between desks 1 and 2 in the main row and continues
  // across the open track to the matching bay on the far side.
  const route=[[15,-12.235],[19.774,-12.235],[19.774,-13.161],[22.467,-13.161]];
  for(let i=1;i<route.length;i++){
    const [x,y]=route[i-1],[u,v]=route[i],n=Math.ceil(Math.hypot(x-u,y-v)/.041);
    for(let j=0;j<=n;j++){
      const [a,b]=S.xy(x+(u-x)*j/n,y+(v-y)*j/n);
      assert.equal(world.blocked(a,b,z),false,"turn "+i+" step "+j);
      assert.ok(Math.abs(world.floorBelow(a,b,z+.5)?.z-z)<.014);
    }
  }
  const contact=f.items.filter(q=>q.style==="fanSwitch"&&S.center(q)[1]<-14);
  assert.equal(contact.length,1);
  const [x,y]=S.center(contact[0]);
  assert.ok(Math.hypot(x-18.51,y+14.17)<.26);
  const pipes=f.items.filter(q=>q.kind==="white"&&S.center(q)[0]>22.71&&S.center(q)[0]<23.1&&
    q.z0===0&&S.center(q)[1]<-10.6&&S.center(q)[1]>-14.57);
  assert.equal(pipes.length,4);
  for(const it of f.items.filter(q=>q.bank==="end"&&q.kind==="table")){
    const end=Math.max(...it.coords.map(p=>S.plan(p)[0]));
    for(const pipe of pipes)assert.ok(pipe.coords.every(p=>S.plan(p)[0]>end+.068));
  }
});

test("the baffles leave room for each back and the visitor can reach all nine places",()=>{
  const f=F("b2"),row=f.items.filter(q=>q.bank==="screen"&&q.kind==="chair");
  // A chair in use narrows the local gap. The outer seat must also
  // be reachable round either end of the run, through the stacks or
  // past the curved pier. The start stays in the filmed approach aisle.
  for(const [a,b] of [[12.82,20.614],[10.33,19.403]]){
    const room=[[13.335,a],[19.283,a],[19.283,b],[13.335,b]].map(p=>S.xy(...p));
    assert.equal(reachableSeats(f,room,["screen"],[14.973,13.67],.067,p=>p),9);
  }
  assert.equal(row.filter(it=>it.sighting).length,5);
  for(const it of row){
    assert.ok(it.shell==="amber"&&it.pullOut>.03&&it.pullOut<.4);
    const t=f.items.find(q=>q.bank==="screen"&&q.kind==="table"&&q.index===it.index);
    const [x,y]=S.center(it),[u,v]=S.center(t);
    assert.ok(Math.abs(x-u-(it.slot-1)*.799)<.06);
    assert.ok(Math.abs(y-v)+it.pullOut>.634);
    if(it.sighting===482.11)assert.ok(Math.abs(y-v)<.318);
  }
});

test("the two rows at the B2 well can be used from the passage below the glass stair",()=>{
  const f=F("b2");
  const room=[[17.93,-7.82],[23.702,-7.82],[23.702,13.08],[17.93,13.08]].map(p=>S.xy(...p));
  // From here the 565–572 s walk leaves the journal aisle.
  assert.equal(reachableSeats(f,room,["well","glass"],[18.031,2.681],.096,p=>p),40);
  const seats=f.items.filter(it=>it.kind==="chair"&&["well","glass"].includes(it.bank));
  assert.equal(seats.filter(q=>q.sighting).length,28);
  for(const it of seats){
    const t=f.items.find(q=>q.kind==="table"&&q.bank===it.bank&&q.index===it.index);
    const poly=t.coords.map(toXY);
    const [a,b,,d]=it.coords.map(toXY);
    assert.ok(it.pullOut>.001&&it.pullOut<.4);
    // Where the curved back runs through the apron, test the centre
    // and the two edges turned inwards (PLY in campus3dLibraryDesks).
    for(const u of [.035,.5,.965])for(const z of [t.z1,t.z1-.072]){
      const h=(z-.527)/(it.z1-.527);
      const v=.09-.075*h+(u===.5?0:.031/Math.hypot(d[0]-a[0],d[1]-a[1]));
      const corner=a.map((c,i)=>c+u*(b[i]-c)+v*(d[i]-c));
      assert.ok(!pointInRing(...corner,poly),[it.bank,it.index,it.side,it.slot,z]);
    }
    for(const other of seats)if(other!==it&&other.index===it.index&&other.bank===it.bank)
      assert.ok(!other.coords.some(p=>pointInRing(...toXY(p),it.coords.map(toXY))));
  }
});

test("both openings admit a tap but the seven refresh room counters have glass behind them",()=>{
  const f=F("b2"),z=groundAt()+f.z;
  const seats=collectSeats([f],groundAt),chairs=f.items.filter(it=>it.kind==="chair"||it.kind==="stool");
  function hit(x,y,index,slot,bank="refreshBar"){
    const chair=seats[chairs.findIndex(q=>q.bank===bank&&q.index===index&&q.slot===slot)];
    const from=[...A.xy(x,y),z+1.62],d=[...chair.c,chair.seat+.018].map((a,k)=>a-from[k]);
    return seatPick(seats,from,d.map(u=>u/Math.hypot(...d)),z)?.seat===chair;
  }
  for(const q of [[12.52,19.314,0,1],[15.463,18.478,1,1],[17.748,18.513,2,1],
    [21.189,19.248,3,1],[27.111,21.321,4,2],[11.527,25.484,5,0],[14.678,25.52,6,1]])
    assert.equal(hit(...q),false);
  assert.ok(hit(8.506,21.08,0,0,"refresh"));
  assert.ok(hit(25.546,21.208,5,1,"refresh"));
});

test("both sliding doors open onto one traversable carpet with 24 shells and 20 stools",()=>{
  const f=F("b2"),z=f.z+groundAt();
  const room=f.rooms.find(q=>q.finish==="libraryCarpet").coords.map(toXY);
  const bays=f.items.filter(it=>it.bank==="refreshBar" && it.kind==="table");
  assert.equal(f.items.filter(it=>it.style==="refreshRack").length,4);
  assert.equal(bays.length,7);
  for(const [style,seen] of [["refreshShell",19],["refreshStool",12]]){
    const chairs=f.items.filter(q=>q.style===style);
    assert.equal(chairs.filter(q=>q.sighting>=508&&q.sighting<523).length,seen);
    for(const q of chairs)assert.ok(q.coords.every(p=>pointInRing(...toXY(p),room)));
  }
  const path=[[8.596,20.928],[8.99,21.92],[9.56,21.509],[10.97,21.32],[11.41,21.341],
    [12.13,21.35],[13.32,21.07],[14.56,20.99],[18.97,20.955],[20.06,21.12],
    [21.27,21.376],[22.13,21.455],[23.37,21.483],[24.75,22.009],[25.16,21.426],[25.456,20.803]].map(inStacks);
  for(const step of [.011,.058,.135])for(const p of [path,path.slice().reverse()]){
    for(let i=1;i<p.length;i++)assert.deepEqual(traverse(p[i-1],p[i],z,step),[0,z]);
  }
  assert.equal(reachableSeats(f,room,["refresh","refreshBar"],[8.99,21.92],.071),44);
});

test("lecture chair wheels clear both feet of the C frame at rest",()=>{
  const f=F("b2"),chairs=f.items.filter(it=>it.style==="lectureChair");
  assert.equal(chairs.length,40);
  assert.equal(chairs.filter(it=>it.sighting>416&&it.sighting<532).length,32);
  const mat=f.rooms.find(r=>r.finish==="rubber"&&pointInRing(...A.xy(-2.83,19.4),r.coords.map(toXY)));
  assert.ok(pointInRing(...A.xy(1.77,19.238),mat.coords.map(toXY)));
  assert.ok(!pointInRing(...A.xy(1.895,19.47),mat.coords.map(toXY)));
  const vent=f.items.find(it=>it.style==="floorDiffuser"&&
    Math.hypot(A.center(it)[0]-1.877,A.center(it)[1]-16.786)<.018);
  assert.ok(vent?.slotted);
  const axes=q=>{
    const [a,b,,d]=q.coords.map(A.plan),c=A.center(q);
    function frame(p){
      const v=p.map((t,i)=>t-a[i]),n=Math.hypot(...v);
      return [n,v.map(t=>t/n)];
    }
    const [w,u]=frame(b),[l,v]=frame(d);
    return {w,l,at:(x,y)=>c.map((n,i)=>n+u[i]*x+v[i]*y),
      dot:p=>[u,v].map(e=>(p[0]-c[0])*e[0]+(p[1]-c[1])*e[1])};
  };
  const frames=f.items.filter(q=>q.style==="lectureDesk").map(q=>({...axes(q),it:q}));
  for(const r of frames)r.w=lectureWidth(r.it,r.w);
  for(const [i,chair] of chairs.entries()){
    const seat=axes(chair);
    for(const x of [-.21,.21])for(const y of [-.186,.186]){
      const wheel=seat.at(x,y);
      for(const r of frames){
        const [a,b]=r.dot(wheel);
        if(Math.abs(b)>.4 || Math.abs(a)>r.w/2+.08)continue;
        for(const side of [-1,1]){
          if(!r.w)continue;
          const dx=a-(r.w*.5-.029)*side;
          const d=Math.hypot(Math.max(0,Math.abs(dx)-.021),Math.max(0,Math.abs(b)-r.l/2+.01));
          assert.ok(d>.019,[i,r.it.index,side,d]);
        }
      }
    }
  }
});

test("B2 lecture seats can be picked from the aisle and the lift remains accessible",()=>{
  const f=F("b2"),z=f.z+groundAt();
  const room=f.rooms.find(r=>r.finish==="rubber"&&
    pointInRing(...S.xy(...inStacks([-2.83,19.4])),r.coords.map(toXY))).coords.map(toXY);
  const path=[[3.18,20.42],[-2.829,20.451],[-2.83,14.65],[-2.83,11.714],
    [-2.918,11.268],[-2.978,10.808]].map(inStacks);
  for(const step of [.019,.104])for(const p of [path,path.slice().reverse()]){
    for(let i=1;i<p.length;i++)assert.deepEqual(traverse(p[i-1],p[i],z,step),[0,z]);
  }
  assert.deepEqual(traverse(path[1],inStacks([-7.241,20.538]),z,.046),[0,z]);
  const chairs=f.items.filter(it=>it.style==="lectureChair");
  for(const it of chairs){
    assert.ok(it.coords.every(p=>pointInRing(...toXY(p),room)));
  }
  assert.equal(reachableSeats(f,room,["lecture"],[-2.83,19.408],.046),40);
});

test("compact shelving leaves its full central corridor open beyond the four carrels",()=>{
  const f=F("b2"),z=f.z+groundAt(),axes=Math.atan2(16.35418,34.27956);
  const c=Math.cos(axes),s=Math.sin(axes);
  const path=[[38.63,22.714],[39.094,23.815],[39.157,24.026],[39.586,24.773],
    [39.58,29.143],[8.72,29.143]].map(([t,b])=>[t*c-b*s,t*s+b*c]);
  const room=f.rooms.find(q=>q.finish==="rubber").coords.map(toXY);
  assert.equal(f.items.filter(it=>it.compact).length,130);
  for(const q of path.slice(-3))assert.ok(pointInRing(...S.xy(...q),room));
  for(const p of [path,path.slice().reverse()]){
    for(let i=1;i<p.length;i++)assert.deepEqual(traverse(p[i-1],p[i],z,.047),[0,z]);
  }
});

function traverse(start,end,level,step,rise=3.5/23) {
  const a=S.xy(...start),b=S.xy(...end);
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step);
  let p={x:a[0],y:a[1],floor:{z:level}},count=0;
  assert.ok(!world.blocked(p.x,p.y,level));
  for(let i=0;i<n;i++){
    const q=world.move(p.x,p.y,p.floor.z,(b[0]-a[0])/n,(b[1]-a[1])/n);
    assert.ok(!q.hit && q.floor,"on "+start+" to "+end+" at "+i+"/"+n);
    const dz=Math.abs(q.floor.z-p.floor.z);
    if(dz>.001){
      assert.ok(Math.abs(dz-rise)<.001);
      count++;
    }
    p=q;
  }
  assert.ok(Math.hypot(p.x-b[0],p.y-b[1])<.005);
  return [count,p.floor.z];
}

test("the camera path goes through both groups of desks, past the sign, then up 22 treads and onto B1",()=>{
  const f=F("b2"),z=groundAt()+f.z;
  const path=[[14.732,5.9],[14.746,2.57],[19.063,2.58],[19.1,4.071],[21.767,4.081],
    [21.778,6.213],[20.678,8.2]];
  for(let i=1;i<path.length;i++)assert.deepEqual(traverse(path[i-1],path[i],z,.034),[0,z]);
  for(const x of [20.465,20.67,20.872]){
    const a=[x,8.2],b=[x,15.72];
    for(const step of [.037,.082]){
      assert.deepEqual(traverse(a,b,z,step),[23,z+3.5]);
      assert.deepEqual(traverse(b,a,z+3.5,step),[23,z]);
    }
  }
  assert.equal(f.stairs.filter(s=>s.journalFlight).length,1);
  assert.equal(f.items.filter(it=>it.style==="wellRules").length,1);
  assert.equal(f.items.filter(it=>it.style==="wellBlind").length,17);
});

test("the concrete stair turns on the landing and clears the rib ends in both directions",()=>{
  const f=F("b2"),z=groundAt()+f.z;
  assert.deepEqual(f.stairs.filter(s=>s.castFlight).map(s=>s.steps),[6,14]);
  const path=[[1.4,16.26],[5.88,16.264],[5.845,16.84],[3.256,20.631],[2.092,20.98]];
  for(const step of [.039,.094,.127])for(const shift of [-.13,0,.13]){
    const ps=path.map(([x,y],i)=>[x+shift,y+(i<2?shift:0)]);
    for(const up of [true,false]){
      let count=0,h=up?z:z+3.5;
      const points=up?ps:ps.slice().reverse();
      for(let j=1;j<points.length;j++){
        const [n,high]=traverse(points[j-1],points[j],h,step,.175);
        count+=n;h=high;
      }
      assert.equal(count,20);
      assert.ok(Math.abs(h-z-(up?3.5:0))<.001);
    }
  }
});

test("the north return stair beside the small lift connects the two stacks floors",()=>{
  const f=F("b2"),z=groundAt()+f.z;
  const flights=f.stairs.filter(s=>s.northFlight);
  assert.deepEqual(flights.map(s=>s.steps),[12,13]);
  const landing=f.items.find(it=>it.style==="northLanding");
  assert.equal(landing.coords.length,6);
  assert.ok(Math.abs(landing.z1-1.68)<1e-6);
  const hole=b1.holes.find(q=>q.ceil===false && pointInRing(...A.xy(7.624,40.046),q.coords.map(toXY)));
  assert.ok(hole && f.ceiling.holes.some(q=>q.coords===hole.coords));
  assert.ok(!pointInRing(...A.xy(7.642,38.167),hole.coords.map(toXY)));
  const path=[[5.252,35.385],[7.545,35.48],[7.544,37.876],[9.067,37.876],[9.067,42.501],[7.673,42.501],[7.673,36.587],[5.222,36.58],[5.222,38.481]];
  for(const step of [.031,.086,.139,.209])for(const offset of [-.098,0,.116]){
    const route=path.map(([x,y])=>S.local(A.xy(x+offset,y)));
    for(const up of [true,false]){
      let height=up?z:z+3.5,count=0;
      const points=up?route:[...route].reverse();
      for(let j=1;j<points.length;j++){
        const [n,h]=traverse(points[j-1],points[j],height,step,.14);
        height=h;count+=n;
      }
      assert.equal(count,25);
      assert.ok(Math.abs(height-(up?z+3.5:z))<.001);
    }
  }
  assert.ok(world.blocked(...A.xy(9.067,38.744),z+3.5));
  assert.ok(world.blocked(...A.xy(7.651,40.414),z));
  assert.ok(!world.blocked(...A.xy(7.651,40.414),z+2.38));
});

test("a missing lower storey or a shifted stair wall keeps the upper slab intact",()=>{
  const removed=render(source.filter(f=>f.id!=="lib-int-b2"));
  assert.ok(!removed.find(f=>f.id===b1.id).northStair);
  const draft=structuredClone(source);
  const lower=draft.find(f=>f.id==="lib-int-b2");
  const wall=lower.walls.find(w=>Math.abs(A.plan(w.coords[0])[0]-8.357)<.003 &&
    Math.abs(A.plan(w.coords[0])[1]-41.933)<.004);
  wall.coords[1][0]+=.00001;
  const floors=render(draft);
  assert.ok(!floors.find(f=>f.id===b1.id).northStair);
  assert.ok(!floors.find(f=>f.id===lower.id).stairs.some(s=>s.northFlight));
});

test("each of the ten tapered seats can be used from its open front",()=>{
  const f=F("b2"),z=groundAt()+f.z;
  const seats=collectSeats([f],groundAt),pods=f.items.filter(it=>it.style==="journalPod");
  assert.equal(pods.length,10);
  assert.equal(seats.length,263);
  assert.deepEqual(pods.slice(0,4).map(it=>it.cloth),["lime","ivory","yellow","cocoa"]);
  for(const it of pods){
    const [x,y]=S.center(it),a=S.xy(x,y),[p,q]=it.coords.map(S.plan);
    const seat=seats.find(s=>Math.hypot(s.c[0]-a[0],s.c[1]-a[1])<.014);
    assert.equal(seat.kind,"lounge");
    const yaw=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2;
    const [u,v]=S.xy(x+.77*Math.cos(yaw),y+.77*Math.sin(yaw));
    assert.ok(!world.blocked(u,v,z));
    assert.ok(Math.abs(world.floorBelow(u,v,z+.55).z-z)<.01);
    const from=[u,v,z+1.62],dir=[a[0]-u,a[1]-v,seat.seat-z-1.58],len=Math.hypot(...dir);
    const hit=seatPick(seats,from,dir.map(n=>n/len),z);
    assert.equal(hit?.seat,seat);
    const pose=sitPose(seat,hit.p,from);
    assert.deepEqual(pose.stand,[u,v]);
    assert.ok(Math.abs(pose.eye-1.086)<.001);
  }
});

test("journal aisles stay clear through both turns and reach the frosted table row",()=>{
  const f=F("b2"),z=groundAt()+f.z;
  const path=[[-3.918,13.95],[-3.794,3.608],[-3.75,2.046],[-3.875,-14.881],[-2.653,-15.638],
    [-.274,-15.971],[1.278,-15.749],[2.621,-15.572],[3.512,-14.832],[4.61,-14.816],[8.034,-14.933],
    [10.155,-14.856],[12.992,-15.926],[14.427,-15.96],[14.995,-15.244],[14.935,-9.524],
    [14.89,13.05],[14.843,17.856]];
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(x-u,y-v)/.04);
    for(let j=0;j<=n;j++){
      const [a,b]=S.xy(x+(u-x)*j/n,y+(v-y)*j/n);
      assert.equal(world.blocked(a,b,z),false,"segment "+i+" step "+j);
      assert.ok(Math.abs(world.floorBelow(a,b,z+.45)?.z-z)<.015);
    }
  }
  assert.ok(f.ceiling.z<=b1.z-b1.slab-f.z);
  const strips=f.items.filter(it=>it.style==="journalStrip"&&S.center(it)[0]>14&&
    S.center(it)[0]<18.6&&S.center(it)[1]<16.9);
  assert.equal(strips.length,21);
  for(const it of strips)assert.ok(it.z0>2.95 && it.z1<=f.ceiling.z);
});

test("edits to either side stair flight keep the original opening and guard together",()=>{
  for(const j of [0,1]){
    const draft=structuredClone(source),lower=draft.find(f=>f.id==="lib-int-b2");
    const flight=lower.stairs[j];
    if(!j)flight.coords[1][1]+=.00001;
    else flight.steps+=1;
    const floors=render(draft);
    const up=floors.find(f=>f.id===b1.id),down=floors.find(f=>f.id===lower.id);
    assert.ok(!up.southStair && !down.southStair && up.northStair);
    assert.ok(!up.holes.some(h=>h.southOpening));
    assert.ok(!down.stairs.some(q=>q.southFlight));
    assert.ok(down.stairs.some(q=>q.coords===flight.coords));
  }
});

test("both approaches to the library bridge pick the same gate and clear the open lane",()=>{
  const inter=collectInteract(all,groundAt);
  const door=laneDoors(inter.lanes).find(d=>d.gate.card==="student"&&S.local(d.gate.m)[0]>21);
  const lane=door.gate,z=lane.zf;
  assert.ok(lane.half>.44);
  for(const x of [20.783,23.67]){
    const [a,b]=S.xy(x,-9.345),dir=[lane.m[0]-a,lane.m[1]-b,-.631],l=Math.hypot(...dir);
    const hit=pickInteract(inter,[a,b,z+1.53],dir.map(v=>v/l));
    assert.equal(hit?.kind,"gate");
    assert.equal(hit?.target,lane);
  }
  const closed=doorLeaves([door],[0]),open=doorLeaves([door],[1]);
  assert.equal(closed.glass.pos.length,36);
  assert.notDeepEqual(closed.glass.pos,open.glass.pos);
  assert.ok(gateBlocked([door],[0],...lane.m,z));
  for(const t of [-9.379,-9.325,-9.31,-9.291])for(let i=0;i<=174;i++){
    const [x,y]=S.xy(24.57-i*.05,t);
    assert.ok(!world.blocked(x,y,z)&&Math.abs(world.floorBelow(x,y,z+.47)?.z-z)<.026);
    assert.ok(!gateBlocked([door],[1],x,y,z));
  }
});

test("the vaulted reading room returns to the low reception soffit with a separate lightwell",()=>{
  const profile=ceilingProfile(b1);
  const h=(x,y)=>{
    const p=S.xy(x,y);
    assert.ok(profile.inside(p));
    return profile.at(p).at(p);
  };
  assert.ok(Math.abs(h(-5.12,16.27)-2.755)<.003);
  assert.ok(h(1,21)>h(1,16)+1.32);
  const p=S.xy(21,28);
  assert.ok(Math.abs(profile.at(p).at(p)-profile.at(p,true).at(p)-.34)<1e-5);
  assert.equal(count("wellLight"),4);
  assert.equal(count("brickLight"),4);
  assert.ok(count("coveBar")>=30);
});

test("the three main lanes have four cabinets, two aerials and six independently moving low flaps",()=>{
  assert.equal(count("portalReader"),4);
  assert.equal(count("portalPanel"),2);
  assert.equal(count("portalTerminals"),1);
  assert.equal(count("portalPost"),1);
  const inter=collectInteract(all,groundAt);
  const doors=laneDoors(inter.lanes).filter(d=>d.gate.portal!=null);
  assert.equal(doors.length,3);
  const length=[1,.872,.627];
  for(const [i,d] of doors.entries()){
    const lane=d.gate,[t,b]=A.local(lane.m),z=lane.zf;
    assert.ok(Math.abs(lane.half*2-length[i])<.001);
    const closed=doorLeaves([d],[0]).glass;
    const heights=Array.from(closed.pos).filter((v,j)=>j%3===2).map(v=>v-z);
    assert.ok(Math.abs(Math.min(...heights)-.46)<.001);
    assert.ok(Math.abs(Math.max(...heights)-.703)<.001);
    assert.notDeepEqual(closed.pos,doorLeaves([d],[1]).glass.pos);
    for(const sign of [-1,1]){
      const [x,y]=A.xy(t+sign*1.296,b);
      const aim=[lane.m[0]-x,lane.m[1]-y,-.652];
      assert.equal(pickInteract(inter,[x,y,z+1.557],aim.map(v=>v/Math.hypot(...aim)))?.target,lane);
    }
    const walk={x:lane.m[0],y:lane.m[1],z};
    const open=doors.map(()=>0);
    stepDoors(doors,open,walk,1.2);
    assert.deepEqual(open,[0,0,0]);
    assert.ok(gateBlocked(doors,open,...lane.m,z));
    d.until=performance.now()+1000;
    stepDoors(doors,open,walk,1.2);
    assert.equal(open[i],1);
    for(const [j,q] of doors.entries())assert.equal(gateBlocked(doors,open,...q.gate.m,z),j!==i);
    for(const sign of [-1,1]){
      const a=sign>0?-.5:3.516;
      let [x,y]=A.xy(a,b);
      for(let j=1;j<=50;j++){
        const [p,q]=A.xy(a+sign*.08*j,b);
        assert.ok(!gateBlocked(doors,open,p,q,z));
        const next=world.move(x,y,z,p-x,q-y);
        assert.ok(Math.hypot(next.x-p,next.y-q)<.002 && Math.abs(next.floor.z-z)<.02);
        x=next.x;y=next.y;
      }
    }
    delete d.until;
  }
});

test("the sliding portal carries the film, the fixed sidelights stay in the wall",()=>{
  const w=b1.walls.find(it=>it.motif==="libraryGate");
  assert.ok(w.auto&&w.studyGlazing==="outer");
  const d={a:[0,0],b:[1.81,0],n:[0,1],kind:"bi",motif:w.motif,z0:29.4,z1:31.5};
  const [closed,half,open]=[0,.5,1].map(f=>doorLeaves([d],[f]));
  assert.deepEqual(closed.glass.col,open.glass.col);
  for(const i of [1,2]){
    const v=i===1?half:open;
    assert.ok(v.glass.pos[0]<closed.glass.pos[0]);
    assert.ok(v.glass.pos[18]>closed.glass.pos[18]);
  }
  assert.ok(open.glass.pos[0]<half.glass.pos[0]);
});

test("the entrance and stacks have separate lifts, as on the two posted floor plans",()=>{
  const lifts=collectLifts(all,groundAt,groundAt);
  assert.equal(lifts.length,2);
  const [entry,north]=lifts;
  assert.deepEqual(entry.levels.filter(v=>!v.closedToPublic).map(v=>v.label),["B1","1F","2F","3F"]);
  assert.deepEqual(north.levels.map(v=>v.label),["B2","B1"]);
  for(const f of [b1,F("b2")]){
    assert.equal(f.items.filter(it=>it.stackLift).length,1);
    assert.ok(!f.items.some(it=>it.kind==="light"&&pointInRing(...north.frame.c,it.coords.map(toXY))));
  }
  assert.ok(b1.holes.some(r=>pointInRing(...north.frame.c,r.coords.map(toXY))));
  assert.ok(F("b2").ceiling.holes.some(r=>pointInRing(...north.frame.c,r.coords.map(toXY))));
  const states=lifts.map(L=>liftState(L));
  assert.equal(pressButton(entry,states[0],{kind:"car",k:0}),false);
  assert.equal(pressButton(entry,states[0],{kind:"hall",k:0,dir:1}),false);
  assert.equal(states[0].hall.length+states[0].car.length,0);
  assert.deepEqual(liftButtons(entry,states[0]).filter(b=>b.kind==="car").map(b=>b.k),[1,2,3,4]);
  const mesh=f=>{
    const one=liftState(entry,1);
    one.door=f;
    return liftMeshes([entry],[one]).solid;
  };
  const closed=mesh(0),opened=mesh(1);
  assert.ok(closed.count>5000 && closed.count<32000);
  assert.notDeepEqual(closed.pos,opened.pos);
  // Both leaves slide outwards. The landing front faces are tagged
  // separately from the enamel doors on the inside.
  const metal=m=>{
    const points=[],p=m.col instanceof Float32Array?255:1;
    for(let i=0;i<m.count;i++)if(Math.round(m.col[4*i+3]*p)===7 &&
      Math.round(m.col[4*i+2]*p)===1 && Math.abs(m.pos[3*i+2]-29.4)<.019)
      points.push(m.pos[3*i]*entry.frame.u[0]-m.pos[3*i+1]*entry.frame.u[1]);
    return Math.max(...points)-Math.min(...points);
  };
  assert.ok(metal(closed)>.026 && metal(opened)>1.89*metal(closed));
});

test("the hall buttons and black car buttons can be selected from every public stop",()=>{
  const list=collectLifts(all,groundAt,groundAt);
  const states=list.map(l=>liftState(l));
  for(const [i,L] of list.entries())for(const [k,v] of L.levels.entries()){
    if(v.closedToPublic)continue;
    const S=states[i]=liftState(L,k);
    const buttons=liftButtons(L,S).filter(b=>b.kind!=="hall" || b.k===k);
    const expected=k===0||k===L.levels.length-1?2:4;
    assert.equal(buttons.filter(b=>b.kind==="hall").length,expected);
    for(const b of buttons){
      if(b.kind==="car")assert.ok(!b.round && b.dark);
      const eye=[...A.xy(i?5.208:-7.282,b.kind==="hall"?i?38.096:20.79:i?40.31:18.558),v.z+1.575];
      assert.ok(!world.blocked(eye[0],eye[1],v.z));
      const d=b.c.map((a,n)=>a-eye[n]);
      const pick=liftPick(list,states,eye,d.map(a=>a/Math.hypot(...d)));
      assert.deepEqual([pick?.i,pick?.kind,pick?.dir,pick?.k,pick?.wc],[i,b.kind,b.dir,b.k,!!b.wc]);
    }
  }
});

test("walk to, ride and leave both lifts in both directions without losing the moving floor",()=>{
  const list=collectLifts(all,groundAt,groundAt);
  const states=list.map(l=>liftState(l));
  world.setDyn((x,y,z)=>liftBlocked(list,states,x,y,z));
  world.setDynFloor((x,y)=>liftFloors(list,states,x,y));
  try{
    for(const [i,k,next] of [[0,1,3],[0,3,4],[0,4,2],[0,2,1],[1,0,1],[1,1,0]]){
      const L=list[i],S=states[i]=liftState(L,next);
      const t=i?5.208:-7.282,car=i?40.213:18.459,hall=i?32.61:20.847;
      const base=L.levels[k].z;
      const corridor=(a,b,z)=>{
        const n=Math.ceil(Math.abs(a-b)/.139);
        let [x,y]=A.xy(t,a);
        for(let j=1;j<=n;j++){
          const [u,v]=A.xy(t,a+(b-a)*j/n);
          const r=world.move(x,y,z,u-x,v-y);
          assert.ok(!r.hit && Math.hypot(r.x-u,r.y-v)<.003 && Math.abs(r.floor.z-z)<.022);
          x=r.x;y=r.y;
        }
      };
      const [x,y]=A.xy(t,car),entry=A.xy(t,i?39.375:19.526);
      const call={kind:"hall",dir:Math.sign(next-k),k,wc:next<k};
      assert.ok(liftBlocked(list,states,...entry,base));
      assert.ok(pressButton(L,S,call));
      for(let j=0;j<650&&S.phase!=="open";j++)stepLift(L,S,null,1/32);
      assert.equal(S.level,k);
      assert.ok(!liftBlocked(list,states,...entry,base));
      corridor(hall,car,base);
      const who={x,y,z:base};
      assert.ok(pressButton(L,S,{kind:"car",k:next}));
      for(let j=0;j<650&&(S.level!==next||S.phase!=="open");j++){
        const step=stepLift(L,S,who,1/32);
        assert.ok(step.riding);
        who.z+=step.dz;
        if(j%7===0){
          assert.ok(!world.blocked(x,y,who.z));
          assert.ok(Math.abs(world.floorBelow(x,y,who.z+.024)?.z-who.z)<.019);
        }
      }
      assert.equal(S.phase,"open");
      assert.equal(S.level,next);
      assert.ok(Math.abs(who.z-L.levels[next].z)<.001);
      corridor(car,hall,who.z);
    }
  }finally{
    world.setDyn(null);world.setDynFloor(null);
  }
});
