// The public entrance opposite the store. IMG_0728 63.97, 65.01,
// 91.31–92.65 and the S4 1F guide (entrance 1, automatic door).
// Model only the visible landing, not unobserved rooms behind it.
import { vestibule,vestibuleDoor,foyerReturn,foyerCone } from "./campus3dSouthStorePlan.js";
import { SHOP_BRICK,SHOP_LINTEL,SHOP_SASH,SHOP_PANE,storeColor } from "./campus3dSouthStoreMaterials.js";
import { southPrint } from "./campus3dSouthStorePrints.js";

const metal=v=>storeColor(v,SHOP_SASH);
const brick=storeColor(0x925b45,SHOP_BRICK),concrete=storeColor(0xb4b09f,SHOP_LINTEL);
const cap=metal(0xc0bcab),tin=metal(0x9e9b8d),dark=metal(0x474640);
const casework=metal(0xdbc998),tan=metal(0xbd8855),brown=metal(0x996543);
const wall=metal(0xe9eadc),seal=metal(0x646057);
const lit=[.984,.981,.876,.5],clear=storeColor(0xf9f4eb,SHOP_PANE);
const Y=-145.280;
const openings=[[78.483,79.754,0],[vestibule[0],vestibule[1],1],[92.185,93.033,2],[94.47,96.165,3]];

function service(G,finishes,l,r,id){
  const h=id===0?2.132:2.047,a=G.at(l,Y),w=r-l;
  // Raised concrete sill. Soldier course above the lintel.
  a.box(0,w,.008,.239,-.008,.114,cap);
  a.box(0,w,.014,.228,h,h+.018,dark);
  a.box(-.06,w+.061,-.013,.03,h+.018,h+.158,seal);
  const count=Math.round((w+.12)/.058);
  for(let j=0;j<count;j++){
    const s=j*(w+.12)/count-.059;
    a.box(s,s+(w+.12)/count-.005,-.02,-.011,h+.026,h+.149,j%3?brown:tan);
  }
  a.box(0,w,.18,.26,.099,h,dark);
  for(const [x,u] of id===2?[[0,w]]:[[0,w*.5],[w*.5,w]]){
    a.box(x+.003,u-.003,.143,.193,.115,h-.013,id===0?brown:tan);
    for(const z of [.279,1.834]){
      const side=x===0?.029:w-.029;
      a.tube([side,.139,z],[side,.139,z+.115],.012,tin,null,6);
    }
  }
  const X=(id===2?w:w*.5)+.076*(id===2?-1:1);
  for(const z of [.912,1.148])
    a.tube([X,.136,z],[X,.11,z],.027,tin,cap,10);
  a.tube([X,.109,.915],[X+.116*(id===2?-1:1),.109,.915],.012,cap,cap,7);
  if(id===0)return;
  const end=(id===2?w:w*.5)-.108,bottom=id===2?.249:.296,top=id===2?.727:1.851;
  a.box(.093,end,.124,.142,bottom,top,brown);
  const n=Math.round((top-bottom)/.047);
  for(let i=0;i<n;i++){
    const z=bottom+i*(top-bottom)/n;
    a.face([.105,.104,z],[end-.009,.104,z],[end-.009,.123,z+.038],[.105,.123,z+.038],
      [0,-.89,.45],tan);
  }
  if(id===3)southPrint(finishes,a,"warning",w*.694,w*.839,.137,1.36,1.566);
}

