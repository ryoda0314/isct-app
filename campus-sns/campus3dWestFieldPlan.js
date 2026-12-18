// W6: 09LD4655, s and t from (-214,107), rotated 7.7 degrees.
// Club building 3: origin at the southwest corner of its 66.2 m shell.
import { entranceFrame } from "./campus3dWestEntryPlan.js";
export const six=entranceFrame([-214,107],82.3);
export const club=entranceFrame([-217.19,-24.41],84.89);

// The frame helper's local second coordinate points right. Drawings
// use a conventional right-handed s,t grid with north at the top.
const xy=(frame,s,t)=>frame.xy(s,-t);
const at=(frame,s,t)=>frame.at(s,-t);
const corners=(frame,x,y,u,v)=>[[x,y],[u,y],[u,v],[x,v]].map(([a,b])=>at(frame,a,b));
const pale=[.893,.877,.833,1];
const wash=[.836,.834,.794,217/255];

// 99ed0aae... / DSCN4010-1: rounded cheeks flare out at the pavement.
// The back of the reveal and the 1.6 m moving opening stay in place.
export function sixCheek(side){
  const p=[];
  for(let i=0;i<=10;i++){
    const a=Math.PI/2*i/10;
    p.push([side*(1.1+.626*(1-Math.cos(a))),.626*(1-Math.sin(a))]);
  }
  return p;
}

function fieldParts(f){
  if(f.id==="w6-main" && f.carves?.length===1){
    const c=f.carves[0];
    // The enlarged aperture is finished with cylindrical returns.
    // The floor envelope still bounds the clear passage.
    const carve={...c,coords:corners(six,69.9,6.174,71.51,9.626)};
    return {...f,carves:[carve],letters:[],joints:undefined,
      westPiece:"six",westFinish:[.712,.684,.665,242/255]};
  }
  if(f.id==="w6-1f" && f.items?.some(it=>it.kind==="white" && it.color==="#d94b3b")){
    // Replace the old red rectangular marker with the cabinet, without
    // disturbing the elevator, the floor or any other equipment.
    return {...f,items:f.items.filter(it=>it.kind!=="white" || it.color!=="#d94b3b")};
  }
  if(f.id==="w6-ent-deck" && f.coords.length===2){
    return {...f,width:2.193,coords:[at(six,74.66,7.9),at(six,71.4,7.9),f.coords.at(-1)],
      z:[0,.2,.2],paving:"exposedFlags",pavingBearing:82.3};
  }
  if(/^w6-balc-/.test(f.id))return {...f,westFinish:wash};
  if(f.id==="cr3-1f"){
    // The shell used to show closed steel doors while the existing
    // wall openings let the player pass through them. Draw each leaf
    // once on the floor wall. The exterior lift lobby has no leaf.
    const windows=f.windows.map(w=>w.kind==="door"?{...w,kind:"opening"}:w);
    if(!windows.some(w=>w.kind==="opening" && w.coords.some(c=>club.local(c)[0]>62.89 && -club.local(c)[1]>6)))
      windows.push({kind:"opening",clubLift:true,bottom:.05,top:2.25,
        coords:[at(club,62.95,6.85),at(club,64.75,6.85)]});
    return {...f,windows,westPiece:"club",joints:undefined,westFinish:pale};
  }
  // In wext3-ev1.jpg the outer flight climbs from the south landing
  // towards the pitch. Keep the two measured half-rises and holes.
  if((f.id==="cr3-1f-f" || f.id==="cr3-2f") && f.stairs?.length===2){
    const stairs=f.stairs.map((s,i)=>({...s,
      coords:i?[at(club,68.456,3.594),at(club,68.456,6.796)]
        :[at(club,66.946,6.796),at(club,66.946,3.594)],
      rails:i?["rail",null]:[null,"rail"]}));
    f={...f,stairs};
  }
  if(/^cr3-(1f-f|2f|3f)$/.test(f.id)){
    // Remove just the outboard mesh and landing rails now supplied
    // by stairEdges. Keep the divider between the flights. The top
    // return must guard the unused half of the hole.
    const walls=f.walls.filter(w=>w.kind!=="mesh" || w.coords.every(c=>Math.abs(club.local(c)[0]-67.75)<.02));
    f={...f,walls};
  }
  if(f.id==="cr3-1f-f"){
    const walls=f.walls.map((w,i)=>{
      if(!w.doors || ![1,3,4].includes(i))return w;
      return {...w,doors:w.doors.map(([a,b])=>[a,b,"left"])};
    });
    return {...f,walls};
  }
  if(f.id==="cr3-up")return {...f,westPiece:"clubShade",westFinish:pale};
  if(f.id==="cr3-stair-e")return {...f,westPiece:"clubStair"};
  if(f.id==="cr3-slab-n" || f.id.startsWith("cr3-pier-"))
    return {...f,westFinish:pale,westPiece:f.id.startsWith("cr3-pier-")?"pitchPier":undefined};
  return f;
}

