// Central closed stair. Dimensions along the run, transverse to it, and
// above the lower landing. The wall supports and conduit follow different
// gradients. The last riser at each end meets the floor, with no extra tread.
import { objectFrame } from "./campus3dJoinery.js";
import { stacks as S } from "./campus3dLibraryGrid.js";
import { nickel,glint,dark } from "./campus3dLibraryDesks.js";
import { paint,castWall,CAST,SATIN,LINEAR } from "./campus3dLibraryFinish.js";

const rubber=paint(0x393d40),silver=paint(0xc5c9c9,SATIN),pipe=paint(0x909496,SATIN);
const bright=paint(0xfffcee,LINEAR),white=paint(0xe8e9e4,SATIN);
const lintel=paint(0xeeeae2,CAST),lead=paint(0x595e60,SATIN);

function rail(g,G,upper,top){
  const {hw,L,R,riser}=G;
  const y=hw-.083,lo=.828+riser;
  const high=R+.846;
  const z=x=>lo+(high-lo)*x/L;
  const a=upper?.052:-.257,b=upper?L-.053:L+.301;
  const path=upper?
    [[a,hw+.007,z(a)],[a,y,z(a)],[b,y,z(b)],[b,hw+.007,z(b)]]:
    [[a,hw+.007,lo],[a,y,lo],[0,y,lo],[L,y,high],[b,y,high],[b,hw+.007,high]];
  for(let i=1;i<path.length;i++) {
    const p=path[i-1],q=path[i];
    if(q[2]<=top)g.tube(p,q,.018,glint,nickel,10);
  }
  const n=upper?4:2;
  for(let i=0;i<=n;i++){
    const x=.071+(L-.142)*i/n,h=z(x);
    if(h>top)break;
    g.tube([x,y,h-.012],[x,y,h-.067],.008,pipe);
    g.tube([x,y,h-.067],[x,hw+.015,h-.067],.008,silver);
    g.tube([x,hw+.012,h-.067],[x,hw-.012,h-.067],.027,nickel,glint,10);
  }
}

function cheek(g,G,top){
  const {hw,L,R}=G;
  const slope=R/L;
  const end=Math.min(L+.029,(top+.134)/slope);
  if(end<=0)return;
  // The underside is visible from the two lounge seats at 546–550 s.
  const base=-.134,last=base+end*slope;
  const k=1/Math.hypot(1,slope);
  for(const sign of [-1,1]){
    const a=sign*(hw-.004),b=sign*(hw+.201);
    for(const y of [a,b]){
      g.face([0,y,base],[end,y,last],[end,y,top],[0,y,top],[0,y===a?-sign:sign,0],castWall);
    }
    g.face([0,a,base],[end,a,last],[end,b,last],[0,b,base],[slope*k,0,-k],castWall);
    g.face([end,a,last],[end,b,last],[end,b,top],[end,a,top],[1,0,0],castWall);
    g.face([0,a,base],[0,b,base],[0,b,top],[0,a,top],[-1,0,0],castWall);
  }
}

function services(g,G,top){
  const {L,hw}=G;
  // The folded hood rises to the north in the stacks grid. At 400.3 s
  // the feed is suspended under its low side, just in front of the cove.
  const y=-hw+.117,z=x=>2.624+.534*x;
  const dx=L-.286;
  if(top<z(dx))return;
  const a=[-.048,y,z(-.048)],b=[dx,y,z(dx)];
  g.tube(a,b,.016,lead,pipe,10);
  for(const x of [.012,1.01,2.224,dx-.035]){
    const h=z(x);
    g.tube([x,y,h],[x+.023,y,h+.012],.023,nickel,glint);
    g.tube([x,y,h],[x,y-.011,h+.079],.006,glint);
  }
  const p=1.336,h=z(p);
  g.tube([p,y,h],[p,y+.481,h],.014,pipe,lead);
  g.tube([p,y+.472,h],[p,y+.472,h-.074],.012,nickel,dark);
  g.tube([p,y+.45,h],[p,y+.45,h+.209],.008,glint);
  // Reflected light follows the return below the folded ceiling.
  for(const [u,v] of [[-.052,1.419],[1.434,dx-.088]]){
    for(const [q,r,m] of [[y-.084,.02,silver],[y-.111,.017,bright]])
      g.tube([u,q,z(u)+.016],[v,q,z(v)+.016],r,m,null,6);
  }
}

