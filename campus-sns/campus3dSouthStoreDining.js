import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle,storeXY } from "./campus3dSouthStorePlan.js";
import { storeColor,SHOP_WOOD,SHOP_CHROME,SHOP_PLASTIC,SHOP_STEEL,
  SHOP_LAMINATE,SHOP_PARTITION,SHOP_DISPLAY,SHOP_LIGHT } from "./campus3dSouthStoreMaterials.js";
import { cafeFace } from "./campus3dSouthStoreIndoorInk.js";
import { coffeeItem } from "./campus3dSouthStoreCoffee.js";
import { goodsItem } from "./campus3dSouthStoreGoods.js";
import { cafeFurniture } from "./campus3dSouthStoreChairs.js";
import { bankItem } from "./campus3dSouthStoreBank.js";
import { warmingItem } from "./campus3dSouthStoreWarming.js";
import { checkoutItem } from "./campus3dSouthStoreTill.js";
import { displayItem } from "./campus3dSouthStoreDisplay.js";

const plastic=v=>storeColor(v,SHOP_PLASTIC);
const rubber=plastic(0x282528),black=plastic(0x151522),grey=plastic(0x6c6967);
const white=plastic(0xf9f9f8),paper=plastic(0xf9f7f1),dark=plastic(0x383637);
const steel=storeColor(0xbfbcb9,SHOP_STEEL),chrome=storeColor(0xfaf8f7,SHOP_CHROME);
const anodized=storeColor(0xeeeae3,SHOP_STEEL),board=storeColor(0xfaf8f9,SHOP_LAMINATE);
const ply=storeColor(0xe2cc8a,SHOP_WOOD),edge=storeColor(0xc4975b,SHOP_WOOD);
const clearWhite=storeColor(0xf8f7f6,SHOP_DISPLAY);
// Same radial falloff as the shared indoor contact material (82). The
// overhead strips make diffuse shadows under seats and tight ones only
// where a rubber ferrule or castor actually meets the floor.
const shade=(V,G,x,y,a,b,z=0,k="stool")=>{
  if(!V)return;
  const wide=k==="table",feet=a<.08;
  const w=wide?a+.07:a*1.46,d=wide?b+.126:b*1.42;
  const opacity=wide ? .348 : feet ? .427 : .189;
  const uv=(i,j)=>[i,j,opacity,82/255];
  const points=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([s,t])=>G.pt([x+s,y+t,z+.0032]));
  V.quadColors(points,G.up,[uv(0,0),uv(1,0),uv(1,1),uv(0,1)]);
};

// Rounded upper and lower lips. Use a continuous profile instead of
// stacking short cylinders and leaving their coplanar caps in place.
function bentPly(G,z,r,t,c=ply){
  const lo=z-t;
  G.turn(0,0,[[lo,r-.012],[lo+.003,r-.005,edge],[lo+.008,r,edge],
    [z-.007,r,c],[z-.002,r-.003,c],[z,r-.009,c]],24,c);
  const centre=G.pt([0,0,lo]);
  const at=t=>G.pt([(r-.012)*Math.cos(t),(r-.012)*Math.sin(t),lo]);
  for(let i=0;i<24;i++){
    G.m.vert(...centre,G.down,edge);
    G.m.vert(...at((i+1)*Math.PI/12),G.down,edge);
    G.m.vert(...at(i*Math.PI/12),G.down,edge);
  }
}

function highStool(G,V,angle,h){
  const A=G.at(0,0,0,angle+.7854);
  bentPly(A,h,.137,.029);
  for(let j=0;j<4;j++){
    const B=A.at(0,0,0,j*Math.PI*.5);
    B.tube([.211,0,.002],[.207,0,.028],.0118,rubber,null,6);
    B.tube([.208,0,.022],[.085,0,h-.028],.0103,chrome,null,9);
    shade(V,B,.211,0,.039,.03);
  }
  const r=.171,f=.236;
  G.turn(0,0,[[f-.008,r-.003],[f-.004,r+.006,chrome],[f+.004,r+.006,chrome],
    [f+.008,r,chrome],[f+.004,r-.006,chrome],[f-.004,r-.006,chrome],
    [f-.008,r-.003,chrome]],22);
  shade(V,G,0,0,.183,.174);
}

