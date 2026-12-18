// South side of Circle 1, across the lane from the north arcade.
// The lift landing is a through opening. Its leaves and the indicators
// move with the car in campus3dLift. Only the external preview (no
// floors, no lift layer) has stationary leaves.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { storeColor } from "./campus3dSouthStoreMaterials.js";

const paint=v=>storeColor(v,126),metal=v=>storeColor(v,125);
const grey=paint(0xcbc6c0),porcelain=paint(0xf0ede9),edge=paint(0x6e6864);
const silver=metal(0xc5c9ca),zinc=metal(0x9a9c9a),carbon=metal(0x494646);
const lamp=paint(0xfffcef),glass=storeColor(0x767879,108);
const origin=(m,z)=>objectFrame(m,z+.09,[0,0],storeAngle);

function label(F,n){
  const a=-133.963,ink=paint(0x272321);
  const line=(x0,x1,z0,z1)=>F.box(85.117,85.123,a+x0,a+x1,1.754+z0,1.754+z1,ink);
  if(n===1){
    line(.005,.027,0,.185);
    line(-.025,.008,.146,.17);
  }else{
    line(-.048,.048,.161,.185);
    if(n!==4){line(-.048,.048,0,.023);line(.026,.048,.086,.181);}
    if(n===4)line(-.048,-.026,.073,.181);
    const x=n===2?-.048:.026;
    line(x,x+.022,0,n===4?.18:.093);
    line(-.048,.048,.075,.098);
  }
  F.box(85.116,85.125,a-.061,a+.062,1.535,1.663,ink);
  for(const d of [-.027,0,.027]){
    F.box(85.125,85.128,a+d-.009,a+d+.009,1.563,1.614,porcelain);
    F.box(85.125,85.128,a+d-.008,a+d+.008,1.619,1.635,porcelain);
  }
}

export function circleShaft(m,z0,live){
  const F=origin(m,z0);
  const x0=81.497,x1=85.114,y0=-134.603,y1=-131.994;
  const lo=-133.751,hi=-132.849;
  F.box(x0,x0+.148,y0,y1,-.249,16.579,porcelain);
  F.box(x0+.148,85.001,y0,y0+.159,-.249,16.579,porcelain);
  F.box(x0+.148,85.001,y1-.144,y1,-.249,16.579,porcelain);
  F.box(84.899,x1,y0,lo,-.149,16.579,porcelain);
  F.box(84.899,x1,hi,y1,-.149,16.579,porcelain);
  for(let k=0;k<4;k++){
    const G=F.at(0,0,4*k);
    G.box(84.899,x1,lo,hi,2.1,k===3?4.579:4,porcelain);
    for(const y of [lo,hi]){
      const side=y===lo?-1:1;
      G.box(84.762,85.119,y-.015+side*.012,y+.015+side*.012,0,2.116,zinc);
      G.box(85.118,85.128,y-.022+side*.02,y+.022+side*.02,.001,2.133,silver);
    }
    G.box(84.768,85.128,lo-.04,hi+.04,2.086,2.126,silver);
    G.box(84.731,85.119,lo-.039,hi+.039,-.062,.003,zinc);
    for(const x of [84.794,84.832])G.box(x,x+.014,lo,hi,.002,.005,carbon);
    if(!live){
      for(const y of [lo,(lo+hi)/2])G.box(84.689,84.748,y+.002,y+.45,.002,2.097,paint(0xc67346));
      G.box(85.119,85.132,-132.644,-132.496,.674,1.68,zinc);
    }
    label(G,k+1);
  }
  F.box(x0,85.006,y0,y1,16.281,16.58,grey);
  F.box(x0,x0+.15,y0,y1,16.566,17.481,porcelain);
  F.box(x0+.15,85.004,y0,y0+.174,16.566,17.481,porcelain);
  // Drainage channel in front of the landing.
  F.box(85.349,85.472,-134.482,-131.984,-.053,.004,carbon);
  for(let j=0;j<51;j++){
    const y=-134.473+.0488*j;
    F.box(85.351,85.471,y,y+.018,.003,.007,carbon);
  }
}

