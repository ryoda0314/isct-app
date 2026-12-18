// Centre of each inset basin in the angled B1 grid. The counter also
// carries the real mirror aperture used by the off-axis render.
import { northAisle as A, stacks as S } from "./campus3dLibraryGrid.js";
export const sinks=[
  {t:14.061,w:1.253,mirror:13.862},
  {t:43.048,w:2.477,mirror:42.289},
];
export const pane={b:34.019,z:.881,w:.447,h:.911};
export const wallDepth=34.045, sinkWidth=.447;

export function washCounter({t,w,mirror}){
  const q=A.place("table","northBasin",t,wallDepth-sinkWidth/2,w,sinkWidth,.796);
  return {...q,mirror:mirror-t};
}

// Rendering coordinates convert the two local ground axes to different
// Mercator scales. Encode each affine row in the same basis as the mesh.
function row(a,b,z=0,grid=A){
  const {c,s,origin}=grid;
  const x=c*a-s*b,y=s*a+c*b;
  return [31.07377*x,-30.9705*y,z,-origin[0]*x-origin[1]*y];
}
const T=row(1,0), B=row(0,1), H=row(0,0,1);
const value=(a,x)=>a[0]*x[0]+a[1]*x[1]+a[2]*x[2]+a[3];
const axis=(v,o)=>v.map((k,j)=>j===3?k-o:k);
const quad=(a,b,c,d)=>new Float32Array([0,1,2,3].flatMap(j=>[a[j],b[j],c[j],d[j]]));

// In the last recess the mirror is just to the left of the hand-washing
// card. The other two panels back onto the lecture room drapery. Their
// darker reflection includes the sockets and the front edge of the desk.
// The two panels are coplanar, so they share a single render.
export const westBasin={b:5.394,t:-13.49,w:.444,z:.821,h:1.007};
export const westScreens={b:5.446,t:11.062,w:5.851,z:.718,h:1.296};

// IMG_1077 496–506 s. Three desk bays facing the closed ends of the
// compact stacks. A single plane passes behind all three worktops.
export const northGlass={b:24.748,t:33.619,w:8.91,z:.693,h:1.933};
const westAxes={
  T:row(0,1,0,S),B:row(-1,0,0,S),
  c:-S.s,s:S.c,point:(u,b)=>S.xy(-b,u)
};
const northAxes={T,B,c:A.c,s:A.s,point:A.xy};

// Place the virtual eye behind the mirror. Project only the aperture.
// The near plane excludes the service room beyond the glass, including
// the folded curtain immediately behind the two long panes.
function reflection(eye,M,floor,p,axes,wide=false){
  const {T,B,c,s,point}=axes;
  const u=value(T,eye),b=value(B,eye),z=eye[2],depth=p.b-b;
  if(depth<.08 || depth>5.8 || z-floor<.14 || z-floor>2.54)return null;
  if(Math.abs(u-p.t)>5.26+p.w*.5)return null;
  const [x,y]=point(p.t,p.b),middle=floor+p.z+p.h/2;
  const center=[x/31.07377,y/-30.9705,middle];
  if(M)for(let i=0;i<3;i++)for(const k of [-1,1]){
    const edge=[0,4,8,12].map(j=>M[j+3]+k*M[i+j]);
    const d=Math.abs(edge[0]*c/31.07377-edge[1]*s/30.9705)*p.w+
      Math.abs(edge[2])*p.h;
    if(value(edge,center)<-.52*d)return null;
  }
  const w=axis(B,2*p.b-b).map(v=>-v);
  const perspective=(v,a,c,l)=>axis(v,a).map((n,i)=>2*(n*depth+w[i]*(a-c))/l);
  const near=depth+.004,far=depth+15.;
  const range=w.map((v,i)=>(v*(far+near)-(i===3?2*far*near:0))/(far-near));
  const across=perspective(T,u,p.t,p.w),up=perspective(H,z,middle,p.h);
  // Transpose the long panes to fill the portrait target on small GPUs.
  const matrix=wide?quad(up,across,range,w):quad(across,up,range,w);
  return {matrix,rect:[p.t-p.w/2,middle-p.h/2-33.9,1/p.w,1/p.h]};
}
export function washView(eye,M,floor){
  if(!eye || Math.abs(floor-29.4)>.05)return null;
  const u=value(T,eye);
  const {mirror}=sinks.reduce((p,q)=>Math.abs(p.mirror-u)<Math.abs(q.mirror-u)?p:q);
  return reflection(eye,M,floor,{...pane,t:mirror},northAxes);
}

export function deskView(eye,M,floor){
  if(!eye || Math.abs(floor-25.9)>.05)return null;
  return reflection(eye,M,floor,northGlass,northAxes,true);
}
export function westView(eye,M,floor){
  if(!eye || Math.abs(floor-25.9)>.05)return null;
  return value(westAxes.T,eye)<0?
    reflection(eye,M,floor,westBasin,westAxes):
    reflection(eye,M,floor,westScreens,westAxes,true);
}
