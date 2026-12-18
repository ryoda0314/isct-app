// The jamb on the right of entrance 2 conceals the pocket of the
// sliding door. Only the two centre leaves are handed to Doors.
import { tintBy } from "./campus3dEnvelope.js";
import { inscription } from "./campus3dSouthLectureDoor.js";
import { LECTURE_RENDER, LECTURE_PANE } from "./campus3dSouthLectureMaterials.js";
import { POLISHED_STEEL, WHITE_METAL } from "./campus3dSunMaterials.js";
import { eastApron, fiveEnds } from "./campus3dSouthFivePlan.js";

const white=[.925,.922,.868,.5],red=[.663,.165,.124,.5];
function fixedNotice(F,S,x,y,z){
  const {face,brace}=F;
  const ink=S.color(0x47352b);
  face(x-.141,x+.141,z-.232,z+.214,y,white);
  face(x-.119,x+.119,z-.198,z-.152,y+.004,S.color(0x286286));
  for(let j=0;j<16;j++){
    const p=t=>[x+.054*Math.sin(t*Math.PI/8),z+.118+.054*Math.cos(t*Math.PI/8)];
    brace(...p(j),...p(j+1),y+.005,.009,.003,red);
  }
  face(x-.009,x+.009,z+.08,z+.138,y+.004,ink);
  face(x-.011,x+.011,z+.14,z+.156,y+.004,ink);
  brace(x-.039,z+.16,x+.039,z+.076,y+.008,.009,.003,red);
  inscription(F,"関係者以外",x,z+.004,.187,.035,y+.005,ink);
  inscription(F,"立入禁止",x,z-.059,.17,.044,y+.005,red);
  for(let j=0;j<4;j++){
    const a=z-.135+j*.014;
    face(x-.093,x+.058+(j%2)*.037,a,a+.005,y+.005,ink);
  }
  face(x-.103,x+.102,z-.63,z-.311,y,S.color(0xf4df7e,.5));
  for(let j=0;j<6;j++){
    const a=z-.577+j*.042;
    face(x-.079,x+.054+(j%3)*.011,a,a+.012,y+.004,j>3?red:ink);
  }
}

export function fiveSlider(G,left,d,z,width=2.864,mark=false){
  const {mesh,F,S,A,api}=G,{band,face,at,pt,n}=F;
  const h=z+2.197,r=left+width,pane=width/4,l=left+pane,b=r-pane;
  A.block(left,l+.023,d-.046,d+.033,z,h);
  A.block(b-.023,r,d-.046,d+.033,z,h);
  A.block(left,r,d-.103,d+.086,h,h+.333);
  if(!mesh)return;
  const metal=mark?S.color(0x675f52,.5):S.color(0x847e71,POLISHED_STEEL);
  const light=mark?S.color(0xb0a584,.5):S.color(0xc1b9a7,WHITE_METAL);
  const paneTag=mark?LECTURE_PANE:.5;
  const joint=S.color(0x3f3d39,.5);
  for(const [i,j] of [[left,l],[b,r]]){
    api.glass.quadColors([pt(i,d,z+.089),pt(j,d,z+.089),pt(j,d,h),pt(i,d,h)],n,
      [[.227,.235,.207,paneTag],[.227,.235,.207,paneTag],[.517,.55,.391,paneTag],[.517,.55,.391,paneTag]]);
    band(i,j,z,z+.101,d-.04,d+.042,metal);
    for(const x of [i+.018,j-.018]){
      band(x-.018,x+.018,z,h,d-.041,d+.039,metal);
      face(x-.016,x-.008,z+.103,h,d+.041,light);
      face(x+.013,x+.019,z+.103,h,d+.042,joint);
    }
  }
  band(left,r,h-.027,h+.352,d-.11,d+.046,metal);
  face(left,r,h+.013,h+.018,d+.051,joint);
  face(left,r,h+.031,h+.055,d+.051,light);
  face(left,r,h+.085,h+.319,d+.05,tintBy(metal,1.083),tintBy(metal,.759));
  const x=(l+b)/2;
  band(x-.137,x+.137,h+.082,h+.161,d+.042,d+.132,metal);
  face(x-.114,x+.114,h+.084,h+.13,d+.136,S.shadow);
  face(x-.112,x+.11,h+.132,h+.145,d+.136,light);
  band(left,r,z-.014,z+.016,d-.148,d+.138,metal);
  for(const u of [-.06,.044,.073])band(l,b,z+.014,z+.018,d+u,d+u+.013,joint,false);
  api.addDoor({a:at(l+.016,d+.071),b:at(b-.016,d+.071),kind:"bi",z0:pt(0,0,z+.012)[1],
    z1:pt(0,0,h)[1],off:0,n:n.slice(0,2),motif:"southFiveEntry",eastPane:mark});
  if(mark)fixedNotice(F,S,left+.359,d+.053,z+1.329);
}

