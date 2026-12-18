import { storeColor,SHOP_PLASTIC,SHOP_STEEL,SHOP_DISPLAY,SHOP_WOOD } from "./campus3dSouthStoreMaterials.js";
import { shopFace } from "./campus3dShop.js";

const shell=c=>storeColor(c,SHOP_PLASTIC);
const white=shell(0xf7f4ed),paper=shell(0xfdfdf9),edge=shell(0xd3cfc9),navy=shell(0x293050);
const slate=shell(0x75788a),ink=shell(0x393945),rubber=shell(0x191b23),bronze=shell(0x998361);
const rim=storeColor(0xc8cacc,SHOP_STEEL),top=storeColor(0xd6bc8c,SHOP_WOOD);
const view=storeColor(0x303444,SHOP_DISPLAY);
const face=(M,G,tile,l,r,y,z,h)=>shopFace(M,tile,[[l,y,z],[r,y,z],[r,y,h],[l,y,h]].map(G.pt),G.world([0,-1,0]));
const lid=(M,G,tile,l,r,u,v,h)=>shopFace(M,tile,[[l,u,h],[r,u,h],[r,v,h],[l,v,h]].map(G.pt),G.up);

// The copier is visible from the rear through the entry at 76.20 s.
// Preserve the projecting output tray against the blue-black scanner.
function copier(M,G,w,d){
  const a=-w*.5,b=-a,t=-d*.5,u=-t;
  for(const x of [a+.08,b-.09])for(const y of [t+.08,u-.08])
    G.turn(x,y,[[.007,.025],[.043,.029,rubber],[.057,.021,ink]],8,ink);
  G.box(a+.014,b-.023,t+.016,u,.053,.653,edge);
  for(let i=0;i<4;i++){
    const z=.059+i*.136;
    G.box(a+.016,b-.019,t,t+.036,z,z+.133,white);
    G.box(-.112,.112,t-.004,t+.028,z+.096,z+.126,edge);
    G.box(-.106,.106,t-.006,t+.015,z+.104,z+.124,ink);
    G.box(b-.076,b-.049,t-.001,t+.008,z+.088,z+.102,slate);
  }
  G.box(a+.012,b-.014,t,u,.607,.713,white);
  G.box(a+.01,b-.01,t-.003,u,.712,.739,navy);
  G.box(a+.014,b-.011,t+.213,u-.006,.737,.902,ink);
  G.box(a+.016,a+.107,t,u,.735,.911,navy);
  G.box(b-.179,b-.011,t,u,.731,.91,navy);
  G.box(a+.083,b-.161,t-.02,t+.244,.741,.752,ink);
  G.box(a,b,t-.004,u,.904,1.003,navy);
  G.box(a+.017,b-.014,t+.016,u+.002,1.003,1.053,white);
  G.box(a+.082,.164,t+.04,u-.021,1.057,1.126,white);
  G.box(-.077,.239,t+.099,u-.069,1.054,1.078,edge);
  for(let i=0;i<5;i++)G.box(b-.14,b-.008,t+.066,u-.056,1.055+i*.009,1.059+i*.009,slate);
  G.box(.111,.305,t-.066,t+.018,.896,.999,navy);
  face(M,G,51,.119,.297,t-.068,.905,.988);
  G.box(b-.013,b+.022,t+.049,u-.039,.314,.541,edge);
  G.box(a+.089,b-.045,u,u+.009,.237,.815,white);
  for(let i=0;i<12;i++)G.box(-.029,.17,u+.009,u+.011,.426+.013*i,.431+.013*i,slate);
  G.box(a+.03,a+.174,u+.003,u+.011,.631,.729,edge);
  for(let i=0;i<3;i++)G.tube([a+.118+i*.035,u+.012,.33],[a+.159+i*.035,u+.006,.026],.005,ink);
}

function bottles(M,G,w,d){
  const a=-w*.5,r=-a,f=-d*.5,u=-f;
  G.box(a,r,f,u,.047,.455,edge);
  G.box(a+.025,r-.025,f+.039,u-.032,.016,.051,rubber);
  for(let i=0;i<3;i++){
    const x=a+.008+i*(w-.014)/3;
    G.box(x,x+w*.319,f-.013,u,.053,.428,white);
    face(M,G,30+i%2,x+.019,x+w*.287,f-.015,.206,.384);
  }
  G.box(a,r,f-.022,u,.444,.467,rim);
  for(let i=0;i<7;i++)for(let j=0;j<2;j++){
    const A=G.at((i-3)*.094,f+.051+j*.108);
    const water=shell(j?0xaabece:0xc5d3dc),foam=shell(0xf2f7f9);
    A.turn(0,0,[[.467,.039],[.481,.046,water],[.552,.046,water],[.589,.043,foam],
      [.633,.046,shell(i<5?0x6a9fd2:0x42868e)],[.706,.046,water],[.741,.017,water],[.755,.017,foam]],9,foam);
    if(!j)for(let j=0;j<4;j++)A.plane(-.027,.021,-.046,.49+j*.014,.492+j*.014,foam);
  }
  G.box(a,r,f-.021,u,.76,.782,white);
  for(let i=0;i<5;i++){
    const x=a+.008+i*.139,y=f+.061*(1+Math.sin(i*5));
    G.box(x,x+.13,y,u-.196,.782,.887,i<2?shell(0x992929):shell(0xe5bc55));
    face(M,G,i%4,x+.004,x+.126,y-.002,.788,.885);
    lid(M,G,i%4,x+.004,x+.126,y,u-.201,.889);
  }
  for(const x of [a+.014,r-.014]){
    G.tube([x,u-.027,.465],[x,u-.027,1.363],.007,rim);
    G.tube([x,f,.762],[x,f,.863],.004,rim);
  }
  G.tube([a+.013,f,.855],[r-.013,f,.855],.005,rim);
  face(M,G,40,-.191,.191,u-.035,1.051,1.337);
}

