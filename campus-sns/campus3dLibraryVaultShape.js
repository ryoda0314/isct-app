// Main reading hall. Around the south row of piers the spring line
// is an arc. On the north side it straightens out into the mezzanine.
// Coordinates in the stacks grid. Heights measured up from the B1 slab.
import { stacks as S } from "./campus3dLibraryGrid.js";

function interp(x,nodes) {
  if(x<=nodes[0][0])return nodes[0][1];
  for(let j=1;j<nodes.length;j++) {
    const [u,v]=nodes[j], [a,b]=nodes[j-1];
    if(x<=u)return b+(v-b)*(x-a)/(u-a);
  }
  return nodes[nodes.length-1][1];
}
const returnLeg=[[14.25,17.959],[15.652,19.269],[17.723,21.408],[20.191,23.495],
  [21.73,24.396],[23.23,25.149],[25.815,26.384]];
const inner=[[-9.15,23.2],[-2.058,23.052],[1.052,23.284],[4.143,23.717],
  [7.1,24.692],[9.718,26.372],[11.892,28.605],[13.989,30.918],[16.142,33.048],
  [18.84,34.495],[21.77,35.664],[25.83,37.159]];

export const spring=x=>x>14.25?interp(x,returnLeg):30.29-Math.sqrt(Math.max(1,16.64**2-(x-3.08)**2));
export const gallery=x=>interp(x,inner);
export const ridge=x=>27.333+.464*x;
export function vaultHeight(x,y) {
  const foot=spring(x),head=gallery(x);
  const apex=interp(x,[[-9,6.29],[-3,6.646],[6.41,6.727],[12.2,6.685],
    [17,6.471],[20.42,6.102],[25.83,5.946]]);
  if(y<=head)return 3.582+(apex-3.582)*Math.max(0,(y-foot)/(head-foot));
  const t=Math.min(1,(y-head)/Math.max(.5,ridge(x)-head));
  return apex+t*(7.443-apex);
}
export const fanHeight=p=>vaultHeight(...S.local(p));

// IMG_1077 at 368–381 s. Long ribs cross the reading hall. A pair
// of much shorter beam ends projects in each intervening bay.
// The centres and directions at both extreme ends are interpolated.
export const reception=-4.426;
const bearings=[[-3.57,.109],[-1.584,.044],[.456,-.025],
  [3.024,-.143],[5.476,-.245],[7.793,-.372],[9.713,-.407],[11.735,-.487],
  [13.756,-.626],[15.682,-.674],[17.887,-.64],[19.817,-.475]];
function rib(x,q,short) {
  const y=spring(x),len=Math.hypot(1,q);
  const u=q/len,v=1/len;
  let a=0,b=22;
  for(let n=0;n<20;n++){
    const t=(a+b)/2;
    if(y+t*v<ridge(x+t*u))a=t;else b=t;
  }
  const length=short ? .652 : (a+b)/2;
  return {x,y,u,v,length,short,w:short?.227:.378};
}
export const fanRibs=[rib(-4.201,.136,true)];
for(let j=0;j<bearings.length;j++){
  const [x,q]=bearings[j];
  if(j){
    const [a,b]=bearings[j-1];
    for(const t of [.34,.66])fanRibs.push(rib(a+t*(x-a),b+t*(q-b),true));
  }
  fanRibs.push(rib(x,q,false));
}

export const wallFace=25.639;
export const lightwell=[
  [20.146,26.326,3.34],
  [22.758,27.578,3.356],
  [20.146,32.376,2.875],
];
// Keep the arms embedded in the sloping return without allowing the
// spotlight barrels to intersect it. Preserve measured along-wall pitch.
const lampAt=(x,y,z)=>{
  const [a,b]=lightwell[1],[p,q]=lightwell[2];
  const k=(y-b)/(q-b),front=a+(p-a)*k;
  const d=(front-x)*.879-.241;
  return [x+.879*d,y+.478*d,z];
};
export const wellLamps=[
  lampAt(20.804,31.035,3.72),lampAt(21.24,30.121,3.746),
  lampAt(21.702,29.153,3.736),lampAt(22.194,28.122,3.738),
];
export const brickLamps=Array.from({length:4},(_,i)=>[24.784,28.337+1.223*i,3.03+.321*i]);
