// Workshop equipment. The room opens into the hall in the two walks
// used for the layout. The free-standing boards are not wall textures.
import { paint, ALLOY } from "./campus3dTakiSpace.js";
import { steel, black, rubber, white, runTube } from "./campus3dTakiJoinery.js";
import { wheel } from "./campus3dTakiLanding.js";
import { printPanel } from "./campus3dTakiPrints.js";

const ivory=paint(0xf1f1ef),panel=paint(0xf9faf9),powder=paint(0xdcdeda);
const silver=paint(0xcccece,ALLOY),ash=paint(0x8a8a89,ALLOY);
const red=paint(0xbd4b43),blue=paint(0x35316d),ochre=paint(0xdcad49);
const eraser=paint(0x515153),gold=paint(0xd4ab57,ALLOY);

function lectureConsole(g,h){
  // 142.45 and 143.44 s. The work surface lies below the three white
  // screens. The inner lip carries a long black strip with sockets.
  g.box(-.532,.532,-.292,.29,.003,.032,black);
  g.box(-.545,.545,-.34,-.319,.017,h,ivory);
  for(const s of [-1,1]){
    const x=.556*s;
    g.box(x-.01,x+.01,-.34,.34,.017,h,ivory);
    g.tube([.53*s,-.338,h-.029],[.53*s,-.348,h-.029],.009,powder,white,7);
  }
  g.box(-.547,.547,-.32,.334,h-.118,h-.09,panel);
  g.box(-.549,.549,-.314,.318,.03,.059,white);
  g.box(-.549,.549,-.312,.293,.457,.476,powder);
  g.box(.213,.234,-.318,.327,.031,h-.109,powder);
  g.box(.235,.544,.296,.317,.042,h-.125,white);
  g.box(.256,.522,.316,.333,.672,.688,silver);
  const a=g.at(0,0,h-.091);
  a.box(-.039,.464,-.316,-.243,0,.005,black);
  for(const x of [.023,.107,.195]){
    a.box(x-.034,x+.034,-.305,-.254,.005,.008,rubber);
    for(const d of [-.009,.009])a.box(x+d-.002,x+d+.002,-.289,-.268,.008,.01,ash);
  }
  for(const [x,c] of [[.279,red],[.32,white],[.361,ochre],[.424,silver]]){
    a.turn(x,-.28,[[.004,.014],[.009,.014,c],[.011,.009,c],[.006,.007,ash]],10,rubber);
  }
  a.box(.284,.522,-.209,.198,.002,.005,powder);
  a.box(.291,.515,-.201,.19,.005,.006,ivory);
}

function markers(g,y,z,large){
  const r=large ? .535 : .17;
  for(let i=0;i<3;i++){
    const x=-r+.137*i;
    g.tube([x,y,z],[x+.121,y,z],.011,large?ivory:black,black,7);
    g.tube([x+.091,y,z],[x+.129,y,z],.012,[blue,rubber,red][i],rubber,7);
  }
  g.box(r-.036,r+.092,y-.021,y+.021,z-.009,z+.009,eraser);
  g.box(r-.036,r+.092,y-.022,y+.022,z+.007,z+.033,large?ochre:black);
}

function turnBoard(g,h,it){
  const r=it.width*.5;
  // The horizontal boards rotate about half-height bearings.
  const low=h-.893;
  for(const s of [-1,1]) {
    const x=(r-.03)*s;
    for(const d of [-1,1])wheel(g,x,.239*d,.2+s*d*.6);
    g.box(x-.023,x+.023,-.28,.28,.057,.085,silver);
    g.box(x-.018,x+.018,-.024,.024,.078,h-.421,silver);
    g.tube([s*(r-.07),0,h-.435],[s*r,0,h-.435],.032,ash,white,8);
    g.box(x-.011,x+.011,-.109,.01,low-.052,low-.02,steel);
  }
  g.box(-r+.045,r-.045,-.018,.018,low,h,silver);
  g.box(-r+.06,r-.06,-.021,.022,low+.016,h-.016,panel);
  g.box(-r+.009,r-.009,-.119,.04,low-.044,low-.024,powder);
  g.box(-r+.009,r-.009,-.119,-.113,low-.043,low-.006,ash);
  g.box(-r+.015,r-.015,.023,.033,low+.005,low+.023,powder);
  markers(g,-.064,low-.012,true);
}

