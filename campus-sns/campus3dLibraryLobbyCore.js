// Corridor of the entrance lift. The cabinet, directory and right-hand
// call panel are flush with the same return. The buttons and moving
// doors are still drawn by the lift pass, including in a cutaway.
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { objectFrame } from "./campus3dJoinery.js";
import { castWall, paint, SATIN, LINO, LENS } from "./campus3dLibraryFinish.js";
import { liftDirectory } from "./campus3dLibraryDirectory.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
import { nickel, glint, dark, shade, shell } from "./campus3dLibraryDesks.js";

const side=paint(0xdeddd8),ash=paint(0xabaea9),steel=paint(0x929392,SATIN);
const satin=paint(0xc7c9c3,SATIN),pale=paint(0xf6f5ee);
const ink=paint(0x565757),joint=paint(0x888989);
const button=paint(0xdc3931,LENS),red=paint(0x9f3030),brass=paint(0x9b8962,SATIN);
const mat=paint(0x373635,LINO),nap=paint(0x41403e,LINO);

function firePanel(M,g){
  g.box(-.364,.364,-.014,-.002,.04,1.471,joint);
  g.box(-.359,.359,-.019,-.012,.049,1.465,side);
  g.plane(-.343,.343,-.02,1.177,1.181,joint);
  for(const x of [.059,.208]){
    g.tube([x,-.018,1.316],[x,-.036,1.316],.049,steel,dark,10);
    g.tube([x,-.034,1.316],[x,-.047,1.316],.041,red,button,13);
  }
  for(let i=0;i<6;i++)g.plane(-.299,-.127,-.021,1.27+i*.019,1.275+i*.019,joint);
  g.box(.276,.302,-.033,-.02,.9,1.031,steel);
  if(M.finishes)cardFace(M,g,"hydrant",-.096,.096,-.022,1.052,1.135);
}

// +Y faces the landing, +X leads to the card gates.
function liftFront(M,g,H){
  const y=19.887;
  for(const [a,b] of [[-9.57,-7.734],[-6.833,-4.134]])
    g.box(a,b,19.744,y,0,H,castWall);
  if(H>2.098)g.box(-7.736,-6.832,19.732,y,2.098,H,castWall);
  if(H<2.05)return;
  const face=x=>g.at(x,y,0,Math.PI);
  liftDirectory(M,face(-6.33),1);
  firePanel(M,face(-5.075));
  const card=face(-8.206);
  card.box(-.136,.136,-.018,0,1.288,1.462,pale);
  cardFace(M,card,"liftAccess",-.133,.133,-.019,1.292,1.459);
}

// At 849.57 / 850.23 the narrow lift return is visible through the
// terrace slider. The directory is on the left when facing the car.
export function terraceLift(M,zf,cutTop,third=false) {
  const H=Math.min(third?2.5:2.55,cutTop-zf);
  if(H<=0)return;
  const g=objectFrame(M.m,zf,A.origin,A.angle);
  // The shaft's front edge is slightly oblique. Leave room for the
  // entire dark strip (including the display) at x=-7.937, b=19.874.
  const y=third?19.857:19.866;
  for(const [l,r] of [[-9.71,-7.77],[-6.797,third?-5.77:-4.82]]){
    g.box(l,r,19.812,y,0,H,castWall);
    g.box(l,r,y,y+.007,0,.047,ash);
    if(H>2.103)g.box(l,r,y,y+.006,2.098,2.101,joint);
  }
  if(H>2.095)g.box(-7.77,-6.797,19.802,y,2.094,H,castWall);
  if(H>1.98)liftDirectory(M,g.at(-6.364,y,0,Math.PI),third?3:2);
  for(const x of [-9.48,-7.932,third?-5.849:-5.404])if(H>1.083){
    g.tube([x,y,1.073],[x,y+.001,1.073],.012,ash,joint,8);
  }
}

function closet(g,w,bottom,H,handles){
  const r=w/2;
  const top=Math.min(2.144,H),a=bottom+.032,b=top-.009;
  if(top-a<.13)return;
  g.box(-r,r,-.022,.006,bottom+.003,H,joint);
  g.box(-r+.003,r-.003,-.026,-.021,bottom,bottom+.029,steel);
  for(const s of [-1,1]){
    const x=s*r;
    const l=s>0?.002:-r+.005,u=s>0?r-.005:-.002;
    g.box(l,u,-.029,-.022,a,b,side);
    if(H>2.18)g.box(l,u,-.029,-.022,top-.005,H,side);
    g.plane(l,l+.001,-.030,a,b,pale);
    if(handles && H>1.18){
      const p=x*.096;
      g.box(p-.021,p+.021,-.046,-.029,1.027,1.084,nickel);
      g.tube([p,-.041,1.054],[p,-.071,1.054],.015,dark,glint,9);
      g.tube([p-.021,-.078,1.068],[p+.021,-.074,1.046],.005,glint,glint,6);
    }
  }
}