function counter(G,V,w,d,h){
  const l=-w*.5,r=w*.5,a=-d*.5,b=d*.5;
  G.box(l,r,a,b-.004,h-.029,h-.004,board);
  G.box(l+.002,r-.002,a,b,h-.004,h,board);
  G.box(l,r,a,a+.012,h,h+.061,anodized);
  G.box(l,r,b-.007,b,h-.029,h-.026,steel);
  for(const x of [-1.951,-.152,1.644]){
    G.box(x-.013,x+.013,a,b,h-.089,h-.03,white);
    G.box(x-.015,x+.015,a,a+.347,.028,h-.033,white);
    G.box(x-.014,x+.014,a-.002,a+.347,0,.03,grey);
  }
  for(const x of [-1.815,.276,2.315]){
    G.box(x,x+.0018,a+.013,b-.001,h,h+.0008,anodized);
  }
  // Individual returns, enough depth to catch the shadow beneath the
  // worktop. The narrow baseboard follows the same corner as the wall.
  G.box(l,r+.188,a-.002,a+.006,.079,2.203,storeColor(0xf1ede2,SHOP_PARTITION));
  G.box(l,r+.188,a,a+.009,.001,.078,dark);
  G.box(l,r+.188,a,a+.048,2.127,2.137,steel);
  G.box(l,r+.188,a,a+.044,2.137,2.243,plastic(0xc16a7e));
  G.box(l,r+.188,a,a+.047,2.243,2.256,white);
  G.box(l,r+.188,a,a+.041,2.256,2.572,board);
  for(let x=l+.23;x<r-.22;x+=.816)
    G.plane(x,x+.0026,a+.009,.081,2.127,anodized);
  // Two low outlet plates. The eastern plate, at 53.25, is discoloured.
  for(const x of [l+2.58,r-.387]){
    const c=plastic(0xb49e75);
    G.box(x-.056,x+.056,a+.006,a+.011,.146,.216,c);
    for(let k=0;k<3;k++)
      G.box(x-.046+k*.035,x-.031+k*.035,a+.011,a+.012,.181,.204,grey);
  }
  shade(V,G,0,-.013,w*.5,d*.56,0,"table");
}

function windowLedge(G,V,w,d,h){
  const l=-w*.5,r=w*.5,b=d*.5;
  G.box(l,r,-b,b,h-.028,h-.003,board);
  G.box(l+.002,r-.002,-b,b,h-.003,h,board);
  G.box(l,r,b-.012,b,h,h+.033,anodized);
  G.box(l,r,-b,-b+.008,h-.027,h-.024,steel);
  for(const x of [-.797,.797]){
    G.box(x-.013,x+.013,-b,b,h-.087,h-.03,white);
    G.box(x-.014,x+.014,-b+.068,b,.029,h-.032,white);
    G.box(x-.014,x+.014,-b+.067,b,0,.029,grey);
    G.box(x,x+.002,-b,b,h,h+.0007,steel);
  }
  shade(V,G,0,.014,w*.5,d*.56,0,"table");
}

// IMG_1393 6.34, 8.80, 10.167. There is a pull on the west side,
// with paired circular fasteners towards the pilotis. The counter begins
// just beyond this separate unit.
function cabinet(G,V,w,d,h){
  const l=-w*.5,r=w*.5,b=d*.5,body=plastic(0xb2a489);
  G.box(l+.017,r-.017,-b+.019,b-.019,0,.041,dark);
  G.box(l+.004,r-.004,-b+.008,b-.01,.038,h-.024,body);
  G.box(l,r,-b,b,h-.026,h,paper);
  G.box(l,r,-b,b,h-.028,h-.023,steel);
  G.box(l-.0005,l+.005,-b+.053,-b+.184,h-.084,h-.059,black);
  G.box(l-.001,l+.006,-b+.053,-b+.184,h-.061,h-.054,grey);
  for(const x of [l+.28,r-.28]){
    G.box(x-.269,x+.269,-b+.003,b-.003,.044,h-.033,body);
    for(const z of [.129,h-.111])
      G.tube([x-.147,b-.006,z],[x-.147,b+.005,z],.017,dark,null,10);
    G.box(x-.119,x+.112,-b-.001,-b+.002,h-.146,h-.119,dark);
    G.box(x-.106,x+.098,-b-.004,-b-.001,h-.135,h-.127,steel);
  }
  G.box(-.005,.005,b-.012,b-.004,.038,h-.029,grey);
  G.box(-.26,.225,-.155,.183,h,h+.0019,white);
  for(let i=0;i<6;i++)
    G.box(-.208,.197,-.116+i*.05,-.111+i*.05,h+.0019,h+.0029,i?grey:dark);
  shade(V,G,0,0,w*.49,b,0,"table");
}

