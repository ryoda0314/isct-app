// 北・緑が丘・東・石川台の未造形棟。出典・日付・精度は docs/ookayama-campus/inputs/inventory.json。
// node scripts/ookayama/update-buildings.mjs   （既存の手描きデータはそのまま残す）
import { updateGroup } from "./update-group.mjs";
import assert from "node:assert/strict";
import { BASEMAP } from "../../campus-sns/campusBasemapData.js";
import { SPOTS } from "../../campus-sns/hooks/useLocationSharing.js";
import { normalizeFeature, toXY, toLngLat, pointInRing } from "../../campus-sns/campus3dFeatures.js";

const custom = [];
const add = (id, name, coords, height, material, extra = {}) => {
  const feature = normalizeFeature({ id: "oky-b-"+id, type:"building", name, coords, height, material, ...extra });
  assert(feature && feature.coords.length === coords.length && feature.height === height, id);
  custom.push(feature);
};

// Tokyo 2023 09LD4644–46/55–56/66/76, roof clusters above local class-2 terrain.
// Width of the PV and louvre screens is added outside the occupied footprint.
// A tree covers サークル棟5, so the low return band (not the crown) defines the eaves.
const survey = [
  ["n3",33.6,"charcoal","北3号館（環境エネルギーイノベーション棟）"],
  ["n1",14.65,"concrete"], ["n2",21.35,"tile"],
  ["ne1",7.7,"concrete"], ["ne2",7.65,"beige","北実験棟2A"], ["ne2b",11.1,"beige","北実験棟2B"],
  ["ne3a",8.14,"concrete"], ["ne3b",7.42,"concrete"], ["ne4",7.95,"tile"],
  ["ne5",4.05,"concrete"], ["ne6",8.17,"concrete"], ["ne7",5.01,"beige"], ["ne8",8.27,"concrete"],
  ["80th",7.72,"brick","80年記念館"], ["hoken",7.14,"concrete"], ["circle5",3.42,"beige"], ["circle6",4.2,"concrete"],
  ["m1",21.72,"tile"], ["m2",8.32,"concrete"], ["m3",18.22,"concrete"], ["m4",7.58,"concrete"],
  ["m5",10.66,"tile"], ["m6",17.56,"taupe"], ["m_house",11.55,"beige"], ["m_soko",4.87,"concrete"],
  ["i4",17.31,"concrete"], ["i9",12.16,"beige"], ["kokusai",8.12,"beige","国際交流会館 本館"],
  ["e2",28.8,"tile"], ["mono",4.65,"concrete","ものつくり教育研究支援センター"],
  ["intl",5.3,"concrete","国際交流ハウス"],
];
for (const [id,h,mat,label] of survey) {
  const name = label || SPOTS.find(s => s.id === id)?.label;
  const ref = BASEMAP.buildings.find(b => label && b.n === label || b.s === id);
  assert(name && ref?.p, id);
  const coords = ref.p.map(([y,x])=>[x,y]);
  const extra = {};
  // EEI and North 2 each have a transverse open pilotis below the upper storeys.
  // Keep it a carve so that the roof, walls, entrance map and collision use one opening.
  if (id === "n3" || id === "n2") {
    const [x1,x2] = id === "n3" ? [-228.7,-218.9] : [-263.9,-258.1];
    const [y1,y2] = id === "n3" ? [164,183] : [189,213];
    extra.carves = [{coords:[[x1,y1],[x2,y1],[x2,y2],[x1,y2]].map(toLngLat),bottom:0,top:id==="n3"?4.14:3.43}];
  }
  if (id === "m2") {
    // Abrupt 3 m step in the long testing hall. Retain the shared base across this seam.
    const ratio=.432;
    const split = (a,b)=>a.map((v,k)=>v+(b[k]-v)*ratio);
    const a=split(coords[0],coords[3]), b=split(coords[1],coords[2]);
    extra.groundRef=ref.c.slice().reverse();
    add("m2-low",name+" 南側低層部",[coords[0],coords[1],b,a],5.32,mat,extra);
    coords[0]=a; coords[1]=b;
  }
  add(id,name,coords,h,mat,extra);
  const [x,y] = toXY(ref.c.slice().reverse());
  assert(custom.some(f=>pointInRing(x,y,f.coords.map(toXY))), "label outside "+id);
}
// Narrow raised connector visible between the adjacent classroom blocks.
add("n12-link","北1・2号館の連絡通路",[[-252.3,204.5],[-249,204.45],[-248.9,207.4],[-252.2,207.45]].map(toLngLat),14.5,"concrete",{base:3.65});
// Only keep ancillary outlines with identifiable low roof returns. A
// generic index avoids giving them speculative building names or routes.
const roofs = [[17,13.12],[32,9.4],[36,9.4],[70,3.92],[81,5.12],[86,6.1],[88,6.4],[89,4.38],
  [96,4.08],[97,4.74],[98,4.1],[100,4.23],[101,3.48],[104,4.38],[107,2.96],[109,3.2],
  [110,2.13],[112,3.4],[114,2.6],[115,2.8],[118,3.15],[121,2.67],[123,3.1],[124,2.2],[126,2.41]];
for(const [i,h] of roofs) {
  const b=BASEMAP.buildings[i], coords=b.p.map(([y,x])=>[x,y]);
  const ref=i===17?toLngLat([-250,101.7]):b.c.slice().reverse();
  // bikeparking-oj.pdf, Ishikawadai inset. Keep the existing feature IDs.
  const name=i===32?"国際交流会館 単身棟":i===36?"国際交流会館 家族棟":"付属建物 "+i;
  add("aux-"+i,name,coords,h,i===17?"concrete":i===32||i===36?"beige":"tile",{groundRef:ref});
}
updateGroup("oky-b-",custom);
console.log(custom.length+" volumes, "+survey.length+" surveyed sites");
