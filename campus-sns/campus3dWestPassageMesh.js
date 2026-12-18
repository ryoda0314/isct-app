// West 8 E undercroft and the two approaches. The survey frame is
// shared with the stair, the collision edges and the pavement pieces.
import { objectFrame } from "./campus3dJoinery.js";
import { westEightPiece } from "./campus3dWestEightHalls.js";
import { threshold8 } from "./campus3dWestEightGround.js";
import { roadTextBars } from "./campus3dPaint.js";
import { inscription } from "./campus3dWestEight.js";
import { approach,pierLines,doorBay,gradeAt,railGrade,kerbGrade } from "./campus3dWestPassagePlan.js";
import { ASHLAR, POLISHED_STEEL, PORCH_GRANITE } from "./campus3dSunMaterials.js";

const half=Math.PI/2,origin=[-41.616,6.013],yaw=82.22*Math.PI/180;
const shadow=[.196,.177,.17,1],reveal=[.43,.358,.343,1],joint=[.525,.436,.429,1];
const rose=[.708,.598,.585,PORCH_GRANITE],shell=[.752,.655,.629,PORCH_GRANITE];
const ash=[.832,.819,.768,ASHLAR],brick=[.589,.479,.456,PORCH_GRANITE];
const cream=[.949,.928,.853,1],steel=[.718,.711,.706,POLISHED_STEEL],iron=[.248,.251,.26,POLISHED_STEEL];
const bright=[.989,.942,.829,.5],aluminium=[.757,.747,.714,1];
const jade=[.22,.33,.193,1],white=[.952,.945,.909,1],red=[.687,.197,.145,1];
const grade=x=>gradeAt(approach,x);
const height=v=>gradeAt(railGrade,v);

function medallion(N,x,y){
  N.plane(x-.153,x+.153,y,4.198,4.518,[.417,.314,.269,1]);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const a=x-.142+i*.159,z=4.213+j*.154;
    N.plane(a,a+.128,y-.006,z,z+.137,[.682,.552,.453,POLISHED_STEEL]);
  }
}

function condenser(N,x,z){
  const F=N.at(x,-.733,z);
  F.box(-.434,.434,-.193,.194,.11,.817,aluminium);
  F.box(-.39,.39,-.187,.184,.024,.129,reveal);
  F.plane(-.418,.416,-.196,.164,.809,cream);
  F.plane(-.359,.179,-.2,.208,.747,iron);
  for(let j=0;j<12;j++)F.plane(-.361,.184,-.206,.212+j*.044,.239+j*.044,ash);
  F.plane(.256,.364,-.205,.675,.721,[.14,.375,.493,1]);
}

