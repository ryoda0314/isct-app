// The shared workstations and student support counter at Taki Plaza B1.
// The six D-shaped desks form ONE line from the counter to beneath the
// staircase. Calibrated with the shutter, pillar, end of the low cabinet
// and the 2-bay shelf at 241.72, 242.55 and 244.33 seconds of 1462.
import { place, centerOf } from "./campus3dTakiLayout.js";
import { toLngLat } from "./campusCoordinates.js";
import { plazaXY } from "./campus3dTakiSpace.js";

const blue=0x253456,lime=0x9da649,green=0x4b5635,grey=0x717273;
// B, aisle-side upholstery, window-side upholstery, offsets in B, clockwise
// angles from the seat-to-desk direction. 0723 304.67, 306.51, 308.16,
// 315.24 and 1462 241–245. Castors of the fifth aisle chair at 241.726
// put its left front wheel north of the back rather than south of it.
export const interviewRow=[
  [20.812,green,blue,-.157,.109,-.223,-.145],
  [22.237,lime,grey,-.102,.01,-.106,.079],
  [23.655,blue,green,-.136,.042,-.23,-.156],
  [25.066,blue,green,-.061,.083,-.06,.057],
  [26.495,green,green,-.219,.044,-.412,-.025],
  [27.923,grey,grey,-.072,.033,.048,.025]
];
function interview(){
  const list=[];
  for(const [i,[b,left,right,y,z,t,u]] of interviewRow.entries()){
    const x=i<4?18.312:18.417;
    list.push({...place("table","interview",x,b,.846,1.234,.724),variant:i},
      {...place("chair","interviewChair",x-.566,b+y,.523,.54,.798,-Math.PI/2-t),cloth:left},
      {...place("chair","interviewChair",x+.598,b+z,.523,.54,.798,Math.PI/2-u),cloth:right});
  }
  return list;
}
const pi=Math.PI;
const wood=(x,y,t)=>place("woodchair","greyPly",x,y,.469,.493,.794,t);
const study=(x,y,t)=>place("table","lowStudy",x,y,1.193,.782,.736,t);
export function sharedWork(){
  return [
    place("table","pcBank",13.152,24.815,1.849,1.811,.733),
    // 1081 1.86, 0723 300.40–303.51, 1462 235.64 & 246.90. Four screens,
    // two from either side, with the two chairs on the east pushed together.
    wood(12.073,24.299,-1.61),wood(12.018,25.196,-1.491),
    wood(14.284,24.439,1.611),wood(14.296,25.055,1.541),
    place("openshelf","whiteStack",10.811,23.961,2.764,.422,1.14,pi/2),
    // A return to the right of the pier in 1462 at 236.81. The fourth
    // back is obscured by a bag. See the opposite side in 0723 at 301.69.
    study(12.694,21.94,0),
    wood(12.296,22.519,pi-.02),wood(12.947,22.493,pi+.058),
    wood(12.38,21.306,-.093),{...wood(12.978,21.327,.056),estimate:true},
    place("box","readingFan",11.563,21.003,.295,.306,.719,-.645),
    // 1462 at 244.33 shows all four separate chairs at this table.
    study(14.459,21.239,pi/2),
    wood(13.945,20.919,-pi/2-.036),wood(13.929,21.508,-pi/2+.011),
    wood(15.033,20.926,pi/2-.035),wood(15.011,21.531,pi/2+.017),
    place("rack","columnRack",14.254,22.456,.484,.322,1.379,pi/2),
    place("rack","columnRack",13.802,22.938,.476,.309,1.361,pi),
    place("white","fileCounter",12.877,20.249,4.335,.592,1.177),
    place("box","readingFan",15.421,20.381,.305,.305,.722,.373),
    ...interview(),
    place("openshelf","supportStack",20.12,24.439,1.816,.402,1.166,-pi/2),
    place("table","wallLedge",20.171,22.289,2.183,.391,.738,-pi/2),
    place("rack","windowLamp",20.249,25.599,.309,.299,1.602,-pi/2),
    place("rack","supportCart",16.688,18.692,.7,.381,1.263,pi),
    // One opening across the counter in both walks. The shutter rides on
    // the public side of the ledge. No posts interrupt the service bays.
    place("counter","supportWindow",16.026,17.034,9.202,.669,1.044,pi),
    place("vending","terminal",9.619,16.504,.638,.592,1.541,pi),
    place("rack","terminalNotes",10.157,16.529,.407,.412,1.557,pi),
    place("vending","terminal",10.721,16.504,.638,.592,1.541,pi),
    // Three bent plywood stools seen along the drawer bank in 0723 at
    // 318.39 s. Two can also be seen head-on in 1462 at 244.33.
    ...[16.024,15.037,14.083].map(x=>place("stool","bentStool",x,18.522,.302,.302,.443,.06*x))
  ];
}
// The white wall behind the support desks turns a corner into a flush
// glass wall. The glazed face is on the corridor, not behind the bookcase.
// 0723 313.9–315.1 & 320.6–325.8, 1462 242.55. Keep both surveyed doors
// into the smaller rooms on the other side of the passage.
const xy=(x,y)=>toLngLat(plazaXY(x,y));
export const supportWall=20.389;
export function studyWall(w){
  const [x,y]=centerOf(w);
  if(w.kind==="glass" && w.coords.length===4 && Math.abs(x-23.29)<.12 && Math.abs(y-22.84)<.12){
    const corner=xy(20.561,20.158),end=xy(20.561,25.633);
    const south=[corner,w.coords[3]];
    return [
      // The back of the student staff room is the glazed light court.
      {kind:"wall",coords:[xy(21.333,25.77),end]},
      {kind:"wall",coords:[end,corner],t:.344},
      {...w,coords:south,frame:"buttJoint",h:2.602,plazaPane:true},
      {kind:"wall",coords:south,z0:2.596,t:.187}
    ];
  }
  if(w.kind==="wall" && w.coords.length===2 && Math.abs(x-23.34)<.1 && Math.abs(y-23.75)<.1){
    return [{...w,coords:[xy(20.571,23.761),w.coords[1]]}];
  }
  return [w];
}

export function oldWork(it){
  if(it.style && it.style!=="plywood")return false;
  const [x,y]=centerOf(it);
  if((it.kind==="louver" || it.kind==="counter") &&
    x>11.38 && x<20.66 && y>16.84 && y<17.43)return true;
  if(x<10.3 || x>20.61 || y<18.5 || y>29.4)return false;
  if(y>26.4)return x>17 && (it.kind==="table" || it.style==="plywood");
  if(x<11.3)return it.kind==="openshelf";
  if(it.kind==="dark")return x>12.21 && x<14.11 && y>23.7;
  if(it.kind==="rack")return x>20 && y<23;
  return ["table","chair","woodchair"].includes(it.kind);
}
