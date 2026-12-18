// IMG_1077, 714–741 s. The long counter forms the outside of an L.
// On the walk back the fan, stepped service box and short edge of each
// polygon distinguish the same tables from the three rows behind them.
// Rows store centre in metres, heading of the 120° tip and occupied sides.
// Sides indicate the position of loose chairs, not a reservation capacity.
import { learning as L, isReadingFloor } from "./campus3dLibraryGrid.js";
import { bookTerrace, terraceWalls } from "./campus3dLibraryTerracePlan.js";
import { counterPlan } from "./campus3dLibraryCounterPlan.js";
import { windowRows, pentagon, workstations } from "./campus3dLibraryWindowRows.js";
import { upperReturns, returnLanding } from "./campus3dLibraryReturnPlan.js";
import { stayPlan } from "./campus3dLibraryStayPlan.js";
import { hillPlan } from "./campus3dLibraryHillPlan.js";
import { forecourtPlan } from "./campus3dLibraryForecourtPlan.js";
import { supportPlan } from "./campus3dLibrarySupportPlan.js";
import { libraryFoyer, libraryStreet } from "./campus3dLibraryLobbyPlan.js";
import { corePlan } from "./campus3dLibraryCorePlan.js";
import { bridgePlan, southStairPlan, connectSouth } from "./campus3dLibrarySouthStairPlan.js";
import { northStairPlan, connectNorth } from "./campus3dLibraryNorthStairPlan.js";
import { landingPlan } from "./campus3dLibraryLiftPlan.js";
import { stacksPlan } from "./campus3dLibraryStackPlan.js";

const rad=Math.PI/180;
const angle=Math.atan2(16.35418,34.27956);
const c=Math.cos(angle),s=Math.sin(angle);
export const oblique=(t,b)=>[t*c-b*s,t*s+b*c];
export const diagonal=([x,y])=>[x*c+y*s,y*c-x*s];
export const obliqueRect=(kind,style,t,b,w,d,h,yaw=0,z=0)=>
  L.place(kind,style,...oblique(t,b),w,d,h,angle+yaw,z);

function original(items) {
  // Preserve edits to any individual piece within a surveyed group.
  let h=0x811c9dc5;
  for(const it of items) {
    for(const v of [it.z0,it.z1,...it.coords.flat()]) {
      h=Math.imul(h^Math.round(v*1e7),0x01000193);
    }
  }
  return h>>>0;
}

export { pentagon };

function tableGroup(items) {
  for(const [i,[u,v,yaw,sides]] of workstations.entries()) {
    const a=yaw*rad,ca=Math.cos(a),sa=Math.sin(a);
    const coords=pentagon.map(([x,y])=>L.coord([u+x*ca-y*sa,v+y*ca+x*sa]));
    items.push({kind:"table",style:"studyPentagon",coords,z0:0,z1:.729,desk:i,angle:a});
    for(const side of sides) {
      const o=a+[-30,30,120,180,240][side]*rad;
      // There is a shallow space for the backrest under the worktop.
      // The pedestal is about 30 cm from the centre. Pulling up to a
      // table moves the seated eye back, without moving its collision ring.
      const r=(sides.length===3?.349:i===5?.348:.323)+((i*7+side)%5-2)*.012;
      const delta=((i*31+side*13)%15-7)*rad;
      // Two opposite cushions can be traced across 716.50–718.13 s.
      // They are offset along their edges and pushed in at different angles.
      const [x,y]=i===8?(side===2?[23.36,3.443]:[23.81,2.873]):[u+r*Math.cos(o),v+r*Math.sin(o)];
      const ch=L.place("chair","libraryCaster",x,y,.395,.43,.712,o+Math.PI/2+delta);
      items.push({...ch,desk:i,pullOut:.22});
    }
  }
}

function groupArea(items,h) {
  tableGroup(items);
  // Outside corner at (17.51,-2.525) in the diagonal window grid.
  const add=(...args)=>items.push(obliqueRect(...args));
  add("white","studyRail",19.04,-2.726,3.06,.402,.798);
  add("white","studyWing",17.711,-4.13,2.406,.402,.798,Math.PI/2);
  add("lounge","readingPad",19.242,-3.147,2.648,.44,.41,Math.PI);
  add("lounge","readingPad",18.131,-4.348,1.958,.437,.41,-Math.PI/2);
  add("white","studyBox",19.557,-2.711,.717,.253,1.38,Math.PI,.799);
  add("white","studyFan",17.699,-3.608,.278,.242,1.155,-Math.PI/2,.798);
  add("white","studyInfo",17.729,-2.755,.145,.105,1.018,-1.27,.798);
  add("white","studyPartition",28.59,-6.536,8.224,.236,h,-Math.PI/2);
  add("white","studyStand",28.284,-3.145,.468,.354,.851,-Math.PI/2);
  add("white","studyBoard",28.07,-8.39,.657,.474,1.53,-1.906);
  add("white","studySchedule",28.115,-9.763,.838,.452,1.376,-1.395);
}