// The two folded racks show opposite sides of a 3-row perforated
// panel. The nested frame by the door is also visible at 9.51.
function foldingRacks(G,V){
  const paint=plastic(0x707070),yellow=plastic(0xf5db47);
  for(const [i,x] of [-.233,.233].entries()){
    const A=G.at(x,0,0,i?-.023:.062);
    for(const side of [-1,1]){
      const t=side*.094;
      A.tube([-.168,t,.015],[.168,t,.015],.008,paint,null,7);
      A.tube([-.168,-t,.741],[.168,-t,.741],.008,paint,null,7);
      for(const x of [-.168,.168]){
        A.tube([x,t,.015],[x,-t,.741],.009,paint,null,7);
        A.tube([x-.014,0,.368],[x+.014,0,.368],.014,grey,null,8);
        A.tube([x,t,.004],[x*.74,t,.004],.01,rubber,null,6);
      }
    }
    const R=A.at(0,0,0,i?0:Math.PI);
    R.box(-.178,.178,-.043,.02,.481,.669,steel);
    for(let row=0;row<3;row++)for(let col=0;col<6;col++){
      const a=(col-2.5)*.056,b=.517+.058*row;
      R.tube([a,.015,b],[a,.077,b],.024,grey,null,8);
      R.tube([a,-.042,b],[a,-.046,b],.021,dark,null,8);
    }
    A.box(-.143,.143,-.106,.073,.452,.466,yellow);
    A.box(-.143,.143,-.106,-.098,.466,.484,yellow);
    shade(V,A,0,0,.18,.083);
  }
}

function caution(G,V,h){
  const yellow=plastic(0xf5d723);
  for(const side of [0,Math.PI]){
    const A=G.at(0,0,0,side);
    A.face([-.128,-.069,.061],[.128,-.069,.061],[.097,-.016,h-.074],[-.097,-.016,h-.074],[0,-1,.12],yellow);
    A.box(-.067,.067,-.026,-.008,h-.027,h,yellow);
    for(const sign of [-1,1]){
      A.tube([sign*.105,-.065,.01],[sign*.074,-.011,h-.019],.018,yellow,null,6);
      A.box(sign*.1-.026,sign*.1+.026,-.066,-.051,.001,.064,yellow);
    }
    for(const z of [.351,.369,.399,.413])A.plane(-.068,.068,-.043,z,z+.008,grey);
    A.tube([-.046,-.067,.176],[.034,-.052,.255],.022,dark,null,6);
    A.tube([.053,-.056,.263],[.053,-.051,.281],.019,dark,null,6);
  }
  shade(V,G,0,0,.121,.067);
}

function fire(G,V,finishes){
  const red=plastic(0xc4332a);
  G.box(-.086,.086,-.091,.081,.003,.033,rubber);
  G.turn(0,0,[[.026,.048],[.043,.063,red],[.327,.062,red],[.366,.035,red],
    [.373,.022,red],[.407,.021,steel]],10,steel);
  G.box(-.058,.035,-.012,.023,.39,.407,black);
  G.box(-.054,.052,-.065,-.06,.151,.292,paper);
  G.tube([.017,0,.393],[.071,0,.35],.009,rubber);
  G.tube([.071,0,.35],[.081,0,.112],.009,rubber);
  G.box(-.011,.011,.048,.069,.011,.61,dark);
  G.box(-.098,.098,.044,.071,.56,.644,dark);
  cafeFace(finishes,G,"fire",-.093,.093,.042,.566,.638);
  shade(V,G,0,0,.08,.09);
}

