// Landing-side liner, letter-box light, projecting washroom signs and
// the freestanding card holder. The doors remain closed. No private room
// beyond the visible threshold is reconstructed.
import { fixtureAxes, fireCase, nickel, glint, white, dark, shade } from "./campus3dLibraryDesks.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
import { paint, LENS, PAPER, SATIN } from "./campus3dLibraryFinish.js";

const skin=paint(0xf6f6f3),edge=paint(0xdededa),painted=paint(0xf2f1ec);
const lever=paint(0x83847d,SATIN),shadow=paint(0x797b7d),hair=paint(0x9b9d9f,SATIN);
const warm=paint(0xfff8c4,LENS),gold=paint(0xf8dd68,LENS);
const paper=paint(0xfffef7,PAPER),chalk=paint(0xeee8cb,PAPER);
const red=paint(0xad3b39,PAPER),blue=paint(0x28447a,PAPER);
const bar=paint(0x51586e,PAPER),yellow=paint(0xf6dd51,PAPER);

function symbol(g,x,y,z,r,upper) {
  const c=upper?red:blue;
  const b=(l,u,t,v)=>g.plane(x+r*l,x+r*u,y,z+r*t,z+r*v,c);
  g.tube([x,y+.0007,z+r*.69],[x,y,z+r*.69],r*.147,c,c,12);
  b(-.079,.079,-.847,.442);
  if(upper)g.face([x-.269*r,y,z-.211*r],[x+.269*r,y,z-.211*r],
    [x+.096*r,y,z+.429*r],[x-.096*r,y,z+.429*r],[0,-1,0],c);
  else b(-.195,.195,-.196,.429);
}

function blade(g,w,d,h,upper) {
  const a=w/2,b=d/2;
  g.box(-a,a,-b,b,0,h,hair);
  for(let i=0;i<2;i++){
    const v=g.at(0,0,0,(i-.5)*Math.PI);
    v.plane(-b+.014,b-.014,-a-.001,.013,h-.013,skin);
    symbol(v,i?.034:-.034,-a-.002,h*.5,.097,upper);
    for(let j=0;j<2;j++) {
      const x=i?-.133:.064;
      v.plane(x,x+.055-.011*j,-a-.0025,.036+.016*j,.041+.016*j,shadow);
    }
  }
}

function leaf(g,w,d,h,upper) {
  const x=w/2,y=-d/2;
  g.box(-x,x,y+.042,-y,0,h,edge);
  g.box(-x,x,y-.023,y+.043,2.172,h,skin);
  for(const s of [-1,1]) {
    const u=s*(x-.024);
    g.box(u-.024,u+.024,y-.033,-y,.002,h,skin);
    g.box(u-.026,u+.026,y-.036,y-.032,.002,.047,edge);
  }
  // A narrow shadow around the leaf separates it from the plain wall.
  g.plane(-x+.046,x-.046,y+.041,.009,2.173,shadow);
  const a=-x+.054,b=x-.054;
  const l=a+.116,r=l+.165,v=y+.031;
  g.box(a,b,v,v+.009,.016,2.158,painted);
  if(upper) {
    g.box(l-.015,r+.015,v-.014,v+.001,.118,2.086,white);
    g.plane(l,r,v-.015,.132,2.074,shade);
    g.plane(l+.006,r-.006,v-.0156,.142,2.064,warm);
    g.plane(l+.006,r-.006,v-.016,.142,.39,gold);
    g.box(r-.007,r+.001,v-.023,v-.014,.14,2.069,edge);
    const t=a+.056;
    g.tube([t,v+.002,.951],[t,v-.017,.951],.023,lever,glint,14);
    g.tube([t,v-.017,.951],[t,v-.062,.951],.013,lever,nickel,9);
    g.tube([t,v-.062,.951],[t+.118,v-.062,.951],.011,nickel,hair,10);
    g.tube([t+.118,v-.062,.951],[t+.118,v-.041,.951],.01,nickel,nickel,9);
    symbol(g,t,v-.002,1.592,.086,true);
    g.plane(r+.051,r+.195,v-.003,1.399,1.606,chalk);
    g.plane(r+.066,r+.117,v-.0034,1.553,1.592,blue);
    g.plane(r+.078,r+.096,v-.0035,1.437,1.522,dark);
    for(let j=0;j<4;j++){
      const k=r+.133+j*.013;
      g.plane(k,k+.005,v-.0036,1.451+j*.013,1.58,hair);
    }
  }
  const q=a+.419;
  g.plane(q-.105,q+.105,v-.002,1.155,1.331,paper);
  g.plane(q-.091,q+.091,v-.0024,1.292,1.321,yellow);
  g.plane(q-.087,q+.085,v-.0024,1.198,1.251,blue);
  for(const k of [1.217,1.232])
    g.plane(q-.078,q+.069,v-.003,k,k+.004,paper);
  g.plane(q-.067,q+.053,v-.0025,1.173,1.179,bar);
  g.box(a,b,y-.015,v+.015,0,.008,hair);
}