// IMG_1382 69.900, 100.400 and 111.467. Projecting stone piers,
// a continuous shadow under the beam and a pale band below the windows.
function northFace(U){
  const N=U.at(9.239,0,0,half);
  for(const [i,x] of pierLines.entries()){
    const a=x-.459,b=x+.459;
    N.box(a,b,-.242,.119,0,5.258,rose);
    for(let j=1;j<9;j++)N.plane(a,b,-.245,j*.58-.008,j*.58+.008,joint);
    N.plane(x-.037,x+.039,-.247,.03,4.473,[.539,.408,.373,1]);
    medallion(N,x,-.25);
    if(!i)continue;
    const l=pierLines[i-1]+.459,t=(l+a)/2;
    N.box(l,a,-.199,.113,3.8,5.41,[.689,.577,.581,PORCH_GRANITE]);
    N.box(l,a,-.174,.038,3.71,3.801,reveal);
    N.box(l,a,-.102,.012,3.656,3.711,shadow);
    N.plane(l,a,-.201,4.85,4.865,joint);
    N.plane(l,a,-.201,5.384,5.41,brick);
    for(let k=1;k<6;k++){
      const v=l+(a-l)*k/6;
      N.plane(v-.004,v+.005,-.202,3.8,5.386,joint);
    }
    medallion(N,t,-.204);
    N.box(l,a,-.063,.042,5.414,6.49,[.913,.876,.818,238/255]);
    N.box(l,a,-.117,.147,6.488,6.56,aluminium);
    N.box(l,a,-.136,.079,8.493,8.61,reveal);
    N.box(l,a,-.134,.074,8.612,9.571,rose);
    for(let k=1;k<26;k++){
      const v=l+k*(a-l)/26;
      N.plane(v-.004,v+.005,-.065,5.434,6.477,aluminium);
    }
    if(i===4||i===1)continue;
    N.box(l,a,-.083,.06,2.876,3.583,shell);
    N.box(l,a,-.063,.057,2.822,2.878,reveal);
    N.box(l,a,-.074,.121,.785,.856,ash);
    N.plane(l,a,-.088,3.233,3.247,joint);
    for(let k=1;k<5;k++){
      const v=l+(a-l)*k/5;
      N.plane(v-.005,v+.006,-.09,k%2?3.252:2.898,k%2?3.58:3.225,joint);
    }
    const v=l+.12;
    N.tube([v,-.216,.118],[v,-.216,2.551],.052,cream);
    N.tube([v,-.216,2.55],[v,-.102,2.751],.055,cream);
    N.box(v-.062,v+.064,-.27,-.048,1.161,1.192,aluminium);
  }
  for(const [v,z] of [[27.01,.235],[31.9,.414],[36.33,.456],[40.29,.579]])condenser(N,v,z);
  N.box(42.646,49.77,-.249,-.038,3.779,3.841,steel);
  N.box(45.854,46.55,-.265,-.24,3.781,3.946,white);
  inscription(N,"3.5m",doorBay,-.27,3.818,.092,shadow,.46);
}

// Hardware follows the same planes as the surveyed road. The yellow
// strokes and flush sockets occupy different rows (108.100–109.667 s).
function legend(U){
  const at=(u,v,z)=>[u,v,grade(u)+z],paint=[.911,.771,.396,1];
  for(const [i,c] of [..."車両通行禁止"].entries()){
    const v=doorBay+(i-2.5)*.966;
    for(const q of roadTextBars([[12.304,v],[11.105,v]],c,.824,.084)){
      U.face(...q.map(([x,y])=>at(x,y,.017)),[-.106,0,.995],paint);
    }
    const x=10.64,h=grade(x),d=.146;
    U.face(at(x-d,v-d,.016),at(x+d,v-d,.016),at(x+d,v+d,.016),at(x-d,v+d,.016),U.up,aluminium);
    U.turn(x,v,[[h+.008,.076],[h+.042,.075,iron],[h+.062,.067,steel],[h+.067,.04,white]],10,iron);
  }
}

function floor(U){
  // The centre path has four rows of large squares, the two lateral
  // strips have small alternating stone inserts. Break at every grade.
  const a=44.006,b=48.414;
  const mat=[.629,.532,.479,PORCH_GRANITE],rim=[.769,.715,.654,ASHLAR];
  const tile=(x,w,y,t,col,z=.022)=>{
    const p=(u,v)=>[u,v,grade(u)+z];
    U.face(p(x,y),p(w,y),p(w,t),p(x,t),U.up,col);
  };
  const outside=[-8.51,-6.3,-4.08,-2.62,-1.23,1.49,4.48,6.14,7,9.23];
  for(let i=1;i<outside.length;i++){
    const x=outside[i-1],w=outside[i],n=Math.round((w-x)/1.09)||1;
    tile(x,w,42.56,49.807,rim);
    for(let k=0;k<n;k++)for(let j=0;j<4;j++){
      const l=x+(w-x)*k/n,r=x+(w-x)*(k+1)/n,y=a+j*1.102;
      tile(l+.039,r-.039,y+.053,y+1.057,mat,.027);
      tile(l+.04,r-.04,y+.548,y+.559,joint,.03);
    }
    for(const y of [42.689,b+.031]){
      const count=Math.round((w-x)/.218);
      tile(x,w,y,y+1.3,ash,.027);
      for(let j=0;j<6;j++)for(let k=(i+j)&1;k<count;k+=2)
        tile(x+k*(w-x)/count,x+(k+1)*(w-x)/count,y+j*.217,y+(j+1)*.217,brick,.033);
    }
    for(const y of [a-.021,b+.021])tile(x,w,y-.024,y+.024,paintEdge,.037);
  }
  legend(U);
}
const paintEdge=[.728,.579,.314,1];

