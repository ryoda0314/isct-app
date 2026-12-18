// External steel stair above the south lightwell. Scan sections fix
// the landings, not individual treads. All flights use the same solids
// in the visible and walking models. No public door through the upper lab.
import { approach } from "./campus3dEntrance.js";
import { tintBy } from "./campus3dEnvelope.js";

const west=79.552, w=80.957, e=83.324, east=84.526;
const outer=-4.024, split=-2.765, inner=-1.51;
export const southStairLevels=[-.147,1.397,3.292,5.184,7.079,8.977];

function flights(){
  return [
    [81.588,e,outer,split-.039,8],
    [e,w,split+.039,inner,10],[w,e,outer,split-.039,10],
    [e,w,split+.039,inner,10],[w,e,outer,split-.039,10]
  ];
}

export function southStair(mesh,F,S,g,api){
  const {block,line,box}=approach(mesh,F,S,api);
  const {band,face}=F;
  const steel=S.color(0x65696b,.5),dark=S.color(0x3c3e40,.5);
  const rim=S.color(0x989a97,.5),light=S.color(0xb9bbb3,.5);
  const plate=S.color(0x75787a,.5);
  const levels=southStairLevels;
  // Where the lightwell runs below the half-landing, the return needed
  // by the map's below-grade floor remains in place.
  box(62.341,80.709,-.081,.071,-4.977,1.054,S.color(0x837f76,.5));
  box(81.817,84.643,-4.19,-4.041,-.495,1.12,S.color(0xb6b3a5,.5));
  for(const [x,t,h] of [[west+.103,outer+.045,7.072],[west+.103,inner-.045,7.072],
    [e+.071,split,8.943],[east-.061,outer+.055,8.943],[east-.061,inner-.055,8.943]]){
    const lo=x<80?-4.843:-.416;
    box(x-.058,x+.058,t-.063,t+.063,lo,h,steel);
    if(mesh){
      for(const v of [-.079,.061])band(x-.084,x+.084,lo,h,t+v,t+v+.017,dark);
      band(x-.133,x+.133,lo,lo+.17,t-.12,t+.12,plate);
    }
  }
  function rail(x,t,z,X,T,Z,short=false){
    const dx=X-x,dt=T-t,dz=Z-z;
    const p=(a,b)=>[x+a*dx,t+a*dt,z+a*dz+b];
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dt)/.926));
    // Split inclined barriers so the lower flight stays open below.
    const count=Math.abs(dz)>.1?8:1;
    for(let j=0;j<count;j++){
      const [u,v,h]=p(j/count,0),[a,b,k]=p((j+1)/count,0);
      block(Math.min(u,a)-.021,Math.max(u,a)+.021,Math.min(v,b)-.021,Math.max(v,b)+.021,
        Math.min(h,k)-.065,Math.max(h,k)+1.029);
    }
    if(!mesh)return;
    for(let j=0;j<=n;j++)line(p(j/n,.009),p(j/n,1.02),.021,steel,5);
    for(const h of [1.023,.693,.364])line(p(0,h),p(1,h),h>.9?.029:.014,rim,6);
    if(!short)line(p(0,.086),p(1,.086),.019,dark,5);
  }
  for(const [j,[x,X,t,T,n]] of flights().entries()){
    const lo=levels[j],hi=levels[j+1],d=(X-x)/n,r=(hi-lo)/n;
    for(let i=0;i<n;i++){
      const u=x+i*d,l=Math.min(u,u+d),a=Math.max(u,u+d),h=lo+(i+1)*r;
      block(l,a,t,T,h-.207,h);
      if(!mesh)continue;
      band(l-.002,a+.002,h-.046,h,t,T,steel);
      band(u-.012,u+.012,h-.056,h+.002,t,T,light);
      band(l+.024,a-.024,h,h+.003,t+.051,T-.051,plate,false);
    }
    for(const v of [t,T]){
      // Leave the foot of the first tread open towards the path,
      // including room for the body radius when turning onto it.
      const lead=j===0 && v===outer?.38:0;
      rail(x+lead,v,lo+lead*(hi-lo)/(X-x),X,v,hi,true);
      line([x,v,lo-.066],[X,v,hi-.066],.074,dark,4);
      line([x,v,lo+.014],[X,v,hi+.014],.029,rim,4);
    }
    const left=X===w;
    const l=left?west:e,a=left?w:east;
    box(l,a,outer,inner,hi-.149,hi,plate);
    if(mesh){
      band(l,a,hi-.183,hi-.134,outer-.026,inner+.026,dark);
      for(const v of [inner,outer])band(l,a,hi-.164,hi-.022,v-.021,v+.021,steel);
    }
    rail(l,outer,hi,a,outer,hi);
    if(left || j===0)rail(l,inner,hi,a,inner,hi);
    const u=left?west:east;
    rail(u,outer,hi,u,inner,hi);
    if(left && mesh){
      // The landings seen end-on have a framed grey slatted screen
      // on the outside half, and the open three rails on the inside.
      for(let i=0;i<10;i++){
        const h=hi+.082+i*.089;
        band(west-.025,west+.006,h,h+.069,outer+.046,split-.009,tintBy(plate,.96+.04*(i%2)));
      }
      for(const v of [outer+.017,split])line([west-.024,v,hi],[west-.024,v,hi+1.03],.026,rim);
    }
    if(!left && j>0){
      box(e,east,inner,.024,hi-.164,hi,plate);
      for(const v of [e,east])rail(v,inner,hi,v,.005,hi);
      box(e-.016,east+.026,-.041,.109,hi,hi+2.293,dark);
      if(mesh){
        face(e+.072,east-.052,hi+.033,hi+2.204,-.045,rim);
        face(e+.146,east-.134,hi+1.017,hi+2.068,-.052,S.glass);
        line([e+.862,-.059,hi+.938],[e+.862,-.144,hi+.939],.024,dark);
        line([e+.862,-.144,hi+.939],[e+.699,-.144,hi+.939],.015,light);
      }
    }
  }
  rail(e,inner,levels.at(-1),e,split,levels.at(-1));
  if(!mesh)return;
  for(const t of [-4.079,-.073]){
    const h=t<-1?1.136:1.08;
    for(let i=0;i<18;i++){
      const u=62.16+i*1.029;
      band(u,u+1.028,h-.046,h,t-.143,t+.126,rim);
    }
  }
  for(const h of [3.292,7.079]){
    for(let j=0;j<3;j++){
      const b=h-.163-j*.103;
      band(west+.067,w-.022,b-.041,b,outer+.13,inner-.127,dark);
    }
  }
}
