// East tower, looking uphill from Main. Frame coordinates are in metres.
// IMG_1382.MOV 20.733 / 26.600 / 28.633 / 46.300 / 49.200 / 53.200.
// Positions of the bay dividers and edges follow the outer survey.
// Night occupancy and the depth of the fascia are visual estimates.
import { objectFrame } from "./campus3dJoinery.js";
import { textCells } from "./campus3dSignText.js";
import { toXY } from "./campusCoordinates.js";
import { eightFoot, eightFront } from "./campus3dWestCourts.js";
import { towerPane } from "./campus3dWestGlazing.js";

const angle=82.22*Math.PI/180;
const steel=[.823,.815,.819,220/255], shadow=[.139,.135,.137,1];
const dark=[.213,.241,.258,1], alloy=[.528,.537,.54,1];
const stone=[.795,.755,.71,1];
const downlight=[.998,.913,.731,225/255];

export function inscription(F,word,x,y,z,h,col=stone,width=Infinity){
  const cells=textCells(word,h);
  if(!cells||!cells.w)return;
  const s=Math.min(1,width/cells.w);
  for(const [u,v,w,t] of cells.rects){
    const left=x+(u-cells.w/2)*s;
    F.plane(left,left+w*s,y,z+v,z+v+t,col);
  }
}

export function eightGlass(m,sheet,g0){
  const F=objectFrame(m,g0,eightFoot,angle);
  const G=objectFrame(sheet||m,g0,eightFoot,angle);
  const left=-8.54,right=9.21,pitch=(right-left)/12,Y=eightFront;
  const strip=(x0,x1,h,t)=>F.box(x0,x1,Y-.044,Y+.029,h-.023,t+.023,dark);
  const pane=(x,y,x2,y2,b,t)=>{
    const a=towerPane(x),c=towerPane(x2),dx=x2-x,dy=y2-y,d=Math.hypot(dx,dy);
    G.m.quadColors([[G.xy(x,y),g0+b],[G.xy(x2,y2),g0+b],
      [G.xy(x2,y2),g0+t],[G.xy(x,y),g0+t]],G.world([dy/d,-dx/d,0]),[a,c,c,a]);
  };
  // A vertical grid on a plane, with a gap for the vestibule. Two
  // horizontal rows of opaque backpans span only the middle eight bays.
  for(const [a,b] of [[left,-2.38],[2.02,right]]){
    pane(a,Y,b,Y,9.58,12.56);
    for(const z of [9.81,10.77,11.76])strip(a,b,z,z);
  }
  pane(-2.38,Y,2.02,Y,12.54,12.56);
  pane(left,Y,right,Y,12.56,37.18);
  for(let k=0;k<=12;k++){
    const x=left+pitch*k,b=x>-2.38&&x<2.02?12.55:9.58;
    F.box(x-.029,x+.029,Y-.065,Y+.036,b,37.21,dark);
    F.plane(x-.014,x+.014,Y-.07,b,37.21,alloy);
  }
  for(const z of [12.72,13.76,14.8,15.82,16.87])strip(left,right,z,z);
  for(let row=0;row<5;row++){
    const h=17.18+row*4;
    for(let i=2;i<10;i++){
      const x=left+i*pitch;
      for(let j=0;j<2;j++){
        const z=h+.823*j;
        F.plane(x+.006,x+pitch-.006,Y-.026,z,z+.83,[.53,.515,.509,1]);
        F.plane(x+.049,x+pitch-.049,Y-.032,z+.041,z+.78,[.703,.692,.68,238/255]);
      }
    }
    for(const z of [h,h+.823,h+1.65,h+2.83])strip(left,right,z,z);
  }
  // Only the top projects. The roof curve and the black soffit meet
  // the tower ring at the same nine joints, without another glass wall.
  const profile=[[left,Y],[-4.43,Y],[-3.65,12.68],[-2.86,12.33],[-2.07,12.08],
    [-1.28,11.92],[.91,11.92],[1.7,12.08],[2.49,12.33],[3.28,12.69],[4.07,Y],[right,Y]];
  for(let i=1;i<profile.length;i++){
    const [x,y]=profile[i-1],[u,v]=profile[i];
    pane(x,y,u,v,37.18,45.48);
    const count=Math.max(1,Math.round((u-x)/pitch));
    for(let j=0;j<count;j++){
      const l=x+(u-x)*j/count,b=y+(v-y)*j/count;
      F.box(l-.023,l+.023,b-.047,b+.024,37.18,45.49,dark);
    }
    for(let k=0;k<=8;k++){
      const z=37.18+k*1.035;
      F.line(x,y-.023,u,v-.023,z-.017,z+.02,.046,dark);
    }
    if(y<Y||v<Y)F.face([x,Y,37.18],[u,Y,37.18],[u,v,37.18],[x,y,37.18],F.down,shadow);
  }
  F.box(right-.026,right+.026,Y-.046,Y+.022,37.18,45.48,dark);
  // Sliding lights themselves are emitted by the two automatic walls.
  // Fixed side panels retain the clear view through the moving doors.
  for(const x of [-2.38,-1.23,.87,2.02]){
    F.box(x-.039,x+.039,11.83,11.94,9.75,12.38,steel);
    if(x===-2.38||x===2.02)
      F.box(x-.024,x+.024,11.91,Y,12.134,12.37,alloy);
  }
  F.box(-2.44,2.08,11.823,11.962,12.142,12.37,steel);
  F.box(-.474,.114,11.767,11.832,12.202,12.286,shadow);
  F.box(-1.67,1.31,11.22,11.872,9.728,9.737,[.224,.23,.236,1]);
  inscription(F,"西８号館Ｅ棟",1.441,11.804,11.16,.089,[.987,.99,.98,.5],.83);
}

