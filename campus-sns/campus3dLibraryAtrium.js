// Furniture below the sloped skylight. The two long edges of the white
// table have different lengths. Keep the shape in the public plan as well
// so that the short end leaves the full width of the passage available.
import { objectFrame } from "./campus3dJoinery.js";
import { paint, CLEARCOAT } from "./campus3dLibraryFinish.js";
import { dark, nickel, fixtureAxes, glint, power, studyLight } from "./campus3dLibraryDesks.js";

const snow=paint(0xfffef4,CLEARCOAT),ivory=paint(0xf1eee6),apron=paint(0xd2d3cd);

function edge(g,r,z,h,col) {
  for(let j=0;j<r.length;j++){
    const a=r[j],b=r[(j+1)%r.length];
    const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y);
    g.face([...a,z],[...b,z],[...b,h],[...a,h],[y/d,-x/d,0],col);
  }
}

function tapered(m,r,z,h) {
  const g=objectFrame(m,z,r[0]);
  const p=r.map(([x,y])=>[x-r[0][0],y-r[0][1]]);
  const level=t=>p.map(q=>[...q,t]);
  g.face(...level(h),g.up,snow);
  g.face(...level(h-.05).reverse(),g.down,apron);
  edge(g,p,h-.05,h-.005,ivory);
  edge(g,p,h-.005,h,snow);
  const ca=(p[3][1])/Math.hypot(...p[3]),sa=-p[3][0]/Math.hypot(...p[3]);
  const f=g.at(0,0,0,Math.atan2(sa,ca));
  for(const [x,y] of [[.131,.287],[1.912,1.119],[.187,2.229],[1.056,2.613],[.183,4.244]]) {
    f.turn(x,y,[[0,.041],[.012,.041,dark],[.014,.049,nickel],[h-.079,.049,nickel],
      [h-.065,.067,nickel],[h-.05,.067,apron]],16);
  }
}

const ash=paint(0xe4b966,CLEARCOAT),oak=paint(0xbd9657);
const pewter=paint(0xb5b5ae),foot=paint(0x858783),wire=paint(0xe9e7dc);
const pi=Math.PI;

function leg(g,x,y,h) {
  g.box(x-.014,x+.014,y-.014,y+.014,.013,h-.027,nickel);
  g.box(x-.013,x+.013,y-.013,y+.013,0,.015,foot);
  g.box(x-.017,x+.017,y-.017,y+.017,h-.063,h-.028,glint);
}

function deskTray(g,h,w,d) {
  g.box(0,w,0,d,h-.028,h-.004,oak);
  g.box(0,w,0,d,h-.004,h,ash);
}

function square(m,r,z,h) {
  const {g,w,d}=fixtureAxes(m,r,z);
  const f=g.at(-w*.5,-d*.5);
  deskTray(f,h,w,d);
  for(const x of [.024,w-.024]){
    for(const y of [.024,d-.024])leg(f,x,y,h);
    f.box(x-.012,x+.012,.023,d-.023,h-.057,h-.027,pewter);
  }
  for(const y of [.024,d-.024])f.box(.024,w-.024,y-.012,y+.012,h-.057,h-.027,pewter);
}

function cable(g,x,y,h) {
  // The loose white lead makes a soft loop under the table. Set the
  // floor box beside the cable, clear of the ends of the chair legs.
  const path=[[.031,h-.034],[.03,.458],[.051,.291],[.117,.081],[.118,.039],
    [.098,.021],[.036,.013],[-.16,.012],[-.177,.023],[-.186,.054],
    [-.173,.095],[-.105,.269],[-.082,.364],[-.09,h-.032]];
  const v=path.map(([u,z])=>[x+u,y+.08*u,z]);
  for(let j=1;j<v.length;j++)g.tube(v[j-1],v[j],.0087,wire,null,5);
  g.turn(x-.034,y,[[.003,.068],[.006,.068,foot],[.009,.058,nickel]],10,foot);
}

function elbow(m,it,r,z,h) {
  const [a,b,,,,c]=r;
  const n=it.run||3;
  const w=Math.hypot(b[0]-a[0],b[1]-a[1])/n;
  const s=Math.sign((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
  const g=objectFrame(m,z,a,Math.atan2(b[1]-a[1],b[0]-a[0]));
  const p=(x,y)=>[x*w,y*w*s];
  const f=(x,y)=>g.at(...p(x,y));
  const corner=[[0,0],[n,0],[n,1],[1,1],[1,2],[0,2]];
  // A single flat surface with an inside corner, no breaks between
  // adjacent seats and no second side wall through either work area.
  for(const polygon of [[[0,0],[n,0],[n,1],[1,1]],[[0,0],[1,1],[1,2],[0,2]]]) {
    const ring=polygon.map(q=>p(...q));
    if(s<0)ring.reverse();
    g.face(...ring.map(q=>[...q,h]),g.up,ash);
    g.face(...ring.reverse().map(q=>[...q,h-.028]),g.down,pewter);
  }
  const loop=corner.map(q=>p(...q));
  if(s<0)loop.reverse();
  edge(g,loop,h-.028,h-.004,oak);
  edge(g,loop,h-.004,h,ash);
  const base=[[.032,.032],[n-.032,.032],[n-.032,.968],[.968,.968],[.968,1.968],[.032,1.968]];
  for(let j=0;j<base.length;j++){
    const a=p(...base[j]),b=p(...base[(j+1)%base.length]);
    leg(g,...a,h);
    g.line(...a,...b,h-.057,h-.029,.026,pewter);
  }
  // Two T lights, one for each pair of seats. Their short arms stop
  // before the corner. One socket and switch next to each stem.
  const u=it.side?1.729:2.;
  const d=it.inside?.086:.914;
  const long=f(u,d);
  studyLight(long,0,0,h,it.side?1.69:1.407);
  power(long,.113,0,h,1);
  const short=f(.897,1.).at(0,0,0,s*pi/2);
  studyLight(short,0,0,h,1.383);
  power(short,-.134,0,h,1);
  cable(g,...p(1.171,.863),h);
}

export function atriumFurniture(M,it,r,z0,z1) {
  if(it.style==="readingElbow" && r.length===6){
    elbow(M.m,it,r,z0,z1-z0);
    return true;
  }
  if((it.style==="readingSquare"||it.style==="readingPair") && r.length===4){
    square(M.m,r,z0,z1-z0);
    return true;
  }
  if(it.style==="whiteTaper" && r.length===4){
    tapered(M.m,r,z0,z1-z0);
    return true;
  }
  return false;
}
