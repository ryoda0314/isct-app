// Two terminals and the small wheeled cupboard by the office. Their
// three widths and the slope of the displays come from the walk from
// 109.4 s past the screens at 111.87 to the reverse view at 115.43.
import { paint, ALLOY, PERFORATED, LCD, plazaSpace } from "./campus3dTakiSpace.js";
import { steel, white, black, rubber, rounded } from "./campus3dTakiJoinery.js";
import { wheel } from "./campus3dTakiLanding.js";
import { lettering } from "./campus3dTakiLetters.js";
import { printPanel, printFace, printTop } from "./campus3dTakiPrints.js";

const charcoal=paint(0x3b3a3b),matte=paint(0x252529),dark=paint(0x464446);
const satin=paint(0x68676a,ALLOY),silver=paint(0xbab9b6,ALLOY),fair=paint(0xe8e7e1);
const onyx=paint(0x191a21,LCD),slot=paint(0x13141c),label=paint(0xebe16a);
const red=paint(0xbd4441),tint=paint(0x8b8b8a,PERFORATED),ivory=paint(0xf4f2ee);

function skew(M,g,key,cx,y,z,w,h,a){
  const c=Math.cos(a),s=Math.sin(a);
  const p=(u,v)=>[cx+u*c-v*s,y,z+v*c+u*s];
  printFace(M,g,key,[p(-w/2,-h/2),p(w/2,-h/2),p(w/2,h/2),p(-w/2,h/2)],[0,-1,0]);
}

function hallMachine(g,h,it,M){
  for(const s of [-1,1]){
    const x=s*.281;
    rounded(g.at(x,.007),.102,.799,.016,.001,.004,rubber,rubber,1);
    for(const y of [-.23,.211])g.tube([x*.8,y,.003],[x*.8,y,.054],.024,rubber,null,6);
    g.box(x*.85-.01,x*.85+.01,-.273,.262,.039,.074,black);
  }
  g.box(-.265,.265,-.252,.254,.051,.764,charcoal);
  g.box(-.26,.26,-.277,-.242,.056,.741,dark);
  g.box(-.259,.259,-.28,-.276,.071,.734,charcoal);
  g.tube([-.211,-.277,.469],[-.211,-.292,.469],.013,steel,silver,8);
  g.box(-.258,.258,-.281,-.275,.731,.743,matte);
  g.box(-.268,.268,-.286,.256,.747,.781,black);
  g.box(-.267,.267,-.279,.257,.78,.79,matte);
  // Set back the output slot under the head instead of drawing a
  // dark stripe. The return is visible when walking along the desks.
  g.box(-.257,.257,-.022,.253,.785,1.214,slot);
  for(const s of [-1,1]){
    const x=.263*s,u=.249*s;
    g.box(Math.min(u,x),Math.max(x,u),-.208,.254,.775,1.058,charcoal);
    g.face([x,-.217,.965],[x,.254,.965],[x,.254,1.236],[x,-.113,h],[s,0,0],charcoal);
  }
  g.box(-.26,.26,.246,.255,1.202,1.235,charcoal);
  g.face([-.264,-.113,h],[.264,-.113,h],[.264,.255,1.234],[-.264,.255,1.234],[0,.255,.967],dark);
  g.face([-.264,-.216,.967],[.264,-.216,.967],[.264,-.112,h],[-.264,-.112,h],[0,-.962,.274],matte);
  g.box(-.26,.26,-.216,.157,.949,.967,slot);
  const screen=(w,z,ht,ink)=>{
    const y=t=>-.216+.284*(t-.967)-.003;
    g.face([-w,y(z),z],[w,y(z),z],[w,y(z+ht),z+ht],[-w,y(z+ht),z+ht],[0,-.962,.274],ink);
  };
  screen(.185,1.003,.291,onyx);
  screen(.112,1.302,.012,ivory);
  printPanel(M,g,"terminal",-.161,.161,-.203,1.033,1.269,.067);
  g.plane(-.246,-.179,-.211,.985,1.016,label);
  g.plane(-.232,-.189,-.212,.994,.999,dark);
  g.box(-.054,.048,-.226,-.159,.789,.798,slot);
  g.box(-.046,.039,-.216,-.207,.798,.799,steel);
  skew(M,g,"terminalCard",it.position?.085:.014,-.284,.574,.296,.18,it.position?.87:.037);
  // A loose sheet over the side of the near terminal.
  const s=it.position?-1:1,x=.269*s;
  g.tube([x,-.102,1.091],[x*1.082,-.102,1.091],.025,satin,silver,9);
  const p=g.at(s*.397,-.168,0,-s*.433);
  skew(M,p,"terminalSlip",0,-.018,.943,.316,.211,-s*.556);
  g.tube([x*1.066,-.099,1.078],[x*1.066,-.131,1.043],.003,black,null,5);
  g.box(x*1.066-.013,x*1.066+.013,-.134,-.111,1.038,1.057,satin);
}

