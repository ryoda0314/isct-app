// Library fittings visible on IMG_1077 at 719–741 s.
// All components use the same rigid axes as the plan. No image quads.
import { paint, SATIN, LENS, PAPER, PANEL } from "./campus3dLibraryFinish.js";
import { shell, nickel, dark, white, shade, glint } from "./campus3dLibraryDesks.js";

const pi=Math.PI;
const line=paint(0x66635e), ink=paint(0x3e4047), paper=paint(0xfbfaf4,PAPER);
const black=paint(0x292828), steel=paint(0x9299a3,SATIN), burnish=paint(0xb8c1c4,SATIN);
const red=paint(0xc4362e), navy=paint(0x315477), blue=paint(0x79a9bf);
const gray=paint(0xaca9a3), clear=paint(0xf9f8f6), body=paint(0xebeae7,PANEL);
const guide=paint(0x545558), grayInk=paint(0x989693), plate=paint(0xfffdf3,LENS);
const cardinal=paint(0xb1332a), cream=paint(0xf4f1e6), fin=paint(0xccc9c4);

const glyphs=[63,6,91,79,102,109,125,7,127,111];
const strokes=[[0,2,1,2],[1,2,1,1],[1,1,1,0],[1,0,0,0],[0,0,0,1],[0,1,0,2],[0,1,1,1]];
function number(g,digit,x,z,y,s) {
  for(let j=0;j<7;j++)if(glyphs[digit]&(1<<j)) {
    const [a,b,u,v]=strokes[j],w=s*.108;
    g.plane(x+(a-.5)*s-w,x+(u-.5)*s+w,y,z+(v-1)*s-w,z+(b-1)*s+w,ink);
  }
}

export function readingClock(g,clocks,r=.206) {
  g.tube([0,.002,0],[0,-.04,0],r,nickel,steel,44);
  g.tube([0,-.04,0],[0,-.044,0],r*.941,burnish,white,44);
  g.tube([0,-.044,0],[0,-.056,0],r*.033,dark,ink,10);
  for(let k=0;k<60;k++) {
    const a=pi*k/30,c=Math.sin(a),s=Math.cos(a),long=k%5===0;
    const mark=(t,v)=>[(c*t-s*v)*r,-.0453,(s*t+c*v)*r];
    const w=long?.016:.0046,h=long?.824:.883;
    g.face(mark(h,-w),mark(.926,-w),mark(.926,w),mark(h,w),[0,-1,0],long?ink:grayInk);
    if(long) {
      const n=k/5||12,x=c*r*.689,z=s*r*.689;
      if(n>=10)number(g,1,x-r*.088,z,-.045,r*.079);
      number(g,n%10,x+(n>=10?r*.052:0),z,-.045,r*.079);
    }
  }
  clocks?.push({analog:true,o:g.xy(0,0),u:g.world([1,0,0]).slice(0,2),n:g.world([0,-1,0]).slice(0,2),
    z0:g.z0,w:r*2,h:r*2,d:.0445});
}

export function tent(g,w=.14,h=.207) {
  g.box(-w/2,w/2,-.045,.045,0,.005,glint);
  g.box(-w/2,w/2,-.002,.003,.005,h,clear);
  for(const a of [0,pi]) {
    const f=g.at(0,0,0,a);
    f.plane(-w*.49,w*.49,-.004,.019,h-.004,paper);
    f.plane(-w*.45,w*.45,-.0046,h*.842,h*.937,navy);
    f.plane(-w*.42,-w*.05,-.0046,h*.402,h*.737,grayInk);
    f.plane(w*.05,w*.43,-.0046,h*.402,h*.737,blue);
    for(let j=0;j<6;j++) {
      const z=(.089+j*.046)*h;
      f.plane(-w*.42,w*(j===2?.2:.41),-.0046,z,z+h*.023,j===4?red:line);
    }
  }
}

