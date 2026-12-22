import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {BASEMAP} from "../campus-sns/campusBasemapData.js";
import {parseFeatures, pointInRing, replacedBuildings, toXY} from "../campus-sns/campus3dFeatures.js";
import {clockHands, lightMatrix, sunFrame} from "../campus-sns/campus3dSun.js";
import {prepareHonkanRoofs, honkanRooftop} from "../campus-sns/campus3dHonkanRoofs.js";
import {southSixShell, southSixRoof, southSixFront} from "../campus-sns/campus3dSouthSix.js";
import {buildingTargets, closestShell} from "../campus-sns/campus3dPick.js";
import {indexSurface, indexWood} from "../campus-sns/campus3dIndex.js";
import {raycastMesh} from "../campus-sns/campus3dDebug.js";
import {pavingCoverage,pavePages} from "../campus-sns/campus3dPaverShade.js";
import {groundCasters,projectBlock} from "../campus-sns/campus3dTreeShade.js";
import {detailView,toLngLat} from "../campus-sns/campus3dFeatures.js";
import {tuneTerrainPool} from "../campus-sns/campus3dTerrainPool.js";

const features=parseFeatures(JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url))));
const near=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<=tol,`${a} is not within ${tol} of ${b}`);

test("terrain has room for the 39-tile I1 view within the old GPU budget",()=>{
  class Pool {
    constructor(ctx,limit,width){
      this._context=ctx; this._size=limit; this._tileSize=width;
      this._objects=[];
    }
    _createObject(){
      return this._context.createRenderbuffer(1,this._tileSize,this._tileSize);
    }
    destruct(){this.dead=true;}
  }
  const ctx={gl:{DEPTH_STENCIL:1},createRenderbuffer:(f,w,h)=>({f,w,h})};
  const seen=new Set();
  for(const lite of [false,true]){
    const old=new Pool(ctx,30,1024),rtt={pool:old};
    let freed=0;
    const tr={qualityFactor:2,tileManager:{tileSize:512,freeRtt(){assert.ok(!old.dead);freed++;}}};
    tuneTerrainPool(tr,rtt,lite);
    const {pool}=rtt,size=lite?512:1024;
    assert.equal(pool._tileSize,size);
    assert.ok(old.dead && freed===1);
    assert.equal(tr.qualityFactor,lite?1:2);
    assert.ok(pool._size>=39 && pool._size+1<=60);
    const rb=pool._createObject();
    assert.deepEqual(rb,{f:1,w:size,h:size});
    assert.equal(pool._createObject(),rb);
    assert.notEqual(ctx.createRenderbuffer(1,size,size),rb);
    assert.notEqual(pool._context.createRenderbuffer(2,size,size),rb);
    assert.notEqual(pool._context.createRenderbuffer(1,256,256),rb);
    assert.ok(!seen.has(rb));
    seen.add(rb);
    tuneTerrainPool(tr,rtt,lite);
    assert.equal(rtt.pool,pool);
  }
  // An unrecognised pool must leave the desktop map alone.
  const rtt={pool:{_context:ctx}};
  const before=rtt.pool;
  tuneTerrainPool({tileManager:{tileSize:512,freeRtt:assert.fail}},rtt,false);
  assert.equal(rtt.pool,before);
});

test("the tower follows the map clock in JST, including the hour hand between hours",()=>{
  const three=clockHands(Date.parse("2026-12-16T06:00:00Z"));
  [1,0,0,1].forEach((v,i)=>near(three[i],v));
  const ten=clockHands(Date.parse("2026-04-02T01:30:44Z"));
  [-Math.SQRT1_2,Math.SQRT1_2,0,-1].forEach((v,i)=>near(ten[i],v));
});

test("east light casts west, and the depth pass agrees with the ground on a shadow line",()=>{
  for (const azimuth of [0, 90, 147, 180, 270]) {
    const s=sunFrame({sun:{elevation:46,azimuth}});
    const M=lightMatrix(s,.024,.026);
    const project=(x,y,z)=>[0,1,2].map(i=>M[i]*x*.024-M[i+4]*y*.026+M[i+8]*z+M[i+12]);
    const roof=project(30,12,53);
    const ground=project(30+s.dx*19,12+s.dy*19,34);
    near(roof[0],ground[0]);near(roof[1],ground[1]);
    assert.ok(roof[2]<ground[2]);
    if (azimuth===90)assert.ok(s.dx<0 && Math.abs(s.dy)<1e-6);
    if (azimuth===180)assert.ok(s.dy>0 && Math.abs(s.dx)<1e-6);
  }
  assert.equal(sunFrame({sun:{elevation:-11,azimuth:270}}).strength,0);
  assert.ok(sunFrame({sun:{elevation:48,azimuth:188},weather:{cloud:1}}).strength<.15);
});

