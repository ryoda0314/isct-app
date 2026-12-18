import { stairRails } from "./campus3dTakiGardenSteps.js";

// Thin rails estimated from the oblique and overhead views of the planted
// roof. Each post finds its elevation on a real terrace panel. Keep the
// open stairs and the independently surveyed handrails on the landing clear.
const lines = [
  [[114.12,138.4],[114.46,140.78],[114.36,143.02],[114.5,145.16],[114.68,147.45],[115.18,149.6],[115.8,151.85],[116.45,154.14],[116.92,156.6]],
  [[93.15,143.8],[93.5,146.42],[93.91,148.72],[94.36,151.03],[95.28,153.78],[96.43,156.28],[97.41,158.52],[98.4,160.81]],
  [[102.21,154],[103.17,156.1],[104.08,158.24],[105.08,160.72],[106.22,163.15],[107.35,165.87],[108.29,168.11],[109.05,170.04],[110.63,173.8]],
  [[102.28,168.25],[103.67,169.18],[105.06,170.1],[106.46,171.03],[107.85,171.95],[109.24,172.88],[110.63,173.8],[112.02,174.72],[113.41,175.65],[114.81,176.57],[116.2,177.5],[117.59,178.42]],
];

// IMG_0406.MOV 72.467, 74.333, 75.933, 82.333, 89.267 s.
// There are 21 feet on the 1.08 m tread. The last 62 cm at the cafe
// end are a cantilever, so the extra vertical is not a floor support.
// The point order runs from the cafe towards the central flight.
function gardenFence(boards,g0) {
  const points=[];
  for (let i=-1;i<=20;i++) {
    const j=i<0 ? -.62 : i;
    const p=[117.981-.80923*j,180.181-.57474*j];
    const board=boards.at(p);
    if (i>=0 && (!board || board.kind!=="deck" || Math.abs(board.zAt(p)-1.08)>.012)) return null;
    const bottom=i<0 ? g0+1.233 : g0+board.zAt(p);
    points.push({p,bottom,top:g0+2.34});
  }
  return {points,lower:true,net:true,signs:[.35,8.91,14.08,19.65].map(j=>(j+.62)/20.62)};
}

// Closed end rails, open diamonds. Each diagonal is one clipped ribbon
// across several openings, with daylight and leaves visible between them.
const meshDepth=1.107;
function wireNet(m,points,metal,signs,weave=true) {
  const {p:a,top:hi}=points[0],lo=hi-meshDepth;
  const last=points.at(-1).p;
  const length=Math.hypot(last[0]-a[0],last[1]-a[1]);
  const x=(last[0]-a[0])/length,y=(last[1]-a[1])/length;
  const grade=(points.at(-1).top-hi)/length;
  const pos=(t,z,off=0)=>[[a[0]+t*x+y*off,a[1]+t*y-x*off],z+grade*t];
  const normal=[y,-x,0];
  const span=(s,z,t,h,w,off,tone)=>{
    const f=.5*w/Math.hypot(t-s,h-z),u=(h-z)*f,v=(s-t)*f;
    m.quad([pos(s+u,z+v,off),pos(t+u,h+v,off),pos(t-u,h-v,off),pos(s-u,z-v,off)],normal,tone);
  };
  const H=hi-lo, dx=.46*H;
  if(weave)for(const dir of [-1,1]){
    const wire=metal.map((v,k)=>k===3?v:v*(dir>0?.95:.81));
    for(let k=-6;k<=Math.ceil(length/.089)+6;k++){
      const s=.089*k,t=s+dir*dx;
      const p=Math.max(0,Math.min(length,s)),q=Math.max(0,Math.min(length,t));
      if(Math.abs(p-q)<.002)continue;
      span(p,lo+H*(p-s)/(t-s),q,lo+H*(q-s)/(t-s),.0041,.008+.002*dir,wire);
    }
  }
  // Level bilingual warning plates on both inclined and level rails.
  for(const fraction of signs){
    const t=fraction*length,z=hi-.206;
    const point=(u,v)=>pos(t+u,z+v-grade*u,.032);
    m.quad([point(-.14,-.128),point(.14,-.128),point(.14,.128),point(-.14,.128)],normal,metal);
    const stroke=(u,v,r,s,w)=>span(t+u,z+v-grade*u,t+r,z+s-grade*r,w,.0355,ink);
    const ink=[.22,.237,.248,1];
    for(let i=0;i<4;i++) {
      const offset=(i-1.5)*.058;
      for(const [u,v,r,s] of warning[i]){
        stroke(offset+(u-5)*.005,.055+(5-v)*.005,offset+(r-5)*.005,.055+(5-s)*.005,.004);
      }
    }
    for(const [line,h] of [["DO NOT",-.013],["ENTER",-.056]]){
      for(let i=0;i<line.length;i++){
        const u=(i-(line.length-1)/2)*.026;
        for(const [p,q,r,s] of latin[line[i]]||[]){
          stroke(u+(p-2)*.004,h+(3-q)*.004,u+(r-2)*.004,h+(3-s)*.004,.0034);
        }
      }
    }
  }
}

