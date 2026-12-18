// Reading aisle overlooking the B2 well and the quieter return beside
// the exposed concrete wall. Dimensions in metres from the table centre.
import { stacks as S,northAisle as north } from "./campus3dLibraryGrid.js";
import { objectFrame } from "./campus3dJoinery.js";
import { paint, LINO, readingGlass } from "./campus3dLibraryFinish.js";
import { fixtureAxes, dark, nickel, glint, white, varnish, power, shade, studyLight, fireCase } from "./campus3dLibraryDesks.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
import { cardDepth } from "./campus3dLibraryRackLabels.js";
import { campusModels } from "./campus3dLibraryModels.js";
import { aisleFurniture } from "./campus3dLibraryAisle.js";
import { compactCase } from "./campus3dLibraryCompact.js";
import { journalEnds,directoryCase } from "./campus3dLibraryJournals.js";
import { loungeFitting } from "./campus3dLibraryLounge.js";
import { northFurniture } from "./campus3dLibraryNorth.js";
import { passage } from "./campus3dLibraryCastStair.js";
import { lectureFurniture } from "./campus3dLibraryLecture.js";
import { refreshFurniture } from "./campus3dLibraryRefresh.js";
import { deepFurniture } from "./campus3dLibraryDeep.js";
import { mediaFurniture } from "./campus3dLibraryMedia.js";
import { stackStructure } from "./campus3dLibraryStructure.js";
import { alcove, journalShelf, westCounter } from "./campus3dLibraryCopy.js";
import { welcomeDesk } from "./campus3dLibraryWelcome.js";
import { lanternFitting } from "./campus3dLibraryLantern.js";
import { atriumFurniture } from "./campus3dLibraryAtrium.js";
import { catalogueFurniture } from "./campus3dLibrarySearch.js";

const aluminium=paint(0xb2b1aa), plate=paint(0xc3c2be), gasket=paint(0x797873,LINO);
const lip=paint(0xc49e5f),acrylic=paint(0xd6dbd8);
const pi=Math.PI;

function glassSheet(M,g,left,right,y,z,h) {
  // A single clear pane, with a transparent foot at both ends.
  if(M.glassy)M.glassy.quad([[left,y,z],[right,y,z],[right,y,z+h],[left,y,z+h]].map(g.pt),
    g.world([0,-1,0]),readingGlass.plain);
  g.box(left,right,y-.0016,y+.0016,z+h-.002,z+h,acrylic);
  for(const x of [left+.077,right-.077]){
    g.box(x-.014,x+.014,y-.065,y+.065,z-.002,z+.003,glint);
    g.box(x-.013,x+.013,y-.006,y+.006,z,z+.039,acrylic);
  }
}

function top(g,x,y,h) {
  g.box(-x,x,-y,y,h-.036,h-.007,lip);
  g.box(-x,x,-y,y,h-.007,h,varnish);
  for(const a of [-1,1]){
    const u=a*(x-.022);
    g.box(u-.017,u+.017,-y,y,h-.058,h-.035,aluminium);
    for(const b of [-1,1]){
      const v=b*(y-.021);
      g.box(u-.016,u+.016,v-.017,v+.017,.011,h-.054,nickel);
      g.box(u-.014,u+.014,v-.014,v+.014,0,.013,dark);
    }
  }
}

function pair(M,g,w,d,h){
  const x=w*.5,y=d*.5;
  top(g,x,y,h);
  g.box(-x,x,-.0015,.0015,h,h+.0008,lip);
  studyLight(g,0,0,h,w*.835);
  g.box(-.141,.141,-.081,.081,h+.0006,h+.006,aluminium);
  power(g,-.016,.056,h+.006);
  for(const sign of [-1,1]) {
    const t=g.at(0,0,h+.001,sign<0?pi:0);
    glassSheet(M,t,.038,x-.024,-.018,.001,.351);
  }
}

function longDesk(M,g,w,d,h){
  const x=w*.5,y=d*.5;
  top(g,x,y,h);
  const n=Math.round(w/(w<2.02?.94:.79));
  for(let i=0;i<n;i++) {
    const u=-x+(i+.5)*w/n;
    studyLight(g,u,y-.077,h,.623);
    power(g,u+.157,y-.062,h,1);
    if(i>0)glassSheet(M,g.at(u-w/n*.5,0,h,pi/2),-y+.046,y-.047,0,.001,.453);
  }
}