function publicDoor(G,V,finishes,push){
  const [l,r,,t]=vestibule,[a,b]=vestibuleDoor;
  const sill=.07,y=-145.110,h=2.323;
  G.box(l,r,Y-.025,t,.038,sill,wall);
  G.box(l,r,Y-.025,y+.087,sill,sill+.008,cap);
  G.box(l,r,Y+.084,t,2.592,2.694,wall);
  G.box(l,r,t-.016,t+.014,.066,2.593,wall);
  // Light from within and narrow louvres on the back wall visible
  // through the door in the reverse pass. Depth is estimated.
  for(const x of [l,r])G.box(x-.02,x+.02,-145.044,t,.067,2.603,wall);
  for(let i=0;i<3;i++){
    const y0=-144.624+i*.95;
    G.box(l+.287,r-.287,y0,y0+.062,2.565,2.589,lit);
  }
  G.box(l+.31,r-.31,t-.057,t-.024,.181,2.271,cap);
  for(let i=0;i<4;i++){
    const pitch=(r-l-.346)/4,x=l+.181+i*pitch;
    G.box(x,x+pitch-.012,t-.065,t-.054,.193,2.252,metal(0xc9cbc2));
    for(let j=0;j<5;j++)G.box(x+.025,x+pitch-.043,t-.07,t-.068,2.016+j*.038,2.027+j*.038,tin);
  }
  for(const [x,u] of [[l,a],[b,r]]){
    V.face([x,y,.097],[u,y,.097],[u,y,h],[x,y,h],[0,-1,0],clear);
    G.box(x,u,y-.037,y+.044,.071,.119,tin);
  }
  for(const x of [l+.066,r-.066])G.box(x-.066,x+.066,y-.13,y+.061,.07,h,cap);
  for(const x of [a-.024,b+.024])G.box(x-.024,x+.024,y-.038,y+.049,.084,h,tin);
  G.box(l+.021,r-.021,y-.135,y+.074,h,2.582,cap);
  G.box(l+.012,r-.012,y-.139,y+.076,h-.042,h,dark);
  G.box(l+.151,a-.065,y-.012,y+.01,1.088,1.744,metal(0xe4ce52));
  G.box(l+.171,a-.082,y-.014,y-.01,1.294,1.378,metal(0x495e72));
  for(const v of [1.317,1.352])G.box(l+.191,a-.103,y-.016,y-.014,v,v+.006,wall);
  G.box(b+.079,r-.157,y-.014,y+.012,1.015,1.889,wall);
  G.box(b+.08,r-.158,y-.016,y-.014,1.428,1.492,metal(0x435975));
  G.box(b+.093,b+.182,y-.017,y-.014,1.05,1.176,metal(0xb83b2f));
  const cx=(b+r)*.5-.038;
  const red=metal(0x9a382f);
  G.tube([cx,y-.015,1.625],[cx,y-.019,1.625],.09,red,red,18);
  G.tube([cx,y-.019,1.625],[cx,y-.022,1.625],.077,wall,wall,18);
  G.box(cx-.009,cx+.009,y-.024,y-.022,1.588,1.678,dark);
  G.box(r+.302,r+.653,Y-.018,Y+.01,1.238,1.475,metal(0xb8422f));
  for(const z of [1.276,1.333,1.416])G.box(r+.339,r+.62,Y-.021,Y-.015,z,z+.017,wall);
  G.box(r+.395,r+.531,Y-.039,Y+.005,1.006,1.223,dark);
  G.box(r+.414,r+.51,Y-.043,Y-.036,1.061,1.199,metal(0x739a77));
  G.box(r+.437,r+.49,Y-.044,Y-.042,1.064,1.193,wall);
  push({kind:"bi",a:G.xy(a,y),b:G.xy(b,y),n:G.world([0,-1,0]).slice(0,2),off:-.067,
    z0:G.z0+sill,z1:G.z0+h-.034,motif:"south4Foyer"});
}