export function circulator(g) {
  g.turn(0,0,[[.001,.105],[.01,.112,shade],[.031,.109,clear],[.044,.095,shell]],22,white);
  g.turn(0,0,[[.044,.047],[.07,.038,white],[.102,.031,white]],12,shell);
  for(const s of [-1,1]) {
    const x=.124*s;
    g.tube([0,.012,.064],[x,.019,.124],.014,shell,shell);
    g.tube([x,.019,.124],[x,0,.216],.013,shell,shell);
    g.tube([.115*s,0,.214],[.139*s,0,.214],.025,white,white,10);
  }
  // The axis of the head tilts slightly upward. The fin strips rotate
  // between the small hub and the rim, like the grille in the return shot.
  const pt=(r,t,y)=>[Math.cos(t)*r,.244*Math.sin(t)*r+y*.9698,.216+.9698*Math.sin(t)*r-.244*y];
  const disc=(a,b,r,A,B)=>g.tube(pt(0,0,a),pt(0,0,b),r,A,B,32);
  disc(.057,.094,.073,shell,white);
  disc(.044,.058,.104,white,shell);
  disc(.048,-.032,.125,white,shade);
  disc(-.032,-.043,.117,fin,fin);
  for(let i=0;i<52;i++) {
    const theta=i*pi/26;
    let a,b;
    for(let j=0;j<=5;j++) {
      const r=.031+j*.0186,t=theta+.099*j,y=-.07+.029*(j/5)**2;
      const c=pt(r,t,y),d=pt(r,t+.0036/r,y);
      if(j)g.face(a,c,d,b,[0,-.9698,.244],white);
      a=c;b=d;
    }
  }
  disc(-.04,-.073,.037,white,clear);
  g.box(-.009,.009,-.11,-.107,.021,.03,ink);
  for(let k=0;k<5;k++) {
    const a=k*.42-.84;
    g.turn(.075*Math.sin(a),.076*Math.cos(a),[[.044,.005],[.046,.005,shade]],7,k===2?navy:glint);
  }
  const path=[[0,-.106,.018],[.002,-.136,.011],[0,-.188,.005],[.002,-.205,-.019],
    [.015,-.213,-.209],[.008,-.219,-.414],[-.024,-.231,-.624],[-.03,-.24,-.79]];
  for(let i=1;i<path.length;i++)g.tube(path[i-1],path[i],.0027,white,null,5);
}

function serviceBox(g,w,d,h) {
  const x=w/2,y=d/2;
  g.box(-x,x,-y,y,0,h,steel);
  g.plane(-x+.018,x-.019,-y-.001,.012,h-.01,burnish);
  g.plane(-x+.009,-x+.177,-y-.002,.016,h-.017,steel);
  for(let j=0;j<2;j++) {
    const z=h-.102-.166*j,c=-x+.096;
    g.tube([c,-y,z],[c,-y-.023,z],.066,steel,black,18);
    g.tube([c,-y-.023,z],[c,-y-.05,z],j?.042:.061,j?steel:cardinal,red,19);
    g.tube([c,-y-.05,z],[c,-y-.061,z],j?.027:.05,red,j?red:cardinal,17);
  }
  const f=g.at(.08,-y-.0026,h-.312);
  f.plane(-.157,.157,0,0,.225,cream);
  f.plane(-.125,.128,-.0007,.187,.208,red);
  for(let j=0;j<6;j++)f.plane(-.133,j===5?.056:.127,-.0007,.028+.023*j,.033+.023*j,line);
  for(const s of [-1,1])g.tube([s*.112,.006,-.049],[s*.112,.006,0],.017,steel);
}

