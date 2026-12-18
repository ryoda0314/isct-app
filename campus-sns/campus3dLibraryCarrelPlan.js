// IMG_1077 at 486.7–491.1, then 494–506 s. The private desks sit
// *outside* the area of studded rubber. Use the line of the round
// columns and the dark-to-light change in the floor as separate datums.
import { stacks as S, northAisle as A } from "./campus3dLibraryGrid.js";

const navy="#25262f",oak="#d9b963",pi=Math.PI;
const diagonal=.44583;
const angled=it=>{
  const [x,y]=S.center(it);
  return x>15.2 && x<24.128 && y>34.13 && y<38.43;
};
const privateChair=it=>{
  if(it.kind!=="chair")return false;
  const [x,y]=S.center(it);
  return x>24.5 && x<25.2 && y>16 && y<26.11;
};
const cabinChair=it=>{
  if(it.kind!=="chair")return false;
  const [x,y]=S.center(it);
  return x>19.3 && x<21.4 && y>19 && y<21;
};
function inset(f,original) {
  if(f.rooms?.length!==1 || original(f.rooms)!==4090553692)return f.rooms;
  const r=f.rooms[0];
  // At 481 s the seam crosses just south of the column. It passes
  // along the outside of the booths instead of bisecting the stacks.
  const turn=[[12.493,15.848],[13.226,16.416],[14.075,17.095],
    [15.577,18.649],[16.726,19.956],[17.739,21.137],[18.692,21.893],
    [20.449,23.233],[21.336,23.867],[23.408,25.047],[24.757,25.774],
    [25.872,26.358],[26.454,26.673]];
  const xy=(t,b)=>[t*Math.cos(diagonal)-b*Math.sin(diagonal),t*Math.sin(diagonal)+b*Math.cos(diagonal)];
  const door=[[40.66,24.39],[38.528,24.39],[38.528,28.766],[40.684,28.766],[40.684,24.372]];
  return [{...r,coords:[...r.coords.slice(0,34),...turn.map(S.coord),...r.coords.slice(52,58),
    ...door.map(([t,b])=>S.coord(xy(t,b))),...r.coords.slice(58)]}];
}
// Coordinates are in the grid of the sliding stacks, from left to
// right looking towards the glazing. Seconds refer to IMG_1077. At
// 506.25 a second blue back appears beyond the coat. At 503.73 another
// label-free seat is visible between the two readers of the middle bay.
const northSeats=[
  [[-.868,.297,-4,506.25],[-.218,.585,-8,505.25],[.759,.277,-1,504.25]],
  [[-.917,.554,4,503.73],[-.077,.311,5,503.40],[.723,.568,-2,502.03]],
  [[-.846,.567,2,500.49],[-.117,.287,-3,496.9],[.714,.552,1,497.16]],
];
function northernWindows(f,out,original){
  const group=it=>angled(it)&&(it.kind==="chair" || it.kind==="table");
  if(original(f.items.filter(it=>it.kind==="chair"&&angled(it)))!==3073091211 ||
     original(f.items.filter(it=>it.kind==="table"&&angled(it)))!==4066465727)return out;
  const items=out.filter(it=>!group(it));
  // Two independently switched linear lights over three places.
  for(const [index,row] of northSeats.entries()){
    const t=30.459+3.158*index,b=24.429;
    const top=A.place("table","fanDesk",t,b,2.49,.601,.717);
    items.push({...top,bank:"north",index,places:row.length});
    for(const [slot,[du,back,angle,sighting]] of row.entries()){
      const turn=angle*pi/180;
      const it=A.place("chair","journalChair",t+du,b-back,.496,.493,.813,turn);
      items.push({...it,color:navy,bank:"north",index,slot,sighting,
        pullOut:(.608-back)/Math.cos(turn)});
    }
  }
  // The conduit runs to the floor on the exposed side of the pier.
  items.push(A.place("white","fanSwitch",32.128,24.135,.124,.057,1.293));
  items.push(A.place("white","fanNotice",38.373,24.15,.212,.015,1.646,0,1.396));
  items.push(S.place("white","endExtinguisher",25.575,38.508,.197,.19,.552,-pi/2));
  return items;
}

