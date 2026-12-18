// The right-angled white counter at B1. The return beside the entrance
// is higher than the run with the pair of chairs (184 and 598 seconds).
import { paint, SATIN, PAPER, SCREEN } from "./campus3dLibraryFinish.js";
import { fixtureAxes, dark, glint, nickel, shade, white } from "./campus3dLibraryDesks.js";
import { monitor, keyboard } from "./campus3dLibraryStudios.js";
import { tent } from "./campus3dLibraryFittings.js";

const pi=Math.PI;
const porcelain=paint(0xf5f4ef), trim=paint(0xf1f1ea,SATIN),ply=paint(0xe0dfd8);
const aqua=paint(0x488289,PAPER),blue=paint(0x535d74,PAPER),paper=paint(0xefece1,PAPER);
const frame=paint(0xbdbbb5),ice=paint(0xc2c8d4,SCREEN),teal=paint(0x539893);

function high(g,w,d,h){
  // Two flared frames and a low rectangle to rest one's feet on.
  const x=w*.482,back=-d*.39;
  for(const u of [-x,x]) {
    const a=[u,-d*.50,.009],b=[u,back+.068,.601];
    const c=[u,d*.39,.601],e=[u,d*.45,.009];
    g.tube(a,b,.013,trim);
    g.tube(b,c,.013,trim);
    g.tube(c,e,.013,trim);
    g.tube([u,-d*.461,.146],[u,d*.436,.146],.0098,trim);
    for(const p of [a,e])g.tube(p,[u,p[1],0],.0135,shade,shade);
  }
  for(const y of [-d*.461,d*.436])g.tube([-x,y,.146],[x,y,.146],.01,trim);
  g.box(-x,x,back+.012,d*.418,.601,.614,porcelain);
  for(let i=0;i<8;i++){
    const y=t=>back-.021+.029*t*t;
    const a=(u,s=0)=>[x*u,y(u)+s,.61],b=(u,s=0)=>[x*u,y(u)+s-.034,h-.007*u*u];
    const u=(i-4)/4,v=u+.25;
    g.face(a(u),a(v),b(v),b(u),[.134*(u+.125),-1,-.083],ply);
    g.face(a(v,.014),a(u,.014),b(u,.014),b(v,.014),[-.134*(u+.125),1,.083],porcelain);
    g.face(b(u),b(v),b(v,.014),b(u,.014),g.up,white);
  }
  for(const s of [-1,1]) {
    const u=x*s;
    g.face([u,back+.008,.602],[u,back+.023,.602],[u,back-.012,h-.007],
      [u,back-.026,h-.007],[s,0,0],white);
  }
}

