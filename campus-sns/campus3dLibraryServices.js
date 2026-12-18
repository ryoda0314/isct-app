// White utility panel beside the washbasin, under-counter services
// and the dark file case at 304.17 s. The yellow series stops short of
// the two unoccupied shelves nearest the floor.
import { paint, SATIN, LINO, CAST } from "./campus3dLibraryFinish.js";
import { glint, nickel, white, dark } from "./campus3dLibraryDesks.js";
const zinc=paint(0xeaeae4,SATIN),ash=paint(0x303032,LINO),gasket=paint(0x272726);
const aluminium=paint(0xaaaead,SATIN),rear=paint(0x9c8966,CAST);
const sunny=[0xe4b911,0xeecc1f,0xeabb11,0xeac61d,0xdeb020].map(c=>paint(c));
const code=paint(0xf1e9cd),gray=paint(0x79756e);
function binders(g,w,d,h){
  const x=w/2,y=d/2;
  g.box(-x,x,y-.033,y,0,h,rear);
  for(const a of [-1,1]){
    const u=a*(x-.021);
    g.box(u-.021,u+.021,-y,y,0,h,ash);
    g.box(u-.021,u-.014,-y-.002,-y,0,h,aluminium);
  }
  g.box(-x,x,-y+.034,y-.029,0,.103,gasket);
  for(let j=0;j<=6;j++){
    const z=.15+j*.33;
    g.box(-x+.039,x-.039,-y+.006,y-.022,z-.026,z,ash);
    g.box(-x+.039,x-.039,-y-.002,-y+.007,z-.011,z,gray);
    if(j<2 || j>=6)continue;
    const n=Math.floor((w-.124)/.053);
    for(let k=0;k<n;k++){
      const c=.056-x+.053*k;
      const a=-y+.038+(k%4)*.003;
      g.box(c,c+.051,a,y-.056,z,z+.283+(k%5)*.001,sunny[(k+j)%5]);
      g.plane(c+.002,c+.049,a-.001,z+.012,z+.058,code);
      g.plane(c+.008,c+.042,a-.002,z+.044,z+.049,dark);
    }
  }
}
function locker(g,w,d,h){
  const x=w/2,y=d/2;
  g.box(-x,x,-y+.021,y,.012,h,gasket);
  for(const s of [-1,1]){
    const a=s*x/2,b=x/2-.003;
    g.box(a-b,a+b,-y,-y+.021,.027,h-.012,white);
    const t=s*.125;
    g.box(t-.04,t+.04,-y-.002,-y,.136,1.972,nickel);
    g.box(t-.024,t+.024,-y-.004,-y-.002,.141,1.967,dark);
    g.tube([t,-y-.006,.993],[t,-y-.044,.993],.014,zinc,null,9);
    g.tube([t,-y-.044,.993],[t-.106*s,-y-.044,.993],.01,glint,zinc,9);
    g.tube([t-.037*s,-y,.862],[t-.037*s,-y-.009,.862],.012,glint,gray);
  }
  g.box(-x-.012,x+.012,-y-.012,y,h-.013,h+.017,glint);
}
function extinguisher(g){
  g.turn(0,0,[[0,.113],[.017,.113,ash],[.025,.097,steel],[.071,.095,gasket]],14,ash);
  g.turn(0,0,[[.054,.078],[.357,.075,red],[.401,.043,red],[.428,.031,nickel]],14,dark);
  g.box(-.034,.106,-.011,.011,.425,.447,red);
  g.box(-.034,.067,-.013,.013,.456,.471,dark);
  g.plane(-.031,.031,-.075,.133,.292,white);
  g.tube([.038,.03,.401],[.109,.032,.333],.011,gasket);
  g.tube([.109,.032,.333],[.097,.031,.091],.011,gasket);
  g.box(-.109,.104,.07,.104,0,.578,ash);
  g.box(-.11,-.095,-.053,.074,0,.578,ash);
  g.box(.091,.106,-.053,.074,0,.578,ash);
}
const red=paint(0xc73531),steel=paint(0x3a393b,SATIN);
export function services(g,it,w,d,h){
  if(it.style==="northBinders")binders(g,w,d,h);
  if(it.style==="northLocker")locker(g,w,d,h);
  if(it.style==="northFire")extinguisher(g);
  if(it.style==="northSignal"){
    g.box(-.054,.054,-.011,.029,0,.279,white);
    g.box(-.041,.041,-.013,-.011,.024,.125,red);
    g.tube([0,-.01,.217],[0,-.056,.217],.043,red,red,14);
    g.tube([0,-.059,.217],[0,-.061,.217],.026,red,sunny[2],14);
  }
}
