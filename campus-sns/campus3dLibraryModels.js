// Scale models at the corner of the stacks. Compare IMG_1077 at
// 198.33 and 377.17 s and the library supporters' tour (2024, p.2).
// Model coordinates are in metres. Both display pieces and the glazing
// are built from primitives so the view works from either side.
import { fixtureAxes, glint, nickel, varnish, layer, shade, white } from "./campus3dLibraryDesks.js";
import { paint, readingGlass } from "./campus3dLibraryFinish.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";

const pi=Math.PI;
const sand=paint(0xffdf91),stone=paint(0xecd08f),limestone=paint(0xf7d38c);
const smoked=paint(0x433f35),coal=paint(0x2c2a24),wine=paint(0x663622),ink=paint(0x282421);
const pine=paint(0x255538),fern=paint(0x3b773e),hedge=paint(0x629757),paved=paint(0xcebea8);
const reflect=paint(0xb0b4af),cloud=paint(0xfffff3),yellow=paint(0xe1ee43);
const trim=paint(0xcdccbe),clearEdge=paint(0xe2e4de);

function studs(g,n,x,y,h,col) {
  for(let j=0;j<n;j++){
    const u=x+.008*j;
    g.turn(u,y,[[h,.00245],[h+.0018,.00245,col]],6,col);
  }
}

function fir(g,x,y,s) {
  g.turn(x,y,[[0,.003],[.009*s,.003,wine],[.009*s,.014*s,pine],
    [.027*s,.006*s,fern],[.024*s,.012*s,pine],[.044*s,.004*s,pine],
    [.038*s,.008*s,fern],[.057*s,.001,pine]],6);
}

function front(g,main) {
  g.box(-.114,.114,-.129,-.107,0,.137,sand);
  g.box(-.115,.115,-.131,-.106,.129,.137,stone);
  g.plane(-.079,.079,-.1294,.008,.116,smoked);
  for(let j=-3;j<=3;j++){
    const x=j*.024;
    g.box(x-.006,x+.006,-.132,-.129,.008,.116,sand);
  }
  for(const z of [.042,.078,.102])g.plane(-.08,.08,-.1298,z,z+.009,stone);
  for(const s of [-1,1]){
    const u=.18*s;
    g.box(u-.066,u+.066,-.102,-.041,.004,.11,limestone);
    g.box(u-.074,u+.074,-.108,-.039,0,.013,wine);
    g.box(u-.069,u+.069,-.104,-.039,.11,.119,sand);
    g.box(.232*s-.026,.232*s+.026,-.115,-.029,0,.134,sand);
    for(const z of [.017,.069]){
      for(const x of [u-.031,u+.014])g.plane(x-.013,x+.013,-.1026,z,z+.021,smoked);
      g.plane(.232*s-.009,.232*s+.009,-.1156,z,z+.021,smoked);
    }
    studs(g,5,u-.016,-.097,.119,limestone);
    studs(g,6,.232*s-.02,-.109,.134,limestone);
    fir(g,.142*s,-.128,.82);
    fir(g,.193*s,-.131,.79);
  }
  if(!main)return;
  for(const x of [-.071,-.022,.022,.071]){
    g.box(x-.009,x+.009,-.166,-.121,.002,.052,wine);
    g.plane(x-.009,x+.009,-.1663,.024,.031,trim);
  }
  g.box(-.092,.092,-.184,-.127,.05,.065,wine);
  studs(g,22,-.084,-.179,.065,wine);
  g.box(-.103,.103,-.286,-.129,0,.007,wine);
  for(const s of [-1,1]){
    for(const y of [-.157,-.183,-.209,-.235])fir(g,s*.118,y,1.);
    for(const y of [-.291,-.32,-.349]){
      const x=.113*s;
      g.turn(x,y,[[.001,.003],[.041,.003,cloud],[.042,.009,cloud],[.055,.009,yellow]],8,yellow);
    }
    for(let i=0;i<2;i++){
      const a=(.061+i*.053)*s;
      g.tube([a-.019,-.278,.017],[a+.019,-.278,.017],.0018,nickel,null,5);
      for(const x of [a-.019,a+.019])g.tube([x,-.278,.008],[x,-.278,.017],.0018,nickel,null,5);
    }
  }
}

