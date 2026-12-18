// The three dark folding chairs in front of the long B1 bookcase.
// 1462 at 231.94, 238.35 and 239.34 gives the front, side and rear.
// Each profiled part is a plank. The openings in the arms are empty.
import { paint, ASH, BOARD, ALLOY } from "./campus3dTakiSpace.js";
import { rounded } from "./campus3dTakiJoinery.js";

const walnut=paint(0x664936,BOARD),dark=paint(0x543828,ASH),edge=paint(0x4d372c);
const middle=paint(0x825f40,BOARD),grain=paint(0x74503a,BOARD),underside=paint(0x402c24);
const leg=paint(0xc6c2b6,ALLOY),shine=paint(0xf0ebe6,ALLOY),metal=paint(0x8a887e,ALLOY);
const top=paint(0xdec385,BOARD);

function plank(g,l,r,profile,color,sides=edge){
  const left=profile.map(([y,z])=>[l,y,z]),right=profile.map(([y,z])=>[r,y,z]);
  const sign=Math.sign(profile.reduce((sum,[a,b],i)=>{
    const [c,d]=profile[(i+1)%4];
    return sum+a*d-b*c;
  },0));
  g.face(...left,[-1,0,0],sides);
  g.face(...right,[1,0,0],sides);
  for(let i=0;i<4;i++){
    const j=(i+1)%4,dy=profile[j][0]-profile[i][0],dz=profile[j][1]-profile[i][1];
    const inv=sign/Math.hypot(dy,dz);
    g.face(left[i],right[i],right[j],left[j],[0,inv*dz,-inv*dy],color);
  }
}

function walnutChair(g){
  for(const s of [-1,1]){
    const leg=(x,t,q,col)=>plank(g,s*x-t,s*x+t,q,col||edge,dark);
    // Crossed feet. The two planks are just offset across the width.
    leg(.269,.014,[[-.124,.332],[-.016,.299],[.331,.006],[.282,.003]]);
    leg(.239,.014,[[-.33,.002],[-.292,.003],[.059,.314],[-.054,.286]]);
    leg(.27,.011,[[-.117,.294],[-.038,.3],[-.203,.523],[-.227,.533]],walnut);
    leg(.27,.011,[[-.227,.533],[-.203,.523],[-.271,.645],[-.356,.722]],walnut);
    g.tube([.225*s,-.058,.30],[.283*s,-.058,.30],.0064,edge,walnut,6);
  }
  // Three boards, with a wider and lighter one in the centre. The edge
  // is slightly higher under the knees than where it meets the back.
  for(const [a,b,c] of [[-.268,-.129,grain],[-.125,.125,middle],[.129,.268,grain]]){
    plank(g,a,b,[[-.114,.284],[.322,.367],[.328,.391],[-.114,.308]],c);
  }
  plank(g,-.271,.271,[[.32,.366],[.344,.374],[.348,.391],[.325,.394]],walnut);
  plank(g,-.27,.27,[[-.116,.282],[-.071,.292],[-.071,.314],[-.116,.306]],underside);
  plank(g,-.124,.124,[[-.069,.31],[-.036,.32],[-.291,.668],[-.322,.657]],walnut);
  plank(g,-.282,.282,[[-.3,.634],[-.273,.646],[-.331,.724],[-.358,.723]],dark);
}

// Narrow folded metal frame running continuously under the maple top.
function chromeLow(g,h,it){
  const x=it.variant?.308:.30,y=it.variant?.306:.60;
  rounded(g,2*x,2*y,.016,h-.021,.02,leg,metal,3);
  rounded(g,2*x-.012,2*y-.012,.013,h-.009,.009,top,leg,2);
  for(const s of [-1,1]){
    g.box(-x+.015,x-.015,s*y-.001,s*y+.001,h-.008,h-.004,shine);
    g.box(s*x-.001,s*x+.001,-y+.015,y-.015,h-.009,h-.004,shine);
    for(const t of [-1,1]){
      const p=g.at(s*(x-.018),t*(y-.018));
      p.box(-.014,.014,-.014,.014,.007,h-.016,leg);
      p.box(-.014,.014,-.014,.014,0,.009,metal);
      p.box(-.016,-.012,-.014,.014,.009,h-.018,shine);
      p.box(.013,.015,-.012,.012,.012,h-.019,metal);
      p.box(-.012,-.004,.014,.015,.01,h-.015,shine);
    }
  }
}
export const walnutFittings={walnut:walnutChair,chromeLow};
