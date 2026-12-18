// 4 faces 8 across the service lane. Keep the 5/8 grid here so that the
// foot of the steel stair and the short ramp meet the same TP 27.70 road.
import { wallFrame, tintBy, up, down } from "./campus3dEnvelope.js";
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { elsiXY, eightLamp } from "./campus3dIshikawadaiEightPlan.js";
import { WHITE_METAL } from "./campus3dSunMaterials.js";

// LAS edges at 2.05, 5.43, 8.85, 12.20 m. Individual nosings interpolated.
const levels=[.338,3.734,7.119,10.509,13.901];

// Sample the street light at each panel of the outer screen. The night
// reference was exposed for the wall, which is bright next to the lamp.
const metalWash=(day,night,s,t,z,albedo=1)=>{
  const [x,y,h]=eightLamp;
  const v=albedo*(.16+.76/(1+.034*(x-s)**2+.081*(y-t)**2+.042*(h-z)**2));
  return day.map((c,i)=>i===3?.5:c*(1-night)+night*v*[1,.976,.907][i]);
};
function fireEscape(mesh,F,S,K){
  const {band,brace,pt}=F;
  const {box,block,rail,line}=K;
  const steel=S.color(0x666766),pan=S.color(0x888884), tread=S.color(0xb7b4a9);
  const edge=S.color(0xbcc0bb,WHITE_METAL);
  function collared(x,t,l,h,r=.057){
    box(x-r,x+r,t-r,t+r,l,h,steel);
    if(!mesh)return;
    band(x-r-.032,x+r+.032,l,l+.04,t-r-.032,t+r+.032,pan);
    band(x-r-.024,x+r+.024,h-.027,h,t-r-.024,t+r+.024,pan);
  }
  function platform(a,b,c,d,z,h=.176){
    box(a,b,c,d,z-h,z,tread);
    if(!mesh)return;
    band(a,b,z-h,z-.048,c-.009,c+.011,steel);
    band(a,b,z-h-.012,z-h+.012,c-.021,c+.022,pan);
    for(let x=a+.392;x<b-.01;x+=.405)
      band(x,x+.013,z,z+.004,c,d,pan,false);
  }
  function guard(x,y,u,v,z,posts=3){
    rail([x,y,z],[u,v,z],{posts,radius:.02,bars:[.286,.673,1.078],paint:pan});
    line([x,y,z+1.079],[u,v,z+1.079],.029,edge,8);
  }
  function flight(a,b,c,d,lo,hi){
    const dz=(hi-lo)/10,dx=(b-a)/10;
    for(let i=0;i<10;i++){
      const x=a+i*dx,y=x+dx,z=lo+(i+1)*dz;
      const l=Math.min(x,y),r=Math.max(x,y);
      block(l,r,c,d,z-.104,z);
      if(mesh){
        band(l,r,z-.067,z,c,d,tintBy(tread,1-.034*(i%3)));
        band(x-.013,x+.013,z-.052,z+.006,c,d,edge,false);
        band(x-.018,x+.018,z-.002,z+.005,c+.057,d-.058,steel,false);
      }
    }
    for(const t of [c+.023,d-.023]){
      for(let j=0;j<4;j++){
        const x=a+(b-a)*j/4,y=x+(b-a)/4,z=lo+(hi-lo)*j/4;
        block(Math.min(x,y),Math.max(x,y),t-.051,t+.051,z-.163,z+1.075+(hi-lo)/4);
        line([x,t,z-.107],[x,t,z+1.079],.023,steel);
      }
      if(!mesh)continue;
      line([b,t,hi-.095],[b,t,hi+1.079],.023,steel);
      brace(a,lo-.044,b,hi-.044,t,.235,.067,steel);
      brace(a,lo-.14,b,hi-.14,t,.025,.097,edge);
      for(const h of [.28,.671,1.078])line([a,t,lo+h],[b,t,hi+h],h>1?.029:.017,h>1?edge:pan);
    }
  }
  for(let i=0;i<levels.length;i++){
    const z=levels[i];
    platform(41.144,45.936,7.318,10.39,z,z<1?.452:.187);
    if(i===0)continue;
    const h=(z+levels[i-1])/2;
    platform(36.428,38.366,7.318,10.327,h);
    guard(36.469,7.358,38.344,7.358,h);
    guard(36.469,7.356,36.469,10.298,h,4);
    guard(36.469,10.282,38.318,10.282,h);
    guard(41.178,7.366,45.884,7.366,z,6);
    if(i===levels.length-1)guard(41.204,8.821,41.204,10.294,z);
    flight(41.146,38.364,8.932,10.312,levels[i-1],h);
    flight(38.364,41.146,7.335,8.737,h,z);
  }
  guard(41.172,7.355,41.172,8.814,.338);
  for(const x of [36.487,38.292])for(const t of [7.406,10.242])collared(x,t,-.086,12.188);
  for(const x of [41.272,45.848])for(const t of [7.408,10.308])collared(x,t,.334,13.89,.066);
  // Short eyebrow, not an extra floor. Seen from above at TP 43.5.
  box(38.287,41.449,8.858,10.317,15.689,15.802,S.trim);
  for(const s of [38.473,41.257])collared(s,8.963,s<40?12.20:13.9,15.696,.034);
  if(!mesh)return;
  for(let j=1;j<levels.length;j++){
    const z=levels[j];
    for(let i=0;i<5;i++){
      const a=41.253+i*.911,b=a+.835;
      brace(a,z+.115,b,z+1.02,7.367,.016,.025,pan);
    }
    const t=z-.195;
    band(43.487,44.56,t-.091,t,8.575,8.915,steel);
    band(43.569,44.465,t-.097,t-.084,8.611,8.879,S.lamp);
    // Horizontal support, small gussets below each corner.
    for(const x of [41.271,45.846]){
      brace(x,z-.772,x+(x<44?.555:-.555),z-.184,7.443,.072,.091,pan);
    }
    mesh.quad([pt(41.18,7.359,t),pt(45.92,7.359,t),pt(45.92,10.38,t),pt(41.18,10.38,t)],down,pan);
  }
}

