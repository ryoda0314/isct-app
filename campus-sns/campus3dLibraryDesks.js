// IMG_1077, 709–743 and 769–807 s. The window counters sit on end
// panels with a recessed foot rail, a thin luminaire and desk outlets.
// The curved plywood backs are also visible in AXS 06 and in the stacks.
import { objectFrame } from "./campus3dJoinery.js";
import { learning as L } from "./campus3dLibraryGrid.js";
import { fronts } from "./campus3dLibraryWingGrid.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
import { paint, LENS, PLY, SATIN, CLEARCOAT, LINO, PAPER } from "./campus3dLibraryFinish.js";

export const maple=paint(0xe8ca78,PLY), varnish=paint(0xf0d889,CLEARCOAT);
export const rim=paint(0xc1974e,PLY), layer=paint(0xb88f54,PLY);
export const white=paint(0xf7f5e9), shell=paint(0xe9eeeb), shade=paint(0xb6b4ac);
export const nickel=paint(0xb7bdbd,SATIN), glint=paint(0xd8dedc,SATIN);
export const dark=paint(0x3d4244), felt=paint(0x68543f,LINO);
const edge=paint(0xe5cb83), ivory=paint(0xf6f4e5,PAPER);
const lap=paint(0xc8a158,PLY);

export function fixtureAxes(mesh,r,z) {
  const [a,b,,d]=r;
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const depth=Math.hypot(d[0]-a[0],d[1]-a[1]);
  // Editor rectangles may be clockwise. The first edge is always the back.
  const reverse=(b[0]-a[0])*(d[1]-a[1])<(b[1]-a[1])*(d[0]-a[0]);
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])+(reverse?Math.PI:0);
  const center=[(a[0]+r[2][0])*.5,(a[1]+r[2][1])*.5];
  return {g:objectFrame(mesh,z,center,angle),w,d:depth,angle};
}

function normal(a,b,c) {
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
  const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
  const p=y*w-z*v,q=z*u-x*w,r=x*v-y*u,k=Math.hypot(p,q,r)||1;
  return [p/k,q/k,r/k];
}

// A continuous bent sheet. The edge follows the bend instead of filling
// the inside corner with a rectangular block. The back curls in at the sides.
const plywood={
  beech:[paint(0xe2b860,PLY),paint(0xcb9e4c,PLY),paint(0xb17c3b,PLY),paint(0xc69347)],
  cream:[paint(0xfcf9e8),paint(0xe1c892,PLY),paint(0xb78347,PLY),paint(0xd2a669)],
  black:[paint(0x31302e),paint(0xd2aa63,PLY),paint(0x8e633c,PLY),paint(0x724a2d)],
  amber:[paint(0xdfb257,PLY),paint(0xd9a85c,PLY),paint(0xb28149,PLY),paint(0xc39455)],
};

// At 166.43 and 239.1 s the bright U is continuous across the rear
// legs. Turn the corners beneath the plywood and leave the centre open.
function bentFrame(g,w,d,hi) {
  const x=w*.5-.012,low=hi-.057,high=hi-.033;
  for(const dir of [-1,1]){
    const y=.349*d*dir;
    g.tube([-x+.024,y,high],[x-.024,y,high],.008,glint,null,6);
    for(const s of [-1,1]){
      const foot=[s*(w*.5-.003),dir*.452*d,.012];
      const knee=[s*x,y,low];
      g.tube([foot[0],foot[1],.001],foot,.0108,dark,null,5);
      g.tube(foot,knee,.008,nickel,null,6);
      const arc=[s*(x-.007),y,low+.017];
      g.tube(knee,arc,.0082,glint,null,6);
      g.tube(arc,[s*(x-.024),y,high],.008,glint,null,6);
    }
  }
  for(const u of [-.136,.136]){
    g.tube([u,-.354*d,high+.008],[u,.354*d,high+.008],.008,nickel,null,5);
  }
}