function panelPier(g,h,it,M){
  const r=it.width/2,low=.417;
  for(const s of [-1,1]){
    const x=(r-.082)*s;
    for(const d of [-1,1]){
      wheel(g,x,.203*d,.738+d*s*.61);
      runTube(g,[[x,.203*d,.05],[x,.203*d,.108],[x,.19*d,.127],
        [x,.028*d,.27],[x,.019*d,.298],[x,.019*d,low+.035]],.012,ivory,6);
    }
  }
  g.box(-r,r,-.014,.014,low,h,powder);
  g.box(-r+.006,r-.006,-.017,.017,low+.008,h-.008,panel);
  const tray=it.notice?g.at(0,0,0,Math.PI):g;
  tray.box(-r+.043,r-.043,-.095,-.007,low+.01,low+.032,rubber);
  tray.box(-r+.043,r-.043,-.095,-.087,low+.01,low+.043,black);
  markers(tray,-.056,low+.043,false);
  if(!it.notice){
    g.tube([.23,-.015,h-.08],[.23,-.027,h-.08],.013,white,powder,9);
    return;
  }
  g.box(-.229,.068,-.021,-.018,h-.455,h-.023,white);
  printPanel(M,g,"workshopNotice",-.227,.065,-.024,h-.451,h-.027);
  g.box(-.185,.025,-.033,-.021,h-.052,h-.032,steel);
  g.box(-.138,-.027,-.036,-.034,h-.047,h-.038,rubber);
  g.box(.163,.309,-.024,-.017,h-.066,h-.035,powder);
  g.box(.18,.247,-.026,-.024,h-.053,h-.045,ash);
  g.tube([.204,-.017,h-.029],[.204,-.03,h-.029],.01,steel,rubber,8);
}

function sunflowerPier(g){
  // The eastern side of the cladding belongs to the surveyed pier.
  // Only build the return, leaving room for both mobile panels.
  g.box(-.114,.114,-.253,.252,0,2.726,ivory);
  const p=g.at(-.218,-.262);
  p.box(-.372,.332,-.005,.009,.004,2.713,ivory);
  p.box(-.021,-.018,-.006,-.005,0,2.711,powder);
  sunflower(p);
  paperBirds(p);
}

export function sunflower(p){
  const dark=paint(0x5f4a24),green=paint(0x647451),petals=[0xe3b724,0xf5d353,0xecc44c].map(v=>paint(v));
  p.tube([-.027,-.009,.02],[-.008,-.01,.934],.005,green,null,5);
  const face=(u,x,y,r,k)=>[u+x*r,-.015,.931+y*r+k];
  for(let j=0;j<24;j++){
    const t=j*Math.PI/12,x=Math.cos(t),y=Math.sin(t);
    const a=face(-.008,x,y,.029,0);
    const b=face(-.008,x,y,.094+.012*Math.sin(j*41),0);
    p.face(a,[-.008+.066*x-.014*y,-.017,.931+.066*y+.014*x],b,
      [-.008+.064*x+.014*y,-.018,.931+.064*y-.014*x],[0,-1,0],petals[j%3]);
  }
  p.tube([-.008,-.016,.931],[-.008,-.021,.931],.049,gold,dark,20);
  for(let i=0;i<19;i++){
    const t=i*2.4,r=.01+.031*i/19,x=-.008+r*Math.cos(t),y=.931+r*Math.sin(t);
    p.plane(x-.002,x+.002,-.022,y-.002,y+.002,ochre);
  }
}

function paperBirds(p){
  const green=paint(0x647451);
  // Paper birds and butterfly, IMG_1462, 58.93–59.76 s.
  const cord=paint(0xbfb8a5),mint=paint(0x95b579),lime=paint(0xcdd770);
  runTube(p,[[-.447,-.037,1.439],[-.332,-.024,1.392],[-.056,-.021,1.333],[.36,-.037,1.372]],.002,cord,4);
  for(const [x,z,c] of [[-.286,1.391,white],[-.08,1.34,mint],[.107,1.35,lime]]){
    const u=p.at(x,-.019,z);
    u.face([-.057,0,.016],[.026,0,-.016],[.048,0,.012],[.005,0,.009],[0,-1,0],c);
    u.face([-.023,0,.005],[.007,0,.001],[.029,-.011,.052],[-.008,-.006,.026],[0,-1,0],c);
    u.face([-.026,0,0],[.014,-.009,-.052],[.023,-.004,-.027],[.013,0,-.007],[0,-1,0],c);
  }
  for(const s of [-1,1])p.face([.201,-.014,1.191],[.196+.046*s,-.023,1.225],
    [.202+.036*s,-.028,1.181],[.198,-.017,1.163],[0,-1,0],green);
}

export const teachingFittings={lectureConsole,turnBoard,panelPier,sunflowerPier};
