// South 3 entrance 1. In s3ent1-3 the information post is between
// the upper end of the ramp and the north side of the outer door.
// s3ent1-1 looks the other way across the two tiled steps.
import { threeDoor, threeLanding, eastMachine } from "./campus3dSouthThreePlan.js";
import { storeColor } from "./campus3dSouthStoreMaterials.js";
import { condenserFan } from "./campus3dSouthWorkshopServices.js";
import { southPipe } from "./campus3dSouthPipe.js";

const stone=c=>storeColor(c,123),clay=c=>storeColor(c,124);
const metal=c=>storeColor(c,125),paint=c=>storeColor(c,126);
const coping=stone(0xc4c1b6),baseWall=stone(0x8a877e),innerWall=stone(0x645e51);
const silver=metal(0xc7c7c1),rib=metal(0x979d9d),cap=metal(0xd8dbdb);
const tile=clay(0xddd2cb),white=paint(0xedece0),blue=paint(0x2a5686);
const grate=metal(0x51565a),dark=paint(0x393935);
const {mid}=threeDoor;
const {start,end,axis,width,lip,left,right,base,top}=threeLanding;
const inner=axis-width/2,outer=axis+width/2;
const length=start-end,h0=base-top;
const rise=t=>h0*Math.max(0,Math.min(1,(t-end)/length));

function rail(G,x,isOuter){
  const a=start,b=isOuter?right+.023:end;
  const first=h0+.042,hinge=.044;
  const l=x-.055,r=x+.055;
  const z=rise;
  const n=[0,-h0/length,1];
  G.face([l,end,hinge],[r,end,hinge],[r,a,first],[l,a,first],n,coping);
  for(const [u,d] of [[l,-1],[r,1]]){
    G.face([u,a,-.624],[u,end,-.624],[u,end,hinge],[u,a,first],[d,0,0],baseWall);
  }
  G.box(l,r,a-.008,a,-.636,first,coping);
  if(isOuter)G.box(l,r,b,end,-.031,hinge,coping);
  // Nine visible feet on the street side, with a shorter first
  // interval. Interpolate the partly hidden feet behind the first rail.
  const offsets=isOuter?[.214,1.004,2.031,2.996,3.922,4.758,5.535,6.318,7.089]:
    [.214,1.18,2.221,3.231,4.241,5.216,6.017];
  for(const offset of offsets){
    const t=start-offset,h=z(t);
    G.tube([x,t,h+.026],[x,t,h+.841],.017,silver,null,9);
    G.tube([x,t,h+.039],[x,t,h+.056],.045,rib,cap,9);
  }
  const tube=[[x,start+.022,h0+.731],[x,start+.022,h0+.855],[x,end,.855]];
  if(isOuter)tube.push([x,b,.855]);
  southPipe(G,tube,.022,cap,.059,13);
  if(!isOuter)G.tube([x,end,.035],[x,end,.856],.022,silver,cap,9);
}

function eastSlope(G){
  const n=[0,-h0/length,1],u=.004,v=h0+.005;
  G.face([inner,end,u],[outer,end,u],[outer,start,v],[inner,start,v],n,clay(0xb5aca1));
  for(const x of [inner,outer])rail(G,x,x===outer);
  G.box(lip,outer+.056,right,end,-.426,.004,tile);
  G.box(lip,outer+.065,right-.005,right+.049,-.363,.04,clay(0xe0ded1));
  G.box(lip,outer+.026,right+.004,right+.037,.039,.061,coping);
  // Narrow drain, round inspection cover and plinth. The drain is
  // continuous under the service unit and never spans the walking lane.
  G.box(72.187,inner-.05,end,start,-.604,-.412,coping);
  G.box(inner-.196,inner-.081,end,start,-.413,-.407,grate);
  for(let i=0;i<116;i++){
    const t=end+i*length/116;
    G.face([inner-.191,t,-.404],[inner-.083,t,-.404],[inner-.083,t+.01,-.404],
      [inner-.191,t+.01,-.404],[0,0,1],rib);
  }
  G.tube([72.539,-169.883,-.413],[72.539,-169.883,-.404],.207,rib,dark,23);
  G.tube([72.539,-169.883,-.405],[72.539,-169.883,-.402],.186,grate,grate,23);
  // The low point at the grate is separate from the top of the ramp.
  const {x,y,w,d,z,h}=eastMachine;
  const A=G.at(x,y,z-.3,Math.PI/2);
  A.box(-w/2,w/2,-d+.019,-.179,.002,h,white);
  A.box(-w/2+.013,w/2-.012,-d+.012,-.173,h-.04,h+.008,cap);
  A.box(.185,.361,-d+.012,-d+.026,.034,h-.029,cap);
  A.plane(.207,.335,-d+.011,h-.17,h-.089,white);
  A.plane(.226,.289,-d+.009,h-.142,h-.128,blue);
  for(const b of [-.309,.248]){
    A.box(b,b+.071,-d+.031,-.094,-.084,.014,rib);
    A.box(b-.012,b+.086,-d+.031,-.094,-.131,-.077,baseWall);
  }
  condenserFan(A.at(-.087,0),h*.483,.246);
  southPipe(A,[[.365,-.4,.166],[.521,-.38,.2],[.541,-.11,.274],[.462,-.044,.37]],.031,white,.074);
  const pipe=metal(0xcecdc0);
  southPipe(G,[[72.494,-173.064,-.389],[72.494,-173.064,.503],[72.42,-172.685,.503],
    [72.427,-172.685,.261]],.023,pipe,.073);
  southPipe(G,[[72.571,-174.838,-.396],[72.571,-174.838,.463],[72.562,-174.549,.493],
    [72.562,-174.549,1.096],[72.362,-174.549,1.128]],.041,pipe,.046);
  southPipe(G,[[72.567,-174.552,.094],[72.567,-173.291,.094],
    [72.505,-173.291,.178],[72.437,-173.064,.178]],.022,silver,.071);
  southPipe(G,[[72.182,-174.94,-.364],[72.182,-174.94,.516],
    [72.184,-173.042,.52],[72.346,-173.042,-.245]],.026,rib,.074);
}