function oldHall(M,g) {
  g.box(-.336,.336,-.358,.324,-.006,0,white);
  g.box(-.251,.251,-.09,.09,.007,.098,limestone);
  for(const a of [0,pi]) {
    const f=g.at(0,0,0,a);
    front(f,a===0);
    const side=f.at(.253,0,0,pi/2);
    side.box(-.09,.09,0,.015,.005,.098,stone);
    for(const z of [.021,.061])for(let i=-3;i<=3;i++) {
      const x=i*.023;
      side.plane(x-.006,x+.006,-.0006,z,z+.015,smoked);
    }
    if(a===0)g.box(-.062,.062,-.111,.111,.098,.134,stone);
    f.box(-.048,.048,-.068,.004,.134,.202,sand);
    f.box(-.032,.032,-.057,.019,.2,.23,sand);
    f.box(-.024,.024,-.059,.012,.23,.241,limestone);
    studs(f,6,-.02,-.047,.241,sand);
    for(const x of [-.01,.01])f.plane(x-.005,x+.005,-.0685,.14,.183,coal);
    for(const x of [-.019,0,.019])f.plane(x-.004,x+.004,-.0574,.212,.221,coal);
    f.tube([0,-.068,.196],[0,-.0697,.196],.0096,smoked,smoked,12);
    f.tube([0,-.0698,.196],[0,-.0704,.196],.0083,white,white,12);
    f.tube([0,-.071,.196],[.001,-.071,.202],.001,ink,null,5);
    f.tube([0,-.071,.196],[-.004,-.071,.198],.0009,ink,null,5);
  }
  const sign=g.at(-.218,-.223,.002,-.35);
  sign.face([-.051,0,0],[.051,0,0],[.051,.035,.054],[-.051,.035,.054],[0,-.837,.546],white);
  cardFace(M,sign,"honkan",-.05,.05,-.0005,.001,.053,.034);
}

function newLibrary(g) {
  // A white wedge over the stepped green terrace. The glazed slit
  // at the wide end is visible from the map board.
  g.box(-.337,.337,-.323,.324,-.006,.011,white);
  const n=12;
  for(let i=0;i<n;i++){
    const y=-.317+.148*i/n,z=.012+.008*i;
    g.box(-.307,.247,y,y+.148/n,.011,z,hedge);
    g.box(.247,.287,y,y+.148/n,.011,z,cloud);
  }
  g.box(-.307,.286,-.169,.006,.011,.107,hedge);
  const a=[-.232,-.193],b=[.17,-.193],c=[.17,.234];
  for(const [p,q,k] of [[a,b,8],[b,c,16],[c,a,21]]){
    const [x,y]=p,dx=q[0]-x,dy=q[1]-y,w=Math.hypot(dx,dy);
    const wall=g.at(x,y,0,Math.atan2(dy,dx));
    wall.box(0,w,0,.01,.088,.249,reflect);
    for(const z of [.089,.155,.232])wall.box(0,w,-.006,.009,z,z+.016,cloud);
    for(let i=0;i<=k;i++){
      const u=.004+(w-.008)*i/k;
      wall.box(u-.004,u+.004,-.004,.001,.096,.239,cloud);
    }
  }
  const mid=[(b[0]+a[0])*.5,a[1],.249];
  g.face([...a,.249],mid,[...b,.249],[...c,.249],g.up,cloud);
  g.box(-.259,-.156,-.163,-.063,.01,.265,white);
  g.box(-.153,.152,.082,.094,.013,.099,white);
  g.box(-.154,.154,.154,.228,.012,.018,paved);
}

function canopy(M,g) {
  const a=.724,b=.365,z=.371;
  const pane=(p,n)=>{
    if(M.glassy)M.glassy.quad(p.map(g.pt),g.world(n),readingGlass.plain);
  };
  for(const s of [-1,1]) {
    const x=a*s,y=b*s;
    pane([[-a,y,0],[a,y,0],[a,y,z],[-a,y,z]],[0,s,0]);
    pane([[x,-b,0],[x,b,0],[x,b,z],[x,-b,z]],[s,0,0]);
    g.box(-a,a,y-.0012,y+.0012,z,z+.002,clearEdge);
    g.box(x-.001,x+.001,-b,b,z,z+.002,clearEdge);
    for(const t of [-1,1])g.box(x-.001,x+.001,b*t-.001,b*t+.001,0,z,clearEdge);
  }
  pane([[-a,-b,z],[a,-b,z],[a,b,z],[-a,b,z]],g.up);
}

export function campusModels(M,r,z0) {
  const {g,w,d}=fixtureAxes(M.m,r,z0);
  const x=w*.5,y=d*.5;
  for(const z of [.522,.839]){
    g.box(-x,x,-y,y,z-.026,z-.004,layer);
    g.box(-x,x,-y,y,z-.004,z,varnish);
    for(const s of [-1,1]){
      const u=s*(y-.021);
      g.box(-x+.012,x-.012,u-.014,u+.014,z-.066,z-.026,nickel);
    }
  }
  for(const s of [-1,1])for(const k of [-1,1]){
    const a=(x-.024)*s,b=(y-.024)*k;
    g.box(a-.018,a+.018,b-.018,b+.018,.009,.81,nickel);
    g.box(a-.017,a+.017,b-.017,b+.017,0,.013,shade);
    g.box(a-.014,a+.014,b-.014,b+.014,.802,.81,glint);
  }
  for(const s of [-1,1])g.turn(.92*s,0,[[.839,.026],[.841,.026,shade]],12,smoked);
  const models=g.at(-.092,0,.84);
  oldHall(M,models.at(.383,0,.006,-pi/2));
  newLibrary(models.at(-.339,0,.006,-pi/2));
  canopy(M,models);
}