// At 213.7, 220.4 and 239.1 s the white lead hangs from the centre
// of the desk, with one slack loop on the floor between the seats.
function flex(g,h) {
  const path=[[0,0,h-.049],[.022,.006,.42],[.099,.028,.161],[.146,.06,.061],
    [.147,.108,.026],[.115,.144,.014],[.041,.156,.012],[-.018,.129,.01],
    [-.037,.081,.01],[-.009,.027,.009],[.057,.006,.009],[.218,.018,.009]];
  for(let j=1;j<path.length;j++)g.tube(path[j-1],path[j],.009,white,null,6);
  g.box(.185,.256,-.008,.045,.001,.012,plate);
}
function lamp(g,x,y,h,length) {
  const t=g.at(x,y,h);
  t.box(-.022,.022,-.027,.027,.003,.021,glint);
  t.box(-.012,.012,-.014,.014,.018,.392,nickel);
  const a=length/2;
  t.box(-a,a,-.021,.021,.378,.402,glint);
  t.box(-a+.014,a-.014,-.019,.018,.376,.379,white);
  t.box(a-.068,a-.049,-.023,-.021,.386,.394,shade);
}

function galleryTable(M,it,g,w,d,h) {
  const x=w*.5,y=d*.5;
  if(it.readingBay==="wall"){
    alcove(g,w,d,h);
    return;
  }
  top(g,x,y,h);
  if(it.readingBay==="edge"){
    // One T at each division between two seats. The narrow end tables
    // share their middle lamp where the tops meet at the bridge.
    const end=it.places===3;
    const lights=end?(it.index===8?[-.404,x]:[.404]):[-.789,.789];
    for(const u of lights)lamp(g,u,y-.116,h,.757);
    const div=end?(it.index===8?[.401]:[-.401]):[0];
    for(const u of div)glassSheet(M,g.at(u,0,h,pi/2),-y+.02,y-.021,0,.002,.471);
    for(let j=0;j<it.places;j++){
      const u=(j+.5)*w/it.places-x;
      power(g,u-.072,y-.081,h,1);
    }
    g.box(-x,x,y-.109,y-.076,.134,.159,shade);
    return;
  }
  const b=it.single?-y+.083:0;
  // This half-width end has seats on the positive-y side only.
  if(!it.single)g.box(-x,x,-.0012,.0012,h,h+.0007,lip);
  g.box(-.132,.132,b-.044,b+.044,h+.0007,h+.005,glint);
  lamp(g,0,b,h+.003,.853);
  power(g,.102,b+.052,h+.002,1);
  if(!it.single)power(g,-.102,b-.052,h+.002,1);
  // 210.8 s, four clear feet in a straight line behind the lamp.
  if(!it.single)for(const s of [-1,1]){
    const t=g.at(0,.011,h+.001,s>0?0:pi);
    glassSheet(M,t,.106,x-.038,0,.001,.371);
    for(const u of [.183,x-.115]){
      for(const dir of [-1,1])
        t.tube([u,dir*.042,.004],[u,dir*.003,.066],.0028,acrylic,null,4);
    }
  }
  if(it.feed)flex(g,h);
}

function galleryDevice(M,it,r,z0) {
  if(it.style!=="galleryExtinguisher" && it.style!=="galleryConduit")return false;
  const {g}=fixtureAxes(M.m,r,z0);
  if(it.style==="galleryExtinguisher")fireCase(M,g);
  else{
    g.box(-.013,.013,.005,.023,.007,1.133,plate);
    g.box(-.048,.048,-.024,.025,1.112,1.252,white);
    g.box(-.032,.032,-.027,-.024,1.131,1.237,shade);
    g.box(-.03,.03,-.035,-.027,1.133,1.236,plate);
  }
  return true;
}

function access(g,w,d) {
  const x=w*.5,y=d*.5;
  const edge=w>.4?.014:.006;
  g.box(-x,x,-y,y,.005,.013,glint);
  g.box(-x+edge,x-edge,-y+edge,y-edge,.013,.0137,w>.4?gasket:plate);
  for(const v of [-1,1]){
    const t=y*.641*v;
    g.box(-.03,.03,t-.021,t+.021,.0137,.0146,white);
    g.box(-.014,.014,t-.006,t+.006,.0146,.0153,gasket);
  }
}

function indexPanel(M,g,d,h,code=false) {
  g.plane(-d/2,d/2,-.001,h*.012,h,plate);
  g.plane(-d/2,d/2,-.002,h-.013,h,gasket);
  const top=h-.017,bottom=top-.421;
  cardFace(M,g,code?"A029":"index",-d/2+.004,-.035,-.0026,bottom,top);
  cardFace(M,g,code?"A030":"single",.035,d/2-.004,-.0026,bottom,top);
}

function returnPlate(M,g,w,d,h) {
  g.box(-w/2,w/2,-d/2,d/2,0,h,plate);
  g.box(-w/2,w/2,-d/2,d/2,0,.034,gasket);
  indexPanel(M,g.at(0,-d/2),w,h);
  for(const s of [-1,1]){
    const x=s*(w/2-.012);
    for(const z of [.147,h-.127])g.box(x-.006,x+.006,.005,.295,z-.008,z+.008,nickel);
  }
}

