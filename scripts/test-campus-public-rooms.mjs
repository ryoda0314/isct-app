import test from "node:test";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { WALK_VIEWS, keepRoomInteriors, linkedTour, tourInteriors, walkingLanding, walkingRoomAt } from "../campus-sns/campus3dScenery.js";
import { floorG0 } from "../campus-sns/campus3dInterior.js";
import { buildMesh, roomTerracesDetached, setMeshPacking, worldOf } from "../campus-sns/campus3dMesh.js";
import { honkanFinishes } from "../campus-sns/campus3dHonkanFinishes.js";
import { surfaceRuns } from "../campus-sns/campus3dSurfaceRuns.js";
import { chunkRanges } from "../campus-sns/campus3dChunks.js";
import { roomChunks } from "../campus-sns/campus3dRoomChunks.js";
import { FIRST_ROOM, LAST_ROOM, previewProgram, roomProgram, roomPrograms } from "../campus-sns/campus3dPublicRooms.js";
import { surfaceProgram } from "../campus-sns/campus3dSunMaterials.js";
import { lobbyFrame,lobbyPlan } from "../campus-sns/campus3dAuditoriumPlan.js";
import { foyerLocal, foyerPoint } from "../campus-sns/campus3dHonkanFoyerPlan.js";
import { passagePlan } from "../campus-sns/campus3dHonkanPassage.js";
import { stepDoors,roomDoorBlocked,doorLeaves } from "../campus-sns/campus3dDoors.js";
import { foldedScreenBays,parseFeatures,toLngLat,toXY } from "../campus-sns/campus3dFeatures.js";
import { traverse } from "./ookayama/traverse.mjs";
import clip from "polygon-clipping";

const real=await sampleSite({detail:true});
test("the first room compiles its own lighting and retains the shared chair shadows",()=>{
  const {foyer,study,hall,shadow}=roomPrograms;
  const ids=[[70,hall],[77,hall],[78,foyer],[79,foyer],[80,study],[81,study],[82,shadow],[83,hall]];
  for(const [id,program] of ids){
    assert.equal(roomProgram(id),program);
    const col=new Uint8Array(12);col[3]=col[7]=col[11]=id;
    assert.deepEqual(surfaceRuns({count:3,col}).families,[program]);
  }
  for(const [stops,program,name] of [
    [["main","porch","foyer","westHall","eastHall"],foyer,"FOYER_LIGHT"],
    [["mb101","mb104","lecture","dining"],study,"STUDY_LIGHT"],
    [["auditorium","stage","lobby"],hall,"HALL_LIGHT"]]){
    for(const id of stops)assert.equal(previewProgram(id),program);
    const src=surfaceProgram({drawBuffers:true},(_,v,f)=>[v,f],true,true,program);
    for(const part of src){
      assert.ok(part.includes("#define PUBLIC_ROOM\n"));
      assert.ok(part.includes("#define "+name+"\n"));
      assert.ok(!part.includes("#define DEPTH\n"));
    }
  }
  assert.equal(previewProgram("campus"),null);
});
const rooms=["foyer","westHall","eastHall","auditorium","stage","lecture","mb104","mb101","dining","lobby"];
test("large opaque room meshes can be culled without reordering surfaces or trimming visible details",()=>{
  assert.equal(roomChunks({pos:new Float32Array(9),count:3},1),null);
  // The two large sets meet in one triangle that straddles the wall.
  const count=40_005, pos=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    pos[3*i]=i<20167?-30:30;
    pos[3*i+1]=i%7;
    pos[3*i+2]=i%11;
  }
  const copy=pos.slice(),ch=roomChunks({count,pos},1);
  assert.deepEqual(pos,copy);
  const out=[];
  for(const sign of [-1,1]){
    const ranges=chunkRanges(ch,[[sign,0,0,0]],[0,0,0],1,{mid:0,small:0,inside:0},out);
    assert.equal(ranges.length,2);assert.equal(ranges,out);
    const [start,size]=ranges;
    assert.ok(size<count*.56 && start%3===0 && size%3===0);
    for(let i=0;i<count;i+=3){
      const visible=[i,i+1,i+2].some(j=>sign*pos[j*3]>=0);
      if(visible)assert.ok(i>=start && i+3<=start+size);
    }
  }
  assert.deepEqual(chunkRanges(ch,[],null,1,{},out),[0,count]);
  assert.deepEqual(chunkRanges(ch,[[0,0,1,-12]],null,1,{},out),[]);
});

test("place names track the occupied room, independent of the start and of the floor above",()=>{
  const room=walkingRoomAt(real.features,f=>floorG0(f,real.groundAt));
  for(const id of ["mb101","mb104","lecture","stage","auditorium","lobby"]){
    const stop=WALK_VIEWS.find(v=>v.id===id);
    const [x,y]=stop.walk;
    const z=id==="stage"?30.75:id==="lobby" || id==="auditorium"?34.35:29.75;
    assert.equal(room({x,y,z}),id);
    assert.equal(room({x,y,z:z+.46,seat:{from:[x,y,z]}}),id);
    assert.equal(room({x,y,z:z+4.3}),null);
    assert.equal(room({x,y,z,fly:true}),null);
  }
  assert.equal(room({x:23.542,y:-54.308,z:29.75}),null,"western colonnade");
  assert.equal(room({x:38.25,y:-56.298,z:29.75}),null,"eastern colonnade");
  assert.equal(room({x:34.096,y:-31.047,z:29.75}),"mb101","walked here from 107");
  const porch=linkedTour("?campus3d=porch").tour;
  assert.ok(WALK_VIEWS.includes(porch));
  const world=real.world();
  const [x,y]=porch.walk,landing=walkingLanding(porch,world,real.features);
  assert.ok(landing && !world.blocked(x,y,landing.z),"clear approach from west");
  assert.equal(room({x,y,z:landing.z}),"porch");
  for(const [id,z] of [["foyer",34.30],["westHall",34.6],["eastHall",34.6],["dining",30.6]]){
    const [x,y]=WALK_VIEWS.find(v=>v.id===id).walk;
    assert.equal(room({x,y,z}),id);
    assert.notEqual(room({x,y,z:z+4.3}),id);
  }
  for(const [s,t,z,id] of [[12.64,9.78,34.18,"porch"],[-10.68,8.55,34.22,"porch"],
    [0,7.62,34.3,"porch"],[0,4.15,34.31,"foyer"],[-7.2,1.3,34.6,"foyer"],
    [7.15,1.41,34.6,"foyer"],[1.20,1.41,34.3,"foyer"],[0,-.56,34.6,"foyer"],
    [0,17.86,34.3,null],[0,7.62,30.6,null]]){
    const [x,y]=foyerPoint(s,t);
    assert.equal(room({x,y,z}),id,[s,t,z].join(","));
  }
  const [s,t]=foyerLocal([x,y]);
  assert.ok(s<-15.8 && s>-16.4 && t>10.3 && t<10.9);
});

