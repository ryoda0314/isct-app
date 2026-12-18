// The flight in the shared light well. IMG_1077 570.76–583.66 s.
// 23 rises including the landing. Each of the 22 open treads carries
// 6 x 2 patterned lights in a welded tray. Reuse the walking geometry.
import { objectFrame } from "./campus3dJoinery.js";
import { paint, readingGlass, SATIN } from "./campus3dLibraryFinish.js";
import { glint, nickel } from "./campus3dLibraryDesks.js";

const frame=paint(0x535454), girder=paint(0x414346), lip=paint(0xc4c3bb,SATIN);
const lining=paint(0x303435),grid=paint(0x666761),shoe=paint(0x515354,SATIN);
const bevel=paint(0x8c8b83),cap=paint(0xc3c4bc);

function tray(M,g,half,tread) {
  // The outer bar carries the tread, with air under its leading edge.
  g.box(-half,half,.001,.031,-.076,-.001,frame);
  g.box(-half,half,-.002,.014,-.004,.002,lip);
  g.box(-half,half,tread-.018,tread-.002,-.059,-.001,girder);
  const y0=.03,y1=tread-.018,mid=(y0+y1)/2;
  g.box(-half,half,mid-.007,mid+.007,-.051,-.002,grid);
  const d=half/3;
  for(let i=1;i<6;i++){
    const x=-half+d*i;
    g.box(x-.008,x+.008,y0,y1,-.045,-.003,grid);
    g.box(x-.008,x+.008,y0,y1,-.003,-.001,bevel);
  }
  for(let i=0;i<6;i++) {
    const a=-half+d*i+.006,b=a+d-.012;
    for(const [l,r] of [[y0,mid-.006],[mid+.006,y1]]) {
      const z=-.004;
      // A single two-sided glass face. The diagonal flutes are evaluated
      // in the glass shader at the physical pitch of the recesses.
      M.glassy?.quad([[a,l,z],[b,l,z],[b,r,z],[a,r,z]].map(g.pt),g.up,readingGlass.outer);
      g.plane(a,b,l+.002,-.026,z,lining);
      g.face([a,l,-.02],[a,r,-.02],[a,r,z],[a,l,z],[1,0,0],shoe);
      g.face([b,r,-.02],[b,l,-.02],[b,l,z],[b,r,z],[-1,0,0],shoe);
    }
  }
}

function stringer(g,x,s,y0,y1,at){
  const a=x-.021,b=x+.021;
  const p=(u,d,w)=>[u,d,Math.max(-.012,at(d)+w)];
  const low=-.174,hi=.039;
  for(const u of [a,b]){
    g.face(p(u,y0,low),p(u,y1,low),p(u,y1,hi),p(u,y0,hi),[u<a+.01?-1:1,0,0],frame);
  }
  g.face(p(a,y0,hi),p(b,y0,hi),p(b,y1,hi),p(a,y1,hi),[0,-.5,.866],cap);
  g.face(p(a,y1,low),p(b,y1,low),p(b,y0,low),p(a,y0,low),[0,.5,-.866],girder);
  g.face(p(b,y0,low),p(a,y0,low),p(a,y0,hi),p(b,y0,hi),[0,-1,0],frame);
  const outside=x+s*.022;
  g.face(p(outside,y0,hi-.037),p(outside,y1,hi-.037),p(outside,y1,hi-.019),p(outside,y0,hi-.019),
    [s,0,0],lining);
}
function guard(M,g,x,s,L,run,at) {
  const bar=x-s*.069,h=.816,post=x+s*.01;
  for(let j=0;j<=run;j++) {
    const v=j*L/run,z=at(v);
    g.box(post-.011,post+.011,v-.018,v+.018,Math.max(0,z-.115),z+.959,shoe);
    g.box(post-.009,post+.009,v-.019,v+.019,z+.954,z+.966,cap);
    g.tube([post,v,z+h-.066],[bar,v,z+h-.066],.009,nickel,null,7);
    g.tube([bar,v,z+h-.066],[bar,v,z+h],.008,glint,null,8);
    if(j===run)break;
    const a=v+.019,b=(j+1)*L/run-.019;
    const corners=[[x,a,at(a)+.027],[x,b,at(b)+.027],[x,b,at(b)+1.012],[x,a,at(a)+1.012]];
    M.glassy?.quad(corners.map(g.pt),g.world([s,0,0]),readingGlass.plain);
    g.tube(corners[2],corners[3],.006,bevel,null,5);
    g.tube(corners[0],corners[1],.013,cap,null,6);
    for(const d of [a,b]){
      g.box(x-.016,x+.016,d-.018,d+.018,at(d)+.036,at(d)+.114,girder);
      g.tube([x,d,at(d)+.072],[x-s*.021,d,at(d)+.072],.009,glint,glint,9);
    }
  }
  g.tube([bar,L,at(L)+h],[bar,-.104,at(-.104)+h],.022,nickel,glint,12);
  g.tube([bar,L,at(L)+h],[bar,L+.196,at(L)+h],.022,nickel,glint,12);
}

export function journalStair(M,G,cutTop){
  const {zA,L,A,u,nT,tread,riser,hw}=G;
  const g=objectFrame(M.m,zA,A,Math.atan2(u[1],u[0])-Math.PI/2);
  const n=Math.max(0,Math.min(nT,Math.floor((cutTop-zA+.00001)/riser)));
  if(!n)return;
  const at=v=>riser*(1+v/tread);
  const len=n===nT?L:n*tread;
  for(let j=0;j<n;j++)tray(M,g.at(0,j*tread,(j+1)*riser),hw-.021,tread);
  if(zA+G.R<=cutTop)g.box(-hw,hw,L-.007,L+.019,G.R-.028,G.R+.002,lip);
  for(const s of [-1,1]) {
    const x=hw*s;
    stringer(g,x,s,-.012,len,at);
    guard(M,g,x,s,len,Math.max(1,Math.round(len/1.51)),at);
    g.box(x-.049,x+.049,-.021,.244,0,.013,shoe);
  }
}
