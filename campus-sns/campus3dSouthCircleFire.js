// West stair. Folded steel pans and landing plates on pitched stringers.
import {objectFrame} from "./campus3dJoinery.js";
import {storeAngle} from "./campus3dSouthStorePlan.js";
import {storeColor} from "./campus3dSouthStoreMaterials.js";
import {iron,steelSections} from "./campus3dSouthCircleFirePlan.js";

const metal=v=>storeColor(v,125);
const zinc=metal(0x9a9e9d),rail=metal(0xd1d1cc),bar=metal(0x969a9b);
const lip=metal(0x797f81),web=metal(0x666a6e),plate=metal(0x818483);
const tread=storeColor(0x9d9d97,123),stone=storeColor(0xc5c1b8,123);
const grip=storeColor(0x484744,123),lamp=storeColor(0xfffef3,126);
const up=[0,0,1],down=[0,0,-1];

function pan(F,{p,z,rise,edge}){
  if(!rise){
    const [[x,y],,[s,t]]=p;
    if(!z){
      F.box(x,s,y,t,-.358,0,stone);
      return;
    }
    F.box(x,s,y,t,z-.16,z-.021,web);
    F.box(x,s,y,t,z-.021,z,tread);
    return;
  }
  const h=z-.034;
  // At the bottom the inside corner is fixed, so the fan contains
  // three triangular treads and the one that turns the outside corner.
  const tri=(a,b,c,z,n)=>{
    for(const [x,y] of [a,b,c])F.m.vert(...F.pt([x,y,z]),n,tread);
  };
  for(let i=1;i+1<p.length;i++){
    tri(p[0],p[i],p[i+1],z,up);
    tri(p[0],p[i+1],p[i],h,down);
  }
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length];
    const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
    const n=[dy/d,-dx/d,0],at=(q,v,w=0)=>[q[0]-w*n[0],q[1]-w*n[1],v];
    const face=(lo,hi,c)=>F.face(at(a,lo),at(b,lo),at(b,hi),at(a,hi),n,c);
    face(h,z,lip);
    if(i!==edge)continue;
    face(z-rise,h,plate);
    F.face(at(a,z+.002,.009),at(b,z+.002,.009),at(b,z+.002,.042),at(a,z+.002,.042),up,grip);
    F.face(at(a,z+.002,.043),at(b,z+.002,.043),at(b,z+.002,.049),at(a,z+.002,.049),up,rail);
  }
}

function stringer(F,{a,b,y,t,low,high}){
  const k=(high-low)/(b-a),m=1/Math.hypot(k,1);
  for(const j of [y+.033,t-.033]){
    const lo=j-.031,hi=j+.031;
    const A=(d,e)=>[a,d,low+e],B=(d,e)=>[b,d,high+e];
    for(const d of [lo,hi]){
      const n=[0,d===lo?-1:1,0];
      F.face(A(d,-.231),B(d,-.231),B(d,.095),A(d,.095),n,zinc);
    }
    F.face(A(lo,.095),B(lo,.095),B(hi,.095),A(hi,.095),[-k*m,0,m],rail);
    F.face(A(lo,-.231),A(hi,-.231),B(hi,-.231),B(lo,-.231),[k*m,0,-m],web);
  }
}

// Handrail, two horizontal rails and individual vertical bars. The
// pillar in sext1-ent1-2 is separate from the slim ramp handrail.
function guard(F,{x,y,s,t,z,h,inside}){
  const d=Math.hypot(s-x,t-y),n=Math.max(1,Math.round(d/.129));
  const shift=inside&&z!==h?(z<h?-.033:.033):0;
  const point=(u,v)=>[x+u*(s-x),y+u*(t-y)+shift,z+(h-z)*u+v];
  for(const [v,r,c] of [[1.159,.026,rail],[1.048,.016,zinc],[.181,.018,zinc]])
    F.tube(point(0,v),point(1,v),r,c,null,v>1.1?7:4);
  for(let j=0;j<=n;j++){
    const heavy=!j||j===n||!(j%6),a=j/n;
    F.tube(point(a,heavy?-.128:.18),point(a,heavy?1.15:1.05),
      heavy?.024:.009,heavy?zinc:bar,null,4);
  }
}


