// Small access structures measured in a wallFrame. x follows the wall,
// d is positive outwards. Heights are relative to the approach road.
// The walking world calls the same builders without a mesh.
import { tintBy, up } from "./campus3dEnvelope.js";
import { GLAZING, IVORY, WHITE_METAL } from "./campus3dSunMaterials.js";

export function exteriorPalette(night) {
  const color=(hex,tag=1)=>[(hex>>16)/255*(1-.72*night),((hex>>8)&255)/255*(1-.68*night),(hex&255)/255*(1-.58*night),tag];
  return {color,night,ivory:color(0xeae5de,IVORY),joint:color(0x8a8781),rim:color(0xe1e0dd,WHITE_METAL),
    trim:color(0x959c9b,WHITE_METAL),glass:color(0x536572,GLAZING),pale:color(0xa2b7c5,GLAZING),
    bronze:color(0x534139),frame:color(0x302c2a),shadow:color(0x212227),concrete:color(0xdbdad3),
    dark:color(0x56534e),gold:color(0xcdac79),lamp:[1,.901,.695,.5],warm:[.915,.783,.591,.5]};
}

export function approach(mesh,F,S,{solid,addTube,planeText,textWidth}){
  const {at,pt,band}=F;
  const base=pt(0,0,0)[1];
  const rect=(a,b,c,d)=>[at(a,c),at(b,c),at(b,d),at(a,d)];
  const block=(a,b,c,d,l,h)=>solid?.(rect(a,b,c,d),base+l,base+h);
  const box=(a,b,c,d,l,h,paint)=>{
    block(a,b,c,d,l,h);
    if(mesh)band(a,b,l,h,c,d,paint);
  };
  const line=(a,b,r=.024,paint=S.rim,n=6)=>{
    if(mesh)addTube(mesh,pt(...a),pt(...b),r,paint,n);
  };
  // A ruled surface, with elevation changes along either axis. Give the
  // player a continuous gradient. For a stair call once per level tread.
  function slab(a,b,c,d,low,high,paint,{along=false,step=.24,under=-.58,face=paint,grout=S.joint,contact}={}){
    const rise=high-low,g=along?b-a:d-c;
    const h=(x,y)=>low+rise*(along?x-a:y-c)/g;
    if(solid){
      if(!rise)block(a,b,c,d,under,low);
      else {
        const corners=rect(a,b,c,d),[X,Y]=corners[0],[x,y]=corners[along?1:3];
        const slope=rise/(g*g);
        solid(corners,base+under,(px,py)=>base+low+slope*((px-X)*(x-X)+(py-Y)*(y-Y)),contact);
      }
    }
    if(!mesh)return;
    const p=(x,y,z=0)=>pt(x,y,h(x,y)+z);
    const top=[p(a,c),p(b,c),p(b,d),p(a,d)];
    mesh.quad(top,up,step?grout:paint);
    for(let i=0;i<4;i++){
      const u=top[i],v=top[(i+1)%4];
      mesh.quad([[u[0],base+under],[v[0],base+under],v,u],null,face);
    }
    if(!step)return;
    const n=Math.max(1,Math.round((b-a)/step)),m=Math.max(1,Math.round((d-c)/step));
    const dx=(b-a)/n,dy=(d-c)/m;
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const l=a+dx*i+.003,r=l+dx-.006,v=c+dy*j+.003,w=v+dy-.006;
      mesh.quad([p(l,v,.008),p(r,v,.008),p(r,w,.008),p(l,w,.008)],up,
        tintBy(paint,.979+.037*Math.sin(i*85.15+j*793.39)));
    }
  }
  function stairs(a,b,inner,outer,z0,z1,count,paint,tile=.18,{open=false,side}={}) {
    const going=(outer-inner)/count,rise=(z1-z0)/count;
    for(let j=0;j<count;j++){
      const u=outer-j*going,v=u-going,z=z0+(j+1)*rise;
      const bottom=open ? z-rise-.214 : z0-.32;
      slab(a,b,v,u,z,z,paint,{step:tile,face:side||tintBy(paint,.73),grout:S.dark,under:bottom});
      if(mesh){
        if(open)mesh.quad([pt(a,v,bottom),pt(b,v,bottom),pt(b,u,bottom),pt(a,u,bottom)],[0,0,-1],side);
        const num=Math.max(1,Math.round((b-a)/tile)),dx=(b-a)/num;
        for(let k=0;k<num;k++){
          const x=a+k*dx;
          F.face(x+.003,x+dx-.003,z-rise+.007,z-.014,u+.012,tintBy(paint,.89));
        }
        band(a-.002,b+.002,z-.017,z+.01,u-.027,u+.021,tintBy(paint,1.04),false);
      }
    }
  }
  function rail(A,B,{posts=3,bars=[.85],radius=.023,paint=S.rim,half=.04}={}) {
    const [x,y,z]=A,[u,v,w]=B;
    block(Math.min(x,u)-half,Math.max(x,u)+half,Math.min(y,v)-half,Math.max(y,v)+half,Math.min(z,w)-.04,Math.max(z,w)+Math.max(...bars));
    if(!mesh)return;
    const point=(t,h)=>[x+(u-x)*t,y+(v-y)*t,z+(w-z)*t+h];
    for(let i=0;i<posts;i++){
      const t=i/(posts-1);
      line(point(t,0),point(t,Math.max(...bars)),radius,paint);
      line(point(t,.006),point(t,.037),radius*1.81,S.trim,8);
    }
    for(const h of bars)line(point(0,h),point(1,h),radius,paint,8);
  }
  function label(x,d,z,text,size,c,options={}){
    if(!mesh||!planeText)return;
    const {gap=.119*size,kx=1,stroke=.123}=options;
    const o={gap,kx,stroke,d0:options.paint?.006:0,d1:.006};
    const width=textWidth(text,size,o);
    const right=[F.b[0]-F.a[0],F.b[1]-F.a[1],0].map(v=>v/F.length);
    // Right of the viewer looking at the wall is perpendicular to n.
    const sign=right[0]*F.n[1]-right[1]*F.n[0]<0?1:-1;
    const plane={P:(s,t,k)=>pt(x+sign*(s-width/2),d+k,z+t),N:F.n,U:right.map(v=>v*sign),V:up};
    planeText(mesh,plane,text,0,0,size,o,c,c);
  }
  return {rect,block,box,line,slab,stairs,rail,label};
}
