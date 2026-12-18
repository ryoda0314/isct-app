// The shutter and inactive storage opening between the 2nd and 3rd
// counter bays, IMG_1077 427.19–429.80. The hall-side slab, cabinet
// front and the "no entry" strip occupy three different depths.
import { cardFace } from "./campus3dLibraryCatalogue.js";
import { castWall, readingGlass, paint, LINO } from "./campus3dLibraryFinish.js";
import { white, nickel, glint, dark, shade, plyChair } from "./campus3dLibraryDesks.js";

const shutter=paint(0x98999f),hinge=paint(0x777777),socket=paint(0xe1d6b5);
const lining=paint(0x61728e),tile=paint(0xb8b9bb,LINO);
const warning=paint(0xefc32b),mark=paint(0xab2136),seal=paint(0x494847);
const pi=Math.PI;

function equipment(g,end) {
  // Grey door set back from the face of the concrete pier. There is
  // a small red arrow on the seam between the unequal panels.
  const y=-.153,edge=-.024;
  g.box(edge,end,y+.02,.078,.003,1.387,dark);
  g.box(edge,edge+.013,y+.004,.267,.017,1.395,shutter);
  for(const [l,r] of [[edge,.217],[.226,end]]) {
    g.box(l,r,y,y+.026,.021,1.385,shutter);
    g.box(l,r,y+.012,y+.02,.002,.021,seal);
    g.box(l,r,y,y+.018,1.385,1.388,glint);
  }
  const m=g.at(.244,y-.001,.72);
  m.face([.008,0,-.012],[.008,0,.012],[-.012,0,0],[-.012,0,0],[0,-1,0],mark);
  g.box(edge,end,.042,.301,1.387,2.166,castWall);
  for(const z of [1.503,2.062])for(const x of [.219,.704,1.209])
    g.tube([x,.043,z],[x,.041,z],.011,hinge,shade,8);
}

function staff(M,g,start) {
  const l=start+.005,r=-.024;
  // Only the strip and the stack behind it are visible through the
  // narrow angle. Model the visible return without extending the route.
  g.box(l,r,.297,1.471,-.01,.004,tile);
  g.box(l,r,.26,1.471,2.083,2.171,white);
  g.box(l,r,1.391,1.474,0,2.172,white);
  g.box(l-.041,l,-.382,1.397,.001,2.169,castWall);
  g.box(r,r+.047,.081,1.419,.001,2.169,castWall);
  g.box(l+.076,l+.751,1.105,1.357,.146,.456,lining);
  g.box(l+.109,l+.793,1.345,1.39,.429,.744,lining);
  // Three distinct plywood lips can be separated at 428.13 s. These
  // are stored, so the chairs do not participate in picking or seating.
  const a=g.at(-.513,.832,0,1.31);
  for(let j=0;j<3;j++)
    plyChair(a.at(0,.031*j,.048*j),.422,.454,.814,false,"amber");
  const y=.28;
  g.box(l,r,y-.02,y+.024,.006,.022,nickel);
  g.box(l,r,y-.014,y+.014,2.049,2.093,nickel);
  for(const x of [l+.006,r-.006])g.box(x-.008,x+.008,y-.012,y+.013,.018,2.061,hinge);
  if(M.glassy)M.glassy.quad([[l,y,.014],[r,y,.014],[r,y,2.052],[l,y,2.052]].map(g.pt),
    g.world([0,-1,0]),readingGlass.plain);
  const z=1.254;
  g.box(l,r,y-.001,y+.001,z,z+.063,warning);
  for(let j=0;j<5;j++){
    const x=l+(r-l)*j/5;
    cardFace(M,g,"staffStrip",x+.002,x+(r-l)/5-.002,y-.002,z,z+.063);
  }
}

function controls(M,g,start,y) {
  // The sign faces the cross aisle. The switch and conduit on the
  // adjacent pier face the journal runs.
  const p=g.at(start+.009,y+.158,1.75,pi/2);
  p.box(-.102,.102,0,.002,-.078,.078,warning);
  cardFace(M,p,"cameraSign",-.102,.102,-.001,-.078,.078);
  const a=g.at(start-.349,y-.012,0);
  a.box(-.052,.053,-.039,0,1.074,1.199,hinge);
  a.box(-.04,.041,-.048,-.036,1.085,1.187,warning);
  a.box(-.036,.035,-.051,-.048,1.094,1.176,socket);
  a.box(-.027,.027,-.058,-.05,1.105,1.162,white);
  a.tube([0,-.014,.009],[0,-.014,1.086],.01,hinge,dark,9);
  for(const z of [.183,.653,1.053]){
    a.box(-.019,.018,-.011,-.002,z-.012,z+.012,nickel);
    a.tube([0,-.014,z-.007],[0,-.014,z+.007],.013,glint,nickel,9);
  }
}

export function westService(M,g,w,d,h) {
  const x=w*.5,y=-d*.5;
  g.box(-x,x,y,-y,2.096,h,castWall);
  equipment(g,x);
  staff(M,g,-x);
  controls(M,g,-x,y);
}