function corridorWindow(F,x){
  const a=x-.904,b=x+.904,low=.984,top=2.432;
  F.box(a-.037,b+.041,-130.951,-130.85,low-.048,low+.019,zinc);
  F.box(a,b,-130.907,-130.853,top-.046,top+.006,zinc);
  for(const t of [a,x,b])F.box(t-.024,t+.024,-130.916,-130.821,low,top,silver);
  for(const [left,right] of [[a,x],[x,b]]){
    const y=left===a?-130.878:-130.851;
    F.box(left+.026,right-.026,y-.007,y+.007,low+.019,top-.046,glass);
    for(const t of [left+.029,right-.032])
      F.box(t-.007,t+.007,y-.012,y+.008,low+.019,top-.04,carbon);
    F.box(left+.023,right-.023,y-.012,y+.008,low+.019,low+.057,carbon);
  }
}

export function circlePiloti(m,z0){
  const F=origin(m,z0);
  // The two openings can be seen over the handrail, with a pipe and
  // a small service hatch further out in the street view of the booth.
  const wall=(a,b,h=0,k=3.556)=>F.box(a,b,-130.837,-130.803,h-.021,k,porcelain);
  let end=84.913;
  for(const x of [89.5,93.5]){
    wall(end,x-.904);wall(x-.904,x+.904,0,.985);wall(x-.904,x+.904,2.432);
    corridorWindow(F,x);
    end=x+.904;
    F.tube([x,-130.831,2.751],[x,-131.011,2.751],.059,carbon,carbon,8);
    F.tube([x,-131.011,2.619],[x,-131.011,2.759],.097,carbon,carbon,9);
    F.tube([x,-131.011,2.634],[x,-131.011,2.604],.078,lamp,lamp,9);
  }
  wall(end,97.359);
  F.box(95.561,96.273,-130.855,-130.823,.941,1.807,zinc);
  F.box(95.599,96.238,-130.862,-130.854,.977,1.77,edge);
  F.box(95.668,95.697,-130.889,-130.86,1.312,1.434,carbon);
  for(const x of [86.471,91.504,95.705])F.box(x-.044,x+.044,-130.888,-130.834,.354,.456,silver);
  F.box(84.983,97.416,-130.861,-130.821,-.07,.058,edge);
  // Suspended soffit over the level passage, kept off the opening
  // over the stairs so that the headroom agrees with the floor mesh.
  F.box(85.118,98.226,-133.144,-130.83,3.056,3.564,grey);
  F.box(93.552,98.227,-134.427,-133.141,3.056,3.563,grey);
  for(let i=0;i<15;i++){
    const x=85.173+i*.91;
    F.box(x,x+.009,-133.136,-130.857,3.051,3.059,edge);
  }
  F.box(85.123,98.218,-131.979,-131.967,3.051,3.061,edge);
  for(const x of [86.121,88.781,91.441,94.101,96.761]){
    F.tube([x,-131.952,3.072],[x,-131.952,3.034],.128,zinc,zinc,12);
    F.tube([x,-131.952,3.035],[x,-131.952,3.029],.103,lamp,lamp,12);
  }
}

export function circleExtinguisher(m,zf){
  const F=origin(m,zf-.09).at(85.841,-134.479);
  const red=paint(0xbb3726),cream=paint(0xfdf5da);
  F.tube([0,0,-.028],[0,0,.034],.086,carbon,carbon,10);
  F.tube([0,0,.032],[0,0,.398],.071,red,red,12);
  F.tube([0,0,.169],[0,0,.288],.072,cream,cream,12);
  F.tube([0,0,.398],[0,0,.443],.044,red,red,9);
  F.tube([0,0,.443],[0,0,.485],.023,zinc,zinc,8);
  F.tube([0,-.086,.467],[0,.065,.472],.013,red,red,6);
  F.tube([0,-.091,.511],[0,.065,.493],.012,carbon,carbon,6);
  F.tube([0,.065,.476],[.01,.092,.383],.014,carbon,null,6);
  F.tube([.01,.092,.383],[.01,.069,.092],.014,carbon,carbon,6);
  F.box(-.099,.103,-.09,-.081,.579,.735,cream);
  F.box(-.092,.096,-.081,-.079,.641,.731,red);
  for(const t of [-.057,-.009,.039])F.box(t,t+.024,-.079,-.074,.673,.711,cream);
}


