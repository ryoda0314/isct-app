// Public catalogue terminals and the moveable screen at the edge of
// the reading area. See IMG_1077 at 191, 383 and 594 s.
import { stacks as S } from "./campus3dLibraryGrid.js";
import { paint, PAPER, SATIN, SCREEN } from "./campus3dLibraryFinish.js";
import { fixtureAxes, shade, nickel, white, dark, glint, varnish } from "./campus3dLibraryDesks.js";
import { tent } from "./campus3dLibraryFittings.js";
import { monitor } from "./campus3dLibraryStudios.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";

const pi=Math.PI;
const plastic=paint(0xf3f3ee),offwhite=paint(0xe4e3dd),side=paint(0xc5a464);
const caseColor=paint(0x303034),bezel=paint(0x25252a),lead=paint(0x3a3732);
const fabric=paint(0x363638),ring=paint(0xaaa9a4,SATIN),lilac=paint(0x7692d0,SCREEN);
const paper=paint(0xf8f6eb,PAPER),ink=paint(0xa19e93,PAPER),olive=paint(0x8a9779,PAPER);
const mapInk=paint(0xe4d7b5,PAPER),blue=paint(0x465f93,SCREEN);

function wheel(g,x,y,r=.034) {
  g.box(x-.024,x+.024,y-.025,y+.025,r,r*2+.014,caseColor);
  g.tube([x-.022,y,r],[x+.022,y,r],r,bezel,caseColor,9);
}
function swivel(g,h) {
  // IMG_1077 at 191.03, 382.52 and 594.94 s: the edge of the lower
  // shelf runs just above this chair. Its back slides under the lip.
  for(let j=0;j<5;j++){
    const f=g.at(0,0,0,j*2*pi/5+.148);
    const turn=f.at(0,.241,0,.31*j-.213);
    wheel(turn,0,.016,.031);
    f.tube([0,.241,.055],[0,.241,.085],.014,ring,null,7);
    f.box(-.025,.025,.205,.267,.077,.102,plastic);
    const p=(s,t,z)=>[s*(.031-.01*t),.032+.214*t,.13-.034*t+z];
    const l=p(-1,0,0),r=p(1,0,0),c=p(1,1,0),d=p(-1,1,0);
    const u=p(-1,0,-.031),v=p(1,0,-.031),a=p(1,1,-.02),b=p(-1,1,-.02);
    f.face(l,r,c,d,[0,.158,.987],plastic);
    f.face(u,b,a,v,[0,-.103,-.995],offwhite);
    f.face(l,d,b,u,[-1,.047,0],offwhite);
    f.face(r,v,a,c,[1,.047,0],offwhite);
  }
  g.tube([0,0,.087],[0,0,.288],.046,offwhite,plastic,12);
  g.tube([0,0,.286],[0,0,.344],.031,nickel,null,12);
  g.tube([0,0,.316],[0,0,.343],.074,ring,null,12);
  const z=.416;
  for(let j=0;j<24;j++){
    const a=j*pi/12,b=a+pi/12;
    const p=(t,r,h)=>[r*.221*Math.cos(t),r*.195*Math.sin(t),h];
    const N=[Math.cos((a+b)/2),Math.sin((a+b)/2),0];
    g.face(p(a,.56,.336),p(b,.56,.336),p(b,1,.379),p(a,1,.379),N,plastic);
    g.face(p(a,1,.379),p(b,1,.379),p(b,.98,.391),p(a,.98,.391),N,offwhite);
    g.face(p(a,.956,.39),p(b,.956,.39),p(b,.90,z),p(a,.90,z),N,fabric);
    for(const q of [[0,0,.41],p(a,.90,z),p(b,.90,z)])g.m.vert(...g.pt(q),g.up,fabric);
    for(const q of [[0,0,.336],p(b,.56,.336),p(a,.56,.336)])g.m.vert(...g.pt(q),[0,0,-1],offwhite);
  }
  for(const s of [-1,1]){
    g.tube([.126*s,-.085,.357],[.19*s,-.121,.383],.018,offwhite,null,8);
  }
  // Return the moulding at the edges of the hand opening.
  const point=(x,v,dy=0)=>[x*(.213-.018*(v-.4)),-.187+.085*x*x-.082*(v-.402)+dy,v];
  for(let j=0;j<16;j++){
    const u=(j-8)/8,v=u+.125;
    const lo=x=>Math.abs(x)>.75?.359:.473-.016*(x/.75)**6;
    const hi=x=>h-.026*x**8;
    const leg=j<2||j>=14;
    const a=leg?.369:lo(u),b=leg?.369:lo(v);
    const l=point(u,a),r=point(v,b),c=point(v,hi(v)),d=point(u,hi(u));
    const e=point(u,a,.012),f=point(v,b,.012),q=point(v,hi(v),.012),w=point(u,hi(u),.012);
    const n=[.81*(u+.0625),-1,-.082];
    g.face(l,r,c,d,n,plastic);
    g.face(e,w,q,f,n.map(k=>-k),offwhite);
    g.face(d,c,q,w,g.up,white);
    g.face(l,e,f,r,[0,0,-1],offwhite);
  }
  for(const s of [-1,1])for(const [x,a,b] of [[s,.369, h-.026],[s*.75,.369,.457]]){
    g.face(point(x,a),point(x,b),point(x,b,.012),point(x,a,.012),[s*(Math.abs(x)===1?1:-1),0,0],offwhite);
  }
}
function pc(g,bright) {
  const h=.286,shift=.116;
  g.box(-.073,.073,-.053,.073,0,.012,dark);
  g.box(-.024,.024,.025,.055,.012,.287,caseColor);
  monitor(g.at(0,-.054,shift),.429,h,.189);
  if(bright) {
    const corners=(x,z)=>[x,-.057+.191*z,z+shift];
    const pane=(a,b,y0,y1,c)=>g.face(corners(a,y0),corners(b,y0),corners(b,y1),
      corners(a,y1),[0,-.98,.19],c);
    for(let j=0;j<15;j++){
      const v=j/15,f=.5+.5*Math.sin(v*5.11-.58);
      pane(-.204,.204,.018+v*.251,.018+(v+1/15)*.251,blue.map((b,i)=>b+(lilac[i]-b)*f));
    }
  }
  // Slim ivory keyboard, mouse, and the leads to the device shelf.
  g.box(-.192,.187,-.276,-.15,.002,.012,plastic);
  for(let i=0;i<5;i++) {
    const y=-.162-i*.024;
    g.box(-.177,.121,y-.013,y+.004,.012,.014,offwhite);
    g.box(.136,.18,y-.013,y+.004,.012,.014,offwhite);
  }
  g.box(.237,.294,-.278,-.193,.004,.028,offwhite);
  for(const x of [-.15,.14]){
    g.tube([x,.034,.005],[.017,.07,.207],.0026,lead);
    g.tube([x,.034,-.173],[x,.034,.005],.0026,lead);
  }
  g.box(-.189,.188,-.274,-.031,-.166,-.092,caseColor);
  g.plane(-.166,-.067,-.275,-.142,-.136,shade);
  g.plane(.145,.15,-.275,-.139,-.132,white);
}
function terminalTable(g,w,d,h,west) {
  const x=w/2,y=d/2;
  for(const dz of [h,h-.177]){
    g.box(-x,x,-y,y,dz-.027,dz-.005,side);
    g.box(-x,x,-y,y,dz-.005,dz,varnish);
  }
  for(const u of [x-.017,-x+.017])for(const v of [y-.017,-y+.017]) {
    g.box(u-.014,u+.014,v-.014,v+.014,0,h-.024,nickel);
    g.box(u-.013,u+.013,v-.013,v+.013,0,.012,dark);
  }
  for(const s of [-1,1])g.box(-x,x,y*s-.009,y*s+.009,h-.214,h-.189,ring);
  if(west) {
    pc(g.at(-.437,.086,h,pi),true);
    pc(g.at(.543,.086,h,pi),true);
    pc(g.at(-.409,-.079,h),false);
    pc(g.at(.563,-.079,h),false);
    g.box(-x+.062,-x+.398,-.004,y-.012,h,h+.245,plastic);
    g.box(-x+.094,-x+.398,.023,y-.036,h+.245,h+.255,shade);
    g.plane(-x+.097,-x+.238,-.005,h+.122,h+.161,shade);
    tent(g.at(.047,.179,h,pi),.144,.208);
  } else {
    pc(g.at(-.546,.105,h,pi),false);
    pc(g.at(.618,-.109,h),false);
    for(let i=0;i<3;i++)tent(g.at(-.129+i*.155,.285,h,pi),.143,.215);
    tent(g.at(-.992,.299,h,pi),.106,.132);
  }
  // Floor coil sits inside the desk footprint.
  const u=west?-.436:.255;
  for(let i=0;i<12;i++){
    const p=t=>[u+.138*Math.cos(t),.02+.104*Math.sin(t),.022];
    g.tube(p(i*pi/6),p((i+1)*pi/6),.012,shade,null,5);
  }
  g.tube([u+.058,.045,h-.19],[u+.102,.029,.024],.009,lead);
}