function door(g,w,H,small=false){
  const x=w*.5;
  g.box(-x,x,-.02,.004,0,H,shell);
  for(const s of [-1,1])g.box(s*x-.018,s*x+.018,-.092,-.02,.001,H,pale);
  g.box(-x,x,-.092,-.019,H-.035,H,side);
  g.box(-x+.016,x-.016,-.032,-.018,.013,H-.036,shade);
  g.box(-x+.021,x-.021,-.037,-.029,.019,H-.042,pale);
  const t=x-.104;
  if(H>1.067){
    g.box(t-.014,t+.015,-.042,-.036,.88,1.013,satin);
    g.tube([t,-.042,.994],[t,-.101,.994],.016,nickel,glint,9);
    g.tube([t,-.101,.994],[t-.108,-.101,.994],.009,glint,glint,9);
    g.tube([t,-.041,.911],[t,-.047,.911],.012,brass,brass,7);
    if(small){
      g.box(t-.038,t-.017,-.045,-.036,.17,.239,dark);
      g.box(t-.035,t-.015,-.047,-.037,.204,.235,steel);
    }
  }
  if(H>1.94 && small) {
    g.plane(.158,.241,-.039,1.567,1.907,side);
    for(let j=0;j<6;j++)g.plane(.193,.207,-.041,1.61+j*.046,1.64+j*.046,ink);
  }
}

// Black mat sighted at the end of the upper stair. The long edges
// follow the oblique concrete wall instead of the reader cabinets.
function floorMat(g){
  const p=g.at(2.639,23.17,0,-Math.atan(.507));
  p.box(0,.852,0,1.367,.001,.009,mat);
  for(let i=0;i<69;i++){
    const y=.011+i*.0195;
    p.face([.009,y,.011],[.843,y,.011],[.843,y+.008,.011],[.009,y+.008,.011],p.up,nap);
  }
}

function window(g) {
  g.box(-.639,.639,-.054,.002,1.039,2.204,nickel);
  g.plane(-.618,.618,-.055,1.061,2.187,dark);
  g.plane(-.612,.612,-.056,1.072,2.181,ink);
  for(const t of [-.609,0,.609])g.box(t-.008,t+.008,-.066,-.057,1.07,2.184,satin);
  g.box(-.671,.671,-.149,-.004,1.004,1.042,pale);
  g.box(-.611,.611,-.045,-.001,.974,1.004,joint);
}

function vent(g) {
  const x=.267,y=.131;
  g.box(-x,x,-y,y,-.006,0,side);
  g.box(-x+.011,x-.011,-y+.012,y-.012,-.008,-.006,dark);
  for(let i=0;i<24;i++) {
    const t=-x+.022+i*.0213;
    g.box(t,t+.009,-y+.014,y-.014,-.011,-.008,ash);
  }
}

export function lobbyCore(M,zf,cutTop){
  const g=objectFrame(M.m,zf,A.origin,A.angle);
  const H=Math.min(3.119,cutTop-zf);
  if(H<.25)return;
  liftFront(M,g,H);
  // White pair on the lower end of the ramp. The wall turns back to
  // exposed concrete near the high point of the slab.
  closet(g.at(-9.577,18.66,0,-Math.PI/2),2.24,0,H,true);
  closet(g.at(-4.131,18.266,0,Math.PI/2),2.838,0,H,false);
  door(g.at(-10.104,23.955),.927,Math.min(2.126,H));
  door(g.at(3.508,24.255),1.119,Math.min(2.176,H),true);
  floorMat(g);
  if(H>2.231)window(g.at(1.795,24.254));
  if(Number.isFinite(cutTop))return;
  for(const b of [17.261,18.32])vent(g.at(-4.528,b,H,Math.PI/2));
  for(const t of [-7.481,-6.182])vent(g.at(t,20.292,H));
  const ceiling=g.at(0,0,H);
  const seam=(x,y,a,b,w=.006,c=ash)=>{
    const r=.5*w/(Math.hypot(a-x,b-y)||1),dx=r*(y-b),dy=r*(a-x);
    ceiling.face([x+dx,y+dy,-.003],[a+dx,b+dy,-.003],[a-dx,b-dy,-.003],
      [x-dx,y-dy,-.003],ceiling.down,c);
  };
  for(const t of [-10.064,-9.142,-7.337,-5.532,-3.725,-1.912,-.1,1.72])
    seam(t,t>1?19.753:t>-.16?14.497:13.554,t,22.348,t===-3.725?.039:.0055,t===-3.725?ink:ash);
  for(const b of [15.654,17.449,19.247,21.042])
    seam(-11.343,b,-1.296+(b-12.023)*.44,b);
  seam(-11.371,22.323,.36,22.323,.019,ink);
}
