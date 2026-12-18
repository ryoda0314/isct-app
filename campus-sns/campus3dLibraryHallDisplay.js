// Printed matter is laid out on its own card or tray. All books and
// stacks of leaflets are solids: the footage is never a texture source.
import { paint, PAPER, SATIN, LINO, LENS } from "./campus3dLibraryFinish.js";
import { white, dark, nickel, glint, shade } from "./campus3dLibraryDesks.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
const slate=paint(0x353636),ivory=paint(0xfffef9);
const ink=paint(0x696864);
const signal=paint(0xd43125),red=paint(0xc92619,SATIN),light=paint(0xff6244,LENS);
const cover=paint(0xbcbabc),felt=paint(0x9c9995,LINO);
const sheet=paint(0xf8f6e9),metal=paint(0xadaeac,SATIN);
const cyan=paint(0x98cee2,PAPER),screen=paint(0xf3f6fb,PAPER);
const palette=[0xe3e6e6,0xf2b68e,0x808f9d,0xcedadb,0x8bbcc5,0x29455e,0xeee9ca,0x98aed1].map(x=>paint(x));

// 16:9 wall monitor, shallow bracket behind the top rail. The film shows
// a blue/white layout with a slim ticker and two narrow rows at the top.
export function monitor(g,w,d,h){
  const x=w/2,y=d/2;
  g.box(-.342,.342,-y+.049,y+.007,.069,h-.058,slate);
  g.box(-x,x,-y,-y+.057,0,h,paint(0x202124));
  g.plane(-x+.013,x-.013,-y-.001,.017,h-.012,screen);
  function fill(a,b,z,t,c,depth=.002){
    g.plane(a,b,-y-depth,z,t,c);
  }
  fill(-x+.012,.208,h-.085,h-.011,paint(0x527398,PAPER));
  fill(.306,.672,h-.079,h-.039,paint(0x859faa,PAPER));
  fill(-x+.012,x-.012,.011,.081,paint(0x343e59,PAPER));
  for(let i=0;i<17;i++){
    const p=-x+.031+i*.0813;
    fill(p,p+.061,.031,.054,screen,.003);
  }
  for(let i=0;i<8;i++){
    const a=-x+.045+i*.0518;
    fill(a,a+.042,h-.069,h-.026,screen,.003);
    fill(a,a+.038,h-.053,h-.046,cyan,.004);
  }
  fill(-x+.066,.145,.508,.546,cyan);
  for(let j=0;j<4;j++){
    const h=.65-j*.029;
    fill(-x+.06,-.126-.116*(j%3),h,h+.007,paint(0xb9c4ca,PAPER));
    const u=.419+j*.06;
    fill(u,u+.047,.391,.444,paint(0xd2e0ef,PAPER));
  }
  for(let i=0;i<6;i++)fill(-x+.066+.11*i,-x+.061+.11*(i+1),.515,.537,screen,.003);
  fill(.464,.683,.088,.151,paint(0xeab174,PAPER));
  for(const x of [-.03,.017])for(const z of [.299,.353])fill(x,x+.034,z,z+.036,paint(0xabb6c8,PAPER));
  fill(-.68,-.488,.103,.111,paint(0x8195aa,PAPER));
  fill(-.685,-.681,.003,.008,paint(0x9ddc93,PAPER));
}

// Thin bent steel supports below a transparent-edged cantilevered shelf.
export function leafletShelf(g,w,d,h) {
  const x=w/2,y=d/2;
  const rim=paint(0x96aeaa,SATIN);
  for(const a of [-x+.061,-x+.762,x-.762,x-.061]) {
    g.box(a-.009,a+.009,y-.024,y,.004,h,nickel);
    g.box(a-.009,a+.009,-y+.01,y,h-.057,h-.029,glint);
    g.tube([a,y-.013,.056],[a,-y+.053,h-.051],.006,metal,null,6);
  }
  g.box(-x,x,-y,y,h-.027,h-.012,glint);
  g.plane(-x,x,-y-.0008,h-.024,h-.016,rim);
  g.box(-x,x,y-.015,y,h-.012,h+.039,nickel);
  for(let i=0;i<11;i++) {
    const a=-x+.11+i*.213;
    const t=h+(i%3)*.004;
    g.box(a-.099,a+.099,-y+.025,y-.049,h-.012,t,sheet);
    const col=palette[(i+1)%palette.length];
    g.box(a-.095,a+.096,-y+.031,y-.051,t,t+.002,col);
    g.box(a-.071,a+.061,y-.136,y-.075,t+.002,t+.004,white);
    if(![0,3,8,10].includes(i))continue;
    const tall=i===3||i===8,top=t+(tall?.222:.127);
    g.box(a-.097,a+.097,y-.038,y-.013,t-.016,t+.022,metal);
    g.box(a-.08,a+.08,y-.032,y-.024,t+.015,top,ivory);
    g.plane(a-.071,a+.071,y-.034,t+.023,t+.047,col);
    if(i===8)g.plane(a-.064,a-.016,y-.034,t+.052,t+.101,slate);
  }
}