function bank(G,V,finishes){
  G.box(-.158,.158,-.103,.018,.045,.899,anodized);
  G.box(-.14,.14,-.105,-.102,.066,.88,white);
  cafeFace(finishes,G,"bank",-.138,.138,-.107,.071,.876);
  for(const x of [-.134,.134]){
    G.tube([x,.103,.038],[x,.001,.879],.012,steel);
    G.tube([x,-.098,.042],[x,.112,.042],.012,steel);
    for(const y of [-.084,.095])G.tube([x-.012,y,.022],[x+.012,y,.022],.022,rubber,black);
  }
  shade(V,G,0,0,.181,.11);
}

function trolley(A,V,w,d,col,front,shaded){
  const x=w*.5,y=d*.5;
  A.box(-x,x,-y,y,.057,.087,col);
  A.box(-x+.024,x-.024,-y+.021,y-.021,.087,.092,rubber);
  for(const side of [-1,1]){
    const p=side*(x-.043);
    for(const z of [-y+.057,y-.057]){
      A.tube([p-.013,z,.032],[p+.013,z,.032],.03,front,steel,7);
      A.box(p-.015,p+.015,z-.012,z+.011,.036,.06,grey);
      if(shaded)shade(V,A,p,z,.052,.057);
    }
  }
}

const crateColors={
  blue:[0x425ccc,0x3d56b2,0x2c3e87],
  grey:[0xa4a9b7,0x777d8a,0x656777],
  green:[0x47877e,0x376961,0x4c565b],
  navy:[0x27487b,0x1d3255,0x314a74]
};
function stack(G,V,it,w,d,h){
  const x=w*.5,y=d*.5;
  const {tray,n}=it;
  shade(V,G,0,0,x+.013,y+.017);
  if(tray==="dolly"){
    for(let j=0;j<n;j++){
      const A=G.at(0,0,j*.108);
      trolley(A,V,w,d,black,rubber,!j);
      for(const s of [-1,1])A.box(s*(x-.037)-.035,s*(x-.037)+.035,-y,y,.086,.103,black);
    }
    return;
  }
  const [base,mid,low]=crateColors[tray].map(plastic);
  const blue=tray==="blue",green=tray==="green",metal=tray==="grey";
  trolley(G,V,w+.015,d+.004,metal ? plastic(0x364e83) : rubber,grey,true);
  const heights=green ? [1.25,.72,.75,.72,1.03,.92,1.05,.74,1.38,.83,.93,.86,1.06] :
    Array.from({length:n},(_,i)=>metal&&i===n-1 ? 1.72 : 1);
  const increment=(h-.094)/heights.reduce((a,b)=>a+b,0);
  let z=.094;
  for(let i=0;i<n;i++){
    const t=z+increment*heights[i],off=blue ? 0 : Math.sin(i*4.3)*.007;
    const A=G.at(off,0,z,blue ? .003*i : .009*Math.cos(5*i));
    const r=t-z;
    const body=green&&i%2 ? low : metal&&i%2 ? mid : base;
    A.box(-x+.006,x-.006,-y+.004,y-.004,.001,r-.009,body);
    A.box(-x,x,-y,y,r-.01,r,blue ? mid : body);
    if(blue){
      A.plane(-.059,.059,-y+.002,r-.034,r-.01,low);
      A.plane(-.051,.051,-y+.001,r-.021,r-.011,plastic(0x263782));
      if(i===6)A.plane(-x+.004,-x+.041,-y,.028,.057,paper);
    }else if(metal){
      A.plane(-x+.008,x-.008,-y+.003,.004,.013,low);
      for(let j=0;j<6;j++){
        const u=-x+.033+(w-.07)*j/5;
        A.plane(u,u+.009,-y+.002,.016,r-.014,mid);
      }
      if(i===n-1){
        A.box(-x+.011,x-.011,-y+.01,y-.01,r,r+.005,plastic(0xbec9e5));
        A.plane(-.101,.093,-y-.003,.019,r-.002,paper);
        A.plane(-.071,.066,-y-.004,.055,.06,steel);
      }
    }else{
      A.plane(-x+.015,x-.015,-y+.001,.015,r-.022,mid);
      const strap=i<4 ? plastic(0xe5cb73) : i<9 ? plastic(0xb3cce1) : paper;
      for(const s of [-1,1]){
        const a=s*.067;
        A.plane(a-.011,a+.011,-y-.002,r*.19,r-.003,strap);
        if(r>.08)for(let j=0;j<2;j++){
          const b=s*(x-.032-j*.034);
          A.plane(b-.009,b+.009,-y,r-.063,r-.034,dark);
        }
      }
      if(i%2){
        A.plane(.088,.181,-y-.003,.003,r-.003,paper);
        A.plane(.099,.173,-y-.004,.018,.026,plastic(0xcc8988));
      }
    }
    z=t;
  }
}