// The camera projects from a pair of metal cheeks and points down
// towards the path. The low conduit turns west above the brick cap.
function northCamera(G){
  const white=metal(0xe3e1d4),lens=metal(0x171820);
  const x=97.365,y=-137.477;
  G.box(x-.083,x+.084,y-.034,y+.012,3.504,3.694,cap);
  G.box(x-.08,x+.08,y,y+.369,3.671,3.693,white);
  for(const u of [x-.08,x+.08]){
    const b=u<x?-1:1;
    G.face([u,y,3.519],[u,y+.059,3.546],[u,y+.365,3.677],[u,y,3.688],[b,0,0],white);
    G.tube([u,y+.01,3.509],[u,y+.361,3.674],.008,white,null,5);
  }
  const A=G.at(x,y+.301,3.64,-2.564);
  A.tube([0,0,.042],[0,0,-.023],.043,cap,white,10);
  A.tube([0,.074,.001],[0,-.055,-.044],.048,white,white,10);
  A.tube([0,-.056,-.044],[0,-.066,-.048],.039,dark,lens,10);
  A.tube([0,-.066,-.048],[0,-.07,-.052],.014,dark,lens,10);
  let a=[97.362,y+.029,3.56];
  for(const b of [[97.362,3.07],[97.353,3.004],[97.322,2.956],[97.278,2.928],[97.222,2.922],[92.53,2.922]]){
    const q=[b[0],a[1],b[1]];
    G.tube(a,q,.012,tin,null,7);a=q;
  }
  for(const h of [3.135,3.338])G.box(97.312,97.409,y-.03,y+.046,h,h+.019,tin);
  for(const u of [97.081,96.184,95.31,94.439,93.688,92.834])G.box(u,u+.017,y-.029,y+.049,2.868,2.989,tin);
  G.box(92.396,92.631,y-.044,y+.068,2.84,3.05,cap);
  G.box(92.421,92.604,y+.068,y+.083,2.866,3.029,tin);
}

function east(G){
  // IMG_0728 21.11 and 23.67: no shop windows or exterior door
  // between the exit of the arcade and the north corner.
  G.box(98.282,98.354,Y,-137.49,-.136,2.677,brick);
  G.box(98.265,98.408,Y,-137.483,2.677,2.821,concrete);
  G.box(98.259,98.373,Y,-137.49,2.821,3.671,concrete);
  G.box(98.351,98.359,-143.897,-143.882,.009,2.677,seal);
}

export function storeLobby(G,V,finishes,push,courtBay){
  const [l,r,,t]=vestibule;
  for(const [x,u,y] of [...(courtBay?[]:[[77.3,foyerReturn,-144.013]]),[foyerReturn,l,-145.025],[r,98.296,-145.025],[l,r,t]]){
    G.box(x,u,y,-137.495,-.247,2.697,brick);
    G.box(x,u,y,-137.495,2.697,3.664,concrete);
  }
  G.box(l,r,Y,t,2.592,3.664,concrete);
  let cursor=foyerReturn;
  for(const [x,u,id] of openings){
    G.box(cursor,x,Y,-145.022,-.095,2.84,brick);
    G.box(x,u,Y,-145.022,id===1?2.592:id===0?2.131:2.046,2.846,brick);
    if(id===1)publicDoor(G,V,finishes,push);
    else service(G,finishes,x,u,id);
    cursor=u;
  }
  G.box(cursor,98.305,Y,-145.022,-.087,2.828,brick);
  G.box(foyerReturn,98.295,Y,-145.014,2.821,3.664,concrete);
  G.box(97.122,97.139,Y-.01,Y+.004,.02,2.63,seal);
  east(G);
  northCamera(G);
  if(courtBay)return;
  G.box(77.258,77.302,-143.78,-139.064,.947,2.945,dark);
  for(let i=0;i<4;i++){
    const y=-143.772+i*1.566;
    G.box(77.244,77.269,y,y+.056,.95,2.943,tin);
  }
}

export function westCone(G){
  const [x,y]=foyerCone,cone=metal(0xbe4a31);
  G.box(x-.181,x+.181,y-.181,y+.181,.034,.079,metal(0x773d33));
  G.turn(x,y,[[.079,.149],[.12,.138,cone],[.721,.032,cone],[.759,.031,cone]],16,dark);
}