function piloti(F,recess){
  const c=doorBay;
  F.box(-8.523,9.233,42.653,49.759,3.713,3.793,[.447,.424,.403,1]);
  for(let i=1;i<=15;i++){
    const u=-8.53+i*1.1044;
    F.box(u-.007,u+.007,42.668,49.738,3.704,3.714,reveal);
  }
  for(const y of [-2.25,-1.111,0,1.111,2.25])
    F.box(-8.527,9.228,c+y-.006,c+y+.006,3.704,3.715,reveal);
  for(const y of [c-1.074,c+1.074])for(const u of [-6.23,-1.98,2.34,6.56]){
    F.tube([u,y,3.716],[u,y,3.672],.159,iron,steel,12);
    F.tube([u,y,3.672],[u,y,3.661],.118,white,bright,12);
  }
  const gate=recess?[-1.26-threshold8,1.26-threshold8]:[-4.453,-2.4];
  for(const [side,limit,j1,j2] of [[-1,42.726,...gate],[1,49.696,-.906,.36]]){
    const W=F.at(0,limit,0,side<0?Math.PI:0);
    const min=side<0?-9.207:-8.523,max=side<0?8.517:9.183;
    for(const [a,b,z] of [[min,j1,-.08],[j1,j2,2.781],[j2,max,-.08]]){
      W.box(a,b,-.027,.115,z,3.715,[.604,.498,.471,PORCH_GRANITE]);
      for(let n=1;n<=6;n++)if(n*.584>z)W.plane(a,b,-.029,.584*n-.006,.584*n+.006,reveal);
      const cnt=Math.round((b-a)/1.19);
      for(let j=1;j<cnt;j++){
        const x=a+j*(b-a)/cnt;
        W.plane(x-.007,x+.007,-.03,z,3.713,reveal);
      }
    }
    W.box(j1-.037,j2+.037,-.083,.232,2.765,2.911,steel);
    for(const z of [j1,j2])W.box(z-.042,z+.042,-.073,.262,.16,2.791,steel);
    if(!recess || side===1){
      W.box(j1,j2,-.063,.024,2.919,3.429,shadow);
      W.plane(j1+.03,j2-.03,-.068,2.926,3.396,jade);
      inscription(W,"West 8E",(j1+j2)/2,-.072,3.053,.161,cream,j2-j1-.12);
    }
    const v=side<0?-8.127:7.414;
    W.box(v-.36,v+.36,-.067,-.018,1.41,2.218,aluminium);
    W.plane(v-.321,v+.321,-.073,1.452,2.18,white);
    W.plane(v-.274,v+.274,-.077,1.975,2.053,red);
    for(let i=0;i<5;i++)W.plane(v-.254,v+.212,-.076,1.542+i*.067,1.562+i*.067,iron);
    if(side===1)continue;
    W.box(-7.722,-6.169,-.088,-.015,1.158,1.215,red);
    for(let k=0;k<6;k++){
      const x=-7.583+k*.255;
      W.tube([x,-.026,.989],[x,-.172,.989],.069,steel,iron);
    }
  }
}

