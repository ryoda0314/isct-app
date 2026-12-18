// Warming counter facing the eat-in area. Each opening in the toe,
// valance and worktop is built in the same local frame as the aisle.
import { storeColor,SHOP_CHROME,SHOP_STEEL,SHOP_PLASTIC,SHOP_LAMINATE,SHOP_DISPLAY } from "./campus3dSouthStoreMaterials.js";
import { cafeFace } from "./campus3dSouthStoreIndoorInk.js";
import { shopFace } from "./campus3dShop.js";

const solid=v=>storeColor(v,SHOP_PLASTIC);
const paper=solid(0xfaf8f7),charcoal=solid(0x272525),toe=solid(0x393434),gap=solid(0x43382d);
const foil=storeColor(0xd6d5d9,SHOP_STEEL),chrome=storeColor(0xf7f4ed,SHOP_CHROME);
const ink=solid(0x1f1e26),rim=solid(0x908e90),casing=solid(0xb6b7bf),lid=solid(0x687394);
const ice=solid(0xb2cfec),blue=solid(0x3869af),carton=solid(0xc8ac74),rib=solid(0x967853);
const stone=storeColor(0xf3f1f1,SHOP_LAMINATE),brown=solid(0xa38d6f),shadow=solid(0x64533d);
const glass=storeColor(0x383340,SHOP_DISPLAY);
const front=(M,G,k,l,r,y,a,b)=>shopFace(M,k,[[l,y,a],[r,y,a],[r,y,b],[l,y,b]].map(G.pt),G.world([0,-1,0]));

function counter(G,w,d,h){
  const l=-w/2,r=w/2,f=-d/2,b=-f;
  G.box(l+.012,r-.012,f+.054,b,.002,.069,toe);
  G.box(l+.004,r-.004,f+.026,b,.067,h-.028,gap);
  G.box(l,r,f+.014,b,h-.068,h-.014,charcoal);
  G.box(l,r,f+.003,b,h-.017,h-.014,rim);
  // Leave a hole in the worktop for the steel insert, .582 m back
  // from the end. The four quadrants meet the circular rim exactly.
  const cx=r-.582,cy=.028,R=.148,u=h-.014;
  G.box(l,cx-R,f,b,u,h,stone);
  G.box(cx+R,r,f,b,u,h,stone);
  G.box(cx-R,cx+R,f,cy-R,u,h,stone);
  G.box(cx-R,cx+R,cy+R,b,u,h,stone);
  const B=G.at(cx,cy,h);
  for(let i=0;i<24;i++){
    const v=i=>{
      const t=(i-3)*Math.PI/12,a=Math.cos(t),b=Math.sin(t),k=R/Math.max(Math.abs(a),Math.abs(b));
      return [[a*.116,b*.116,0],[a*k,b*k,0]];
    };
    const [p,q]=v(i),[s,t]=v(i+1);
    B.face(p,q,t,s,B.up,stone);
  }
  const board=w/18;
  for(let i=0;i<18;i++){
    const x=l+board*i,a=x+.0014,b=x+board-.0014;
    G.box(a,b,f+.012,f+.028,.067,h-.076,i%5===3?solid(0xa48e71):brown);
    if(i%3!==0)G.plane(a+.018,a+.061,f+.01,h-.092,h-.083,paper);
    if(i>=12&&i<15){
      const L=a+.039,U=b-.039;
      G.box(L,U,f+.002,f+.012,.459,.642,foil);
      G.plane(L+.013,U-.012,f+.001,.47,.627,toe);
      G.tube([L+.069,f+.004,.549],[L+.069,f-.001,.549],.057,charcoal,ink,12);
      G.plane(L+.134,U-.024,f-.002,.479,.619,ink);
      G.box(L+.121,L+.13,f-.004,f+.002,.471,.624,foil);
    }
  }
}

function oven(M,G,w,d,h,label){
  const a=-w/2,b=w/2,f=-d/2,r=-f;
  G.box(a+.016,b-.016,f+.037,r-.014,0,.014,toe);
  G.box(a,b,f+.017,r,.013,h,foil);
  G.box(a+.003,b-.005,f+.001,f+.018,.041,h-.008,ink);
  G.box(a+.012,b-.013,f-.003,f+.002,.047,h-.069,casing);
  G.box(a+.033,b-.056,f-.004,f+.001,.061,h-.081,ink);
  G.plane(a+.041,b-.063,f-.005,.068,h-.087,glass);
  G.plane(a+.024,a+.145,f-.004,h-.055,h-.019,glass);
  G.plane(a+.032,a+.055,f-.005,h-.044,h-.029,solid(0x8b342e));
  for(let j=0;j<6;j++){
    const x=a+.166+j*.034;
    G.plane(x,x+.0265,f-.004,h-.054,h-.023,j===5?lid:rim);
    G.plane(x+.004,x+.02,f-.005,h-.047,h-.04,paper);
  }
  for(const z of [.064,h-.087])G.tube([b-.029,f+.006,z],[b-.029,f-.039,z],.008,chrome);
  G.tube([b-.029,f-.039,.058],[b-.029,f-.039,h-.08],.0095,chrome,foil);
  G.plane(a+.015,a+.085,f-.001,.021,.029,ink);
  if(label)cafeFace(M.finishes,G,"guide",a+.075,b-.091,f-.007,.084,h-.117);
}

