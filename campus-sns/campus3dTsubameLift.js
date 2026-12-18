// The lift seen at the far end of the 1F approach, IMG_1078 at
// 233.200–233.767. On 2F the camera passes it in opposite directions
// at IMG_1078 130.600–131.400 and IMG_1375 129.833–130.300.
import { centre, coord, place, plan, rect } from "./campus3dTsubameGrid.js";

export const liftCentre=38.052,liftFace=2.892,landingFace=2.655;
const wide=1.60,deep=2.40;
const west=liftCentre-wide/2,east=liftCentre+wide/2;
const jamb=liftCentre-.45,post=liftCentre+.45;
const old=(a,b)=>Math.abs(a-b)<.027;
const pt=([x,y])=>coord(x,y);
const path=p=>p.map(pt);
const original=(q)=>{
  if(!q?.coords || q.coords.length!==4)return false;
  const ref=[[38.25,3.5],[39.85,3.5],[39.85,5.9],[38.25,5.9]];
  return q.coords.every((p,i)=>{
    const [x,y]=plan(p);
    return old(x,ref[i][0]) && old(y,ref[i][1]);
  });
};
const shaft=()=>rect(liftCentre,liftFace+deep/2,wide,deep);
const floors=new Set(["w5-1f-floor","w5-2f-floor","w5-3f-floor","w5-4f-floor"]);

// Keep the stair landings and each stair door on the measured stair
// side of the core. Change only the link, with a return at the lift.
function faceWall(w,ground){
  if(!["wall","wbrick"].includes(w.kind))return [w];
  const [x,t]=plan(w.coords[0]),[u,v]=plan(w.coords.at(-1));
  const wall=pts=>({...w,coords:path(pts)});
  if(old(t,3.6) && old(u,38.25) && old(v,3.6)){
    const start=x<36?[[x,3.6],[36.6,3.6]]:[[36.6,3.6]];
    return [wall([...start,[36.6,landingFace+.091],[west,landingFace+.091]])];
  }
  if(old(t,3.6) && old(x,39.85)){
    const join=wall([[east,landingFace+.091],[39.42,landingFace+.091],[39.42,3.6],[39.849,3.6]]);
    delete join.doors;
    return [join,w];
  }
  if(old(x,38.15) && old(t,3.6)){
    return [wall([[west-.1,landingFace+.18],[west-.1,liftFace+deep+.10],
      [38.15,liftFace+deep+.10],...(w.coords.length===2?[[38.15,v]]:[[38.15,v],[u,v]])])];
  }
  if(ground && old(x,37.6) && old(t,-.40) && old(v,3.6))
    return [wall([[36.477,-.40],[36.477,2.75],[36.60,2.75]])];
  return [w];
}

function landing(f) {
  const ground=f.id==="w5-1f-floor";
  const items=f.items.map(q=>{
    if(q.kind==="lift" && original(q))return {...q,coords:shaft(),hall:liftFace-landingFace,
      panel:"strip",centreOpening:true};
    if(ground && (q.kind==="white" || q.kind==="red")){
      const [x,t]=centre(q);
      if(old(x,40.21) && t>3.1 && t<3.44)return {...q,coords:rect(39.157,
        q.kind==="red"?2.536:2.453,.355,q.kind==="red"?.041:.352)};
    }
    return q;
  });
  const upper=!ground && f.id!=="w5-2f-floor";
  const h=upper?2.948:ground?2.978:3.074;
  function part(x,r,y,b,z,H,kind,color){
    items.push(place(kind,(x+r)/2,(y+b)/2,r-x,b-y,z,H,{color}));
  }
  // The two sides of the landing are the cheeks of the opening.
  // Keep the strip panel and hall controls on the face, not buried
  // in the coarse shaft. The head clears the moving doors.
  part(west,jamb-.005,landingFace,liftFace+.004,0,h,"white","#efeeeb");
  part(post+.005,east,landingFace,liftFace+.004,0,h,"white","#e7e5e1");
  part(jamb-.005,post+.005,landingFace+.204,liftFace+.004,2.106,h,"white","#dddcd8");
  for(const [x,r] of [[jamb-.025,jamb],[post,post+.024]])
    part(x,r,landingFace-.009,liftFace,.013,h,"steel","#c8c6bd");
  const walls=f.walls.flatMap(w=>faceWall(w,ground));
  return {...f,items,walls,...f.holes?{holes:f.holes.map(q=>original(q)?{...q,coords:shaft()}:q)}:{}};
}

// Move the voids and all four landings together. A user-edited shaft
// is never replaced. The second pass over prepared data is a no-op.
export function liftLandings(features){
  const found=features.filter(f=>floors.has(f.id));
  if(!found.length || !found.every(f=>f.items?.some(q=>q.kind==="lift" && original(q)) &&
    (f.id==="w5-1f-floor" || f.holes?.some(original))))return features;
  return features.map(f=>{
    if(floors.has(f.id))return landing(f);
    if(f.id==="w5-sign-1f-floors" || f.id==="w5-sign-2f-floors"){
      const [x,t]=plan(f.coords[0]);
      if(old(x,40.25) && old(t,3.49))return {...f,lit:true,coords:[coord(39.15,landingFace-.039)],
        width:.453,height:.747,z:1.305,texts:f.texts.map(q=>({...q,x:q.x*.73,y:q.y*.575,h:q.h*.584}))};
    }
    return f;
  });
}