function rail(U){
  // 100.400 / 108.467 s: stainless posts and round pickets. End the
  // last post short of the return drain so the gym approach is clear.
  const u=19.08,d=20.03/13;
  for(let i=0;i<=13;i++){
    const y=22.15+i*d,z=height(y);
    U.tube([u,y,z-.08],[u,y,z+1.047],.046,steel,aluminium);
    if(!i)continue;
    const a=y-d,h=height(a);
    for(const [k,r] of [[.137,.013],[.98,.03]])U.tube([u,a,h+k],[u,y,z+k],r,steel);
    for(let j=1;j<=7;j++){
      const v=a+d*j/8,w=h+(z-h)*j/8;
      U.tube([u,v,w+.136],[u,v,w+.99],.0096,steel,null,4);
    }
  }
  const curb=(a,b,u,v,ha,hb,w=.143)=>{
    const d=Math.hypot(a-u,b-v),dx=w*(b-v)/d,dy=w*(u-a)/d;
    const A=[a,b,ha+.095],B=[u,v,hb+.095],C=[u+dx,v+dy,hb+.095],D=[a+dx,b+dy,ha+.095];
    U.face(A,B,C,D,U.up,ash);
    const low=p=>[p[0],p[1],p[2]-.155];
    U.face(low(A),low(B),B,A,[-dx/w,-dy/w,0],ash);
  };
  for(let i=1;i<kerbGrade.length;i++){
    const [a,h]=kerbGrade[i-1],[b,k]=kerbGrade[i];
    curb(15.2,a,15.2,b,h,k);
  }
  curb(15.2,42.66,19.08,42.66,22.61,22.8);
  curb(10.6,42.66,9.33,42.66,22.27,22.23);
  curb(9.32,49.84,15.6,49.84,22.23,22.63,.114);
}

// The service road passes the fire cabinet and a closed utility door.
// Visible in the lower approach only. The walking stair passes above.
function stairWall(F){
  const N=F.at(25.482,0,0,half);
  const H=[[3.86,29.62],[9.1,27.68],[10.1,27.68],[15.35,25.76],[16.35,25.76],[22.15,23.67]];
  const side=([l,h],[r,k])=>{
    const point=(x,y,z)=>[x,y,z-F.z0];
    const face=(y,z,t,b,c,col)=>N.face(point(l,y,z),point(r,y,t),point(r,y,c),point(l,y,b),[0,-1,0],col);
    face(-.018,23.472,23.472,h-.114,k-.114,rose);
    face(-.039,h-.159,k-.159,h-.112,k-.112,reveal);
    face(-.053,h-.112,k-.112,h+.056,k+.056,shell);
    N.face(point(l,-.053,h+.056),point(r,-.053,k+.056),point(r,.174,k+.056),point(l,.174,h+.056),N.up,ash);
    for(let x=l+.033;x<r;x+=1.111){
      const a=h+(k-h)*(x-l)/(r-l);
      if(a>23.863)N.plane(x-.009,x+.009,-.02,-.173,a-F.z0-.158,reveal);
    }
    for(let z=24.235;z<Math.max(h,k)-.18;z+=.673){
      const end=z>k-.18?l+(r-l)*(h-.18-z)/(h-k):r;
      N.plane(l,end,-.021,z-F.z0-.007,z-F.z0+.007,joint);
    }
  };
  for(let i=1;i<H.length;i++)side(H[i-1],H[i]);
  for(const [x,w] of [[5.363,1.68],[12.343,.911]]){
    const a=x-w/2,b=x+w/2;
    N.box(a,b,-.055,.032,-.074,2.113,reveal);
    N.plane(a+.043,b-.043,-.057,-.058,2.073,aluminium);
    N.plane(a+.086,b-.086,-.061,.077,2.011,[.777,.747,.712,1]);
    N.box(b-.23,b-.108,-.126,-.055,.852,.887,steel);
    N.box(a-.033,b+.033,-.112,.022,2.113,2.173,brick);
  }
  N.box(7.05,8.235,-.389,.038,-.065,1.552,shell);
  N.box(7.083,8.205,-.415,-.389,.02,1.514,rose);
  for(let i=0;i<11;i++)N.plane(7.148,8.122,-.419,.087+.027*i,.099+.027*i,shadow);
  N.plane(7.754,8.117,-.419,.712,1.425,red);
  N.plane(7.212,7.647,-.419,.874,1.405,cream);
  for(let i=0;i<5;i++)N.plane(7.262,7.608,-.424,.974+.076*i,.992+.076*i,iron);
  for(const [j,c] of [..."消火栓"].entries())inscription(N,c,7.935,-.426,1.241-j*.181,.14,white,.222);
  N.tube([6.876,-.227,-.115],[6.876,-.227,3.981],.113,brick);
}

