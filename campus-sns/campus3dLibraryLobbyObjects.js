// Freestanding signs and return cabinet. The low disc at the door
// shows its back to someone leaving. The taller schedule has two
// square-section uprights and a hollow rectangular base.
import { fixtureAxes, glint, nickel, shade, dark } from "./campus3dLibraryDesks.js";
import { paint, SATIN, LINO, PAPER, LENS } from "./campus3dLibraryFinish.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";

const milk=paint(0xf5f5ef),side=paint(0xe3e1da),rim=paint(0x616061,SATIN);
const paper=paint(0xf8f7ef,PAPER),black=paint(0x343338),slot=paint(0x27262a);
const ink=paint(0x585956),lines=paint(0x858987),ochre=paint(0xc48d3f);
const housing=paint(0x858582,LINO),brushed=paint(0xa4a298,SATIN),fold=paint(0x898679,SATIN);
const screen=paint(0xf7f6ed,LENS),ruby=paint(0xa32e29);

function timetable(g,x,y,h){
  for(const s of [-1,1]){
    const u=(x-.012)*s,t=(y-.012)*s;
    g.box(u-.011,u+.011,-y,y,.012,.031,rim);
    g.box(-x+.024,x-.024,t-.012,t+.012,.012,.031,rim);
    g.box(u-.012,u+.012,-.012,.012,.024,h,rim);
    g.box(u-.008,u-.005,-.013,.013,.023,h,glint);
    for(const v of [y-.015,-y+.015])g.box(u-.01,u+.01,v-.01,v+.01,0,.013,black);
  }
  g.box(-x,x,-.013,.013,h-.565,h,rim);
  for(const angle of [0,Math.PI]){
    const p=g.at(0,0,0,angle);
    p.plane(-x+.017,x-.017,-.014,h-.548,h-.017,paper);
    p.plane(-x+.066,x-.066,-.015,h-.065,h-.05,ink);
    p.plane(-x+.037,x-.037,-.015,h-.086,h-.08,lines);
    for(let i=0;i<5;i++){
      const z=h-.17-.071*i;
      p.plane(-x+.031,x-.032,-.015,z,z+.0028,lines);
      p.plane(-x+.034,-x+.123,-.015,z+.013,z+.06,i%3?ochre:lines);
      for(let j=0;j<3;j++){
        const a=z+.042-j*.013;
        p.plane(-x+.144,x-.047-.024*((i+j)%4),-.015,a,a+.0041,lines);
      }
    }
    for(let i=0;i<3;i++)p.plane(-x+.037,x-.046-i*.027,-.015,h-.506+i*.013,h-.503+i*.013,lines);
  }
}

function disc(g,x,h,atGate){
  const base=atGate?nickel:milk;
  g.turn(0,0,[[.002,x-.009],[.005,x,shade],[.01,x,base],[.022,x-.041,base],
    [.026,.049,base],[.035,.037,base],[.042,.013,glint]],22,glint);
  g.tube([0,0,.032],[0,0,h-.129],.009,nickel,glint,9);
  g.tube([0,0,.358],[0,0,h-.137],.0065,glint,glint,8);
  const w=atGate?.194:.207,k=h-.147,y=-.034;
  const p=(l,t,d)=>[l,y+.294*t+d,k+t*.95];
  function plane(a,b,lo,hi,d,c){
    g.face(p(a,lo,d),p(b,lo,d),p(b,hi,d),p(a,hi,d),[0,-.954,.294],c);
  }
  plane(-w,w,-.147,.147,0,milk);
  plane(-w+.009,w-.009,-.139,.139,-.001,paper);
  plane(-w+.04,w-.055,.081,.092,-.002,ink);
  for(let i=0;i<7;i++){
    const z=.048-i*.022;
    plane(-w+.034,w-.03-.026*(i%4),z,z+.004,-.002,ink);
  }
  for(const t of [-.147,.147])g.tube(p(-w,t,0),p(w,t,0),.006,nickel,glint,5);
  for(const a of [-w,w])g.tube(p(a,-.147,0),p(a,.147,0),.006,nickel,glint,5);
  g.box(-.038,.038,-.046,.013,k-.044,k+.027,brushed);
  g.tube([0,.009,k-.012],[0,.036,k-.012],.019,glint,nickel,10);
  g.tube([0,.035,k-.012],[0,.044,k-.012],.009,dark,dark,6);
}

