// North elevations, viewed at IMG_1138 35.37, 36.43 and 38.31 s.
// The first four lower bays are visible in the reverse approach. Beyond
// them the repeated equipment is an estimate from the university view.
import { WHITE_METAL, POLISHED_STEEL } from "./campus3dSunMaterials.js";
import { LECTURE_RENDER } from "./campus3dSouthLectureMaterials.js";
import { tintBy } from "./campus3dEnvelope.js";
import { fiveSlabs } from "./campus3dSouthFivePlan.js";

function stack({F,A,S},x,side){
  const finish=S.color(side?0xb8b9b4:0xe1e0e3,WHITE_METAL);
  const rim=S.color(0x888a88,POLISHED_STEEL);
  // The wide pipe hangs from the steel gallery, half a metre in
  // front of the paired small pipes fixed against the wall.
  const d=side?30.372:30.971;
  const r=side?.047:.143;
  const foot=side?.378:-.532,high=side?3.243:3.917;
  A.line([x,d,foot],[x,d,high],r,finish,side?7:11);
  if(!side){
    for(let i=0;i<11;i++){
      const z=.244+i*.314;
      A.line([x,d,z],[x,d,z+.016],r+.009,rim,9);
    }
    for(const z of [.631,3.747])F.band(x-.081,x+.081,z,z+.039,30.123,d-.068,S.trim);
    return;
  }
  const xs=x+side*.176;
  A.line([x,d,3.224],[xs,d-.063,3.349],r,finish,7);
  A.line([xs,d-.063,3.349],[xs,30.08,3.349],r,finish,7);
  for(const z of [.627,2.617])F.band(x-.061,x+.061,z,z+.026,30.095,d+.023,rim);
}

function hood({F,A,S},x,z){
  const steel=S.color(0x918e81,POLISHED_STEEL);
  const d=30.254;
  A.line([x,d,z-.071],[x,d,z+.04],.092,steel,9);
  A.line([x,d,z+.046],[x,30.081,z+.046],.089,steel,9);
  F.band(x-.091,x+.091,z-.087,z-.058,d-.039,d+.087,S.dark);
}

function well({F,A,S,mesh}){
  const edge=S.color(0x858783),white=S.color(0xd4d3ca,WHITE_METAL);
  A.box(-4.06,14.617,31.896,32.104,-1.262,.393,edge);
  A.box(-4.102,-3.972,30.083,32.011,-1.24,.422,edge);
  A.box(14.466,14.638,30.073,32.033,-1.258,.389,edge);
  A.rail([14.571,30.094,.398],[14.571,32.008,.391],
    {radius:.019,posts:3,bars:[.271,.542,.812,1.076],paint:white});
  if(!mesh)return;
  const {band,face}=F;
  band(-4.079,14.639,.385,.413,31.849,32.117,edge);
  face(-4.059,14.617,.209,.385,32.106,S.dark,edge);
  // Equipment visible down in the trench behind the fence.
  for(const [x,z] of [[1.216,.334],[2.371,.157],[3.412,.247],[10.603,.219],[13.697,.242]]){
    band(x-.481,x+.481,-.748,z,30.148,30.699,S.concrete);
    band(x-.39,x+.384,z-.566,z-.051,30.694,30.726,S.trim);
    for(let i=0;i<11;i++){
      const h=z-.558+i*.045;
      face(x-.363,x+.361,h,h+.022,30.732,S.dark);
    }
    band(x+.298,x+.419,z-.206,z-.054,30.712,30.742,white);
  }
  band(-2.759,-2.248,.199,.827,30.168,30.276,S.trim);
  face(-2.752,-2.257,.21,.822,30.279,S.concrete);
  band(-2.732,-2.705,.338,.51,30.278,30.294,S.dark);
  for(let j=0;j<2;j++){
    const z=.295+j*.373;
    A.line([-3.967,30.297,z],[14.589,30.297,z],.026,edge,6);
  }
}

