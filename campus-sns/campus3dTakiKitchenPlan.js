// B2 kitchen. Match the four corners of the worktop, the seams on
// the sorting counter, the tap and the vending machine across IMG_1063
// (0.825, 1.758, 3.730, 5.555, 7.263) and IMG_0723 (528.113).
// Dimensions are estimates on the building grid, in metres.
import { centerOf, place } from "./campus3dTakiLayout.js";

const pi=Math.PI;
const cx=31.21,cy=23.57;
export const island={x:cx,y:cy,w:3.02,d:1.884,h:.87};

// Feet first. On the south side six outer foot tips form three pairs.
// On the north side a long gap separates the first stool from the others.
// 0723 has one in use on the short end. Keep the single unoccupied
// arrangement of 1063 instead of counting seats from different dates.
export const kitchenStools=[
  [30.864,22.875,.007],[31.425,22.884,.02],[31.973,22.873,-.026],
  [30.254,24.446,pi-.034],[31.517,24.525,pi+.186],[32.145,24.263,pi-.048]
];

function kitchenItems(){
  const stools=kitchenStools.map(([x,y,angle])=>({
    ...place("stool","islandStool",x,y,.401,.355,.718,angle),
    // The seated visitor's eyes remain outside the counter, even on
    // stools which are stored almost entirely under the edge.
    pullOut:(island.d*.5+.217-Math.abs(y-cy))/Math.abs(Math.cos(angle))
  }));
  return [
    ...stools,
    place("white","islandDoors",31.342,cy,2.071,.95,.846),
    place("white","islandTop",cx,cy,island.w,island.d,island.h,0,.846),
    place("steel","islandTap",32.087,cy,.359,.107,1.256,0,island.h),
    place("mat","islandRug",33.003,23.992,.812,.923,.009),
    place("bincab","wasteCabinet",31.141,26.833,3.66,.656,.882),
    place("microwave","ovenWide",29.729,26.823,.51,.455,1.278,0,.882),
    place("microwave","ovenSmall",30.367,26.854,.454,.411,1.161,0,.882),
    place("microwave","ovenSmall",30.951,26.854,.454,.411,1.161,0,.882),
    place("white","kitchenSoap",32.26,26.824,.682,.332,1.117,0,.882),
    place("drinks","kitchenDrinks",33.586,26.864,1.086,.561,1.946),
    place("grey","recycleBlue",34.399,25.925,.438,.418,.594,-pi/2-.101),
    place("grey","spareBin",28.81,26.927,.421,.423,.611,.009),
    place("cyl","bluePail",28.316,26.894,.327,.327,.272),
    place("machine","refill",34.375,20.912,.366,.477,1.245,-pi/2),
    place("aframe","kitchenNotice",28.074,20.838,.432,.437,1.029,-pi/2),
    place("hydrant","kitchenReel",28.827,20.483,.644,.037,1.084,pi,.034),
    place("louver","kitchenGrille",31.67,20.478,.624,.04,2.58,pi),
    // Take the vinyl graphics and outlets back to their supporting walls.
    place("poster","pantryWall",31.19,27.155,6.89,.025,2.541),
    place("poster","kitchenName",28.136,20.484,.594,.023,1.66,pi,1.353),
    place("poster","refillWall",34.647,23.855,6.384,.026,1.963,-pi/2)
  ];
}

// Replace the original group only. A shifted chair in a user-edited
// floor must not disappear just because its kind is also "stool".
const original=[
  ["bincab",31.2,26.84],["microwave",29.82,26.87],["microwave",30.42,26.89],
  ["microwave",30.97,26.89],["white",32.23,26.92],["drinks",33.59,26.77],
  ["grey",34.37,26.8],["box",34.36,26.8],["white",28.79,26.9],["cyl",28.24,26.95],
  ["machine",34.42,20.89],["white",31.25,23.79,0],["white",31.24,23.79,.86],
  ["dark",32.49,23.79],["steel",32.91,23.79],["steel",32.77,23.8],
  ...[29.95,30.74,31.55,32.34].flatMap(x=>[["stool",x,22.72],["stool",x,24.88]]),
  ["mat",31.05,25.04],["louver",31.07,20.5],["hydrant",28.5,20.5],["aframe",28.18,20.92]
];

export function kitchenPlan(f){
  if(!f.wellStair || f.id!=="taki-int-b2" || f.kitchenIsland)return f;
  const matches=new Map();
  for(const i of f.items){
    if(i.style || i.coords?.length!==4)continue;
    const [x,y]=centerOf(i);
    if(x<27.83 || y<20.28 || y>27.23)continue;
    const j=original.findIndex(([kind,a,b,z])=>kind===i.kind && (z==null || z===i.z0) &&
      Math.hypot(a-x,b-y)<.027);
    if(j<0)continue;
    if(matches.has(j))return f;
    matches.set(j,i);
  }
  if(matches.size!==original.length)return f;
  const old=new Set(matches.values());
  return {...f,kitchenIsland:true,items:[...f.items.filter(i=>!old.has(i)),...kitchenItems()]};
}
