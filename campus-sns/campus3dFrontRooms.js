// Stackable shell seating and pedestal tables. r[0] -> r[1] is the
// back of a chair; the normal towards its seat matches sitPose.
import {modelFrame,sub,unit} from "./campus3dKuramaeGeometry.js";
import {frontPoint,walkU} from "./campus3dFrontPlan.js";

const sides=[-1,1];
function shell(g,hx,hy,blue,T) {
  const bright=T("#b3b8b9"),trim=T("#767e84");
  // The sleds sit outside the seat, leaving the floor open at the front.
  for(const side of sides){
    const x=side*(hx-.016);
    g.box(x-.009,-hy+.023,.012,x+.009,hy-.036,.028,bright);
    g.box(x-.009,-hy+.023,.021,x+.009,-hy+.04,.698,bright);
    g.box(x-.009,hy-.054,.021,x+.009,hy-.036,.414,bright);
  }
  g.box(-hx+.018,-hy+.077,.378,hx-.018,-hy+.054+.048,.405,trim);
  // Three chords are enough to read the curve even at the far wall.
  const X=hx-.018,sections=[[-X,.053,.783],[-X+.048,.035,.818],[0,.012,.814],[X-.048,.035,.818],[X,.053,.783]];
  g.box(-X,-hy+.027,.403,X,hy-.01,.438,blue);
  const v=([x,y,z],front,top)=>[x,-hy+y+(top?0:.025)+front*.024,top?z:.554];
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i];
    g.face([v(a,0,0),v(b,0,0),v(b,0,1),v(a,0,1)],blue);
    g.face([v(a,1,0),v(a,1,1),v(b,1,1),v(b,1,0)],blue);
    g.face([v(a,0,1),v(b,0,1),v(b,1,1),v(a,1,1)],blue);
    g.face([v(a,0,0),v(a,1,0),v(b,1,0),v(b,0,0)],blue);
  }
  for(const a of [sections[0],sections.at(-1)])g.face([v(a,0,0),v(a,0,1),v(a,1,1),v(a,1,0)],blue,[Math.sign(a[0]),0,0]);
}

