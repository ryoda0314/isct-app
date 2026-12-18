// Recessed spotlights, a continuous slot and the equipment over the
// upper two floors. Local Z starts at the bottom of the luminaire.
import { paint, LENS, LINEAR, PAPER } from "./campus3dLibraryFinish.js";
import { shell, nickel, dark, white, shade, glint } from "./campus3dLibraryDesks.js";
import { fixtureAxes } from "./campus3dLibraryDesks.js";

const porcelain=paint(0xebeae4), fin=paint(0xdbdcd5);
const recess=paint(0x77766e), graphite=paint(0x585857);
const diode=paint(0xfffef2,LENS),slot=paint(0xfffcf4,LINEAR);
const guide=paint(0x309478,PAPER), legend=paint(0xfffef6,LENS);
const pi=Math.PI;

function spot(g,w) {
  const r=w*.5;
  g.turn(0,0,[[.016,r],[.006,r,porcelain],[.005,r-.004,white],[.005,r-.013,glint],
    [.008,r-.015,shade],[.009,r-.019,white]],12);
  g.tube([0,0,.0098],[0,0,.0082],r-.018,diode,diode,14);
}

function linear(g,w,d,breakInRun) {
  const x=w*.5,y=d*.5;
  for(const a of [-1,1]) {
    const p=a*(y-.004);
    g.box(-x,x,p-.004,p+.004,.002,.019,shade);
  }
  g.face([-x,y-.007,.012],[x,y-.007,.012],[x,-y+.007,.012],[-x,-y+.007,.012],
    g.down,breakInRun?recess:slot);
}

function vent(g,w,d,h) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,.014,h+.001,shell);
  g.box(-x+.036,x-.036,-y+.036,y-.036,.009,.014,recess);
  g.box(-x+.105,x-.105,-y+.105,y-.105,.006,.014,white);
  for(let k=0;k<4;k++) {
    const f=g.at(0,0,0,k*pi/2),v=k%2?x:y;
    for(let j=0;j<3;j++) {
      const b=v-.05-j*.021;
      f.face([-b,-b,.009],[b,-b,.009],[b-.011,-b+.013,.002],
        [-b+.011,-b+.013,.002],[0,-.475,-.88],fin);
    }
  }
  for(let i=0;i<31;i++) {
    const b=-.273+.0182*i;
    g.face([-.277,b,.005],[-.277,b+.005,.005],[.277,b+.005,.005],[.277,b,.005],g.down,fin);
  }
  g.face([x-.128,-y+.088,.001],[x-.128,-y+.117,.001],[x-.061,-y+.117,.001],
    [x-.061,-y+.088,.001],g.down,graphite);
}

function blade(g) {
  g.box(-.131,.131,-.012,.012,.001,.169,porcelain);
  g.box(-.094,.094,-.011,.011,.168,.19,glint);
  for(let k=0;k<=1;k++) {
    const f=g.at(0,0,0,k*pi);
    f.plane(-.124,.124,-.0123,.009,.159,legend);
    f.plane(-.113,-.008,-.0127,.02,.149,guide);
    f.tube([-.072,-.014,.119],[-.072,-.015,.119],.013,legend,legend,10);
    for(const p of [
      [[-.094,.052],[-.056,.067],[-.049,.102],[-.078,.097],[-.1,.085]],
      [[-.07,.085],[-.052,.067],[-.04,.041],[-.028,.041]],
      [[-.067,.099],[-.035,.085],[-.031,.071]],
      [[.005,.081],[.096,.081]],[[.069,.106],[.098,.081],[.069,.056]],
    ])for(let j=1;j<p.length;j++) {
      const [a,b]=p[j-1],[x,y]=p[j];
      const n=.006/Math.hypot(x-a,y-b),u=(y-b)*n,v=(a-x)*n;
      f.face([a-u,-.013,b-v],[a+u,-.013,b+v],[x+u,-.013,y+v],[x-u,-.013,y-v],
        [0,-1,0],a<0?legend:guide);
    }
  }
}

export function libraryFixture(m,it,r,z0,z1) {
  if(!it.style)return false;
  const style=it.style;
  if(!["readingSpot","readingSlot","readingReveal","studioVent","ceilingDisc","studyExit"].includes(style))return false;
  const {g,w,d}=fixtureAxes(m,r,z0);
  if(style==="readingSpot")spot(g,w);
  else if(style==="readingSlot"||style==="readingReveal")linear(g,w,d,style==="readingReveal");
  else if(style==="studioVent")vent(g,w,d,z1-z0);
  else if(style==="studyExit")blade(g);
  else {
    g.tube([0,0,.026],[0,0,.018],w*.5,shade,porcelain,10);
    g.tube([0,0,.018],[0,0,.004],w*.36,nickel,white,10);
    g.tube([0,0,.004],[0,0,0],w*.328,dark,shade,10);
  }
  return true;
}