function verge(F){
  const B=F.at(30.899,19.65,0,-half),orange=[.928,.309,.126,1];
  B.box(-5.24,5.059,-.036,.112,-.177,.596,[.321,.305,.29,1]);
  for(let i=-5;i<=5;i++)B.plane(i-.008,i+.008,-.041,-.044,.595,reveal);
  B.box(-5.24,5.051,-.089,.087,.578,.644,aluminium);
  B.tube([-5.143,-.154,.692],[4.737,-.154,.692],.066,ash);
  B.tube([4.737,-.154,.692],[4.912,-.154,.563],.069,ash);
  B.tube([4.912,-.154,.563],[4.912,-.154,.005],.069,ash);
  for(const x of [-1.1,.978])for(const h of [1.59,5.44]){
    B.box(x-.591,x+.592,-.145,.126,h,h+.092,ash);
    B.plane(x-.587,x+.587,-.146,h-.039,h,shadow);
    B.plane(x-.044,x+.044,-.113,h-.417,h-.251,iron);
  }
  for(const x of [1.134,4.011]){
    for(const y of [-.579,.579])B.turn(x+y,-.853,[[-.025,.139],[.084,.163,ash],[.445,.061,white]],7,ash);
    B.box(x-.624,x+.624,-.931,-.726,.266,.53,[.949,.844,.319,1]);
    B.plane(x-.5,x+.5,-.935,.284,.495,white);
    B.plane(x-.329,x+.376,-.938,.323,.458,[.161,.159,.341,1]);
  }
  for(const [x,y] of [[-4.891,-.993],[-2.977,-.848],[-1.34,-.774],[6.857,-.452]]){
    B.box(x-.172,x+.172,y-.172,y+.172,-.065,.025,iron);
    B.turn(x,y,[[.013,.124],[.276,.087,orange],[.341,.072,white],[.436,.06,orange],[.501,.045,white],
      [.663,.02,orange]],8,orange);
  }
}

function forkLight(U){
  const F=U.at(17.95,41.996);
  F.turn(0,0,[[-.3,.178],[.125,.178,iron],[.127,.101,iron],[4.937,.075,iron],
    [5.019,.151,iron],[5.151,.22,aluminium],[5.421,.274,bright],[5.429,.436,iron],
    [5.535,.21,iron],[5.554,.048,iron]],10,iron);
  F.box(-.081,.084,-.158,-.077,1.235,1.564,steel);
  F.plane(-.075,.078,-.161,1.274,1.354,white);
}

function portalNotice(U){
  const F=U.at(11.373,42.811,0,half);
  F.box(-.2,.2,-.162,.171,-.067,.123,reveal);
  F.box(-.036,.036,-.036,.036,.12,1.943,white);
  F.box(-.204,.204,-.078,.028,.872,1.878,cream);
  F.plane(-.156,.155,-.081,1.717,1.792,red);
  for(let i=0;i<7;i++)F.plane(-.132,.13,-.082,1.086+i*.08,1.103+i*.08,iron);
}