// S__47112195. The far notice is on the last of two pre-existing bays.
// Read the actual end points of that separate wall, including user edits.
export function endNotice(m,p,q,low,high,frame) {
  if(Math.hypot(q[0]-p[0],q[1]-p[1])<1.)return;
  wireNet(m,[{p:q,top:high},{p,top:low}],frame,[.79],false);
}

// 立 入 禁 止  /  DO NOT ENTER
const warning=[
  [[5,0,5,2],[.6,2,9.4,2],[2,3.5,3.3,8],[8,3.5,6,9],[0,9.4,10,9.4]],
  [[2,.6,5,1],[5,1,7,6],[7,6,9.8,9.4],[5.5,3,3.5,7],[3.5,7,.3,9.5]],
  [[2.2,0,2.2,4.8],[0,1.5,4.5,1.5],[0,4.6,2.2,1.5],[2.2,1.5,4.3,3.9],
   [7.5,0,7.5,4.8],[5,1.5,10,1.5],[5,4.3,7.5,1.5],[7.5,1.5,10,4.3],
   [1.2,5.5,8.8,5.5],[0,7,10,7],[5,7,5,10],[4,9.7,5,9.7],[2.6,7.8,.5,9.6],[7.3,7.8,9.5,9.6]],
  [[5,0,5,9.3],[1.8,3,1.8,9.3],[5,4,9,4],[0,9.5,10,9.5]],
];
const latin={
  D:[[0,0,0,6],[0,0,3,0],[3,0,4,1],[4,1,4,5],[4,5,3,6],[3,6,0,6]],
  O:[[0,0,4,0],[4,0,4,6],[4,6,0,6],[0,6,0,0]],
  N:[[0,6,0,0],[0,0,4,6],[4,6,4,0]],
  T:[[0,0,4,0],[2,0,2,6]],
  E:[[0,0,0,6],[0,0,4,0],[0,3,3.8,3],[0,6,4,6]],
  R:[[0,6,0,0],[0,0,4,0],[4,0,4,3],[4,3,0,3],[1.8,3,4,6]],
};

export function terraceRails(f,boards,g0) {
  if (f.id!=="bmvj4e1wfjq0s" || f.boardStyle!=="openFrame") return [];
  const fence=gardenFence(boards,g0);
  const rails=lines.flatMap((line,i)=>{
    if(i===3 && fence)return [fence];
    const bases=line.map(p=>boards.at(p)?.zAt(p));
    if(!bases.every(Number.isFinite))return [];
    const points=line.map((p,j)=>{
      const before=bases[j-1],after=bases[j+1];
      const correction=before!=null&&after!=null ?
        Math.max(-.17, Math.min(.22, (before+after-2*bases[j])*.25)) : 0;
      const bottom=g0+bases[j];
      return {p, bottom, top:bottom+1.00+correction};
    });
    return [{points, lower:i===3, shared:i===2 && !fence}];
  });
  return rails.concat(stairRails(f,boards,g0,fence));
}

export function addTerraceRails(m,rails,beam,metal) {
  const muted=metal.map((c,i)=>i===3?c:c*.68);
  const zinc=metal.map((c,i)=>i===3?c:Math.min(1,c*1.16+.033));
  for(const {points,lower,shared,net,signs,handrail,shareStart} of rails) {
    const tone=net||handrail?zinc:metal;
    if(net)wireNet(m,points,tone,signs);
    for(let j=0;j<points.length;j++) {
      const {p,top,bottom}=points[j];
      if(!(shared && j===points.length-1) && !(shareStart && !j)){
        beam(m,[p,bottom-.009],[p,top],net||handrail?.042:.037,tone);
        if(!(lower && net && !j))beam(m,[p,bottom],[p,bottom+.037],net||handrail?.069:.115,muted);
      }
      if(!j)continue;
      const q=points[j-1];
      beam(m,[q.p,q.top],[p,top],net?.038:.056,tone);
      if(handrail)continue;
      if(net){
        beam(m,[q.p,q.top-meshDepth],[p,top-meshDepth],.019,tone);
        continue;
      }
      for(const offset of lower?[.32,.62,.865]:[.54])
        beam(m,[q.p,q.top-offset],[p,top-offset],lower?.016:.012,muted);
    }
  }
}