// From the observed back edge to the centre of the curved shell.
// Preserve the approach point for standing up in the narrow aisles.
function windowSeats(items,id) {
  const old=items.filter(it=>it.kind==="chair" && it.style==="readingShell" && it.color==="#d9b963");
  if(original(old)!==(id==="2f"?1601728462:2733126147))return items;
  const available=old.slice().sort((a,b)=>{
    const rank=it=>{
      const p=L.center(it),q=diagonal(p);
      return p[1]<-q[1]?p[0]:100+q[0];
    };
    return rank(a)-rank(b);
  });
  const changed=new Map();
  let slot=0;
  for(const [west,row] of windowRows[id].entries()){
    // A chair moves from the return to the longer row on 3F.
    // Reuse only existing window-chair slots to preserve all other indices.
    for(const [t,d,turn,uncertain] of row){
      const a=(west?0:Math.PI)+turn*rad;
      const along=t-.232*Math.sin(a),cross=(west?-d:d)+.232*Math.cos(a);
      const [x,y]=west?oblique(along,cross):[along,cross];
      const coords=L.rect(x,y,.371,.479,a+(west?angle:0));
      const target=available[slot++];
      const pullOut=Math.max(.018,1.351-d);
      changed.set(target,{...target,coords,pullOut,windowSide:west,station:t,uncertain:!!uncertain});
    }
  }
  return items.map(it=>changed.get(it)||it);
}

// 3F. The dedicated terminals run parallel to the long window, on the
// *outside* of the first glass partition. Three joined desk modules remain
// visible between the screens. See 783.700 s looking toward the fan, then
// 792.400 s from the reverse aisle. Old wide shots help fill the blind end.
function terminalBank(items) {
  const add=(...args)=>items.push(obliqueRect(...args));
  const side=1.781;
  for(let i=0;i<3;i++) {
    add("table","terminalDesk",13.59+side*(i+.5),-3.557,side-.002,1.324,.714);
  }
  add("white","studyFan",13.861,-3.412,.273,.241,1.069,1.135,.714);
  for(const sign of [1,-1]) {
    const stations=sign>0?[14.493,15.97,17.482,18.56]:[14.14,15.506,16.94,18.295];
    const yaw=sign>0?Math.PI:0;
    for(const [j,t] of stations.entries()) {
      const turn=((j*5+sign+2)%7-3)*.022;
      const face=obliqueRect("white","educationPC",t,-3.557+sign*.289,.499,.537,1.124,yaw+turn,.714);
      items.push({...face,reverse:sign>0});
    }
    for(let i=0;i<8;i++) {
      const pulled=sign>0 && i===0;
      // On the narrower east return a few chairs are parked under the
      // edge, with their plywood backs just clear of it (791.5–792.5 s).
      const b=sign>0?(pulled?-2.558:-2.791):[-4.123,-4.161,-4.19,-4.2,-4.239,-4.273,-4.298,-4.319][i];
      const t=sign>0?13.926+.662*i+(pulled?.144:0):[14.142,14.827,15.488,16.161,16.885,17.481,18.053,18.635][i];
      const ch=obliqueRect("chair","readingShell",t,b,.364,.478,.838,
        yaw+(pulled?-.275:((i*7+sign+2)%9-4)*.011));
      items.push({...ch,color:"#d9b963",terminalSide:sign});
    }
  }
}