function returnBox(M,g,x,y,h){
  const z=h-.246;
  g.box(-x+.023,x-.023,-y+.036,y-.027,.005,.038,slot);
  g.box(-x,x,-y+.019,y,.036,z,milk);
  g.box(-x+.008,x-.008,-y+.013,-y+.019,.052,z-.04,rim);
  g.box(-x+.012,x-.012,-y+.004,-y+.014,.054,z-.047,milk);
  g.box(-x+.026,-x+.042,-y-.018,-y+.004,.375,.501,brushed);
  for(const height of [.142,.756])g.box(x-.017,x+.002,-y-.005,-y+.028,height,height+.046,nickel);
  g.plane(-.172,.174,-y+.002,z-.357,z-.103,paper);
  if(M.finishes)cardFace(M,g,"notice",-.153,.157,-y,z-.337,z-.116);
  g.box(-x-.001,x+.001,-y+.008,y+.002,z-.038,z-.009,slot);
  g.box(-x-.009,x+.009,-y-.008,y+.007,z-.008,z+.067,side);
  g.box(-x-.009,x+.009,-y-.008,y+.007,h-.063,h,milk);
  g.box(-x-.009,x+.009,-y+.152,y+.006,z+.067,h-.063,milk);
  // The slot has a recessed back, a shadow at the top and a return lip.
  for(const k of [-1,1]){
    const f=g.at(0,0,0,k===1?0:Math.PI);
    f.box(.206,x+.009,-y-.008,y+.007,z+.067,h-.063,milk);
  }
  g.box(-.206,.206,-y+.039,-y+.154,z+.067,h-.063,shade);
  g.plane(-.206,.206,-y+.036,h-.155,h-.065,rim);
  g.plane(-.196,.196,-y+.034,h-.154,h-.078,side);
  g.box(-.21,.21,-y-.012,-y+.062,z+.065,z+.072,milk);
  g.plane(-.055,.055,-y+.033,h-.128,h-.121,lines);
  g.box(-x-.011,x+.011,-y-.013,y+.012,h-.021,h,milk);
}

function outsideDisplay(g,x,y,h){
  g.box(-x,x,-y,y,0,h,housing);
  g.box(-x,x,-y-.002,y+.002,.917,1.277,brushed);
  g.plane(-x+.012,x-.012,-y-.003,1.341,1.813,screen);
  g.plane(-.11,.111,-y-.004,1.619,1.73,paper);
  g.plane(-.09,.09,-y-.005,1.672,1.701,ink);
  g.plane(-.068,.077,-y-.004,.41,.438,side);
  g.plane(-.081,.081,-y-.004,.372,.381,side);
  for(const t of [-1,1])g.box(x*t-.003,x*t+.003,-y-.002,y+.004,.006,h,brushed);
}

function metalBin(g,x,y,h){
  const z=h-.114;
  for(const a of [-x+.043,x-.043])for(const b of [-y+.038,y-.038])
    g.box(a-.014,a+.014,b-.016,b+.016,.003,.059,rim);
  g.box(-x+.017,x-.017,-y+.017,y-.012,.058,.087,black);
  g.box(-x,x,-y+.006,y,.086,z,brushed);
  for(const a of [-1,1]){
    const u=x*.5*a;
    g.box(u-.5*x+.002,u+.5*x-.002,-y,-y+.008,.096,z-.015,nickel);
    g.plane(u-.5*x+.008,u-.5*x+.011,-y-.002,.107,z-.016,fold);
    g.plane(u-.057,u+.057,-y-.004,z-.109,z-.038,milk);
    g.plane(u-.035,u+.035,-y-.006,z-.081,z-.068,rim);
    g.box(u-.5*x,u+.5*x,-y,y,z-.009,h,brushed);
    g.plane(u-.112,u+.112,-y-.002,h-.089,h-.016,slot);
    g.plane(u-.102,u+.102,-y-.003,h-.084,h-.051,black);
    g.plane(u-.101,u+.101,-y-.004,h-.078,h-.072,fold);
  }
}

function rack(g,x,y,h){
  for(const u of [-x+.01,x-.01])for(const t of [-y+.01,y-.01]){
    g.box(u-.008,u+.008,t-.008,t+.008,.016,h,glint);
    g.tube([u,t,.004],[u,t,.028],.012,slot,slot,7);
  }
  g.box(-x,x,-y,y,.034,.074,side);
  g.box(-x+.011,x-.011,-y+.011,y-.011,.074,.08,shade);
  for(const z of [.263,h-.019]){
    for(const k of [-1,0,1]){
      const v=k*(y-.009);
      g.box(-x,x,v-.007,v+.007,z,z+.016,milk);
    }
    for(let i=0;i<8;i++){
      const u=-x+.01+(2*x-.02)*i/7;
      g.box(u-.006,u+.006,-y,y,z+.001,z+.016,glint);
    }
  }
  // A small red cylinder just visible beyond the rack at 867.62 s.
  g.turn(-.235,.016,[[.081,.047],[.311,.047,ruby],[.331,.035,ruby],[.343,.018,nickel]],9,ruby);
}

export function lobbyObject(M,it,r,z0,z1){
  const {g,w,d}=fixtureAxes(M.m,r,z0);
  const h=z1-z0,x=w/2,y=d/2;
  switch(it.style){
    case "foyerTime":timetable(g,x,y,h);break;
    case "foyerKiosk":outsideDisplay(g,x,y,h);break;
    case "foyerReturn":returnBox(M,g,x,y,h);break;
    case "foyerDisc":disc(g,x,h,h<1.18);break;
    case "foyerRack":rack(g,x,y,h);break;
    case "foyerBin":metalBin(g,x,y,h);break;
    case "foyerStand":
      g.turn(0,0,[[.005,x-.012],[h-.03,x,black],[h,x+.003,rim],[h-.016,x-.009,dark]],12,slot);
      break;
    default:return false;
  }
  return true;
}