function fence(G){
  // The returns follow the two rows of high points in 09LD4666.
  // Only the upper rail and parapet are fully visible. The recess
  // below is approximate and enclosed, with no assumed lower entrance.
  const pts=[[72.318,left-.023],[74.287,left-.023],[74.287,-185.981],
    [73.613,-186.032],[73.613,-189.381],[72.322,-189.381]];
  const enamel=metal(0xc7c9c9);
  G.box(72.075,74.294,-185.981,left,-2.79,-2.672,innerWall);
  G.box(72.074,73.62,-189.541,-185.875,-2.79,-2.672,innerWall);
  G.box(71.819,72.39,-189.541,left,-2.781,-.004,innerWall);
  for(let i=0;i<pts.length-1;i++){
    const [x,y]=pts[i],[a,b]=pts[i+1];
    const L=Math.hypot(a-x,b-y),B=G.at(x,y,0,Math.atan2(b-y,a-x));
    const depth=i===0?.022:-.239;
    const z=1.163;
    B.box(-.048,L+.05,-.105,.067,-2.795,depth,baseWall);
    B.box(-.034,L+.024,-.109,.075,depth-.037,depth+.016,coping);
    B.box(-.022,L+.021,-.024,.024,z-.028,z+.019,enamel);
    B.box(.001,L,-.02,.02,depth+.108,depth+.137,rib);
    const count=Math.max(3,Math.round(L/.111));
    for(let j=0;j<count;j++){
      const v=L*j/count,w=j%(Math.ceil(count/2))?.009:.024;
      B.box(v-w,v+w,-w,w,depth+.013,z-.014,j?enamel:cap);
    }
    if(!i){
      southPipe(B,[[.087,.139,-1.293],[.123,.144,.681],[L-.121,.144,.681],
        [L-.125,.14,-.183]],.023,cap,.114,9);
    }
  }
  // Top of the exposed descending run. The exact riser count below
  // the sill is inferred from the 2.4 m depth visible to the scanner.
  for(let i=0;i<12;i++){
    const y=-183.041-i*.265;
    const h=-.584-i*.169;
    G.box(72.354,73.547,y-.28,y+.003,-2.73,h,innerWall);
    G.box(72.354,73.547,y-.032,y+.002,h-.035,h+.006,grate);
  }
}

export function eastApron(G){
  G.box(threeDoor.x-.112,lip,left,end,-.495,.003,tile);
  G.box(71.375,inner,end-.075,end+.002,-.492,.009,coping);
  G.box(71.394,72.47,mid-2.747,mid+2.748,.003,.006,clay(0xbdb2a6));
  for(let i=0;i<2;i++){
    const y=mid-1.94+i*3.314;
    G.box(71.698,72.265,y,y+.557,.006,.009,grate);
    G.box(71.706,72.258,y+.008,y+.55,.009,.012,clay(0xb6aa9f));
  }
  // The information post stands on the raised end, on the inner side.
  G.box(72.398,72.83,-175.943,-175.477,.003,.047,coping);
  G.box(72.472,72.724,-175.88,-175.544,.044,1.356,rib);
  G.box(72.72,72.75,-175.882,-175.542,.047,1.352,metal(0x979692));
  G.box(72.453,72.765,-175.896,-175.527,1.205,1.367,blue);
  for(const h of [1.243,1.291,1.319])G.box(72.764,72.77,-175.853,-175.641,h,h+.012,white);
  eastSlope(G);
  fence(G);
}