// External guards follow the two actual return flights. From the
// motor court their silhouette masks part of the inner flight.
export function stairEdges(){
  const p=[[66.21,2],[69.185,2],[69.185,3.595],[69.185,6.796],[69.185,8.389],[66.24,8.389]];
  const lines=[];
  for(const [base,half,top] of [[.05,1.53,3.01],[3,4.5,6]]){
    const z=[half,half,half,top,top,top];
    for(let i=0;i<p.length-1;i++){
      lines.push({a:p[i],b:p[i+1],lo:z[i],hi:z[i+1]});
    }
    lines.push({a:[66.218,3.595],b:[66.218,6.796],lo:half,hi:base});
  }
  lines.push({a:[66.219,6.805],b:[67.751,6.805],lo:6,hi:6});
  return lines;
}

export function fieldEdges(f,g0,edge){
  if(f.westPiece==="clubStair"){
    for(const {a,b,lo,hi} of stairEdges())
    {
      const n=lo===hi?1:9;
      const p=k=>xy(club,a[0]+k*(b[0]-a[0])/n,a[1]+k*(b[1]-a[1])/n);
      const z=k=>g0+lo+(hi-lo)*k/n;
      for(let j=0;j<n;j++)edge(p(j),p(j+1),Math.min(z(j),z(j+1))-.074,Math.max(z(j),z(j+1))+1.047);
    }
  }
  if(f.westPiece==="six"){
    for(const side of [-1,1]){
      const q=sixCheek(side).map(([x,y])=>xy(six,71.4-y,7.9+x));
      for(let j=1;j<q.length;j++)edge(q[j-1],q[j],g0+.19,g0+2.75);
    }
  }
}

function fixture(id,frame,ref,box,h,name,piece){
  return {id,type:"building",name,coords:corners(frame,...box),groundRef:ref,
    material:"steel",height:h,westPiece:piece};
}
export function fieldPlan(list){
  const out=list.map(fieldParts),byID=new Map(out.map(f=>[f.id,f]));
  const a=byID.get("w6-main")?.groundRef,b=byID.get("cr3-1f")?.groundRef;
  if(a && !byID.has("west-six-bin") && byID.has("w6-1f")){
    // DSCN4013 and 4013-1. Widths estimated from the lift opening.
    out.push(fixture("west-six-bin",six,a,[65.475,3.235,66.524,3.737],1.055,"西6号館 昇降機前の分別箱","sixBins"),
      fixture("west-six-aed",six,a,[62.211,3.289,62.677,3.68],1.116,"西6号館 昇降機前の収納箱","sixAED"));
  }
  if(b && !byID.has("west-club-cabinet") && byID.has("cr3-pier-6")){
    // DSCN3810: the cabinet faces back under the pilotis. The pier
    // index is a visual estimate, not a surveyed equipment location.
    out.push({...fixture("west-club-cabinet",club,b,[58.908,7.911,59.357,8.099],1.836,"サークル棟3 柱の収納箱","clubBox"),base:.22});
  }
  return out;
}