// In IMG_1391 at 73.88–74.45 s there are four panels between uprights,
// two horizontal rails and a slope to the east. The visible lower three
// rows set the proportions. The arrangement of the upper rows is inferred.
function screenAndRamp(mesh,F,S,K,night){
  const {box,rail,slab,line}=K;
  const {band}=F;
  const aluminum=metalWash([.619,.632,.639,.5],night,48.4,7.89,3.799,.769);
  const concrete=metalWash([.751,.75,.729,.5],night,49.6,7,.162,.972);
  const shade=S.color(0x515354),border=metalWash([.516,.514,.491,.5],night,49.8,6.245,.173,.732);
  const a=45.936,b=50.287,t=7.968,z=17.084;
  box(a,b,t+.066,10.457,.257,z,S.dark);
  box(a-.073,b+.036,t+.021,10.472,z,z+.112,S.trim);
  slab(a,50.243,7.775,10.403,.306,.094,border,{step:0,along:true,under:-.163});
  // No invisible step at the change in direction between the ramp and
  // the stair. The end by the street meets the low raised curb.
  slab(43.531,45.956,6.245,7.331,.338,.338,concrete,{step:0,under:-.116,face:border});
  slab(45.925,51.649,6.245,7.839,.338,.068,concrete,{along:true,step:0,under:-.118,face:border,contact:.022});
  const options={bars:[.714,.963],radius:.022,paint:aluminum,posts:6};
  for(const y of [6.312,7.788]){
    rail([46.11,y,.33],[51.577,y,.073],options);
    line([46.11,y,1.293],[51.577,y,1.036],.027,aluminum,9);
  }
  rail([43.615,6.312,.338],[46.12,6.312,.338],{...options,posts:3});
  rail([43.615,6.319,.338],[43.615,7.353,.338],{...options,posts:2});
  rail([41.186,7.37,.338],[43.591,7.37,.338],{...options,posts:3});
  for(const x of [a+.085,b-.099])box(x-.065,x+.065,t-.038,t+.143,.057,1.144,S.dark);
  if(!mesh)return;
  // Opaque equipment screen with a folded perimeter, tall divider and
  // recessed matte infill. The streetlight catches the outer flanges.
  const W=wallFrame(mesh,elsiXY(0,t),elsiXY(1,t),1,27.7);
  const D=wallFrame(mesh,elsiXY(a,t),elsiXY(a,t+1),-1,27.7);
  const silver=[.743,.744,.721,.5];
  const module=(P,l,r,count,paint)=>{
    for(let i=0;i<=count;i++){
      const x=l+(r-l)*i/count,k=i%2?.019:.042;
      P.band(x-k,x+k,.344,z+.047,-.097,.036,aluminum);
      P.face(x-k,x-k+.009,.353,z,.038,shade);
      if(i===count)continue;
      const left=x+.018,right=x+(r-l)/count-.018;
      for(let j=0;j<5;j++){
        const h=.359+j*3.346;
        for(let k=0;k<3;k++){
          const u=h+k*1.109,v=u+1.093;
          const q=metalWash(paint,night,P===W?(left+right)*.5:a,t,
            (u+v)/2,P===W?1.42:.752);
          const c=tintBy(q,.858+.075*((j*3+i+k)%3));
          P.face(left,right,u+.009,v,-.026,tintBy(c,.849),c);
          P.face(left,right,u,v-.974,-.012,tintBy(c,.833),tintBy(c,.891));
          P.band(left,right,u-.003,u+.024,-.056,.016,aluminum,false);
        }
        P.band(left,right,h+3.252,h+3.341,-.065,.054,shade);
      }
    }
  };
  module(W,a,b,4,silver);
  module(D,0,2.467,2,tintBy(aluminum,.636));
  band(a-.149,a+.074,.159,z+.044,t-.073,t+.118,shade);
  band(a-.151,a-.136,.248,z,t-.081,t+.101,aluminum);
}

