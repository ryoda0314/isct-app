// Run after editing roads, fixed structures, stairs, decks or geography.
// This is deliberately independent from the graph compiler's local check.
// --all also walks complete itineraries to and from every public stop.
import { sampleSite } from "./ground-test.mjs";
import { traverse } from "./traverse.mjs";
import { TOURS, WALK_VIEWS, walkingLanding } from "../../campus-sns/campus3dScenery.js";
import { floorG0 } from "../../campus-sns/campus3dInterior.js";
import { computeRoute, navGraph, NAV_SPOTS } from "../../campus-sns/hooks/useNavigation.js";
import { routePath } from "../../campus-sns/campus3dWalk.js";
import { arrivalView } from "../../campus-sns/campus3dArrival.js";

const full = process.argv.includes("--all");
const detailed = process.argv.includes("--inside");
const graph = navGraph();
const { world, at,features,groundAt } = await sampleSite({ detail: detailed });
const scene = world();
let failures = 0, walked = 0, samples = 0;
function problem(id, reason, xyz) {
  failures++;
  console.error(id, reason, xyz.map(v=>Number(v).toFixed(3)).join(" "));
}

for (const tour of WALK_VIEWS) {
  const {id,walk:[x,y,yaw]}=tour;
  const landing=walkingLanding(tour,scene,features,f=>floorG0(f,groundAt));
  if(!landing && (tour.floor||tour.bridgeId)){problem(id,"unresolved floor",[x,y,NaN]);continue;}
  const z = landing?.z ?? scene.pavedHeight(x,y) ?? at(x,y);
  const a = yaw * Math.PI / 180;
  const trial = traverse(scene, [[x,y],[x+2.45*Math.sin(a),y+2.45*Math.cos(a)]], z, .093);
  if (!trial.ok) problem(id, "spawn: "+trial.cause, [trial.x,trial.y,trial.z]);
}
console.log(WALK_VIEWS.length, "walk starts,", failures, "issues");

function check(route, label) {
  if (!route) { problem(label, "unreachable", []); return; }
  const path = routePath(route.coords);
  const [x,y] = path.xy[0];
  const z = route.coords[0].routeZ ?? scene.pavedHeight(x,y) ?? at(x,y);
  const trial = traverse(scene, path.xy, z, .093);
  if (!trial.ok) problem(label, "walk: "+trial.cause, [trial.x,trial.y,trial.z]);
  const n = Math.ceil(path.len / .117);
  let prev = z;
  for (let i = 0; i <= n; i++) {
    const s = i / n * path.len;
    const floor = path.floorAt(scene,s);
    const [a,b] = path.at(s);
    if (!floor || !Number.isFinite(floor.z) || Math.abs(floor.z-prev)>.56 || scene.blocked(a,b,floor.z)) {
      problem(label, "preview at "+s.toFixed(1), [a,b,floor?.z,prev]);
      return;
    }
    samples++;
    prev = floor.z;
  }
  if (trial.ok && Math.abs(trial.z-prev)>.32) problem(label,"floor mismatch",[trial.z,prev]);
  walked += path.len;
}

let total = 0;
const places = full ? NAV_SPOTS.map(s=>s.id) :
  [...new Set([...TOURS.map(s=>s.to),"i1","w8","w9","nomi_bridge","m6"])];
for (const id of places) {
  const route = computeRoute(graph,{origin:id==="eki"?"gate_main":"eki",destination:id});
  const shot = arrivalView(scene,route?.coords,NAV_SPOTS.find(s=>s.id===id));
  if (!shot) { problem(id,"missing approach",[]);continue; }
  const {x,y,z,pitch,yaw}=shot, a=yaw*Math.PI/180;
  if(![x,y,z,pitch,yaw].every(Number.isFinite) || scene.blocked(x,y,z)) {
    problem(id,"unusable camera",[x,y,z]);continue;
  }
  const trial=traverse(scene,[[x,y],[x+1.58*Math.sin(a),y+1.58*Math.cos(a)]],z,.089);
  if(!trial.ok)problem(id,"approach: "+trial.cause,[trial.x,trial.y,trial.z]);
}
console.log(places.length,"places to walk from,",failures,"issues");
for (const stop of places) {
  if (stop==="eki") continue;
  for (const [origin,destination] of [["eki",stop],[stop,"eki"]]) {
    check(computeRoute(graph, {origin,destination}), origin+" -> "+destination);
    total++;
  }
  if (total % 50 === 0) console.log(total,"checked,",failures,"issues");
}
for (const [destination, entrance, avoidStairs] of [["lib","door_lib_b1"],["i1","door_i1_w",true],
  ["i7","ent_56",true],["i7","door_i7_e",true],
  ["w8",null,true],["main","ent_35"],["taki","ent_1"],["taki","ent_2"],["w9","ent_69"]]) {
  const r = computeRoute(graph, {origin:"eki",destination,entrance,avoidStairs});
  check(r,destination+" "+(entrance||"without stairs"));
  total++;
}
console.log(total,"walks,",Math.round(walked),"m,",samples,"preview positions,",failures,"issues");
if (failures) process.exitCode=1;