function returnDisplay(M,g) {
  for(const x of [-.334,.334]){
    for(const y of [-.226,.218])wheel(g,x,y,.046);
    g.box(x-.023,x+.023,-.264,.254,.096,.141,bezel);
  }
  g.box(-.343,.343,-.014,.029,.093,.142,caseColor);
  g.box(-.106,.106,-.029,.062,.118,1.603,bezel);
  for(let i=0;i<9;i++){
    const z=.202+i*.145;
    g.plane(-.018,.018,-.0294,z,z+.021,caseColor);
  }
  g.box(-.313,.313,-.269,.009,.655,.671,bezel);
  g.box(-.311,.311,-.27,-.268,.668,.672,glint);
  g.box(-.152,.152,-.061,-.028,1.181,1.503,caseColor);
  g.box(-.492,.492,-.107,-.06,1.124,1.697,bezel);
  cardFace(M,g,"returning",-.485,.485,-.11,1.137,1.689);
  for(const x of [-.18,.18])g.box(x-.014,x+.014,-.065,.058,1.151,1.652,caseColor);
  tent(g.at(-.129,-.121,.672,.045),.118,.145);
  g.tube([.026,.061,.511],[.245,.114,.227],.006,lead);
  g.tube([.245,.114,.227],[.225,.166,.016],.006,lead);
}

