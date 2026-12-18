// Interior stair steelwork. Profiles read in IMG_0723 around 01:35, 01:43,
// 03:51 and 04:14. All elevations are obtained from the walking staircase.
import { plazaSpace, plazaAB, paint, ALLOY, BOARD } from "./campus3dTakiSpace.js";
import { wallFrame, up } from "./campus3dEnvelope.js";

const solid=paint(0xf2f2ed), lacquer=paint(0xf8f7f2);
const mesh=paint(0xf8f7f1,58), tube=paint(0x88898b,ALLOY), nut=paint(0x73716c,ALLOY);
const nose=paint(0xa4a09a,ALLOY), bright=paint(0xd6d7d7,ALLOY);
const tread=paint(0xd4b689,56), riser=paint(0xdcc8a8,57);

export function guardPanel(M,a,b,za,zb,n,{ha=1.08,hb=ha,hand=true,apron=.025}={}) {
  const {m,veil}=M;
  const f=wallFrame(m,a,b,1,za);
  if(f.length<.025)return;
  const sign=f.n[0]*n[0]+f.n[1]*n[1]>0?1:-1;
  const side=f.n.map(x=>x*sign);
  const P=(t,h,d=0)=>f.pt(t*f.length,-d*sign,(zb-za)*t+h);
  // The fine lattice is integrated over the pixel footprint by the surface
  // program. Its actual openings remain transparent, even along the slope.
  veil.quad([P(0,apron),P(1,apron),P(1,hb-.028),P(0,ha-.028)],side,mesh);
  f.brace(0,ha,f.length,zb-za+hb,0,.029,.056,solid);
  f.brace(0,apron,f.length,zb-za+apron,0,.031,.052,solid);
  const g=plazaSpace(m,0);
  const toLocal=([p,z])=>[...plazaAB(p),z];
  const cyl=(p,q,r,color,sides)=>g.tube(toLocal(p),toLocal(q),r,color,color,sides);
  const bays=Math.max(1,Math.round(f.length/1.13));
  const rail=(t,offset=0)=>P(t,.816+offset,.083);
  if(hand){
    const tangent=.012/f.length;
    cyl(rail(-tangent),rail(1+tangent),.021,tube,12);
    cyl(rail(.003,-.004),P(.003,.79,.024),.011,nut,7);
    cyl(rail(.997,-.004),P(.997,.79,.024),.011,nut,7);
  }
  for(let i=0;i<=bays;i++){
    const t=i/bays, s=t*f.length, z=(zb-za)*t;
    const w=i===0||i===bays ? .022 : .014;
    f.band(s-w,s+w,z+Math.min(apron,0)-.025,z+ha+(hb-ha)*t+.014,-.026,.026,solid);
    if(hand && i>0 && i<bays)cyl(P(t,.751,.02),rail(t,-.008),.009,nut,6);
  }
}

function landingDots(g,x0,y0) {
  // Five rows of tactile studs across the oak at the lower-flight end.
  const disk=Array.from({length:9},(_,i)=>[Math.cos(Math.PI*i/4),Math.sin(Math.PI*i/4)]);
  for(let i=0;i<5;i++)for(let j=-12;j<=12;j++){
    const a=x0+.083*i,b=y0+.058*j;
    for(let k=0;k<8;k++){
      const [x,y]=disk[k],[xx,yy]=disk[k+1];
      const pt=(u,v)=>g.pt([a+.011*u,b+.011*v,.003]);
      const c=k<4?bright:tube;
      g.m.vert(...pt(x,y),up,c);
      g.m.vert(...pt(xx,yy),up,c);
      g.m.vert(...g.pt([a,b,.007]),up,c);
    }
  }
}

// The beam under the intermediate landing is deeper than the folded
// treads. It carries four open bays. See 0723 306.93 and 315.755.
const crossGrain=[0xdecdb1,0xdac5a6,0xdcc8a9,0xe0cdb3].map(h=>paint(h,BOARD));
const riseGrain=[0xc6b08d,0xcfb993,0xd2bfa0,0xd1ba99].map(h=>paint(h,BOARD));
const inlay=paint(0x88827b,ALLOY),line=paint(0xaaa395);
export function courtLanding(M,r,z) {
  const pts=r.map(plazaAB),x=pts.map(p=>p[0]),y=pts.map(p=>p[1]);
  const l=Math.min(...x),h=Math.max(...x),a=Math.min(...y)-.009,b=Math.max(...y)+.011;
  const g=plazaSpace(M.m,z);
  g.box(l,h,a,b,-.086,-.009,solid);
  for(const t of [l+.021,l+.667,19,19.676,h-.021]){
    g.box(t-.014,t+.014,a,b,-.266,-.081,lacquer);
    g.box(t-.033,t+.033,a,b,-.273,-.261,solid);
  }
  for(const t of [a+.201,b-.078]){
    g.box(l+.041,h-.04,t-.036,t+.036,-.275,-.073,lacquer);
    g.box(l+.039,h-.036,t-.077,t+.077,-.28,-.268,solid);
  }
}
export function courtLeg(g,h){
  g.turn(0,0,[[0,.082],[.026,.082,nut],[.031,.067,solid],[h-.148,.067,solid],
    [h-.135,.08,solid],[h-.118,.08,bright]],16,solid);
  g.box(-.097,.097,-.037,.61,h-.095,h-.067,solid);
  g.box(-.05,.05,-.04,.12,h-.071,h+.101,solid);
  g.box(-.111,.111,-.11,.11,h-.124,h-.093,lacquer);
  for(const x of [-.083,.083])for(const y of [-.086,.086]){
    g.tube([x,y,h-.12],[x,y,h-.137],.013,nut,bright,6);
  }
}

