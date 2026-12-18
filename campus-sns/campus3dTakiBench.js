// Built-in bench in three mitred runs, with free pieces standing in
// front of it. Real positions live in the floor adapter, and also drive
// walking and sitting. Compare IMG_1462 03.94, 07.90, 14.63, 31.04
// and 36.27 s, including the stepped end grain and whiteboard feet.
import { plazaAB, plazaSpace, paint, LCD, ALLOY, BOARD } from "./campus3dTakiSpace.js";
import { black, steel, rubber, white } from "./campus3dTakiJoinery.js";
import { wheel } from "./campus3dTakiLanding.js";

const veneer=paint(0xefdcb0,BOARD),birch=paint(0xefdcb0,56);
const maple=paint(0xe4bd85,BOARD),grain=paint(0xc1905e,BOARD);
const side=paint(0xb88b5f,BOARD),recess=paint(0x87623d),kicker=paint(0x604734);
const shell=paint(0xe9eef4),coat=paint(0xd9dfe7),ink=paint(0x17171c);
const blackBrown=paint(0x1b1b20),bevel=paint(0x302f30),ivory=paint(0xfffffe);
const rim=paint(0xe0d7bd),alum=paint(0xc8c7c6,ALLOY),blue=paint(0x3a68ab);
const acrylic=paint(0xcbd3d6,LCD);

const mix=([x,y],[u,v],t)=>[x+t*(u-x),y+t*(v-y)];
function boards(g,r,section,h){
  // The profile flares at the ends. Move both sides of a joint along
  // the SAME mitre to keep all five courses continuous at either turn.
  function course(k,end){
    const a=mix(r[0],r[3],k),d=mix(r[3],r[0],k);
    const b=mix(r[1],r[2],k),c=mix(r[2],r[1],k);
    if(section===0)for(const p of [a,d]){p[0]-=end;p[1]-=.316*end;}
    if(section===2)for(const p of [b,c]){p[0]-=end;p[1]-=.626*end;}
    return [a,b,c,d];
  }
  function block(out,z0,z1,colour,cap){
    if(cap)g.face(...out.map(p=>[...p,z1]),g.up,cap);
    g.face(...out.slice().reverse().map(p=>[...p,z0]),g.down,recess);
    for(let j=0;j<4;j++){
      if((j===1 && section!==2) || (j===3 && section!==0))continue;
      const a=out[j],b=out[(j+1)%4];
      const x=b[0]-a[0],y=b[1]-a[1],len=Math.hypot(x,y);
      const tone=j%2 && colour===maple?grain:colour;
      g.face([...a,z0],[...b,z0],[...b,z1],[...a,z1],[y/len,-x/len,0],tone);
    }
  }
  block(course(.142,.336),.002,.044,kicker);
  for(let i=0;i<5;i++){
    const n=4-i,step=n*.071;
    const z=h-.074*n,lower=z-.025;
    const strip=course(.019*n,step);
    block(course(.019*n+.061,step+.035),lower-.049,lower,side);
    block(strip,lower,z,maple,i===4?(section===1?birch:veneer):maple);
  }
}

// Circular lacquer top, thin black shaft, shallow turned base plate.
// Fit across opposite viewpoints gives Ø454 / 402 mm, height 622 mm.
function roundTable(g,h){
  g.turn(0,0,[[.003,.181],[.008,.2,rubber],[.023,.201,ink],[.031,.197,bevel],
    [.038,.044,blackBrown],[.045,.032,ink],[.054,.024,bevel],
    [h-.048,.024,ink],[h-.042,.058,blackBrown],[h-.031,.077,ink],
    [h-.025,.077,blackBrown],[h-.025,.222,rim],[h-.022,.227,rim],
    [h-.003,.227,white],[h,.223,ivory]],28,ivory);
}

function support(g,x,s){
  // A folded strip with a short straight tail above the caster.
  const v=[s*.275,.114],b=[s*.016,.592];
  const l=Math.hypot(v[0]-b[0],v[1]-b[1]);
  const d=(v[0]-b[0])/l,e=(v[1]-b[1])/l;
  const pt=(side,y,z,k)=>[x+.019*side,y+.012*e*k,z-.012*d*k];
  for(const j of [-1,1]){
    const a=pt(j,...b,1),u=pt(j,...b,-1),c=pt(j,...v,-1),q=pt(j,...v,1);
    g.face(a,u,c,q,[j,0,0],shell);
    if(j===-1)g.face(q,a,pt(1,...b,1),pt(1,...v,1),[0,-e,d],coat);
    if(j===1)g.face(c,u,pt(-1,...b,-1),pt(-1,...v,-1),[0,e,-d],coat);
  }
  const y=.278*s;
  g.tube([x,s*.259,.145],[x,y,.101],.0175,coat,null,6);
  g.box(x-.018,x+.018,y-.012,y+.012,.053,.115,shell);
  wheel(g,x,y,1.1+9*x+2*s);
}

function pen(g,x,tone,i) {
  const y=-.042-i*.023,z=.561;
  g.tube([x,y,z],[x+.107,y,z],.009,white,tone,7);
  g.tube([x+.102,y,z],[x+.128,y,z],.011,tone,tone,7);
  g.tube([x+.012,y,z],[x+.037,y,z],.0096,tone,null,7);
}
function screen(g,h,it,M){
  // Diagonal screen at 27.9 s: four independent wheels, a narrow tray
  // on one side of the lower rail and no horizontal bar at floor level.
  const p=it.position%2?g.at(0,0,0,Math.PI):g;
  for(const s of [-1,1]){
    const x=.45*s;
    p.box(x-.011,x+.011,-.013,.013,.49,h,shell);
    p.box(x-.005,x+.005,-.014,-.013,.531,h-.011,coat);
    p.box(x-.011,x+.011,.013,.016,.542,.622,white);
    for(const t of [-1,1])support(p,.366*s,t);
    for(const z of [.514,.553,.591,h-.023]){
      p.tube([x,0,z],[x+.012*s,0,z],.005,steel,black,6);
    }
  }
  p.box(-.44,.44,-.012,.012,h-.017,h,shell);
  p.box(-.44,.44,-.013,.013,.529,.616,shell);
  p.box(-.436,.436,-.012,.012,.524,.53,coat);
  p.box(-.39,.39,-.019,.019,.52,.608,white);
  p.box(-.328,.328,-.086,-.017,.543,.552,alum);
  p.box(-.329,.329,-.085,-.079,.551,.562,coat);
  const pts=[[-.44,0,.614],[.44,0,.614],[.44,0,h-.016],[-.44,0,h-.016]];
  M.glassy.quad(pts.map(p.pt),p.world([0,-1,0]),acrylic);
  if(it.position!==6){
    const x=.111+.047*(it.position%3);
    p.box(x-.058,x+.058,-.076,-.025,.552,.568,black);
    p.box(x-.056,x+.056,-.075,-.026,.568,.585,blue);
    pen(p,-.13,blue,0);pen(p,-.059,paint(0xce3746),1);
    pen(p,-.306,ink,1);
  }
}

export function benchFitting(M,it,r,z0,z1){
  if(it.style==="gardenBench" && r.length===4){
    boards(plazaSpace(M.m,z0),r.map(plazaAB),it.section,z1-z0);
    return true;
  }
  if(it.style==="gardenTable" && r.length===20){
    const a=plazaAB(r[0]),b=plazaAB(r[10]);
    roundTable(plazaSpace(M.m,z0,mix(a,b,.5)),z1-z0);
    return true;
  }
  return false;
}
export const benchFittings={gardenScreen:screen};