test("previewing, entering and crossing rooms share the host set until walking outside",()=>{
  const rings=new Map();
  for(const f of real.features)if(f.type==="floor" && f.host && f.coords?.length>2)
    rings.set(f.host,[...rings.get(f.host)||[],f.coords.map(toXY)]);
  for(const id of rooms){
    const v=WALK_VIEWS.find(t=>t.id===id),walker={interiorStop:v.floor};
    const expected=new Set(v.floor.startsWith("k70")?["k70-body"]:["hon-block-24","hon-lect-core"]);
    if(v.air) {
      assert.deepEqual(tourInteriors(rings,v.air,null,v),expected,id);
      assert.equal(tourInteriors(rings,[v.air[0]+4,v.air[1]],null,v),null);
    }
    assert.deepEqual(tourInteriors(rings,v.walk,walker),expected,id);
    assert.equal(tourInteriors(rings,[44.68,47.92],walker),null);
    assert.equal(tourInteriors(rings,v.walk,{...walker,fly:true}),null);
    assert.equal(tourInteriors(rings,v.walk,{...walker,host:"custom"}),null);
  }
  assert.equal(tourInteriors(rings,[0,0],null,null),null);
  const honkan=new Set(["hon-block-24","hon-lect-core"]);
  for(const id of ["main","porch"]){
    const view=WALK_VIEWS.find(v=>v.id===id);
    assert.deepEqual(tourInteriors(rings,view.air,null,view),honkan);
    const walker={scenicStop:id,z:34.30};
    for(const [x,y] of [[-16.1,10.61],[12.63,9.79],[0,8.54],[0,4.1],[.77,-1.22],[0,41.96]])
      assert.deepEqual(tourInteriors(rings,foyerPoint(x,y),walker),honkan);
    assert.equal(tourInteriors(rings,foyerPoint(0,46.4),walker),null);
    assert.equal(tourInteriors(rings,foyerPoint(0,8.54),{...walker,z:36}),null);
    assert.equal(tourInteriors(new Map(),view.air,null,view),null);
    assert.equal(tourInteriors(rings,foyerPoint(-16,10.61),{...walker,fly:true}),null);
  }
  assert.equal(tourInteriors(rings,[0,0],{interiorStop:"other"}),null);
});
test("one room change on each walk along the cherry promenade, leave the strip to load neighbours",()=>{
  const rings=new Map();
  for(const f of real.features)if(f.type==="floor" && f.host && f.coords?.length>2)
    rings.set(f.host,[...rings.get(f.host)||[],f.coords.map(toXY)]);
  const H=new Set(["hon-block-24","hon-lect-core"]),K=new Set(["k70-body"]);
  // Actual production approach, out of the porch and west under the canopy.
  const route=[[40.154,13.349],[45.896,56.326],[54.691,121.841],[27.592,125.661],[20.622,126.583]];
  for(const fromHall of [false,true]){
    const path=fromHall?[...route].reverse():route;
    const w=fromHall?{scenicStop:"lobby",interiorStop:"k70-int-1f",z:34.35}:{scenicStop:"main",z:34.3};
    let current=fromHall?K:H,changes=0;
    for(let i=1;i<path.length;i++)for(let j=0;j<64;j++){
      const point=path[i-1].map((a,k)=>a+(path[i][k]-a)*j/64);
      const q=tourInteriors(rings,point,w,null,current);
      const next=q || (keepRoomInteriors(rings,point,w,current)?current:null);
      assert.ok(next,"fallback at "+point);
      if(next.has("k70-body")!==current.has("k70-body"))changes++;
      current=next;
    }
    assert.equal(changes,1);
    assert.deepEqual(current,fromHall?H:K);
  }
  const at=(s,t,current=H,extra={})=>tourInteriors(rings,foyerPoint(s,t),
    {z:34.3,scenicStop:"main",...extra},null,current);
  for(const x of [-3.2,0,3.2]){
    assert.deepEqual(at(x,59.6,H),H);
    assert.deepEqual(at(x,59.6,K),K);
    assert.deepEqual(at(x,69,H),K);
    assert.deepEqual(at(x,51,K),H);
  }
  for(const shift of [-5,5])assert.equal(at(shift,69),null);
  for(const extra of [{host:"custom"},{scenicStop:"pond"},{z:37},{fly:true},{veh:{ride:true}},{noclip:true}])
    assert.equal(at(0,69,H,extra),null);
  assert.equal(at(0,68,new Set(["hon-block-24"])),null);
  const [x,y]=foyerPoint(0,69);
  rings.set("edited",[[[x+9,y-1],[x+11,y-1],[x+11,y+1],[x+9,y+1]]]);
  assert.equal(at(0,69),null);
  rings.delete("edited");
  rings.delete("k70-body");
  assert.equal(at(0,69),null);
});

test("Honkan finish layers preserve the sequential cut, grid and order on all four floors",()=>{
  const floors=real.features.filter(f=>f.type==="floor" && f.host==="hon-block-24" && f.rooms?.length);
  assert.equal(floors.length,4);
  const oldCut=(shape,stack)=>{
    const result=[];
    for(const {shape:mask,finish,grid} of stack){
      const area=clip.intersection(shape,mask);
      if(!area.length)continue;
      shape=clip.difference(shape,mask);
      result.push({area,finish,grid});
    }
    return {result,shape};
  };
  const op=(name,...args)=>clip[name](...args);
  let rooms=0;
  for(const f of floors){
    const solid=clip.difference([f.coords.map(toXY)],...f.holes.map(h=>[h.coords.map(toXY)]));
    const stack=(f.honkanGallery?.areas||[]).map(shape=>({shape,finish:"honkanGallery",grid:f.grid}));
    for(const room of f.rooms.slice().reverse()){
      if(!room.finish || (room.finish===f.finish && !room.grid))continue;
      rooms++;
      stack.push({shape:[room.coords.map(toXY)],finish:room.finish,grid:room.grid||f.grid});
    }
    const {result,shape}=oldCut(solid,stack);
    if(shape.length)result.push({area:shape,finish:f.finish,grid:f.grid});
    const grouped=honkanFinishes(f,solid,op);
    assert.equal(grouped?.length,result.length,f.id);
    for(const [i,expected] of result.entries()){
      const actual=grouped[i];
      assert.equal(actual.finish,expected.finish);
      assert.deepEqual(actual.grid,expected.grid);
      // Preserve each ring including nested holes, not just its area.
      const quantize=r=>r.map(p=>p.map(g=>g.map(xy=>xy.map(Math.fround))));
      assert.deepEqual(quantize(actual.area),quantize(expected.area),f.id+" patch "+i);
    }
    assert.equal(honkanFinishes({...f,rooms:[...f.rooms,{over:true}]},solid,op),null);
    assert.equal(honkanFinishes(f,solid,()=>null),null);
  }
  const lobby=floors.flatMap(f=>f.rooms.filter(room=>room.finish==="honkanLowerStone").map(room=>[f.z,room.name]));
  assert.deepEqual(lobby,[[-3.28,"本館地下中央ホール"]]);
  assert.equal(rooms-lobby.length,316);
});

test("floor-only builds retain a glass terrace near a moved wall, including mitred returns",()=>{
  const main=new Set(["hon-block-24","hon-lect-core"]),hall=new Set(["k70-body"]);
  const views=real.features,terraces=real.dem.terraces;
  for(const hosts of [main,hall])assert.ok(roomTerracesDetached(views,hosts,terraces));
  assert.equal(roomTerracesDetached(views,new Set([...main,"other"]),terraces),false);
  const t=terraces.find(tr=>tr.side<=0 && tr.f.faces?.some(fc=>fc && fc.glass>0 && !fc.frost));
  assert.ok(t);
  const moved={type:"floor",host:"hon-block-24",walls:[{coords:t.f.coords.slice(0,2)}]};
  assert.equal(roomTerracesDetached([...views,moved],main,terraces),false);
  assert.equal(roomTerracesDetached([...views,moved],hall,terraces),true);
  const relocated={...t,ring:views.find(f=>f.id==="k70-int-hall").coords.map(toXY)};
  assert.equal(roomTerracesDetached(views,hall,[relocated]),false);
  assert.equal(roomTerracesDetached(views,hall,[{...relocated,side:1}]),true);
});