export function plyChair(g,w,d,h,rich=true,finish) {
  const [front,back,side,bend]=plywood[finish] || [maple,edge,layer,rim];
  const hi=Math.min(.45,.56*h),off=.012;
  // fraction of depth, height, half width, transverse camber, thickness vector
  const rail=[
    [.98,hi-.008,.463,0,0,-1],[.928,hi,.488,0,0,-1],
    [.252,hi-.007,.499,.009,0,-1],[.173,hi+.003,.499,.014,-.39,-.91],
    [.116,hi+.031,.497,.022,-.87,-.49],[.09,hi+.077,.494,.026,-1,0],
    [.015,h,.468,.031,-1,0],
  ];
  const cuts=rich?[-1,-.48,0,.48,1]:[-1,-.38,.38,1];
  let last;
  for(const [y,z,x,b,n,t] of rail) {
    const row=cuts.map(u=>{
      const a=[u*x*w,(y-.5)*d+b*u*u,z];
      return [a,[a[0],a[1]+n*off,z+t*off]];
    });
    for(let j=1;j<row.length;j++) {
      const [a,b]=row[j-1],[c,e]=row[j];
      if(last) {
        const [A,B]=last[j-1],[C,E]=last[j];
        const N=normal(A,a,c);
        g.face(A,a,c,C,N,front);
        g.face(B,E,e,b,N.map(q=>-q),back);
        if(j===1)g.face(A,B,b,a,[-1,0,0],side);
        if(j===row.length-1)g.face(C,c,e,E,[1,0,0],side);
      } else g.face(a,c,e,b,[0,1,0],bend);
      if(z===h)g.face(a,b,e,c,g.up,side);
    }
    last=row;
  }
  if(finish==="beech")return bentFrame(g,w,d,hi);
  for(const s of [-1,1]) {
    const x=s*(.456*w-.005);
    for(const side of [-1,1]) {
      const tip=[s*(.5*w-.004),side*.444*d,.012];
      const top=[x,side*.343*d,hi-.027];
      g.tube(tip,top,.009,nickel,null,rich?7:5);
      if(rich)g.tube([tip[0],tip[1],.003],tip,.0107,dark,null,5);
    }
    if(rich)g.tube([x,-.344*d,hi-.026],[x,.344*d,hi-.026],.009,glint,null,5);
  }
}

export function studyLight(g,x,y,z,length=.653,lit=false) {
  const a=length*.5;
  g.box(x-.033,x+.033,y-.027,y+.027,z,z+.012,shade);
  g.box(x-.011,x+.011,y-.009,y+.009,z+.012,z+.402,nickel);
  g.box(x-a,x+a,y-.026,y+.025,z+.395,z+.422,glint);
  g.face([x-a+.012,y-.021,z+.394],[x-a+.012,y+.021,z+.394],
    [x+a-.012,y+.021,z+.394],[x+a-.012,y-.021,z+.394],g.down,lit?led:ivory);
}
// The low white cylindrical fittings at the back of the wall desks.
export function raisedPower(p){
  p.turn(0,0,[[0,.043],[.004,.043,glint],[.007,.039,nickel],
    [.009,.033,shade],[.036,.033,white],[.04,.035,shade],[.052,.035,white],[.055,.031,white]],12,white);
  p.box(-.02,.02,-.034,-.027,.01,.039,white);
  for(const u of [-.0065,.0065])p.plane(u-.0014,u+.0014,-.0343,.018,.031,dark);
}

export function power(g,x,y,z,count=2) {
  const a=.031*count;
  g.box(x-a-.009,x+a+.009,y-.028,y+.028,z,z+.015,shade);
  g.box(x-a,x+a,y-.023,y+.023,z+.015,z+.017,white);
  for(let i=0;i<count;i++)for(const s of [-1,1]) {
    const u=x-a+.031+.062*i+.0065*s;
    g.face([u-.002,y-.008,z+.018],[u+.002,y-.008,z+.018],
      [u+.002,y+.008,z+.018],[u-.002,y+.008,z+.018],g.up,dark);
  }
}

