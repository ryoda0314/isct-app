// Fittings of the exposed kitchen ceiling. IMG_0723 at 528–531 s,
// IMG_1063 at .08, .825, 1.758. The two ends of the left return and
// the rear diffuser also project into the view along the counter.
import { paint, ALLOY } from "./campus3dTakiSpace.js";
const beam=paint(0xf4f3ef),silver=paint(0xb8b9b8,ALLOY),foil=paint(0xd1d1cb,ALLOY);
const tin=paint(0xa5a6a6,ALLOY),rim=paint(0xd2d2ce),face=paint(0xe9e9e2);
const wire=paint(0x858481,ALLOY),dark=paint(0x313135),gap=paint(0x645f58);

function diffuser(g){
  g.box(-.238,.238,-.26,.26,.206,.321,foil);
  g.tube([0,0,.218],[0,0,.047],.163,tin);
  for(const i of [-1,1]){
    g.tube([i*.223,-.177,.309],[i*.223,-.177,.645],.006,wire);
    g.box(i*.211-.011,i*.211+.011,-.26,.26,.201,.317,silver);
  }
  // Circular stepped vanes visible from below.
  g.turn(0,0,[[.103,.169],[.059,.251,rim],[.043,.316,beam],[.026,.31,face],
    [.026,.274,face],[.065,.252,gap],[.065,.224,wire],[.019,.215,rim],
    [.019,.193,face],[.048,.177,gap],[.048,.149,wire],[0,.122,rim],[0,.005,face]],24);
}

function spiral(g,x,y,z,l,r,angle,sleeve=false){
  const a=g.at(x,y,z,angle),al=sleeve?foil:silver;
  a.tube([0,0,0],[l,0,0],r,al,tin,12);
  const steps=Math.max(2,Math.round(l/.172));
  for(let j=0;j<steps;j++){
    const p=l*(j+.17)/steps,ring=j%6===0;
    a.tube([p,0,0],[p+(ring?.028:.007),0,0],r+(ring?.005:.002),ring?wire:tin,null,10);
    if(ring && p>.12)a.tube([p,0,r],[p,0,3.197-z],.005,wire);
  }
}
function bend(g,x,y,z,r,angle){
  const p=g.at(x,y,z,angle);
  for(let k=0;k<6;k++){
    const t=k*Math.PI/12;
    const at=a=>[.17*Math.cos(a),.17*Math.sin(a),0];
    p.tube(at(t-.044),at(t+Math.PI/12+.044),r,k%2?tin:silver,null,12);
  }
}

export function kitchenCeiling(g,lightLine){
  // White downstand beams are transverse to the long side of the island.
  // The strips are tucked behind them, with an open bay over the sink.
  const local=g.at(0,0,0,Math.PI/2);
  for(const x of [29.49,31.633,33.766]){
    g.box(x-.126,x+.126,20.448,27.168,2.987,3.201,beam);
    lightLine(local,20.64,26.947,-x-.293,3.101,3.198);
  }
  const z=2.817,quarter=Math.PI/2;
  spiral(g,30.923,22.545,z,2.677,.101,quarter);
  spiral(g,31.09,25.394,z,2.622,.098,0);
  spiral(g,33.88,22.64,z,2.605,.094,quarter);
  bend(g,31.093,25.224,z,.101,quarter);
  bend(g,33.71,25.224,z,.098,0);
  spiral(g,28.63,22.614,2.773,3.765,.13,0,true);
  bend(g,28.63,22.784,2.773,.13,Math.PI);
  spiral(g,28.46,22.784,2.774,1.193,.121,quarter,true);
  spiral(g,32.643,22.606,2.866,1.328,.109,quarter);
  g.box(32.362,32.935,20.438,22.667,2.548,2.902,tin);
  for(const y of [20.966,21.322,22.447]){
    g.box(32.352,32.945,y-.018,y+.018,2.535,2.916,silver);
    for(const x of [32.4,32.887])g.tube([x,y,2.553],[x,y,3.19],.005,wire);
  }
  g.box(32.455,32.766,21.426,21.725,2.9,3.2,tin);
  diffuser(g.at(28.54,23.983,2.557));
  diffuser(g.at(32.67,23.899,2.613));
  // Dark square outlet and twin suspension pins between the diffusers.
  const p=g.at(30.855,23.926,2.567);
  p.box(-.19,.19,-.188,.188,.022,.233,dark);
  p.box(-.198,.198,-.197,.197,.009,.027,rim);
  p.box(-.144,.144,-.14,.14,0,.014,gap);
  for(const s of [-1,1])p.tube([s*.134,-.095,.23],[s*.134,-.095,.63],.005,wire);
}
