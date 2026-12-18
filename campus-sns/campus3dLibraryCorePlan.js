// The main stair is between the west counter and the elevator. Do
// not confuse its bottom four treads with the outdoor entrance stair.
// IMG_1077, 851.27–866.47 (93 cameras), 891.43–901.40 (61 cameras).
// Following the nosing ridges yields 24+10 and 20+4 risers on descent.
// Fit lengths and heights to the surveyed floors, pinning the top ends
// before locating the intermediate landings and the blue reader pair.
import { northAisle as A } from "./campus3dLibraryGrid.js";

const runs={
  b1:{start:-1.107,near:-1.997,far:-3.565,end:-9.251,
      lower:4,upper:20,z:4.5,width:1.39,b:23.066,topB:23.183,
      sources:[468599842,2347269190],landing:2396017201},
  "1f":{start:.397,near:-2.055,far:-3.319,end:-9.428,
      lower:10,upper:24,z:4.8,width:1.34,b:23.043,topB:23.075,
      sources:[131030937,3026095848],landing:2337464058},
  // 821.37–831.97. The 16+8 count checks out, but the shorter old
  // treads put the lower strip about .69 m too close to the lift.
  // Joint fit to 7 views constrained by the floor rise of 4.08 m.
  "2f":{start:1.176,near:-.949,far:-2.432,end:-6.986,
      lower:8,upper:16,z:4.08,width:1.34,b:23.08,topB:23.074,
      sources:[707522578,231274456],landing:3873217702},
};
export const coreRun=id=>runs[id];
const gateItems=[2594569793,4136184729,1372481503];

// The horizontal rail turns *up* the next stair. There is no rail
// across the void below the next landing. Its far edge can be seen
// at 891.77/893.60/894.37, at t=.415/.463/.473, b=22.448/22.437/22.389.
const wells={
  "1f":{hole:3397948569,rail:2978249264,
    ring:[[-9.251,22.486],[.397,22.368],[.397,23.867],[-9.251,23.966]]},
  "2f":{hole:2998350460,rail:2510040242,
    ring:[[-9.428,22.364],[.484,22.366],[.484,23.796],[-9.428,23.81]]}
};
export function wellCut(id,coords){
  const w=wells[id];
  if(!w || coords?.length!==4)return coords;
  const [x,y]=A.plan(coords[0]),[u,v]=A.plan(coords[1]);
  const front=id==="1f"?-9.251:-9.432;
  if(Math.abs(x-front)>.008 || Math.abs(y-w.ring[0][1])>.035 ||
     Math.abs(u-(id==="1f"?-5.254:-5.083))>.008 || Math.abs(v-22.4)>.045)return coords;
  return w.ring.map(A.coord);
}

function withWell(f,id,original) {
  const w=wells[id];
  if(!w || !f.coreFlight)return f;
  const hole=f.holes?.find(h=>original([h])===w.hole);
  const guard=f.walls?.find(g=>original([g])===w.rail && g.h===1.1);
  if(!hole || !guard)return f;
  const coords=wellCut(id,hole.coords);
  return {...f,
    holes:f.holes.map(h=>h===hole?{...h,coords,ceil:false}:h),
    walls:f.walls.map(g=>g===guard?{...g,coords:coords.slice(0,2),coreGuard:id}:g)};
}

function entry(items){
  // At 863.43/864.60 the stair-side edges project to t=1.03–1.05.
  // The sensor is on the right exiting, the card plate on the left.
  for(const [bay,b] of [22.484,23.585].entries()){
    items.push({...A.place("flapgate","coreReader",1.581,b,1.083,.159,.909),bay});
  }
  items.push(A.place("mat","coreWarning",.811,23.046,.289,.912,.014,0,-.004));
}