function screen(G,h,w,d){
  G.box(-w*.5,w*.5,-d*.5,d*.5,0,h,plastic(0x191919));
  G.plane(-w*.5+.015,w*.5-.015,-d*.5-.002,.022,h-.016,storeColor(0x22232b,SHOP_DISPLAY));
  G.box(-.19,.19,d*.5,.147,h*.31,h*.69,rubber);
  G.box(.024,.032,-d*.5-.004,-d*.5,.009,.014,plastic(0xba5958));
  for(const x of [-w*.46,w*.46])G.tube([x,0,h],[x,0,h+.052],.012,rubber);
}

const diffuser=storeColor(0xfffefd,SHOP_LIGHT);
export const cafeCeilingColor=storeColor(0xd6d1cb,SHOP_LIGHT);
function overhead(G,type,w,d,h){
  const x=w/2,y=d/2,ivory=plastic(0xe3e0d9);
  switch(type){
  case "strip":
    G.box(-x-.004,x+.004,-y-.016,y+.016,.023,h,ivory);
    G.box(-x,x,-y,y,0,.025,diffuser);
    for(let i=1;i<Math.round(w/1.2);i++){
      const a=-x+w*i/Math.round(w/1.2);
      G.box(a-.003,a+.003,-y-.003,y+.003,-.001,.026,ivory);
    }
    return true;
  case "cassette":
    G.box(-x,x,-y,y,.009,h,steel);
    for(let i=0;i<4;i++){
      const a=-x+i*w/4;
      G.box(a+.004,a+w/4-.003,-y+.006,y-.006,.004,.011,ivory);
      G.box(a+.006,a+.013,-y+.006,y-.006,0,.007,anodized);
    }
    return true;
  case "grille":
    G.box(-x,x,-y,y,.003,h,grey);
    for(let i=0;i<10;i++)G.box(-x+i*w*.1,-x+i*w*.1+.009,-y,y,0,.004,steel);
    return true;
  case "slot":
    G.box(-x,x,-y,y,.002,h,grey);
    for(const t of [-y,0,y])G.box(-x,x,t-.006,t+.006,0,.003,anodized);
    return true;
  case "panel":
    G.box(-x,x,-y,y,.002,h,steel);
    G.box(-x+.009,x-.009,-y+.009,y-.009,0,.003,ivory);
    return true;
  case "pull":
    G.tube([0,0,.01],[0,0,h],.0032,white,null,4);
    G.turn(0,0,[[0,.011],[.034,.021,ivory],[.06,.006,ivory]],8);
    return true;
  case "sensor": case "dome": {
    const dome=type==="dome";
    const c=dome?black:grey;
    G.turn(0,0,[[0,.014],[h*.16,x*.56,c],[h*.48,x*.8,c],
      [h*.55,x,ivory],[h,x,ivory]],10);
    return true;
  }
  default: return false;
  }
}

function access(G,w,d,mark){
  const x=w*.5,y=d*.5;
  for(let j=0;j<4;j++){
    const A=G.at(0,0,0,j*Math.PI*.5),r=j%2?y:x,q=j%2?x:y;
    if(mark){
      A.box(-r+.013,r-.013,q-.032,q,.0008,.002,rubber);
    }else{
      A.box(-r+.007,r-.007,q-.014,q,.002,.006,anodized);
      A.box(-r+.008,r-.008,q-.008,q-.005,.006,.0064,steel);
      if(j%2===0){
        A.box(r-.041,r-.017,q-.04,q-.019,.003,.008,steel);
        A.tube([r-.031,q-.03,.008],[r-.031,q-.03,.009],.005,rubber,rubber,7);
      }
    }
  }
  if(mark)G.box(-.048,.047,-y+.023,-y+.073,.001,.0021,rubber);
}

