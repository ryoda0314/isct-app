import { storeColor,SHOP_PLASTIC,SHOP_CHROME,SHOP_STEEL,SHOP_LAMINATE,SHOP_DISPLAY } from "./campus3dSouthStoreMaterials.js";
import { shopFace } from "./campus3dShop.js";
import { cafeFace } from "./campus3dSouthStoreIndoorInk.js";

// View from the customer. Local -y is the front. The shiny heads stand
// slightly outside the plane of the cup shelves, as in IMG_1393 14.767.
const shell=c=>storeColor(c,SHOP_PLASTIC);
const black=shell(0x171519),coal=shell(0x262328),slate=shell(0x504e4d),oak=shell(0xc4a878);
const white=shell(0xf6f5ef),gold=shell(0xe5d5ab),ivory=shell(0xeeebdd);
const rim=storeColor(0xbebbbb,SHOP_STEEL),mirror=storeColor(0xe9e6dd,SHOP_CHROME);
const worktop=storeColor(0xfbf8f0,SHOP_LAMINATE),touch=storeColor(0x33303a,SHOP_DISPLAY);
const face=(M,G,tile,l,r,y,z,h)=>shopFace(M,tile,[[l,y,z],[r,y,z],[r,y,h],[l,y,h]].map(G.pt),G.world([0,-1,0]));
const sign=(M,G,tile,l,r,u,v,h)=>shopFace(M,tile,[[l,u,h],[r,u,h],[r,v,h],[l,v,h]].map(G.pt),G.up);

function brewer(G,M,kind,w,d,h) {
  const r=w*.49,f=-d*.5,back=d*.5;
  const cream=kind==="cream",large=kind==="notice",chrome=kind==="espresso";
  G.box(-r,r,f+.082,back,.034,h-.015,black);
  G.box(-r+.015,r-.015,f+.033,back-.02,.002,.037,coal);
  for(const x of [-r,r-.008])G.box(x,x+.008,f+.026,back,.015,h,rim);
  for(const z of [.018,.049,.337,h-.032])G.box(-r,r,f+.008,f+.095,z,z+.016,slate);
  // Gently curved smoke-coloured cup guard, with an inset front.
  const guard=(x)=>f-.016+.042*x*x/(r*r);
  for(let i=0;i<9;i++){
    const a=(i/4.5-1)*r,b=((i+1)/4.5-1)*r;
    const x=-(a+b)*.042/(r*r),n=[x,-1,0];
    for(const [l,u,c] of [[.015,.064,cream?gold:black],[.064,.268,i===2?slate:coal],[.268,.319,black]]){
      G.face([a,guard(a),l],[b,guard(b),l],[b,guard(b),u],[a,guard(a),u],n,c);
    }
  }
  G.box(-r,r,f+.004,f+.093,.319,h-.006,black);
  G.box(-r+.012,r-.012,f-.0003,f+.006,.398,h-.045,touch);
  G.turn(0,f-.008,[[.304,.027],[.312,.032,rim],[.348,.032,mirror],[.35,.029,rim]],10,mirror);
  G.box(-.034,.034,f-.025,f+.044,.333,.358,slate);
  if(chrome || kind==="plain"){
    face(M,G,49,-r+.017,r-.017,f-.002,.48,h-.064);
    G.box(-r+.014,r-.014,f-.003,f+.009,.378,.386,gold);
    for(let i=0;i<7;i++)G.plane(-.044+i*.013,-.039+i*.013,f-.002,.423,.426,ivory);
  }else{
    const key=large?"loyalty":cream?"tea":"blend";
    G.box(-r,r,f-.006,f+.02,.358,h-.018,slate);
    cafeFace(M.finishes,G,key,-r+.003,r-.003,f-.008,.36,h-.02);
  }
  if(cream||large)G.plane(-r*.66,r*.66,f-.02,.053,.115,large?white:gold);
  if(cream)for(let i=-2;i<=2;i++)G.plane(i*.024-.006,i*.024+.003,f-.021,.069,.092,black);
  G.box(-r,r,f+.036,back-.014,h-.014,h,coal);
}

function holders(G,w,d,h){
  const r=w*.49,f=-d*.5;
  G.box(-r,r,f+.233,d*.5,0,h,black);
  for(const x of [-r,r-.008])G.box(x,x+.008,f,d*.5,0,h,slate);
  for(const [j,z] of [0,.084,.196,.285,.396,.518,.636,h-.009].entries()){
    G.box(-r,r,f,f+.239,z,z+.009,coal);
    G.box(-r,r,f-.005,f+.005,z,z+.019,rim);
    if(j>5)continue;
    if(j===0||j===4||j===5){
      for(let k=0;k<2;k++){
        const x=(k-.5)*r;
        G.turn(x,f+.057,[[z+.01,.026],[z+.06,.037,j===4?white:ivory],
          [z+.063,.038,white],[z+.063,.033,rim],[z+.051,.032,slate]],9,slate);
      }
    }else for(let i=0;i<6;i++){
      const x=(i-2.5)*r*.325,y=f-.006+Math.sin(i*4.7)*.016;
      G.box(x-.011,x+.012,y,f+.132,z+.018,z+.036+.012*(i%2),i%3?white:gold);
      G.box(x-.01,x+.01,y-.012,f+.12,z+.031,z+.051+.003*i,white);
    }
  }
}