function wayfinding({mesh,F,A,S}){
  // The little round guard in front of the sign is not a fourth bicycle.
  const metal=S.color(0x888d89,POLISHED_STEEL);
  const x=-3.613,a=32.685,b=34.106;
  A.block(x-.042,x+.045,a,b,.313,1.072);
  if(!mesh)return;
  A.line([x,a,.269],[x,a,.935],.028,metal,8);
  A.line([x,b,.26],[x,b,.915],.028,metal,8);
  A.line([x,a,.935],[x,a+.144,1.059],.029,metal,7);
  A.line([x,a+.144,1.059],[x,b-.158,1.047],.029,metal,7);
  A.line([x,b-.158,1.047],[x,b,.915],.029,metal,7);
}

function sidewalkLamp({F,S,A,mesh}){
  const x=-7.152,d=31.394,z=.356;
  const steel=S.color(0x555759,WHITE_METAL);
  A.block(x-.153,x+.142,d-.134,d+.12,z-.092,4.987);
  A.block(x-.227,x+.259,d-.109,d+.293,.336,1.354);
  if(!mesh)return;
  const {band,face}=F;
  A.line([x,d,z-.102],[x,d,4.873],.071,steel,9);
  A.line([x,d,z-.064],[x,d,1.749],.088,S.dark,8);
  for(const k of [.786,1.133,2.163,2.587,4.534])A.line([x,d,k],[x,d,k+.029],.098,S.trim,8);
  band(x-.66,x+.106,4.762,4.936,d-.229,d+.25,steel);
  band(x-.615,x-.132,4.744,4.766,d-.207,d+.226,S.lamp);
  // White wheeled pedestal seen against the pole. The face below
  // the circular inset is too small to read in either shot.
  const a=x-.227,b=x+.259,v=d+.293;
  const enamel=S.color(0xdcdcd6),side=S.color(0xb3b5ad);
  band(a,b,.345,.607,d-.109,v,enamel);
  band(a+.023,b-.026,.585,1.356,d-.088,v-.031,side);
  band(a+.047,b-.046,.916,1.329,d+.206,v+.006,enamel);
  for(let j=0;j<5;j++)face(a+.094,b-.092-(j%2)*.062,1.062+j*.038,1.068+j*.038,v+.009,side);
  band(a+.094,b-.091,.702,.916,d+.226,v-.022,S.trim);
  face(a+.121,b-.119,.705,.864,v-.019,S.concrete);
  face(a+.101,b-.097,.629,.648,v-.021,S.dark);
  for(const u of [a+.054,b-.049])band(u-.031,u+.03,.294,.354,d+.126,d+.236,S.dark);
}


// The handrail continues to the mobile board. On the old profile it
// ended opposite the entrance, leaving the ramp edge unguarded.
function rampRail({S,A}){
  const paint=S.color(0x9fa3a2,POLISHED_STEEL);
  const path=[[22.511,7.625,.67],[24.922,7.61,.648],[27.31,7.587,.541],
    [29.528,7.602,.444],[31.298,7.602,.354]];
  for(let i=1;i<path.length;i++){
    const [s,d,h]=path[i-1],[t,e,k]=path[i];
    A.rail([-d,s,h],[-e,t,k],{posts:2,bars:[.217,.461,.711,.96],radius:.016,paint});
  }
}