// A short view into the entry only. Neither an inferred corridor
// nor a way through the laboratories is used for routing.
export function fiveVestibule(G,x,d,z,w,reach,east=false){
  const {mesh,F,A,S}=G,{band,face}=F;
  const a=x-w/2,b=x+w/2,back=d-reach;
  const wall=S.color(east?0x79705a:0x8a8773,.5),tile=S.color(east?0x70604b:0x887453,.5);
  A.box(a,b,back,d+.031,-.76,z,tile);
  A.block(a,b,back-.074,back,z,z+2.85);
  A.block(a-.087,a,back,d,z,z+2.85);
  A.block(b,b+.087,back,d,z,z+2.85);
  if(!mesh)return;
  band(a-.08,b+.08,z,z+2.864,back-.067,back,wall);
  face(a,b,z+.039,z+1.635,back+.01,tintBy(wall,.498),wall);
  face(a,b,z+1.635,z+2.555,back+.01,wall,tintBy(wall,.498));
  for(const u of [a-.081,b])band(u,u+.081,z,z+2.857,back,d,tintBy(wall,.801));
  band(a,b,z,z+.093,back,back+.021,S.dark);
  band(a,b,z+2.558,z+2.743,back,d,S.color(east?0x5f594b:0xede7ce,.5));
  const v=back+reach*.43;
  const lamp=east?x+.226:x,board=east?x-.315:x;
  // The bright edge of the light extends below the head of the
  // opening in the SSC view. Recess its support in the ceiling.
  if(east){
    band(lamp-.073,lamp+.073,z+2.316,z+2.534,v-.612,v+.636,S.rim);
    band(lamp-.056,lamp+.056,z+2.293,z+2.355,v-.612,v+.636,[1,.966,.849,.5]);
  }else{
    band(lamp-.079,lamp+.079,z+2.504,z+2.567,v-.523,v+.511,S.rim);
    band(lamp-.042,lamp+.042,z+2.486,z+2.505,v-.51,v+.507,[.983,.96,.85,.5]);
  }
  // Loose notice panels and runner seen through the glass.
  band(board-.676,board+.61,z+.859,z+1.898,back,back+.056,S.dark);
  face(board-.648,board+.59,z+.879,z+1.877,back+.059,S.color(0x756f5f,.5));
  for(let i=0;i<4;i++){
    const u=board-.597+.291*i;
    face(u,u+.25,z+1.418-i*.01,z+1.802-i*.01,back+.065,S.color(i===1?0x757875:0x9a927e,.5));
    for(let j=0;j<6;j++)face(u+.02,u+.193,z+1.434+.039*j,z+1.446+.039*j,back+.069,S.joint);
  }
  band(x-.887,x+.895,z,z+.011,d-1.071,d-.127,S.color(0x3f3b35,.5),false);
  for(let i=0;i<15;i++)band(x-.866,x+.873,z+.012,z+.014,d-.976+i*.054,d-.963+i*.054,S.dark,false);
}

function plaque({F,S,A}){
  const {band,face}=F,{line}=A;
  const d=fiveEnds.east;
  const ink=S.color(0x272725,.5),coat=S.color(0x686866,POLISHED_STEEL);
  band(24.09,24.713,2.635,2.876,d,d+.031,ink);
  face(24.093,24.236,2.668,2.725,d+.033,S.color(0x215699,.5));
  inscription(F,"大岡山南5号館",24.398,2.759,.536,.082,d+.035,white,500);
  inscription(F,"South Bldg.5",24.454,2.672,.392,.062,d+.035,white,450);
  band(24.062,24.258,1.983,2.173,d,d+.111,coat);
  face(24.076,24.248,1.998,2.167,d+.114,S.color(0x9d9a8b,WHITE_METAL));
  face(24.11,24.143,2.024,2.138,d+.119,S.rim);
  const points=[[22.478,5.207,3.857],[23.119,5.207,3.857],[23.68,d+.098,3.833],[23.905,d+.046,3.823],
    [23.951,d+.044,3.783],[23.971,d+.041,3.714],[23.971,d+.041,2.216]];
  for(let i=1;i<points.length;i++)line(points[i-1],points[i],.016,coat);
  for(const z of [2.286,2.535,3.616])band(23.945,23.998,z,z+.029,d,d+.067,S.trim);
  line([23.971,d+.043,2.224],[23.971,d+.043,1.976],.018,ink);
  const loop=i=>[24.066-.095*Math.cos(i*Math.PI/10),d+.044,1.976-.147*Math.sin(i*Math.PI/10)];
  for(let j=0;j<10;j++)line(loop(j),loop(j+1),.018,ink);
  for(const x of [21.107,23.446])band(x-.027,x+.031,3.363,3.495,d,d+.032,S.trim);
}