test("walking in via the exterior holds the loaded rooms, but not on the road or over a missing floor",()=>{
  const rings=new Map();
  for(const f of real.features)if(f.type==="floor" && f.host && f.coords?.length>2)
    rings.set(f.host,[...rings.get(f.host)||[],f.coords.map(toXY)]);
  const current=new Set(["hon-lect-core","hon-block-24","k70-body","lib-learn","joho-main"]);
  const seen=Array.from(current);
  for(const [x,y,z] of [
    [20.542,125.844,34.35],[-10.244,112.135,34.35],[5.835,132.311,30.60],
    [-6.810,122.243,29.80],[-8.065,122.526,30.75],[16.317,119.273,34.35],
    [39.002,5.895,34.60],[50.614,-.683,42.60],[53.022,-1.83,30.60],
    [31.556,-49.702,29.75]
  ]){
    const at=(w={z},hosts=current)=>keepRoomInteriors(rings,[x,y],w,hosts);
    assert.ok(at(),[x,y,z].join(","));
    assert.ok(!at({z:48}) && !at({z,fly:true}) && !at({z,noclip:true}));
    assert.ok(!at({z,veh:{ride:true}}) && !at(null) && !at({z},new Set(["lib-learn"])));
    rings.set("survey-edit",[[[x-1,y-1],[x+1,y-1],[x+1,y+1],[x-1,y+1]]]);
    assert.equal(at(),false);
    rings.delete("survey-edit");
  }
  for(const point of [[44.68,47.92],[27.487,124.996],[29.712,124.569]])
    assert.equal(keepRoomInteriors(rings,point,{z:34.30},current),false);
  assert.deepEqual(Array.from(current),seen);
});

