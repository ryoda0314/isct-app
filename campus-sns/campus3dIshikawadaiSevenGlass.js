// The north frontage and two glazed returns are a single schedule for
// drawing and walking. The two central leaves only exist in Doors.
import { approach } from "./campus3dEntrance.js";
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { sevenFloor as z, sevenGlass, sevenFront as y, sevenRear as westRear, eastRear, eastReturn } from "./campus3dIshikawadaiSevenPlan.js";
import { SEVEN_CLEAR, SEVEN_FLOOR, SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";

const head=2.574,cap=4.267;
const clear=[.45,.522,.493,SEVEN_CLEAR];

function etching(mesh,F,S,api){
  // The small concentric lines are strokes of enamel on the outside
  // of the first pane, centred to the west of the sliding door.
  const {label}=approach(mesh,F,S,api);
  const ink=[.933,.93,.89,.5];
  const c=4.895,t=y+.041,h=1.836;
  const line=(x0,z0,x1,z1,w=.014)=>F.brace(c-x0,h+z0,c-x1,h+z1,t,w,.003,ink);
  const arc=(x,z,r,a,b,N=9,w=.013)=>{
    const p=q=>[x+r*Math.cos(q),z+r*Math.sin(q)];
    for(let k=0;k<N;k++)line(...p(a+(b-a)*k/N),...p(a+(b-a)*(k+1)/N),w);
  };
  const p=Math.PI;
  for(let j=0;j<3;j++){
    const r=.071+.02*j;
    for(const b of [.112,.334]){
      const x=.144;
      arc(x,b,r,p*.5,p*1.5,9);
      for(const sign of [-1,1])line(x,b+sign*r,.305,b+sign*r);
      arc(.477,b,r,-.5*p,.5*p);
    }
    const x=.376+j*.02;
    line(x,.102,x,.446);
    arc(.484,.109,.108-j*.02,p,1.5*p,6);
    line(.484,.001+.02*j,.607,.001+.02*j);
    arc(.777,.335,r,-.49*p,p,12);
    arc(.777,.111,r,.51*p,-p,12);
    line(.97+j*.022,.014,.97+j*.022,.444,.019);
    arc(1.261,.303,.129-.033*j,0,2*p,16,.018);
  }
  arc(1.58,.229,.221,0,2*p,28,.016);
  for(const h of [.12,.228,.337])line(1.389,.226,1.775,h,.014);
  line(1.621,.03,1.575,.213);
  line(1.474,.403,1.556,.241);
  label(3.973,y+.051,1.727,"EARTH-LIFE SCIENCE INSTITUTE",.066,ink,{gap:.009,kx:.955,stroke:.106});
}

function entry(mesh,F,S,api,side){
  const {door:x,half}=sevenGlass[side],{at,pt,face,band,n}=F;
  const satin=S.color(0xcac7b9,.5),edge=S.color(0xebe8dc,.5),seal=S.color(0x58574f,.5);
  const {line,box}=approach(mesh,F,S,api);
  const q=x+(side==="east"?1.821:1.306);
  box(q-.129,q+.129,y+.121,y+.416,z,1.047,satin);
  if(side==="east")box(57.16,58.12,12.107,12.631,z,.434,S.color(0x787268,.5));
  if(!mesh)return;
  const a=x-half,b=x+half,l=x-2*half,r=x+2*half;
  band(l,r,head,head+.17,y-.174,y+.088,satin);
  face(l+.021,r-.021,head+.056,head+.165,y+.091,satin,edge);
  band(x-.162,x+.162,head-.021,head+.049,y+.051,y+.181,seal);
  face(x-.116,x+.116,head-.017,head+.031,y+.183,satin);
  for(const u of [l+.029,a,b,r-.029]){
    band(u-.031,u+.031,z,head,y-.067,y+.027,satin);
    face(u-.016,u-.011,z,head,y+.029,edge);
  }
  for(const [u,v] of [[l,a],[b,r]]){
    band(u,v,z,z+.089,y-.067,y+.028,satin);
    band(u,v,head-.029,head+.013,y-.074,y+.021,seal);
  }
  band(l,r,z-.019,z+.011,y-.138,y+.165,satin);
  for(const r of [-.091,-.058,.048,.079])band(a,b,z+.008,z+.014,y+r,y+r+.014,seal,false);
  api.addDoor({a:at(a+.017,y+.063),b:at(b-.017,y+.063),z0:pt(0,0,z+.007)[1],
    z1:pt(0,0,head)[1],kind:"bi",off:0,n:n.slice(0,2),motif:"i7Entry"});
  // Narrow reader and notices on the stationary panel, not the door.
  band(q-.127,q+.127,.494,1.132,y+.117,y+.42,S.color(0x848279,.5));
  face(q-.104,q+.104,.649,1.066,y+.422,S.color(0x989488,.5));
  band(q-.078,q+.074,1.102,1.173,y+.267,y+.433,seal);
  face(q-.056,q-.025,1.143,1.157,y+.438,[.658,.851,.501,.5]);
  for(const [u,h] of [[b+.226,1.051],[b+.286,1.453]]){
    face(u-.139,u+.139,h,h+.357,y+.037,edge);
    for(let i=0;i<6;i++)
      face(u-.121,u+.109-(i%2)*.083,h+.168+i*.029,h+.176+i*.029,y+.041,i===5?S.bronze:seal);
  }
  // Small dark ribbed mat visible just inside each clear opening.
  band(a-.091,b+.09,z,z+.014,11.46,12.603,S.color(0x373834,.5));
  for(let j=0;j<13;j++)
    band(a-.08,b+.08,z+.014,z+.017,11.53+j*.081,11.541+j*.081,S.dark,false);
  if(side==="west")etching(mesh,F,S,api);
  else for(let i=0;i<7;i++){
    const v=57.227+i*.126,t=12.222+(i%2)*.15,top=.813+(i%3)*.065;
    const cloth=S.color([0xdfbb44,0x4e4843,0xacafa8,0x222829][i%4],.5);
    line([v,t,.41],[v+.046,t,top-.054],.051,cloth,7);
    line([v+.046,t,top-.054],[v+.051,t,top+.13],.014,seal);
    line([v+.051,t,top+.13],[v+.096,t,top+.153],.014,seal);
  }
}

function screen(mesh,F,S,api,breaks,d,door,gap,french=[]){
  const {pt,face,band,n}=F;
  const satin=S.color(0xc9c7bf,.5),bright=S.color(0xe2e2d9,.5),edge=S.color(0x74736b,.5);
  const {block,line}=approach(mesh,F,S,api);
  const a=breaks[0],b=breaks.at(-1);
  const [l,r]=door?[door.door-door.half,door.door+door.half]:gap||[a,a];
  block(a,b,d-.059,d+.043,head,4.85);
  if(r>a){
    block(a,l+.031,d-.057,d+.043,-.26,head);
    block(r-.031,b,d-.057,d+.043,-.26,head);
  }else block(a,b,d-.057,d+.043,-.26,head);
  if(!mesh)return;
  // The clear layer is one sheet per continuous stretch. The opaque
  // jambs, tracks and header occlude it, including from inside.
  const pane=(x,u,h,w)=>{
    if(u-x<.02)return;
    api.glass.quad([pt(x,d,z+h),pt(u,d,z+h),pt(u,d,w),pt(x,d,w)],n,clear);
  };
  pane(a,b,head-z,cap);
  for(const [x,u] of [[a,l],[r,b]]){
    if(u-x<.02)continue;
    pane(x,u,.031,head);
    band(x,u,z-.015,z+.049,d-.079,d+.059,satin);
    face(x,u,z+.049,z+.056,d+.043,edge);
  }
  band(a,b,head,head+.058,d-.085,d+.058,satin);
  band(a-.035,b+.035,cap-.006,cap+.089,d-.188,d+.117,satin);
  band(a,b,cap+.089,4.835,d-.148,d-.055,tintBy(edge,.48));
  face(a,b,cap-.041,cap,d+.04,edge);
  for(const x of breaks){
    const full=x<l-.1||x>r+.1;
    const w=x===a||x===b?.038:.018;
    const v=full?z:head;
    band(x-w,x+w,v,cap,d-.049,d+.041,satin);
    face(x-w,x-.58*w,v,cap,d+.043,bright);
    face(x+.58*w,x+w,v,cap,d+.043,edge);
    face(x-w,x+w,v,cap,d-.051,edge);
  }
  if(gap)for(const x of gap)band(x-.036,x+.036,z,head,d-.094,d+.051,satin);
  for(const i of french){
    const [x,u]=[breaks[i],breaks[i+4]];
    band(x,u,z,z+.138,d-.119,d+.073,satin);
    band(x,u,head-.113,head,d-.152,d+.089,satin);
    for(const side of [-1,1]){
      const v=breaks[i+2]+side*.116;
      line([v,d+.105,.888],[v,d+.105,1.434],.018,edge);
      for(const h of [.94,1.39])line([v,d+.105,h],[v,d,h],.013,satin);
    }
  }
}

function southReturn(mesh,F,S,g,api){
  // IMG_0729 125.96, 127.81 and 128.95. A single-leaf glazed
  // door faces the machine across a short recess behind the pier.
  const {box}=approach(mesh,F,S,api);
  const concrete=S.color(0xc8c3b6,SEVEN_CAST);
  box(50.644,52.993,1.567,1.994,-.43,4.812,concrete);
  box(52.712,52.993,.369,1.63,-.43,4.812,concrete);
  box(52.712,52.993,-.768,.369,-.43,3.084,S.color(0x434541,.5));
  if(!mesh)return;
  const W=wallFrame(mesh,F.at(0,0),F.at(0,1),-1,g);
  const d=-52.71,{line}=approach(mesh,W,S,api);
  const paint=S.color(0xb8b5ac,.5),dark=S.color(0x424646,.5);
  const glass=S.color(0x435355,.5);
  for(const [lo,hi] of [[.003,2.077],[2.117,3.013]]){
    W.face(-.751,.363,lo,hi,d+.018,dark,glass);
    W.band(-.754,.366,lo-.048,lo+.014,d-.032,d+.056,paint);
  }
  for(const u of [-.744,.293])W.band(u,u+.071,.005,3.083,d-.032,d+.063,paint);
  W.band(-.755,.365,3.013,3.084,d-.033,d+.059,paint);
  line([.253,d+.042,.967],[.253,d+.156,.967],.038,paint,8);
  line([.073,d+.167,.967],[.26,d+.155,.967],.019,paint);
  W.face(.518,.609,1.106,1.287,d+.017,S.dark);
  for(const h of [.134,2.6])F.band(49.991,50.711,h,h+.062,1.601,1.735,paint);
}

export function sevenLobby(mesh,F,S,g,side,api){
  const {door,l,r,breaks}=sevenGlass[side],w=side==="west";
  const {band,at}=F;
  const {box,block}=approach(mesh,F,S,api);
  const b=w?r:l;
  const sevenRear=w?westRear:eastRear;
  const end=wallFrame(mesh,at(b,0),at(b,1),w?1:-1,g);
  const rear=wallFrame(mesh,at(0,0),at(1,0),1,g);
  const floor=S.color(0x41413d,.5);
  // Raised subfloor bridges the DEM dip on the western half. The
  // upper surface must be continuous right up to both side jambs.
  block(l,r,sevenRear,y,-.631,z);
  if(mesh){
    band(l,r,-.631,z-.006,sevenRear,y,floor);
    const p=(x,t)=>F.pt(x,t,z);
    mesh.quad([p(l,sevenRear),p(r,sevenRear),p(r,y),p(l,y)],[0,0,1],[.178,.175,.17,SEVEN_FLOOR]);
  }
  block(l,r,sevenRear,y,4.81,4.85);
  screen(mesh,F,S,api,breaks,y,sevenGlass[side],null,w?[5,15]:[]);
  screen(mesh,end,S,api,w?[sevenRear,2.938,4.641,6.34,8.01,9.592,11.16,y]:eastReturn,0,null,w?[6.34,8.01]:null);
  if(w)screen(mesh,rear,S,api,breaks,-sevenRear,null);
  else {
    screen(mesh,rear,S,api,[l,50.644],-sevenRear,null);
    screen(mesh,rear,S,api,[52.993,...breaks.slice(2)],-sevenRear,null);
    southReturn(mesh,F,S,g,api);
  }
  if(!w){
    // The transverse wall of the lecture hall inclines towards the
    // glass box. Close the service strip beside it at the south end.
    box(r,67.844,sevenRear,2.64,-.41,4.81,S.color(0xb6b19f,.5));
    box(r-.036,r+.049,sevenRear,12.074,-.19,4.825,S.color(0xbeb7a9,.5));
  }
  entry(mesh,F,S,api,side);
  if(!mesh)return;
  for(const t of [sevenRear+.05,12.638]){
    band(l,r,z-.004,z+.009,t-.025,t+.025,S.trim);
    for(let x=l+.528;x<r-.24;x+=.807)band(x,x+.014,z+.009,z+.012,t-.033,t+.033,S.shadow,false);
  }
  // Soft edge shadows on the balsam-coloured floor and the rail slots.
  for(const u of [sevenRear+.065,12.495])
    band(l+.031,r-.064,z+.001,z+.003,u,u+.168,tintBy(floor,.771),false);
  band(door-.93,door+.93,-.029,z+.003,12.741,13.773,S.color(0x5e6268,.5));
  for(let j=0;j<23;j++)band(door-.895,door+.895,z+.002,z+.005,12.785+j*.042,12.792+j*.042,S.dark,false);
}