function hallCart(g,h,it,M){
  for(const s of [-1,1])for(const t of [-1,1])wheel(g,.228*s,t*.204,1.067+s*.92+t);
  g.box(-.261,.261,-.216,.229,.059,.776,black);
  for(const s of [-1,1]){
    const x=s*.128;
    g.box(x-.125,x+.125,-.239,-.213,.097,.752,dark);
    g.box(.413*x-.007,.413*x+.007,-.25,-.233,.529,.634,slot);
  }
  g.tube([.072,-.234,.704],[.072,-.249,.704],.013,satin,silver,7);
  rounded(g,.537,.506,.012,.774,.03,charcoal,dark,2);
  g.box(-.217,.155,-.211,.107,.804,.824,fair);
  printTop(M,g,"terminalSlip",-.21,.153,-.204,.103,.825);
  g.box(-.115,.129,.013,.076,.823,.839,steel);
  printPanel(M,g,"terminalStand",-.073,.107,.018,.838,1.075,.047);
  for(let i=0;i<2;i++){
    const x=.118+i*.059,y=i?.104:-.081;
    g.turn(x,y,[[.812,.019],[.83,.019,black],[.873,.011,silver],
      [.926,.017,steel],[.939,.014,rubber]],8,steel);
  }
}

function hallGrille(g,h){
  g.box(-2.129,2.129,-.107,.107,0,h,ivory);
  g.box(-2.13,2.129,-.118,-.104,.009,.044,fair);
  g.box(-.027,1.248,-.114,-.106,.015,h-.015,satin);
  g.plane(-.02,1.239,-.116,.025,h-.024,tint);
  g.box(-.022,1.244,-.119,-.114,2.08,2.099,steel);
  for(const x of [-1.272,-1.202,-.746])g.box(x-.013,x+.013,-.126,-.101,.031,h,fair);
  const p=plazaSpace(g.m,g.z0);
  // Cover the narrow return to the stair beyond the grille.
  p.box(15.012,15.953,39.144,39.306,0,h,white);
  p.box(15.951,16.157,38.886,39.043,0,h,ivory);
  // Shallow panel at ankle level and the Gardener name next to the
  // original office door. The moving leaves belong to the door layer.
  p.box(16.227,17.037,43.108,43.132,.083,1.212,steel);
  p.box(16.235,16.514,43.106,43.119,.092,1.202,white);
  p.box(16.521,17.031,43.106,43.119,.092,1.202,white);
  p.tube([16.775,43.111,1.004],[16.775,43.06,1.004],.062,steel,steel,14);
  p.tube([16.775,43.062,1.004],[16.775,43.047,1.004],.049,red,red,12);
  lettering(p.at(19.936,43.118,1.47),"TAKI PLAZA GARDENER",1.371,.075,steel,.0051);
  for(const y of [41.163,42.694]) {
    p.tube([16.156,y,2.556],[16.883,y,2.556],.019,white,null,8);
    p.tube([16.88,y,2.551],[16.88,y,3.185],.019,white,null,8);
    p.box(16.842,16.914,y-.031,y+.031,2.94,2.965,steel);
  }
  p.box(16.13,20.902,40.997,41.147,2.737,3.2,white);
  p.box(16.172,20.89,41.136,43.14,3.163,3.186,paint(0xa8a69d));
}

export const terminalFittings={hallMachine,hallCart,hallGrille};