// South returns are blind in the survey except for the doors and the
// strip of windows beside the landings. Infill and glazing estimated.
function returns(mesh,F,S,K){
  const {block,box}=K;
  const {band,face}=F;
  block(34.919,54.926,-.527,.093,-.414,18.107);
  const stone=S.color(0xd8d7d1);
  box(35.143,36.305,.032,.282,-.237,3.714,stone);
  if(!mesh)return;
  band(34.923,54.907,-.421,18.106,-.489,.009,stone);
  band(34.838,55.019,18.039,18.15,-.377,.113,S.trim);
  for(const x of [35.514,40.914,45.807,50.383,54.243])
    face(x,x+.019,.198,18.086,.024,S.trim);
  for(let i=0;i<5;i++){
    const z=levels[i];
    if(i)face(34.981,54.877,z-.043,z-.018,.021,S.trim);
    band(41.56,43.21,z,z+2.389,.018,.112,S.dark);
    face(41.643,43.122,z+.018,z+2.266,.123,S.trim,S.rim);
    face(42.581,42.659,z+.016,z+2.249,.139,S.dark);
    face(41.761,42.493,z+1.139,z+2.087,.136,S.shadow);
    face(41.792,42.463,z+1.176,z+2.058,.142,S.glass,S.pale);
    band(42.424,42.454,z+.812,z+1.18,.151,.183,S.rim);
    band(44.045,44.945,z+.792,z+2.243,.014,.159,S.shadow);
    face(44.115,44.885,z+.873,z+2.184,.166,S.glass,S.pale);
    face(44.091,44.912,z+1.672,z+1.721,.17,S.frame);
    if(i){
      const u=50.884,v=53.664;
      band(u,v,z+.861,z+2.548,.028,.143,S.frame);
      for(let j=0;j<3;j++){
        const s=u+j*(v-u)/3;
        face(s+.04,s+.886,z+.901,z+2.487,.152,S.glass,i===3?tintBy(S.pale,.746):S.pale);
      }
      face(u,v,z+1.844,z+1.889,.156,S.frame);
      band(u-.047,v+.047,z+.756,z+.855,.018,.227,S.trim);
    }
  }
  const grille=(x,y,z)=>{
    band(x,y,z,z+.526,.035,.13,S.dark);
    for(let i=0;i<10;i++)F.lip(x+.03,y-.03,z+.019+i*.049,z+.058+i*.049,.18,.123,S.trim);
  };
  grille(51.126,52.043,1.163);
  grille(52.326,53.251,1.163);
  for(const s of [35.292,35.524,35.967]){
    K.line([s,.365,.014],[s,.365,3.665],.067,S.trim,9);
    for(const z of [1.072,2.306])K.line([s,.365,z],[s,.365,z+.119],.091,S.rim,9);
  }
}