function singleDesks(f,out,original){
  if(original(f.items.filter(privateChair))!==2728106742)return out;
  const items=out.filter(it=>!privateChair(it));
  for(let index=0;index<6;index++){
    const y=16.741+1.578*index;
    const table=S.place("table","boothDesk",24.948,y+.374,1.551,.71,.719,pi);
    // From the end of the aisle only the penultimate chair can be
    // identified between the upright and the edge of the partition.
    const seen=index===4,angle=seen?.042:0,offset=seen?.572:.438;
    const chair=S.place("chair","journalChair",seen?24.932:24.971,y+.374+offset,.475,.489,.807,pi+angle);
    items.push({...table,bank:"private",index},{...chair,bank:"private",index,slot:0,color:navy,
      sighting:seen?489.17:0,pullOut:(.636-offset)/Math.cos(angle)});
    // At 488.65 s the corner projects onto (24.14,24.63). The lower
    // wood panel and the fine frosted screen are both about 90 cm.
    items.push(S.place("white","boothPanel",24.943,y,1.614,.039,1.794));
    items.push(S.place("white","boothSide",24.126,y+.452,.921,.038,1.793,pi/2));
  }
  // The video looks back along the exposed edge of the final return
  // at 491.067. This pane closes the sixth booth, not a seventh desk.
  items.push(S.place("white","boothPanel",24.933,26.209,1.638,.039,1.794,pi));
  return items;
}
function sharedDesk(f,out,original){
  if(original(f.items.filter(cabinChair))!==2178350651)return out;
  const items=out.filter(it=>!cabinChair(it));
  // The opposite side of the isolated enclosure is not visible.
  // Retain the four positions from the plan and leave the entry open.
  const x=20.224,y=20.033;
  const table=S.place("table","mapleFour",x,y,1.723,1.062,.714,pi/2);
  items.push({...table,bank:"booth",index:0});
  for(const s of [-1,1])for(const j of [-1,1]){
    const it=S.place("chair","readingShell",x+s*.701,y+j*.432,.411,.478,.829,s*pi/2);
    items.push({...it,bank:"booth",index:0,slot:(s===-1?0:2)+(j+1)/2,shell:"amber",color:oak,pullOut:.136});
  }
  // West corner seen at 484.20, 484.80, 485.07 s. Three rays at the
  // foot meet at x=18.86–18.88, y=21.62–21.64 in the stack grid.
  items.push(S.place("white","boothPanel",x,21.612,2.718,.042,1.801));
  for(const s of [-1,1])
    items.push(S.place("white","boothSide",x+s*1.338,20.207,2.768,.041,1.801,-s*pi/2));
  return items;
}

function narrowDesks(f,out,original){
  // Both groups had the seat backs towards the table. Keep positions
  // where the passage turns out of view behind the two end piers.
  for(const east of [false,true]){
    const pick=kind=>it=>{
      if(it.kind!==kind)return false;
      const [x,y]=S.center(it);
      return east?x>21.98 && x<24.58 && y>39 && y<42.57:x< -6.61 && y>28 && y<33.6;
    };
    const chair=pick("chair"),desk=pick("table");
    if(original(f.items.filter(chair))!==(east?3479450520:3163170634) ||
       original(f.items.filter(desk))!==(east?136461119:3694267239))continue;
    const tables=f.items.filter(desk);
    const yaw=diagonal+(east?1:-1)*pi/2;
    out=out.map(it=>{
      if(!chair(it) && !desk(it))return it;
      const [x,y]=S.center(it);
      const index=tables.findIndex(q=>Math.hypot(x-S.center(q)[0],y-S.center(q)[1])<.72);
      if(index<0)return it;
      const bank=east?"eastEnd":"westEnd";
      if(desk(it))return {...S.place("table","compactDesk",x,y,.876,.686,.718,yaw),index,bank};
      return {...S.place("chair","readingShell",x,y,.417,.435,.813,yaw),index,bank,color:oak,slot:0,pullOut:.078};
    });
  }
  return out;
}

export function carrelPlan(f,original) {
  let items=northernWindows(f,f.items,original);
  items=singleDesks(f,items,original);
  items=sharedDesk(f,items,original);
  items=narrowDesks(f,items,original);
  return {...f,items,rooms:inset(f,original)};
}