function teachingRooms(items) {
  // T and B are along and across the corridor. The tables were measured
  // in the original editor. Keep their angles, joins and chair counts.
  const furnished=[];
  for(const it of items) {
    if(it.style || (it.kind!=="chair" && it.kind!=="table")){
      furnished.push(it);
      continue;
    }
    const [t,b]=diagonal(L.center(it));
    if(t<19)continue;
    const room=t<22.16?1:t<25.317?2:b> -5.73?3:4;
    // The end chairs and a board share a narrow bay on the east side.
    // Draw the two table runs forward as units so all chairs keep their
    // relationships and the rolling feet clear the rearmost one.
    const shift=room===2?.482:room===1?.21:0;
    const coords=shift?it.coords.map(p=>{
      const [u,v]=L.plan(p);
      return L.coord([u-s*shift,v+c*shift]);
    }):it.coords;
    if(it.kind==="chair")furnished.push({...it,coords,room,style:"readingShell",color:"#d9b963"});
    else furnished.push({...it,coords,room,style:"studioDesk"});
  }
  terminalBank(furnished);
  const add=(...args)=>furnished.push(obliqueRect(...args));
  // The tall rolling writing boards sit just inside the glass. Their back
  // braces, not their writing surfaces, are seen from the east aisle.
  for(const [room,t,b,yaw] of [[1,20.89,-6.714,154.49],[2,24.011,-8.153,154.49],
      [3,25.681,-4.012,90],[4,27.688,-9.879,154.49]]) {
    furnished.push({...obliqueRect("white","rollingBoard",t,b,1.624,.528,1.919,yaw*rad),room});
  }
  for(const [room,t,b,yaw] of [[1,19.493,-3.525,73],[2,22.61,-3.519,69],
      [3,28.368,-4.66,260],[4,28.348,-7.3,268]]) {
    furnished.push({...obliqueRect("white","roomDisplay",t,b,1.141,.447,1.699,yaw*rad),room});
  }
  for(const [t,b] of [[19.838,-2.742],[23.179,-2.752],[26.668,-2.75],[25.802,-5.94]]) {
    add("white","roomStand",t,b,.475,.356,1.047,b< -5.5?.21:Math.PI);
  }
  for(const [t,b] of [[19.808,-6.206],[22.977,-7.723],[28.449,-8.793]]) {
    add("white","roomBin",t,b,.478,.26,.316,-.445);
  }
  add("white","studyBox",19.86,-2.33,.832,.224,1.32,Math.PI,.733);
  add("white","caseBase",19.86,-2.33,.832,.224,.733,Math.PI);
  return furnished;
}

function roomWalls(walls,h) {
  const existing=w=>w.kind==="glass" && w.band && w.frame!=="recessed";
  if(original(walls.filter(existing))!==3120932461)return walls;
  const out=walls.filter(w=>!existing(w));
  const add=(a,b,doors,finish="frit")=>{
    const w={kind:"glass",coords:[L.coord(oblique(...a)),L.coord(oblique(...b))],h,t:.021,
      frame:"buttJoint",studyGlazing:finish};
    if(doors)Object.assign(w,{doors,doorFinish:"glass",hardware:"studyRoom"});
    out.push(w);
  };
  const south=t=>(2.536-s*t)/c;
  // Hinge toward each partition, always opening into the room. These were
  // continuous walls in the older interior. Walk and draw use the same gaps.
  const front=-2.467;
  add([28.767,front],[19.132,front],[[.306,1.321,"left"],[3.745,4.764,"left"],[6.916,7.927,"left"]],"plain");
  for(const t of [19.132,22.161,25.317])add([t,front],[t,south(t)]);
  add([19.132,south(19.132)],[28.767,south(28.767)],[[7.131,8.173,"left"]],"plain");
  add([25.317,-5.406],[28.767,-6.115]);
  add([28.767,-3.352],[28.767,-5.552]);
  add([28.767,-6.237],[28.767,-7.395]);
  return out;
}

function studioCore(items,h) {
  const add=(...args)=>items.push(obliqueRect(...args));
  add("white","studyVent",29.395,-2.54,1.256,.143,h,Math.PI);
  add("white","clockWall",31.668,-2.54,3.285,.143,h,Math.PI);
  add("white","eastReturn",29.894,-9.141,2.47,.114,h,-.445);
}