function steelBin(G,w,d,h){
  const a=-w/2,b=w/2,f=-d*.5,l=h-.136;
  G.box(a+.01,b-.01,f+.013,d*.5-.007,0,.495,black);
  G.box(a,b,f+.021,d*.5-.007,.492,h-.018,coal);
  G.box(a,b,f-.012,d*.5,h-.02,h,rim);
  G.box(a+.071,b-.071,f-.01,f+.033,h,h+.001,black);
  for(let i=0;i<11;i++)G.box(a+.087+i*.011,a+.093+i*.011,f,f+.018,h+.001,h+.002,white);
  G.box(a+.007,b-.007,f-.002,f+.048,l-.006,l+.008,slate);
  G.box(a+.011,b-.011,f-.004,f+.022,.473,.491,slate);
  // Gathered edge of the liner below the removable lid.
  for(let i=0;i<9;i++){
    const l=a+i*w/9,r=l+w/9,z=.463+.026*Math.sin(4.2*i);
    G.face([l,f+.013,z],[r,f-.007,z-.012],[r,f,.504],[l,f-.001,.501],[0,-1,.24],i%3?rim:slate);
  }
}

export function coffeeItem(M,G,it,w,d,h,shadow){
  const r=w*.5,a=-r,b=d*.5,f=-b;
  switch(it.storeCafe){
  case "coffeeBench":
    G.box(a+.019,r-.019,f+.042,b,0,.08,slate);
    G.box(a+.005,r-.005,f+.018,b,.056,h-.022,oak);
    G.box(a,r,f-.015,b,h-.028,h,worktop);
    for(let x=a+.44;x<r;x+=.421)G.box(x,x+.003,f+.016,f+.019,.058,h-.028,slate);
    G.box(a+.058,a+.45,f+.007,f+.015,.18,.579,shell(0xd9c193));
    G.box(a+.047,a+.461,f-.003,f+.02,.562,.596,oak);
    shadow(M.veil,G,0,0,r,b,0,"table");break;
  case "brewer": brewer(G,M,it.finishCode,w,d,h);break;
  case "cups": holders(G,w,d,h);break;
  case "cafeBin":
    steelBin(G,w,d,h);
    shadow(M.veil,G,0,0,r,b,0,"table");break;
  case "tissues":
    G.box(a,r,f,b,0,h*.68,white);
    G.turn(0,0,[[h*.68,.056],[h*.85,.048,white],[h,.042,white]],10,ivory);break;
  case "guard":
    G.box(a,r,f,b,.012,h,rim);
    G.box(a-.007,r+.007,f-.008,b,h-.01,h,white);break;
  case "coupons":
    G.box(a+.03,r-.03,f+.024,b,.016,h,white);
    G.box(a-.009,r+.009,f-.044,b+.04,.004,.016,rim);
    for(const [i,tile] of [45,42,34,37,38,41].entries()){
      const z=.389+.174*i;
      G.box(a,r,f+.003,b,z,z+.169,ivory);
      face(M,G,tile,a+.014,r-.013,f,z+.006,z+.166);
      G.box(a,r,f-.025,b,z,z+.006,rim);
    }break;
  case "lidded":
    G.box(a+.017,r-.017,f+.009,b-.009,.012,h-.062,white);
    G.box(a,r,f,b,h-.057,h,worktop);
    G.box(a+.013,r-.013,f+.009,b-.009,h-.063,h-.057,rim);
    for(const x of [a+.105,r-.105]){
      G.box(x-.024,x+.024,f-.013,f+.007,h-.092,h-.018,ivory);
      G.box(x-.015,x+.015,f-.012,f,h-.159,h-.079,rim);
    }
    sign(M,G,39,a+.032,r-.06,f+.132,b-.07,h+.001);
    shadow(M.veil,G,0,0,r,b,0,"table");break;
  case "miniRack":
    G.box(a,r,f,b,.002,.009,white);
    for(const x of [a+.02,r-.02])G.tube([x,0,0],[x,0,h],.006,rim);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const x=(i-1)*w/3,z=.173+j*.193;
      G.box(x-.072,x+.072,f+.02,b,z,z+.184,white);
      face(M,G,12+(i+j)%3,x-.069,x+.07,f+.018,z+.009,z+.181);
      G.box(x-.078,x+.078,f+.008,f+.017,z+.021,z+.027,rim);
    }
    G.turn(-.143,0,[[.708,.036],[.812,.041,white],[.823,.014,rim],[.841,.01,shell(0xe466a3)]],10,white);
    G.box(-.151,-.099,-.012,.012,.839,.853,shell(0xe97b9a));break;
  default: return false;
  }
  return true;
}
