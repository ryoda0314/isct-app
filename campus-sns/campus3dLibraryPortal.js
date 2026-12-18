// B1 main readers and theft-detection aerials. The controlled leaves
// come from laneDoors, including their contact with these hinge blocks.
import { portalSide } from "./campus3dLibraryPortalRoom.js";
import { fixtureAxes, dark, glint, white, nickel, shade } from "./campus3dLibraryDesks.js";
import { LINO, SATIN, PAPER, SCREEN, paint, readingGlass } from "./campus3dLibraryFinish.js";

const satin=paint(0xcbcac2,SATIN),shadow=paint(0x80807b,SATIN),rim=paint(0x36302c);
const enamel=paint(0xfffdf6),face=paint(0xdad8cd,SCREEN),inox=paint(0xa9aba5,SATIN);
const black=paint(0x131519),gold=paint(0xe2d5a9,SATIN);
const led=paint(0xffae77,PAPER),red=paint(0xd70008,PAPER),ink=paint(0x942228);
const deep=paint(0x3533e9,PAPER),ice=paint(0xaff8ff,PAPER);
const carpet=[0x66645e,0x6f6d69,0x787672,0x696865].map(q=>paint(q,LINO));

function signal(g,y,z,open){
  const screen=open?deep:red,lamp=open?ice:led;
  g.plane(-.051,.051,y,z-.049,z+.049,open?black:enamel);
  g.plane(-.041,.041,y-.0007,z-.04,z+.04,screen);
  // Individual strokes separated by the vertical LED pitch.
  const line=(x,l,h)=>{
    const p=(i,v)=>[x+i,y-.0015,z+v];
    g.face(p(0,l),p(.004,l),p(.004,h),p(0,h),[0,-1,0],lamp);
  };
  for(let i=-6;i<=6;i++){
    const x=i*.005-.002,u=i*.005;
    if(open)line(x,Math.max(-.03,-.033-u*1.12),Math.min(.03,.033+u*1.12));
    else for(const s of [-1,1])line(x,Math.max(-.03,s*u-.009),Math.min(.03,s*u+.009));
  }
  if(open){
    for(let j=0;j<6;j++){
      const x=.008+.004*j,h=(j+1)*.004;
      g.plane(x,x+.004,y-.002,z-h,z+h,deep);
    }
  }else{
    g.plane(-.037,.037,y-.001,z-.171,z-.067,white);
    g.plane(-.026,.026,y-.002,z-.101,z-.081,ink);
    g.plane(-.014,.014,y-.002,z-.142,z-.129,ink);
    for(let k=0;k<3;k++)g.plane(-.022,.022,y-.002,z-.162+.005*k,z-.16+.005*k,shade);
  }
}

function reader(g,it,x,y,h){
  const bay=it.bay;
  g.box(-x+.009,x-.009,-y+.008,y-.008,.004,.033,shadow);
  g.box(-x,x,-y,y,.032,.392,satin);
  g.box(-x,x,-y+.025,y-.025,.39,.888,shadow);
  g.box(-x,x,-y,y,.878,h-.018,satin);
  g.box(-x,x,-y,y,h-.018,h-.006,black);
  g.box(-x+.002,x-.002,-y+.001,y-.001,h-.006,h,face);
  for(const s of [-1,1]){
    const q=g.at(0,0,0,s>0?Math.PI:0);
    if((s<0 && bay===0) || (s>0 && bay===3)){
      q.plane(-x,x,-y-.0005,.035,.89,satin);
    }else{
      for(const k of [-1,1]){
        const a=k<0?-x:.042,b=k<0?-.042:x;
        q.box(a,b,-y,-y+.026,.393,.881,satin);
        q.plane(a+.006,b-.006,-y-.001,.372,.38,dark);
        q.box(k*.049-.007,k*.049+.007,-y-.006,-y+.024,.435,.726,shadow);
      }
      q.box(-.041,.041,-y-.014,-y+.026,.614,.669,glint);
      for(const z of [.104,.326,.417,.818])
        q.plane(-.011,.011,-y-.001,z,z+.007,shadow);
    }
    const e=g.at(s*x,0,0,s*Math.PI/2);
    const open=bay>0 && (s===1)===(bay===1);
    e.plane(-y,y,-.0007,.031,h-.021,bay>1&&s>0?enamel:inox);
    for(const j of [-1,1])e.plane(j*(y-.004)-.003,j*(y-.004)+.003,-.001,.03,h-.019,glint);
    if(!bay)continue;
    signal(e,-.002,.805,open);
    if(!open)continue;
    const tile=(x,r,z,color)=>e.face([-x,r-x,z],[x,r-x,z],[x,r+x,z],[-x,r+x,z],e.up,color);
    tile(.069,.158,h+.001,dark);
    tile(.062,.158,h+.002,deep);
    tile(.049,.158,h+.003,paint(0x969eee,PAPER));
    tile(.036,.158,h+.004,ice);
    tile(.033,.158,h+.005,paint(0x778ad4,PAPER));
  }
}

