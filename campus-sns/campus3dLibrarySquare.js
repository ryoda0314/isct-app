// Paving across the pilotis, following the public-square surface rather
// than the depressed B1 terrain. The sunken stairs remain an open well.
// The upper landing, west grilles and three slopes into the lobby have
// their own surfaces. The north-west edges meet under the stair curb.
import { objectFrame } from "./campus3dJoinery.js";
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { guide, planting } from "./campus3dLibraryForecourtPlan.js";
import { guiding, paint, PANEL } from "./campus3dLibraryFinish.js";

const brick=paint(0x887969,PANEL),side=paint(0x554c41);
const {plate,ridge:rib,cap:stud}=guiding;
const grade=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));

// 33.90 m plaza, 33.85 m west rim of the Taki well. Keep the grate
// above the short wall returns, with the sweep back to the entrance.
export function surfaceZ(t,b) {
  const east=grade(t-.455*b,14.274,17.623);
  const south=grade(-b-.354*t,19.141,20.176);
  const pier=grade(-t,5.376,6.26)*grade(b,-4.434,-3.224);
  const lip=grade(b,5.96,7.413)*grade(-t,-.13,1.161);
  return .023-.038*east-.03*south+.035*Math.max(pier,lip);
}

const mix=(a,b,v)=>a.map((q,i)=>q+(b[i]-q)*v);
const pt=([t,b],lift=0)=>[t,b,surfaceZ(t,b)+lift];
function yard(g,p,q,r,s,n=12,k=9) {
  // Sample a ruled quad so the shallow grade along the draped edge
  // is shared by the guide, curb and paving on both sides.
  function row(i){
    const a=mix(p,s,i/k),b=mix(q,r,i/k);
    return Array.from({length:n+1},(_,j)=>pt(mix(a,b,j/n)));
  }
  let last=row(0);
  for(let i=1;i<=k;i++){
    const next=row(i);
    for(let j=0;j<n;j++)g.face(last[j],last[j+1],next[j+1],next[j],g.up,brick);
    last=next;
  }
}

function path(g,a,b,first=0,end=0) {
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
  const u=dx/L,v=dy/L;
  const h=L-first-end,n=Math.max(1,Math.round(h/.3));
  const at=(x,y,z)=>pt([a[0]+u*x-v*y,a[1]+v*x+u*y],z);
  const strip=(x,y,left,right,top,col)=>{
    g.face(at(x,left,top),at(y,left,top),at(y,right,top),at(x,right,top),g.up,col);
  };
  for(let k=0;k<n;k++) {
    const x=first+h*k/n,y=first+h*(k+1)/n;
    strip(x+.002,y-.002,-.15,.15,.008,plate);
    for(const d of [-.1125,-.0375,.0375,.1125]){
      strip(x+.017,y-.017,d-.018,d+.018,.011,rib);
      strip(x+.016,y-.016,d-.011,d+.01,.015,stud);
    }
  }
}
function warning(g,p,w=2,h=2,yaw=0) {
  const r=Math.cos(yaw),s=Math.sin(yaw);
  const at=(x,y,z)=>pt([p[0]+x*r-y*s,p[1]+x*s+y*r],z);
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
    const x=.3*(i-w*.5),y=.3*(j-h*.5);
    g.face(at(x+.002,y+.002,.018),at(x+.297,y+.002,.018),
      at(x+.297,y+.297,.018),at(x+.002,y+.297,.018),g.up,plate);
    for(let u=0;u<5;u++)for(let v=0;v<5;v++){
      const a=x+(u+.5)*.06,b=y+(v+.5)*.06,r=.014;
      g.face(at(a-r,b,.018),at(a,b-r,.018),at(a+r,b,.018),at(a,b,.024),g.up,rib);
      g.face(at(a+r,b,.018),at(a,b+r,.018),at(a-r,b,.018),at(a,b,.024),g.up,stud);
    }
  }
}

function trim(g,p,q,n) {
  let last=pt(p);
  for(let i=1;i<=n;i++) {
    const next=pt(mix(p,q,i/n));
    const low=p=>[p[0],p[1],p[2]-.09];
    g.face(low(last),low(next),next,last,[0,-1,0],side);
    last=next;
  }
}

export function readingSquare(m){
  const g=objectFrame(m,33.9,A.origin,A.angle);
  const left=planting.inside,west=-7.247,south=-5.962;
  const p=[left,-15.127],q=[5.394,-22.107],r=[12.001,south],s=[left,south];
  yard(g,p,q,r,s,22,17);
  trim(g,p,q,22);
  // Down the east side of the stair well. The opening south of the
  // lobby is 3.8 m clear. Stop at the outer face of its stone edging.
  const north=7.537;
  const u=[west,south],v=[15.439,1.904],w=[15.439,north],y=[west,north];
  yard(g,u,r,v,[west,1.904],31,9);
  yard(g,[west,1.904],v,w,y,31,8);
  // Wrap around the grille at the dry-area fence, never across it.
  yard(g,v,[25.638,1.904],[25.638,north],w,14,8);
  yard(g,[-1.162,north],w,[11.799,8.575],[.127,12.026],16,8);
  const {junction,elbow,end,apron,start}=guide;
  path(g,elbow,junction,.3,.3);
  path(g,junction,end,.3);
  path(g,elbow,apron,.3);
  path(g,start,junction,.27,.213);
  warning(g,elbow);
  warning(g,junction);
  warning(g,start,3,2,-.437);
}