// The two dispensers have a projecting drip tray and a slanted upper
// control face, most clearly separated at IMG_1393 13.13 s.
function boiler(G,w,d,h){
  const a=-w/2,b=w/2,f=-d/2,r=-f;
  G.box(a,b,f+.142,r,.001,h-.014,casing);
  G.box(a+.002,b-.002,f+.135,r-.003,h-.015,h,foil);
  G.box(a+.016,b-.016,f+.13,f+.154,.021,.283,rim);
  G.box(a+.001,b-.001,f+.056,f+.146,.251,.366,foil);
  const y=f+.006,q=f+.141;
  G.face([a,y,.366],[b,y,.366],[b,q,h],[a,q,h],[0,-.926,.379],casing);
  for(const x of [a,b]){
    const n=[x<0?-1:1,0,0];
    G.face([x,y,.366],[x,q,.366],[x,q,h],[x,y,.366],n,casing);
    G.face([x,y,.366],[x,f+.058,.251],[x,q,.251],[x,q,.366],n,casing);
  }
  G.face([a,f+.056,.251],[b,f+.056,.251],[b,y,.366],[a,y,.366],[0,-.916,-.4],casing);
  G.box(-.033,.033,f+.023,f+.116,.42,.543,ink);
  G.plane(-.027,.027,f+.022,.438,.518,ink);
  G.plane(-.025,.025,f+.02,.423,.447,solid(0xbb4841));
  G.tube([0,f+.08,.252],[0,f+.08,.217],.019,rim,chrome,9);
  G.box(a+.015,b-.015,f+.039,f+.186,.005,.05,rim);
  G.turn(0,f+.054,[[.006,.132],[.047,.132,foil],[.052,.122,chrome],[.052,.114,rim]],16,rim);
  for(let j=-2;j<=2;j++){
    const x=.026*j;
    G.box(x-.005,x+.005,f+.006,f+.106,.052,.053,ink);
  }
  for(const z of [.05,.236,h-.064])
    G.tube([b-.003,q+.031,z],[b+.003,q+.031,z],.004,chrome,rim);
}

function boxStock(G,w,d,h){
  const l=-w/2,r=w/2,f=-d/2,b=-f,s=h-.041;
  G.box(l,r,f,b,0,s,carton);
  G.box(l-.002,r+.001,f-.001,b+.002,s,h,lid);
  G.plane(l,r,f-.002,.006,.014,rib);
  G.plane(l+.012,r-.012,f-.002,s*.666,s*.791,gap);
  for(let k=0;k<4;k++){
    const z=.043+k*.022;
    G.plane(l+.014,l+w*(k===3 ? .38 : .55),f-.002,z,z+.006,shadow);
  }
  G.plane(r-.076,r-.021,f-.002,.017,.101,paper);
  for(let j=0;j<8;j++){
    const x=r-.071+j*.006;
    G.plane(x,x+.003,f-.003,.044,.088,ink);
  }
  const S=G.at(0,0,0,Math.PI/2);
  S.plane(f+.01,b-.026,-r-.002,s*.661,s*.755,rib);
  S.plane(f+.01,b-.1,-r-.002,.073,.103,gap);
}

export function warmingItem(M,G,it,w,d,h,shade){
  const l=-w/2,r=w/2,f=-d/2,b=d/2;
  switch(it.storeCafe){
  case "cabinetRun":
    counter(G,w,d,h);
    shade(M.veil,G,0,0,r,b,0,"table");
    break;
  case "warmer":oven(M,G,w,d,h,it.label);break;
  case "boiler":boiler(G,w,d,h);break;
  case "basin":
    G.turn(0,0,[[.001,.12],[.006,.131,foil],[.011,.122,chrome],
      [.008,.102,foil],[-.014,.083,foil],[-.024,.076,rim]],24,gap);
    G.box(-.179,-.137,f+.012,f+.105,.003,.004,paper);
    break;
  case "dispenser":boxStock(G,w,d,h);break;
  case "lids":
    G.box(l,r,f,b,0,h,blue);
    G.box(l-.004,r+.004,f-.004,b+.004,h-.021,h+.007,ice);
    G.plane(l+.017,l+.14,f-.002,.027,h-.035,paper);
    for(let i=0;i<8;i++){
      const x=l+.025+i*.063;
      G.turn(x,.045,[[h,.027],[h+.017,.03,casing],[h+.024,.028,paper]],7,paper);
    }
    break;
  case "forms":
    for(let i=0;i<3;i++){
      const x=l+.014+i*.215;
      G.box(x,x+.203,f+.023,b,.001,.021,rim);
      G.box(x+.006,x+.191,f+.03,b-.022,.021,.036+i*.011,paper);
      G.box(x+.002,x+.199,b-.084,b-.046,.023,h,i===1?ice:paper);
      front(M,G,i?41:39,x+.007,x+.189,b-.085,.07,h-.003);
    }
    break;
  default:return false;
  }
  return true;
}
