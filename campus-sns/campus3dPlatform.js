// IMG_1009 75–179, 233–266 s. Continuous lights follow the outer
// edges of each island. The two long runs bend as the platform narrows.
// Modify display copies only, keeping the stair and lift wells open.
import { stationPlan } from "./campus3dStationVolume.js";
import { wallFrame } from "./campus3dEnvelope.js";
import { fittedBarrier } from "./campus3dRailDoors.js";

// IMG_1009 14–16s: each hall unit serves two tracks. 78–84s and 280s:
// on an island there are two separate boxes, with a gap over the aisle.
// Only expand the original paired symbols. Never write the extra objects
// back to features.json or overwrite a separately surveyed sign.
const ISLAND_DISPLAYS=[
  // longitudinal correction to clear the column collars, offset, width (m)
  [1.23,2.06,2.10], [0,1.98,2.10], [-.44,1.58,2.03],
  [0,2.44,2.10], [0,2.31,2.10], [0,1.98,2.10], [0,1.15,1.78],
];
export function stationDisplays(f,fr,ll) {
  if(!f.led || f.stationScreen || !f.back || f.dep?.length!==2 || f.tilt)return null;
  const order=f.dep.map(q=>String(q[0])).join("");
  const shell={...f,panels:[],icons:[],texts:[],face:"#34363a"};
  if((f.id==="stn1fs-led-12" && order==="12" || f.id==="stn1fs-led-34" && order==="43") &&
     f.width===3.7 && f.height===.74 && f.bearing===250.7)
    return [{...shell,stationScreen:order}];
  const id=/^stnb1-led-([0-6])$/.exec(f.id);
  if(!id || f.width!==3.2 || f.height!==.7 || f.bearing!==70.7 ||
     order!==(id[1]<3?"12":"34"))return null;
  const [shift,offset,width]=ISLAND_DISPLAYS[id[1]];
  return f.dep.map(([track],i)=>{
    const [center]=fr.at(f.width/2+(i?offset:-offset),0,shift);
    return {...shell,id:i?f.id+"-opposite":f.id,name:"ホームの発車標（"+track+"番線）",
      width,thickness:.248,height:.667,z:2.31,coords:[ll(center)],
      dep:[[track,.055,.283,width-.11]],stationScreen:String(track)};
  });
}

// The nominal bearing follows the straight station axis, but at the
// western end that would bury half of an otherwise flat sign in the wall.
// Keep the survey's longitudinal position and fit the local tangent.
export function mountTrackName(f,bed,xy,ll){
  const id=/^stnb1-name-([0-7])(-sub)?$/.exec(f.id);
  if(!id || f.stationPanel || !bed || !f.texts || f.elev!==25.95 ||
    f.width!==(id[2]?2.5:2.6) || f.bearing!==(id[1]%2?160.7:340.7))return f;
  const k=Number(id[1])%2,side=k?-1:1;
  const wall=bed.walls.filter(w=>w.kind==="tiles")[k];
  if(wall?.coords?.length!==54 || wall.t!==.3)return f;
  const [x,y]=xy(f.coords[0]);
  let best=null;
  for(let i=1;i<wall.coords.length;i++){
    const [a,b]=xy(wall.coords[i-1]),[c,d]=xy(wall.coords[i]);
    const len=Math.hypot(c-a,d-b),u=(c-a)/len,v=(d-b)/len;
    const s=Math.min(len,Math.max(0,u*(x-a)+v*(y-b)));
    const X=a+s*u,Y=b+s*v,dist=Math.hypot(X-x,Y-y);
    if(!best || dist<best.dist)best={X,Y,nx:-side*v,ny:side*u,dist};
  }
  if(!(best?.dist>.161 && best.dist<.211))return f;
  const {X,Y,nx,ny}=best;
  const pad=wall.t*.5+.012+.016+f.thickness;
  const stationPanel=id[2]?"sub":k?"mg4":"mg1";
  const art={texts:f.texts,panels:f.panels,width:f.width,height:f.height,face:f.face};
  return {...f,bearing:Math.atan2(nx,ny)*180/Math.PI,coords:[ll([X+nx*pad,Y+ny*pad])],
    panels:[],texts:[],stationPanel,art};
}

