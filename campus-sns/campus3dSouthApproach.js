// South 2: secondary entrance, canopy and lamp on the wall of the
// vending recess. Coordinates in metres above the workshop floor datum.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { SHOP_BRICK,SHOP_LINTEL,storeColor } from "./campus3dSouthStoreMaterials.js";
import { wallLight } from "./campus3dSouthApproachPlan.js";
import { northDrinks } from "./campus3dSouthDrinks.js";
import { southPipe } from "./campus3dSouthPipe.js";

const frame=(m,g0)=>objectFrame(m,g0,[0,0],storeAngle);
const stone=v=>storeColor(v,124),metal=v=>storeColor(v,125),paint=v=>storeColor(v,126);
const render=stone(0xe7e1d6),chalk=stone(0xf1eee7),cast=stone(0xbdb7a5),rim=metal(0xbab9b0);
const vent=paint(0x605e5a),tin=paint(0xa6a49b),enamel=paint(0xcfcac2),lead=paint(0x494745);
const lens=storeColor(0xfff9dc,126);

export function storeSouthSide(m,g0){
  const G=frame(m,g0);
  G.box(77.25,97.079,-164.45,-164.145,-.241,2.677,storeColor(0x895747,SHOP_BRICK));
  G.box(77.25,97.079,-164.451,-164.145,2.677,3.66,storeColor(0xc8c3b6,SHOP_LINTEL));
  G.box(77.25,97.085,-164.46,-164.446,2.673,2.825,storeColor(0x928e86,SHOP_LINTEL));
  // Both low pipes continue into the wall. IMG_0728 47.22 and
  // IMG_1392 17.80–18.88 resolve the two collars at different heights.
  for(const [x,y,h] of [[95.65,-164.758,.615],[93.36,-164.699,.775]]){
    G.turn(x,y,[[h-.027,.071],[h-.024,.084,rim],[h+.024,.084,enamel],[h+.027,.071,rim]],12);
    southPipe(G,[[x,y,-.22],[x,y,h+.129],[x,-164.426,h+.129]],.072,enamel,.112,12);
    G.tube([x,-164.484,h+.129],[x,-164.443,h+.129],.09,tin,null,12);
  }
  const bends=[[-164.54,-.217],[-164.54,2.68],[-164.612,2.84],[-164.642,2.92],[-164.642,3.727]];
  for(let i=1;i<bends.length;i++)
    G.tube([90.308,...bends[i-1]],[90.308,...bends[i]],.054,paint(0x7c8080),null,10);
}

function floodLight(G){
  const [x,y,z]=wallLight,A=G.at(x,y,z);
  // IMG_1138 0.81–1.71. Tilted panel, two trunnions and a folded arm.
  A.box(-.091,.091,-.512,-.472,-.35,-.118,tin);
  A.box(-.083,.083,-.475,-.032,-.271,-.182,vent);
  A.box(-.072,.072,-.474,-.021,-.18,-.173,rim);
  for(const v of [-.064,.064]){
    A.tube([v,-.098,-.19],[v,.016,.032],.015,tin,null,7);
    A.tube([v,-.107,-.202],[v,.001,.03],.012,vent,null,6);
  }
  A.tube([-.154,-.008,.019],[.154,-.008,.019],.019,vent,rim,8);
  const h=v=>v*.371;
  const p=(u,v,w)=>[u,v,h(v)+w];
  const panel=(a,b,w,d,c)=>A.face(p(-w,a,d),p(-w,b,d),p(w,b,d),p(w,a,d),[0,.348,-.937],c);
  const a=-.121,b=.133,r=.136;
  panel(a,b,r,-.016,vent);
  panel(a+.014,b-.014,r-.011,-.02,lens);
  for(let i=1;i<9;i++)panel(a+i*.028,a+i*.028+.002,r-.008,-.022,tin);
  A.face(p(-r,a,.024),p(r,a,.024),p(r,b,.024),p(-r,b,.024),[0,-.348,.937],tin);
  for(const s of [-1,1]){
    const w=r*s,t=s<0?a:b;
    A.face(p(w,a,-.016),p(w,b,-.016),p(w,b,.024),p(w,a,.024),[s,0,0],rim);
    A.face(p(r,t,-.016),p(-r,t,-.016),p(-r,t,.024),p(r,t,.024),[0,s,0],tin);
  }
  // Junction box, cable loop, conduit and two clips below the bracket.
  A.box(.037,.24,-.505,-.425,-.439,-.26,tin);
  A.box(.043,.232,-.428,-.409,-.43,-.269,enamel);
  const loop=[[0,-.445,-.26],[0,-.397,-.39],[.028,-.379,-.467],
    [.079,-.401,-.49],[.111,-.451,-.478],[.111,-.455,-.435]];
  for(let i=1;i<loop.length;i++)A.tube(loop[i-1],loop[i],.006,lead,null,5);
  A.tube([.181,-.443,-.438],[.181,-.443,-1.364],.015,rim,null,8);
  for(const w of [-.72,-1.035])A.box(.143,.217,-.491,-.427,w,w+.031,vent);
}

