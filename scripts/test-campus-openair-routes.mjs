import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {computeRoute, navGraph, NAV_SPOTS} from "../campus-sns/hooks/useNavigation.js";

const read=name=>JSON.parse(readFileSync(new URL("../docs/ookayama-openair/"+name,import.meta.url),"utf8"));
const {places}=read("campus.json");
const {routeChecks}=read("inputs/inventory.json");
const destinations=new Map(places.map(p=>[p.id,p]));
const graph=navGraph();

test("outdoor reference points and actual destination entrances use the app coordinates",()=>{
  for (const place of places) {
    const spot=NAV_SPOTS.find(s=>s.id===place.navId);
    assert.ok(spot,place.id);
    assert.deepEqual(place.position,[spot.lng,spot.lat]);
    const origin=spot.id==="gate_main"?"sakura":"gate_main";
    const route=computeRoute(graph,{origin,destination:spot.id});
    assert.equal(route.path.at(-1),place.entryNode,place.name);
    const {lng,lat}=route.coords.at(-1);
    assert.ok(Math.hypot(lng-place.entry[0],lat-place.entry[1])<1e-7,place.name);
  }
});

test("walking from the gate, avoiding steps and returning to the gate",()=>{
  for(const check of routeChecks){
    const origin=destinations.get(check.from).navId;
    const place=destinations.get(check.to),destination=place.navId;
    const standard=computeRoute(graph,{origin,destination});
    assert.equal(standard.hasStairs,check.hasSteps,place.name);
    assert.equal(standard.distance,check.modelMeters,place.name);
    const alt=computeRoute(graph,{origin,destination,avoidStairs:true});
    assert.equal(!alt.hasStairs,check.stepFree,place.name);
    assert.equal(alt.distance,check.avoidingStairsMeters,place.name);
    assert.equal(alt.path.at(-1),standard.path.at(-1),place.name);
    const back=computeRoute(graph,{origin:destination,destination:origin,avoidStairs:true});
    assert.ok(back?.coords?.length>1,place.name);
    assert.equal(back.hasStairs,false,place.name);
    assert.equal(back.path.at(-1),destinations.get(check.from).entryNode,place.name);
  }
});