export function frontFurniture(m,it,r,z0,z1,T){
  const back=sub(r[1],r[0]),depth=sub(r[3],r[0]),hx=Math.hypot(...back)/2,hy=Math.hypot(...depth)/2;
  const pos=r[0].map((a,i)=>(a+r[2][i])/2),g=modelFrame(m,pos,unit(back),unit(depth),z0);
  const col=T(it.color),h=z1-z0;
  if(it.style==="frontShell"){
    shell(g,hx,hy,col,T);
  }else if(it.style==="frontDesk"){
    const gray=T("#b8babb"),foot=T("#808588");
    g.box(-hx,-hy,h-.029,hx,hy,h,col);
    g.box(-hx+.025,hy-.043,h-.384,hx-.025,hy-.021,h-.029,T("#cbc9c1"));
    for(const s of sides){
      const x=s*(hx-.189);
      g.box(x-.084,-hy+.058,.018,x+.084,hy-.058,.048,foot);
      g.box(x-.038,-.053,.046,x+.038,.067,h-.029,gray);
      g.box(x-.10,-hy+.05,h-.081,x+.10,hy-.05,h-.029,gray);
    }
  }else if(it.style==="frontDining"){
    const bronze=T("#595350");
    g.box(-hx,-hy,h-.044,hx,hy,h,col);
    for(const x of hx>.6?[-hx*.46,hx*.46]:[0]){
      g.box(x-.225,-.245,.008,x+.225,.245,.031,bronze);
      g.turned(x,0,[[.031,.051],[.069,.034],[h-.064,.034],[h-.044,.096]],T("#8b8680"),9);
    }
  }else if(it.style==="frontOak"){
    const wood=T("#775037");
    g.box(-hx+.014,-hy+.035,.36,hx-.014,hy-.025,.404,wood);
    g.box(-hx+.008,-hy+.052,.401,hx-.008,hy-.014,.45,col);
    for(const x of [-hx+.043,hx-.043]){
      g.tube([[x,-hy+.005,.012],[x,-hy+.084,.391],[x,-hy+.012,h-.045]],.023,wood,5);
      g.tube([[x,hy-.011,.012],[x,hy-.087,.38]],.024,wood,5);
    }
    for(const side of sides){
      const b=side*.035;
      g.face([[-hx+.01,-hy+.083+b,.534],[hx-.01,-hy+.083+b,.534],[hx-.02,-hy+.016+b,h],[-hx+.02,-hy+.016+b,h]],col,[0,side,.114*side]);
    }
    g.box(-hx+.02,-hy-.017,h-.013,hx-.02,-hy+.049,h,col);
  }else if(it.style==="frontBooth"){
    g.box(-hx,-hy,.02,hx,hy-.061,.354,T("#70513e"));
    g.box(-hx+.004,-hy,.353,hx-.004,hy,.45,col);
    g.box(-hx+.004,-hy,.45,hx-.004,-hy+.103,h,col);
  }else if(it.style==="frontBlock"){
    const dark=T("#5a483b");
    g.box(-hx+.053,-hy+.049,.008,hx-.053,hy-.049,.107,dark);
    g.box(-hx,-hy,.107,hx,hy,h-.037,col);
    g.box(-hx-.018,-hy-.018,h-.037,hx+.018,hy+.018,h,col);
    if(h>1.08){
      const t=hx<.5?1:-1;
      g.tube([[t*hx*.43,.04,h],[t*hx*.43,.04,h+.189],[t*hx*.74,-.032,h+.253]],.011,T("#2e2d2b"),6);
    }
  }else return false;
  return true;
}

function local(m,z){
  const o=frontPoint(0,0);
  return modelFrame(m,o,sub(frontPoint(1,0),o),sub(frontPoint(0,1),o),z);
}
const ivory="#e2e0d9",metal="#9a9d9c",white="#f6f5ef",carbon="#323537";
function largeHall(g,T,cut){
  const mist=T(ivory),pearl=T(white),smoke=T(metal),anthracite=T(carbon);
  // White end wall, AV cabinets and the area below the high windows.
  if(!cut){
    g.box(-11.533,2.765,.026,-11.402,18.805,6.974,pearl);
    g.box(-11.37,4.78,1.59,-11.287,16.75,6.12,T("#f7f6f3"));
    for(const v of [3.64,17.84])g.box(-11.41,v-.174,2.81,-11.09,v+.174,4.31,anthracite);
    // Diagonal soffit. The bridge strip is an open-air path
    // above this blind ceiling, never a gap in the auditorium roof.
    const a=2.666,b=18.923,k=v=>walkU(v)-1.75*Math.hypot(1,.528)-.123;
    const x0=k(a),x1=k(b);
    const ceiling=(l,r,y0,y1,z,c)=>g.face([[l,y0,z],[l,y1,z],[r,y1,z],[r,y0,z]],c);
    ceiling(-11.66,13.65,a,b,6.928,mist);
    g.face([[x0,a,3.473],[x1,b,3.473],[13.664,b,3.473],[13.664,a,3.473]],pearl);
    g.face([[x0,a,3.473],[x0,a,6.975],[x1,b,6.975],[x1,b,3.473]],T("#c3c3bd"));
    g.face([[-11.64,a,3.59],[x0+.12,a,3.59],[x0+.12,a,6.99],[-11.64,a,6.99]],T("#bebcb5"));
    for(let i=0;i<24;i++){
      const v=2.917+i*.669,edge=k(v);
      g.box(-11.56,v,6.588,edge,v+.166,6.944,smoke);
      g.box(-11.58,v-.03,6.57,edge,v+.19,6.605,T("#babcb8"));
      if(i%3===0){
        for(let x=-10.3;x+.64<edge;x+=3.15){
          g.box(x-.55,v-.002,6.52,x+.55,v+.17,6.586,anthracite);
          for(const d of [-.333,0,.333])g.turned(x+d,v+.079,[[6.485,.079],[6.524,.089]],T("lightStrip"),8);
        }
      }
      if(i%3===1)for(let u=edge+1.36;u<13.31;u+=2.94)
        g.turned(u,v,[[3.454,.09],[3.49,.101]],T("lightStrip"),9);
    }
    for(const v of [5.18,14.45]){
      const x=k(v)+2.87;
      g.tube([[x,v,3.48],[x,v,3.207]],.022,anthracite);
      g.box(x-.137,v-.136,2.938,x+.12,v+.136,3.236,anthracite);
    }
    for(const s of sides){
      const y=s===1?18.378:3.165;
      g.tube([[-11.503,y,3.24],[13.47,y,3.24]],.306,mist,14);
      for(let i=0;i<9;i++){
        const x=-10.433+2.833*i;
        g.tube([[x,y-s*.239,3.24],[x,y-s*.343,3.24]],.151,T("#f1f0e9"),12);
        g.tube([[x,y-s*.344,3.24],[x,y-s*.348,3.24]],.104,T("#474849"),12);
      }
    }
  }
  for(const s of sides)for(let i=0;i<64;i++){
    const x=-11.47+i*.39;
    if(s===-1&&[-7.6,.4,8.4].some(a=>Math.abs(a-x)<1.28))continue;
    const y=s===1?18.713:2.869;
    g.box(x,y,.02,x+.372,y+.032,2.81,T(i%2?"#bebbb5":"#bfbbb3"));
  }
}

