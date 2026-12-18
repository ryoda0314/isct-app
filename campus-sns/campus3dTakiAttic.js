// West alcove at the head of the stairs. The high table, upholstered
// stools, narrow rack and low cable stand are visible in IMG_1067 at
// 00:04–00:07, IMG_0723 at 03:02–03:10 and IMG_1080 01:01–01:06.
import { paint, plazaSpace, ASH, ALLOY, FELT } from "./campus3dTakiSpace.js";
import { steel, black, white, rubber, rounded, hoop, runTube, bentBack, itemFrame } from "./campus3dTakiJoinery.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";
import { notebook } from "./campus3dTakiOffice.js";
import { mobileBoard } from "./campus3dTakiBoard.js";
import { galleryDetails, galleryFittings } from "./campus3dTakiGallery.js";
import { studyFittings } from "./campus3dTakiStudy.js";
import { matFittings } from "./campus3dTakiMats.js";
import { rackFittings } from "./campus3dTakiRacks.js";
import { studioFittings } from "./campus3dTakiStudio.js";
import { studyDetails } from "./campus3dTakiStudyWalls.js";

const grey=paint(0xb3b3ad),warm=paint(0xe6ded0),dark=paint(0x514035),mesh=paint(0x696054,ALLOY);
const board=paint(0xdec79e,56),edge=paint(0xb79264),oak=paint(0xb18b5d,ASH),ply=paint(0x986939,ASH);
const highBoard=paint(0xc8ad88,56);

function whiteLoop(g,h,it) {
  const cloth=paint(it.cloth,FELT);
  hoop(g,.185,.011,white,.0075,16);
  for(let j=0;j<3;j++){
    const a=g.at(0,0,0,Math.PI*2*j/3);
    runTube(a,[[.184,0,.013],[.17,0,h-.066],[.16,0,h-.047],[.105,0,h-.039]],.0073,white,5);
    a.tube([.185,0,.003],[.185,0,.012],.009,grey,grey,5);
  }
  g.turn(0,0,[[h-.057,.008],[h-.047,.148,white],[h-.041,.168,white],
    [h-.038,.175,cloth],[h-.012,.175,cloth],[h-.003,.167,cloth],[h,.156,cloth]],16,cloth);
}

function highBack(g){
  const cloth=paint(0x665d54,FELT);
  for(let i=0;i<4;i++){
    const a=g.at(0,0,0,i*Math.PI/2+.705);
    a.tube([.244,0,.012],[.094,0,.651],.012,steel,null,6);
    a.tube([.244,0,0],[.244,0,.016],.014,rubber,rubber,6);
  }
  hoop(g,.186,.246,steel,.009,18);
  g.turn(0,0,[[.618,.041],[.633,.155,steel],[.649,.201,cloth],
    [.681,.215,cloth],[.691,.204,cloth],[.695,.143,cloth]],20,cloth);
  bentBack(g,[[-.024,.65],[-.016,.89],[-.009,.944],[.008,.968],[.039,.976],[.05,.946],[.021,.67]],.214,1.218,cloth);
}

function ledge(g){
  rounded(g,.55,1.57,.051,1.012,.032,dark,paint(0x3c3029));
  for(const s of [-1,1]) {
    for(const t of [-1,1]){
      const p=[s*.249,t*.745,.008];
      g.tube(p,[s*.179,t*.642,1.015],.014,steel,null,7);
      g.tube([p[0],p[1],0],p,.019,rubber,null,6);
    }
    g.box(-.235,.234,s*.712-.015,s*.712+.015,.297,.328,steel);
    g.box(s*.23-.015,s*.23+.015,-.73,.73,.291,.323,steel);
  }
  g.box(-.025,.193,.723,.768,1.044,1.108,black);
  for(let i=0;i<3;i++)g.plane(.001+i*.064,.044+i*.064,.722,1.052,1.092,steel);
  runTube(g,[[.083,.763,1.086],[.09,.801,1.038],[.034,.803,.457],[.051,.772,.039]],.005,black,5);
}

function tallTable(M,g) {
  rounded(g,.839,1.90,.029,.963,.03,board,edge);
  rounded(g,.56,1.33,.009,.008,.022,white,grey);
  for(const s of [-1,1]) {
    for(const u of [-1,1])g.tube([s*.224,.583*u,.027],[s*.298,.655*u,.961],.021,white,null,7);
    g.box(s*.277-.019,s*.277+.019,-.785,.786,.926,.967,black);
  }
  // Surface strip and a single open notebook at the end by the glass.
  g.box(-.138,.138,.906,.934,.994,1.046,grey);
  for(let j=0;j<3;j++)g.box(-.11+j*.074,-.06+j*.074,.903,.907,1,1.034,milk);
  notebook(M,g.at(.084,.319,.994,-Math.PI*.48),false);
}
const milk=paint(0xf2ede3);

