// Doors and bridge edges on the upper pedestrian level. Dimensions
// follow the raised floors in the building packages, not the lane DEM.
import { objectFrame } from "./campus3dJoinery.js";
import { axis, bridgeRails } from "./campus3dWestBridgePlan.js";
import { inscription } from "./campus3dWestEight.js";
import { WEST_GLASS } from "./campus3dWestGlazing.js";

const black=[.147,.147,.149,1], shadow=[.165,.148,.142,1];
const stainless=[.676,.671,.658,220/255], brass=[.588,.485,.374,220/255];
const pale=[.86,.836,.789,1], plaster=[.803,.784,.741,238/255];
const chalk=[.84,.836,.812,217/255], glass=[.142,.179,.219,WEST_GLASS];
const down=[1,.811,.594,225/255], idle=[.748,.773,.746,.5];

function guard(F,L,dz){
  const z=x=>x*dz/L;
  const beam=(lo,hi,b,width,col)=>{
    const r=width/2;
    const a=[0,b-r,lo],c=[L,b-r,lo+dz],d=[L,b-r,hi+dz],e=[0,b-r,hi];
    const rear=([x,,v])=>[x,b+r,v];
    F.face(a,c,d,e,[0,-1,0],col);
    F.face(rear(c),rear(a),rear(e),rear(d),[0,1,0],col);
    F.face(e,d,rear(d),rear(e),F.up,col);
    F.face(a,e,rear(e),rear(a),[-1,0,0],col);
    F.face(c,rear(c),rear(d),d,[1,0,0],col);
    F.face(a,rear(a),rear(c),c,F.down,col);
  };
  beam(-.028,.29,0,.158,plaster);
  beam(.282,.331,0,.169,chalk);
  beam(.325,.356,0,.049,black);
  beam(.814,.862,0,.056,black);
  beam(.854,1.037,0,.158,plaster);
  beam(1.032,1.083,0,.183,chalk);
  const count=Math.max(1,Math.round(L/2.133));
  for(let j=0;j<=count;j++){
    const x=j*L/count;
    F.box(x-.061,x+.061,-.071,.071,z(x)+.316,z(x)+.88,plaster);
    if(j===count)continue;
    const n=Math.ceil(L/count/.121);
    for(let k=1;k<n;k++){
      const u=x+k*L/count/n,h=z(u);
      // Two folded steel faces are enough for the narrow pickets.
      F.plane(u-.01,u+.01,-.011,h+.348,h+.828,black);
      F.face([u+.01,.011,h+.348],[u-.01,.011,h+.348],[u-.01,.011,h+.828],[u+.01,.011,h+.828],[0,1,0],black);
      F.face([u,-.011,h+.348],[u,.011,h+.348],[u,.011,h+.828],[u,-.011,h+.828],[1,0,0],black);
    }
  }
}

export function upperBridge(m,bridge,f){
  for(const {a,b,z0,z1} of bridgeRails(bridge,f)){
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    guard(objectFrame(m,z0,a,Math.atan2(dy,dx)),len,z1-z0);
  }
}