function basket(G,M,w,d){
  // Two wicker trays are side by side. At 16.83 the black packets
  // are closer to the passage and the pale ones face the baskets.
  const a=-w/2,r=w/2,f=-d/2,h=.676;
  for(const y of [f+.031,-f-.031]){
    G.tube([a+.088,y,.015],[r-.059,y,h-.021],.011,ivory);
    G.tube([r-.088,y,.015],[a+.059,y,h-.021],.011,ivory);
    G.tube([0,y-.018,h*.453],[0,y+.018,h*.453],.013,rim,rim,8);
  }
  for(const x of [a+.087,r-.087])G.tube([x,f+.027,.014],[x,-f-.027,.014],.011,rim);
  G.box(a,r,f,-f,h-.029,h,top);
  G.box(a,r,f,-f,h-.005,h,ivory);
  for(const [i,x] of [-.194,.192].entries()){
    const B=G.at(x,0);
    B.turn(0,0,[[h,.117],[h+.019,.137,bronze],[h+.041,.148,wicker],
      [h+.062,.155,bronze],[h+.068,.158,wicker],[h+.071,.152,bronze],[h+.03,.12,wicker]],16,wicker);
    for(let j=0;j<5;j++){
      const k=(j-2)*.433,r=.058+.026*Math.sin(4*j);
      const A=B.at(Math.sin(k)*r,Math.cos(k)*r-.035,h+.041,k);
      const film=i?gold:j<3?ink:claret;
      A.box(-.045,.045,-.068,.059,j*.01,.021+j*.01,film);
      A.box(-.039,.039,-.071,-.064,.003+j*.01,.014+j*.01,film);
      lid(M,A,i?5:11,-.022,.022,-.028,.03,.022+j*.01);
    }
    B.box(-.068,.069,-.144,-.083,h+.074,h+.077,paper);
    lid(M,B,32+i,-.059,.061,-.139,-.094,h+.078);
  }
  G.box(-.058,.058,.148,.16,h,1.212,rim);
}
const ivory=shell(0xe8e7d9),wicker=shell(0xd7b577),gold=shell(0xf8dfa2),claret=shell(0x942438);

function carts(G,w,d,h,n){
  const a=-w*.5,b=-a,f=-d*.5,t=-f,c=shell(0xdd5a1d);
  for(const x of [a+.025,b-.025])for(const y of [f+.024,t-.024]){
    G.turn(x,y,[[0,.021],[.052,.025,rubber],[.064,.009,rim],[.247,.009,rim]],7,rim);
  }
  G.box(a,b,f,t,.16,.182,rim);
  G.box(a+.014,b-.014,f+.014,t-.014,.182,h-.122,c);
  G.box(a+.016,b-.016,f+.017,t-.017,h-.123,h-.121,claret);
  for(let i=0;i<n;i++){
    const z=.272+i*(h-.278)/(n-1);
    G.box(a,b,f,f+.018,z-.008,z+.006,c);
    G.box(a,b,t-.018,t,z-.008,z+.006,c);
    G.box(a,a+.018,f+.015,t-.015,z-.008,z+.006,c);
    G.box(b-.018,b,f+.015,t-.015,z-.008,z+.006,c);
  }
  for(let i=0;i<13;i++)for(const side of [-1,1]){
    const x=a+.013+i*(w-.027)/12,v=side*(t-.01);
    G.box(x-.004,x+.005,v-.005,v+.005,h-.129,h-.006,c);
  }
  for(const x of [a+.009,b-.009])G.box(x-.006,x+.006,f+.008,t-.008,h-.131,h-.005,c);
}
export function goodsItem(M,G,it,w,d,h,shadow){
  const a=-w*.5,b=-a,f=-d*.5,t=-f;
  switch(it.storeCafe){
  case "copier": copier(M,G,w,d);break;
  case "water": bottles(M,G,w,d);break;
  case "basketTable": basket(G,M,w,d);break;
  case "trolley": carts(G,w,d,h,it.n);break;
  case "smallBox":
    for(let i=0;i<2;i++){
      const z=i*.199;
      G.box(a,b,f,t,z+.006,z+.033,slate);
      G.box(a+.01,b-.01,f+.012,t-.011,z+.033,z+.174,edge);
      G.box(a,b,f,t,z+.174,z+.195,slate);
      for(const P of [G,G.at(0,0,0,Math.PI)])
        face(M,P,i?22:28,a+.026,b-.026,f+.01,z+.041,z+.17);
    }
    lid(M,G,11,a+.014,b-.022,f+.023,t-.019,h);break;
  case "service":
    G.box(a,b,f,t,0,h,white);
    G.box(a+.007,b-.014,f-.013,f,.715,1.036,edge);
    for(let i=0;i<2;i++){
      G.box(a+.038,b-.046,f-.018,f-.013,.782+i*.103,.826+i*.103,ink);
      G.box(a+.162,b-.173,f-.022,f,.782+i*.103,.806+i*.103,slate);
    }
    G.box(a+.088,b-.1,f-.025,f,.567,.695,view);
    G.box(a,b,f,t,.015,.039,slate);break;
  default:return false;
  }
  shadow(M.veil,G,0,0,b,t,0,"table");
  return true;
}