export function eightCanopy(m,g0){
  const F=objectFrame(m,g0,eightFoot,angle).at(-.184,13.16);
  const fascia=[.814,.75,.62,1], lining=[.555,.536,.495,.5];
  const pt=(r,q,h)=>[r*Math.sin(q),-r*Math.cos(q),h];
  const n=32;
  for(let j=0;j<n;j++){
    const a=(j/n-.5)*Math.PI,b=((j+1)/n-.5)*Math.PI;
    const norm=[Math.sin((a+b)*.5),-Math.cos((a+b)*.5),0];
    const rim=(r,h,z,c)=>F.face(pt(r,a,h),pt(r,b,h),pt(r,b,z),pt(r,a,z),norm,c);
    rim(4.31,12.68,13.18,fascia);
    rim(4.25,12.584,12.68,shadow);
    F.face(pt(4.258,a,12.587),pt(4.028,a,12.587),pt(4.028,b,12.587),pt(4.258,b,12.587),F.down,shadow);
    rim(4.034,12.466,12.604,alloy);
    F.face(pt(4.31,a,12.68),pt(4.04,a,12.68),pt(4.04,b,12.68),pt(4.31,b,12.68),F.down,dark);
    F.face(pt(4.042,b,12.468),pt(4.042,a,12.468),[0,-.015,12.468],[0,0,12.468],F.down,lining);
    if(j%4===0){
      F.line(...pt(4.322,a).slice(0,2),...pt(4.286,a).slice(0,2),12.676,13.182,.019,shadow);
    }
  }
  for(let i=-27;i<=27;i++){
    const x=i*.145,v=-Math.sqrt(4.033**2-x*x);
    F.box(x-.006,x+.006,v,-.014,12.457,12.473,[.264,.249,.229,.5]);
  }
  // Front row visible at 46.3, return at 28.633.
  for(const [x,y] of [[-2.49,-2.44],[-1.18,-3.17],[1.18,-3.17],[2.49,-2.44],[-3.15,-1.23],[3.15,-1.23]]){
    F.tube([x,y,12.477],[x,y,12.448],.153,steel,dark,12);
    F.tube([x,y,12.451],[x,y,12.441],.117,stone,downlight,12);
  }
  for(const x of [-1.55,1.55])F.turn(x,-1.61,[[12.25,.178],[12.421,.18,steel],[12.481,.26,steel]]);
}

export function eightPost(m,f,z0){
  const coords=f.coords.map(toXY);
  const center=coords.reduce(([a,b],[x,y])=>[a+x/coords.length,b+y/coords.length],[0,0]);
  const F=objectFrame(m,z0,center,angle);
  if(f.westSeat){
    F.box(-.219,.219,-.219,.219,-.035,.398,[.655,.636,.602,217/255]);
    F.box(-.228,.228,-.228,.228,.393,.405,shadow);
    F.box(-.239,.239,-.239,.239,.405,.444,[.839,.733,.641,217/255]);
  }else{
    F.turn(0,0,[[9.698,.204],[9.827,.204,dark],[9.846,.176,steel],[12.43,.176,steel]],24);
  }
}
