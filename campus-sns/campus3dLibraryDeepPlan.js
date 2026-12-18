// IMG_1077 457.6–483.4 s and the reverse pass at 552.4–564 s.
// The small plan on the wall at 539 s shows the *former* arrangement.
// Calibrate against the ends of the journal runs and fixed floor grilles.
import { westScreens } from "./campus3dLibraryWashPlan.js";
import { journalPlace, westPlace, squarePlace, glazedPlace, screenPlace } from "./campus3dLibraryJournalSeats.js";
import { journalRuns } from "./campus3dLibraryJournals.js";
import { flightPlan } from "./campus3dLibraryFlightPlan.js";
import { lecturePlan } from "./campus3dLibraryLecturePlan.js";
import { refreshPlan } from "./campus3dLibraryRefreshPlan.js";
import { compactFloor } from "./campus3dLibraryCompact.js";
import { carrelPlan } from "./campus3dLibraryCarrelPlan.js";
import { deepRoof } from "./campus3dLibraryDeepRoofPlan.js";
import { stacks as S } from "./campus3dLibraryGrid.js";

const oak="#d9b963",navy="#25262f";
const meeting=it=>it.kind==="table" && it.color==="#e7dfc6";
const eastSeat=it=>{
  if(it.kind!=="chair")return false;
  const [x,y]=S.center(it);
  return x>15 && x<22.51 && y<18.3;
};

function eastRows(items,original) {
  if(original(items.filter(meeting))!==2620997437 ||
    original(items.filter(eastSeat))!==3959503729)return items.slice();
  const out=items.filter(it=>!meeting(it)&&!eastSeat(it));
  function table(x,y,n,bank,index) {
    const it=S.place("table","journalDesk",x,y,n*.798,1.404,.72);
    out.push({...it,bank,index,places:n});
    for(const s of [-1,1])for(let j=0;j<n;j++){
      const {dx,dy,turn,sighting,pullOut}=journalPlace(index,s,j,bank);
      const yaw=(s===1?Math.PI:0)+turn;
      const chair=S.place("chair","journalChair",x+dx,y+dy,.512,.512,.805,yaw);
      out.push({...chair,color:navy,bank,index,slot:j,side:s,sighting,pullOut});
    }
  }
  // Ten double-sided rows. The passage following the second row is
  // wider. The aisle drifts in by about 12 cm over the length of the run.
  const rows=[-13.558,-10.927,-7.103,-4.275,-1.529,1.195,3.946,6.722,9.466,12.229];
  rows.forEach((y,j)=>table(16.81-j*.014,y,3,"aisle",j));
  // Three shallow rows beyond the tenth. Follow the direction of
  // the screens, alternating sides instead of placing two chairs back
  // to back between the tops. The far positions are inferred from the
  // return of each baffle and the space available before the round pier.
  [14.524,16.409,18.237].forEach((y,index)=>{
    const x=16.646;
    const it=S.place("table","screenRow",x,y,2.398,.784,.72);
    out.push({...it,bank:"screen",index,places:3});
    for(let j=0;j<3;j++) {
      const {dx,dy,side,turn,sighting,pullOut}=screenPlace(index,j);
      const yaw=(side===1?Math.PI:0)+turn;
      const chair=S.place("chair","readingShell",x+dx,y+dy,.418,.456,.824,yaw);
      out.push({...chair,bank:"screen",index,slot:j,side,shell:"amber",color:oak,sighting,pullOut});
    }
  });
  // The two desks beyond the posts, seen through separate openings
  // at 455.8–458.0 s. Fit the south chair relative to the extinguisher
  // and the north desk end relative to the second grey return.
  table(21.485,-14.713,3,"end",0);
  table(21.482,-11.635,3,"end",1);
  // The square maple tops in the light well differ from the adjacent
  // six-place desks. The corners and trailing socket cord can be seen
  // from both sides of the column at 564.4, 565.6 and 568.0 s.
  for(const [index,y] of [-5.517,-2.753,-.02,2.712,5.45].entries()){
    const x=20.224;
    const it=S.place("table","mapleFour",x,y,1.402,1.397,.711);
    out.push({...it,bank:"well",index,places:2});
    for(const s of [-1,1])for(let j=0;j<2;j++){
      const {dx,dy,turn,sighting,pullOut}=squarePlace(index,s,j);
      const chair=S.place("chair","readingShell",x+dx,y+dy,.427,.45,.824,(s===1?Math.PI:0)+turn);
      out.push({...chair,color:oak,shell:"amber",bank:"well",index,slot:j,side:s,sighting,pullOut});
    }
  }
  return out;
}


const pitch=1.578;
const westTable=it=>it.kind==="table" && S.center(it)[0]>-5.6 && S.center(it)[0]<-4.7 && S.center(it)[1]<14;
const westSeat=it=>it.kind==="chair" && S.center(it)[0]>-4.8 && S.center(it)[0]<-4 && S.center(it)[1]<14;

