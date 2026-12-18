// South 5, same survey frame as the lecture hall. Reference surface
// TP 31.05. Principal observations: IMG_0729 2.12–12.97, IMG_1138
// 34.63–38.31, 09LD4666 strips 54–57, SSC entrances 1–4.
import { toLngLat } from "./campusCoordinates.js";
import { featureKey } from "./campus3dIshikawadaiSurvey.js";
import { fiveApproachGrades, fiveIsland } from "./campus3dSouthFiveJunctionPlan.js";
import { fiveLaboratories } from "./campus3dSouthFiveLabPlan.js";
import { southParking } from "./campus3dSouthFiveDrivePlan.js";
import { southFiveYard } from "./campus3dSouthFiveYardPlan.js";
import { lectureXY } from "./campus3dSouthLecturePlan.js";

export const fiveEnds={east:4.407,west:76.264,north:29.82,south:14.236};
export const eastApron={left:21.236,right:23.309,level:.815,edge:4.991,glass:3.941};
export const fiveSlabs=[4.055,7.298,10.515,13.801];
export const entryGrid=[ // section at s, outside wall to the rail, TP
  [15.091,31.36],[16.974,31.488],[18.07,31.56],[20,31.668],
  [21.169,31.719],[23.45,31.721],[24.515,31.707],[26,31.669],
  [27.493,31.597],[29.41,31.53]
];
const ll=(s,d)=>toLngLat(lectureXY(s,d));

function eastStreet(f){
  // Preserve the exact joins to the timber deck and the north bend.
  const [a,b,c,d]=f.coords;
  const last=entryGrid.length-1;
  const edge=(u,p,q)=>entryGrid.map(([x,z],j)=>[!j?p:j===last?q:ll(x,u),z]);
  const strip=edge(7.524,b,c).concat(edge(3.24,a,d).reverse());
  return {...f,coords:strip.map(row=>row[0]),grade:strip.map(row=>row[1]),sections:true};
}

export function southFivePlan(features){
  const map=new Map(),hosts=new Set();
  for(const f of features){
    if(/^rd-s-(?:o[678](?:-x[12])?|g-w[23])$/.test(f.id)||f.id==="rd-s-g5"||f.id==="rd-s-g4"||f.id==="rd-s-base"||f.id==="sg-fence-w"||
       f.id==="s5-main"||f.id==="s5-sign"||f.id==="s5-ent-box"||f.id==="sg-tree-1"||
       f.id==="sg-walk-s5"||f.id==="sg-bikesign"||f.id==="ave-south5-rail"||
       f.id==="ud-rail-w"||f.id==="sg-west-sidepath"||f.id==="workshop-gate-walk"||
       f.id==="rd-s-g9"||f.id==="rd-s-stop1"||f.id==="s5-island-shrubs"||
       f.id==="film-s2-bike-setts"||f.id==="film-s5-angular-walk"||
       f.id==="s5-west-seat"||f.id==="s5-west-bed"||f.id==="s5-lab-trench"||
       /^(?:ave-south5-|ave-s5-sashes-|ave-cycle-south5-|ave-cycle-south2-trees-|ave-south2-|film-south5-junction-grade-)/.test(f.id))map.set(f.id,f);
    if(f.host)hosts.add(f.host);
    if(Array.isArray(f.hosts))for(const h of f.hosts)hosts.add(h);
  }
  const same=(id,key)=>!hosts.has(id)&&map.has(id)&&featureKey(map.get(id))===key;
  // A moved entrance, new room or changed set of windows must always
  // be rendered with the editor's own door, cutout and sign instead.
  if(!same("s5-main",1865602862)||!same("s5-ent-box",201398623)||!same("s5-sign",-169810855))return features;
  const gallery="ave-south5-lab-bay-8",sash="ave-s5-sashes-5";
  if(map.has(gallery)&&!same(gallery,-213466164)||map.has(sash)&&!same(sash,1791603155))return features;
  const flag=same("sg-bikesign",-32151763);
  const tree=same("sg-tree-1",44243735);
  const main=map.get("s5-main"),changes=new Map([
    ["s5-ent-box",null],["s5-sign",null],
    ["s5-main",{...main,southFive:{flag,tree:tree&&same("sg-walk-s5",-1007962897)},carves:[],eave:0}]
  ]);
  if(flag)changes.set("sg-bikesign",null);
  if(same("sg-walk-s5",-1007962897))changes.set("sg-walk-s5",eastStreet(map.get("sg-walk-s5")));
  if(tree)changes.set("sg-tree-1",{...map.get("sg-tree-1"),southFiveTree:true,coords:[ll(16.97,7.108)]});
  const next=[];
  const labs=fiveLaboratories(map,same,changes,next);
  changes.get("s5-main").southFive.labs=labs;
  if(!labs){
    if(same("ave-south5-rail",7659913)){
      const f=map.get("ave-south5-rail");
      changes.set(f.id,{...f,coords:[ll(29.838,4.088),ll(30.706,4.088),...f.coords.slice(2)]});
    }
    if(map.has(gallery))changes.set(gallery,{...map.get(gallery),streetFixture:"laboratoryEntry"});
    if(map.has(sash)){
      const f=map.get(sash);
      changes.set(sash,{...f,coords:[f.coords[0],ll(29.941,-45.449),ll(29.818,-45.442),f.coords[3]]});
    }
  }
  if(!features.some(f=>f.id?.startsWith("s5-drive-")))
    changes.get("s5-main").southFive.drive=southParking(same,next,changes,map);
  const details=changes.get("s5-main").southFive;
  details.yard=!!details.drive && !features.some(f=>f.id?.startsWith("s5-yard-"))
    && southFiveYard(same,next,changes,map);
  details.island=labs&&fiveIsland(map,same,changes,next);
  details.rail=labs&&(same("ud-rail-w",2025509826)||same("ud-rail-w",603541472));
  fiveApproachGrades(map,same,changes,next,details.drive);
  if(!map.has("s5-west-bed"))next.push({id:"s5-west-bed",type:"surface",kind:"shrubs",
    name:"南5号館の西口スロープ脇の植え込み",height:.944,
    coords:[ll(16.28,-78.966),ll(21.475,-78.966),ll(21.475,-77.803),ll(16.28,-77.803)]});
  if(!map.has("s5-west-seat"))next.push({id:"s5-west-seat",type:"wall",kind:"bench",
    name:"南5号館西の植え込み前のベンチ",height:.434,thickness:.436,coords:[ll(17.009,-79.373),ll(18.752,-79.373)]});
  for(const f of features){
    const obj=changes.has(f.id)?changes.get(f.id):f;
    if(obj)next.push(obj);
  }
  return next;
}
