// Small fittings at the ends of the stack stair. Both directions of
// the ground-floor gate are usable with the existing student card.
import { fixtureAxes, glint, nickel, dark, shade, white } from "./campus3dLibraryDesks.js";
import { paint, SATIN, LENS, PAPER, readingGlass, castWall } from "./campus3dLibraryFinish.js";

const black=paint(0x18191e),bead=paint(0x525756,SATIN),casing=paint(0xb5b5b1,SATIN);
const cool=paint(0xb5d5f8,SATIN),blue=paint(0x4284ed,LENS),cyan=paint(0x75daff,LENS);
const indigo=paint(0x143178),ink=paint(0x6b7279),paper=paint(0xf5f3ee,PAPER);

function lamp(g,h){
  // Shallow plate, adjustable elbow and black cylindrical spot can.
  const a=[0,-.062,h-.096],b=[0,-.132,h-.187];
  g.tube([0,.116,h-.112],[0,.089,h-.112],.056,black,dark,12);
  g.tube([0,.089,h-.112],[0,-.041,h-.112],.016,black,dark,8);
  g.tube([-.048,-.027,h-.087],[.048,-.027,h-.087],.014,bead,black,8);
  g.tube(a,[0,-.038,h-.065],.064,black,black,12);
  g.tube(a,b,.065,black,bead,14);
  g.tube(b,[0,-.134,h-.189],.053,dark,paint(0xffc979,LENS),14);
}

function lowerDoor(g,w,h){
  // A small chrome knob on the left and a dark gap round the steel leaf.
  g.plane(-w/2,w/2,.001,0,h,black);
  g.box(-w/2+.009,w/2-.006,-.012,.003,.01,h-.008,paint(0xcac8c3));
  const x=-w/2+.063,z=.507;
  g.tube([x,-.013,z],[x,-.027,z],.019,shade,bead,12);
  g.tube([x,-.027,z],[x,-.043,z],.011,bead,glint,9);
  g.tube([x,-.043,z],[x,-.072,z],.021,nickel,glint,12);
}

function wallSwitch(g,w,d,h) {
  g.box(-w/2,w/2,-d/2,d/2,0,h,white);
  const a=-d/2;
  g.box(-.058,.058,a-.003,a,.017,h-.017,shade);
  g.tube([0,a-.004,h/2],[0,a-.025,h/2],.041,nickel,white,15);
  g.tube([0,a-.026,h/2],[0,a-.029,h/2],.033,dark,paint(0x51e979,LENS),15);
  g.plane(-.012,.012,a-.03,h/2-.009,h/2+.009,white);
}

// The slim rectangular frames have a very large aperture through
// their sides, visible over the two edges of the blue acrylic leaves.
function cabinet(M,g,w,d,h,bay) {
  const x=w/2,y=d/2,s=bay?-1:1;
  const u=.418;
  g.box(-x+.014,x-.014,-y+.014,y-.014,0,.033,black);
  g.box(-x,x,-y,y,.032,.134,casing);
  g.box(-x,x,-y,y,.784,h-.022,casing);
  g.box(-x+.002,x-.002,-y+.001,y-.001,h-.022,h-.012,black);
  const top=bay?paint(0x66676a,SATIN):paint(0x959495,SATIN);
  g.box(-x-.001,x+.001,-y,y,h-.012,h,top);
  for(const k of [-1,1]){
    const end=k*x,p=k*u;
    g.box(Math.min(end,p),Math.max(end,p),-y,y,.134,.784,casing);
    const a=end-k*.006;
    g.box(a-.001,a+.001,-y-.001,y+.001,.049,h-.026,glint);
    // Two small presence detectors facing the lane on each side.
    const glass=k*u+k*.029;
    for(const z of [.279,.722]){
      g.tube([glass,s*y,z],[glass,s*(y+.003),z],.012,black,bead,9);
      g.tube([glass,s*(y+.003),z],[glass,s*(y+.004),z],.007,dark,indigo,7);
    }
  }
  const inside=s*(y-.009);
  for(const v of [inside,-inside]){
    const q=(x,z)=>g.pt([x,v,z]);
    M.glassy.quad([q(-u,.134),q(u,.134),q(u,.784),q(-u,.784)],g.world([0,s,0]),readingGlass.plain);
  }
  for(const z of [.134,.775]){
    g.box(-u,u,-y+.005,y-.005,z,z+.009,cool);
    const v=s*(y-.011);
    g.box(-.357,.357,v-.003,v+.003,z+.002,z+.012,blue);
  }
  const pivot=s*(y+.017);
  g.tube([0,pivot,.422],[0,pivot,.72],.018,bead,nickel,9);
  for(const z of [.439,.71]){
    g.tube([0,-s*.014,z],[0,pivot,z],.026,bead,glint,10);
    g.tube([0,pivot,z-.005],[0,pivot,z+.005],.021,blue,blue,10);
  }
  if(!bay) {
    for(const k of [-1,1]) {
      const t=g.at(k*(x+.002),0,0,k*Math.PI/2);
      t.plane(-.052,.052,-.002,.744,.832,black);
      t.plane(-.047,.047,-.003,.749,.827,indigo);
      t.plane(-.042,.042,-.004,.754,.822,blue);
      for(const a of [-.018,.001,.02])for(const e of [-1,1]){
        const p=(x,z)=>[x,-.005,z];
        t.face(p(a-.014,.788),p(a+.001,.788),p(a+.016,.788+e*.021),p(a+.001,.788+e*.021),
          [0,-1,0],cyan);
      }
    }
  } else {
    const screen=(x0,x1,a,b,z,c)=>g.face([x0,a,z],[x1,a,z],[x1,b,z],[x0,b,z],g.up,c);
    screen(.354,.488,-.056,.056,h+.001,indigo);
    screen(.368,.474,-.047,.047,h+.002,blue);
    screen(.384,.458,-.024,.025,h+.003,cyan);
    screen(.39,.452,-.019,.021,h+.004,blue);
    for(const a of [.054,.182]){
      screen(a,a+.122,-.073,.073,h+.001,paper);
      for(let j=0;j<4;j++){
        const b=a+.023+j*.018;
        screen(b,b+.002,-.048,.047,h+.002,j?shade:ink);
      }
    }
  }
}

export function coreDevice(M,it,r,z0,z1) {
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  switch(it.style){
    case "coreLight":lamp(g,h);break;
    case "coreLintel":
      g.box(-w/2,w/2,-d/2,d/2,0,h,castWall);
      g.box(-w/2-.003,-w/2,-d/2,d/2,.021,.048,shade);
      g.box(-w/2-.012,-w/2,-.046,.046,.047,.565,shade);
      break;
    case "coreHatch":lowerDoor(g,w,h);break;
    case "coreSwitch":wallSwitch(g,w,d,h);break;
    case "coreReader":cabinet(M,g,w,d,h,it.bay);break;
    default:return false;
  }
  return true;
}