function partition(g,w,d,h,clocks) {
  const x=w/2,y=d/2;
  g.box(-x,x,-y,y,.004,h,body);
  const f=g.at(0,-y,0);
  f.plane(-x,x,-.0007,0,.017,gray);
  f.plane(-x,x,-.0007,h-.047,h,shade);
  // Flush doors and their small paired round pulls.
  for(const a of [-3.26,-1.39,.48,2.35]) {
    f.plane(a-.004,a+.004,-.001,.016,h-.042,shade);
    for(const z of [.963,1.042]) f.tube([a+.026,0,z],[a+.026,-.012,z],.012,glint,line,7);
    f.box(a-.019,a+.015,-.019,-.002,h-.065,h-.017,gray);
  }
  readingClock(f.at(-3.036,0,1.985),clocks);
  f.box(-3.516,-3.445,-.024,0,1.399,1.522,white);
  f.plane(-3.502,-3.461,-.025,1.453,1.497,gray);
  f.box(2.181,2.826,-.02,.002,1.387,1.539,white);
  f.plane(2.214,2.701,-.022,1.435,1.454,guide);
  f.face([2.702,-.022,1.403],[2.759,-.022,1.445],[2.702,-.022,1.489],[2.715,-.022,1.445],[0,-1,0],guide);
  for(const a of [-3.648,3.41]) {
    f.box(a-.155,a+.155,-.056,0,h-.337,h-.121,cream);
    for(let j=0;j<9;j++)f.plane(a-.124,a+.124,-.057,h-.307+.019*j,h-.303+.019*j,shade);
  }
}

function sideTable(g,w,d) {
  const x=w*.5,y=d*.5;
  for(const a of [-x+.01,x-.01])for(const b of [-y+.009,y-.009])g.box(a-.011,a+.011,b-.011,b+.011,0,.674,black);
  for(const z of [.391,.675])g.box(-x,x,-y,y,z-.023,z,ink);
  g.box(-.206,-.024,-.106,.055,.675,.697,cream);
  tent(g.at(.087,.043,.675),.15,.175);
}

export function mobileBoard(g,w,h,printed) {
  const x=w*.5,z=printed?.721:.495;
  for(const s of [-1,1]) {
    const a=s*(x-.022);
    g.box(a-.014,a+.014,-.011,.011,.076,h,glint);
    g.box(a-.014,a+.014,-.209,.209,.048,.074,nickel);
    for(const b of [-.183,.185])g.tube([a-.016,b,.026],[a+.018,b,.026],.026,guide,gray,7);
  }
  g.box(-x,x,-.022,.022,z,h,steel);
  g.box(-x+.013,x-.013,-.027,.026,z+.014,h-.014,clear);
  g.box(-x,x,-.088,-.02,z-.01,z+.012,nickel);
  if(printed) {
    g.plane(-x+.027,x-.027,-.028,h-.073,h-.051,ink);
    for(let j=0;j<8;j++) {
      const b=z+.049+j*.065;
      g.plane(-x+.045,x-.039,-.028,b,b+.003,grayInk);
      if(j<7)g.plane(-x+.049,-x+.142,-.029,b+.012,b+.044,j%3?navy:blue);
    }
    for(let j=0;j<6;j++) {
      const a=-x+.151+.122*j;
      g.plane(a,a+.004,-.028,z+.049,h-.149,grayInk);
    }
  } else {
    for(const [a,b,C] of [[x-.115,h-.117,red],[x-.067,h-.155,navy],[-x+.099,h-.134,ink]]) {
      g.tube([a,-.027,b],[a,-.036,b],.017,C,C,9);
    }
    g.box(.061,.203,-.075,-.04,z+.01,z+.046,ink);
    g.tube([-.257,-.059,z+.021],[-.086,-.059,z+.021],.011,navy,black);
  }
}

export function studyFitting(it,g,w,d,h,clocks) {
  switch(it.style) {
    case "studyFan":circulator(g);break;
    case "studyInfo":tent(g);break;
    case "studyBox":serviceBox(g,w,d,h);break;
    case "studyPartition":partition(g,w,d,h,clocks);break;
    case "studyStand":sideTable(g,w,d);break;
    case "studyBoard":mobileBoard(g,w,h,false);break;
    case "studySchedule":mobileBoard(g,w,h,true);break;
    default:return false;
  }
  return true;
}
