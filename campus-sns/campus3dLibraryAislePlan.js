// Wall desk between the stacks and the compact units. Compare
// IMG_1077 293.36, 293.83, 294.13 and 294.47. The left table foot
// stays at (16.88,34.98). Only one pair of rear chair feet, 36.01
// and 36.39, is visible here. The coat at 292.4 belongs to the short
// counter in the aisle (t=18.8,b=33.3).
import { northAisle as A } from "./campus3dLibraryGrid.js";

const pi=Math.PI;
const wallDraft=[1920428289,3242149799,2122262661,2138435173];
function complete(items,keys,original) {
  const match=items.filter(it=>keys.includes(original([it])));
  return match.length===keys.length && keys.every(key=>match.some(it=>original([it])===key)) ? match : null;
}
function workTable(f,original) {
  const old=complete(f.items,wallDraft,original);
  if(!old||!f.walls.some(w=>original([w])===1218914152))return f;
  const items=f.items.filter(q=>!old.includes(q));
  const item=(style,t,b,w,d,z,angle=pi/2,z0=0)=>items.push(A.place("white",style,t,b,w,d,z,angle,z0));
  items.push(A.place("table","aisleTable",16.635,36.223,2.528,.566,.722,pi/2));
  items.push({...A.place("chair","readingShell",17.088,36.196,.41,.473,.835,pi/2-.035),
    color:"#d9b963",shell:"beech",aisleSeat:"service"});
  item("galleryExtinguisher",16.503,34.639,.201,.201,.549);
  item("aisleSwitch",16.366,34.777,.072,.042,1.547,pi/2,1.421);
  item("stackClock",16.384,38.513,.395,.056,2.482,pi/2,2.087);
  item("aisleLabel",16.359,38.508,.148,.008,1.971,pi/2,1.857);
  for(const [j,b] of [37.731,38.202,38.67].entries()){
    item("aisleCart",16.689+j*.026,b,.612,.445,.922,0);
  }
  item("aisleSteps",16.776,39.158,.651,.414,1.536,0);
  const patch=A.rect(17.34,36.85,1.99,5.318);
  const rooms=[...f.rooms,{finish:"rubber",grid:[A.angle*180/pi,.5],coords:patch}];
  return {...f,items,rooms};
}


// Aisle hidden by the file shelves at 337–343 s. Backs seen over
// the L-shaped desks at 189.5, 245.13 and 370.13 s are on *this*
// line, not additional places at the corners. Distances for the hidden
// side use the previous plan. Desk numbers run west to east.
const twins=[390544760,3026960434,3958772913,1916338013,
  2596188429,171765129,3947582172,1708182563,2446767702,3444788819,110612991,2309581988,
  3043602124,2196953760,1621707706,2553676565,296284721,1072404236,196520920,3244546277];
const runs=[
  [13.509,[13.106,13.894],[13.102,13.898]],
  [15.483,[15.064,15.889],[15.086,15.871]],
  [18.634,[18.153,18.978],[18.216,19.045]],
  [20.608,[20.122,21.031],[20.195,21.012]],
];
function fileRows(f,original){
  const old=complete(f.items,twins,original);
  if(!old)return f;
  const items=f.items.filter(q=>!old.includes(q));
  for(const [index,[t,front,rear]] of runs.entries()){
    items.push({...A.place("table","readingLamp",t,22.057,1.974,1.18,.718,0),
      color:"#e6ca77",fileTable:true,index});
    for(const [side,xs] of [front,rear].entries()){
      for(const [k,x] of xs.entries()){
        const slot=k+2*side;
        const seen=[[0,1],[0],[0,1,2],[0,1,3]][index].includes(slot);
        const y=side?22.899:21.202;
        items.push({...A.place("chair","readingShell",x,y,.406,.472,.827,side?pi:0),
          color:"#d9b963",shell:"black",aisleSeat:"files",index,slot,estimated:!seen});
      }
    }
  }
  return {...f,items};
}

function gatePair(f,original){
  const two=complete(f.items,[1796506617,298926562],original);
  if(!two||!f.items.some(q=>q.style==="portalTerminals"))return f;
  return {...f,items:f.items.map(it=>{
    if(!two.includes(it))return it;
    const slot=A.center(it)[1]>23.33?1:0;
    return {...it,coords:A.rect(2.163,22.877+slot*.943,.393,.469,pi/2),
      shell:"beech",aisleSeat:"entryPC",slot};
  })};
}

export function aislePlan(f,original){
  const work=workTable(f,original);
  return gatePair(fileRows(work,original),original);
}