test("direct entry and walk selector use the real floor, even on a platform above the floor",()=>{
  const world=real.world();
  for(const id of rooms){
    const tour=WALK_VIEWS.find(t=>t.id===id);
    const [x,y,angle]=tour.walk;
    const z=({foyer:34.3,westHall:34.6,eastHall:34.6,auditorium:34.35,stage:30.75,
      lecture:29.75,mb101:29.75,mb104:29.75,dining:30.6,lobby:34.35})[id];
    const datum=f=>floorG0(f,real.groundAt);
    const hit=walkingLanding(tour,world,real.features,datum);
    assert.ok(hit && Math.abs(hit.z-z)<.04,id+" on the wrong floor");
    assert.ok(!world.blocked(x,y,hit.z),id+" blocked");
    const t=angle*Math.PI/180,q=world.move(x,y,hit.z,.09*Math.sin(t),.09*Math.cos(t),{});
    assert.ok(Math.hypot(x-q.x,y-q.y)>.082,id+" cannot step forward");
    assert.equal(walkingLanding(tour,world,[],datum),null);
    if (!tour.parent)assert.equal(linkedTour("?campus3d="+id).tour,tour);
  }
});
test("packed and unpacked indoor meshes have consistent shader tags and contact shadows",()=>{
  const features=real.features.filter(f=>f.id==="hon-int-1f" || f.id==="k70-int-1f" ||
    (f.type==="floor" && rooms.some(id=>WALK_VIEWS.find(v=>v.id===id).floor===f.id)));
  const seen=new Set();
  try {
    for(const packed of [false,true]){
      setMeshPacking(packed);
      const mesh=buildMesh(features,{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
      let plates=0,vestibules=0,cases=0,vitrine=0,gate=0;
      const panes=new Map(),wellPanes=new Map(),[kx,ky]=worldOf([1,1]);
      const lower=features.find(f=>f.id==="hon-int-b1").honkanGallery.wins;
      const openings=features.find(f=>f.id==="hon-int-1f").honkanGallery.wins;
      for(const part of [mesh,mesh.cull,mesh.veil,mesh.glass]){
        if(!part.count)continue;
        assert.ok(part.pos.every(Number.isFinite));
        assert.ok(part.col.every(Number.isFinite));
        const tag=i=>Math.round(part.col[4*i+3]*(packed?1:255));
        for(let i=0;i<part.count;i+=3) {
          const m=tag(i);
          if(m<FIRST_ROOM||m>LAST_ROOM)continue;
          assert.equal(tag(i+1),m);
          assert.equal(tag(i+2),m);
          if(part===mesh.glass && m===78){
            // The foyer and both wings share material 78. Check the
            // location of each pane, also for the packed worker mesh.
            const sum=k=>part.pos[i*3+k]+part.pos[i*3+k+3]+part.pos[i*3+k+6];
            const [x,y]=foyerLocal([sum(0)/(3*kx),sum(1)/(3*ky)]);
            if(sum(2)/3<33.3 && y> -5.66 && y< -5.13){
              const p=lower.find(w=>Math.abs(w.s-37.876-x)<w.w*.5 && Math.abs(w.t-11.505-y)<.012);
              assert.ok(p,"lightwell pane outside its frame "+[x,y]);
              wellPanes.set(p.s,(wellPanes.get(p.s)||0)+1);
            }else if(Math.abs(x)<1.054 && y< -16.2 && y> -17.3 && sum(2)/3<33.3)gate++;
            else if(Math.abs(x)<1.16 && Math.abs(y+8.99)<.49)vitrine++;
            else if(Math.abs(x)<4.92)plates++;
            else if(Math.abs(y+7.75)<.08 && x>25.89 && x<31.02)cases++;
            else {
              const w=openings.find(q=>Math.abs(q.s-37.876-x)<q.w*.5 &&
                Math.abs(q.t+.044-11.505-y)<.024);
              assert.ok(w,"unmatched window at "+[x,y]);
              panes.set(w.s,(panes.get(w.s)||0)+1);
            }
          }
          if(part===mesh.glass && m===79)vestibules++;
          seen.add(m);
        }
        if(part===mesh.veil)assert.ok(surfaceRuns(part)?.families.includes(5));
      }
      assert.equal(gate,12,"two transoms and four panels at the B1 exit");
      assert.equal(plates,6,"three unbroken plates have two triangles each");
      assert.equal(cases,4,"two display case leaves");
      assert.equal(vitrine,8,"four transparent exhibition case faces");
      assert.equal(panes.size,18);
      assert.equal(wellPanes.size,17);
      for(const v of wellPanes.values())assert.equal(v,2);
      for(const v of panes.values())assert.equal(v,2);
      assert.ok(vestibules>=12,"side and rear clear glazing");
      for(let tag=FIRST_ROOM;tag<=LAST_ROOM;tag++)assert.ok(seen.has(tag),"missing finish "+tag);
      seen.clear();
    }
  }finally{setMeshPacking(false)}
});

const hall=real.features.find(f=>f.id==="k70-int-1f");
const {xy:K}=lobbyFrame(hall.hostRef,toXY);

test("foyer columns, south gallery and the folded glass follow one floor plan",()=>{
  const world=real.world();
  assert.equal(hall.items.filter(q=>q.lobbyPier).length,3);
  assert.equal(hall.walls.filter(w=>w.lobbySash).length,1);
  const screen=real.features.find(f=>f.id==="k70-screen-s").panels.find(p=>p.kind==="foldedSash");
  const wall=hall.walls.find(w=>w.lobbySash).coords.map(toXY);
  const bays=foldedScreenBays(screen);
  assert.equal(wall.length,bays.length*2+1);
  for(const [i,pts] of bays.entries()) for(const [j,[x,y]] of pts.entries()){
    const q=wall[i*2+j];
    assert.ok(Math.hypot(x-q[0],y-q[1])<.006);
    assert.ok(world.blocked(x,y,34.35),"sash "+i+" point "+j);
  }
  for(const t of [110.67,118.56,122.64])assert.ok(world.blocked(...K(5,t),34.35),"pier "+t);
  for(const t of [112.4,116.2,120,123.8])assert.ok(!world.blocked(...K(5,t),34.35),"clear former pier "+t);
  assert.ok(world.blocked(...K(-25.54,109.55),34.35));
  // The garden guard used to protrude through the foyer at s=2.62.
  // Keep the fall barrier under the slab and outside the south glass.
  assert.ok(!world.blocked(...K(2.62,109.68),34.35));
  assert.ok(world.blocked(...K(2.62,109.68),32.47));
  assert.ok(world.blocked(...K(2.62,108.1),32.47));
  const path=[[3.37,127.57],[3.37,109.68],[-25.06,109.68]].map(a=>K(...a));
  for(const pts of [path,[...path].reverse()]){
    const way=traverse(world,pts,34.35,.078);
    assert.ok(way.ok && way.maxStep<.006,JSON.stringify(way));
  }
});

test("Honkan stairs descend to the real excavated B1 floor, both sides and three walking lines",()=>{
  const world=real.world();
  for(const side of [-1,1])for(const z of [30.60+8/3,36.60,40.60]){
    for(const t of [-.10,.55,.94,1.31,1.65]){
      for(const x of [11.49,15.72])assert.ok(world.blocked(...foyerPoint(x*side,t),z),"solid side wall");
      for(const x of [12.36,14.92])assert.ok(!world.blocked(...foyerPoint(x*side,t),z),"turning space");
    }
  }
  for(const side of [-1,1])for(const dx of [-.31,0,.31]){
    const path=[[12.34+dx,-6.28],[12.34+dx,.58],[14.96+dx,.58],[14.96+dx,-6.28]]
      .map(([x,y])=>foyerPoint(side*x,y));
    for(const [points,from,to] of [[path,34.60,30.60],[path.slice().reverse(),30.60,34.60]]){
      const r=traverse(world,points,from,.051);
      assert.ok(r.ok,JSON.stringify({side,dx,from,...r}));
      assert.ok(Math.abs(r.z-to)<.005 && r.maxStep<=1/6+.00001,JSON.stringify(r));
    }
  }
});

test("B1 gallery from both stairs: junctions, raised sockets and wall cases",()=>{
  const f=real.features.find(f=>f.id==="hon-int-b1"),g=f.honkanGallery;
  assert.equal(g.level,-1);
  assert.ok(g.east && g.west && !g.passage);
  const here=(s,t)=>foyerPoint(s-37.876,t-11.505);
  const win=g.wins.filter(p=>p.s>54);
  assert.equal(win.length,9);
  assert.equal(g.wins.length-win.length,8);
  assert.deepEqual(win.filter(p=>p.low).map(p=>p.s),[56.997]);
  assert.deepEqual(win.filter(p=>p.transom).map(p=>p.s),[61.046]);
  assert.equal(win.filter(p=>p.z<.06).length,1);
  assert.equal(g.casings.filter(p=>p.l>54).length,8);
  assert.ok(g.signs.includes("end") && g.signs.includes("return"));
  const world=real.world(),z=30.6;
  const fixture=f.items.filter(i=>i.galleryLight && i.z1===2.612);
  assert.equal(fixture.length,6);
  for(const [j,it] of fixture.entries()){
    const [u,,v]=it.coords.map(toXY);
    const pt=here(59.964+6.083*j,4.827);
    assert.ok(Math.hypot(u[0]+v[0]-pt[0]*2,u[1]+v[1]-pt[1]*2)<.01);
  }
  for(const [part,count] of [["pier",17],["case",5],["hose",2],["alarm",2],["pipe",3]]){
    const set=f.items.filter(i=>i.galleryPanel===part);
    assert.equal(set.length,count,part);
    for(const it of set){
      const [u,,v]=it.coords.map(toXY);
      assert.ok(world.blocked((u[0]+v[0])*.5,(u[1]+v[1])*.5,z),part+" at "+u);
    }
  }
  for(const path of [
    ...[4.342,4.807,5.008].map(y=>[[52.55,y],[93.25,y]]),
    ...[4.361,4.818,5.013].map(y=>[[23.137,y],[-11.41,y]]),
    [[13.511,-1.372],[13.511,4.763],[20.637,4.763]],
    [[62.135,-.514],[62.135,4.719],[80.952,4.719]],
    [[86.891,4.7],[93.096,4.7],[93.096,-.381]],
    // The centre of a moving leaf has to be clear all the way
    // through its recess when open, including the former CAD arcs.
    ...g.casings.map(({l,r})=>[[(l+r)/2,4.854],[(l+r)/2,2.991]]),
    [[92.426,4.628],[94.631,4.628]],
    [[93.182,3.59],[93.182,1.744],[95.345,1.744]]
  ]){
    const q=traverse(world,path.map(p=>here(...p)),z,.077);
    assert.ok(q.ok && q.maxStep<.01,JSON.stringify({path,q}));
  }
  assert.ok(world.blocked(...here(56.997,6.066),z),"low glazed opening");
  const {doors}=buildMesh([f],{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
  const set=doors.filter(d=>d.lowerName==="east wing" || d.lowerName==="west wing");
  assert.equal(set.length,9);
  assert.equal(set.filter(d=>d.hardware==="honkanHallDoor").length,7);
  const end=doors.find(d=>d.lowerName==="east end");
  const turn=doors.find(d=>d.lowerName==="east return");
  assert.equal(end.split,.277);
  assert.equal(doorLeaves([end],[0]).glass.count,6,"one narrow strip in the principal leaf");
  assert.equal(doorLeaves([turn],[0]).glass.count,0,"flush pair");
  for(const d of [...set,end,turn]){
    const [x,y]=d.a.map((v,j)=>(v+d.b[j])/2);
    assert.ok(roomDoorBlocked([d],[0],x,y,z));
    assert.equal(roomDoorBlocked([d],[1],x,y,z),false);
    const mesh=doorLeaves([d],[.628]).solid;
    assert.ok(mesh.count>50 && !mesh.pos.some(v=>!Number.isFinite(v)));
  }
});

test("B1 below the tower: eight pier faces, four gallery doors, six panes and a continuous walking route",()=>{
  const f=real.features.find(f=>f.id==="hon-int-b1");
  assert.equal(f.lowerHall,true);
  assert.equal(f.walls.filter(w=>w.lowerPier).length,8);
  assert.deepEqual(f.walls.filter(w=>w.hardware==="honkanBasementDoor").map(w=>w.lowerName).sort(),
    ["B31","B32","B35","B37","B38","B39","B39B","B39B return","east wing"]);
  const world=real.world(),at=(s,t)=>foyerPoint(s-37.876,t-11.505);
  for(const i of f.items.filter(v=>v.lowerPart)){
    const [a,,c]=i.coords.map(toXY);
    assert.ok(world.blocked((a[0]+c[0])/2,(a[1]+c[1])/2,30.6),i.lowerPart);
  }
  for(const [s,t] of [[32.64,1.143],[40.077,5.414],[43.593,1.138],[38.45,-4.742]]){
    assert.ok(world.blocked(...at(s,t),30.6),"blocked "+[s,t]);
  }
  for(const path of [
    [[52.83,5.41],[52.83,4.609],[22.94,4.609],[22.94,5.643]],
    [[52.83,4.753],[22.94,4.753]],[[52.83,4.305],[22.94,4.305]],
    [[32.611,4.108],[32.611,2.566],[44.801,2.566]],
    [[30.678,4.573],[30.678,6.62]],[[45.034,4.573],[45.034,6.62]],
    [[41.895,4.5],[41.895,.224]],[[27.2,4.613],[27.2,2.201]]
  ]){
    const q=traverse(world,path.map(p=>at(...p)),30.60,.083);
    assert.ok(q.ok && q.maxStep<.007,JSON.stringify({path,...q}));
  }
});

test("B1 stair halls: folded fire door, lift stop, carts and slider under the return",()=>{
  const f=real.features.find(f=>f.id==="hon-int-b1");
  const z=30.6,at=(s,t)=>foyerPoint(s-37.876,t-11.505);
  assert.ok(f.lowerEast && f.lowerWest);
  const {doors}=buildMesh([f],{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
  const panels=doors.filter(d=>d.motif==="honkanB1Slide");
  assert.equal(panels.length,1);
  const world=real.world(),open=[0];
  for(const path of [
    ...[4.552,4.759,4.944].map(y=>[[52.811,y],[55.953,y],[52.811,y]]),
    [[48.378,4.504],[48.378,1.862],[48.378,4.504]],
    [[47.711,4.74],[47.97,8.457],[49.895,8.752],[50.084,4.345]],
    [[25.46,4.41],[25.24,9.694],[25.734,9.74],[25.734,11.228]]
  ]){
    const r=traverse(world,path.map(q=>at(...q)),z,.059);
    assert.ok(r.ok && r.maxStep<.006,JSON.stringify({path,r}));
  }
  for(const [x,y] of [[48.404,1.535],[47.19,7.337],[47.058,8.743],[51.177,9.741]])
    assert.ok(world.blocked(...at(x,y),z),JSON.stringify([x,y]));
  const mid=at(49.89,10.625),front=at(49.89,9.877),end=at(49.89,11.292);
  const closed=doorLeaves(panels,[0]).solid,opened=doorLeaves(panels,[1]).solid;
  assert.ok(closed.count>420 && closed.count===opened.count && !closed.pos.some(v=>!Number.isFinite(v)));
  const [kx,ky]=worldOf([1,1]);
  const atVertex=(mesh,k)=>foyerLocal([mesh.pos[k]/kx,mesh.pos[k+1]/ky]);
  for(let k=0;k<closed.pos.length;k+=3){
    const ca=atVertex(closed,k),cb=atVertex(opened,k);
    assert.ok(Math.abs(cb[0]-ca[0]-1.042)<.007 && Math.abs(cb[1]-ca[1])<.002);
    assert.equal(closed.pos[k+2],opened.pos[k+2]);
  }
  world.setDyn((x,y,H)=>roomDoorBlocked(panels,open,x,y,H));
  assert.ok(world.blocked(...mid,z));
  for(const [a,b] of [[front,end],[end,front]]){
    for(let j=0;j<18;j++)stepDoors(panels,open,{x:a[0],y:a[1],z},.04);
    assert.equal(open[0],1);
    assert.ok(!world.blocked(...mid,z));
    assert.ok(roomDoorBlocked(panels,open,...at(50.944,10.625),z));
    const q=traverse(world,[a,b],z,.042);
    assert.ok(q.ok && q.maxStep<.01,JSON.stringify(q));
    for(let j=0;j<32;j++)stepDoors(panels,open,null,.04);
    assert.equal(open[0],0);
  }
  const cabinet=doors.filter(d=>d.hardware==="honkanB1Cabinet");
  assert.equal(cabinet.length,1);
  assert.equal(cabinet[0].split,.5);
  const back=at(27.417,8.331),door=at(26.78,8.331),out=at(25.872,8.331);
  assert.ok(Math.abs(Math.hypot(cabinet[0].b[0]-cabinet[0].a[0],cabinet[0].b[1]-cabinet[0].a[1])-1.402)<.006);
  assert.ok(world.blocked(...at(28.874,5.61),z));
  assert.ok(world.blocked(...at(28.418,5.904),z));
  world.setDyn((x,y,H)=>roomDoorBlocked(cabinet,open,x,y,H));
  assert.ok(world.blocked(...door,z));
  for(const [a,b] of [[out,back],[back,out]]){
    for(let j=0;j<18;j++)stepDoors(cabinet,open,{x:a[0],y:a[1],z},.04);
    assert.equal(open[0],1);
    assert.ok(!world.blocked(...door,z));
    for(const t of [7.631,9.032])assert.ok(roomDoorBlocked(cabinet,open,...at(26.299,t),z));
    const r=traverse(world,[a,b],z,.039);
    assert.ok(r.ok && r.maxStep<.003,JSON.stringify(r));
    for(let j=0;j<32;j++)stepDoors(cabinet,open,null,.04);
  }
  world.setDyn(null);
});

test("entrance 8: five risers at the centre and sides, open bays and a solid collar",()=>{
  const world=real.world(),at=(x,y)=>foyerPoint(x+.015,y-21.828);
  const court=real.features.filter(f=>f.court8);
  assert.equal(court.length,10);
  const base=real.groundAt(court[0].groundRef)+.13;
  assert.ok(Math.abs(base-29.75)<.002);
  const outside=buildMesh(court,{groundAt:real.groundAt,clip,trees:false,plantings:false});
  assert.ok(outside.count>7200 && outside.pos.every(Number.isFinite) && outside.nrm.every(Number.isFinite));
  const route=[[-.421,14.934],[-.421,3.84],[-.423,1.707],[-1.275,1.107],[-1.275,-1.11],
    [-.122,-1.526],[-.122,-5.577],[-7.485,-5.577],[-7.485,-14.63]];
  for(const path of [route,[...route].reverse()]){
    const down=path===route;
    const r=traverse(world,path.map(p=>at(...p)),down?30.60:base,.091);
    assert.ok(r.ok && r.maxStep<.164 && Math.abs(r.z-(down?base:30.6))<.005,JSON.stringify(r));
  }
  for(const x of [-6.0,-4.75,0,4.71,6.0]){
    const heights=new Set();
    for(let j=0;j<=137;j++){
      const y=(x?-2.364:-3.577)+j*.018;
      const q=world.floorBelow(...at(x,y),31.2);
      assert.ok(q);
      heights.add(Math.round((q.z-base)/.155));
    }
    assert.deepEqual([...heights],[0,1,2,3,4,5]);
  }
  for(const s of [-1,1]){
    for(const x of [5.616,9.374]){
      const r=traverse(world,[at(s*x,.718),at(s*x,2.387)],base+.775,.065);
      assert.ok(r.ok && r.maxStep<.01,JSON.stringify(r));
    }
    for(const x of [2.992,5.177])assert.ok(world.blocked(...at(s*x,-4.12),base));
    assert.ok(world.blocked(...at(s*7.603,1.503),base+.775),"arch support");
    assert.equal(traverse(world,[at(0,1.718*s),at(0,0)],base+.775,.127).ok,false);
  }
  assert.equal(traverse(world,[at(.48,6.332),at(.48,3.643)],30.6,.074).ok,false);
});

test("Honkan upper guards close both drops while leaving the third-floor landing accessible",()=>{
  const world=real.world();
  for(const level of ["b1","2f","3f"]){
    const f=real.features.find(q=>q.id==="hon-int-"+level);
    assert.equal(f.foyerStairs.length,2);
    for(const {sign,front,outer,guard,lampX} of f.foyerStairs){
      assert.ok(lampX>13 && lampX<14);
      assert.equal(guard,level==="3f");
      if(!guard)continue;
      for(let j=0;j<=10;j++){
        // The inner wall face on the west is 9.5 cm inside the cut.
        const x=sign*(outer-.48-j*.136);
        assert.ok(world.blocked(...foyerPoint(x,front),42.60),"unprotected edge "+x);
        assert.ok(!world.blocked(...foyerPoint(x,front-.60),42.60),"blocked approach "+x);
      }
      assert.ok(!world.blocked(...foyerPoint(sign*12.34,front),42.60),"descending flight");
    }
  }
});

test("Honkan wings keep the surveyed openings and continuous floor between the two stair halls and the windows",()=>{
  const world=real.world();
  const at=(s,t)=>foyerPoint(s-37.876,t-11.505);
  for(const n of [1,2,3]){
    const f=real.features.find(q=>q.id==="hon-int-"+n+"f");
    const wins=f.honkanGallery.wins;
    assert.equal(wins.filter(w=>w.s<21).length,9);
    assert.equal(wins.filter(w=>w.s>54).length,9);
    assert.ok(wins.every(w=>w.z===(n===1?1.02:1.2) && w.Z===3.05));
    assert.equal(f.items.filter(i=>i.galleryPier).length,n===1?16:0);
    assert.equal(f.items.filter(i=>i.galleryCase).length,n===1?8:0);
    assert.equal(f.items.filter(i=>i.galleryPanel==="hose").length,n===1?2:0);
    if(n!==1)continue;
    for(const i of f.items.filter(i=>i.galleryPier || i.galleryPanel || i.galleryCase)){
      const [p,,q]=i.coords.map(toXY);
      assert.ok(world.blocked((p[0]+q[0])/2,(p[1]+q[1])/2,34.60),"fixture "+p);
    }
    for(const t of [4.69,4.85,5.01]){
      for(const [s,x] of [[-16.99,24.4],[51.79,90.7]]){
        const a=at(s,t),b=at(x,t);
        const walk=traverse(world,[a,b,a],34.60,.089);
        assert.ok(walk.ok,JSON.stringify({s,x,t,...walk}));
        assert.ok(Math.abs(walk.z-34.60)<.01);
      }
    }
  }
});

test("the cross passage reaches both lift returns and the clear side of each folded leaf",()=>{
  const world=real.world(),z=34.60;
  const at=(s,t)=>foyerPoint(s-37.876,t-11.505);
  const wing=real.features.find(q=>q.id==="hon-int-1f");
  const p=wing.honkanGallery.passage;
  const {exhibition,...passage}=p;
  assert.deepEqual(exhibition,{panels:[true,true,true,true],openings:[true,true,true],
    display:true,desk:true,board:true,red:[true,true]});
  assert.deepEqual(passage,{stone:true,lift:true,sliding:true,rear:true,east:true,west:true,directory:true,screens:[-1,1]});
  for(const n of [2,3]){
    const f=real.features.find(q=>q.id==="hon-int-"+n+"f");
    assert.ok(!f.honkanGallery.passage);
    assert.ok(f.items.every(i=>!i.passage));
  }
  const bits=wing.items.filter(i=>i.passage);
  assert.deepEqual(bits.map(i=>i.passage).sort(),[
    "east","east","end","end-jamb","lift","return","side","west","west"]);
  for(const it of bits){
    const [a,,b]=it.coords.map(toXY);
    assert.ok(world.blocked((a[0]+b[0])/2,(a[1]+b[1])/2,z),it.passage);
  }
  for(const [s,t] of [[48.47,1.468],[51.01,2.84],[50.33,-1.406],[50.727,-.54]]){
    assert.ok(world.blocked(...at(s,t),z),[s,t].join(","));
  }
  for(const path of [
    [[56.14,4.811],[48.444,4.811],[48.444,1.802]],
    [[48.444,4.62],[50.32,4.62],[50.32,2.834],[50.721,2.834]],
    [[50.32,2.834],[50.32,-1.085]],
    [[48.44,4.655],[20.351,4.655]],
    [[29.899,4.605],[29.899,5.511]]
  ]){
    const a=path.map(q=>at(...q));
    const walk=traverse(world,[...a,...a.slice(0,-1).reverse()],z,.047);
    assert.ok(walk.ok,JSON.stringify({path,...walk}));
    assert.ok(Math.abs(walk.z-z)<.01);
  }
});

test("Honkan glass tracks open from both approaches but stay closed along the passage",()=>{
  const f=real.features.find(q=>q.id==="hon-int-1f");
  const {doors}=buildMesh([f],{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
  const panels=doors.filter(d=>d.motif==="honkanScreen");
  assert.equal(panels.length,2);
  const world=real.world(),z=34.60,open=[0,0];
  world.setDyn((x,y,Z)=>roomDoorBlocked(panels,open,x,y,Z));
  for(const sign of [-1,1]){
    const mid=sign>0?7.032:-6.851;
    const at=(l,h)=>foyerPoint(mid+l,-2.875+h);
    const stopped=(l,h)=>roomDoorBlocked(panels,open,...at(l,h),z);
    const move=(l,h,dt=.05,dz=0)=>{
      const [x,y]=at(l,h);
      return stepDoors(panels,open,{x,y,z:z+dz},dt);
    };
    assert.ok(stopped(0,0));
    assert.ok(!roomDoorBlocked(panels,open,...at(0,0),z+4));
    assert.equal(move(0,0,.06,4),false);
    for(let x=-2;x<2;x+=.07)assert.equal(move(x,-2.21),false);
    assert.equal(move(1.31,.9),false);
    for(const dir of [-1,1]){
      assert.ok(move(0,dir*1.41,.3));
      assert.ok(!stopped(0,0) && stopped(.174,0));
      assert.equal(doorLeaves(panels,open).glass.count,24);
      for(let j=0;j<8;j++)move(0,dir*.67);
      assert.equal(open.filter(q=>q>.999).length,1);
      for(const lane of [-.40,0,.40,sign*6.55-mid]){
        const walk=traverse(world,[at(lane,dir*1.08),at(lane,-dir*1.08)],z,.035);
        assert.ok(walk.ok && Math.abs(walk.z-z)<.004,JSON.stringify({sign,lane,dir,walk}));
      }
      assert.ok(stopped(.607,0));
      for(let j=0;j<27;j++)move(0,-dir*2.016);
      assert.ok(!stopped(0,0));
      for(let j=0;j<27;j++)move(0,-dir*2.446);
      assert.ok(stopped(0,0));
    }
  }
});

test("Honkan exhibit footprints, frost pair and clear paths to all three pairs",()=>{
  const world=real.world(),z=34.60;
  const at=(s,t)=>foyerPoint(s-37.876,t-11.505);
  const f=real.features.find(q=>q.id==="hon-int-1f");
  const {doors}=buildMesh([f],{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
  const panels=doors.filter(d=>["honkanTimber","honkanFrost"].includes(d.hardware));
  assert.equal(panels.length,3);
  assert.equal(panels.filter(d=>d.hardware==="honkanFrost").length,1);
  const open=[0,0,0];
  world.setDyn((x,y,Z)=>roomDoorBlocked(panels,open,x,y,Z));
  const objects=f.items.filter(q=>q.exhibition);
  assert.deepEqual(objects.map(q=>q.exhibition).sort(),["cabinet","cabinet","case","round","screen"]);
  for(const q of objects) {
    const [a,,b]=q.coords.map(toXY);
    assert.ok(world.blocked((a[0]+b[0])/2,(a[1]+b[1])/2,z),q.exhibition);
  }
  const line=(pts,name)=>{
    const walk=traverse(world,pts.map(p=>at(...p)),z,.034);
    assert.ok(walk.ok && Math.abs(walk.z-z)<.009,name+JSON.stringify(walk));
  };
  line([[44.78,4.58],[30.605,4.58],[30.605,3.511],[44.78,3.511]],"pass");
  line([[42.842,3.81],[42.842,1.71],[39.615,1.71],[39.615,3.81]],"board");
  line([[38.928,3.81],[38.928,1.683],[35.8,1.683],[35.8,3.81]],"case");
  for(let s=31.97;s<43.8;s+=.11){
    const [x,y]=at(s,3.545);
    assert.equal(stepDoors(panels,open,{x,y,z},.044),false);
  }
  for(const [s,t] of [[41.414,.841],[37.91,.983],[34.383,.841]]){
    const [x,y]=at(s,t);
    assert.ok(roomDoorBlocked(panels,open,x,y,z));
    const [a,b]=at(s,t+.673);
    for(let j=0;j<20;j++)stepDoors(panels,open,{x:a,y:b,z},.04);
    assert.equal(open.filter(q=>q>.99).length,1);
    for(const dx of [-.49,0,.49]){
      const near=[s+dx,t+.707],far=[s+dx,t-.744];
      line([near,far,near],"open "+s);
    }
    for(let j=0;j<34;j++)stepDoors(panels,open,null,.04);
    assert.ok(roomDoorBlocked(panels,open,x,y,z));
  }
});

test("passing the 1F offices leaves them closed, approaching each door from either side opens it",()=>{
  const wing=real.features.find(f=>f.id==="hon-int-1f");
  const {doors}=buildMesh([wing],{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
  const panels=doors.filter(d=>["honkanHallDoor","honkanOfficeDoor","honkanLiftPair"].includes(d.hardware));
  assert.equal(panels.length,12);
  const open=panels.map(()=>0);
  for(const t of [4.69,4.81,5.01])for(const [lo,hi] of [[-16.93,25],[51.1,90.4]]){
    for(let s=lo;s<hi;s+=.075){
      const [x,y]=foyerPoint(s-37.876,t-11.505);
      assert.equal(stepDoors(panels,open,{x,y,z:34.60},1/60),false,"door at "+[s,t]);
    }
  }
  for(const [i,d] of panels.entries())for(const side of [1,-1]){
    const [x,y]=d.a.map((u,j)=>(u+d.b[j])*.5);
    const walk=(dist,n)=>{
      for(let j=0;j<n;j++)stepDoors(panels,open,
        {x:x+side*dist*d.n[0],y:y+side*dist*d.n[1],z:34.60},.04);
    };
    assert.ok(roomDoorBlocked(panels,open,x,y,34.60));
    walk(.91,20);
    assert.equal(open[i],1);
    assert.ok(!roomDoorBlocked(panels,open,x,y,34.60));
    walk(1.062,8);
    assert.equal(open[i],1,"chattering near the threshold");
    walk(1.35,45);
    assert.equal(open[i],0);
    assert.ok(roomDoorBlocked(panels,open,x,y,34.60));
    for(let j=0;j<40;j++)stepDoors(panels,open,null,.04);
  }
});

test("a moved glass return or a new partition keeps the edited east entrance intact",()=>{
  const post=(x,y,X,Y,t)=>({kind:"bstone",t,coords:[[x,y],[X,Y]]});
  const glass=(a,b,c,d)=>({kind:"glass",foyerPane:true,t:.045,z0:.03,h:2.78,
    coords:[[37.876+a,b],[37.876+c,d]]});
  const frame=[
    glass(4.78,6.443,4.78,8.703),glass(4.78,8.703,5.8,8.703),
    glass(7.30,8.703,8.34,8.703),glass(8.34,8.703,9.40,8.703),
    post(43.546,8.720,43.309,8.722,.15),post(43.413,8.557,43.414,8.825,.15),
    post(43.473,8.587,43.478,8.823,.1),post(43.355,8.582,43.349,8.828,.1)];
  const run=a=>passagePlan(a,[],q=>q,(x,y)=>[x,y]);
  const stock=structuredClone(frame);
  assert.deepEqual(run(stock).screens,[1]);
  assert.equal(stock.length,3);
  for(const f of [
    a=>a[0].coords[0][0]+=.114,
    a=>a[4].h=1.72,
    a=>a.push({kind:"wall",t:.12,coords:[[44.17,6.14],[44.21,10.17]]})
  ]){
    const input=structuredClone(frame);
    f(input);
    const snapshot=structuredClone(input);
    assert.deepEqual(run(input).screens,[]);
    assert.deepEqual(input,snapshot);
  }
});

test("timber doors on both sides of the foyer, stone bands and the continuous landing",()=>{
  const f=real.features.find(e=>e.id==="hon-int-1f");
  assert.equal(f.items.filter(e=>e.foyerStyle==="inlay").length,3);
  assert.ok(f.walls.some(w=>w.screenBay));
  assert.ok(f.walls.some(w=>w.stairLining && w.wins?.some(([l,r])=>l===2.59 && r===5.02)));
  const {doors}=buildMesh([f],{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
  const panels=doors.filter(d=>["honkanSideEast","honkanSideWest"].includes(d.hardware));
  assert.equal(panels.length,2);
  const world=real.world(),z=34.60,open=[0,0];
  world.setDyn((x,y,Z)=>roomDoorBlocked(panels,open,x,y,Z));
  for(const [i,d] of panels.entries()){
    const along=t=>[0,1].map(j=>(d.a[j]+d.b[j])/2+d.n[j]*t);
    assert.ok(d.timber && d.width>.89 && d.width<1.16);
    assert.ok(roomDoorBlocked(panels,open,...along(0),z));
    for(const side of [-1,1]){
      const [x,y]=along(.791*side);
      for(let j=0;j<19;j++)stepDoors(panels,open,{x,y,z},.04);
      assert.equal(open[i],1);
      const r=traverse(world,[along(.671*side),along(-.671*side)],z,.031);
      assert.ok(r.ok && Math.abs(r.z-z)<.002,JSON.stringify({door:d.hardware,side,r}));
      for(let j=0;j<34;j++)stepDoors(panels,open,null,.04);
      assert.ok(roomDoorBlocked(panels,open,...along(0),z));
    }
  }
});

test("white service doors beside the stairs open and close clear of the glazed pairs",()=>{
  const world=real.world(),z=34.60;
  const f=real.features.find(q=>q.id==="hon-int-1f");
  const {doors}=buildMesh([f],{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
  const panels=doors.filter(d=>d.hardware==="honkanStairDoor" || d.hardware==="honkanWestService" ||
    d.motif==="honkanScreen");
  assert.equal(panels.length,4);
  assert.ok(f.foyerStairs.find(r=>r.sign<0).board);
  const open=panels.map(()=>0);
  world.setDyn((x,y,Z)=>roomDoorBlocked(panels,open,x,y,Z));
  for(const [x,y,key] of [[10.649,-2.79,"honkanStairDoor"],[-10.633,-2.811,"honkanWestService"]]){
    const i=panels.findIndex(q=>q.hardware===key);
    assert.ok(Math.abs(panels[i].z1-z-1.961)<.002);
    const mid=foyerPoint(x,y),from=foyerPoint(x,-4.15),inside=foyerPoint(x,-1.91);
    const stop=()=>roomDoorBlocked(panels,open,...mid,z);
    assert.ok(stop());
    for(const [a,b] of [[from,inside],[inside,from]]){
      for(let j=0;j<18;j++)stepDoors(panels,open,{x:a[0],y:a[1],z},.04);
      assert.equal(open[i],1);
      assert.equal(open.filter(n=>n>.01).length,1);
      assert.ok(!stop());
      const r=traverse(world,[a,b],z,.035);
      assert.ok(r.ok && Math.abs(r.z-z)<.002,JSON.stringify({key,r}));
      for(let j=0;j<36;j++)stepDoors(panels,open,null,.04);
      assert.ok(stop());
    }
  }
});

test("the cloakroom keeps modified shelves, signs and counter furniture",()=>{
  const {features}=JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url)));
  const parsed=parseFeatures(features.filter(f=>f.id.startsWith("k70-")));
  const entry=a=>a.find(it=>it.id==="k70-int-1f");
  for(const [color,move,keep] of [[null,null,true],
    ["#92704b",it=>it.z0+=.17,false],["#8b6846",it=>it.coords[2][1]+=.000002,false],
    ["#45423a",it=>it.z1+=.021,false],["#dcd1b5",it=>it.coords[2][0]-=.000001,true],
    ["#62594b",it=>it.z0-=.004,true]]){
    const a=structuredClone(parsed),items=entry(a).items;
    const changed=items.find(q=>q.color===color);
    if(move)move(changed);
    const before=structuredClone(items);
    const scene=lobbyPlan(a,toXY,toLngLat,foldedScreenBays),floor=entry(scene);
    assert.deepEqual(items,before,"do not rewrite the source");
    assert.equal(floor.lobby.cloakroom,keep);
    assert.equal(floor.lobby.ticket,!move);
    if(move)assert.ok(floor.items.includes(changed));
    for(const c of ["#dcd1b5","#62594b"])
      assert.equal(floor.items.includes(items.find(it=>it.color===c)),!!move);
    assert.equal(floor.items.some(it=>it.part==="cloakHead"),keep);
    assert.equal(lobbyPlan(scene,toXY,toLngLat,foldedScreenBays),scene);
  }
});

test("the cloakroom has three clear shelf levels and a return route through its side door",()=>{
  const world=real.world();
  const parts=name=>hall.items.filter(i=>i.part===name);
  assert.equal(parts("cloakShelf").length,4);
  assert.equal(parts("cloakUpright").length,3);
  assert.ok(hall.lobby.ticket);
  const {st}=lobbyFrame(hall.hostRef,toXY);
  const approx=(n,d)=>assert.ok(Math.abs(n-d)<.002,[n,d].join(" vs "));
  for(const [i,item] of parts("cloakShelf").entries()){
    const [x,y]=st(toXY(item.coords[0])),[u,v]=st(toXY(item.coords[2]));
    approx(u-x,2.076);approx(y,132.742);approx(v-y,.218);
    approx(item.z0,.89+i*.481);approx(item.z1-item.z0,.034);
  }
  for(const [name,s,t,T,h,H] of [["intercom",7.049,131.726,132.231,1.119,1.777],
    ["switchboard",7.031,131.137,131.675,1.141,1.876],["panel",7.039,130.605,131.101,1.435,2.119]]){
    assert.equal(parts(name).length,1);
    const [p]=parts(name),[x,y]=st(toXY(p.coords[0])),[u,v]=st(toXY(p.coords[2]));
    approx(x,s);approx(y,t);approx(v,T);approx(u,7.137);approx(p.z0,h);approx(p.z1,H);
  }
  const {doors}=buildMesh([hall],{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
  const open=doors.map(()=>0);
  world.setDyn((x,y,z)=>roomDoorBlocked(doors,open,x,y,z));
  for(const [s,t] of [[5.46,132.8],[6.98,131.45],[5.55,130.31]])
    assert.ok(world.blocked(...K(s,t),34.35),"solid "+s+","+t);
  const path=[[3.39,132.2],[5.554,132.2],[5.554,131.184],[6.11,131.184]].map(a=>K(...a));
  let [x,y]=path[0],opened=false;
  // Approach from the side at 1.2 m from the door. Wait for the leaf
  // to finish opening towards the corridor before crossing its sweep.
  for(let j=0;j<16;j++)stepDoors(doors,open,{x,y,z:34.35},.04);
  for(const [a,b] of [...path.slice(1),...path.slice(0,-1).reverse()]){
    for(let i=Math.ceil(Math.hypot(x-a,y-b)/.067);i>0;i--){
      stepDoors(doors,open,{x,y,z:34.35},.04);
      opened||=open.some((v,j)=>v>.95 && doors[j].timber);
      const dx=(a-x)/i,dy=(b-y)/i;
      const q=world.move(x,y,34.35,dx,dy,{});
      assert.ok(Math.hypot(q.x-x-dx,q.y-y-dy)<.008,JSON.stringify({x,y,a,b}));
      x=q.x;y=q.y;
    }
  }
  assert.ok(opened);
});

test("the three rear doorways and the lower north door close, open, and pass in both directions",()=>{
  const world=real.world();
  const lower=real.features.find(f=>f.id==="k70-int-b1");
  const {doors}=buildMesh([hall,lower],{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
  const panels=doors.filter(d=>d.hardware==="auditoriumOak");
  assert.equal(panels.length,4);
  const open=panels.map(()=>0);
  world.setDyn((x,y,z)=>roomDoorBlocked(panels,open,x,y,z));
  for(const [i,d] of panels.entries()){
    const [cx,cy]=d.a.map((x,j)=>(x+d.b[j])/2);
    const at=t=>[cx+d.n[0]*t,cy+d.n[1]*t];
    const low=d.z0<32;
    const h=low ? 30.9 : 34.35;
    assert.ok(d.timber && d.width>=1.5);
    assert.ok(roomDoorBlocked(panels,open,cx,cy,h));
    let [x,y]=at(-1.4),z=h;
    for(let j=0;j<16;j++)stepDoors(panels,open,{x,y,z},.04);
    assert.equal(open[i],1);
    assert.equal(open.reduce((a,b)=>a+b),1);
    assert.ok(!roomDoorBlocked(panels,open,cx,cy,h));
    for (const t of [1.4,-1.4]) {
      const [a,b]=at(t);
      for(let j=44;j>0;j--){
        stepDoors(panels,open,{x,y,z},.04);
        const dx=(a-x)/j,dy=(b-y)/j;
        const q=world.move(x,y,z,dx,dy,{});
        assert.ok(q?.floor && Math.abs(q.floor.z-z)<.305 && Math.hypot(q.x-x-dx,q.y-y-dy)<.008,
          JSON.stringify({i,t,x,y,z,a,b}));
        x=q.x;y=q.y;z=q.floor.z;
      }
      assert.ok(Math.abs(z-(low && t>0 ? 30.6 : h))<.01);
    }
    for(let j=0;j<32;j++)stepDoors(panels,open,null,.04);
    assert.ok(roomDoorBlocked(panels,open,cx,cy,h));
  }
});

test("continuous walk from Honkan to both sides of the stage, moving doors included",()=>{
  const world=real.world();
  const doorFloors=real.features.filter(f=>f.type==="floor" &&
    ["hon-int-1f","hon-int-1f-ent","hon-int-2f","k70-int-1f","k70-int-hall-rear"].includes(f.id));
  const {doors}=buildMesh(doorFloors,{groundAt:real.groundAt,clip,trees:false,plantings:false,onlyInside:true});
  const open=doors.map(()=>0), seen=new Set();
  world.setDyn((x,y,z)=>roomDoorBlocked(doors,open,x,y,z));
  const entry=[[0,41.96],[0,-.58],[3.86,-.58],[3.86,-1.32],[6.55,-1.32],[6.55,-6.95],
    [14.88,-6.95],[14.88,.45],[12.87,.45],[12.87,-5.2]].map(a=>foyerPoint(...a));
  // The approach follows the actual raised strip, through the north
  // pair of glass doors. t=127.59 now lands on its southern jamb.
  const aisle=[[37.85,128.10],[3.45,128.10],[3.45,109.69],[-24.6,109.69],[3.45,109.69],[3.45,120.34],
    [.28,120.34],[-11.97,120.34],[-23.17,120.34],[-23.17,113.76],[-25.37,114.37],
    [-25.37,120.34],[-25.37,126.58],[-23.17,127.18],[-23.17,120.34],[-12.08,120.34],
    [.19,120.34],[3.45,120.34],[3.45,128.10],[12,128.10]].map(a=>K(...a));
  let [x,y]=entry[0], floor=world.floorBelow(x,y,34.57),ds=0;
  let maximum=-Infinity,minimum=Infinity;
  for(const [a,b] of [...entry.slice(1),...entry.slice(0,-1).reverse(),...aisle]){
    for(let i=Math.ceil(Math.hypot(x-a,y-b)/.08);i>0;i--){
      const dx=(a-x)/i,dy=(b-y)/i;
      stepDoors(doors,open,{x,y,z:floor.z},.04);
      for(let k=0;k<open.length;k++)if(open[k]>.95)seen.add(doors[k]);
      const q=world.move(x,y,floor.z,dx,dy,{deck:floor.deck});
      assert.ok(q?.floor && Math.abs(q.floor.z-floor.z)<.26 && Math.hypot(q.x-x-dx,q.y-y-dy)<.008,
        JSON.stringify({x,y,z:floor.z,a,b,ds}));
      ds+=Math.hypot(x-q.x,y-q.y);x=q.x;y=q.y;floor=q.floor;
      maximum=Math.max(maximum,floor.z);minimum=Math.min(minimum,floor.z);
    }
    if(a===aisle[11][0])assert.ok(Math.abs(floor.z-30.75)<.01);
  }
  assert.ok([...seen].some(d=>d.timber) && [...seen].some(d=>d.hardware==="bronzeDiagonal"));
  assert.ok(Math.abs(maximum-38.60)<.01 && Math.abs(minimum-29.8)<.01);
  assert.ok(Math.abs(floor.z-34.3)<.03 && ds>335);
});
