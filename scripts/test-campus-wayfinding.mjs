import test from "node:test";
import assert from "node:assert/strict";
import { navGraph, entranceNodes, computeRoute, NAV_SPOTS } from "../campus-sns/hooks/useNavigation.js";
import { haversine, pointAt } from "../campus-sns/campusFootpaths.js";
import { buildGuide } from "../campus-sns/campus3dGuide.js";
import { destinationRoom, destinationScore, normalizeDestination } from "../campus-sns/navDestinations.js";
import { linkedTour, tourView, tourLink, TOURS } from "../campus-sns/campus3dScenery.js";
import { eyeCamera } from "../campus-sns/campus3dWalk.js";

const graph = navGraph();
const route = (destination, opts = {}) => computeRoute(graph, { origin:"eki", destination, ...opts });

test("The 3F bento counter uses the same entry as I1 from either direction",()=>{
  const place=NAV_SPOTS.find(s=>s.id==="cafe2");
  assert.deepEqual(entranceNodes(graph,"cafe2"),["ent_59","door_i1_w"]);
  assert.equal(graph.nodes.cafe2.lat,place.lat);
  assert.equal(graph.nodes.cafe2.lng,place.lng);
  assert.ok(!graph.adj.cafe2?.length);
  for(const avoidStairs of [false,true]){
    const door=avoidStairs?"door_i1_w":"ent_59";
    const there=route("cafe2",{avoidStairs});
    const back=computeRoute(graph,{origin:"cafe2",destination:"eki",avoidStairs});
    assert.equal(there.path.at(-1),door);
    assert.equal(back.path[0],door);
    assert.equal(there.hasStairs,!avoidStairs);
    assert.equal(back.hasStairs,!avoidStairs);
    assert.equal(there.coords.at(-1).routeZ,30.93);
  }
  assert.equal(route("cafe2",{entrance:"ent_59",avoidStairs:true}),null);
  for(const q of ["石川台弁当","石川台1号館3階リフレッシュルーム","I1-3F Bento Stand"])
    assert.equal(destinationScore(place,normalizeDestination(q)),100);
});

test("ELSI doors, motorcycle entrance and southern vending gap are individually reachable",()=>{
  for(const entrance of ["ent_56","door_i7_e"]){
    const r=route("i7",{entrance,avoidStairs:true});
    assert.equal(r.path.at(-1),entrance);
    assert.equal(r.hasStairs,false);
  }
  for(const q of ["三島ホール","Mishima Hall","ELSI1","地球生命研究所"])
    assert.equal(destinationScore(NAV_SPOTS.find(s=>s.id==="i7"),normalizeDestination(q)),100);
  const approach=id=>route(id).path.filter(node=>!node.startsWith("bend_")).at(-2);
  assert.equal(approach("park_12"),"wp_mmbpka6v");
  assert.equal(approach("vend_d_7"),"wp_mn5w3e5k");
});

test("every named place connects to the station, with consistent lengths and stairs in both directions", () => {
  assert.ok(NAV_SPOTS.length >= 164);
  assert.equal(new Set(NAV_SPOTS.map(s => s.id)).size,NAV_SPOTS.length);
  for (const {id} of NAV_SPOTS) {
    if (id==="eki") continue;
    for (const [a,b] of [["eki",id],[id,"eki"]]) {
      const r=route(b,{origin:a});
      assert.ok(r, a+" to "+b);
      assert.ok(entranceNodes(graph,a).includes(r.path[0]));
      assert.ok(entranceNodes(graph,b).includes(r.path.at(-1)));
      assert.equal(r.stairs.length,r.coords.length-1);
      assert.equal(r.stairs.some(Boolean),r.hasStairs);
      const lengths=r.coords.slice(1).map((p,i)=>haversine(r.coords[i],p));
      assert.ok(lengths.every(n=>n>0));
      assert.equal(Math.round(lengths.reduce((a,v)=>a+v,0)),r.distance);
      assert.equal(Math.ceil(lengths.reduce((a,v,i)=>a+v*(r.stairs[i]?1.5:1),0)/80),r.minutes);
    }
    const alt=route(id,{avoidStairs:true});
    if (alt) assert.ok(!alt.hasStairs);
  }
});

