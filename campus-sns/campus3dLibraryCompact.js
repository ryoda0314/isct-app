// Compact shelving on B2, viewed along the white wall at 497–500 s.
// Do not instance rows of books between closed/paired mobile units.
// Keep the same aisle openings and footprints for rendering and walking.
import { stacks as S } from "./campus3dLibraryGrid.js";
import { fixtureAxes, glint, dark, white } from "./campus3dLibraryDesks.js";
import { paint, SATIN } from "./campus3dLibraryFinish.js";

const backPaint=paint(0xe1e1db);
const steel=paint(0xc9c9c7),reveal=paint(0x454549),kicker=paint(0x757778);
const rail=paint(0x9e9e9c,SATIN),cover=paint(0x62666a,SATIN),edge=paint(0x303336);
const fine=paint(0x878987),key=paint(0xe8e6df),note=paint(0xccc49c);
const angle=Math.atan2(16.35418,34.27956);
const c=Math.cos(angle),s=Math.sin(angle);
const project=([x,y])=>[x*c+y*s,-x*s+y*c];
const xy=(t,b)=>[c*t-s*b,s*t+c*b];

export function compactPlan(items){
  const rows=[];
  for(const it of items) {
    if(it.kind!=="stack" || it.style!=="journals")continue;
    const [t,b]=project(S.center(it));
    if(t<6.6 || t>45.6 || Math.min(Math.abs(b-26.662),Math.abs(b-31.733))>.135)continue;
    const [a,d]=it.coords.map(S.plan).map(project);
    if(Math.abs(d[1]-a[1])<3.45)continue;
    rows.push({it,t,b});
  }
  const mapped=new Map();
  for(const {it,t,b} of rows) {
    const closed=sign=>rows.some(r=>Math.abs(r.b-b)<.131 && (r.t-t)*sign>.123 && (r.t-t)*sign<.622);
    const left=closed(-1) || t>40.7 && t<41.1 && b<27;
    const right=closed(1);
    const face=left ? right ? -1:1 : right?0:null;
    mapped.set(it,{...it,compact:true,rows:7,z1:2.464,compactFace:face,
      solidEnd:t>40.7 && t<41.1 && b<27});
  }
  const out=items.filter(it=>{
    if(!rows.length || it.kind!=="light" || it.style!=="suspended")return true;
    const [t,b]=project(S.center(it));
    return t<6.56 || b<24.76 || b>34;
  }).map(it=>mapped.get(it)||it);
  if(!rows.length)return out;
  // Narrow travel rails, flush with the lino and terminating at
  // either end of the banks. Keep the common passage between them free.
  for(const b of [26.664,31.73]){
    const part=rows.filter(r=>Math.abs(r.b-b)<.14),xs=part.map(r=>r.t);
    const start=Math.min(...xs)-.225,end=Math.max(...xs)+.225;
    for(const offset of [-1.626,0,1.626]) {
      const p=xy((start+end)*.5,b+offset);
      out.push(S.place("hatch","compactRail",...p,end-start,.054,.003,angle,-.006));
    }
  }
  // 2024 self-guided tour, opposite end of the motorised stacks.
  // Crosswise recessed tubes, intake grids and four-way cassettes.
  // Leave the two long fittings over the entrance return (499.5 s).
  const ceiling=2.679,mid=29.183,across=angle+Math.PI/2;
  out.push(S.place("white","compactCeiling",...xy(26.235,29.18),38.35,8.875,ceiling+.041,angle,ceiling));
  for(let i=0;i<24;i++){
    const t=7.581+i*1.578;
    const tube=(b,width)=>out.push(S.place("light","readingSlot",...xy(t,b),width,.172,ceiling+.012,across,ceiling-.023));
    tube(mid,1.234);
    if(i%2===1)for(const b of [26.662,31.732]){
      if(t<38.44 || t>40.713 || b>30)tube(b,2.65);
    }
    if(i%6===0)out.push(S.place("white","soffitGrille",...xy(t+.789,mid),1.043,.542,ceiling+.017,across,ceiling-.027));
    if(i%6===3)out.push(S.place("white","studioVent",...xy(t+.789,mid),.914,.914,ceiling+.012,across,ceiling-.071));
  }
  for(const t of [39.117,40.185]){
    for(const b of [25.447,27.446])
      out.push(S.place("light","readingSlot",...xy(t,b),1.241,.17,ceiling+.012,across,ceiling-.023));
  }
  return out;
}