// The return below the first landing is enclosed. IMG_1391, 69.78
// and 69.99 s show the curb, a short dark recess with pipework, and
// solid cheeks below the rising part of the stair.
function lowerReturn(mesh,F,S,K,night){
  const {pt,band,face}=F,{box,line,block}=K;
  const tone=(hex,fade)=>exteriorPalette(night*fade).color(hex,.5);
  const shade=tone(0x746e66,.611),white=tone(0xe2ded5,.284);
  const stone=tone(0xb2ab9c,.465),metal=tone(0x868883,.465);
  const pipe=tone(0x454442,.409),edge=tone(0x888379,.796);
  box(35.327,41.103,6.936,8.819,-.159,.126,edge);
  box(36.386,36.585,7.371,10.263,.116,1.903,white);
  box(36.541,38.401,8.579,8.864,.124,1.895,shade);
  box(38.115,38.362,7.352,8.629,.116,1.923,stone);
  const lo=1.85,hi=3.514;
  for(let k=0;k<10;k++){
    const a=38.351+.278*k;
    block(a,a+.278,7.339,8.745,.112,lo+(hi-lo)*k/10);
  }
  if(!mesh)return;
  band(35.19,41.103,-.029,.127,6.816,6.936,pipe);
  band(35.19,41.103,.118,.14,6.812,6.939,metal,false);
  band(36.386,38.392,1.881,2.048,7.295,7.385,white);
  band(36.53,38.179,.127,.538,8.416,8.589,stone);
  const p=(x,z)=>pt(x,7.313,z);
  mesh.quad([p(38.317,.126),p(41.137,.126),p(41.137,hi+.11),p(38.317,lo+.048)],F.n,stone);
  F.brace(38.298,lo+.052,41.137,hi+.113,7.343,.173,.106,white);
  for(const [x,z] of [[37.325,1.452],[37.728,1.208],[37.949,1.301]]){
    line([x,8.296,.145],[x,8.296,z],.053,pipe,8);
    line([x,8.296,z],[x,8.57,z],.051,pipe,8);
    for(const h of [.35,.835,z-.104])line([x,8.296,h],[x,8.296,h+.068],.077,metal,10);
    line([x,8.298,.718],[x,8.108,.718],.03,metal,8);
    line([x,8.149,.718],[x,8.121,.718],.089,pipe,10);
  }
  band(37.571,38.061,.393,.642,7.93,8.416,pipe);
  face(37.643,37.935,.456,.579,7.92,metal);
  for(let i=0;i<8;i++)band(36.337+.71*i,36.351+.71*i,.126,.132,6.947,7.279,shade,false);
}

export function southFour(mesh,night,api){
  const S=exteriorPalette(night*.727);
  const F=wallFrame(mesh,elsiXY(0,0),elsiXY(1,0),-1,27.7);
  const W=wallFrame(mesh,elsiXY(0,10.201),elsiXY(1,10.201),1,27.7);
  const K=approach(mesh,F,S,api);
  returns(mesh,W,S,approach(mesh,W,S,api));
  fireEscape(mesh,F,S,K);
  lowerReturn(mesh,F,S,K,night);
  screenAndRamp(mesh,F,S,K,night);
}