export function uprightDisplay(g,lit=true){
  g.tube([0,.068,0],[0,.068,.013],.112,dark,dark,24);
  g.tube([0,.068,.013],[0,.068,.245],.017,dark,null,10);
  monitor(g.at(0,0,.095),.458,.286,.064);
  if(lit){
    g.face([-.219,-.002,.114],[.219,-.002,.114],[.219,.014,.366],[-.219,.014,.366],[0,-1,.064],ice);
    g.plane(-.204,.202,-.003,.126,.134,frame);
  }
}
function slip(g,color=aqua) {
  g.box(-.086,.086,-.031,.028,0,.004,glint);
  const face=(l,r,b,t,c,y=0)=>{
    const p=(u,z)=>[u,.14*z-.019+y,z];
    g.face(p(l,b),p(r,b),p(r,t),p(l,t),[0,-1,.14],c);
  };
  face(-.083,.083,.004,.122,porcelain);
  face(-.08,.08,.013,.119,color,-.0008);
  for(let j=0;j<4;j++){
    const z=.031+j*.021;
    face(-.068,.061-.024*(j%2),z,z+(j===3?.009:.003),paper,-.0015);
  }
}
function envelopes(g) {
  for(let i=0;i<5;i++) {
    const t=g.at(.003*i,0,.004*i,.11*Math.sin(i*147));
    t.box(-.091,.091,-.063,.063,0,.004,i%2?white:paper);
    if(i===4) {
      t.box(-.091,.091,.039,.063,.004,.005,teal);
      t.box(-.059,.062,-.009,-.004,.004,.005,blue);
    }
  }
}
function clearRack(g) {
  for(let j=0;j<3;j++){
    const t=g.at(0,j*.038,.093*j);
    t.box(-.115,.115,-.033,.013,0,.086,glint);
    t.box(-.108,.108,-.025,.003,.086,.176,paper);
    t.plane(-.095,.095,-.026,.143,.152,j===0?blue:teal);
    t.box(-.114,.114,.01,.016,.086,.183,glint);
  }
}
function service(g,w,d,h,gate) {
  const x=w/2,y=d/2;
  g.box(-x,x,-y+.025,y-.02,.002,.039,frame);
  g.box(-x,x,-y,y,.039,h,porcelain);
  if(gate){
    const t=g.at(0,-.152,h);
    const p=t.at(x-.118,.024);
    // Pump dispenser at the auto-door end of the desk, 604.77 s.
    p.box(-.057,.057,-.042,.042,0,.146,white);
    p.box(-.051,.051,-.039,.039,.145,.159,porcelain);
    p.tube([0,0,.157],[0,0,.183],.019,white,shade,10);
    p.tube([0,0,.182],[0,0,.212],.008,white,white,8);
    p.box(-.012,.056,-.008,.008,.207,.217,white);
    p.plane(-.048,.048,-.043,.02,.122,paint(0x93bd96));
    p.plane(-.035,.035,-.044,.057,.094,paper);
    p.plane(-.05,-.022,-.045,.091,.119,teal);
    slip(t.at(x-.397,.014,0,-.026),blue);
    tent(t.at(x-.642,.048),.238,.26);
    slip(t.at(.21,0,0,.014),blue);
    tent(t.at(-.143,.027,0,-.084),.213,.206);
    envelopes(t.at(-.527,.024,0,.09));
    clearRack(t.at(.611,.042));
    uprightDisplay(t.at(-1.024,.15,0,-.29),false);
    return;
  }
  const lo=-x+.781,hi=x-.667,z=.745;
  g.box(lo,hi,-y-.163,-y,z-.07,z,white);
  g.box(lo,hi,-y-.165,-y-.159,z-.07,z,ply);
  const t=g.at(-x,-y,h);
  slip(t.at(.201,.17,0,-.724),blue);
  slip(t.at(.458,.12,0,-.151));
  envelopes(t.at(.171,.392,0,-.058));
  uprightDisplay(t.at(1.346,.269,0,pi-.21),false);
  uprightDisplay(t.at(3.427,.278,0,.353));
  keyboard(t.at(1.325,.569,0,pi));
  slip(t.at(2.508,.069,0,-.322));
  tent(t.at(2.923,.112,0,.073),.156,.217);
  envelopes(t.at(3.681,.112,0,.044));
  clearRack(t.at(4.606,.132,0,.31));
  slip(t.at(5.358,.115,0,.147),blue);
  clearRack(t.at(5.82,.213,0,-.124));
  // Receiver tray and cord at the concrete return.
  t.box(2.246,2.396,.047,.216,0,.016,glint);
  t.box(2.246,2.396,.047,.052,.016,.046,ply);
  t.tube([2.347,.182,.016],[2.184,.245,.026],.004,nickel);
}
export function welcomeDesk(m,it,r,z0,z1) {
  if(!["whiteService","gateDesk","counterHigh"].includes(it.style))return false;
  const {g,w,d}=fixtureAxes(m,r,z0);
  if(it.style==="counterHigh")high(g,w,d,z1-z0);
  else service(g,w,d,z1-z0,it.style==="gateDesk");
  return true;
}