// Panel, raised base, light and return seen past the washbasin.
// Depth and the connection to the stair are estimates.
function underStair(F){
  const {wall:y,jamb:x}=iron;
  const white=storeColor(0xe5e3dc,126),cap=storeColor(0xcdc8be,126);
  const edge=storeColor(0x9f9d96,126);
  F.box(65.412,x+.018,y,y+.058,.242,2.197,white);
  F.box(65.423,x,y+.041,y+.072,.085,.285,web);
  F.box(65.426,x,y-.009,y+.062,.211,.257,cap);
  F.box(65.407,x,y-.159,y+.14,1.91,2.119,cap);
  F.box(65.41,x,y-.165,y-.16,1.914,1.932,edge);
  F.box(66.356,66.368,y-.007,y+.005,.261,1.91,cap);
  F.box(65.854,66.49,y-.033,y+.022,1.582,1.722,web);
  F.box(65.903,66.442,y-.052,y-.031,1.612,1.687,lamp);
  F.box(x,67.684,-121.223,y+.089,.003,3.102,white);
  F.box(x-.016,x+.01,y-.042,y+.056,0,2.985,cap);
  F.box(x-.008,x+.012,y-.168,y-.156,.01,2.983,cap);
  F.tube([x-.044,y-.085,.058],[x-.044,y-.085,2.983],.028,cap,null,8);
  for(const h of [.472,1.708,2.746])
    F.box(x-.083,x,y-.113,y-.054,h,h+.027,edge);
  const t=-121.013;
  F.box(x-.074,x,t-.179,t+.179,2.071,2.154,cap);
  F.box(x-.087,x-.073,t-.168,t+.168,2.087,2.146,white);
  F.box(x-.011,x,t-.009,t+.014,1.821,1.968,web);
  F.box(x-.014,x,t+.01,t+.038,1.941,1.968,web);
}

export function steelStair(m,g0,cut=4){
  const F=objectFrame(m,g0+.09,[0,0],storeAngle);
  const {decks,flights,guards,columns}=steelSections(cut);
  for(const part of decks)pan(F,part);
  for(const part of flights)stringer(F,part);
  for(const part of guards)guard(F,part);
  const {west,north,south,mid,post,top,center,base}=iron;
  for(const {x,y,z} of columns){
    const b=x===post?.047:-.108;
    const collar=(r,l,h,c)=>F.box(x-r,x+r,y-r,y+r,l,h,c);
    collar(.149,-.46,b,stone);
    collar(.125,b,b+.022,plate);
    collar(.099,b+.022,z,zinc);
    collar(.104,z,z+.012,rail);
    for(const a of [-.103,.103])for(const c of [-.103,.103])
      F.box(x+a-.011,x+a+.011,y+c-.011,y+c+.011,b+.022,b+.049,web);
  }
  // Landing beams, wall brackets, covers over the frame anchors.
  for(let k=0;k<=cut&&k<4;k++){
    const z=mid+4*k,h=4*k+4.13;
    F.box(west,west+.163,south-.073,north+.073,z-.356,z-.155,lip);
    F.box(west,west+.163,south-.073,north+.073,z-.358,z-.332,zinc);
    if(k===cut)break;
    F.box(top,67.715,south,center,h-.244,h-.159,lip);
    F.box(67.636,67.706,south-.066,south,h-.21,h+(k===3?1.198:2.638),zinc);
    if(k!==3){
      F.box(67.636,67.706,north,north+.066,h-.21,h+2.638,zinc);
      F.box(67.616,67.728,south-.066,north+.066,h+2.452,h+2.542,bar);
      F.box(67.593,67.641,center-.377,center+.377,h+2.323,h+2.452,lip);
      F.box(67.584,67.633,center-.348,center+.348,h+2.337,h+2.418,lamp);
    }
  }
  // Tubular return around the fan at the foot. The inner newel
  // takes the heavy lower end of the guard on the first straight.
  underStair(F);
  F.tube([base,north,0],[base,north,2.018],.039,zinc,rail,8);
  F.box(66.618,66.665,-120.845,-120.791,.003,.006,lip);
  F.box(66.483,66.963,-121.149,-120.838,.001,.005,plate);
  for(let j=0;j<10;j++)
    F.box(66.497+.046*j,66.52+.046*j,-121.141,-120.85,.005,.009,web);
}