test("every raised paver has a distinct mapped tile, including negative coordinates and future extensions",()=>{
  const view=detailView(features);
  // Test each footprint at the original 16 m resolution. The expanded
  // route now spans more than the 255 pages available in a single atlas.
  // Demand the original span whenever the union fits and allow just the
  // first larger span when it does not. Check both page tables below.
  const fullResolution=new Set();
  for(const feature of view){
    if(!feature.paving)continue;
    const footprint=pavingCoverage([feature]);
    assert.equal(footprint.span,16,feature.id);
    for(const [x,y] of footprint.cells)fullResolution.add(x+","+y);
  }
  const c=pavingCoverage(view);
  assert.equal(c.span,fullResolution.size<=255?16:17);
  assert.equal(new Set(c.cells.map(([x,y])=>x+","+y)).size,c.cells.length);
  assert.ok(c.cells.length>150 && c.cells.length<256);
  for(const lite of [true,false]) {
    const {data,size,pitch,x0,y0}=pavePages(c,lite);
    assert.equal(size,lite?1024:2048);
    assert.equal(size,pitch*16);
    for(let i=0;i<c.cells.length;i++) {
      const [x,y]=c.cells[i];
      assert.ok(x+x0>=0 && x+x0<64 && y+y0>=0 && y+y0<64);
      assert.equal(data[x+x0+(y+y0)*size],i+1);
    }
    for(const f of view) {
      if(f.terrainOnly || !f.paving || !(f.grade || f.pavingHost || f.stoneLip || f.boards || f.type==="bridge"))continue;
      for(const [x,y] of f.coords.map(toXY)) {
        const page=data[Math.floor(x/c.span)+x0+(Math.floor(y/c.span)+y0)*size];
        assert.ok(page>0 && page<=255,f.id);
      }
    }
  }
  const big=pavingCoverage([{paving:"test",grade:[0,0,0],coords:[[-900,-960],[760,771],[21,348]].map(toLngLat)}]);
  assert.ok(big.span>16 && big.cells.length>0 && big.cells.length<=255);
  assert.ok(big.cells.every(([x,y])=>x+big.x0>=0 && x+big.x0<64 && y+big.y0>=0 && y+big.y0<64));
  const south=pavingCoverage([{paving:"campusAsphalt",grade:[0,0,0],
    coords:[[59,-520],[62,-520],[59,-509]].map(toLngLat)}]);
  assert.equal(south.span,16);
  assert.ok(south.y0>32 && south.cells.some(([,y])=>y===-33));
});

test("slanted streets reserve their full shadow footprint without using the empty corners",()=>{
  const quad=[[-83,-75],[-78,-81],[136,128],[131,134]];
  const road=pavingCoverage([{type:"surface",paving:"walkBond",grade:quad.map(()=>31),coords:quad.map(toLngLat)}]);
  const contains=(c,x,y)=>c.cells.some(([i,j])=>i===Math.floor(x/c.span) && j===Math.floor(y/c.span));
  assert.equal(road.span,16);
  assert.ok(!contains(road,-77,111) && !contains(road,113,-70));
  for(let step=0;step<=400;step++){
    const t=step/400;
    for(const cross of [.01,.25,.5,.75,.99]){
      assert.ok(contains(road,-83+214*t+5*cross,-75+209*t-6*cross));
    }
  }
  const slab=[[-69,-69],[-69,69],[69,69],[69,-69]];
  const deck=pavingCoverage([{type:"surface",paving:"walkBond",grade:[31,31,31,31],coords:slab.map(toLngLat)}]);
  assert.ok(contains(deck,1,1) && contains(deck,64,-66));
  const bridge=pavingCoverage([{type:"bridge",paving:"walkBond",width:4,
    coords:[[15,-47],[15,48],[42,58]].map(toLngLat)}]);
  assert.ok(contains(bridge,16.8,-18) && contains(bridge,13.2,12));
});

test("the station canopy has a separate overhang shadow, allowing low sunlight underneath",()=>{
  const station=detailView(features).find(f=>f.stationApron);
  const blocks=groundCasters([station]);
  const roof=blocks.find(f=>f.suspended);
  assert.ok(roof && roof.base>4 && roof.heights.every(z=>z>roof.base));
  const projection=projectBlock(roof,1,.25);
  near(projection.toe[0][0]-roof.xy[0][0],roof.base);
  near(projection.cap[0][1]-roof.xy[0][1],roof.heights[0]*.25);
  assert.ok(projection.covered);
});

