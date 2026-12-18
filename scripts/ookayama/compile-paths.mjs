// node scripts/ookayama/compile-paths.mjs [--check]
// Compile the reviewed paths against the same geometry as the walking player.
import {sourceFootpaths,footpaths,NAV_SPOTS} from "../../campus-sns/campusFootpaths.js";
import {computeRoute} from "../../campus-sns/hooks/useNavigation.js";
import {detour} from "./local-detour.mjs";
import {toXY} from "../../campus-sns/campusCoordinates.js";
import * as plan from "./path-plan.mjs";
import {sampleSite} from "./ground-test.mjs";
import {traverse} from "./traverse.mjs";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const destination=new URL("../../campus-sns/campusFootpaths.json",import.meta.url);
const m = Math, len = (a,b) => m.hypot(a[0]-b[0],a[1]-b[1]);
const site = await sampleSite();
const w = site.world();
const round = p => p.map(n => +n.toFixed(2));
const floors=new Map();
const zAt = p => floors.get(p) ?? w.pavedHeight(...p) ?? site.at(...p);
const free = p => {
  const f = w.floorBelow(...p,zAt(p)+.26);
  return !!f && !w.blocked(...p,f.z);
};
const travel = (points,step=.155) => traverse(w,points,zAt(points[0]),step);
const both = (p,q,vs=[]) => travel([p,...vs,q]).ok && travel([q,...vs.toReversed(),p]).ok;
const raw = sourceFootpaths();
const coords = Object.fromEntries(Object.entries(raw.nodes).map(([id,{lng,lat}])=>[id,toXY([lng,lat])]));
for (const [id,[,x,y]] of Object.entries(plan.approaches)) coords[id]=[x,y];
const anchors = {...plan.anchors}, via = {...plan.via}, steps = new Set(plan.steps);
const skipped = new Set(plan.skip);
const ways = new Map(raw.ways);
for (const k of plan.skip) {
  if (!ways.delete(k)) throw Error("Stale omission "+k);
}
for (const k of plan.links) {
  if (ways.has(k)) throw Error("Duplicate "+k);
  ways.set(k,false);
}
for (const k of [...Object.keys(via),...steps]) if(!ways.has(k)) throw Error("Missing link "+k);
const xy = id => anchors[id] || coords[id];
for(const [id,z] of Object.entries(plan.levels))floors.set(xy(id),z);
const neighbors = {};
const legs = [];
for(const [k,stair] of ways) {
  const [a,b] = k.split("/");
  if (!xy(a)||!xy(b)) throw Error("No endpoints "+k);
  (neighbors[a] ??= []).push(b);
  (neighbors[b] ??= []).push(a);
  legs.push({k,a,b,stair});
}
const trace = leg => [xy(leg.a),...(via[leg.k] || []),xy(leg.b)];
// A walk on the wrong half-landing is a failure even if no wall
// stopped the capsule. Only compare levels with a known destination.
const reaches = (r,id) => r.ok && (plan.levels[id]==null || m.abs(r.z-plan.levels[id])<.31);
const short = (r,id) => !r.ok ? r.cause[0]+"@"+round([r.x,r.y,r.z]) :
  reaches(r,id) ? "ok" : "floor "+r.z.toFixed(3)+" expected "+plan.levels[id];