// Nine floor discs. In the image the heels are closer together and
// the shoe tips splay towards the lettering. Local -y is forward.
function footMark(G,r){
  const wine=plastic(0x82374a);
  G.turn(0,0,[[.001,r],[.002,r,white]],24,white);
  G.turn(0,0,[[.002,.114],[.003,.114,wine]],24,wine);
  const cap=(uv,c,z)=>{
    for(let j=1;j<uv.length-1;j++)for(const k of [0,j,j+1]){
      G.m.vert(...G.pt([...uv[k],z]),G.up,c);
    }
  };
  for(const side of [-1,1]){
    const sole=[[-.018,.026],[-.023,-.02],[-.018,-.034],[-.007,-.04],[.006,-.039],
      [.019,-.033],[.025,-.014],[.016,.026]];
    const heel=[[-.016,.032],[.016,.032],[.017,.053],[.009,.062],[-.009,.062],[-.017,.053]];
    for(const path of [sole,heel])
      cap(path.map(([x,y])=>[(.043+x-.316*y)*side,y+.021]),white,.004);
    for(let i=0;i<3;i++){
      const x=.024*side-.017,y=-.079+i*.014;
      G.box(x,x+.037,y,y+.011,.003,.004,paper);
    }
  }
}

// The source is a floor item so an editor cut and the ordinary interior
// layer select identical geometry. No duplicates in the outside mesh.
export function cafeItem(M,it,zf,z0,z1) {
  const {m,veil,finishes}=M;
  const [x,y,a]=it.storePose,[w,d]=it.size,unit=it.unit||1;
  const G=objectFrame(m,z0,storeXY(x,y),storeAngle+a,unit),h=(z1-z0)/unit;
  switch(it.storeCafe){
  case "shoePrint":footMark(G,w*.5);break;
  case "high": highStool(G,veil,it.legAngle,h); break;
  case "ledge": counter(G.at(0,0,(zf-z0)/unit),veil,w,d,(z1-zf)/unit); break;
  case "windowLedge": windowLedge(G.at(0,0,(zf-z0)/unit),veil,w,d,(z1-zf)/unit); break;
  case "binCabinet": cabinet(G,veil,w,d,h);break;
  case "folding": foldingRacks(G,veil);break;
  case "returnPanel":
    G.box(-w/2,w/2,-d/2,d/2,0,.078,dark);
    G.box(-w/2,w/2,-d/2,d/2,.078,h,storeColor(0xf6f3e8,SHOP_PARTITION));
    break;
  case "caution": caution(G,veil,h);break;
  case "rug":
    G.box(-w/2,w/2,-d/2,d/2,0,h-.003,rubber);
    G.box(-w/2+.006,w/2-.006,-d/2+.006,d/2-.006,h-.003,h,plastic(0x544f57));
    break;
  case "sill": G.box(-w/2,w/2,-d/2,d/2,0,h,steel);break;
  case "tube":
    G.tube([0,0,0],[0,0,h],.03,steel,null,10);
    G.turn(0,0,[[0,.035],[.017,.035,steel],[.022,.03,anodized]],10);
    shade(veil,G,0,0,.06,.053);
    break;
  case "extinguisher": fire(G,veil,finishes); break;
  case "bankBoard": bank(G,veil,finishes); break;
  case "television": screen(G,h,w,d); break;
  case "bins": stack(G,veil,it,w,d,h); break;
  case "lid": case "tape": access(G,w,d,it.storeCafe==="tape");break;
  case "paper":
    G.box(-w/2,w/2,-.004,.005,0,h,clearWhite);
    cafeFace(finishes,G,it.ink,-w/2,w/2,-.006,0,h);
    break;
  default:
    return cafeFurniture(G,veil,it.storeCafe,w,d,h,shade)||
      coffeeItem(M,G,it,w,d,h,shade)||goodsItem(M,G,it,w,d,h,shade)||
      bankItem(M,G,it,w,d,h,shade)||warmingItem(M,G,it,w,d,h,shade)||
      checkoutItem(M,G,it,w,d,h,shade)||displayItem(M,G,it,w,d,h,shade)||
      overhead(G,it.storeCafe,w,d,h);
  }
  return true;
}