function islandFurniture({F,A,S,mesh}){
  const x=-.992,d=41.107,h=.449;
  const s=-.816,t=42.801;
  const white=S.color(0xe6e4dd,WHITE_METAL);
  A.block(x-.048,x+.048,d-.048,d+.048,h-.114,h+2.727);
  A.block(s-.201,s+.195,t-.191,t+.196,h-.081,h+1.264);
  if(!mesh)return;
  const {band,face,pt,n}=F;
  A.line([x,d,h-.077],[x,d,h+2.923],.034,white,10);
  // Back of the triangular sign seen from the bicycle lane.
  const corners=[pt(x-.356,d+.067,h+2.942),pt(x+.356,d+.067,h+2.942),pt(x,d+.067,h+2.352)];
  mesh.quad([corners[0],corners[1],corners[2],corners[0]],n,S.trim);
  for(const z of [2.51,2.823])band(x-.072,x+.079,h+z,h+z+.041,d-.02,d+.111,white);
  // Free-standing white panel with two blue weighted rings, 34.195 s.
  const blue=S.color(0x5092b2),ink=S.color(0x815a46);
  A.line([s,t,h-.047],[s,t,h+.101],.208,blue,16);
  A.line([s,t,h+.102],[s,t,h+.171],.16,S.color(0x84b2cf),14);
  A.line([s,t,h+.171],[s,t,h+.241],.139,blue,14);
  A.line([s,t,h+.18],[s,t,h+1.271],.021,ink,8);
  for(let i=0;i<3;i++)A.line([s,t,h+.324+i*.151],[s,t,h+.359+i*.151],.026,white,7);
  band(s-.165,s+.162,h+.739,h+1.293,t-.046,t+.011,S.trim);
  face(s-.157,s+.155,h+.75,h+1.287,t+.014,S.color(0xf6f5e9));
  // Square concrete channel at the ends of the grass strip.
  band(-.585,-.495,h-.079,h+.035,40.677,42.251,S.concrete);
}

export function labFront(G,lights,details){
  const {A,S,mesh,F}=G;
  well(G);
  wayfinding(G);
  sidewalkLamp(G);
  if(details.rail)rampRail(G);
  if(details.island)islandFurniture(G);
  const wall=S.color(0xf4f3eb,LECTURE_RENDER);
  for(const [a,b] of [[-3.978,45.79],[49.291,76.167]])A.box(a,b,29.812,30.12,-1.285,17.114,wall);
  A.box(45.79,49.291,29.813,30.121,3.918,17.114,wall);
  if(!mesh)return;
  const {face,band}=F;
  const steel=S.color(0x92989a,WHITE_METAL),seal=S.color(0x4a4c4c);
  const pale=S.color(0xd5d2c8);
  const bayLeft=-3.946;
  for(let i=0;i<20;i++){
    const a=bayLeft+4*i,x=a+2;
    for(let j=0;j<4;j++){
      const z=fiveSlabs[j]+.823;
      const special=i===3||i===12;
      lights(G,x-1.603,x+1.603,30.122,z+(special?.668:0),special?.637:1.312,3,j*13+i);
      if(j<2&&i<6){
        hood(G,x+1.226,z+1.634);
        hood(G,x-1.237,z+1.634);
      }
    }
    if(i!==12&&i!==13){
      const split=i===3;
      const y=split?3.656:3.419;
      band(a+.217,a+3.757,y+.123,y+.133,30.122,30.149,S.joint);
      face(x-.013,x+.014,split?3.414:3.076,y+.123,30.154,steel);
      if(!split){
        hood(G,x+1.263,3.332);
        hood(G,x-1.243,3.332);
        stack(G,a+.249,1);
        if(i<5||i%4===0)stack(G,a+3.758,-1);
      }
    }
    // Ribbed sash return and a deeper vertical service chase at the joint.
    const lo=i===13?3.969:-.86;
    band(a-.101,a+.103,lo,17.114,30.121,30.267,seal);
    band(a-.067,a+.07,lo,17.077,30.218,30.328,steel);
    face(a-.039,a+.026,lo,17.061,30.332,tintBy(pale,.612),pale);
    if(i===1||i===8||i===17)stack(G,a+.226,0);
  }
  for(const [l,r] of [[44.294,45.619],[49.438,51.818]])lights(G,l,r,30.121,1.97,1.124,2,5);
  for(const x of [bayLeft,76.02]){
    band(x-.086,x+.085,.394,17.131,30.119,30.307,steel);
    for(const z of fiveSlabs){
      for(let k=0;k<6;k++)band(x-.043,x+.024,z+.177*k,z+.177*k+.116,30.178,31.422,steel);
      band(x-.073,x+.071,z-.084,z+.032,30.178,31.416,S.dark);
    }
  }
}
