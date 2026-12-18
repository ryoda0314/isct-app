// B2 below the main stair. Metres along the edge of the flight, then
// distance out from the stair. The seats have their backs to the hall.
// See IMG_1462 at 96.17, 98.87, 99.47 and 103.10 seconds.
import { place } from "./campus3dTakiLayout.js";
import { eventLine } from "./campus3dTakiWellPlan.js";

const theta=Math.atan(eventLine(1)-eventLine(0)),u=Math.cos(theta),v=Math.sin(theta);
export const foldPitch=.166;
const kit=(kind,style,s,d,w,depth,h,yaw=0,z0=0)=>
  place(kind,style,s*u+d*v,eventLine(0)+s*v-d*u,w,depth,h,theta+yaw,z0);
const rack=[
  // Station along wall, centre of the rear wheels of the visible
  // chair, number of backs, foreground seat colour, small toe angle.
  [9.510,.728,2,"grey",.004],[10.124,.741,2,"blue",-.008],
  [10.744,.738,2,"blue",.033],[11.378,.893,3,"grey",-.045],
  [12.002,.896,3,"blue",.013],[15.492,.742,2,"grey",.036],
  [16.184,.883,3,"blue",.047]
];
function bank([s,d,stack,tone,yaw],j){
  const reach=foldPitch*(stack-1);
  const shift=.243+reach/2;
  // Stored chairs are a single obstruction per nest, with no sit target.
  return {...kit("box","hallNest",s-shift*Math.sin(yaw),d-shift*Math.cos(yaw),
    .564,.528+reach,.755,yaw),stack,tone,position:j+1};
}

export function storagePlan(f) {
  if(!f.wellStair || f.stairStore)return f;
  // The outer pockets receive a folded partition. Preserve the recess
  // and the open space behind the short one, visible at 98.87.
  const items=f.items.concat(
    {...kit("white","partitionPocket",8.191,1.051,1.48,.522,3.174),near:true},
    kit("white","partitionPocket",18.379,1.062,3.576,.532,3.174),
    kit("white","pocketReturn",18.489,.397,2.829,.732,2.749),
    ...rack.map(bank),
    kit("box","hallCubbies",12.968,.166,1.215,.302,1.213),
    kit("wboard","hallNotice",14.032,.321,.654,.581,1.63),
    kit("aframe","hallPoster",14.578,.23,.407,.367,1.271,.021),
    kit("box","hallBox",14.978,.364,.319,.446,1.07,-.041),
    ...[0,1].map(j=>({...kit("table","flyerTable",18.135+1.466*j,1.567,1.461,.444,.707),position:j}))
  );
  return {...f,stairStore:true,items};
}
