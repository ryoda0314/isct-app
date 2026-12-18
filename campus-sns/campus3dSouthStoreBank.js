import { storeColor,SHOP_STEEL,SHOP_PLASTIC,SHOP_LAMINATE,SHOP_DISPLAY } from "./campus3dSouthStoreMaterials.js";
import { shopFace } from "./campus3dShop.js";
import { cafeFace } from "./campus3dSouthStoreIndoorInk.js";

const color=v=>storeColor(v,SHOP_PLASTIC);
const ink=color(0x333236),dark=color(0x131723),white=color(0xf2f2f1);
const steel=storeColor(0xc5c5c6,SHOP_STEEL),screen=storeColor(0x848198,SHOP_DISPLAY);
const panel=storeColor(0xeff1f6,SHOP_LAMINATE),red=color(0x9d2537),burgundy=color(0x762438);
const paper=color(0xfaf9f6);
const mark=(M,G,k,l,r,y,z,h)=>shopFace(M,k,[[l,y,z],[r,y,z],[r,y,h],[l,y,h]].map(G.pt),G.world([0,-1,0]));

// Extrusion of the rounded hood. The ATM crown is smaller than the
// body and set back from its mouth. IMG_1393 62.21, 64.33 and 64.733.
function hood(G,x,y,u,z,width,height,r,c){
  const x0=x-width/2,x1=x+width/2,h=z+height,points=[];
  for(const side of [-1,1]){
    const a=side>0 ? x1-r : x0+r;
    for(let i=0;i<=6;i++){
      const t=(side<0?0:1)*Math.PI*.5+i*Math.PI/12;
      points.push([a-r*Math.cos(t),h-r+r*Math.sin(t)]);
    }
  }
  points.unshift([x0,z]);
  points.push([x1,z]);
  for(let i=1;i<points.length;i++){
    const [s,t]=points[i-1],[p,q]=points[i],d=Math.hypot(p-s,q-t);
    G.face([s,y,t],[s,u,t],[p,u,q],[p,y,q],[(t-q)/d,0,(p-s)/d],c);
    for(const [v,n] of [[y,-1],[u,1]]){
      for(const point of [[x,v,z],[s,v,t],[p,v,q]])G.m.vert(...G.pt(point),G.world([0,n,0]),c);
    }
  }
}
function machine(G,M,shade){
  // Two independent steel skis run along the floor. Keep the opening
  // for the banknotes below the scanner clear through its entire width.
  for(const x of [-.235,.235]){
    G.box(x-.036,x+.036,-.395,.31,.001,.012,steel);
    G.box(x-.028,x+.028,-.28,.28,.013,.053,ink);
  }
  G.box(-.21,.21,-.246,.284,.021,.058,ink);
  G.box(-.203,.203,-.234,.219,.057,.622,panel);
  G.box(-.245,.233,.007,.316,.046,1.575,burgundy);
  G.box(-.244,-.201,-.254,.011,.047,1.561,red);
  G.box(-.201,.21,-.019,.166,.612,1.345,white);
  hood(G,0,-.177,.226,1.418,.459,.292,.066,red);
  hood(G,0,-.214,.143,1.322,.491,.233,.079,white);
  cafeFace(M.finishes,G,"atm",-.177,.177,-.182,1.557,1.684);
  // Curved tray and the two side cheeks of the slot at hand height.
  for(const side of [-1,1]){
    const x=.209*side,l=x-.014,r=x+.014;
    G.box(l,r,-.274,.006,.733,1.418,white);
    G.box(l+.003,r-.003,-.242,-.004,.598,.738,white);
    G.box(l-.002,r+.002,-.275,-.192,1.388,1.481,white);
    G.box(l,r,-.264,.06,.084,.555,white);
    G.tube([x,-.251,.596],[x,-.277,.724],.012,panel,null,7);
  }
  G.box(-.216,.216,-.265,.045,.555,.617,panel);
  G.box(-.189,.189,-.253,-.005,.623,.629,steel);
  G.box(-.219,.218,-.208,.033,.621,1.376,edge);
  G.box(-.188,.19,-.221,-.209,.731,.821,steel);
  for(const h of [.685,.743,.777])G.box(-.107,.059,-.225,-.218,h,h+.013,ink);
  G.box(-.147,-.093,-.264,-.213,.623,.816,color(0xb5995c));
  G.box(-.204,.204,-.297,-.069,.818,.887,white);
  G.box(-.177,.159,-.298,-.088,.872,.897,steel);
  G.box(-.159,.141,-.298,-.286,.88,.889,dark);
  G.box(-.024,.038,-.302,-.284,.856,.874,color(0x9bfffd));
  G.box(.104,.181,-.31,-.213,.821,.881,ink);
  G.box(.111,.174,-.312,-.282,.832,.864,steel);
  G.box(-.191,.19,-.226,-.16,.892,1.395,white);
  G.box(-.17,.173,-.239,-.203,.923,1.297,dark);
  G.plane(-.157,.157,-.241,.935,1.286,screen);
  mark(M,G,50,-.147,.145,-.242,.957,1.276);
  G.box(-.152,.155,-.239,-.206,1.321,1.417,white);
  G.tube([.004,-.237,1.375],[.004,-.249,1.375],.024,dark,dark,13);
  G.tube([.004,-.239,1.316],[.004,-.249,1.316],.016,steel,steel,10);
  for(const y of [-.246,.319])G.box(.117,.157,y,y+.004,1.341,1.393,burgundy);
  G.plane(.091,.174,-.237,.461,.493,steel);
  // A subdued bank mark on the drawer. No captured imagery.
  G.line(-.112,-.24,.04,-.24,.303,.329,.003,steel);
  G.line(.024,-.24,.071,-.24,.237,.417,.003,steel);
  G.plane(-.035,.141,-.24,.397,.426,steel);
  G.plane(-.138,.126,-.241,.276,.287,edge);
  shade(M.veil,G,0,0,.289,.349,0,"table");
}
const edge=color(0xc7c6c8);
export function bankItem(M,G,it,w,d,h,shade){
  const a=-w/2,b=w/2,f=-d/2,t=-f;
  switch(it.storeCafe){
  case "bankMachine":machine(G,M,shade);break;
  case "bankCase":G.box(a,b,f,t,0,h,red);break;
  case "bankFace":
    G.box(a,b,f,t,0,h,paper);
    mark(M,G,36,a,b,f-.002,.089,h);
    G.plane(a,b,f-.002,.071,.09,color(0x243579));
    for(let i=0;i<9;i++){
      const x=a+.021+i*(w-.033)/9;
      G.plane(x,x+.053,f-.003,.016,.055,[ink,red,burgundy,edge,screen][i%5]);
      G.plane(x+.004,x+.047,f-.005,.027,.034,paper);
    }
    break;
  case "suspension":G.tube([0,0,0],[0,0,h],.0027,steel,null,5);break;
  default:return false;
  }
  return true;
}
