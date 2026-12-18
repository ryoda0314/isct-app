import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { detailView, parseFeatures, toLngLat, toXY } from "../campus-sns/campus3dFeatures.js";
import { deckPoint, promenadePlan } from "../campus-sns/campus3dPromenadePlan.js";
import { buildVeg } from "../campus-sns/campus3dVeg.js";
import { groundAt, walkingWorld } from "./campus-test-walking-world.mjs";
import { treeSeason } from "../campus-sns/campus3dEnv.js";
import { MarketModel } from "../campus-sns/campus3dMarketGeometry.js";
import { cribFixtures } from "../campus-sns/campus3dCribFixtures.js";
import { promenadeFixtures } from "../campus-sns/campus3dPromenadeFixtures.js";
import { campusFixtures } from "../campus-sns/campus3dLamps.js";

const root=new URL("../public/",import.meta.url);
const raw=parseFeatures(JSON.parse(readFileSync(new URL("map-3d/features.json",root))));
const features=detailView(raw);
const get=id=>features.find(f=>f.id===id);
const posts=features.filter(f=>f.westLanePost).sort((a,b)=>a.westLanePost-b.westLanePost);
const close=(x,y,eps=.002)=>assert.ok(Math.abs(x-y)<eps,`${x} differs from ${y}`);
const xy=(a,o)=>deckPoint(a,o);

test("West 1 and 9 survey controls stay editable",()=>{
  const blocks=raw.filter(f=>f.id.startsWith("film-crib-bay-n"));
  assert.equal(blocks.length,11);
  assert.ok(blocks.every(f=>f.streetFixture==="retainingCells"));
  assert.equal(features.filter(f=>f.id.startsWith("film-crib-bay-n") && f.streetFixture?.startsWith("laneShelf")).length,11);
  assert.equal(get("film-crib-bay-s1").streetFixture,"laneShelfBack");
  assert.equal(features.filter(f=>f.streetFixture==="laneTallBay").length,3);
  assert.equal(features.filter(f=>f.streetFixture==="laneMiddleBay").length,4);
  assert.equal(raw.filter(f=>f.lanePost || f.laneGuard || f.westChecks).length,0);
  const edits={
    "w9-stair-se":{width:2.22},"w9-rail-se":{height:.77},"rd-h-lawn-tree-2":{height:12.1},
    "rd-h-road-bollard-8":{height:.51}
  };
  const revised=raw.map(f=>edits[f.id]?{...f,...edits[f.id]}:f);
  const view=promenadePlan(revised);
  assert.ok(!view.some(f=>f.lanePost || f.laneGuard || f.westStairSide));
  for(const id of Object.keys(edits))
    assert.deepEqual(view.find(f=>f.id===id),revised.find(f=>f.id===id));
});

test("the upper road has 22 domed posts, a three-bar guard and four fixed lamps across two levels",()=>{
  assert.equal(posts.length,22);
  assert.ok(posts.every((f,i)=>f.streetFixture==="lanePost" && f.westLanePost===i+1));
  assert.equal(new Set(posts.map(f=>f.id)).size,22);
  for(let i=1;i<posts.length;i++){
    const [x,y]=toXY(posts[i-1].groundRef), [u,v]=toXY(posts[i].groundRef);
    const gap=Math.hypot(u-x,v-y);
    assert.ok(gap>1.75 && gap<2.18);
  }
  const rail=get("w9-rail-se");
  assert.equal(rail.coords.length,14);
  assert.equal(rail.bars,3);
  assert.equal(get("deck-lane-hatch").roadInset,"laneHatch");
  const lights=campusFixtures(features.filter(f=>/^deck-(lane-lamp|bank-light)-/.test(f.id)));
  assert.equal(lights.length,4);
  assert.equal(lights.filter(f=>f.h>4.8).length,2);
  assert.ok(lights.every(f=>Number.isFinite(f.x+f.y+f.glow) && f.r>6));
});

