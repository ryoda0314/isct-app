// Portable 3-tread library steps, 07:28.6, IMG_1077. The ladder has two
// different rake angles, shallow wheels, non-slip nosings and a cross brace.
import { fixtureAxes, glint, nickel, white, shade, dark } from "./campus3dLibraryDesks.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
import { paint, CAST, LINEAR, PAPER } from "./campus3dLibraryFinish.js";

const casework=paint(0xbbbab6),edge=paint(0x807f7a),ink=paint(0x373639);
const enamel=paint(0xe4e3dc),stride=paint(0x565450),cast=paint(0xe4e1d8,CAST);
const sticker=paint(0xd5d9ac,PAPER),drawing=paint(0x645f48);
const red=paint(0xb32623),bright=paint(0xfdfbef,LINEAR);
const pi=Math.PI;

function bar(g,x,y0,y1,z0,z1,half,t,col){
  const p=(u,r,k)=>[x+u*half,(k?y1:y0)+r*t,k?z1:z0];
  const c=(y0-y1)/Math.hypot(y0-y1,z1-z0),s=Math.sqrt(1-c*c);
  for(const a of [-1,1]){
    g.face(p(a,-1,0),p(a,1,0),p(a,1,1),p(a,-1,1),[a,0,0],col);
    g.face(p(1,a,0),p(-1,a,0),p(-1,a,1),p(1,a,1),[0,s*a,c*a],col);
  }
  g.face(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),g.up,col);
}

function steps(g,w,d,h) {
  const x=w*.5-.022,y=d*.5-.022;
  for(const s of [-1,1]){
    const a=x*s;
    for(const from of [-y,y]) {
      const tilt=from<0?-y+.011:-y+.073;
      bar(g,a,from,tilt,.071,h-.017,.011,.019,enamel);
      g.box(a-.012,a+.012,from-.024,from+.021,.033,.085,nickel);
      for(const side of [-1,1]){
        const f=g.at(a,from,.032,side<0?pi:0);
        f.tube([0,0,0],[.016,0,0],.031,ink,ink,9);
        f.tube([.016,0,0],[.018,0,0],.014,nickel,glint,8);
      }
    }
    g.tube([a,-y+.01,h-.024],[a,-y+.073,h-.024],.017,enamel,white,9);
    bar(g,a,y-.268,-y,.818,.227,.005,.012,nickel);
    for(const z of [.259,.482,.712,.854]) {
      const v=y+( -2*y+.073)*(z-.071)/(h-.088);
      g.tube([a,v,z],[a+s*.016,v,z],.008,glint,dark,8);
    }
    g.box(a-.008,a+.008,-y,y,.128,.144,glint);
  }
  g.box(-x,x,y-.01,y+.01,.138,.154,glint);
  g.box(-x,x,-y+.009,-y+.03,.254,.277,shade);
  for(let i=0;i<3;i++) {
    const z=.293+i*.207,v=y-(z-.071)*.294;
    const d=i===2?.245:.132;
    g.box(-x+.006,x-.006,v-d,v+.038,z-.036,z-.004,glint);
    g.box(-x+.006,x-.006,v-d,v+.038,z-.004,z,enamel);
    g.box(-x+.008,x-.008,v+.037,v+.043,z-.031,z-.003,stride);
  }
  g.box(-x+.009,x-.009,-y+.078,-y+.099,h-.312,h-.139,enamel);
  const a=g.at(0,-y+.099,h-.299,pi);
  a.plane(-.089,.089,-.001,.008,.141,sticker);
  a.plane(-.083,-.035,-.002,.034,.126,drawing);
  for(let k=0;k<5;k++)a.plane(-.019,.07-.011*(k%3),-.002,.113-k*.019,.118-k*.019,ink);
}

function blade(g,w,d,h) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y+.009,y-.009,0,h,casework);
  for(const angle of [0,pi]) {
    const a=g.at(0,0,0,angle);
    a.box(-x,x,-y,-y+.009,0,h,shade);
    a.box(-x-.001,-x+.012,-y,y,0,h,edge);
    a.box(x-.012,x-.008,-y-.001,-y-.0002,0,h,edge);
    if(w>.54) {
      const u=-x+.075;
      a.box(u-.028,u+.028,-y-.009,-y-.001,.927,1.284,edge);
      a.box(u-.02,u+.02,-y-.018,-y-.009,.948,1.26,glint);
      a.plane(u-.011,u+.014,-y-.019,1.188,1.235,ink);
    }
  }
}