export function platformPlan(f,xy,ll,features) {
  if(!["stnb1-p12","stnb1-p34"].includes(f.id) || f.platformLights || !f.groundRef ||
     f.grid?.[0]!==19.29 || f.finish!=="stationPlatformTile" || f.ceiling?.kind!=="slats" ||
     f.ceiling.z!==3)return f;
  const {at,local}=stationPlan(f.groundRef,xy);
  const edges=f.walls?.filter(q=>q.kind==="dark" && q.z0===3).map(q=>q.coords.map(p=>local(xy(p))));
  const lights=f.items?.filter(q=>q.kind==="light");
  if(edges?.length!==2 || lights?.length!==58 || !edges.every(e=>e.length===71 &&
      e[0][0]<-168 && e.at(-1)[0]>40 && e.every(([x],i)=>i===0||x>e[i-1][0])))return f;
  const vAt=(edge,u)=>{
    const i=edge.findIndex(q=>q[0]>u);
    const [x,y]=edge[i-1], [X,Y]=edge[i];
    return y+(Y-y)*(u-x)/(X-x);
  };
  const pos=(u,v)=>ll(at(u,v));
  const test=lights.map(q=>q.coords.map(p=>local(xy(p))));
  if(!test.every((r,i)=>r.length===4 && Math.abs(r[0][0]-(-163.6+Math.max(0,i%29*6-4)))<.04 &&
    Math.abs(r[1][0]-(-161.6+i%29*6))<.04 && lights[i].z0===2.94 && lights[i].z1===3))return f;
  const items=f.items.filter(q=>q.kind!=="light").map(q=>{
    if(f.id!=="stnb1-p12")return q;
    const [u]=local(xy(q.coords[0]));
    if(q.kind==="column" && q.z1===3){
      const guide=[[-13.45,"ahead"],[-20.66,"hazard"],[-27.86,"ahead"],[-41.8,"here"]]
        .find(([x])=>Math.abs(u-x)<.56);
      if(guide)return {...q,platformGuide:guide[1]};
    }
    if(q.kind==="white" && q.z1===2.3 && Math.abs(u+72.6)<.04)return {...q,kiosk:true};
    return q;
  });
  for(const [i,lamp] of lights.entries()){
    const side=i<29?0:1;
    const line=u=>vAt(edges[side],u)+(side?-1:1)*.83;
    const u0=i%29===0?-163.60:-167.60+(i%29)*6,u1=-161.60+(i%29)*6;
    const a=line(u0),b=line(u1);
    items.push({...lamp,coords:[pos(u0,a-.109),pos(u1,b-.109),pos(u1,b+.109),pos(u0,a+.109)]});
    // Recessed round fittings between the collars. Keep clear of the narrow end.
    if(side===0 && u1>-119){
      const x=u1-2.14, y=(vAt(edges[0],x)+vAt(edges[1],x))*.5;
      const d=.126;
      items.push({kind:"dlight",z0:2.987,z1:3,coords:[
        pos(x-d,y-d),pos(x+d,y-d),pos(x+d,y+d),pos(x-d,y+d)]});
    }
  }
  const walls=f.walls.map(w=>{
    // A centred 1.30 m opening with 0.65 m of fixed glass on each side:
    // the former 1.30 m single panel slid out into the boarding lane.
    if(w.kind==="glass" && w.frame==="aluminum" && w.h===2.55){
      const shelter=w.auto && w.doors?.length===1 && w.doors[0][0]===.65 && w.doors[0][1]===1.95;
      return {...w,frame:"buttJoint",...(shelter?{motif:"waitingGlass"}:{})};
    }
    return fittedBarrier(w,features,xy);
  });
  const reservedMarks=f.id==="stnb1-p12" ? [pos(1.99,-11.85),pos(-43.58,-8.91)] : null;
  return {...f,items,walls,platformLights:true,reservedMarks};
}

const paint=(r,g,b)=>[r/255,g/255,b/255,.5];
const trim=paint(161,161,157), recess=paint(103,104,104);
const edge=paint(224,225,224), lamp=paint(255,254,247);
const down=[0,0,-1];

// Flush retaining channels and the two slotted ventilation panels below
// each clock case. Especially visible from below (IMG_1009, 14.8 / 84s).
export function displayEnclosure(m,f,at,up,beam){
  const {width:w,height:h,thickness:t}=f;
  const dark=paint(40,42,46),edge=paint(92,94,95);
  const base=up.map(x=>-x);
  const lower=(x0,x1,p,q,y,tone)=>m.quad([
    at(x0,-y,-p),at(x1,-y,-p),at(x1,-y,-q),at(x0,-y,-q)],base,tone);
  lower(.013,w-.013,.012,t-.012,.001,paint(168,167,163));
  for(const d of [.018,t-.018])lower(.01,w-.01,d-.006,d+.006,.003,edge);
  for(const x of [.19*w,.81*w]){
    const k=w*.112;
    lower(x-k-.009,x+k+.009,t*.22,t*.78,.002,paint(121,122,120));
    for(let j=0;j<5;j++){
      const y=(.253+j*.106)*t;
      lower(x-k,x+k,y,y+.007,.004,dark);
    }
    // Neck above the panel and the slightly wider top rail.
    beam(m,at(x,h-.006,-t*.5),at(x,h+.044,-t*.5),.082,edge);
  }
  for(const d of [.027,t-.027])
    beam(m,at(-.038,h-.008,-d),at(w+.038,h-.008,-d),.034,dark);
}

export function platformLuminaire(m,r,z0,z1,round) {
  const {at,band,length}=wallFrame(m,r[0],r[1],-1,z0);
  if(round){
    const circle=(radius,z,tone)=>m.polygon([Array.from({length:16},(_,j)=>{
      const a=j*Math.PI/8;
      return at(length*(.5+radius*Math.cos(a)),length*(.5+radius*Math.sin(a)));
    })],z,down,tone);
    circle(.51,z0+.005,recess);
    circle(.458,z0+.002,trim);
    circle(.392,z0,lamp);
    return;
  }
  // Recess, twin opal tubes, narrow joins and the metal lips either side.
  const n=Math.max(1,Math.round(length/2));
  band(.002,length-.002,0,z1-z0,-.003,.221,trim);
  const bottom=(a,b,p,q,d,tone)=>m.quad([[at(a,p),z0-d],[at(b,p),z0-d],
    [at(b,q),z0-d],[at(a,q),z0-d]],down,tone);
  for(let i=0;i<n;i++){
    const x=i*length/n+.018,y=(i+1)*length/n-.018;
    bottom(x,y,.009,.209,.003,edge);
    bottom(x+.017,y-.017,.019,.098,.006,lamp);
    bottom(x+.017,y-.017,.120,.199,.006,lamp);
  }
}