function measuredRuns(f,id,original) {
  const q=runs[id];
  if(!q || f.coreFlight || !f.ceiling || !f.stairs?.length)return f;
  const index=st=>q.sources.indexOf(original([st]));
  const parts=f.stairs.filter(st=>index(st)!==-1 && st.kind==="rubber" && st.flush);
  const deck=f.items.find(it=>it.kind==="platform" && original([it])===q.landing);
  if(parts.length!==2 || !deck)return f;
  const low=id==="b1",z=q.z*q.lower/(q.lower+q.upper);
  const {start,near,far,end,b,topB,width}=q;
  const side=x=>b+(topB-b)*(x-start)/(end-start);
  const point=x=>A.coord([x,side(x)]);
  const stairs=f.stairs.map(s=>{
    if(!parts.includes(s))return s;
    const lower=index(s)===0;
    return {...s,coords:(lower?[start,near]:[far,end]).map(point),
      width,steps:lower?q.lower:q.upper,z0:lower?0:z,rise:lower?z:q.z-z,
      coreFlight:id,upperRun:!lower};
  });
  const rect=(x,y,dy=0)=>[[x,-1],[y,-1],[y,1],[x,1]].map(([u,s])=>
    A.coord([u,side(u)+s*(width*.5+dy)]));
  let items=f.items.map(it=>it===deck?
    {...it,coords:rect(far,near),z1:z,z0:low?0:z-.21,style:"coreLanding",coreFlight:id}:it);
  if(id==="1f") {
    const old=items.filter(it=>(it.kind==="flapgate" || it.style==="studs") &&
                              gateItems.includes(original([it])));
    if(old.length===3) {
      items=items.filter(it=>!old.includes(it));
      entry(items);
    }
  }
  const ceiling={...f.ceiling};
  if(low) {
    ceiling.holes=(ceiling.holes || []).map(h=>original([h])===1477093259 ?
      {...h,coords:wells["1f"].ring.map(A.coord)}:h);
  } else if(id==="2f") {
    items.push(A.place("mat","coreStuds",1.551,b,.291,.933,.006,0,0));
  } else {
    // Carry the cut past the full change of direction of the handrail.
    ceiling.holes=(ceiling.holes || []).map(h=>original([h])===1746177856 ?
      {...h,coords:wells["2f"].ring.map(A.coord)}:h);
  }
  return {...f,coreFlight:id,stairs,items,ceiling};
}

// The hatch, green-lit wall switch and the two black downlights are
// visible separately at 896.23, 898.43 and 900.07. Respect the existing
// portal return: it is also the partition behind the PC desks.
function lowerEnd(f,original) {
  const tiles=f.rooms?.find(r=>r.finish==="rubber" && original([r])===611919683);
  const wallKeys=[2889803133,381077471,3895960464,4060213392,16455236];
  const old=f.walls.filter(w=>w.kind==="conc" && w.h===3.9 && wallKeys.includes(original([w])));
  if(!tiles || old.length!==5 || !f.items.some(q=>q.style==="portalReturn"))return f;
  // Several short segments were doubled or left a gap under the deck.
  // Line up their backs with the fittings on the public side. Open the
  // inside face out enough to clear both newels at the lower landing.
  const partition=(t,a,b,y,dy)=>({kind:"conc",t,h:4.212,
    coords:[[a,y],[b,y+dy]].map(A.coord),coreSide:true});
  const walls=f.walls.filter(q=>!old.includes(q));
  walls.push(partition(.17,-.061,-8.754,22.278,.066),
    partition(.223,1.026,-8.809,23.934,.101));
  const items=f.items.slice();
  // The fittings remain flush with the solid walls. Keep the side
  // passage open, in particular at the rightward turn past the switch.
  items.push(A.place("white","coreLintel",.486,23.117,.266,1.519,4.22,0,3.466));
  items.push(A.place("white","coreHatch",1.012,22.932,1.118,.022,2.276,-Math.PI/2,.008));
  items.push(A.place("white","coreSwitch",-.176,22.388,.152,.054,1.448,Math.PI,1.291));
  for(const [i,x,y,h] of [[0,-3.557,22.49,3.585],[1,-1.242,22.475,2.989]]){
    items.push({...A.place("white","coreLight",x,y,.216,.228,h+.094,Math.PI,h-.13),lamp:i});
  }
  const grid=[A.angle*180/Math.PI+45,.099];
  const rooms=f.rooms.map(r=>r===tiles?{...r,finish:"herring",grid}:r);
  return {...f,walls,rooms,items};
}

export function corePlan(f,id,original){
  if(id==="3f"){
    const rail=f.walls.find(g=>original([g])===3754240980 && g.kind==="glass" && g.h===1.1);
    if(!rail)return f;
    // Looking back across the well at 809.77 s the ceiling is continuous.
    // The opening down to 2F must not punch through the top-storey roof.
    const holes=f.holes?.map(q=>original([q])===2024369723?{...q,ceil:false}:q);
    return {...f,holes,walls:f.walls.map(w=>w===rail?{...w,coreGuard:id}:w)};
  }
  const plan=measuredRuns(f,id,original);
  if(plan===f)return f;
  return id==="b1"?lowerEnd(plan,original):withWell(plan,id,original);
}