function fireCabinet(M,g,x,h){
  g.box(-x,x,-.023,.004,0,h,shade);
  g.box(-x+.019,x-.019,-.044,-.024,.009,h-.009,dark);
  g.box(-x+.026,x-.026,-.047,-.042,.013,h-.016,cover);
  const a=x-.139;
  const y=-.048;
  g.tube([a,y,h-.108],[a,y-.039,h-.108],.048,red,signal,18);
  g.tube([a,y-.041,h-.108],[a,y-.054,h-.108],.036,light,paint(0xffdb89,LENS),16);
  g.tube([a,y,h-.246],[a,y-.061,h-.246],.062,red,signal,18);
  g.tube([a,y-.062,h-.246],[a,y-.071,h-.246],.026,paint(0x6f1420),paint(0x42162b),14);
  g.plane(a-.018,a+.018,y-.064,h-.298,h-.29,paint(0xbfacdd,PAPER));
  g.plane(-x+.1,-x+.278,y-.002,h-.44,h-.168,paint(0xe47741));
  cardFace(M,g,"aed",-x+.101,-x+.277,y-.003,h-.438,h-.17);
  cardFace(M,g,"hydrant",a-.218,a-.064,y-.002,h-.136,h-.071);
}

function poster(g,x,z,w,h,i){
  const index=i%8;
  const color=palette[index],p=index===5?ivory:ink;
  const paper=index===5?color:ivory;
  const u=x-w/2,v=x+w/2,b=z-h/2,t=z+h/2;
  g.plane(u,v,-.003,b-.003,t-.003,shade);
  g.plane(u,v,-.004,b,t,paper);
  g.plane(u+.013,v-.017,-.005,t-.043,t-.016,index===5?p:color);
  if(i%3===0){
    g.plane(u+.019,v-.018,-.005,t-h*.58,t-h*.22,color);
    g.plane(u+.027,x+.018,-.006,t-h*.56,t-h*.3,p);
  }else{
    for(let j=0;j<2;j++){
      const a=u+.012+j*w*.47;
      g.plane(a,a+w*.424,-.005,t-.415*h,t-.22*h,i%2===0?p:color);
    }
  }
  for(let j=0;j<5;j++){
    const q=b+.017+j*.012;
    g.plane(u+.012,v-.014-.013*((j+i)%4),-.005,q,q+.003,j===4?color:p);
  }
}
export function notices(M,g,w,d,h){
  const x=w/2,y=d/2;
  g.box(-x,x,-y+.008,y,0,h,shade);
  const b=g.at(0,-y+.007,0);
  b.box(-x+.072,x-.083,-.006,0,.014,2.403,felt);
  for(const a of [-x+.063,-.33,.59,x-.103]){
    b.box(a-.012,a+.012,-.018,.012,.015,2.414,metal);
    b.plane(a-.01,a-.007,-.019,.028,2.401,glint);
  }
  b.box(-x+.061,x-.089,-.021,0,2.389,2.412,nickel);
  b.box(-x+.069,.59,-.008,-.006,.012,2.386,cover);
  for(let j=0;j<2;j++) {
    const a=-.357+j*.914;
    b.plane(a-.002,a+.002,-.009,.028,.764,ink);
    b.tube([a-.032,-.011,.224],[a-.032,-.018,.224],.014,nickel,dark,10);
  }
  const c=b.at(0,-.012,0);
  for(let i=0;i<7;i++){
    const a=-1.205+i*.272;
    for(let j=0;j<3;j++)poster(c,a,1.839-j*.36,.25,.344,i*3+j+(i>4?0:1));
    if([0,1,3,6].includes(i))poster(c,a,.756,.247,.341,i===6?5:i+5);
  }
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    poster(c,.73+.237*i,1.55+j*.359,.22,.334,6+i+2*j);
  }
  fireCabinet(M,b.at(.962,0,.015),.348,1.328);
}