test("individual nosings grow wider without gaps and the lower road reaches the west entrance",()=>{
  const steps=[get("w1st-landing"),...Array.from({length:5},(_,i)=>get("w1st-fan-"+(i+1)))];
  let edge;
  for(const [i,f] of steps.entries()){
    assert.equal(f.westFan,i);
    if(edge)assert.deepEqual(f.coords.slice(6).reverse(),edge);
    edge=i?f.coords.slice(0,6):f.coords.slice(2,8);
    const [a,b]=edge.slice(2,4).map(toXY);
    close(Math.hypot(b[0]-a[0],b[1]-a[1]),2*(1.099+.128*i));
  }
  const road=get("film-west1-lower-lane");
  for(let i=2;i<=6;i++){
    const [x,y]=toXY(road.coords[i]),[u,v]=toXY(road.coords.at(-1-i));
    const width=Math.hypot(x-u,y-v);
    assert.ok(width>3.88 && width<4.34);
  }
  const shrubs=features.filter(t=>t.cribCanopy);
  assert.equal(shrubs.filter(t=>t.id.startsWith("film-crib-plant-")).length,34);
  assert.ok(buildVeg(shrubs,()=>23.89).shoots.groups.length>0);
});

test("both levels of detail give valid, finite outdoor hardware",()=>{
  for(const parts of [false,true]){
    for(const name of ["laneLamp","lanePost","lanePicket",...Object.keys(cribFixtures)]){
      const [,draw]=cribFixtures[name] || promenadeFixtures[name];
      const m=new MarketModel(parts);
      draw(m);
      const {vertices,indices}=m.finish();
      assert.ok(vertices.length>200 && vertices.every(Number.isFinite),name);
      assert.ok(indices.length>60 && indices.every(i=>i<vertices.length/10),name);
    }
  }
});

test("the tree recesses, kerb, seasonal windrows and matched tree shadows survive parsing",()=>{
  const trees=features.filter(t=>t.laneTree);
  assert.equal(trees.length,9);
  for(const id of ["deck-bank-kerb","deck-bank-bed","deck-bank-turn"]){
    const f=get(id);
    assert.equal(f.grade.length,f.coords.length);
    assert.ok(f.grade.every(Number.isFinite));
  }
  assert.equal(get("film-west1-lower-lane").grade.length,26);
  const props=[...trees,get("w9-rail-se"),get("w1st-planter-n"),get("deck-bank-bed")];
  const veg=buildVeg(props,()=>25.1);
  assert.equal(veg.trees,9);
  assert.equal(veg.shadows.length,9);
  for(const tree of veg.shadows){
    assert.ok(tree.limbs.length>5 && tree.crowns.length>22);
    assert.ok(tree.limbs.flat(2).every(Number.isFinite));
    assert.ok(tree.crowns.flat().every(Number.isFinite));
    close(treeSeason(tree,15).shade,0);
    close(treeSeason(tree,172).shade,1);
    const autumn=treeSeason(tree,320);
    assert.ok(autumn.leaf>0 && autumn.leaf<1 && autumn.litter>.1);
  }
  assert.equal(veg.shoots.groups.filter(g=>g.effect==="litter" && g.laneBed).length,3);
});