function plaque(F,x,y,z,text,length=1.26){
  F.box(x-length/2,x+length/2,y-.062,y,z,z+.213,[.732,.706,.639,1]);
  F.plane(x-length/2+.009,x+length/2-.009,y-.068,z+.008,z+.205,pale);
  inscription(F,text,x,y-.075,z+.036,.147,black,length-.035);
}
function lamp(F,x,y,h,r=.089){
  F.tube([x,y,h+.019],[x,y,h-.027],r,stainless,black,10);
  F.tube([x,y,h-.025],[x,y,h-.037],r*.72,black,down,10);
}
function framed(F,G,halfw,opening,h,y,metal,divs=1){
  const e=opening/2;
  for(const side of [-1,1]){
    const a=side<0?-halfw:e,b=side<0?-e:halfw;
    G.plane(a,b,y,.06,h-.06,glass);
    for(let j=0;j<=divs;j++){
      const x=a+(b-a)*j/divs;
      F.box(x-.028,x+.028,y-.049,y+.034,.018,h,metal);
    }
    F.box(a,b,y-.044,y+.047,0,.084,metal);
  }
  F.box(-halfw,halfw,y-.051,y+.03,h-.06,h,metal);
  if(h>2.24)G.plane(-e,e,y,2.216,h-.054,glass);
  F.box(-e-.046,e+.046,y-.093,y+.05,2.067,2.219,metal);
  F.box(-.129,.129,y-.122,y-.083,2.101,2.171,black);
  F.box(-e,e,y-.102,y+.038,.007,.021,stainless);
}
function notice(F,x,y,z,w,h,col,detail=false){
  F.box(x-w/2,x+w/2,y-.025,y,z,z+h,col);
  if(!detail)return;
  F.plane(x-.39*w,x+.39*w,y-.031,z+h*.73,z+h*.87,[.195,.291,.344,1]);
  for(let j=0;j<4;j++)F.plane(x-.37*w,x+(.36-.117*(j%2))*w,y-.033,z+h*(.16+.117*j),z+h*(.205+.117*j),[.37,.386,.373,1]);
}
// W3 two automatic doors behind a tiled reveal. Four pairs of
// downlights and the widths of the ceiling slats are estimates.
function three(F,G){
  F.box(-2.74,2.74,-.009,2.96,2.657,2.701,[.479,.434,.386,.5]);
  for(let k=-29;k<30;k++){
    const x=k*.092;
    F.box(x-.004,x+.004,0,2.961,2.652,2.659,shadow);
  }
  for(const x of [-1.67,1.67])for(let j=0;j<4;j++)lamp(F,x,.402+j*.709,2.643,.078);
  for(const a of [-2.745,2.745]){
    F.box(a-.012,a+.012,.004,2.962,0,2.656,plaster);
    F.box(a-.017,a+.017,0,2.958,.013,.092,shadow);
  }
  framed(F,G,2.73,2,2.636,2.881,brass,2);
  F.box(-2.746,2.746,.014,2.964,-.026,.018,[.512,.325,.243,1]);
  for(let j=0;j<20;j++)F.box(-2.74,2.74,.036+j*.15,.041+j*.15,.016,.023,shadow);
  for(let j=-18;j<=18;j++)F.box(j*.15-.003,j*.15+.003,.018,2.953,.016,.023,shadow);
  F.box(-.51,.51,2.024,2.31,.02,.03,[.697,.678,.578,1]);
  for(let i=0;i<12;i++)F.box(-.488+i*.086,-.465+i*.086,2.04,2.296,.031,.037,idle);
  plaque(F.at(2.727,.841,0,-Math.PI/2),0,0,1.582,"西２・３号館",1.036);
  const hatch=F.at(-2.719,1.492,0,Math.PI/2);
  hatch.box(-.64,.64,-.032,.005,.09,2.351,sheetGrey);
  hatch.plane(-.607,.607,-.042,.134,2.306,pale);
  hatch.box(.487,.511,-.104,-.051,1.02,1.09,stainless);
  for(let n=0;n<6;n++)hatch.plane(-.47,.47,-.047,.272+n*.05,.297+n*.05,shadow);
  notice(F,1.382,2.823,1.11,.474,.571,pale,true);
  notice(F,2.103,2.823,1.21,.32,.391,[.184,.48,.447,1]);
  notice(F,-2.37,2.823,1.48,.307,.383,pale,true);
}
const sheetGrey=[.477,.49,.485,1];