const led=paint(0xfff1cc,LENS);
export function counter(g,w,d,h,ledge) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,h-.034,h-.006,lap);
  g.box(-x,x,-y,y,h-.006,h,varnish);
  g.box(-x,x,-y-.011,-y+.031,h-.104,h-.034,shade);
  g.box(-x,x,-y+.031,-y+.075,.132,.157,glint);
  if(ledge){
    const sign=ledge.west?-1:1;
    if(ledge.tip && !ledge.west)counterTip(g.m,g.z0,h,ledge.l);
    const leg=u=>{
      g.box(u-.013,u+.013,-y+.007,y-.058,.018,h-.034,shell);
      g.box(u-.015,u+.015,-y+.019,y-.063,.006,.018,nickel);
      g.box(u-.014,u+.014,-y+.036,y-.073,0,.006,dark);
    };
    leg(sign*(-x+.013));
    if(ledge.end)leg(sign*(x-.013));
    for(const [u,lit] of ledge.lights){
      studyLight(g,u,-y+.178,h,.758,lit);
      power(g,u+.138,-y+.169,h);
    }
    return;
  }
  for(const side of [-1,1]) {
    const u=side*(x-.032);
    g.box(u-.016,u+.016,-y+.027,y-.056,.016,h-.034,white);
    g.box(u-.015,u+.015,-y+.05,y-.074,0,.016,dark);
    studyLight(g,side*w*.25,-y+.094,h,Math.min(.73,w*.361));
    power(g,side*w*.25+.12,-y+.093,h);
  }
}

const caseBody=paint(0x242528,SATIN),black=paint(0x151619),grip=paint(0x343639,SATIN);

export function windowFitting(M,it,r,z0,z1){
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  if(it.style==="windowCabinet"){
    g.box(-w/2,w/2,-d/2,d/2,.044,h,white);
    g.box(-w/2+.006,w/2-.006,-d/2+.002,d/2-.003,0,.044,shade);
    g.box(-w/2,w/2,d/2-.01,d/2+.005,.043,.051,glint);
    return true;
  }
  if(it.style!=="windowCase")return false;
  fireCase(M,g);
  return true;
}

export function fireCase(M,g) {
  g.turn(0,0,[[.001,.094],[.008,.103,black],[.022,.103,caseBody],[.026,.1,grip],
    [.466,.1,caseBody],[.473,.102,grip],[.477,.101,black]],24,black);
  g.turn(0,0,[[.478,.063],[.509,.04,caseBody],[.518,.022,grip],[.54,.02,black]],14,black);
  for(const i of [-1,1]){
    const t=i*.057;
    g.tube([t,.024,.467],[t,.024,.575],.006,grip);
  }
  g.tube([-.059,.024,.575],[.06,.024,.575],.011,caseBody,black,8);
  g.box(-.017,.084,-.006,.015,.533,.552,grip);
  cardFace(M,g,"fireCase",-.056,.056,-.101,.071,.121);
}

// 727.53 and 788.27. Past the last occupied bay a short trapezoidal
// shelf joins both runs in front of a very dark, narrow return.
const endGlass=paint(0x202939,SATIN),recess=paint(0x191e23);
function counterTip(m,z0,h,t){
  const a=(fronts[1].angle-L.angle)/2,c=Math.cos(a),s=Math.sin(a);
  const g=objectFrame(m,z0,L.origin,L.angle+a);
  const u=t*c+.18*s,v=t*s-.18*c;
  const a1=t*c+.89*s,b1=t*s-.89*c;
  const back=2.664,r=back*Math.tan(a)-.184;
  const edge=(x,y,l,b,z,col)=>{
    g.face([x,-y,z],[l,-b,z],[l,b,z],[x,y,z],g.up,col);
    g.face([x,y,z-.034],[l,b,z-.034],[l,-b,z-.034],[x,-y,z-.034],g.down,lap);
  };
  edge(back,r,u,v,h,varnish);
  edge(u,v,a1,b1,h,varnish);
  g.face([a1,-b1,h-.034],[a1,b1,h-.034],[a1,b1,h],[a1,-b1,h],[1,0,0],layer);
  g.box(back-.049,back,-r,r,0,2.54,endGlass);
  g.box(back-.016,back+.004,-.008,.008,0,2.501,recess);
  for(const b of [-r,r])g.box(back-.055,back+.023,b-.023,b+.023,0,2.501,shell);
}