function verify(){
  const stairDecks = new Set(site.features.filter(f=>f.type==="stairs"||(f.type==="bridge"&&f.steps)).map(f=>f.id));
  const fail=[];
  for(const leg of legs){
    const {k,a,b,stair} = leg;
    const pts=trace(leg),f=travel(pts),r=travel(pts.toReversed());
    if(!reaches(f,b) || !reaches(r,a)){
      fail.push(k);
      console.error(k,round(xy(a)),round(xy(b)),short(f,b),short(r,a));
      continue;
    }
    const landing=plan.levelLandings[k];
    const level=landing && !f.risers.length && !r.risers.length && Math.max(f.maxStep,r.maxStep)<.035;
    if(!stair && [...f.onDeck,...r.onDeck].some(id=>stairDecks.has(id) && !(level && id===landing)))steps.add(k);
  }
  assert.equal(fail.length,0,"Do not publish obstructed legs");
  console.log(legs.length,"walkable links,",Object.keys(anchors).length,"adjusted anchors");
}
// Resolve a waypoint caught by a post, a kerb, or a building shell.
// Only move junctions within a few metres of the drawn path. Prefer
// candidates with several direct approaches. A destination in a solid
// building stops on the near side of that same wall.
function fixEndpoints() {
  const directions = Array.from({length:24},(_,i)=>[m.cos(i*m.PI/12),m.sin(i*m.PI/12)]);
  function snap(id) {
    const p=xy(id);
    if(free(p) || plan.anchors[id])return;
    const ns=neighbors[id].map(xy).filter(free);
    let best=null, score=-Infinity;
    for(let r=.45;r<=4.25;r+=.45){
      if(score>=ns.length*2.5-r)break;
      for(const [dx,dy] of directions){
        const q=round([p[0]+r*dx,p[1]+r*dy]);
        if(!free(q))continue;
        let value=-r;
        for (const v of ns) {
          const L=len(q,v);
          if(L<.28) {value-=4;continue;}
          const t=m.min(1,2.6/L);
          const s=[q[0]+(v[0]-q[0])*t,q[1]+(v[1]-q[1])*t];
          if(travel([q,s]).ok)value+=2.5;
        }
        if(value>score){best=q;score=value;}
      }
    }
    if(best)anchors[id]=best;
  }
  const live=Object.keys(neighbors);
  for(const id of live)if(neighbors[id].length>1) snap(id);
  for(const id of live){
    if(neighbors[id].length!==1 || plan.anchors[id])continue;
    const from=neighbors[id][0],p=xy(from),q=xy(id);
    if(via[id+"/"+from]||via[from+"/"+id])continue;
    if(id.startsWith("wp_")){snap(id);continue;}
    const t=travel([p,q]);
    if(t.ok && free(q))continue;
    const L=len(p,q);
    if(t.cause!=="start" && t.distance>=1.1 && (!free(q) || L-t.distance<2.2)) {
      const k=(t.distance-.55)/L;
      const foot=round([p[0]+k*(q[0]-p[0]),p[1]+k*(q[1]-p[1])]);
      if(free(foot) && both(p,foot))anchors[id]=foot;
    }
    if(!anchors[id])snap(id);
  }
}

// Write a sparse review. No raster, source photograph or route-search
// implementation is shipped with the walking network.
function serialize() {
  const data={anchors:{},via:{},skip:[...skipped].sort(),links:plan.links.filter(k=>!skipped.has(k)),steps:[...steps].filter(k=>!skipped.has(k)).sort()};
  data.levels=plan.levels;
  data.approaches=plan.approaches;
  const graph=footpaths(data);
  for(const {id} of NAV_SPOTS)if(id!=="eki"){
    assert(computeRoute(graph,{origin:"eki",destination:id}),"Unreachable: "+id);
  }
  for(const id of Object.keys(anchors).sort())data.anchors[id]=[...anchors[id],...round(coords[id])];
  for (const k of Object.keys(via).sort())if(!skipped.has(k))data.via[k]=via[k];
  const json=JSON.stringify(data,null,2).replace(/\[\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)(?:\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?))?\s*\]/g,
    (_,a,b,c,d)=>"["+a+","+b+(c?","+c+","+d:"")+"]");
  if(process.argv.includes("--check"))assert.equal(readFileSync(destination,"utf8").replaceAll("\r",""),json+"\n");
  else writeFileSync(destination,json+"\n");
}
function repair(){
  const context={w,zAt,both};
  let repaired=0;
  for(const leg of legs){
    const {k,a,b}=leg;
    if(via[k])continue;
    const p=xy(a),q=xy(b);
    if(!free(p)||!free(q)||both(p,q))continue;
    const bends=detour(p,q,context) || detour(p,q,{...context,pitch:.31,limit:3.4});
    if(!bends?.length)continue;
    via[k]=bends;
    repaired++;
  }
  console.log("Repaired",repaired,"chords.");
}
fixEndpoints();
repair();
verify();
serialize();
