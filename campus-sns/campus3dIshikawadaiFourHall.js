// West door of the northern tower. Measurements and photo names in
// docs/ookayama-campus/ishikawadai-4.md. u east, v north, z above road.
import { approach } from "./campus3dEntrance.js";
import { tintBy, wallFrame, up } from "./campus3dEnvelope.js";
import { POLISHED_STEEL, GLAZING, WEST_ENTRY } from "./campus3dSunMaterials.js";

const floor=1.475,head=3.737;
const paint=(hex,tag=.5)=>[(hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255,tag];
const side=paint(0xc5bfae),sill=paint(0x59574f),black=paint(0x242226),gap=paint(0x65615d);
const silver=paint(0xa4a5a4,POLISHED_STEEL), trim=paint(0x858583,POLISHED_STEEL), slate=paint(0x555454);
const paper=paint(0xd4d5d3),red=paint(0xa53025),blue=paint(0x1a566f),cream=paint(0xe6e1d6);

// The university 1F diagram places a lift at the east end opposite
// the door. Its visible face only. Don't create speculative upper rooms.
function liftFace(mesh,F,S,api){
  const {band,face}=F;
  const {line,label}=approach(mesh,F,S,api);
  const steel=paint(0x7f7668);
  band(.972,3.126,floor,4.21,-12.25,-12.19,side);
  for(const v of [1.484,2.552])band(v,v+.042,floor,4.166,-12.212,-12.114,trim);
  band(1.476,2.61,3.585,4.196,-12.202,-12.126,silver);
  band(1.838,2.222,3.729,3.819,-12.135,-12.109,black);
  label(2.028,-12.103,3.738,"1",.069,paint(0xc35e28));
  band(1.521,2.56,floor,3.585,-12.199,-12.171,gap);
  for(const v of [1.527,2.046]){
    const stops=[[1.489,slate],[1.559,paint(0x998f84)],[2.247,paint(0x90918e)],[2.46,paint(0xaaaca8)],
      [3.03,paint(0x969594)],[3.189,paper],[3.379,paint(0x958f86)],[3.578,steel]];
    for(let i=1;i<stops.length;i++){
      const [h,a]=stops[i-1],[z,b]=stops[i];
      face(v,v+.512,h,z,-12.154,a,b);
    }
    face(v+.135,v+.234,3.094,3.202,-12.143,slate);
    face(v+.178,v+.191,3.105,3.173,-12.14,cream);
  }
  face(2.592,3.079,2.402,3.596,-12.166,black);
  face(2.601,3.068,3.492,3.593,-12.154,blue);
  label(2.834,-12.147,3.517,"ISHIKAWADAI 4",.045,paper);
  for(let j=0;j<5;j++){
    const z=2.415+j*.088;
    face(2.659,3.062,z,z+.081,-12.159,paper);
    face(2.957,3.062,z,z+.081,-12.15,j===1?blue:gap);
    label(3.012,-12.142,z+.017,j===0?"B1":String(j),.046,cream);
    face(2.734,2.913,z+.033,z+.042,-12.149,trim);
  }
  for(let j=0;j<4;j++){
    const v=2.617+.238*(j%2),z=2.888+.301*(j>>1);
    face(v,v+.188,z,z+.225,-12.153,trim);
    face(v+.036,v+.154,z+.083,z+.198,-12.143,slate);
  }
  face(1.078,1.345,2.867,3.262,-12.167,paint(0xa77d4c));
  face(1.268,1.386,2.186,2.776,-12.167,trim);
  for(let k=0;k<4;k++)line([1.317,-12.153,2.249+k*.139],[1.317,-12.123,2.249+k*.139],.021,black,8);
  face(1.017,1.247,2.186,2.737,-12.166,paper);
  for(const h of [2.23,2.34,2.419])face(1.02,1.247,h,h+.037,-12.153,blue);
  for(const v of [.938,3.121])band(v,v+.025,floor,4.176,-12.23,-11.107,cream);
}

function doorGlass(mesh,faceFrame,S,api){
  const {pt,at,face,band,n}=faceFrame;
  const {label,line}=approach(mesh,faceFrame,S,api);
  const pane=(a,b,lo,hi,c=paint(0x8d9ea0,GLAZING))=>{
    api.glass.quad([pt(a,-6.861,lo),pt(b,-6.861,lo),pt(b,-6.861,hi),pt(a,-6.861,hi)],n,c);
  };
  for(const v of [.423,1.282,2.832,3.697]){
    band(v-.029,v+.029,floor,head,-6.916,-6.791,silver);
    face(v-.023,v-.017,floor,head,-6.787,trim);
  }
  for(const [v,w] of [[.438,1.281],[2.847,3.698]]){
    band(v,w,floor,1.597,-6.911,-6.798,silver);
    pane(v,w,1.593,head);
  }
  for(const v of [.394,1.282,2.832,3.679]){
    band(v-.018,v+.018,3.943,4.377,-6.931,-6.803,trim);
  }
  band(.387,3.72,head,3.951,-6.964,-6.761,trim);
  face(.402,3.706,3.764,3.936,-6.758,silver,trim);
  band(1.947,2.17,3.815,3.901,-6.77,-6.699,slate);
  face(1.962,2.157,3.826,3.884,-6.693,side);
  band(.375,3.721,3.951,4.206,-6.932,-6.847,sill);
  face(.419,3.681,3.966,4.123,-6.832,tintBy(trim,.72),tintBy(trim,.41));
  band(-.014,.411,floor,4.378,-7.552,-6.824,S.metal);
  face(.088,.356,3.062,3.492,-6.797,paper);
  for(let k=0;k<3;k++)face(.12,.323,3.408+k*.023,3.419+k*.023,-6.789,red);
  line([.227,-6.784,3.291],[.227,-6.772,3.291],.082,red,16);
  line([.227,-6.769,3.291],[.227,-6.764,3.291],.068,paper,16);
  line([.211,-6.755,3.234],[.211,-6.755,3.328],.013,gap);
  line([.175,-6.748,3.234],[.272,-6.748,3.347],.01,red);
  label(.228,-6.775,3.083,"NO SMOKING",.03,blue);
  band(3.696,3.791,floor,4.489,-7.204,-6.727,silver);
  line([3.827,-6.666,floor],[3.827,-6.666,4.058],.034,trim,10);
  line([3.827,-6.666,4.058],[3.452,-6.666,4.058],.034,trim,10);
  line([3.452,-6.666,4.058],[3.451,-6.666,4.184],.034,trim,10);
  pane(.469,3.663,1.592,head-.035,paint(0x919a99,WEST_ENTRY));
  // Leaves, satin metal edges, operation stickers and real door collider.
  api.addDoor({a:at(1.293,-6.789),b:at(2.822,-6.789),z0:pt(0,0,floor+.014)[1],
    z1:pt(0,0,head)[1],kind:"bi",off:0,n:n.slice(0,2),motif:"i4Entry"});
  // Sticker seen on the fixed, southern sidelight in i4ent1-2.
  face(.806,1.159,2.948,3.198,-6.843,paper);
  for(let i=0;i<2;i++)face(.875,.875+.211-i*.055,3.006+i*.079,3.021+i*.079,-6.84,red);
}

export function northFourHall(mesh,F,S,h,road,api){
  const K=approach(mesh,F,S,api);
  const {band,face,at,pt}=F;
  const {block,line}=K;
  const west=wallFrame(mesh,at(0,0),at(0,1),-1,road);
  block(6.821,14.311,.072,3.996,-1.813,floor);
  block(6.82,14.391,.021,3.996,4.352,h+.098);
  block(6.79,7.521,.074,1.291,floor,4.355);
  block(6.79,7.507,2.824,3.996,floor,4.355);
  block(6.807,7.331,1.28,2.829,head,4.36);
  block(7.352,12.22,3.731,4.025,floor,4.396);
  block(7.358,12.22,.014,.342,floor,4.376);
  block(12.139,14.389,0,4.017,floor,4.396);
  block(11.057,12.241,3.129,4.015,floor,4.379);
  block(11.054,12.24,0,.937,floor,4.36);
  if(!mesh)return;
  band(6.96,14.38,-1.787,floor-.007,.084,3.98,S.shade);
  band(6.964,14.38,4.37,h,.081,3.98,S.concrete);
  band(6.995,12.233,4.334,4.38,.164,3.943,tintBy(side,.823));
  band(10.6,14.38,floor,4.412,3.716,3.985,S.concrete);
  band(12.213,14.38,floor,4.427,.081,3.913,S.concrete);
  band(10.609,12.214,floor,4.369,3.131,3.794,cream);
  band(11.058,12.213,floor,4.369,.219,.945,cream);
  band(7.029,10.651,floor,1.787,3.692,3.942,side);
  band(6.899,7.468,floor,4.364,3.635,3.938,side);
  band(7.326,7.481,floor,4.331,3.192,3.716,tintBy(side,.892));
  band(7.004,7.454,floor,4.347,.108,.529,side);
  band(7.372,7.475,floor,4.331,.431,.847,tintBy(side,.87));
  band(7.397,11.076,floor,4.375,.102,.328,tintBy(cream,.814));
  // Return toward the internal corridor is visible on the right.
  band(8.316,10.685,floor,4.267,.329,.355,gap);
  face(8.399,10.609,floor+.009,4.197,.36,slate,sill);
  face(8.413,9.396,floor+.053,3.719,.374,tintBy(side,.532));
  for(const u of [8.373,9.369,10.514])band(u,u+.068,floor,3.989,.334,.384,silver);
  band(8.339,10.692,3.765,4.227,.37,.397,side);
  face(9.477,10.513,floor+.016,3.767,.366,tintBy(side,.681));
  for(const v of [.344,3.702])band(7.453,11.025,floor,1.548,v-.019,v+.02,sill);
  // Floor tiles, walking mat, grille in front of the lift.
  band(6.792,12.252,floor-.052,floor+.008,.235,3.773,side);
  for(let i=0;i<9;i++)for(let j=0;j<6;j++){
    const u=6.804+i*.6,v=.242+j*.582;
    const c=tintBy(cream,.935-.096*Math.abs(2-j)/3-.115*(i/9));
    mesh.quad([pt(u,v,1.486),pt(u+.597,v,1.486),pt(u+.597,v+.58,1.486),pt(u,v+.58,1.486)],up,c);
  }
  band(7.379,8.44,1.483,1.491,1.334,2.712,black);
  for(let i=0;i<25;i++){
    const x=7.391+i*.041;
    band(x,x+.008,1.49,1.493,1.338,2.709,slate,false);
  }
  band(11.109,11.517,1.484,1.495,1.754,2.309,slate);
  band(6.686,6.929,floor,1.489,1.273,2.846,silver);
  for(let i=0;i<3;i++)band(6.719+i*.046,6.738+i*.046,1.488,1.491,1.291,2.842,gap);
  // Tall fixed panes at the north corner between the sill and beam.
  const front=wallFrame(api.glass,at(0,3.98),at(1,3.98),-1,road);
  for(let i=0;i<4;i++){
    const x=6.96+.9225*i;
    front.face(x+.026,x+.889,1.731,3.589,.067,[.243,.296,.333,GLAZING],[.69,.794,.868,GLAZING]);
    face(x+.021,x+.89,3.616,4.83,4.049,S.panel);
    face(x+.024,x+.888,floor,1.731,4.045,S.panel);
  }
  band(6.96,10.673,3.572,4.413,3.813,4.009,side);
  band(6.955,10.673,1.736,1.797,3.579,4.091,trim);
  for(const u of [7.754,9.652,11.479]){
    line([u,2.063,4.334],[u,2.063,4.29],.131,slate,12);
    line([u,2.063,4.291],[u,2.063,4.284],.099,S.lamp,14);
  }
  // Inset service doors on both sides of the lift alcove.
  for(const d of [.953,3.108]){
    band(11.082,12.167,floor,3.887,d-.009,d+.009,sill);
    band(11.124,12.128,1.518,3.843,d-.015,d+.015,side);
    line([11.366,d-.047,2.512],[11.366,d+.056,2.512],.036,silver,9);
    band(11.08,12.185,3.883,4.344,d-.018,d+.018,cream);
  }
  liftFace(mesh,west,S,api);
  doorGlass(mesh,west,S,api);
}
