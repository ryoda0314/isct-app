import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle, storeXY } from "./campus3dSouthStorePlan.js";
import { storePlanter } from "./campus3dSouthStorePlanter.js";

const color=(v,k=1)=>[(v>>16)*k/255,((v>>8)&255)*k/255,(v&255)*k/255,1];

// IMG_0728 40.58 and 54.81. Brushed rim around a slatted top, one
// spindle, four swept aluminium castings ending in short black feet.
function pedestal(G,k) {
  const metal=color(0xd7d9d4,k),rim=color(0xf6f3ed,k);
  const shadow=color(0x655c51,k),rubber=color(0x343439,k);
  G.turn(0,0,[[.016,.061],[.049,.054,metal],[.073,.032,metal],
    [.665,.032,metal],[.68,.095,metal],[.696,.096,shadow]],12);
  for(let i=0;i<4;i++){
    const A=G.at(0,0,0,.5*i*Math.PI);
    const a=[.015,-.033,.077],b=[.318,-.018,.032],c=[.318,.018,.032],d=[.015,.033,.077];
    A.face(a,b,c,d,[.147,0,.989],rim);
    const B=[.318,-.018,.017],C=[.318,.018,.017],e=[.015,-.033,.02],f=[.015,.033,.02];
    A.face(e,B,b,a,[-.05,-.999,0],metal);
    A.face(C,f,d,c,[-.05,.999,0],metal);
    A.face(B,C,c,b,[1,0,0],metal);
    A.face(B,e,f,C,[0,0,-1],shadow);
    A.tube([.298,0,-.019],[.298,0,.019],.016,rubber);
  }
  G.turn(0,0,[[.686,.34],[.691,.351,metal],[.707,.36,metal],
    [.722,.357,rim],[.725,.336,metal],[.714,.335,shadow]],36,shadow);
  const tones=[0xb89b74,0xd1b88b,0xc6a979,0xcfae80].map(v=>color(v,k));
  for(let i=-4;i<=4;i++){
    const a=Math.max(-.334,i*.076-.0366),b=Math.min(.334,i*.076+.0366);
    let v=a;
    for(let j=1;j<=4;j++){
      const u=a+(b-a)*j/4;
      const w=Math.sqrt(.335**2-v*v),h=Math.sqrt(.335**2-u*u);
      G.face([-w,v,.721],[w,v,.721],[h,u,.721],[-h,u,.721],G.up,tones[(i+4)%4]);
      v=u;
    }
  }
  G.turn(0,0,[[.688,.34],[.688,0,shadow]],24);
}

// The outside chairs are the armchairs with curved tubular frames and
// slatted backs. The bentwood half-hoops belong inside the glass.
function terraceChair(G,k){
  const pipe=color(0x999a91,k),shine=color(0xe2ded1,k),stop=color(0x3a3732,k);
  const oak=[0xb49875,0xc3a681,0xb89c7b].map(v=>color(v,k));
  const arc=(pts,r,col)=>{
    for(let i=1;i<pts.length;i++)G.tube(pts[i-1],pts[i],r,col,null,7);
  };
  for(const x of [-.216,.216]){
    for(const t of [-1,1]){
      const p=[x*1.034,t*.244,-.014];
      G.tube(p,[p[0],p[1],.029],.016,stop);
      G.tube([p[0],p[1],.021],[x,t*.133,.423],.013,pipe);
    }
    G.tube([x,-.19,.406],[x,.195,.406],.014,pipe);
    G.tube([x,-.15,.408],[x,-.233,.775],.013,pipe);
    const u=x*1.137;
    arc([[x,.12,.409],[u,.158,.584],[u,.15,.619],[u,-.123,.74],[u,-.195,.77],[x,-.235,.78]],.014,pipe);
    G.tube([u,.155,.624],[u,-.13,.749],.005,shine);
  }
  G.tube([-.217,-.234,.78],[.217,-.234,.78],.014,pipe);
  for(let j=0;j<5;j++){
    const y=-.188+.079*j;
    G.box(-.195,.195,y,y+.074,.416,.436,oak[j%3]);
  }
  for(let j=0;j<4;j++){
    const z=.498+.069*j,y=-.165-.016*j;
    G.box(-.207,.207,y-.013,y+.01,z,z+.061,oak[(j+1)%3]);
  }
}

export function storeYard(m,f,ground,night){
  const [x,t,a]=f.storePose;
  const G=objectFrame(m,ground,storeXY(x,t),a+storeAngle);
  const k=1-.53*night;
  if(f.storeYard==="planter")storePlanter(G,night);
  else if(f.storeYard==="chair")terraceChair(G,k);
  else pedestal(G,k);
}