function crate(M,g){
  for(let i=0;i<3;i++) {
    for(const side of [-1,1])g.box(-.417,.417,side*.13-.009,side*.13+.009,.012+i*.077,.078+i*.077,ply);
  }
  for(const h of [0,.219,.936]){
    for(let j=0;j<4;j++){
      const q=-.135+j*.07;
      g.box(-.415,.416,q,q+.062,h,h+.031,j%2?ply:oak);
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const q=-.135+j*.07;
      g.box(s*.409-.013,s*.409+.013,q,q+.062,0,.948,j%2?oak:ply);
    }
    g.box(s*.38-.018,s*.38+.018,.087,.132,.025,.951,ply);
  }
  for(let j=0;j<4;j++){
    const a=g.at(-.297+.187*j,-.009,.25,j%2?.06:-.012);
    a.box(-.084,.084,-.124,.124,0,.016+.004*j,white);
    printTop(M,a,j%2?"flyer":"guide",-.084,.084,-.119,.12,.017+.004*j);
  }
  printTop(M,g,"tabletop",-.373,-.052,-.081,.071,.968);
  pump(g.at(.26,-.032,.968));
}

function pump(g){
  g.box(-.058,.058,-.051,.051,0,.172,white);
  g.box(-.052,.052,-.052,-.049,.034,.151,warm);
  g.turn(0,0,[[.171,.049],[.183,.023,white],[.193,.021,white],[.194,.007,steel],[.231,.007,steel]],9,white);
  g.box(-.017,.072,-.013,.01,.229,.243,white);
  g.tube([.07,0,.234],[.087,0,.204],.006,white,null,6);
}

function sideTable(M,g,h,pale){
  const r=.285;
  g.turn(0,0,[[h-.026,.279],[h-.021,r,pale?grey:rubber],[h-.003,r,pale?milk:dark],
    [h,r-.008,pale?white:dark]],24,pale?white:dark);
  for(let j=0;j<3;j++){
    const a=g.at(0,0,0,j*2*Math.PI/3);
    runTube(a,[[0,0,.014],[.252,0,.014],[.263,0,h-.022]],.009,white);
  }
  if(!pale)return;
  printTop(M,g,"forms",-.152,.044,-.163,.116,h+.001);
  const base=g.at(.083,.025,h+.001);
  base.turn(0,0,[[.001,.069],[.012,.069,black],[.014,.051,rubber]],10,rubber);
  base.tube([0,0,.01],[0,0,.281],.011,rubber,null,7);
  base.tube([-.123,0,.281],[.035,0,.281],.015,black,black,7);
  const arc=Array.from({length:13},(_,j)=>[-.084,.091*Math.cos(j*Math.PI/12),.18+.116*Math.sin(j*Math.PI/12)]);
  runTube(base,arc,.011,black);
  for(const s of [-1,1])base.tube([-.084,s*.108,.157],[-.084,s*.064,.157],.053,black,rubber,9);
  for(let i=0;i<2;i++)hoop(base.at(-.133,-.047),.088+i*.014,.008+i*.004,rubber,.0029);
}

const drawers={
  ...galleryFittings,...studyFittings,...studioFittings,...rackFittings,...matFittings,whiteLoop,highBack,darkHigh:ledge,
  atticHigh:(g,h,it,M)=>tallTable(M,g),
  crateStand:(g,h,it,M)=>crate(M,g),
  atticDoorMat:(g,h)=>g.box(-.46,.46,-.305,.305,0,h,paint(0x454448,FELT)),
  pumpStand:g=>{
    g.box(-.119,.119,-.102,.105,0,.017,white);
    g.box(-.014,.014,.043,.072,.01,.877,white);
    g.box(-.092,.092,-.074,.095,.804,.823,grey);
    pump(g.at(0,0,.823));
  },
  headphones:(g,h,it,M)=>sideTable(M,g,h,true),
  discLow:(g,h,it,M)=>sideTable(M,g,h,false)
};

export function atticFitting(M,it,r,z0,z1){
  if(r.length!==4 || !it.style)return false;
  if(it.kind==="wboard")return mobileBoard(M,it,r,z0,z1);
  if(!Object.hasOwn(drawers,it.style))return false;
  drawers[it.style](itemFrame(M,r,z0),z1-z0,it,M);
  return true;
}

export function atticWalls(M,zf) {
  const g=plazaSpace(M.m,zf);
  galleryDetails(M,g);
  studyDetails(M,g,zf);
  // Narrow flush access door behind the note board and the returned skirting.
  const wall=g.at(7.259,7.025,0,Math.PI/2);
  wall.box(-.37,.374,-.008,0,0,2.084,grey);
  wall.box(-.365,.368,-.01,-.006,0,2.077,milk);
  g.box(7.24,7.273,2.74,7.659,0,.061,grey);
  g.box(1.49,7.257,7.636,7.655,0,.061,grey);
  // The gallery pier and the window are at the top of a stair. Only
  // fixed fittings and prints here. Moving items have a footprint above.
  const a=g.at(5.829,13.44,0,Math.PI);
  a.box(-.163,.156,-.034,.013,.008,.063,edge);
  a.box(-.096,.096,-.038,-.011,.032,.053,steel);
  a.box(-.112,-.105,-.041,-.007,.03,.207,grey);
  printPanel(M,g.at(5.27,13.542),"exit",-.081,.081,-.011,2.16,2.325);
  for(const [x,z] of [[2.42,1.57],[3.28,2.27],[4.3,1.62],[5.48,2.45],[6.246,1.631]]){
    printPanel(M,g.at(x,7.649,0,Math.PI),"flake",-.075,.075,-.009,z,z+.15);
  }
  for(const [y,z] of [[7.311,1.35],[9.8,1.888],[10.523,1.173]]){
    printPanel(M,g.at(13.43,y,0,-Math.PI/2),"flake",-.073,.073,-.015,z,z+.146);
  }
}