// W4 and W7 have different facing directions and different slab levels.
function four(F,G){
  for(const x of [-1.291,1.291]){
    F.box(x-.042,x+.042,.021,2.451,.003,.148,shadow);
    F.box(x-.024,x+.024,.016,2.46,.167,2.853,[.663,.632,.587,1]);
    F.box(x-.067,x+.067,-.043,.021,0,2.866,chalk);
  }
  F.box(-1.365,1.365,-.083,2.498,2.844,2.898,pale);
  // w4ent1-3 / w4ent1-5: flush stone approach, lit sconces
  // and a full-height automatic door at the back of the short return.
  for(const x of [-1.22,1.22]){
    F.box(x-.079,x+.079,.765,.942,2.184,2.495,black);
    F.tube([x,.846,2.202],[x,.846,2.462],.081,black,down,10);
    F.box(x-.092,x+.092,.777,.923,2.224,2.44,down);
  }
  framed(F,G,1.257,1.992,2.71,2.405,brass,1);
  lamp(F,0,1.987,2.832);
  F.box(-1.271,1.271,.033,2.535,.002,.018,[.532,.524,.514,1]);
  for(let j=0;j<=7;j++)F.box(-1.275,1.275,.18+.311*j,.187+.311*j,.016,.022,shadow);
  for(let j=-4;j<=4;j++)F.box(.3*j-.003,.3*j+.003,-.483,2.523,.018,.022,shadow);
  F.box(-1.296,1.296,-.493,.037,-.02,.017,[.602,.583,.561,1]);
  for(const u of [-.48,-.166])F.box(-1.293,1.293,u-.003,u+.003,.016,.022,shadow);
  // Keep these signs on the short left pier, off the glazing.
  plaque(F,-1.548,-.051,1.777,"大岡山西４号館",.456);
  notice(F,-1.551,-.069,1.424,.428,.288,[.684,.328,.393,1],true);
  F.tube([-1.887,-.136,-6.552],[-1.887,-.136,9.103],.093,chalk);
  const side=F.at(1.222,1.042,0,-Math.PI/2);
  notice(side,0,-.031,1.103,.88,.82,shadow);
  notice(side,-.182,-.064,1.24,.357,.526,pale,true);
  notice(side,.192,-.065,1.24,.32,.526,pale,true);
  // The marked pipe run on the white return.
  for(let i=0;i<3;i++){
    const x=3.36+i*.18;
    F.tube([x,-.113,-5.88],[x,-.113,9.17],.043,sheetGrey);
    for(let j=-2;j<6;j++)F.box(x-.062,x+.062,-.185,.004,j*1.6,j*1.6+.045,black);
  }
}
function labLink(F){
  // Paired room plans W2-401/402 meet W3 on the fourth floor.
  // Place labels over the actual leaf centres, not the floor centroid.
  const sign=F.at(0,12.588,12.23);
  for(const [x,n] of [[-8.202,"402"],[-6.054,"401"],[1.601,"401"]]){
    plaque(sign,x,0,2.202,"W2-"+n,.787);
    sign.box(x-.448,x+.448,-.061,-.011,2.112,2.167,[.37,.298,.216,1]);
  }
  for(const x of [-8.07,-3.62,.944])lamp(F,x,10.978,14.949,.092);
  const wall=F.at(-3.789,12.564,8.63);
  wall.box(-1.27,1.27,-.063,-.013,1.239,1.761,black);
  inscription(wall,"西２号館",-.499,-.071,1.466,.195,pale,1.15);
  inscription(wall,"W2-401   W2-402",.62,-.071,1.35,.11,pale,1.068);
  inscription(wall,"4F",.627,-.071,1.527,.153,[.914,.698,.267,1],.385);
}
function seven(F){
  for(const x of [-2.387,2.337]){
    F.box(x-.038,x+.038,-1.585,.014,.018,2.285,sheetGrey);
    F.box(x-.095,x+.095,-1.612,-1.558,.016,2.318,brushedGrey);
  }
  F.box(-2.5,2.49,-1.595,-.013,2.248,2.287,[.426,.421,.396,.5]);
  F.box(-2.489,2.442,-1.61,-1.558,2.28,2.381,brushedGrey);
  lamp(F,-1.03,-.783,2.239);
  lamp(F,1.03,-.783,2.239);
  // One warning strip, four plates abreast, and a ribbed line
  // along the level part of the W7 bridge. The end of the line
  // beyond the photograph is left undetermined.
  const gold=[.905,.667,.242,1],ridge=[.965,.793,.403,1];
  F.box(-.91,.91,-.906,-.04,.01,.024,[.451,.443,.396,1]);
  for(let i=0;i<4;i++){
    const x=-.6+i*.3;
    F.box(x+.003,x+.298,-1.193,-.898,.004,.017,gold);
    for(let j=0;j<5;j++)for(let k=0;k<5;k++){
      const s=x+.036+j*.057,t=-.932-k*.057;
      F.tube([s,t,.017],[s,t,.024],.014,gold,ridge,6);
    }
  }
  for(let i=0;i<24;i++){
    const y=-1.196-i*.3;
    F.box(-.149,.149,y-.297,y,.004,.015,gold);
    for(let j=-.093;j<.12;j+=.062)
      F.box(j-.012,j+.012,y-.284,y-.014,.014,.022,ridge);
  }
  F.box(-2.36,2.302,-.058,-.02,2.056,2.137,brushedGrey);
  for(const x of [-2.355,-.93,.917,2.285])
    F.box(x-.025,x+.025,-.088,.026,0,2.252,brushedGrey);
  notice(F,-1.302,-.094,1.163,.297,.428,chalk,true);
  notice(F,1.68,-.094,1.286,.3,.342,idle,true);
  plaque(F,3.59,-.062,1.584,"西７号館",.91);
  // Two tapered vertical grooves on either side of the board.
  for(const x of [2.875,4.432])F.box(x-.011,x+.011,-.044,-.012,.025,3.592,sheetGrey);
}
const brushedGrey=[.607,.625,.62,1];