function spineCards(M,it,z0,z1) {
  if(it.northCards){
    const pts=it.coords.map(north.plan),ys=pts.map(p=>p[1]),[x]=north.center(it);
    for(const s of [-1,1]){
      const y=s>0?Math.max(...ys):Math.min(...ys);
      const origin=north.xy(x,y+s*.002);
      const g=objectFrame(M.m,z0,origin,north.angle+(s>0?pi:0));
      g.plane(-.235,.235,0,1.043,1.368,plate);
      for(const j of [0,1]){
        // Looking back from the north, the even number is on the left.
        const name=s>0 ? it.northPair?.[j] : null;
        const depth=cardDepth(name),split=1.433-depth;
        const u=j?.021:-.233;
        cardFace(M,g,j?"single":"index",u,u+.212,-.001,1.045,split,0,0,1,depth/.388);
        if(name)cardFace(M,g,name,u,u+.212,-.001,split,1.433);
      }
    }
    return;
  }
  if(it.style!=="books"||it.z1<1.48 || it.z1>1.68)return;
  const [x,y]=S.center(it);
  if(y>13.2 || x<6. || x>12.)return;
  const xy=it.coords.map(S.plan),end=Math.max(...xy.map(p=>p[0]));
  if(end<13.96)return;
  const g=objectFrame(M.m,z0,S.xy(end,y),S.angle+pi/2);
  indexPanel(M,g,.488,z1-z0,y< -9.);
}

export function stacksFurniture(M,f,it,r,z0,z1) {
  const first=f.order===-1;
  if(first && it.style && northFurniture(M,it,r,z0,z1))return true;
  if(first && f.readingHall && it.style && lanternFitting(M.m,it,r,z0,z1))return true;
  if(first && it.style && atriumFurniture(M,it,r,z0,z1))return true;
  if(it.style && stackStructure(M.m,it,r,z0,z1))return true;
  if(!first && it.style && (passage(M.m,it,z0) || loungeFitting(M.m,it,r,z0,z1)))return true;
  if(!first && (lectureFurniture(M.m,it,r,z0,z1) || refreshFurniture(M,it,r,z0,z1)))return true;
  if(!first && it.style && deepFurniture(M,it,r,z0,z1))return true;
  if(r.length!==4)return false;
  if(first&&it.style?.startsWith("aisle")&&aisleFurniture(M,it,r,z0,z1))return true;
  if(first&&it.style&&galleryDevice(M,it,r,z0))return true;
  if(it.style && westCounter(M,it,r,z0,z1))return true;
  if(first && it.style && welcomeDesk(M.m,it,r,z0,z1))return true;
  if(!first && it.style==="journalCounter"){
    const {g,w,d}=fixtureAxes(M.m,r,z0);
    // These editor footprints start at the wall and run clockwise.
    journalShelf(g.at(0,0,0,pi),w,d,z1-z0,it.index);
    return true;
  }
  if(first && it.style==="campusModels"){campusModels(M,r,z0);return true;}
  if(first && mediaFurniture(M,it,r,z0,z1))return true;
  if(first && it.style && catalogueFurniture(M,f,it,r,z0,z1))return true;
  if(!first && (it.compact || it.style==="compactRail" || it.style==="compactCeiling"))return compactCase(M,it,r,z0,z1);
  if(!first&&it.kind==="stack")journalEnds(M,it,r,z0,z1);
  if(!first&&it.print==="libraryGuide")directoryCase(M,r,z0,z1);
  if(first&&it.kind==="stack"){
    spineCards(M,it,z0,z1);
    return false;
  }
  if(it.style==="powerHatch"||it.style==="shelfReturn"){
    const {g,w,d}=fixtureAxes(M.m,r,z0);
    if(it.style==="powerHatch")access(g,w,d);
    else returnPlate(M,g,w,d,z1-z0);
    return true;
  }
  if(!first || it.kind!=="table" || it.style!=="readingLamp")return false;
  const [x,y]=S.center(it);
  const {g,w,d}=fixtureAxes(M.m,r,z0);
  const h=z1-z0;
  if(it.readingBay||it.fileTable)galleryTable(M,it,g,w,d,h);
  else if(x>15.7 && x<17.1 && y<15.4 && Math.abs(d-1.58)<.1)pair(M,g.at(0,0,0,pi/2),d,w,h);
  else if(y< -11.65 && x<13 && x> -1.4 && w>1.45 && d>1.24)pair(M,g,w,d,h);
  else if(x>18.55 && x<18.98 && y<15.4 && w>2.25 && d<.79)longDesk(M,g,w,d,h);
  else if(x< -4.8 && x> -5.3 && y<5.4 && d>2.4 && w<.9)alcove(g.at(0,0,0,pi/2),d,w,h);
  else return false;
  return true;
}
