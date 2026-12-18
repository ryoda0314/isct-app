// Attic Studio, viewed along the south passage and from the gallery.
// Slot heights follow IMG_0723 135.87, 136.38, 137.43 and 176.22.
import { paint,ASH,ALLOY,BOARD } from "./campus3dTakiSpace.js";
import { steel,black,white,rubber,runTube,rounded } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";

const oak=paint(0xc5ab7b,ASH),end=paint(0xb49163,ASH),birch=paint(0xd8bd85,BOARD);
const ply=paint(0xd4c197,BOARD),timber=paint(0xd6c6a6,BOARD),milk=paint(0xebebe8);
const wire=paint(0x3e3e3d),button=paint(0x96989c,ALLOY),grey=paint(0xc3c3c7);
const silver=paint(0xdfdcda,ALLOY),led=paint(0xe5f9ff),navy=paint(0x363d5d);

function copier(g){
  rounded(g,.426,.361,.023,0,.016,white,rubber,3);
  g.box(-.216,.217,-.184,.174,.014,.193,white);
  g.box(-.213,.214,-.182,.171,.189,.197,black);
  rounded(g,.428,.36,.019,.198,.034,milk,white,3);
  g.plane(-.142,.116,-.186,.049,.139,black);
  g.box(-.131,.102,-.263,-.173,.047,.056,milk);
  g.box(-.108,.093,-.251,-.178,.055,.061,grey);
  g.plane(-.172,.146,-.185,.017,.024,steel);
  g.plane(-.034,.068,-.186,.164,.178,wire);
  for(const x of [-.192,.138,.16,.182]){
    g.plane(x,x+.012,-.186,.055,.137,wire);
    g.plane(x+.002,x+.01,-.187,.068,.119,navy);
  }
  const c=g.at(-.159,-.188,.138);
  c.box(-.06,.088,-.048,.033,0,.064,black);
  c.plane(-.04,.044,-.0486,.009,.055,led);
  c.plane(-.037,.033,-.0494,.013,.052,paint(0xbcd8e7));
  for(let i=0;i<3;i++)c.plane(.053+i*.009,.058+i*.009,-.049,.024,.042,grey);
  g.box(-.144,.131,.087,.106,.217,.311,rubber);
  g.box(-.134,.123,.031,.097,.232,.243,wire);
  g.box(-.127,.113,.091,.111,.309,.321,black);
  g.box(-.121,.092,.044,.068,.244,.259,steel);
  for(let i=0;i<8;i++)g.plane(-.091+i*.019,-.078+i*.019,.086,.279,.288,wire);
}

function printer(g,h,it,M){
  for(const s of [-1,1]){
    const x=s*.479;
    for(const y of [-.18,.18]){
      g.box(x-.038,x+.036,y-.031,y+.034,.048,h,oak);
      g.tube([x-.013,y,.035],[x+.018,y,.035],.033,wire,black,8);
      for(const z of [.112,.987,2.112]){
        for(const dz of [0,.024])g.tube([x,y-.03,z+dz],[x,y-.034,z+dz],.005,black,wire,6);
      }
    }
    for(const z of [.114,.971,2.128])g.box(x-.031,x+.03,-.193,.185,z-.038,z,end);
  }
  for(const z of [.119,.975,2.139])for(let k=0;k<5;k++){
    const y=.083*(k-2);
    g.box(-.491,.49,y-.036,y+.036,z-.009,z+.008,birch);
  }
  g.box(.242,.446,-.158,.149,.128,.349,end);
  g.box(.237,.45,-.164,.154,.323,.355,birch);
  g.box(.246,.44,-.152,.145,.356,.359,paint(0x795c3d));
  g.plane(.282,.33,-.165,.129,.353,end);
  copier(g.at(-.213,-.074,.984));
  runTube(g,[[-.339,.117,1.04],[-.44,.13,.955],[-.457,.124,.854],
    [-.414,.107,.648],[-.423,.079,.609],[-.452,.09,.628],[-.463,.096,.724]],.004,wire,5);
  runTube(g,[[-.459,-.181,.971],[-.478,-.223,.929],[-.529,-.286,.889],[-.618,-.287,.849]],.012,rubber);
  g.box(-.668,-.503,-.309,-.283,.815,.891,black);
  g.plane(-.66,-.534,-.311,.827,.88,wire);
  for(const x of [-.646,-.626,-.606])g.plane(x,x+.013,-.312,.858,.865,silver);
  printPanel(M,g,"comments",.072,.351,.198,1.362,1.542);
  printPanel(M,g,"guide",.347,.562,-.218,1.587,1.902,.004);
}

function adjusters(g,x,y,lo,hi,side){
  for(let z=lo+.037;z<hi-.03;z+=.041) {
    const a=x+.0008*side;
    g.face([a,y,z],[a,y+.009,z],[a,y+.009,z+.009],[a,y,z+.009],[side,0,0],button);
  }
}

function whiteStore(g,h,it,M) {
  const w=1.851,d=.219,b=.742;
  g.box(-w,w,.198,d,.063,h,milk);
  g.box(-w+.022,w-.02,-.182,.206,0,.053,grey);
  g.box(-w,w,-d,d,h-.031,h,white);
  g.box(-w,w,-d,d,b-.019,b,white);
  const x=i=>-w+i*w*.5;
  for(let i=0;i<=4;i++){
    const u=x(i);
    g.box(u-.012,u+.012,-d,.204,.052,h-.013,white);
    const s=i===4?-1:1;
    adjusters(g,u+.012*s,-.158,b,h,s);
    if(i===4)continue;
    const a=u+.014,c=x(i+1)-.014;
    for(const dz of [[.471,.946],[.289,.784],[.356,.724],[.342,.702]][i]){
      g.box(a-.005,c+.005,-d,.199,b+dz-.017,b+dz+.005,white);
    }
    if(i===3){
      for(const t of [-1,1]){
        const sx=(a+c)/2;
        g.box(t<0?a:sx+.001,t<0?sx-.003:c,-.223,.18,.057,b-.022,ply);
        if(t>0)g.box(sx+.019,sx+.071,-.23,-.221,.331,.472,wire);
        if(t>0)g.box(sx+.048,sx+.068,-.254,-.225,.342,.464,steel);
      }
    }else for(let j=0;j<2;j++){
      const center=(a+c)/2,z=.057+.331*j;
      g.box(a,c,-.223,.197,z,z+.326,ply);
      g.plane(center-.051,center+.05,-.225,z+.211,z+.262,wire);
      g.box(center-.048,center+.048,-.243,-.224,z+.249,z+.266,steel);
      g.plane(center-.035,center+.035,-.225,z+.274,z+.301,milk);
    }
  }
  printPanel(M,g,"guide",-.103,.106,-.226,h-.274,h+.007);
}

function divider(g,h) {
  const w=1.71,b=.065,d=.389;
  g.box(-w+.029,w-.029,-d+.03,d-.03,0,b,grey);
  g.box(-w,w,-.015,.015,b,h-.021,white);
  for(let j=0;j<5;j++){
    const x=(j-2)*.847;
    g.box(x-.019,x+.019,-d,d,b,h-.024,milk);
    if(j!==0)adjusters(g,x-.019,-d+.056,b,h,-1);
  }
  for(let j=0;j<3;j++){
    const z=b+j*(h-.086)/3;
    g.box(-w,w,-d,d,z-.003,z+.019,white);
  }
  g.box(-w-.008,w+.008,-d-.006,d+.006,h-.027,h,timber);
}

export const studioFittings={printer,whiteStore,divider};
