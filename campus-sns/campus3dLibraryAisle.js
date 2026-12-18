// North wall of the library. A light table, a row of book carts and
// a taller platform. Nothing on the desk identifies a reader.
import { fixtureAxes, glint, nickel, shade, dark, white, varnish } from "./campus3dLibraryDesks.js";
import { paint, SATIN, LINO } from "./campus3dLibraryFinish.js";

const green=paint(0x93bd91),inside=paint(0xbfd4b1),rim=paint(0x699563);
const black=paint(0x262b26,LINO),steel=paint(0x666a68,SATIN);
const cream=paint(0xd3bc79),yellow=paint(0xe6ce62);

function writingTable(g,w,d,h){
  const x=w/2,y=d/2;
  g.box(-x,x,-y,y,h-.024,h-.003,cream);
  g.box(-x,x,-y,y,h-.003,h,varnish);
  for(const s of [-1,1]){
    const a=s*(x-.017),b=s*(y-.017);
    g.box(a-.016,a+.016,-y,y,h-.059,h-.024,nickel);
    g.box(-x+.012,x-.012,b-.016,b+.016,h-.059,h-.024,glint);
    for(const q of [-1,1]){
      const t=q*(y-.017);
      g.box(a-.015,a+.015,t-.015,t+.015,.008,h-.057,nickel);
      g.box(a-.012,a+.012,t-.012,t+.012,0,.008,black);
    }
  }
}

function caster(g,x,y,dir){
  const t=g.at(x,y,0,dir);
  t.box(-.019,.019,-.023,.023,.067,.117,steel);
  t.tube([-.018,.016,.039],[.018,.016,.039],.039,dark,nickel,10);
  t.tube([.018,.016,.039],[-.018,.016,.039],.03,steel,nickel,9);
  for(const s of [-1,1])t.box(.021*s-.003,.021*s+.003,-.013,.034,.034,.081,nickel);
}

function cart(g,w,d){
  const x=w/2,y=d/2;
  for(const sign of [-1,1]){
    const u=sign*(x-.02);
    for(const side of [-1,1]) {
      const b=side*(y-.024);
      caster(g,u,b,sign*.44+side*.19);
      g.box(u-.012,u+.012,b-.012,b+.012,.102,.894,black);
    }
    g.tube([u,-y+.023,.889],[u,y-.023,.889],.014,black,black,8);
    g.box(u-.006,u+.006,-y+.031,y-.031,.152,.768,green);
  }
  for(const z of [.122,.456,.75]){
    g.box(-x+.018,x-.018,-y+.014,y-.014,z,z+.026,inside);
    for(const sign of [-1,1]){
      const b=sign*(y-.018);
      g.box(-x+.019,x-.019,b-.005,b+.005,z,z+.058,rim);
    }
  }
  g.box(-x+.016,x-.016,-.007,.007,.15,.748,green);
}

function steps(g,w,d,h){
  const x=w/2,y=d/2;
  for(const side of [-1,1]){
    const u=side*(x-.036);
    for(const s of [-1,1]){
      const b=s*(y-.038);
      caster(g,u,b,.21*side);
      g.tube([u,b,.09],[u,b,.871],.016,nickel,null,7);
      g.tube([u,b,.863],[u,b*.68,h-.082],.016,glint,null,7);
      g.tube([u,b*.68,h-.082],[u,0,h-.019],.016,glint,null,7);
    }
  }
  for(let j=0;j<3;j++){
    const v=(j-1)*.105,z=.276*(j+1);
    g.box(-x+.033,x-.033,v-.098,v+.098,z-.024,z,nickel);
    g.box(-x+.037,x-.037,v-.093,v+.094,z,z+.004,steel);
  }
  g.box(-x+.038,x-.038,.068,.083,h-.223,h-.115,white);
  for(let j=0;j<4;j++)g.plane(-.206,-.108,.067,h-.207+j*.019,h-.196+j*.019,shade);
}

function label(g){
  g.box(-.074,.074,-.004,.004,0,.114,yellow);
  g.plane(-.037,.026,-.005,.044,.074,dark);
  g.plane(-.034,-.008,-.005,.031,.037,steel);
  g.plane(.029,.041,-.005,.041,.077,steel);
}
export function aisleFurniture(M,it,r,z0,z1){
  const {g,w,d}=fixtureAxes(M.m,r,z0);
  switch(it.style) {
    case "aisleTable": writingTable(g,w,d,z1-z0);break;
    case "aisleSteps": steps(g,w,d,z1-z0);break;
    case "aisleCart": cart(g,w,d);break;
    case "aisleLabel": label(g);break;
    case "aisleSwitch":
      g.box(-w/2,w/2,-.012,.02,.002,.126,white);
      g.box(-.029,.029,-.022,-.012,.016,.105,shade);
      g.box(-.025,.025,-.024,-.022,.032,.101,white);
      break;
    default:return false;
  }
  return true;
}
