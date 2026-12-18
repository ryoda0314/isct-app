import { storeColor,SHOP_PLASTIC,SHOP_CHROME,SHOP_STEEL,SHOP_WOOD,SHOP_LAMINATE } from "./campus3dSouthStoreMaterials.js";

const shoe=storeColor(0x262322,SHOP_PLASTIC),chrome=storeColor(0xe8e8eb,SHOP_CHROME);
const tube=storeColor(0xccced1,SHOP_STEEL),alloy=storeColor(0xa6a5a2,SHOP_STEEL);
const wood=storeColor(0xd5bc82,SHOP_WOOD),side=storeColor(0xaf865a,SHOP_WOOD);
const seat=storeColor(0xc9a971,SHOP_WOOD),light=storeColor(0xfffefc,SHOP_LAMINATE);
const blue=storeColor(0x3e4679,SHOP_PLASTIC);
const pi=Math.PI;

// Round light beech top on four separate aluminium tubes with black
// levelling pads. Neither the braces nor the screws extend to the floor.
function round(G,V,h,r,shade){
  G.turn(0,0,[[h-.025,r-.005],[h-.022,r,side],[h-.004,r,side],[h,r-.005,wood]],32,wood);
  G.turn(0,0,[[h-.026,r-.009],[h-.031,r-.016,side]],24,side);
  for(let i=0;i<4;i++){
    const A=G.at(0,0,0,i*pi*.5);
    A.tube([.274,.274,.022],[.223,.223,h-.027],.011,alloy,null,8);
    A.turn(.274,.274,[[.001,.018],[.007,.019,shoe],[.014,.015,shoe],
      [.016,.008,shoe],[.034,.008,tube]],9,tube);
    A.tube([.223,.223,h-.052],[.223,.223,h-.022],.014,tube,null,7);
    shade(V,A,.274,.274,.027,.025);
  }
  shade(V,G,0,0,r,r,0,"table");
}

// Sweep the turned back, including end grain. Two struts spring from
// the underside of the seat. The third fine stay goes up the middle.
function rail(G,z){
  const n=14,m=6,ring=[];
  for(let i=0;i<=n;i++){
    const t=(2*i/n-1)*1.335,x=Math.sin(t),y=-Math.cos(t);
    const k=(i===0||i===n) ? .83 : 1;
    ring.push(Array.from({length:m},(_,j)=>{
      const a=(j+.5)*pi*2/m,u=Math.cos(a),w=Math.sin(a),d=.197+.014*k*u;
      return {v:G.pt([x*d,y*d,z+w*.014*k+.003*y]),n:[x*u,y*u,w]};
    }));
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<m;j++){
      const a=ring[i][j],b=ring[i+1][j],c=ring[i+1][(j+1)%m],d=ring[i][(j+1)%m];
      const normal=a.n.map((v,k)=>v+c.n[k]);
      const mag=Math.hypot(...normal);
      G.m.quad([a.v,b.v,c.v,d.v],G.world(normal.map(v=>v/mag)),j===4?side:wood);
    }
  }
  for(const i of [0,n]){
    const v=G.world([i ? .234 : -.234,.972,0]);
    for(let j=1;j<m-1;j++){
      for(const k of [0,j,j+1])G.m.vert(...ring[i][k].v,v,side);
    }
  }
}

function hoop(G,V,shade,h){
  const z=h-.014;
  // A shallow dished centre, not a flat disk. The curved rim catches
  // the long ceiling lights at the same angle as the seat next to it.
  G.turn(0,0,[[.366,.125],[.372,.149,side],[.386,.152,side],[.393,.141,seat],
    [.391,.105,seat],[.386,.067,seat]],18,seat);
  for(const sign of [-1,1]){
    const x=.173*sign;
    G.tube([.122*sign,-.084,.36],[.172*sign,-.083,z],.0063,chrome,null,6);
    G.tube([.12*sign,-.095,.355],[.12*sign,.103,.354],.007,chrome,null,6);
    for(const back of [-1,1]){
      const y=.157*back;
      G.tube([x,y,.013],[.141*sign,.106*back,.32],.0064,chrome,null,6);
      G.tube([.141*sign,.106*back,.32],[.118*sign,.089*back,.362],.0066,chrome,null,6);
      G.tube([x,y,.001],[x,y,.017],.0088,shoe,null,6);
      shade(V,G,x,y,.023,.023);
    }
  }
  G.tube([0,-.125,.364],[0,-.198,z-.002],.0059,chrome,null,6);
  rail(G,z);
  shade(V,G,0,0,.171,.162);
}

function folding(G,V,w,d,h,shade){
  const a=w*.5,b=d*.5;
  G.box(-a,a,-b,b,h-.025,h,light);
  G.box(-a+.027,a-.027,-b+.046,-b+.064,h-.084,h-.023,tube);
  G.box(-a+.027,a-.027,b-.064,b-.046,h-.084,h-.023,tube);
  for(const sign of [-1,1]){
    const x=(a-.068)*sign;
    for(const v of [-1,1]){
      const y=(b-.057)*v;
      G.box(x-.012,x+.012,y-.011,y+.011,.011,h-.031,tube);
      G.box(x-.013,x+.013,y-.012,y+.012,.001,.026,shoe);
      G.tube([x,y,.399],[x*.608,y,h-.071],.0057,alloy,null,5);
      shade(V,G,x,y,.032,.031);
    }
    G.box(x-.008,x+.008,-b+.051,b-.051,.177,.198,tube);
  }
  shade(V,G,0,0,a,b,0,"table");
}
function blueChair(G,V,shade){
  G.box(-.167,.167,-.151,.158,.367,.397,blue);
  G.box(-.147,.147,-.158,-.138,.583,.719,blue);
  for(const v of [-1,1]){
    const x=.163*v;
    G.tube([x,-.182,.014],[x,.135,.384],.0081,tube,null,7);
    G.tube([x,.177,.014],[x,-.138,.395],.0081,tube,null,7);
    G.tube([x,-.138,.391],[x,-.163,.721],.0081,tube,null,7);
    for(const y of [-.182,.177])shade(V,G,x,y,.026,.027);
  }
  for(const y of [-.182,.177])G.tube([-.163,y,.014],[.163,y,.014],.0086,tube,null,7);
  G.tube([-.163,-.163,.721],[.163,-.163,.721],.009,alloy,null,7);
  shade(V,G,0,0,.174,.169);
}

export function cafeFurniture(G,veil,part,w,d,h,shadow){
  switch(part){
  case "round":round(G,veil,h,w*.5,shadow);break;
  case "hoop":hoop(G,veil,shadow,h);break;
  case "foldingTable":folding(G,veil,w,d,h,shadow);break;
  case "blueChair":blueChair(G,veil,shadow);break;
  default:return false;
  }
  return true;
}
