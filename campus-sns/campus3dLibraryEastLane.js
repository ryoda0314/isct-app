// Walk between the library and the museum. The back edge of the second
// bed, including the end of the drain, disappears behind the stair.
import { objectFrame } from "./campus3dJoinery.js";
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { borders } from "./campus3dLibraryEastPlan.js";
import { paint,LINO } from "./campus3dLibraryFinish.js";
import { crown,foliage } from "./campus3dLibraryBrush.js";

const flag=paint(0x7c756f,LINO),stone=paint(0x635c51,188),side=paint(0x49413c,188);
const dark=paint(0x282729,188),soil=paint(0x493729,188),deck=paint(0x786d61,188);
const steel=paint(0x7b7a76,188),recess=paint(0x242832,188),bulb=paint(0xebe5c3,188);

function post(g,t,b){
  g.turn(t,b,[[.018,.074],[.051,.074,dark],[.061,.053,steel],
    [.267,.053,dark],[.282,.059,steel],[.363,.055,recess],[.396,.055,steel],
    [.419,.058,dark]],9,steel);
  g.box(t-.028,t+.028,b-.057,b-.052,.302,.354,bulb);
  g.box(t-.028,t+.028,b+.052,b+.057,.302,.354,bulb);
}
function kerb(g,x,a,b) {
  g.box(x-.109,x+.067,a,b,.007,.312,side);
  const count=Math.ceil((b-a)/1.19);
  for(let j=0;j<count;j++){
    const y=a+(b-a)*j/count;
    g.box(x-.111,x+.071,y+.003,y+(b-a)/count-.003,.307,.328,stone);
  }
}
function runnel(g,a,b) {
  // Paired precast covers separated by a small lifting slot.
  const count=Math.ceil((b-a)/.689);
  g.box(54.381,54.741,a,b,.017,.034,dark);
  for(let j=0;j<count;j++){
    const y=a+(b-a)*j/count,d=(b-a)/count;
    const c=j%3===1?deck:steel;
    g.box(54.386,54.736,y+.002,y+d-.004,.026,.039,c);
    g.box(54.507,54.611,y+.023,y+.04,.039,.041,recess);
  }
}
function ground(g,line){
  const center=line.reduce(([x,y],p)=>[x+p[0]/line.length,y+p[1]/line.length],[0,0]);
  for(const [i,p] of line.entries()){
    const q=line[(i+1)%line.length],z=.088;
    for(const t of [center,p,q])g.m.vert(...g.pt([...t,z]),g.up,soil);
    const r=Math.hypot(p[0]-q[0],p[1]-q[1]);
    g.face([...p,.011],[...q,.011],[...q,z],[...p,z],
      [(q[1]-p[1])/r,(p[0]-q[0])/r,0],side);
  }
}

// Round basal foliage with broad leaves, visible below the trimmed
// branches. Brighter blades and ochre flower heads at the corners.
export function tuft(g,rnd,t,b,z,size,bloom=false){
  const tau=6.283185;
  for(let j=0;j<12;j++){
    const a=j*2.39+tau*rnd()*.109,r=size*(.563+.489*rnd());
    const u=Math.cos(a),v=Math.sin(a),h=r*(.428+.462*rnd());
    const p=(s,d,k)=>[t+r*(u*s-v*d),b+r*(v*s+u*d),z+h*k];
    const arm=p(.346,0,.847);
    const end=p(1,0,.662),mid=p(.649,0,1.05);
    const c=foliage([0,4,2,3][j%4],.734+rnd()*.487);
    g.face(p(0,-.027,-.068),arm,arm,p(0,.027,-.068),[-u,-v,.081],c);
    for(const s of [-1,1]){
      const a=p(.482,s*.226,.93),b=p(.745,s*.206,.879);
      const n=[.217*u-.294*v*s,.217*v+.294*u*s,.931];
      g.face(arm,a,b,mid,n,c);
      g.face(mid,b,end,end,n,c);
    }
  }
  if(!bloom)return;
  for(let j=0;j<4;j++) {
    const tip=[t+(rnd()-.5)*.19,b+(rnd()-.5)*.19,z+.324+.161*rnd()];
    g.tube([t,b,z],tip,.0034,stone,null,3);
    for(let k=0;k<4;k++){
      const [x,y,h]=tip,d=.029*Math.cos(k*1.57),e=.029*Math.sin(k*1.57);
      g.turn(x+d,y+e,[[h-.024,.002],[h,.018,deck],[h+.013,.009,paint(0xe5ae2f,188)]],5,bulb);
    }
  }
}

export function eastLane(m,rnd){
  const g=objectFrame(m,34.15,A.origin,A.angle);
  const paved=(a,b,c,d)=>g.face([a,c,.023],[b,c,.023],[b,d,.023],[a,d,.023],g.up,flag);
  paved(46.162,55.693,24.713,38.713);
  paved(44.582,46.162,34.204,36.404);
  for(const line of borders)ground(g,line);
  kerb(g,54.122,22.994,26.717);
  kerb(g,54.122,29.768,37.731);
  runnel(g,23.728,37.823);
  // The drain is continuous through the break in the hedge.
  for(const y of [26.703,29.796])for(let j=0;j<22;j++){
    const t=49.772+.204*j;
    g.box(t,t+.19,y-.04,y+.04,.02,.051,stone);
  }
  const low=(t,b,h,tone,w=.56,d=.581)=>crown(g,rnd,t,b,.066,w,d,h,tone,false,.019);
  for(let k=0;k<9;k++){
    const t=46.965+.818*k,b=24.962+Math.min(1.268,k*.214);
    low(t,b,.462+.066*rnd(),[2,2,4,0,2,1,4,0,3][k],.629,k<2?.484:.556);
    if(k<3)continue;
    low(t,b-.823,.501+.037*rnd(),k%4);
    if(k>4)low(t,b-1.607,.472+.087*rnd(),1+k%3);
    if(k>6)low(t,b-2.531,.442+.064*rnd(),4);
  }
  for(let j=0;j<10;j++)for(let k=0;k<4;k++){
    const b=30.336+.754*j,t=50.941+.824*k;
    const u=.419+.172*Math.sin(b*.531+t*.294)+.084*k;
    const tone=[2,3,3,4,0,2,1,5,4,4,2][(j*11+k*7+j)%11];
    low(t,b,Math.max(.403,u*.751+.163+.039*rnd()),tone,.548,.547);
  }
  for(let j=0;j<23;j++){
    const t=50.126+3.871*rnd();
    const b=j%2?26.485+.107*rnd():29.895+.186*rnd();
    tuft(g,rnd,t,b,.068,.177+.121*rnd(),j===6 || j===15);
  }
  for(const [t,b] of [[48.8,26.299],[50.317,26.61],[50.61,29.847]])
    post(g,t,b);
}