export function castStair(M,G,cutTop,part,treadFace){
  const {A,u,L,R,zA,hw,tread,nT,riser}=G;
  const g=objectFrame(M.m,zA,A,Math.atan2(u[1],u[0]));
  const upper=part==="upper",h=cutTop-zA;
  if(h<=0)return;
  const side=hw+.001;
  const bottom=x=>upper?x*R/L-.134:Math.max(-.004,x*R/L-.134);
  for(let i=0;i<=nT;i++){
    const x=i*tread,q=x+tread,z=(i+1)*riser;
    if(z>h+1.e-5)break;
    g.face([x,-side,z-riser],[x,side,z-riser],[x,side,z],[x,-side,z],[-1,0,0],rubber);
    if(i<nT){
      treadFace([G.P(x,-side),G.P(q,-side),G.P(q,side),G.P(x,side)],zA+z);
      for(const y of [-side,side]){
        g.face([x,y,bottom(x)],[q,y,bottom(q)],[q,y,z],[x,y,z],[0,Math.sign(y),0],lintel);
      }
    }
    // Metal angle, inset slip bands and the rounded leading edge.
    g.box(x-.004,x+.046,-hw,hw,z-.004,z+.003,silver);
    g.box(x-.005,x+.002,-hw,hw,z-.029,z,glint);
    for(const p of [.012,.025,.037])g.box(x+p-.002,x+p+.002,-hw+.004,hw-.004,z+.003,z+.004,lead);
  }
  if(upper){
    const w=Math.min(h,2.19),k=Math.hypot(L,R);
    const d=Math.min(L,(w+.134)*L/R);
    g.face([0,-side,bottom(0)],[0,side,bottom(0)],[d,side,bottom(d)],[d,-side,bottom(d)],[R/k,0,-L/k],castWall);
    cheek(g,G,w);
    services(g,G,h);
  }
  rail(g,G,upper,h);
}

// The silver shutter jambs are recessed into the concrete passage. Their
// inner faces must stay open to the stair and the lecture room beyond.
export function passage(m,it,z){
  if(it.style==="flightCove" || it.style==="flightHeader")return true;
  if(it.style!=="flightLintel")return false;
  const g=objectFrame(m,z-it.z0,S.xy(0,0),S.angle);
  g.box(2.736,3.694,15.626,16.92,2.45,3.239,castWall);
  g.box(2.804,3.644,15.635,16.913,2.285,2.45,dark);
  g.box(2.785,3.651,15.634,16.903,2.277,2.30,silver);
  for(const side of [-1,1]){
    const y=16.264+.599*side;
    g.box(2.774,3.655,y-.026,y+.026,0,2.278,white);
    for(const x of [2.778,3.636])g.box(x-.019,x+.019,y-.047,y+.047,0,2.307,nickel);
    for(const x of [2.844,2.913])g.box(x-.008,x+.008,y-.032,y+.032,0,2.276,lead);
  }
  for(const x of [2.826,2.891])g.box(x-.019,x+.019,15.68,16.849,2.254,2.279,pipe);
  // Pipe, saddles and end gland carried across the portal head.
  g.tube([3.787,15.704,2.987],[3.787,16.284,2.987],.018,pipe,nickel);
  g.tube([3.787,15.673,2.987],[3.787,15.762,2.987],.032,nickel,dark);
  g.tube([3.787,16.284,2.987],[3.848,16.334,2.987],.021,lead);
  g.tube([3.848,16.334,2.987],[4.975,16.334,2.987],.021,pipe);
  g.tube([4.975,16.334,2.987],[5.017,16.268,2.987],.021,lead);
  g.tube([5.017,16.268,2.987],[5.017,15.636,2.987],.018,pipe,nickel);
  for(const x of [4.05,4.91])g.tube([x,16.334,2.989],[x,16.334,3.205],.006,nickel);
  g.box(4.027,6.403,16.733,16.798,3.094,3.138,silver);
  g.box(4.034,6.393,16.747,16.795,3.075,3.095,bright);
  return true;
}