// The return box stands to the right of the white cabinet. Rows and
// product colours are approximate. Keep the geometry light at road scale.
function drinks(U){
  const F=U.at(15.585,52.894);
  F.box(-.563,.563,-.331,.336,-.052,.095,iron);
  F.box(-.597,.596,-.37,.374,.095,1.861,white);
  F.box(-.523,.396,-.397,-.369,.773,1.751,bright);
  const shades=[jade,red,[.178,.375,.782,1],paintEdge,aluminium,[.484,.271,.144,1]];
  for(let j=0;j<3;j++){
    const z=.817+j*.301;
    F.box(-.517,.396,-.439,-.395,z-.025,z+.016,aluminium);
    for(let k=0;k<10;k++){
      const x=-.473+.091*k;
      F.tube([x,-.409,z+.018],[x,-.409,z+.208-.024*(k%3)],.029,shades[(j*3+k*7)%6],white,5);
      F.plane(x-.022,x+.022,-.442,z-.018,z+.002,iron);
    }
  }
  F.box(.441,.57,-.425,-.369,.918,1.293,steel);
  F.box(-.492,.168,-.409,-.367,.264,.48,iron);
  F.plane(-.464,.134,-.413,.311,.459,shadow);
  F.box(.699,1.189,-.293,.316,-.03,.912,aluminium);
  F.box(.678,1.209,-.318,.332,.884,1.126,[.901,.435,.117,1]);
  for(const x of [.818,1.063])F.tube([x,-.317,1.01],[x,-.328,1.01],.08,cream,shadow,9);
}

export function passagePiece(m,f,g0){
  const frame=objectFrame(m,g0,origin,yaw);
  if(f.westPiece==="passage"){
    const U=objectFrame(m,0,origin,yaw);
    northFace(frame);
    piloti(frame,f.westRecess);
    floor(U);
    rail(U);
    return false;
  }
  if(f.westPiece==="westSlot"||f.westPiece==="westDrum"||f.westPiece==="westRim")return westEightPiece(frame,f);
  if(f.westPiece==="verge")verge(frame);
  if(f.westPiece==="hydrant")stairWall(frame);
  if(f.westPiece==="forkLight")forkLight(frame);
  if(f.westPiece==="gymDrinks")drinks(frame);
  if(f.westPiece==="portalNotice")portalNotice(frame);
  return true;
}

// The centre handrails turn back on themselves at every landing.
// Keep the gap between successive pairs, including on the walk mesh.
// IMG_1382 69.900, 81.700, 88.333, 142.000.
export function longStairRail(m,sl){
  const f=sl.f,p=sl.xy,z=f.fixedHeights;
  for(let i=1;i<p.length;i++){
    if(f.flat[i-1])continue;
    const [x,y]=p[i-1],[u,v]=p[i],d=Math.hypot(u-x,v-y);
    const F=objectFrame(m,0,[x,y],Math.atan2(v-y,u-x));
    const start=.15,end=d-.15,mid=.5*d;
    const h=s=>z[i-1]+(z[i]-z[i-1])*s/d+.929;
    for(const j of [-1,1]){
      const t=j*(.5-f.rails[0])*f.width;
      F.tube([start+.144,t,h(start)],[end-.144,t,h(end)],.032,steel,null,9);
      for(const s of [start+.223,mid,end-.223]){
        const y=h(s);
        F.tube([s,t,y-1.065],[s,t,y+.013],.048,steel,aluminium);
        F.tube([s,t,y-.877],[s,t,y-.846],.065,iron,steel);
      }
    }
    const r=(.5-f.rails[0])*f.width;
    for(const [s,sign] of [[start,-1],[end,1]]){
      const t=s-sign*r,H=h(s),pt=a=>[t+sign*r*Math.sin(a),r*Math.cos(a),H];
      for(let k=0;k<8;k++){
        const wrap=k===3||k===4;
        F.tube(pt(k*Math.PI/8),pt((k+1)*Math.PI/8),wrap?.038:.032,wrap?iron:steel,null,8);
      }
      F.tube([t,-r,H],[t,r,H],.018,steel);
    }
  }
}

export function eightStoneJoint(m,a,b,c,d,z){
  const at=(a,b,t)=>[[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],z+.003];
  const width=Math.hypot(d[0]-a[0],d[1]-a[1]),n=Math.max(1,Math.round(width/1.03));
  for(let j=1;j<n;j++){
    const l=(j-.006)/n,r=(j+.006)/n;
    m.quad([at(a,d,l),at(a,d,r),at(b,c,r),at(b,c,l)],[0,0,1],reveal);
  }
}