const sleeve=paint(0x191a1e),handle=paint(0x262626),amber=paint(0xf3c541);
const shutter=paint(0x6b6c73),arch=paint(0x74757b),dash=paint(0x334e37);

// The red body sits in an open black steel holder. Its curved lip is
// visible from both sides of the turn at 428.05 and 442.29 s.
function holder(M,g) {
  g.turn(0,0,[[.001,.116],[.01,.123,handle],[.019,.119,sleeve]],20,sleeve);
  const pt=(t,r,z)=>[Math.sin(t)*r,-Math.cos(t)*r,z];
  const theta=1.78;
  for(let k=0;k<16;k++){
    const a=(k/8-1)*theta,b=((k+1)/8-1)*theta;
    const n=pt((a+b)/2,1,0);
    g.face(pt(a,.119,.014),pt(b,.119,.014),pt(b,.119,.506),pt(a,.119,.506),n,sleeve);
    g.face(pt(b,.116,.014),pt(a,.116,.014),pt(a,.116,.506),pt(b,.116,.506),n.map(v=>-v),handle);
    g.tube(pt(a,.118,.506),pt(b,.118,.506),.0022,handle,null,5);
  }
  g.box(-.055,.055,-.12,-.104,.074,.122,sleeve);
  cardFace(M,g,"fireCase",-.054,.054,-.121,.075,.121);
  const head=g.at(.012,0,.015,-.72);
  head.tube([0,0,.447],[.062,0,.514],.009,handle,handle,9);
  head.tube([-.02,.004,.445],[-.014,.006,.514],.005,handle,handle,8);
  head.tube([-.014,.014,.509],[-.014,-.012,.509],.018,amber,amber,12);
}

function exitCabinet(g,w,d,h) {
  const a=w*.5,y=-d*.5;
  g.box(-a,a,y,-y,0,h,arch);
  g.box(-a+.161,a-.038,y-.005,y,.001,2.148,dark);
  g.box(-a+.165,a-.041,y-.008,y-.005,.006,2.144,shutter);
  const x=-a+.257,z=.995;
  g.tube([x,y-.009,z],[x,y-.027,z],.033,nickel,ink,12);
  g.tube([x,y-.025,z],[x,y-.062,z],.015,glint);
  g.tube([x,y-.053,z],[x,y-.087,z],.028,nickel,glint,14);
  g.tube([x,y-.084,z],[x,y-.093,z],.022,glint,nickel,12);
  const b=g.at(-a+.092,y-.01,1.182);
  b.box(-.051,.05,-.021,.009,0,.198,nickel);
  b.plane(-.044,.042,-.022,.111,.188,white);
  for(let j=0;j<6;j++)b.plane(-.029,.026-j%2*.012,-.023,.118+j*.011,.121+j*.011,ink);
  for(const [u,v,col] of [[.038,.131,red],[.016,.078,dash],[-.03,.084,ink],[.001,.028,red]]){
    b.tube([u,-.022,v],[u,-.031,v],.011,edge,col,10);
  }
}

function bottle(g) {
  g.turn(0,0,[[0,.076],[.006,.078,ink],[.041,.078,ink],[.045,.069,ink],
    [.382,.069,red],[.411,.063,red],[.439,.026,red],[.467,.026,ink]],14,dark);
  g.box(-.069,.036,-.013,.013,.466,.481,ink);
  g.tube([.048,.003,.375],[.097,.003,.275],.012,ink);
  g.tube([.097,.003,.275],[.08,-.024,.066],.011,ink);
  g.plane(-.028,.028,-.069,.14,.339,white);
  g.plane(-.023,.023,-.07,.294,.323,red);
}

export function lowerSouthMasonry(M,it,r,z0,z1) {
  const {g,w,d}=fixtureAxes(M.m,r,z0),x=w*.5,y=d*.5,h=z1-z0;
  switch(it.style) {
    case "fireBlade":blade(g,w,d,h);break;
    case "journalSteps":steps(g,w,d,h);break;
    case "linkBeam":g.box(-x,x,-y,y,0,h,cast);break;
    case "footTrack":g.box(-x,x,-y,y,0,h,nickel);break;
    case "endExtinguisher":
      bottle(g);
      if(it.shield)holder(M,g);
      break;
    case "wallWash":
      g.box(-x,x,.024,.098,0,h,white);
      g.box(-x,x,-.065,.071,.082,.136,enamel);
      g.face([-x,-.055,.09],[-x,.039,.009],[x,.039,.009],[x,-.055,.09],[0,-.629,-.777],bright);
      break;
    case "lowerEndDoor":
      exitCabinet(g,w,d,h);
      break;
    default:return false;
  }
  return true;
}