function courtTread(run,x,b,z,dh,hw,i,top=false){
  const joint=[.433,-.158,-.707,.183,.681,-.518,.076][i%7];
  const w=hw-.017;
  for(const [s,l,r] of [[0,-w,joint],[1,joint,w]]){
    const j=(i+3*s)%4;
    run.band(x-(top?.025:.003),x+.017,z-dh-.002,z-.009,l,r,riseGrain[j]);
    if(!top){
      const mid=(b+x)*.5;
      run.band(x,mid,z-.026,z,l,r,crossGrain[j]);
      run.band(mid,b,z-.026,z,l,r,crossGrain[(j+1)%4]);
    }
  }
  if(!top){
    run.band(x+.027,b,z-.0004,z+.0004,joint-.0009,joint+.0009,line,false);
  }
  run.band(x-(top?.027:.005),x+.027,z-.009,z+.0025,-w,w,inlay);
  run.band(x+.001,x+.005,z+.0025,z+.0032,-w,w,bright,false);
}

export function drawOakFlight(M,G,cut,upper,court=false) {
  const {m}=M, {L,R,zA,tread:step,nT,hw,P,riser:dh,n}=G;
  const run=wallFrame(m,G.A,G.B,-1,zA);
  const count=Math.min(nT,Math.floor((cut-zA+.00001)/dh));
  if(count<1)return;
  const r=R/L,span=step*count;
  for(let i=0;i<count;i++){
    const z=(i+1)*dh,x=i*step,b=x+step;
    // Folded white supporting plate, pale riser, and 27 mm oak tread.
    run.band(x,b,z-.084,z-.027,-hw,hw,lacquer);
    run.band(x,x+.048,i*dh-(i ? .083 : 0),z-.025,-hw,hw,solid);
    if(court){
      courtTread(run,x,b,z,dh,hw,i);
      continue;
    }
    run.band(x-.002,x+.021,i*dh,z-.013,-hw+.019,hw-.019,riser);
    run.band(x,b,z-.027,z,-hw+.017,hw-.017,tread);
    run.band(x-.005,x+.027,z-.012,z+.003,-hw+.011,hw-.011,nose);
    run.band(x+.003,x+.008,z+.003,z+.004,-hw+.011,hw-.011,bright,false);
  }
  // White stringers under each edge and at the centre. The stepped soffit
  // between them is visible from across the lobby.
  const beams=court?[-hw+.031,-hw*.5,0,hw*.5,hw-.031]:[-hw+.032,0,hw-.032];
  for(const d of beams){
    const slope=dh/step;
    if(court){
      const start=upper?0:.269/slope;
      const web=(z,a,w)=>run.brace(start,start*slope-z,span,span*slope-z,d,a,w,solid);
      if(span>start){
        web(.142,.205,.025);
        web(.257,.016,.074);
        web(.064,.014,.066);
      }
      continue;
    }
    const start=.17/slope;
    if(span>start)run.brace(start,0,span,span*slope-.17,d,.137,d===0 ? .102 : .057,solid);
    if(upper)run.brace(0,-.17,start,0,d,.137,d===0 ? .102 : .057,solid);
  }
  for(const sign of [-1,1]){
    const a=P(0,sign*hw),b=P(span,sign*hw);
    guardPanel(M,a,b,zA,zA+span*r,n.map(v=>v*sign),{apron:-.061});
  }
  if(count<nT || zA+R>cut)return;
  // The slab edge forms the final riser. The nosing conceals the joint on both
  // sides, so looking back down does not expose a gap in the floor finish.
  if(court){
    run.band(L-.012,L+.012,R-dh-.087,R-.022,-hw,hw,lacquer);
    courtTread(run,L,L,R,dh,hw,nT,true);
    // Mitred joins from the inclined beams up into the flat landing.
    for(const d of beams){
      run.band(L-.119,L+.011,R-dh-.26,R-dh-.051,d-.015,d+.015,solid);
    }
    return;
  }
  run.band(L-.017,L+.003,R-dh,R-.002,-hw+.018,hw-.018,riser);
  run.band(L-.022,L+.024,R-.011,R+.004,-hw+.012,hw-.012,bright);
}

export function finishLanding(M,ring,height) {
  const [a,b,c,d]=ring.map(plazaAB),g=plazaSpace(M.m,height);
  const [left,right]=[a[0],b[0]].sort((x,y)=>x-y);
  const y=(a[1]+b[1]+c[1]+d[1])*.25;
  g.box(left+.007,right-.025,y-.869,y+.869,.0001,.0017,tread);
  landingDots(g,right-.58,y);
}
