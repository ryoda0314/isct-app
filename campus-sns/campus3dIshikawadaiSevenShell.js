// 1F lecture room. Fig. 3, 7 and 8 of AIJ 22(51), 549–554.
// The wall axis changes direction between floors. Evaluate the ruled
// patch and the splayed ends at the same elevation as the circular cut.
import { tintBy } from "./campus3dEnvelope.js";
import { SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";
import { BLUE_GLASS } from "./campus3dSunMaterials.js";
import { sevenXY } from "./campus3dIshikawadaiSevenPlan.js";

const rise=5.42;
const rim=(side,h)=>[74.5+side*(9.2-1.2*h/rise),11.96];
const heel=(side,h)=>[74.5+side*(6.8+1.2*h/rise),2.6];
const ridge=h=>[74.5,11.96+1.56*(1-h/rise)];
const mix=([x,t],[y,u],p)=>[x+p*(y-x),t+p*(u-t)];
export const sevenHP=(side,u,h)=>mix(ridge(h),rim(side,h),u);
const end=(side,u,h)=>mix(heel(side,h),rim(side,h),u);
const vector=([s,t,h])=>{
  const [x,y]=sevenXY(s,t),[a,b]=sevenXY(0,0);
  const l=Math.hypot(s,t,h)||1;
  return [(x-a)/l,(y-b)/l,h/l];
};
function outline(h,pad=0){
  const shift=([x,t],s,d)=>sevenXY(x+s*pad,t+d*pad);
  return [shift(heel(-1,h),-1,-1),shift(heel(1,h),1,-1),
    shift(rim(1,h),1,1),shift(ridge(h),0,1),shift(rim(-1,h),-1,1)];
}

// A faceted fan between the circular jamb and the four actual corners
// of the curved panel. Rays are split at each corner so the silhouette
// and the reveal share vertices even at the shoulders.
function cutPanel(mesh,F,S,side){
  const center=2.014,r=.797,half=4.4;
  const h0=-.53,h1=4.847;
  const angles=Array.from({length:40},(_,j)=>j*Math.PI/20);
  for(const x of [-half,half])for(const y of [h0-center,h1-center])
    angles.push((Math.atan2(y,x)+2*Math.PI)%(2*Math.PI));
  angles.sort((a,b)=>a-b);
  const point=(s,h,off)=>{
    const [x,t]=sevenHP(side,s/(2*half)+.5,h);
    return F.pt(x,t+off,h);
  };
  const ray=a=>{
    const u=Math.cos(a),v=Math.sin(a);
    const extent=Math.min(half/Math.max(1e-8,Math.abs(u)),(v>0?h1-center:center-h0)/Math.max(1e-8,Math.abs(v)));
    const bind=(R,d)=>point(R*u,center+R*v,d);
    return {extent,bind,u,v};
  };
  const outside=S.color(0xd5cdbf,SEVEN_CAST),reveal=S.color(0x847d71,SEVEN_CAST);
  const seal=S.color(0x26262a,.5),steel=S.color(0x918c86,.5);
  const glaze=S.color(0x53605e,BLUE_GLASS);
  const box=(a,b,c,d,n,col)=>mesh.quad([a,b,c,d],n,col);
  const anchor=point(0,center,-.164);
  for(let j=0;j<angles.length;j++){
    const a=ray(angles[j]),b=ray(angles[(j+1)%angles.length]);
    for(let layer=0;layer<3;layer++){
      const at=(q,i)=>q.bind(r+(q.extent-r)*i/3,.175);
      const z=center+a.v*(r+(a.extent-r)*(layer+.5)/3);
      const n=vector([side*.178*(1-z/rise),1,.14*(1-a.u)]);
      box(at(a,layer),at(b,layer),at(b,layer+1),at(a,layer+1),n,outside);
    }
    const n=vector([-side*a.u,0,-a.v]);
    box(a.bind(r,.175),b.bind(r,.175),b.bind(r,-.175),a.bind(r,-.175),n,
      tintBy(reveal,1-.259*a.v));
    const face=vector([side*.12,1,.16]);
    for(const [r0,r1,t,c] of [[r,r-.028,-.134,seal],[r-.028,r-.068,-.14,steel],[r-.068,r-.085,-.149,seal]])
      box(a.bind(r0,t),b.bind(r0,t),b.bind(r1,t),a.bind(r1,t),face,c);
    mesh.quadColors([a.bind(r-.085,-.164),b.bind(r-.085,-.164),anchor,anchor],face,
      [tintBy(glaze,1+.28*a.v),tintBy(glaze,1+.28*b.v),glaze,glaze]);
  }
}

export function sevenShell(mesh,F,S,g,api){
  if(api.solid){
    // Preserve the narrowing foot and the flare at head height.
    for(let i=0;i<8;i++){
      const z=i*.61;
      api.solid(outline(z+.305,.211),g+(i?z:-.62),g+Math.min(z+.61,4.85));
    }
    return;
  }
  const paint=S.color(0xcfc6b6,SEVEN_CAST);
  for(const side of [-1,1]){
    cutPanel(mesh,F,S,side);
    const p=(u,h)=>{const [x,t]=end(side,u,h);return F.pt(x+side*.175,t+.35*(u-.5),h)};
    for(let i=0;i<9;i++){
      const a=i/9,b=a+1/9;
      for(let j=0;j<4;j++){
        const z=-.53+j*1.344,w=z+1.344;
        const n=vector([side,-.255*(1-(z+.67)/rise),.22*(a*2-1)]);
        mesh.quad([p(a,z),p(b,z),p(b,w),p(a,w)],n,paint);
      }
      const P=h=>F.pt(...rim(side,h),h);
      const corner=(h,off)=>{
        const [x,t]=P(h);
        return [[x[0]+off*F.n[0],x[1]+off*F.n[1]],t];
      };
      const z=-.53+5.376*a,w=-.53+5.376*b;
      mesh.quad([corner(z,.175),p(1,z),p(1,w),corner(w,.175)],F.n,paint);
    }
    // End of the glazed east lobby, between the skew wall and its
    // rectangular curtain wall. The west cheek is deliberately exposed.
    if(side<0){
      for(let j=0;j<6;j++){
        const z=-.31+j*.84,w=z+.84;
        mesh.quad([p(1,z),F.pt(65.335,12.734,z),F.pt(65.335,12.734,w),p(1,w)],vector([1,.14,0]),paint);
      }
    }
  }
  // The blind back of the hall is an estimate. It remains closed.
  for(let j=0;j<4;j++){
    const z=-.53+j*1.344,w=z+1.344;
    const p=(s,h)=>F.pt(heel(s,h)[0]+s*.175,2.425,h);
    mesh.quad([p(-1,z),p(1,z),p(1,w),p(-1,w)],vector([0,-1,0]),paint);
  }
}