function westRows(f,items,original) {
  if(original(f.items.filter(westTable))!==4171911427 ||
      original(f.items.filter(westSeat))!==3826144075)return items;
  const out=items.filter(it=>!westSeat(it));
  for(const [index,it] of out.entries()) {
    if(!westTable(it))continue;
    const [x,y]=S.center(it);
    const row=Math.round(y/(2*pitch));
    out[index]={...it,style:"journalCounter",bank:"west",index:row};
    // 423.8, 425.4, 429.37–431.13, 431.4–439.5 s. The third and
    // fourth stations are separated by one solid equipment cupboard.
    for(let slot=0;slot<3;slot++) {
      const {dx,dy,turn,sighting,pullOut}=westPlace(row,slot);
      const it=S.place("chair","journalChair",x+dx,y+dy,.507,.512,.794,Math.PI/2+turn);
      out.push({...it,color:navy,bank:"west",index:row,slot,sighting,pullOut});
    }
    if(row===3 || row===4) {
      const face=S.place("white","journalGlazing",-westScreens.b-.008,y,2.665,.016,2.014,Math.PI/2);
      out.push(face);
    }
    const d=x< -5.1?.761:.715;
    out.push(S.place("white","alcoveHead",x,y,2.655,d,3.196,Math.PI/2,2.011));
    out.push(S.place("glow","alcoveLight",x-.19,y,2.365,.075,2.012,Math.PI/2,1.974));
  }
  out.push(S.place("white","westService",-5.105,6.334,2.653,.762,3.197,Math.PI/2));
  out.push({...S.place("white","endExtinguisher",-4.842,6.26,.238,.238,.544,Math.PI/2),shield:true});
  out.push(S.place("white","alcoveHead",-5.066,-12.614,2.655,.719,3.197,Math.PI/2,2.011));
  out.push(S.place("glow","alcoveLight",-5.26,-12.614,2.37,.075,2.012,Math.PI/2,1.974));
  out.push(S.place("table","journalReturn",-5.069,-12.614,2.456,.7,.733,Math.PI/2));
  return out;
}

function deepFloor(f,items,original) {
  if(original(f.items.filter(it=>it.kind==="hatch"))!==1421585353)return items;
  const out=items.filter(it=>{
    if(it.kind!=="hatch")return true;
    const [x,y]=S.center(it);
    return y>13.82 || (x>4.84 && x<6.23);
  });
  const discs=[];
  for(let i=-5;i<=3;i++)discs.push([-3.511,2.134+2*pitch*i]);
  for(let i=-4;i<=4;i++)discs.push([14.974,1.052+i*2*pitch]);
  discs.push([14.991,-14.521],[-3.52,-16.135]);
  for(const x of [-.63,1.957,4.994,8.059,11.066,13.742,16.729])
    discs.push([x,-16.136]);
  for(const x of [5.01,11.045])discs.push([x,-14.64]);
  for(const [x,y] of [[19.677,3.919],[21.128,1.201],[21.449,6.921]])discs.push([x,y]);
  for(let j=-2;j<=3;j++)discs.push([22.387,.427+2*pitch*j]);
  for(const [x,y] of discs) {
    const it=S.place("hatch","floorDiffuser",x,y,.204,.204,0,0,-.01);
    out.push({...it,color:"#cecec8",slotted:true});
  }
  for(const [x,y,d] of [[-4.092,-15.279,.576],[.426,-15.203,.577],[5.202,-15.197,.581],
    [9.95,-15.152,.58],[15.728,-14.867,.58],[14.635,-12.608,.18],[14.631,-.005,.18],
    [14.625,6.361,.18],[18.966,3.304,.406],[19.241,8.207,.411]])out.push(S.place("hatch","powerHatch",x,y,d,d,.007,0,-.01));
  return out;
}

function windowRows(f,items,original) {
  const row=it=>S.center(it)[0]>22.63 && S.center(it)[1]<13.8;
  if(original(f.items.filter(it=>it.kind==="table"&&row(it)))!==4244883240 ||
    original(f.items.filter(it=>it.kind==="chair"&&row(it)))!==2530839554)return items;
  const out=items.filter(it=>!(it.kind==="chair" || it.kind==="table") || !row(it));
  // Three blind widths per full bay, two task lights and four seats.
  // 566.0 and 568.26 s show the middle pairs clearly, 569.93 shows
  // the far pair obliquely. Keep two at each partially occluded return.
  const turn=-Math.PI/2;
  const stations=[[-2.785,1.959],[.026,2.667],[3.182,2.667],[6.338,2.667],[9.494,2.667],[11.994,1.353]];
  for(const [index,[y,w]] of stations.entries()){
    const n=w<2?2:4;
    const it=S.place("table","wellDesk",23.371,y,w,.671,.716,turn);
    out.push({...it,places:n,bank:"glass",index});
    for(let j=0;j<n;j++) {
      const {dx,dy,turn:angle,sighting,pullOut}=glazedPlace(index,j);
      const seat=S.place("chair","readingShell",23.371+dx,y+dy,.412,.472,.839,turn+angle);
      out.push({...seat,color:oak,shell:"amber",bank:"glass",index,slot:j,sighting,pullOut});
    }
  }
  return out;
}

export function deepPlan(f,original) {
  let items=eastRows(f.items,original);
  items=westRows(f,items,original);
  items=windowRows(f,items,original);
  items=deepFloor(f,items,original);
  const plan=carrelPlan(deepRoof(f,journalRuns(items,original),original),original);
  const rooms=lecturePlan(refreshPlan(compactFloor(plan),original),original);
  return flightPlan(rooms,original);
}
