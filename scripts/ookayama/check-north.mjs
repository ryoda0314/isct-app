// Companion to check-walks.mjs. Test both branches of the garden walk
// (a shortest path will normally skip one), the rail and the new school.
import assert from "node:assert/strict";
import {sampleSite} from "./ground-test.mjs";
import {traverse} from "./traverse.mjs";
import {toXY} from "../../campus-sns/campusCoordinates.js";
import {ringDirection,wallFrame} from "../../campus-sns/campus3dEnvelope.js";
import {WALK_VIEWS,linkedTour,tourLink,walkingLanding} from "../../campus-sns/campus3dScenery.js";
import {navGraph,computeRoute,NAV_SPOTS} from "../../campus-sns/hooks/useNavigation.js";
import {gardenSpots} from "../../campus-sns/campusGardenPaths.js";
import {destinationScore,normalizeDestination} from "../../campus-sns/navDestinations.js";

const {features,at,world}=await sampleSite({detail:process.argv.includes("--inside")});
const scene=world(),graph=navGraph();
const xy=id=>toXY([graph.nodes[id].lng,graph.nodes[id].lat]);
const fence=features.find(f=>f.id==="oky-land-pond-rail").coords.map(toXY);
assert.deepEqual(fence[0],fence.at(-1));
for(let i=1;i<fence.length;i++){
  const [x,y]=fence[i].map((v,k)=>(v+fence[i-1][k])*.5);
  assert.ok(scene.blocked(x,y,at(x,y)),"Missing guard at edge "+i);
}
const school=features.filter(f=>f.schoolSite);
assert.deepEqual(school.map(f=>f.schoolSite).sort(),["a","arena","b","link","over","workshop"]);
assert.equal(features.find(q=>/緑が丘[12１２]号館/.test(q.name))?.id,undefined);
const doors=features.filter(f=>f.serviceBlock);
assert.equal(doors.find(f=>f.id==="ave-east-workshop")?.name,"郵便仕分室");
assert.equal(doors.find(f=>f.id==="oky-b-mono")?.name,"印刷室");
assert.equal(doors.find(f=>f.id==="oky-b-aux-98")?.name,"大岡山東3号倉庫");
let count=0;
function walk(points,label,z){
  const [x,y]=points[0],base=z??scene.pavedHeight(x,y)??at(x,y);
  const run=traverse(scene,points,base,.086);
  assert.ok(run.ok,label+" "+run.cause+" "+run.x+","+run.y);
  count++;
  return run;
}
// Walk down and up the centre, the railway-side strip, and both edges.
// A passing centreline alone missed the post at the upper bend.
const slope=features.find(f=>f.id==="oky-land-romance").coords.map(toXY);
const axis=slope.slice(0,9).map(([x,y],i)=>[(x+slope[17-i][0])/2,(y+slope[17-i][1])/2]);
for(const offset of [0,1.98,2.35,2.481,-1.393]){
  const path=axis.map(([x,y],i)=>{
    const [a,b]=axis[Math.max(0,i-1)],[c,d]=axis[Math.min(8,i+1)],len=Math.hypot(c-a,d-b);
    return [x+offset*(d-b)/len,y-offset*(c-a)/len];
  });
  for(const track of [path,path.toReversed()]){
    const run=walk(track,"ロマンス坂 "+offset);
    assert.ok(run.distance>190 && run.maxStep<.16);
  }
}
const north=new Set(["wp_mmbpbkvu","wp_mmbpc8kq","wp_mmaohx4j","wp_mmaoxjzd",...gardenSpots.map(s=>s.id)]);
for(const key in graph.nodes)if(key.startsWith("garden_"))north.add(key);
for(const key of north)for(const {to} of graph.adj[key]||[]){
  if(north.has(to))walk([xy(key),xy(to)],key+" → "+to);
}
for(const place of gardenSpots){
  const filter=normalizeDestination(place.label);
  const [top]=NAV_SPOTS.map(s=>[s.id,destinationScore(s,filter)]).sort((a,b)=>b[1]-a[1]);
  assert.equal(top[0],place.id);
  for(const [origin,destination] of [[place.id,"eki"],["eki",place.id]]) {
    assert.ok(computeRoute(graph,{origin,destination})?.coords?.length,place.id);
  }
}
for(const id of ["pond","pondNorth","wagener","northCourts","mailroom","greenSchool","greenArena","northMain","northLabs","officeLane","eastOne","eastTwo"]){
  const stop=WALK_VIEWS.find(q=>q.id===id);
  const url=tourLink("http://localhost/?gps=1#navi",stop,{mode:"set",time:Date.UTC(2026,9,20,5,15)});
  const route=linkedTour(new URL(url).search).tour;
  assert.equal(route.id,id);
  assert.equal(route.to,stop.to);
  const [x,y,yaw]=route.walk,a=yaw*Math.PI/180;
  walk([[x,y],[x+2.45*Math.sin(a),y+2.45*Math.cos(a)]],id);
}
// Ensure the bridge deck stays a separate floor even with the new
// timber rail mesh and the low stems along the riverbed.
const part=id=>features.find(f=>f.id==="oky-land-"+id);
const path=id=>part(id).coords.map(toXY);
const reference=at(...toXY(part("nomi-bridge").groundRef));
assert.equal(part("nomi-bridge").nomiRail,"timber");
assert.equal(part("south-crossing").nomiRail,"road");
assert.equal(features.filter(f=>f.nomiLights).flatMap(f=>f.nomiLights.flatMap(q=>q.heads)).length,14);
const lower=path("nomi-stripe");
const lanes=[
  lower.slice(1,-1),
  lower.slice(1,-1).map(([x,y])=>[x-1.552,y-.211]),
  lower.filter(([,y])=>y>265&&y<424).map(([x,y])=>[x+2.711,y+.436])
];
for(const lane of lanes)for(const points of [lane,lane.toReversed()]){
  const run=walk(points,"Lower greenway",at(...points[0]));
  assert.equal(run.onDeck.length,0);
}
const high=["bridge-rise","nomi-bridge","bridge-down-1","bridge-rest","bridge-down-2"].flatMap((id,i)=>path(id).slice(i?1:0));
const road=path("south-crossing");
for(const [p,z,id] of [[high,5.28,"nomi-bridge"],[road,1.41,"south-crossing"]]){
  for(const pts of [p,p.toReversed()]){
    const run=walk(pts,id,reference+z);
    assert.ok(run.maxStep<.251 && run.onDeck.includes("oky-land-"+id));
  }
}
for(const id of ["nomiWalk","nomiDeck","todoroki"]){
  const stop=WALK_VIEWS.find(q=>q.id===id);
  const url=tourLink("http://localhost/#navi",stop,{mode:"now"});
  const tour=linkedTour(new URL(url).search).tour;
  const [x,y,yaw]=tour.walk,a=yaw*Math.PI/180;
  const landing=walkingLanding(tour,scene,features);
  assert.equal(tour.to,stop.to);
  assert.ok(landing&&Math.abs(landing.z-(stop.bridgeId?reference+5.28:at(x,y)))<.21,id);
  if(stop.bridgeId)assert.equal(landing.deck?.f?.id,stop.bridgeId);
  walk([[x,y],[x+2.45*Math.sin(a),y+2.45*Math.cos(a)]],id,landing.z);
  assert.ok(computeRoute(graph,{origin:"eki",destination:tour.to})?.coords?.length);
}
const p=school.find(f=>f.schoolSite==="arena").coords.map(toXY);
const wall=wallFrame(null,p[2],p[3],ringDirection(p),0);
const approach=[[21.816,5.911],[21.816,1.15],[24.217,.951]].map(q=>wall.at(...q));
// The landing is a deck. A new walk at terrain height would start below
// it. Keep the actual arrival level and verify the treads in both directions.
const up=walk(approach,"Arena stairs up");
const down=walk(approach.toReversed(),"Arena stairs down",up.z);
for(const run of [up,down]){
  assert.ok(run.onDeck.includes("oky-school-deck"));
  assert.ok(run.onDeck.includes("oky-school-steps"));
  assert.ok(run.maxStep<.245);
}
console.log(count,"walks,",fence.length-1,"fence edges,",school.length,"school parts,",doors.length,"service buildings");