// A genuine plan of the current stacks on the tilted board. Use the
// shelf ends, study surfaces and curved floor boundary, all from this
// floor. No raster image or second copy of the library plan is needed.
function guide(M,g,f) {
  for(const x of [-.251,.251]){
    for(const y of [-.249,.249])wheel(g,x,y,.027);
    g.box(x-.018,x+.018,-.282,.284,.056,.08,nickel);
    g.tube([x,-.014,.068],[x,.072,1.131],.012,ring);
  }
  g.box(-.263,.263,-.024,.017,.065,.083,nickel);
  const p=(x,z,y=0)=>[x,-.089+.226*(z-.57)+y,z];
  const n=[0,-.976,.221];
  const pane=(x,w,a,b,y,col)=>g.face(p(x,a,y),p(w,a,y),p(w,b,y),p(x,b,y),n,col);
  pane(-.451,.451,.567,1.453,0,paint(0xe4e9f4,PAPER));
  pane(-.445,.445,.572,.59,-.001,blue);
  g.face(p(.451,.567,.018),p(-.451,.567,.018),p(-.451,1.453,.018),
    p(.451,1.453,.018),[0,.976,-.221],offwhite);
  for(const x of [-.452,.452])g.tube(p(x,.564,.003),p(x,1.456,.003),.009,glint,glint);
  for(const z of [.566,1.453])g.tube(p(-.454,z,.003),p(.456,z,.003),.01,nickel);
  cardFace(M,g,"mapTitle",-.444,.443,-.092+.226*(1.347-.57),1.347,1.446,.0224);
  const point=(ll,y)=>{
    const [x,v]=S.plan(ll);
    return p((v-21)*.00916,.967-.00916*x,y);
  };
  for(const it of f.items){
    if(it.coords.length!==4 || (it.kind!=="stack" && it.kind!=="table"))continue;
    const fill=it.kind==="stack"?mapInk:it.style?.startsWith("search")?olive:ink;
    g.face(...it.coords.map(u=>point(u,-.0013)),n,fill);
  }
  const mark=(a,b,width,d,col)=>{
    const [x,,z]=point(a,d),[u,,v]=point(b,d);
    const r=width/Math.max(.001,Math.hypot(x-u,z-v)),dx=r*(z-v),dy=r*(u-x);
    g.face(p(x-dx,z-dy,d),p(u-dx,v-dy,d),p(u+dx,v+dy,d),p(x+dx,z+dy,d),n,col);
  };
  for(const wall of f.walls) {
    if(wall.kind!=="conc" && wall.kind!=="wbrick")continue;
    for(let j=1;j<wall.coords.length;j++)mark(wall.coords[j-1],wall.coords[j],.00104,-.0017,ink);
  }
  const here=point(S.coord([7.159,14.501]),-.003);
  g.tube(here,[here[0],here[1]-.001,here[2]],.012,blue,paint(0xb5564a,PAPER),12);
  const edge=f.coords.map(ll=>point(ll,-.0019));
  for(let j=0;j<edge.length;j++){
    const [x,,z]=edge[j],[u,,v]=edge[(j+1)%edge.length];
    const r=.00183/Math.max(.001,Math.hypot(x-u,z-v)),a=r*(z-v),b=r*(u-x);
    g.face(p(x-a,z-b,-.0019),p(u-a,v-b,-.0019),p(u+a,v+b,-.0019),p(x+a,z+b,-.0019),n,ink);
  }
}
function sideDesk(g,w,d,h) {
  const x=w/2,y=d/2;
  g.box(-x,x,-y,y,h-.032,h-.006,dark);
  g.box(-x,x,-y,y,h-.006,h,plastic);
  g.box(-x+.01,x-.01,-y+.01,y-.01,h-.096,h-.032,offwhite);
  g.box(-x+.027,x-.027,.163,.18,.021,h-.087,offwhite);
  g.box(-x+.027,x-.027,-.062,.162,.302,.319,offwhite);
  for(const u of [-x+.023,x-.023]){
    g.box(u-.016,u+.016,-.092,y-.032,.035,h-.095,offwhite);
    g.box(u-.025,u+.025,-y+.034,y-.019,.009,.038,bezel);
  }
}
export function catalogueFurniture(M,f,it,r,z0,z1){
  const s=it.style;
  if(!["searchTableA","searchTableB","returnDisplay","libraryMap","sideDesk","searchShell"].includes(s))return false;
  const {g,w,d}=fixtureAxes(M.m,r,z0);
  if(s==="searchShell")swivel(g,z1-z0);
  else if(s==="returnDisplay")returnDisplay(M,g);
  else if(s==="libraryMap")guide(M,g,f);
  else if(s==="sideDesk")sideDesk(g,w,d,z1-z0);
  else terminalTable(g,w,d,z1-z0,s==="searchTableA");
  return true;
}