function lecture(F,G,first){
  const w=first?3.494:1.656,h=first?3.17:2.548,metal=first?black:stainless;
  // W5ent1-1-1, w5ent1-6-1, w6ent1-3-1. The names in the older
  // access-map photographs predate the current lecture hall names.
  framed(F,G,w,1.8,h,.032,metal,first?2:1);
  F.box(-w,w,-.32,.116,-.002,.023,[.613,.29,.207,1]);
  F.box(-w,w,-.405,-.316,.003,.027,sheetGrey);
  F.box(-.889,.889,.133,.73,.022,.037,[.132,.219,.177,1]);
  const signX=first?4.289:-2.502;
  plaque(F,signX,-.036,2.143,"西講義棟 "+(first?"１":"２"),1.204);
  lamp(F,-1.129,-.592,3.213);
  lamp(F,1.129,-.592,3.213);
  if(first){
    notice(F,1.358,-.042,1.305,.24,.288,[.742,.133,.108,1]);
    inscription(F,"AED",1.358,-.078,1.39,.077,idle,.195);
    for(const x of [4.641,7.763]){
      F.box(x-.062,x+.062,-.163,-.021,2.101,2.222,black);
      F.tube([x,-.104,2.217],[x,-.234,2.311],.074,pale,down);
    }
  }else{
    notice(F,-1.293,-.037,1.274,.292,.406,pale,true);
    for(const x of [-3.469,-3.25,2.116]){
      F.tube([x,-.128,.029],[x,-.128,7.29],.052,sheetGrey);
      for(let j=0;j<5;j++)F.box(x-.077,x+.077,-.199,.021,.43+j*1.419,.464+j*1.419,black);
    }
    F.box(-4.169,-3.853,-.16,-.005,2.641,3.11,sheetGrey);
    F.tube([-3.842,-.137,2.973],[-3.41,-.48,3.098],.027,black);
    F.box(-3.467,-3.187,-.57,-.411,3.042,3.17,brushedGrey);
  }
}

export function crossingPiece(m,f,g,look){
  const F=objectFrame(m,g,axis.origin,axis.angle);
  const P=objectFrame(look.pane||m,g,axis.origin,axis.angle);
  const half=Math.PI/2;
  switch(f.westPiece){
    case "threeGate":three(F.at(-6.505,-7.574,8.634),P.at(-6.505,-7.574,8.634));break;
    case "labLink":labLink(F);break;
    case "fourGate":four(F.at(-27.094,-9.174,8.63,half),P.at(-27.094,-9.174,8.63,half));break;
    case "sevenGate":seven(F.at(-54.191,-9.358,9.03));break;
    case "lectureOne":lecture(F.at(-22.682,43.29,8.73,-half),P.at(-22.682,43.29,8.73,-half),true);break;
    case "lectureTwo":lecture(F.at(-27.848,40.55,8.73,half),P.at(-27.848,40.55,8.73,half),false);break;
    case "lectureRail":{
      const p=f.coords.map(axis.local);
      const a=Math.min(...p.map(q=>q[0])),b=Math.max(...p.map(q=>q[0]));
      const c=Math.min(...p.map(q=>q[1])),d=Math.max(...p.map(q=>q[1]));
      if(b-a>d-c)guard(F.at(a,-(c+d)/2,f.base),b-a,0);
      else guard(F.at((a+b)/2,-d,f.base,half),d-c,0);
      return true;
    }
  }
  return false;
}