// Spot clusters measured on the ceiling planes, not the pale replicas
// visible in the floor or the reflections in the panes. The long slot
// follows the bisector of the wedge. The dark break is visible at 736.9 s.
function ceilingLights(items,id,z) {
  const lamp=it=>it.kind==="dlight" || it.kind==="light";
  const second=id==="2f";
  if(original(items.filter(lamp))!==(second?224294364:3210876152))return items;
  const out=items.filter(it=>!lamp(it));
  const add=(...args)=>out.push(obliqueRect(...args));
  const spot=(t,b)=>{
    const a=oblique(t,b);
    if(a[1]<.45 || t>37.64)return;
    add("dlight","readingSpot",t,b,.116,.116,z,0,z-.014);
  };
  const row=(n,t,b,u,v)=>{for(let i=0;i<n;i++)spot(t+i*u,b+i*v);};
  const strip=(t,T)=>{
    const tilt=-angle/2;
    add("light","readingSlot",(t+T)/2,(t+T)/2*Math.tan(tilt),(T-t)/Math.cos(tilt),.069,z,tilt,z-.018);
  };
  strip(10.051,25.017);
  strip(25.933,second?28.468:28.737);
  add("white","readingReveal",25.475,25.475*Math.tan(-angle/2),.937,.071,z,-angle/2,z-.016);
  if(second) {
    row(8,16.59,-2.579,1.557,-.212);
    row(8,16.551,-4.517,1.509,-.421);
    row(7,18.241,-6.062,1.522,-.505);
  } else {
    row(2,16.825,-2.587,1.552,-.189);
    row(3,16.773,-4.333,1.58,-.355);
    row(2,18.309,-5.611,1.611,-.023);
    for(const [t,b] of [[20.211,-3.313],[21.369,-3.315],[22.74,-3.537],[24.49,-3.758],
      [26.105,-3.507],[27.666,-3.643],[21.404,-5.977],[22.709,-6.547],[24.614,-6.994],
      [26.366,-7.182],[26.479,-8.31],[27.716,-7.759],[28.182,-8.805]])spot(t,b);
    // Square ceiling cassettes. With the mobile whiteboards the blades
    // and the thin glass butt joints read as three separate depth planes.
    for(const [t,b] of [[20.702,-5.52],[23.65,-4.055],[23.618,-6.663],[27.04,-3.79],[27.051,-8.027]]) {
      add("white","studioVent",t,b,.853,.846,z,0,z-.043);
    }
  }
  row(4,30.327,-1.74,2.02,0);
  for(const b of [-3.18,-5.971,-7.742,-8.96,-10.113,-11.734,-13.1,-14.38])spot(34.367,b);
  for(const [t,b] of [[27.62,-11.265],[29.331,-12.034],[31.057,-12.918],
    [32.72,-13.586],[35.927,-15.037],[37.233,-16.365],[36.59,-14.006],[37.353,-1.775]])spot(t,b);
  for(const [t,b,yaw] of [[16.01,-1.316,Math.PI/2],[32.613,-1.827,Math.PI/2],[33.887,-13.814,Math.PI/2-.444]]) {
    add("white","studyExit",t,b,.262,.024,z,yaw,z-.185);
  }
  for(const [t,b,r] of [[17.997,-2.005,.136],[33.014,-1.952,.11],[25.33,-9.38,.126],
    [29.65,-12.17,.115],[32.85,-13.198,.11],[21.272,-2.017,.128],[19.596,-6.977,.11]]) {
    add("white","ceilingDisc",t,b,r,r,z,0,z-.026);
  }
  return out;
}

// Drop only the suspended finish. The slab above, stair run and lift
// openings remain at their surveyed structural datums.
function upper(f,id) {
  const h=id==="2f"?2.55:2.50;
  const change=f.ceiling?.z===3.3 && !f.ceiling.sections;
  const ceiling=change?{...f.ceiling,z:h}:f.ceiling;
  let walls=change?f.walls.map(w=>w.h===3.3?{...w,h}:w.z02===3.27?{...w,z02:h-.03}:w):f.walls;
  const counters=counterPlan(f.items,walls,id,original,h);
  walls=counters.walls;
  let items=windowSeats(counters.items,id);
  if(change)items=ceilingLights(items,id,h).map(it=>{
    if((it.kind==="light"||it.kind==="dlight") && it.z0>=3.27 && it.z1<=3.3) {
      return {...it,z0:h-(3.3-it.z0),z1:h-(3.3-it.z1)};
    }
    if(it.kind==="white"&&it.z0===2.1&&it.z1===3.3)return {...it,z1:h};
    return it;
  });
  if(id==="2f") {
    const existing=it=>it.style==="groupStudy" || it.style==="bucket";
    if(original(items.filter(existing))===1681350752) {
      items=items.filter(it=>!existing(it));
      groupArea(items,ceiling.z);
    }
  } else if(original(items.filter(it=>!it.style&&(it.kind==="table"||it.kind==="chair")))===1658163239) {
    items=teachingRooms(items);
    const updated=roomWalls(walls,ceiling.z);
    if(updated!==walls)studioCore(items,ceiling.z);
    walls=updated;
  }
  walls=walls.map(w=>{
    if(w.frame!=="recessed"||w.kind!=="glass"||w.band?.[2]!==.98)return w;
    return {...w,band:undefined,studyGlazing:"outer",
      wingFrame:w.coords.length===4 && original([w])===3772837065};
  });
  if(change){
    walls=stayPlan(walls,id,original);
    items=upperReturns(items,walls,id,h,original);
  }
  const plan={...f,items,walls,ceiling};
  return returnLanding(id==="2f"?bookTerrace(plan,original):plan,id,original);
}

export function libraryStreetPlan(features) {
  const court=forecourtPlan(libraryStreet(features,original),original);
  const site=hillPlan(terraceWalls(supportPlan(court,original),original),original);
  return bridgePlan(southStairPlan(northStairPlan(site,original),original),original);
}

export function readingPlan(f) {
  if(!isReadingFloor(f)||!f.items?.length)return f;
  const id=f.id.slice(8);
  if(id==="2f" || id==="3f")return corePlan(landingPlan(upper(f,id),id,original),id,original);
  if(id==="1f")return libraryFoyer(corePlan(landingPlan(f,id,original),id,original),original);
  if(f.readingDetail)return f;
  const plan=corePlan(landingPlan(stacksPlan(f,id,original),id,original),id,original);
  return plan===f ? f : {...connectSouth(connectNorth(plan,id,original),id,original),readingDetail:true};
}
