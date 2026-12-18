// Framing on the south side of Circle 2. Walkable steps, doors and
// the west gable have their own geometry and remain separately editable.
import { objectFrame } from "./campus3dJoinery.js";
import { hut } from "./campus3dCircle2SouthPlan.js";
import { POLISHED_STEEL,SILL_LIGHT } from "./campus3dSunMaterials.js";
import { toXY } from "./campusCoordinates.js";

const iron=[.195,.178,.175,1],fascia=[.623,.378,.33,1],shade=[.294,.202,.194,1];
const panel=[.771,.617,.568,1],powder=[.872,.807,.781,1],brick=[.561,.365,.304,1];
const steel=[.713,.714,.701,POLISHED_STEEL],silver=[.689,.695,.698,1];
const red=[.751,.094,.065,1],white=[.953,.932,.905,1],milk=[.921,.939,.964,SILL_LIGHT];
const faded=[.718,.649,.564,1],light=[.937,.822,.559,SILL_LIGHT];

function southernEave(F){
  F.box(-.996,12.065,-.177,.579,5.961,6.105,fascia);
  F.box(-1.012,12.081,-.194,.201,6.103,6.187,iron);
  F.box(-.979,12.033,-.151,.559,5.928,5.964,powder);
  F.box(-.302,11.631,.401,.558,2.784,2.859,panel);
  F.box(-.289,11.61,.489,.56,.051,.194,faded);
  for(const [i,[a,b]] of [[1.392,3.065],[3.164,4.824],[6.174,7.852],[7.983,9.786],
    [1.19,2.8],[7,8.982]].entries()){
    const low=i>=4,h=low?.871:3.878,t=low?2.16:5.344;
    F.box(a-.039,b+.039,.451,.573,h-.047,h+.024,iron);
    F.box(a-.061,b+.042,.477,.562,t-.02,t+.051,shade);
    for(const x of [a,(a+b)/2,b])F.box(x-.025,x+.024,.491,.625,h,t,iron);
    if(low)continue;
    // Partially lowered light blinds at the two western pairs.
    if(i<=1)F.plane(a+.031,b-.031,.668,h+.038,t-.041,i?[.538,.593,.604,1]:[.683,.66,.618,1]);
  }
  // Conduit along the joint under the upstairs windows.
  F.tube([5.431,.41,2.611],[11.621,.41,2.611],.022,iron);
  F.tube([5.366,.404,2.538],[5.431,.41,2.611],.021,iron);
  F.tube([5.366,.404,.363],[5.366,.404,2.538],.021,iron);
  for(const x of [.445,10.462]){
    F.box(x-.548,x+.548,.326,.472,2.229,2.351,iron);
    F.plane(x-.46,x+.46,.319,2.252,2.306,light);
  }
  F.box(11.605,11.873,.068,.709,2.218,5.995,fascia);
  F.tube([11.784,.11,.067],[11.784,.11,5.893],.057,brick);
  F.box(-.025,1.082,.37,.589,2.145,2.234,iron);
  F.box(9.521,11.381,.399,.575,2.145,2.236,iron);
  // Two timber-edged planting beds, cut back around the lamp standard.
  F.box(2.161,9.116,-1.347,-1.229,.003,.282,brick);
  F.box(9.05,9.194,-1.618,.346,-.014,.403,faded);
  F.box(2.17,2.274,-1.347,.479,-.151,.275,brick);
  for(const x of [2.726,6.03,7.707])F.box(x-.045,x+.045,-1.262,.443,-.07,.253,brick);
  F.box(1.549,2.466,-.299,.493,-.201,.299,shade);
  F.box(1.574,2.446,-.286,.441,.296,.691,silver);
  F.plane(1.635,2.332,-.292,.368,.625,iron);
  for(let k=0;k<8;k++)F.plane(1.642,2.326,-.299,.376+.031*k,.389+.031*k,powder);
}

function canopy(U,x,half){
  const F=U.at(x,0);
  const pitch=.196;
  // East and west canopies have independent ridges and posts.
  for(const side of [-1,1]){
    const p=(s,y,off=0)=>[s*side,y,2.817-pitch*s+off];
    for(const [h,n,col] of [[0,1,iron],[-.099,-1,shade]]){
      F.face(p(0,-1.712,h),p(half,-1.712,h),p(half,.548,h),p(0,.548,h),[side*pitch*n,0,n*.981],col);
    }
    for(const y of [-1.72,-1.408,.381]){
      F.face(p(0,y),p(half,y),p(half,y,-.16),p(0,y,-.16),[0,-1,0],fascia);
      F.face(p(0,y,.025),p(half,y,.025),p(half,y,-.034),p(0,y,-.034),[0,-1,0],iron);
    }
    const e=side*half;
    F.box(e-.044,e+.043,-1.703,.549,2.347,2.553,fascia);
    F.box(e-.063,e+.061,-1.731,.541,2.523,2.575,iron);
    for(let j=1;j<6;j++){
      const s=j*half/6,h=2.711-s*pitch;
      F.box(side*s-.027,side*s+.027,-1.549,.462,h-.047,h+.012,brick);
    }
  }
  F.box(-.097,.097,-.976,.225,2.525,2.664,iron);
  F.box(-.077,.077,-.954,.206,2.506,2.542,milk);
}

function post(F){
  F.box(-.081,.081,-.08,.08,-.304,.216,faded);
  F.box(-.072,.072,-.071,.071,.181,.316,shade);
  F.box(-.064,.064,-.066,.066,2.242,2.54,fascia);
  F.box(-.101,.101,-.103,.103,2.294,2.342,shade);
}
function lamp(F){
  F.turn(0,0,[[-.136,.146],[.123,.146,iron],[.134,.081,steel],[4.557,.058,steel]],10,silver);
  F.tube([0,0,4.549],[-.108,-.347,4.719],.055,steel);
  const P=F.at(-.109,-.372,4.698,-.286);
  P.box(-.154,.154,-.377,.103,-.047,.086,silver);
  P.box(-.14,.14,-.358,.052,-.063,-.039,milk);
}
function tap(F){
  F.box(-.199,.197,-.183,.179,-.036,.165,shade);
  F.box(-.171,.17,-.147,.129,.16,.168,iron);
  F.tube([0,.03,.112],[0,.03,.623],.029,steel);
  F.tube([0,.03,.612],[0,-.184,.612],.025,steel,silver);
}
function cabinet(F){
  F.box(-.145,.138,-.137,.143,-.09,.057,iron);
  F.turn(0,0,[[.039,.091],[.566,.091,red],[.609,.059,red],[.617,.02,steel]],10,iron);
  F.box(-.046,.099,-.01,.021,.616,.698,iron);
  F.plane(-.043,.043,-.092,.253,.463,white);
}
export function clubPiece(m,f,g0){
  const a=hut.angle;
  const U=objectFrame(m,g0,hut.origin,a);
  if(f.westPiece==="clubSouth"){southernEave(U);return false;}
  if(f.westPiece==="clubGable"){
    if(f.id.endsWith("-e"))canopy(U,10.754,1.473);
    else canopy(U,.574,1.489);
    return true;
  }
  const [p,,q]=f.coords.map(toXY);
  const F=objectFrame(m,g0,[(p[0]+q[0])/2,(p[1]+q[1])/2],a);
  if(f.westPiece==="clubPost"){post(F);return false;}
  if(f.westPiece==="clubLight")lamp(F);
  if(f.westPiece==="clubTap")tap(F);
  if(f.westPiece==="clubRed")cabinet(F);
  return true;
}
