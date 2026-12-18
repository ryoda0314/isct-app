// Rigid local axes for built-in and loose furniture. The left/right pair
// of the object is along x. The viewer looking into it is at negative y.
// Pass the coordinate callbacks through so nested pieces transform once.
import { wallFrame } from "./campus3dEnvelope.js";

export function objectFrame(m,z0,origin,angle=0,scale=1) {
  const ca=Math.cos(angle),sa=Math.sin(angle);
  const xy=(x,y)=>[origin[0]+(ca*x-sa*y)*scale,origin[1]+(sa*x+ca*y)*scale];
  const at=(x,y,z=0,yaw=0)=>objectFrame(m,z0+z*scale,xy(x,y),angle+yaw,scale);
  return joinery(m,z0,xy,at,ca,sa,scale);
}

const up=[0,0,1],down=[0,0,-1];
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit=a=>{
  const l=Math.hypot(...a)||1;
  return a.map(q=>q/l);
};
export function joinery(m,z0,xy,at,ca,sa,scale=1) {
  const frame=wallFrame(m,xy(0,0),xy(1,0),-1,z0);
  const pt=([x,y,z])=>[xy(x,y),z0+z*scale];
  const world=([x,y,z])=>[ca*x-sa*y,sa*x+ca*y,z];
  const face=(a,b,c,d,n,col)=>m.quad([pt(a),pt(b),pt(c),pt(d)],world(n),col);
  const box=(x0,x1,y0,y1,z1,z2,col)=>frame.band(x0*scale,x1*scale,z1*scale,z2*scale,y0*scale,y1*scale,col);
  const line=(x,y,u,v,lo,hi,w,col)=>{
    const a=xy(x,y),b=xy(u,v);
    const f=wallFrame(m,a,b,-1,z0);
    f.band(0,f.length,lo*scale,hi*scale,-w*scale/2,w*scale/2,col);
  };
  const tube=(a,b,r,body,cap=null,segs=7)=>{
    const axis=unit(b.map((q,i)=>q-a[i]));
    const u=unit(cross(axis,Math.abs(axis[2])>.97?[1,0,0]:up)), v=cross(axis,u);
    const at=(p,n)=>pt(p.map((w,j)=>w+r*n[j]));
    const end=world(axis);
    let l=at(a,u),h=at(b,u),prev=u;
    const center=cap && pt(b);
    for(let k=1;k<=segs;k++){
      const th=k*2*Math.PI/segs,n=u.map((q,i)=>q*Math.cos(th)+v[i]*Math.sin(th));
      const ll=at(a,n),hh=at(b,n);
      m.quad([l,ll,hh,h],world(unit(n.map((q,i)=>q+prev[i]))),body);
      if(cap) {
        m.vert(...h,end,cap);
        m.vert(...hh,end,cap);
        m.vert(...center,end,cap);
      }
      l=ll; h=hh; prev=n;
    }
  };
  const plane=(x0,x1,y,z1,z2,col)=>face([x0,y,z1],[x1,y,z1],[x1,y,z2],[x0,y,z2],[0,-1,0],col);
  // Turn a short profile about local Z. The colour on the upper ring
  // describes the band ending there. No coincident internal caps.
  const turn=(x,y,profile,steps=12,cap=null)=>{
    let last=null;
    for(let i=0;i<profile.length;i++){
      const [z,r,color]=profile[i],ring=[];
      for(let j=0;j<steps;j++){
        const t=2*Math.PI*j/steps;
        ring.push(pt([x+r*Math.cos(t),y+r*Math.sin(t),z]));
      }
      if(last){
        const [h,w]=profile[i-1],dz=z-h,dr=r-w;
        const scale=Math.hypot(dz,dr)||1;
        for(let j=0;j<steps;j++){
          const t=2*Math.PI*(j+.5)/steps,k=(j+1)%steps;
          m.quad([last[j],last[k],ring[k],ring[j]],world([Math.cos(t)*dz/scale,Math.sin(t)*dz/scale,-dr/scale]),color);
        }
      }
      last=ring;
    }
    if(cap)for(let j=1;j<steps-1;j++){
      m.vert(...last[0],up,cap);
      m.vert(...last[j],up,cap);
      m.vert(...last[j+1],up,cap);
    }
  };
  return {m,z0,pt,xy,at,world,face,plane,box,line,tube,turn,up,down};
}