function royal(g,T,cut){
  const whitewash=T("#f3f1ea"),dark=T(carbon);
  g.box(42.19,-.25,.022,42.327,9.521,3.592,whitewash);
  g.box(42.135,1.244,.887,42.2,7.99,3.245,T("#faf9f2"));
  for(const x of [25.19,29.394,33.49,37.59,41.954]){
    g.turned(x,-.096,[[0,.177],[3.608,.177]],whitewash,12);
    g.box(x-.151,9.135,.016,x+.158,9.547,3.59,T("#a49f91"));
  }
  for(let i=0;i<22;i++){
    const x=24.84+i*.78;
    g.box(x,-.33,.18,x+.753,-.311,3.612,T(i%3?"#e2e5dd":"#d8dfdc"));
  }
  if(cut)return;
  for(let i=0;i<51;i++){
    const x=24.957+i*.337;
    g.box(x,-.25,3.337,x+.047,9.505,3.601,T("#c8cec4"));
    g.box(x-.015,-.25,3.32,x+.066,9.505,3.352,T("#dadbd0"));
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const x=26.813+i*3.37,v=1.48+j*3.08;
    g.box(x-.124,v-.506,3.245,x+.13,v+.506,3.337,T("#797c77"));
    for(const d of [-.326,0,.326])g.turned(x,v+d,[[3.22,.101],[3.25,.114]],T("lightStrip"),8);
  }
  for(const y of [.237,8.986])g.box(41.492,y-.171,2.645,41.819,y+.178,3.065,dark);
  g.box(35.57,4.06,3.239,35.667,4.178,3.551,dark);
  g.box(35.375,3.85,3.01,35.937,4.415,3.247,T("#403f3e"));
  g.tube([[35.891,4.008,3.12],[35.99,4.008,3.12]],.062,T("#899eaa"));
  g.box(35.476,3.668,2.983,35.997,4.644,3.019,T(white));
}

