// Survey grid shared by W2, W3 and the two lecture halls. Use the
// same cross-sections for the raised guard and body collision. In
// particular the W4 entrance opposite the stair must remain open.
import { entranceFrame, directory } from "./campus3dWestEntryPlan.js";

export const axis=entranceFrame([-63,-18.5],7.8);
const clayNorth=-23.19;
// The tree below the west end grows up beside the north rail. Leave
// its 183 mm cap and the edge of the slab clear, even in the wind.
export function clayCrownPlane(){
  const a=Math.cos(axis.angle),b=Math.sin(axis.angle);
  const [x,y]=axis.xy(clayNorth+.185,0);
  return [a,b,a*x+b*y,29.25];
}
const white=[.902,.873,.806,238/255];
const paint=[.895,.891,.87,1];
const sand=[.815,.734,.633,239/255];

export function bridgeRails(pb,f){
  if(!f?.westCrossing)return [];
  const [left,right]=f.westCrossing==="clay"?[-26.916,clayNorth]:
    f.westCrossing==="seven"?[-55.802,-52.338]:[-9.55,-3.465];
  const out=[];
  const {xy,elev}=pb;
  const openings=f.westCrossing==="clay"?[[7.875,10.478]]:[];
  // The north side of the EW deck is continuous. Interpolate the
  // actual grades even over the short sloping apron on the east.
  for(const s of [left,right]){
    for(let i=1;i<xy.length;i++){
      const a=xy[i-1],b=xy[i],dx=b[0]-a[0],dy=b[1]-a[1];
      const c=Math.cos(axis.angle),d=Math.sin(axis.angle);
      const t=(a[0]+63)*d-(a[1]+18.5)*c,L=dx*d-dy*c;
      if(Math.abs(L)<.009)continue;
      const z=u=>elev[i-1]+(elev[i]-elev[i-1])*(u-t)/L;
      const shift=u=>f.westCrossing==="seven"?(u-9.35)*.00368:0;
      let spans=[[Math.min(t,t+L),Math.max(t,t+L)]];
      if(s===left)for(const [l,r] of openings)
        spans=spans.flatMap(([a,b])=>[[a,Math.min(b,l)],[Math.max(a,r),b]]).filter(([a,b])=>b-a>.01);
      for(const [l,r] of spans){
        const a=axis.xy(s+shift(l),l),b=axis.xy(s+shift(r),r);
        out.push({a,b,z0:z(l),z1:z(r)});
      }
    }
  }
  return out;
}