// The previous survey had two different floors at the bottom of the
// stairs. Exercise real collision and step selection, including terraces,
// rather than just comparing heights on the stair's centre line.
test("walk all ten stair traversals without snagging and stop on the correct side of each barrier",async()=>{
  const w=await walkingWorld(features);
  function walk(nodes,rise=.171) {
    let [x,y]=xy(...nodes[0]),floor=w.floorBelow(x,y,groundAt(toLngLat([x,y]))+.56);
    let count=0;
    for(const [a,o] of nodes.slice(1)){
      const [u,v]=xy(a,o),n=Math.ceil(Math.hypot(u-x,v-y)/.04);
      const dx=(u-x)/n,dy=(v-y)/n;
      for(let i=0;i<n;i++){
        const next=w.move(x,y,floor.z,dx,dy,{deck:floor.deck});
        assert.ok(!next.hit && next.floor,`unexpected obstacle towards ${a}, ${o} at ${x},${y}`);
        const height=Math.abs(next.floor.z-floor.z);
        assert.ok(height<=rise,`unexpected step ${height} m at ${x}, ${y}`);
        if(height>.112)count++;
        x=next.x; y=next.y; floor=next.floor;
      }
      close(x,u);close(y,v);
    }
    return count;
  }
  function bothWays(route){
    assert.equal(walk(route),26);
    assert.equal(walk(route.slice().reverse()),26);
  }
  for(const a of [24.27,32.68]){
    bothWays([[28.49,-83.04],[28.49,-78.13],[a,-78.13],
      [a,-76.59],[28.5,-76.59],[28.5,-68]]);
  }
  for(const o of [-78.21,-78.48,-78.74]){
    bothWays([[54.26,o],[68.31,o],[68.72,-78.055],[69.83,-77.26],[69.76,-74.15]]);
  }
  for(const o of [-71.2,-72.3,-73.1,-74.35])assert.equal(walk([[26.8,o],[69.4,o]],.06),0);
  for(const route of [
    [[1.665,-94.57],[1.826,-90.246],[2.85,-87.167],[5.72,-85.7]],
    [[5.72,-85.7],[8,-84],[14,-82.34],[18,-82.584],[21.26,-83.79],[48.61,-83.89],[54.05,-81.47]],
    [[5.72,-83.36],[8.5,-82.73],[12.21,-81.73],[14.72,-81.35],[17.93,-80.841]],
    [[7.52,-74.79],[15.84,-74.73],[24.52,-74.25]],
    [[26.57,-85.86],[33.31,-85.86]]
  ]){
    walk(route);
    walk(route.slice().reverse());
  }
  // Start at street level and turn on the landing. Spawning directly
  // on its DEM starts 98 cm below the granite and tests the wrong floor.
  const fan=[[25.12,-82.1],[27.923,-79.644],[28.481,-78.26],[29.062,-79.644],[31.86,-82.1]];
  assert.equal(walk(fan),12);
  assert.equal(walk(fan.slice().reverse()),12);
  // Cutting the corner more sharply would put the avatar's shoulder
  // through the edge of the tiled parapet.
  for(const a of [27.51,29.449])assert.ok(w.blocked(...xy(a,-79.33),24.9));
  // Approach each rail at intervals shorter than the avatar's diameter.
  // A hedge must not become an intermediate floor over the barrier.
  for(const [lo,hi] of [[5.43,26.81],[30.48,68.06]]){
    for(let a=lo;a<=hi;a+=.223){
      let [x,y]=xy(a,-73.35),floor=w.floorBelow(x,y,groundAt(toLngLat([x,y]))+.56);
      const [u,v]=xy(a,-81.2),dx=(u-x)/68,dy=(v-y)/68;
      let hit=false;
      for(let i=0;i<68;i++){
        const next=w.move(x,y,floor.z,dx,dy,{deck:floor.deck});
        assert.ok(next.floor && Math.abs(next.floor.z-floor.z)<.25,`guard drop at ${a}`);
        if(next.hit){hit=true;break;}
        x=next.x;y=next.y;floor=next.floor;
      }
      assert.ok(hit,`missing guard near ${a}`);
    }
  }
  for(const a of [36.53,40.36,55.4])walk([[a,-68],[a,-74.68]],.06);
  const stop=(a,o)=>{
    const p=xy(a,o);
    assert.ok(w.blocked(...p,groundAt(toLngLat(p))));
  };
  stop(40.36,-75.35);
  stop(53.77,-65.23);
  stop(49.26,-66.35);
  stop(29.8,-74.99);
  for(const f of posts){
    const [x,y]=toXY(f.groundRef),z=groundAt(f.groundRef);
    assert.ok(w.blocked(x,y,z),f.id);
    assert.ok(!w.surfacesAt(x,y).some(s=>Math.abs(s.z-z-f.height)<.025),f.id);
  }
});