function dining(g,T,cut){
  const oak=T("#875332"),nut=T("#5c3a2b"),pool=T("#41afab"),cream=T(white);
  g.box(26.121,5.946,.026,33.463,6.029,2.78,oak);
  for(const x of [26.16,33.52])g.box(x-.074,4.612,.026,x+.074,6.064,2.78,nut);
  for(let i=0;i<21;i++){
    const v=8.739+i*.214;
    g.box(31.105,v,.052,31.164+i%2*.041,v+.202,2.775,T(i%2?"#bdab91":"#d4c8ad"));
  }
  g.box(33.616,5.907,1.005,37.24,6.022,2.78,pool);
  g.box(37.332,6.11,.091,37.39,9.263,2.776,pool);
  g.box(37.332,11.57,.091,37.39,13.387,2.776,pool);
  for(const x of [25.066,29.024,33.189,37.351,41.58]){
    g.turned(x,-.076,[[0,.171],[1.15,.171]],T("#cbc7bc"),14);
    g.turned(x,-.076,[[1.15,.171],[2.821,.171]],cream,14);
  }
  for(const v of [3.45,7.84,11.86])g.turned(42.049,v,[[.01,.164],[2.812,.164]],cream,14);
  if(cut)return;
  g.box(26.112,4.593,2.443,33.581,6.1,2.793,nut);
  g.box(26.121,3.669,2.676,37.39,4.61,2.79,pool);
  g.box(26.122,3.667,2.652,37.382,3.733,2.686,T("lightStrip"));
  for(let i=0;i<7;i++)g.turned(27.87+i*.789,5.057,[[2.415,.062],[2.454,.074]],T("lightStrip"),9);
  for(let i=0;i<5;i++){
    const x=26.88+2.515*i;
    g.box(x-.441,2.74,2.69,x+.486,3.41,2.792,T("#d6d1c5"));
    g.box(x-.34,2.933,2.667,x+.38,3.21,2.699,T("#666768"));
    for(const p of [[40.79,3.24+i*2.184],[x,1.036]]){
      g.tube([[...p,1.995],[...p,2.805]],.008,T("#393230"));
      g.turned(...p,[[1.756,.126],[1.989,.121],[2.024,.053]],T("#ffe8b6"),14);
    }
  }
  for(const x of [32.57,34.07,35.661])for(const d of [-.18,.18])
    g.turned(x,10.82+d,[[2.491,.044],[2.54,.099],[2.663,.105],[2.719,.038],[2.81,.036]],T("lightStrip"),10);
}

function conference(g,id,T,cut){
  const A=id==="a-3f",y=A?-6.01:-20.31,z=A?2.75:2.7;
  const rooms=A?[[-8.328,5.19]]:[[6.29,13.802],[id==="b-2f"?20.422:24.279,31.932]];
  for(const [l,r] of rooms){
    if(!A)for(const x of [l+.04,r-.04]){
      const v=y-.01745*(x-6);
      g.tube([[x,v,0],[(l+r)/2,y-.01745*((l+r)/2-6),z]],.127,T(white),10);
    }
    if(cut)continue;
    const n=Math.round((r-l)/.676);
    for(let i=0;i<n;i++){
      const x=l+(r-l)*(i+.5)/n,lo=y-(A?0:.01745*(x-6));
      g.box(x-.031,lo,z-.214,x+.031,lo+8.958,z,T(metal));
      g.box(x-.065,lo,z-.221,x+.065,lo+8.958,z-.196,T("#c1c2bc"));
      if(i%2===1)for(const d of [1.49,4.43,7.558]){
        g.box(x-.061,lo+d-1.125,z-.269,x+.061,lo+d+1.125,z-.221,T("lightStrip"));
      }
    }
  }
}

export function frontRooms(m,f,z,T,cut){
  const g=local(m,z),id=f.frontSite;
  if(id==="a-1f"){
    largeHall(g,T,cut);
    royal(g,T,cut);
  }else if(id==="a-2f")dining(g,T,cut);
  else if(id==="b-2f"||id==="b-3f"||id==="a-3f")conference(g,id,T,cut);
}