test("each main building plant row and solar frame sits over its roof, clear of the courts",()=>{
  const all=features.filter(f=>f.id.startsWith("hon-"));
  const transform=prepareHonkanRoofs(all);
  const blocks=all.filter(f=>f.type==="building"&&f.material==="tile").map(transform);
  const solids=blocks.filter(f=>f.honRims);
  const profiles=blocks.map(f=>[f.coords.map(toXY),f.height]);
  const top=solids.find(f=>f.id==="hon-tower-top");
  near(33.88+top.height,71.8);
  let n=0;
  for(const f of solids) {
    const ring=f.coords.map(toXY);
    honkanRooftop(null,f,ring,33.88,null,0,(r,lo,hi)=>{
      assert.ok(hi>lo && r.length===4 && r.flat().every(Number.isFinite));
      if(!f.honEquipment || Math.abs(hi-(33.88+f.honTop))<1e-6)return;
      n++;
      for(let i=0;i<5;i++)for(let j=0;j<5;j++) {
        const q=r[0].map((x,k)=>x+(r[1][k]-x)*(i+.5)/5+(r[3][k]-x)*(j+.5)/5);
        assert.ok(profiles.some(([p,h])=>pointInRing(...q,p)&&Math.abs(h+33.88-lo)<.025),
          f.id+" unsupported at "+q+" / "+lo);
      }
    });
  }
  assert.ok(n>80 && solids.length>=40);
});

test("S6 retains the editor footprint and adds two doors and solid roof plant without intersecting the street",()=>{
  const f=features.find(f=>f.id==="s6-main");
  const ground=30.825, ring=f.coords.map(toXY);
  const source=JSON.stringify(f);
  const m={quad(){},quadColors(){}};
  const shell=southSixShell(f,ground);
  assert.equal(shell.coords,f.coords);
  near(shell.height+ground,44.94);
  const front=southSixFront(m,shell,ring,ground,0);
  assert.equal(front.windows.filter(w=>w.kind==="glassdoor").length,2);
  assert.equal(front.letters.filter(l=>l.text==="S6").length,2);
  let boxes=0;
  southSixRoof(null,shell,ring,ground,0,(r,lo,hi)=>{
    assert.ok(hi>lo&&lo>=44.94-1e-6);
    const center=r.reduce((p,q)=>[p[0]+q[0]/4,p[1]+q[1]/4],[0,0]);
    assert.ok(pointInRing(...center,ring));boxes++;
  });
  assert.ok(boxes>90);
  assert.equal(JSON.stringify(f),source);
  const edited={...f,height:f.height+3};
  assert.equal(southSixShell(edited,ground),edited);
});

test("all geocoded roofs can be selected including the wings and the face of the tower",()=>{
  const buildings=BASEMAP.buildings;
  const mapped=replacedBuildings(features,buildings);
  const spots=new Map();
  for(const [i,f]of mapped)if(buildings[i].s)spots.set(f.id,[buildings[i].s]);
  const targets=buildingTargets(features,buildings,spots,()=>27);
  let n=0;
  for(const b of buildings.filter(b=>b.s)) {
    const [x,y]=toXY([b.c[1],b.c[0]]);
    assert.equal(closestShell(targets,[x,y,127],[0,0,-1])?.spot,b.s,b.s);n++;
  }
  assert.ok(n>=81);
  assert.equal(closestShell(targets,[38,25,60],[0,-1,-.22])?.spot,"main");
  assert.equal(closestShell(targets,[38,25,60],[0,-1,-.22],1),null);
});

test("triangle order, seams, normals and debug picking survive indexing",()=>{
  const count=18000;
  const pos=new Float32Array(count*3),nrm=new Int8Array(count*3),col=new Uint8Array(count*4);
  for(let i=0;i<count;i++) {
    pos.set([[0,0,0],[1,0,0],[0,1,0]][i%3],i*3);
    col.set([i%4,50,120,i%7===2?217:222],i*4);
    nrm[i*3+2]=i%11===3?-127:127;
  }
  const before={count,pos,nrm,col}, after=indexSurface({...before});
  assert.equal(after.index.length,count);
  assert.ok(after.pos.byteLength+after.index.byteLength<pos.byteLength);
  for(const [key,w] of [["pos",3],["nrm",3],["col",4]]) {
    const decoded=new before[key].constructor(before[key].length);
    for(let i=0;i<count;i++)for(let k=0;k<w;k++)decoded[w*i+k]=after[key][w*after.index[i]+k];
    assert.deepEqual(decoded,before[key]);
  }
  const ray={o:[.213,.233,5],d:[0,0,-10]};
  const a=raycastMesh(before,ray),b=raycastMesh(after,ray);
  near(a.t,.5);assert.deepEqual(a,b);
  const words=new Uint32Array(count*7);
  for(let i=0;i<count;i++)for(let j=0;j<7;j++)words[i*7+j]=((i%125)*9875+j)>>>0;
  const wood=indexWood({count,buf:words.buffer});
  const compressed=new Uint32Array(wood.buf);
  assert.ok(wood.buf.byteLength+wood.index.byteLength<words.byteLength);
  for(let i=0;i<count;i++)for(let j=0;j<7;j++)assert.equal(compressed[7*wood.index[i]+j],words[7*i+j]);
});