function notice(g,w,d,h) {
  const x=w/2,y=d/2;
  g.box(-x,x,-y,y,0,.019,skin);
  g.box(-x+.006,x-.006,-y+.005,y-.005,.019,.024,edge);
  g.box(-.027,.027,-.019,.019,.022,h-.031,white);
  g.box(-.017,.017,-.023,-.019,.024,.872,glint);
  g.box(-x+.018,x-.018,-.045,-.018,h-.346,h,edge);
  g.plane(-x+.022,x-.022,-.046,h-.34,h-.008,paper);
  g.plane(-.101,.067,-.047,h-.068,h-.061,bar);
  for(let i=0;i<6;i++){
    const z=h-.1-i*.021;
    g.plane(-.101,.096-(i%3)*.011,-.047,z,z+.004,shadow);
  }
  g.plane(-.098,.099,-.047,h-.287,h-.222,chalk);
}

function rules(M,g) {
  // Low pivoting black casters, oval skids and a slim white frame. The
  // printed sheets stop above the foot of the diagonal behind the trolley.
  for(const x of [-.214,.214]){
    for(const s of [-1,1]) {
      const k=g.at(x,.161*s,0,.141*s);
      k.tube([-.012,0,.022],[.012,0,.022],.0215,dark,dark,12);
      k.tube([.012,0,.022],[-.013,0,.022],.008,lever,hair,8);
      k.box(-.013,.013,-.014,.007,.034,.051,shadow);
    }
    g.tube([x,-.178,.058],[x,.178,.058],.016,skin,edge,12);
    g.tube([x,.178,.058],[x,-.178,.058],.013,skin,white,12);
    g.box(x-.012,x+.012,-.015,.015,.061,1.351,white);
    g.box(x-.006,x+.006,-.016,-.013,.411,1.355,glint);
  }
  g.box(-.209,.209,-.011,.011,.422,1.343,edge);
  for(const z of [.425,.781,1.063,1.341]){
    g.box(-.218,.218,-.018,.018,z-.006,z+.006,glint);
  }
  for(const [lo,hi,k] of [[1.072,1.333,"roomRules"],[.791,1.055,"studySymbols"],
      [.437,.774,"rollerInfo"]]){
    cardFace(M,g,k,-.198,.198,-.013,lo,hi);
    g.plane(-.193,.193,-.014,hi-.007,hi-.004,white);
  }
}

export function landingDetail(M,it,r,z0,z1) {
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  switch(it.style) {
    case "landingLining":
      g.box(-w/2,w/2,-d/2,d/2,0,h,skin);
      g.box(-w/2,w/2,-d/2-.006,0,0,.047,edge);
      break;
    case "landingBlade":blade(g,w,d,h,it.upper);break;
    case "landingDoor":leaf(g,w,d,h,it.upper);break;
    case "landingRules":rules(M,g);break;
    case "landingCase":fireCase(M,g);break;
    case "landingNotice":notice(g,w,d,h);break;
    default:return false;
  }
  return true;
}