// One riser with a chamfered north corner. The vertical returns have the
// same estimated course as the top at the nosing (SSC, entrance 2).
function eastTiles({mesh,F,api,A,S}){
  const {left:a,right:b,edge:v,level:z,glass:d}=eastApron;
  const x=a-.173,y=b+.076,k=.134,h=fiveEnds.east;
  const shape=[[a,d],[b,d],[b,h],[y,h],[y,v-k],[y-k,v],[x,v],[x,h],[a,h]];
  api.solid?.(shape.map(q=>F.at(...q)),31.011,31.05+z,.021);
  A.rail([x+.014,h+.047,z-.002],[x+.014,v-.025,z-.002],
    {posts:2,bars:[.19,.411,.616,.826],radius:.018,paint:S.color(0x979589,POLISHED_STEEL)});
  if(!mesh)return;
  const top=(s,t,o=0)=>F.pt(s,t,z+o),joint=S.color(0x635850),tile=S.color(0xead4af,LECTURE_RENDER);
  const panel=(p,c)=>mesh.quad(p,[0,0,1],c);
  const row=(l,r,s,t,n,j)=>{
    panel([top(l,s),top(r,s),top(r,t),top(l,t)],joint);
    for(let i=0;i<n;i++){
      const m=l+(r-l)*i/n+.003,q=l+(r-l)*(i+1)/n-.003;
      panel([top(m,s+.003,.005),top(q,s+.003,.005),top(q,t-.003,.005),top(m,t-.003,.005)],
        tintBy(tile,.986+.043*Math.sin(i*59.12+j*2.442)));
    }
  };
  const end=v-k;
  for(let j=0;j<3;j++)row(a,b,d+j*(h-d)/3,d+(j+1)*(h-d)/3,14,j);
  for(let j=0;j<3;j++)row(x,y,h+j*(end-h)/3,h+(j+1)*(end-h)/3,16,j);
  row(x,y-k,end,v,15,4);
  mesh.quad([top(y-k,end,.005),top(y,end,.005),top(y-k,v,.005),top(y-k,v,.005)],[0,0,1],tile);
  for(let i=2;i<shape.length-1;i++){
    const a=shape[i],b=shape[i+1],dx=b[0]-a[0],dy=b[1]-a[1];
    const n=Math.max(1,Math.round(Math.hypot(dx,dy)/.147));
    const p=(u,e)=>top(a[0]+dx*u,a[1]+dy*u,e);
    const face=(l,r,t,c)=>mesh.quad([p(l,-.247),p(r,-.247),p(r,t),p(l,t)],null,c);
    face(0,1,-.011,joint);
    for(let j=0;j<n;j++){
      const A=j/n,B=A+1/n;
      const T=(u,e)=>top(a[0]+dx*u+Math.sign(dy)*.003,a[1]+dy*u-Math.sign(dx)*.003,e);
      mesh.quad([T(A+.023/n,-.218),T(B-.023/n,-.218),T(B-.023/n,-.015),T(A+.023/n,-.015)],null,
        tintBy(tile,.795+.054*Math.sin(j)));
    }
    A.line([a[0],a[1],z-.012],[b[0],b[1],z-.012],.012,S.dark);
  }
}

export function eastDoor(G){
  const {mesh,F,S,A}=G,{band}=F;
  const {left:a,right:b,glass:d,level:z}=eastApron,h=fiveEnds.east;
  const paint=S.color(0xf5f5ed,LECTURE_RENDER);
  A.box(a-.364,a,d-.069,h,z,3.435,paint);
  A.box(b,b+.849,d+.151,h,z,3.435,paint);
  A.block(a,b,3.76,h,3.355,3.63);
  eastTiles(G);
  fiveVestibule(G,a+1.433,d,z,2.924,2.12,true);
  fiveSlider(G,a,d,z,2.861,true);
  if(!mesh)return;
  plaque(G);
  // Ground-facing fluorescent housing under the lowest east balcony.
  band(21.912,22.629,3.821,3.897,5.121,5.293,S.trim);
  band(21.961,22.578,3.81,3.824,5.162,5.241,tintBy(S.lamp,.708+.292*S.night));
  for(const x of [21.931,22.611])band(x-.016,x+.016,3.802,3.842,5.151,5.262,S.dark);
  for(const y of [4.813,6.103])band(20.897,23.729,3.849,3.894,y,y+.044,S.joint);
  A.line([20.831,h+.111,-.21],[20.831,h+.111,4.07],.069,paint,10);
  for(const v of [1.16,2.538,3.644])A.line([20.831,h+.111,v],[20.831,h+.111,v+.049],.074,S.trim,10);
}