test("the front portico wins a near tie, a requested door always wins, and blocked alternatives are explicit", () => {
  assert.equal(route("main").path.at(-1),"ent_8");
  assert.equal(route("main",{entrance:"ent_32"}).path.at(-1),"ent_32");
  assert.equal(route("main",{entrance:"ent_6"}),null);
  assert.ok(route("lib",{entrance:"door_lib_b1"}).hasStairs);
  assert.equal(route("lib",{entrance:"door_lib_b1",avoidStairs:true}),null);
  assert.equal(route("lib",{avoidStairs:true}).path.at(-1),"ent_6");
  assert.equal(route("i1",{avoidStairs:true}).path.at(-1),"door_i1_w");
  const walk=route("w8"),alt=route("w8",{avoidStairs:true});
  assert.ok(walk.hasStairs&&!alt.hasStairs&&alt.distance>walk.distance);
  for (const r of [walk,alt]) {
    const g=buildGuide(r.coords,null,{stairs:r.stairs});
    assert.equal(g.man.some(m=>m.kind==="stairs"),r.hasStairs);
    assert.ok(g.man.every((m,i)=>m.s>=0&&m.s<=g.len&&(!i||g.man[i-1].s<=m.s)));
  }
});

test("a GPS or virtual pedestrian joins the nearest path at a projection, keeping a virtual height hint only at the start", () => {
  const nodes={a:pointAt([0,0]),b:pointAt([100,0])};
  const adj={a:[{to:"b",weight:100}],b:[{to:"a",weight:100}]};
  const gpsOriginPos={...pointAt([62,2]),routeZ:23.4,accuracy:4};
  const r=computeRoute({nodes,adj,doors:{}},{origin:"__gps__",destination:"b",gpsOriginPos});
  assert.ok(Math.abs(r.distance-40)<=1);
  assert.equal(r.coords[0].routeZ,23.4);
  assert.equal(r.coords[1].routeZ,undefined);
  assert.equal(r.coords[0].accuracy,undefined);
  assert.ok(haversine(r.coords[1],pointAt([62,0]))<.001);
  assert.equal(route("main",{origin:"__gps__"}),null);
});

test("search recognizes campus room codes, kana, landmark aliases and building names", () => {
  for (const [q,expected] of [["Ｗ９－３１１","w9"],["W-9-311","w9"],["南２号館 ３０１","s2"],
    ["西8号館ー306","w8"],["M-278(H121)","main_lec"],["M-278","main"],["Ｉ１−２５６","i1"]]) {
    assert.equal(destinationRoom(q)?.id,expected,q);
  }
  for (const [q,id] of [["ﾄｼｮｶﾝ","lib"],["ＴＡＫＩ・ＰＬＡＺＡ","taki"],["本館正面","main"],
    ["clock tower","main"],["ひょうたん池","pond"],["正門","gate_main"],["桜並木","sakura"]]) {
    const score=s=>destinationScore(s,normalizeDestination(q));
    const best=NAV_SPOTS.reduce((a,b)=>score(a)>=score(b)?a:b);
    assert.ok(score(best)>0,q);
    assert.equal(best.id,id,q);
  }
});

test("shared views round-trip only known locations and valid JST times without user parameters", () => {
  const link=linkedTour("?campus3d=sakura&campusTime=2026-04-02T14:00");
  assert.equal(link.tour.id,"sakura");
  assert.equal(link.time,Date.parse("2026-04-02T05:00Z"));
  for (const s of ["2026-02-29T12:30","2026-04-02T25:30","2026-04-02"]) {
    assert.equal(linkedTour("?campus3d=main&campusTime="+s).time,null);
  }
  assert.equal(linkedTour("?campus3d=unknown"),null);
  for (const t of TOURS) {
    const url=new URL(tourLink("https://example.org/app?private=1&origin=GPS#other",t,{mode:"set",time:link.time}));
    assert.equal(url.hash,"#navi");
    assert.deepEqual([...url.searchParams.keys()],["campus3d","campusTime"]);
    assert.deepEqual(linkedTour(url.search),{tour:t,time:link.time});
    assert.ok(NAV_SPOTS.some(s=>s.id===t.to));
    assert.ok(tourView(t,385,810).zoom<=tourView(t,1250,860).zoom);
  }
});

test("looking straight at the horizon never sends a zero eye-to-target height to MapLibre", () => {
  for (const pitch of [89.9999,90,90.001,108]) {
    const c=eyeCamera({x:37,y:0,z:32},160,pitch,{height:852,fov:1});
    assert.ok(c.center.every(Number.isFinite));
    assert.ok(Number.isFinite(c.zoom)&&c.pitch!==90&&c.elevation!==32);
    assert.ok(Math.abs(c.pitch-pitch)<.003);
  }
});
