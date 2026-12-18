// The two computers are behind the right end of the reader bank. The
// wheeled grille is at the entrance to the terminal desks.
import { paint, PAPER, SATIN, castWall } from "./campus3dLibraryFinish.js";
import { dark, shade, glint, nickel, white } from "./campus3dLibraryDesks.js";
import { uprightDisplay } from "./campus3dLibraryWelcome.js";
import { keyboard } from "./campus3dLibraryStudios.js";
import { tent } from "./campus3dLibraryFittings.js";

const rail=paint(0x4a4944,SATIN),black=paint(0x232629);
const fine=paint(0x7b7162),wood=paint(0xc2ae85),service=paint(0xf6f3eb);

function terminals(g,w,d,h){
  const x=w/2,y=d/2;
  for(const k of [-1,1]){
    const u=(x-.029)*k;
    g.box(u-.022,u+.022,-y+.029,y-.014,.02,h-.056,shade);
    g.box(u-.023,u+.023,-y+.026,-y+.034,.023,h-.063,wood);
    const t=g.at(k*.466,.117,h);
    uprightDisplay(t,k>0);
    keyboard(t.at(0,-.292,.003));
    t.box(.223,.274,-.323,-.242,.002,.016,dark);
    t.box(.227,.271,-.304,-.254,.016,.024,rail);
    const cord=[[.249,-.243,.008],[.236,-.171,.026],[.092,-.134,.031],[.066,.087,.007]];
    for(let i=1;i<cord.length;i++)t.tube(cord[i-1],cord[i],.003,black,null,5);
  }
  g.box(-x+.031,x-.031,y-.059,y-.027,.015,h-.039,shade);
  g.box(-x,x,-y,y,h-.066,h-.004,wood);
  g.box(-x,x,-y+.001,y,h-.005,h,service);
  g.box(-x+.002,x-.002,-y+.039,y-.026,h-.093,h-.067,nickel);
  tent(g.at(.019,-.041,h),.153,.209);
}

function grille(g,w,h){
  const x=w/2;
  for(const s of [-1,1]){
    const a=s*(x-.015);
    g.box(a-.012,a+.012,-.013,.013,.051,h,rail);
    g.box(a-.015,a+.015,-.154,.153,.052,.076,rail);
    for(const b of [-.129,.131]){
      g.tube([a-.016,b,.03],[a+.016,b,.03],.029,black,rail,10);
      g.box(a-.019,a-.016,b-.018,b+.018,.03,.056,nickel);
    }
  }
  g.box(-x,x,-.013,.013,h-.028,h,rail);
  g.box(-x,x,-.013,.013,.076,.094,rail);
  for(let i=1;i<21;i++){
    const a=(x-.021)*(i/10-1);
    g.plane(a-.0013,a+.0013,-.002,.094,h-.028,fine);
  }
  for(let j=0;j<16;j++){
    const z=.127+j*.049;
    g.plane(-x+.021,x-.021,0,z,z+.0026,fine);
  }
  const p=g.at(-x+.162,.061,.103);
  p.box(-.129,.129,-.022,.022,0,1.287,service);
  p.box(-.13,.13,-.018,.017,1.287,1.294,white);
  p.box(-.138,.138,-.101,.101,-.028,0,nickel);
}

export function portalSide(g,style,w,d,h){
  const x=w/2,y=d/2;
  switch(style){
    case "portalTerminals":terminals(g,w,d,h);break;
    case "portalGrille":grille(g,w,h);break;
    case "portalReturn":g.box(-x,x,-y,y,0,h,castWall);break;
    case "portalHead":{
      g.box(-x,x,-y,y,0,h,castWall);
      g.box(-.202,.202,-y-.008,-y,.068,.222,glint);
      g.plane(-.182,.182,-y-.009,.079,.209,paint(0x267038,PAPER));
      g.plane(-.039,.039,-y-.011,.08,.207,white);
      g.plane(-.032,.032,-y-.012,.081,.202,paint(0xdce3d4,PAPER));
      break;
    }
    default:return false;
  }
  return true;
}