function aerial(M,g,x,y,h){
  g.box(-x,x,-y,y,.014,.036,shadow);
  g.box(-x+.038,x-.049,-y+.011,y-.011,.003,.014,rim);
  g.box(-x+.009,x-.009,-y+.002,y-.002,.034,.138,white);
  const print=paint(0xdcdfd8);
  const film=(a,b,c,d)=>{
    M.glassy?.quad([a,b,c,d].map(([u,z])=>g.pt([u,0,z])),g.world([0,-1,0]),readingGlass.plain);
  };
  const bottom=.142,lo=.294,hi=h-.326;
  const u=x-.125;
  film([-u,bottom],[u,bottom],[x,lo],[-x,lo]);
  film([-x,lo],[x,lo],[x,hi],[-x,hi]);
  film([-x,hi],[x,hi],[u,h],[-u,h]);
  const line=(p,q,w=.008)=>g.tube([p[0],0,p[1]],[q[0],0,q[1]],w,print,null,6);
  for(const s of [-1,1]){
    g.box(-x+.012,x-.012,s*.026-.009,s*.026+.009,.045,bottom,enamel);
    line([s*u,.133],[s*x,lo]);
    line([s*x,lo],[s*x,hi]);
    line([s*x,hi],[s*u,h]);
  }
  line([-u,h],[u,h]);
  line([-x,.612],[x,.724],.009);
  g.box(-.13,.129,-.007,.007,1.263,1.492,white);
  for(const q of [g,g.at(0,0,0,Math.PI)]){
    q.plane(-.129,.126,-.008,1.455,1.49,paint(0xb5d8dc));
    q.plane(-.128,.126,-.008,1.265,1.281,paint(0x99c8dd));
    for(let i=0;i<3;i++)q.plane(-.1,.101,-.008,1.319+.023*i,1.324+.023*i,shade);
  }
}

function welcomeMat(g,x,y){
  g.box(-x,x,-y,y,.005,.011,rim);
  for(let k=0;k<106;k++){
    const a=(x-.008)*(2*k/106-1),b=a+2*(x-.008)/106;
    g.face([a,-y+.01,.012],[b,-y+.01,.012],[b,y-.01,.012],[a,y-.01,.012],g.up,carpet[(k+Math.floor(k/7))%4]);
  }
}

export function portalFitting(M,it,r,z0,z1){
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  if(it.style==="portalReader")reader(g,it,w/2,d/2,h);
  else if(it.style==="portalPanel")aerial(M,g,w/2,d/2,h);
  else if(it.style==="portalMat")welcomeMat(g,w/2,d/2);
  else if(it.style==="portalPost"){
    g.turn(0,0,[[.004,.109],[.013,.11,shadow],[.024,.039,nickel],[.031,.029,gold],
      [h-.029,.019,gold],[h-.023,.023,nickel],[h,.023,glint]],16,white);
  }else return portalSide(g,it.style,w,d,h);
  return true;
}
