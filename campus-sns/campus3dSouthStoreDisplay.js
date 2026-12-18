// IMG_1393 25.33 and 69.53. Low on the west end, a raised two-sided
// shelf on the east. There is a dolly between the case and the till.
import { storeColor,SHOP_STEEL,SHOP_PLASTIC,SHOP_DISPLAY } from "./campus3dSouthStoreMaterials.js";
import { shopFace } from "./campus3dShop.js";

const shell=c=>storeColor(c,SHOP_PLASTIC);
const grey=shell(0x969496),frost=shell(0xf4f5f5),white=shell(0xf9f9f8),label=shell(0xe8e9e4),steel=storeColor(0xcececf,SHOP_STEEL);
const black=shell(0x2d2825),paper=shell(0xc8ab70),roll=shell(0xaf955a),chocolate=shell(0x633e24),red=shell(0xaa4144);
const cover=storeColor(0xaab5b8,SHOP_DISPLAY),light=shell(0xe3d7bb);
const print=(M,G,k,l,r,y,z,h)=>shopFace(M,k,[[l,y,z],[r,y,z],[r,y,h],[l,y,h]].map(G.pt),G.world([0,-1,0]));
const flat=(M,G,k,l,r,y,v,z)=>shopFace(M,k,[[l,y,z],[r,y,z],[r,v,z],[l,v,z]].map(G.pt),G.up);

function cartons(G,w,d,h){
  const a=-w/2,b=-a,f=-d/2,t=-f;
  for(const x of [a+.039,b-.042])for(const y of [f+.033,t-.031]){
    G.tube([x-.014,y,.031],[x+.014,y,.031],.03,steel,grey,8);
    G.box(x-.019,x+.019,y-.013,y+.011,.034,.065,black);
  }
  G.box(a,b,f,t,.057,.072,black);
  const levels=[.072,.221,.409,.574,.743,h],inks=[roll,chocolate,red,chocolate,chocolate];
  for(let j=0;j<5;j++){
    const u=levels[j],v=levels[j+1]-.001,c=inks[j],H=G.at((j%2)*.005,0,u,(j-2)*.004);
    const height=v-u;
    H.box(a,b,f,t,0,height,paper);
    H.box(a+.001,b-.001,f+.001,t-.001,height-.004,height+.001,roll);
    H.box(a,b,-.013,.013,height,height+.002,paper);
    for(let k=0;k<4;k++){
      const A=H.at(0,0,0,k*Math.PI/2),x=k%2?t:b,y=k%2?a:f;
      const lo=.004,hi=height-.006;
      const h1=j===2||j===4 ? .055 : .011;
      A.plane(-x,x,y-.001,lo,lo+h1,c);
      A.plane(-x+.015,-.037,y-.001,hi-.028,hi-.016,c);
      A.plane(-x+.015,-.066,y-.001,hi-.036,hi-.033,chocolate);
      A.plane(.063,x-.011,y-.001,hi-.041,hi-.006,k%2?label:chocolate);
      for(let i=0;i<6;i++){
        const l=.071+.009*i;
        A.plane(l,l+.005,y-.002,hi-.036,hi-.013,k%2?black:paper);
      }
      const L=-.087,R=.045,Y=y-.002;
      if(h1>.03){
        A.plane(L,R,Y,.021,.041,paper);
        A.plane(L+.046,R+.026,Y,.014,.017,paper);
      }else{
        A.plane(-.14,-.061,Y,.025,.059,roll);
        A.plane(-.046,R,Y,.032,.045,c);
        A.plane(-.046,R+.056,Y,.028,.03,c);
      }
    }
  }
}

function sweets(M,G,l,r,z,depth,seed){
  const n=Math.floor((r-l)/.152),pitch=(r-l)/n;
  for(let j=0;j<n;j++){
    if((j+3*seed)%22===9)continue;
    const x=l+pitch*j+.006,tile=[30,31,4,5,31][(j+seed*3)%5];
    const A=G.at(x+pitch*.45,depth+.083,z,.093*Math.sin(7*seed+j));
    const R=pitch*.427,top=.054+.011*Math.sin(j+2*seed);
    A.box(-R,R,-.071,.071,.002,top,seed%2?light:label);
    A.box(-R-.005,R+.005,-.074,.074,top-.017,top-.011,frost);
    flat(M,A,tile,-R,R,-.07,.07,top+.001);
    if(j%3===1)A.box(-.011,.013,-.074,.072,top+.001,top+.003,paper);
    if(j%3!==2)print(M,G,32+(j+seed)%4,x+.009,x+.086,depth-.023,z-.025,z);
  }
}

function dessert(M,G,w,d,h){
  const a=-w/2,b=-a,f=-d/2,t=-f;
  G.box(a+.023,b-.023,f+.018,t-.018,.009,.049,grey);
  G.box(a,b,f,t,.037,.501,white);
  G.box(a-.001,b+.001,f-.002,t+.002,.493,.517,frost);
  G.box(a,b,f,t,.517,.536,steel);
  G.box(a+.01,b-.01,f+.004,t-.004,.536,.569,white);
  G.box(.013,.029,f,t,.531,1.219,grey);
  for(const A of [G,G.at(0,0,0,Math.PI)]){
    const forward=A===G;
    for(let j=0;j<3;j++){
      const x=a+.058+j*.758;
      A.box(x,x+.583,f-.004,f,.085,.271,label);
      for(let i=0;i<10;i++){
        const y=.092+.017*i;
        A.plane(x+.007,x+.572,f-.005,y,y+.004,grey);
      }
      A.plane(x+.604,x+.689,f-.002,.233,.259,grey);
    }
    for(const x of [a+.013,.019,b-.017])A.box(x-.012,x+.012,f+.006,f+.021,.565,.741,steel);
    A.box(a,b,f,f+.02,.722,.741,steel);
    A.box(a+.016,b-.016,f+.007,f+.012,.694,.703,cover);
    sweets(M,A,a+.009,b-.009,.569,f+.023,forward?1:2);
    sweets(M,A,a+.01,b-.02,.592,f+.186,forward?4:3);
    const x=forward ? .034 : a+.029,u=forward?b-.035:-.026;
    for(const [j,y] of [.81,.998,1.196].entries()){
      const v=f+.091+.034*j;
      A.box(x,u,v,.005,y-.024,y,frost);
      A.box(x,u,v,v+.012,y-.007,y,steel);
      sweets(M,A,x,u,y,v+.023,j+4);
    }
    for(let j=0;j<6;j++){
      const l=x+.006+j*.174;
      A.box(l,l+.17,-.161,-.147,1.159,h,white);
      print(M,A,[41,40,43,42,40,41][j],l+.006,l+.163,-.162,1.172,h-.01);
    }
    const end=A.at(b,0,0,Math.PI/2);
    end.box(f+.002,t-.003,-.004,.004,.717,.741,steel);
  }
  G.box(.022,b-.03,-.007,.007,.559,1.244,label);
  for(const x of [.032,b-.049])G.box(x,x+.019,f+.089,t-.089,.566,1.221,white);
}

export function displayItem(M,G,it,w,d,h,shade){
  if(it.storeCafe==="dessertCase")dessert(M,G,w,d,h);
  else if(it.storeCafe==="cartons")cartons(G,w,d,h);
  else return false;
  shade(M.veil,G,0,0,w/2,d/2,0,"table");
  return true;
}
