// IMG_0728 35.00 and 58.55. Brick ring below distinct, trailing leaves.
// Solid ground contact, staggered stretchers, a row of narrow headers.
import { planterR } from "./campus3dSouthStorePlan.js";

const color=(n,k=1)=>[(n>>16)*k/255,((n>>8)&255)*k/255,(n&255)*k/255,1];
const tau=Math.PI*2;
const unit=(x,y,z)=>{const d=Math.hypot(x,y,z);return [x/d,y/d,z/d];};
function bed(G,k,rand) {
  const m=color(0x69584b,k),soil=color(0x413126,k);
  const R=planterR;
  G.turn(0,0,[[-.146,R-.016],[.343,R-.016,m],[.347,R-.091,m]],52,soil);
  const clay=[0xad7451,0x99674d,0x93614c,0x815d47,0xbc8056,0xc08b62,0x946b58];
  for(let row=0;row<5;row++){
    const count=row===4?52:26;
    const z=[-.09,.067,.136,.205,.274][row],h=(row===4?.374:(row+1)*.069)-.005;
    for(let j=0;j<count;j++){
      const q=tau*(j+(row%2)*.5)/count,r=R+rand()*.005;
      const light=(.97+.148*Math.min(2,row))*(1.079+.264*Math.cos(q+.23));
      const hue=clay[Math.floor(rand()*clay.length)];
      const col=color(hue,k*light),ledge=color(hue,k*light*1.14);
      const a=q-Math.PI/count+.0048,b=q+Math.PI/count-.0048;
      const point=(d,z,u=r)=>[Math.cos(d)*u,Math.sin(d)*u,z];
      const A=point(a,z),B=point(b,z),C=point(b,h),D=point(a,h);
      G.face(A,B,C,D,[Math.cos(q),Math.sin(q),0],col);
      G.face(D,C,point(b,h,R-.084),point(a,h,R-.084),G.up,ledge);
      G.face(B,point(b,z,r-.027),point(b,h,r-.027),C,[-Math.sin(b),Math.cos(b),0],m);
    }
  }
}

// A folded, five-lobed leaf, with raking light on the ridge and a
// darker underside. Only a small fraction of the stems project outside
// the brick rim. The leaves inside fill the gaps in the upper canopy.
function ivy(G,k,rand){
  const tones=[0x425444,0x4c5840,0x354840,0x47584f,0x334838,0x405148,0x3f5046,0x627149];
  const pt=(a,d,z)=>[d*Math.cos(a),d*Math.sin(a),z];
  const twig=color(0x665947,k);
  for(let i=0;i<83;i++){
    const q=i*2.399;
    const tip=pt(q,.71+rand()*.218,.395+rand()*.129);
    G.tube(pt(q-.36,.436,.337),tip,.0047,twig,null,3);
    G.tube(tip,pt(q+.1,.79+rand()*.156,.294+rand()*.19),.0037,twig,null,3);
  }
  const parts=576;
  for(let i=0;i<parts;i++){
    const a=i*2.39996,edge=i<101;
    const d=edge?.66+rand()*.147:.79*Math.sqrt(rand());
    const h=(edge?.528:.792-.281*d*d)+.113*rand()-.091*rand();
    const r=a+(rand()-.5)*(edge?1.63:4.6),cs=Math.cos(r),sn=Math.sin(r);
    const lean=edge?-.37-rand()*.59:.43-rand()*.84-.344*d;
    const l=.125+rand()*.116,w=l*(.35+rand()*.18);
    const x=Math.cos(a)*d,y=Math.sin(a)*d;
    const scale=l/Math.hypot(1,lean);
    const point=(u,v,dz=0)=>[x+cs*u*scale-sn*v*w,y+sn*u*scale+cs*v*w,
      h+lean*u*scale+dz*l];
    const root=point(0,0),peak=point(.473,0,.096),tip=point(1,0,-.13);
    const shade=(.76+rand()*.627)*(.956+.537*(h-.48))*(1.102+.315*Math.cos(a));
    const tone=tones[Math.floor(rand()*tones.length)];
    for(const s of [-1,1]){
      const base=point(.084,s*.69,.016),shoulder=point(.369,s*.98,-.048);
      const mid=point(.569,s*.479,-.075),edge=point(.707,s*.624,-.085);
      const n=unit(-lean*cs-.24*s*sn,-lean*sn+.24*s*cs,1);
      const col=color(tone,k*shade*(s<0?.903:1.07));
      G.face(root,base,shoulder,peak,n,col);
      G.face(peak,shoulder,mid,edge,n,col);
      G.face(peak,edge,tip,tip,n,color(tone,k*shade*.929));
    }
    if(i%3===0)G.face(root,point(.46,-.025,.103),tip,point(.46,.025,.103),
      unit(-lean*cs,-lean*sn,1),color(0x9ba485,k*shade));
  }
}

export function storePlanter(G,night){
  let seed=417037;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const k=1-.41*night;
  bed(G,k,rand);
  ivy(G,k,rand);
}