export function compactFloor(f){
  if(!f.items.some(it=>it.style==="compactCeiling"))return f;
  const coords=[[7.094,24.753],[45.42,24.753],[45.423,33.591],[7.08,33.591]].map(p=>S.coord(xy(...p)));
  return {...f,rooms:[...f.rooms,{coords,finish:"rubber",grid:[(angle+S.angle)*180/Math.PI,.5]}]};
}

function end(g,w,h,back){
  const x=w*.5;
  // The faces against the glazing are the backs of compact cases.
  // No controls on this side. IMG_1077, 496.9 and 500.5 s, shows the
  // broad cream metal visibly separated by dark folded returns, with
  // a larger gap where the cases stop short of the pillar.
  if(back){
    const a=x-.032;
    g.box(-x,x,-.004,.001,.008,h,edge);
    g.box(-a,a,-.02,-.003,.018,h-.035,backPaint);
    g.box(-a,a,-.022,-.016,.027,.072,kicker);
    for(const z of [1.429,1.448])g.plane(-a+.001,a-.001,-.0206,z,z+.0026,steel);
    for(const u of [-a+.041,a-.041])
      g.tube([u,-.02,1.451],[u,-.023,1.451],.0045,glint,kicker,6);
    return;
  }
  g.plane(-x,x,-.002,.006,h,edge);
  g.box(-x+.008,x-.008,-.023,-.004,.033,h-.029,steel);
  g.plane(-x+.009,x-.009,-.024,1.01,1.274,paint(0xb5b5b4));
  g.plane(-x+.015,x-.015,-.024,1.235,1.245,glint);
  g.tube([0,-.024,1.049],[0,-.03,1.049],.059,fine,key,10);
  g.tube([0,-.03,1.049],[0,-.036,1.049],.028,key,note,8);
  g.plane(-.013,.013,-.037,1.044,1.054,fine);
  for(const z of [1.159,1.188])g.plane(-.055,.067,-.025,z,z+.005,fine);
  g.plane(-.168,.035,-.0245,1.447,1.721,white);
  for(let j=0;j<5;j++){
    const z=1.66-.024*j;
    g.plane(-.149,-.078+.018*((j+2)%4),-.025,z,z+.006,fine);
  }
  g.box(-x+.013,x-.013,-.026,.002,.017,.041,kicker);
  g.box(x-.105,x-.065,-.037,-.024,.062,.106,dark);
  g.plane(-x+.01,x-.01,-.025,h-.095,h-.066,fine);
  g.box(-x+.012,x-.012,-.011,.009,h-.021,h,reveal);
}

export function compactCase(M,it,r,z0,z1){
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0,x=w*.5,y=d*.5;
  if(it.style==="compactCeiling"){
    g.face([-x,-y,0],[-x,y,0],[x,y,0],[x,-y,0],g.down,white);
    return true;
  }
  if(it.style==="compactRail") {
    g.box(-x,x,-y,y,0,h,rail);
    g.box(-x,x,-.006,.006,h,h+.001,edge);
    return true;
  }
  const solid=it.compactFace===-1;
  if(solid)g.box(-x,x,-y,y,.014,h,kicker);
  for(const k of [-1,1]){
    const [t,b]=project(S.local(g.xy(k*x,0)));
    const back=t>28.62 && t<37.71 && Math.abs(b-24.86)<.105;
    end(g.at(k*x,0,0,k*Math.PI/2),d,h,back);
  }
  if(it.solidEnd) {
    // The dark return is on the low-t side. The force of the overhead
    // track is carried by a continuous runner beside the end plates.
    const sign=project(S.local(g.xy(0,-y)))[0]<project(S.center(it))[0]?1:-1;
    const a=g.at(0,0,0,sign===1?0:Math.PI);
    a.box(-x,x,-y-.02,-y,.015,h,edge);
    for(let j=0;j<4;j++){
      const u=w*j/4-x;
      a.box(u+.004,u+w/4-.004,-y-.03,-y-.019,.06,h-.035,cover);
      a.box(u+.016,u+.044,-y-.046,-y-.029,h-.18,h-.051,reveal);
    }
    a.box(-x,x,-y-.036,-y-.017,.051,.09,reveal);
    a.box(-x,x,-y-.048,-y+.007,h-.063,h,rail);
  }
  return solid;
}