export function northFacade(m,g0,workshop){
  const G=frame(m,g0);
  // The large panels are separated by shallow joints. The mesh behind
  // the outer face retains the original room openings on both levels.
  const a=93.339,b=101.704,Y=-170.167;
  G.box(a,b,-170.19,Y,3.57,12.199,render);
  G.box(a,b,-170.926,Y,3.538,3.569,vent);
  G.box(a,b,Y-.02,Y+.012,3.566,3.61,cast);
  G.box(94.501,100.681,-170.83,-170.758,1.18,3.555,stone(0xa9a395));
  G.box(94.49,94.54,-170.781,-170.162,1.18,3.566,cast);
  G.box(100.655,100.716,-170.79,-170.167,1.18,3.569,cast);
  G.box(100.7,workshop?100.776:101.704,-170.189,-170.165,.02,3.557,stone(0xbdbbb3));
  G.box(88.809,94.494,-170.195,-170.159,1.15,3.572,stone(0x9d9890));
  // Light-gauge wires along the bottom course of the facade.
  for(const z of [3.686,3.722,3.761])G.tube([93.386,-170.123,z],[101.295,-170.123,z],.0038,tin,null,4);
  for(let i=0;i<9;i++){
    const x=93.631+i*.939;
    G.box(x-.014,x+.014,-170.166,-170.113,3.648,3.786,tin);
    for(const z of [3.68,3.751])G.box(x-.021,x+.021,-170.117,-170.102,z,z+.013,vent);
  }
  floodLight(G);
  // Pipes in the shadow above the vending machines.
  G.tube([94.545,-170.664,3.113],[99.83,-170.664,3.113],.026,tin,null,8);
  for(let i=0;i<6;i++){
    const x=94.737+i*.957;
    G.box(x-.019,x+.019,-170.762,-170.639,3.077,3.15,vent);
  }
  for(const x of [98.056,99.767]){
    G.tube([x,-170.6,2.767],[x,-170.6,3.337],.019,tin,null,7);
    G.tube([x,-170.6,3.337],[x-.08,-170.6,3.417],.019,tin,null,7);
    G.tube([x-.08,-170.6,3.417],[x-.83,-170.6,3.417],.019,tin,null,7);
  }
}

function canopy(G){
  G.box(85.084,93.725,-170.218,-167.788,7.61,8.4,render);
  G.box(85.082,93.73,-170.19,-167.784,8.376,8.417,cast);
  G.box(85.109,93.709,-170.18,-167.953,7.591,7.618,stone(0xc7c3bc));
  G.box(85.107,93.71,-167.952,-167.932,7.586,7.618,vent);
  G.box(85.103,93.716,-167.932,-167.799,7.59,7.614,chalk);
  // Two are clearly resolved. The other two retain their survey spacing.
  for(const x of [92.1,89.97,87.864,85.855]){
    const y=-168.82;
    G.turn(x,y,[[7.454,.051],[7.498,.061,enamel],[7.597,.06,enamel]],12);
    G.tube([x,y,7.483],[x,y,7.448],.046,lens,lens,12);
  }
}

export function northPiece(m,f,g0){
  const G=frame(m,g0);
  switch(f.northPiece){
    case "pier":
      G.box(88.504,88.808,-170.185,-169.52,5.05,7.61,chalk);
      G.turn(88.839,-170.044,[[5.02,.058],[7.616,.058,tin]],12);
      for(const z of [5.576,6.504,7.414])
        G.turn(88.839,-170.044,[[z,.069],[z+.035,.069,rim]],10);
      break;
    case "landing":
      G.box(85.284,89.064,-170.217,-166.109,4.76,5.05,cast);
      G.box(85.284,89.064,-170.183,-166.109,5.05,5.055,stone(0xb4aea1));
      break;
    case "cheek":
      G.box(89.065,93.339,-170.196,-169.672,3.568,5.034,cast);
      G.box(89.065,93.35,-170.199,-169.666,5.034,5.058,stone(0x989484));
      break;
    case "canopy":canopy(G);break;
    default:northDrinks(G,f.northPiece);
  }
}

// Keep both rail segments on their collision centre lines. Two raised
// horizontal members and abutting uprights are visible over the last step.
export function northLandingGuard(m,g0){
  const G=frame(m,g0+5.05);
  const corner=85.334,y=-167.34;
  for(const [h,w,c] of [[.964,.055,rim],[.81,.028,tin],[.122,.026,vent]]){
    G.box(corner-w*.5,corner+w*.5,-170.167,y+w*.5,h-w*.5,h+w*.5,c);
    G.box(84.247,corner-.5*w,y-w*.5,y+w*.5,h-w*.5,h+w*.5,c);
  }
  const row=(x0,y0,x1,y1,n)=>{
    for(let i=0;i<n;i++){
      const x=x0+(x1-x0)*i/n,b=y0+(y1-y0)*i/n;
      const post=i%6===0,w=post ? .022:.009;
      G.box(x-w,x+w,b-w,b+w,post?-.005:.117,post ? .948:.812,post?tin:rim);
    }
  };
  row(corner,-170.154,corner,y,24);
  row(corner,y,84.246,y,9);
  G.box(84.224,84.268,y-.02,y+.02,0,.943,tin);
}