// Both shells abut the same wall. Their floor plans already let the
// player pass, but the opaque outer faces used to cover all four doors.
// The leaf belongs to the classroom wall only, even at shared edges.
const twoDoorways=[[-15.6,-14.4],[-8.8,-7.6],[-6.9,-5.2],[1,2.2]];
function upperPassages(f){
  if(f.windows?.some(w=>w.linkDoor))return f;
  const hall=f.id==="w3-link";
  const spans=hall?twoDoorways.slice(1):twoDoorways;
  const holes=spans.map(([x,y])=>({
    kind:"opening",linkDoor:true,bottom:12.23,top:14.43,
    coords:[axis.at(x,-12.93),axis.at(y,-12.93)]
  }));
  if(hall){
    for(const s of [-9.9,3.4]){
      holes.push({kind:"opening",linkDoor:true,bottom:12.23,top:14.43,
        coords:[axis.at(s,-11.4),axis.at(s,-12.84)]});
    }
  }
  return {...f,windows:[...(f.windows||[]),...holes],westFinish:white,
    westPiece:hall?"labLink":undefined};
}
// The bridge vestibules use a right-handed floor frame. x increases
// to the right as seen from the approach. y increases into the building.
export const lobbyEntry={
  4:{s:-29.597,t:9.169,yaw:Math.PI/2},
  7:{s:-54.191,t:9.358,yaw:0},
};
function entryHall(f,westLobby){
  const {s,t,yaw}=lobbyEntry[westLobby],c=Math.cos(yaw),d=Math.sin(yaw);
  const at=(x,y)=>axis.at(s+c*x-d*y,t-d*x-c*y);
  const items=f.items.slice();
  const piece=(l,r,b,h,z0,z1)=>items.push({kind:"box",westHallPiece:true,z0,z1,
    coords:[at(l,b),at(r,b),at(r,h),at(l,h)]});
  if(westLobby===4){
    // Replace the red placeholder beside the door and keep all the
    // route geometry and user-placed objects around the stair intact.
    if(items[2]?.kind==="white"&&items[2].color==="#d94b3b")items.splice(2,1);
    piece(-1.612,-1.223,.25,2.057,0,1.533);
    piece(-1.613,-1.398,.831,1.262,1.618,2.189);
    piece(1.331,1.69,1.419,1.707,0,1.086);
  }else piece(-2.413,-1.951,.288,1.821,0,2.086);
  return {...f,westLobby,items};
}
function laboratory(f){
  if(f.id==="w2-4f-floor" && f.walls?.[3]?.doors?.length===4){
    return {...f,walls:f.walls.map((w,i)=>i===3
      ?{...w,doors:w.doors.map(([a,b])=>[a,b,"left"]),doorFinish:"timber",westReturn:true}:w)};
  }
  if(f.id==="w3-link"||f.id==="w2-4f")return upperPassages(f);
  if(f.id==="w3-3f" || f.id==="w4-3f" || f.id==="w7-3f"){
    const g={...f,walls:f.walls.map(w=>w.kind==="ext"?{...w,westReturn:true}:w)};
    return f.id==="w3-3f"?g:entryHall(g,f.id==="w4-3f"?4:7);
  }
  if(f.id==="w3-main")return {...f,westPiece:"threeGate",westFinish:white};
  if(f.id==="w4-main")return {...f,westPiece:"fourGate",westFinish:paint};
  if(f.id==="w7-main"){
    const windows=f.windows.map(w=>w.kind==="glassdoor" && w.bottom===9.03
      ?{...w,pull:"vertical",frame:"light"}:w);
    return {...f,westPiece:"sevenGate",westFinish:sand,windows};
  }
  if(f.id==="w7-hood" || f.id==="w7-bridge-post"){
    // w7ent1-2: insert three light pickets per half-metre gap.
    if(f.members?.length!==37)return f;
    const members=[...f.members];
    for(let i=3;i<f.members.length;i++){
      const a=f.members[i-1],b=f.members[i];
      for(const t of [.25,.5,.75]){
        const coords=a.coords.map((p,j)=>p.map((x,k)=>x+(b.coords[j][k]-x)*t));
        const zs=a.zs.map((h,j)=>h+(b.zs[j]-h)*t);
        members.push({...a,coords,zs,size:.021});
      }
    }
    return {...f,westFinish:[.677,.659,.621,217/255],members};
  }
  if(f.id==="w3-bridge-abut")return {...f,westFinish:white};
  if(/^w2-(main|north|south)$/.test(f.id))return {...f,westFinish:white};
  if(/^w4-(ev|para-\w)$/.test(f.id))return {...f,westFinish:paint};
  if(/^w7-para-/.test(f.id))return {...f,westFinish:sand};
  if(f.id==="wl1-main" || f.id==="wl2-main")
    return {...f,westPiece:f.id==="wl1-main"?"lectureOne":"lectureTwo",westFinish:paint};
  if(/^wl-deck-(rail-[ns][ew]|end)$/.test(f.id))return {...f,westPiece:"lectureRail"};
  if(f.id==="w3-ew-deck")return {...f,westCrossing:"clay",paving:"westClay",pavingBearing:7.8};
  if(f.id==="w3-bridge")return {...f,westCrossing:"three",paving:"westClay",pavingBearing:7.8};
  if(f.id==="wl-deck")return {...f,paving:"westClay",pavingBearing:7.8};
  if(f.id==="w7-bridge")return {...f,westCrossing:"seven",paving:"westClay",pavingBearing:7.8};
  return f;
}

export function bridgePlan(features){
  const out=features.map(laboratory), deck=out.find(f=>f.id==="wl-deck-rail-se");
  if(deck && !out.some(f=>f.id==="west-lecture-1-sign")){
    for(const [n,u] of [[1,-23.535],[2,-26.935]]){
      const f=directory("west-lecture-"+n+"-sign",axis,u,-36.48,deck.groundRef,"西講義棟"+n,.633);
      out.push({...f,base:8.594,height:10.314,boardText:["West Lecture "+n,"西講義棟"+n]});
    }
  }
  return out;
}
