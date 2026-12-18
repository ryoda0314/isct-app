import { objectFrame } from "./campus3dJoinery.js";
import { BIRCH, MELAMINE, OPAL, PAINT, PLANK, RISER, STEEL, paint } from "./campus3dTsubameFinish.js";
import { LOW } from "./campus3dTsubameDeck.js";
import { airUnit, pierFinish } from "./campus3dTsubameHall.js";
import { lobbyModel } from "./campus3dTsubameLobby.js";
import { patioChair, patioTable } from "./campus3dTsubamePatio.js";
import { displayModel } from "./campus3dTsubameAirlock.js";

const black=paint(0x282623,STEEL),rubber=paint(0x201f1e);
const shell=paint(0xc9ab83,BIRCH), back=paint(0xd4b98e,BIRCH);
const maple=paint(0xe0c39c,BIRCH), plinth=paint(0xb69b7e,PLANK);
const rail=paint(0xe9e6e1,PAINT), edge=paint(0xd9d2c7,PAINT);
const top=paint(0xf4f2e9,MELAMINE), leg=paint(0xd2bc98,PAINT);
const half=Math.PI/2;

function diningTable(F,w,d,h,sill) {
  const {box,tube,face}=F;
  const a=w/2,b=d/2;
  const round=.021;
  // Return on all four corners, including visible gaps between adjoining tops.
  const rim=[];
  for(let i=0;i<4;i++){
    const x=(i===0 || i===3?1:-1)*(a-round),y=(i<2?1:-1)*(b-round);
    for(let j=0;j<=2;j++){
      const t=half*(i+j/2);
      rim.push([x+round*Math.cos(t),y+round*Math.sin(t)]);
    }
  }
  let prev=rim.at(-1);
  for(const point of rim){
    const dx=point[0]-prev[0],dy=point[1]-prev[1],l=Math.hypot(dx,dy);
    face([...prev,h-.03],[...point,h-.03],[...point,h],[...prev,h],[dy/l,-dx/l,0],edge);
    prev=point;
  }
  for(let j=1;j<rim.length-1;j++) {
    for(const p of [rim[0],rim[j],rim[j+1]])F.m.vert(...F.pt([...p,h]),F.up,top);
    for(const p of [rim[0],rim[j+1],rim[j]])F.m.vert(...F.pt([...p,h-.03]),F.down,edge);
  }
  if(sill) {
    for(let i=0;i<=Math.round(w/1.38);i++) {
      const x=.054-a+i*(w-.108)/Math.round(w/1.38);
      box(x-.023,x+.023,-b+.024,b-.024,0,h-.03,maple);
    }
    return;
  }
  for(const k of [-1,1]) {
    const x=(a-.047)*k;
    box(x-.014,x+.014,-b+.039,b-.039,h-.068,h-.03,edge);
    for(const j of [-1,1]) {
      const y=(b-.048)*j;
      tube([x,y,.009],[x,y,h-.028],.024,leg,null,7);
      tube([x,y,0],[x,y,.012],.021,rubber,null,6);
    }
  }
}

function plyChair({tube,face},h,pale) {
  const z=pale?.441:.432;
  const seat=pale?maple:shell, frame=pale?plinth:black;
  // A laminated shell with a visible rolled lip. The corners turn
  // forward and lift away from the pan (1078 165.07, 168.63).
  const strip=(u)=>{
    const x=.219*u,k=u*u,y=-.222+.052*k;
    return [[x,y+.033,h-.169+.018*k],[x,y,h+.011*k-.019*k**7]];
  };
  const inset=a=>[a[0],a[1]+.012,a[2]];
  let [a,b]=strip(-1);
  face(a,b,inset(b),inset(a),[-1,0,0],seat);
  for(let i=1;i<=8;i++){
    const u=i/4-1,v=u-.125;
    const [c,d]=strip(u);
    const n=[.469*v,-1,-.196],scale=Math.hypot(...n);
    face(a,c,d,b,n.map(k=>k/scale),pale?maple:back);
    face(b,d,inset(d),inset(b),[0,0,1],maple);
    face(inset(b),inset(d),inset(c),inset(a),n.map(k=>-k/scale),seat);
    a=c;b=d;
  }
  face(a,b,inset(b),inset(a),[1,0,0],seat);
  // The rear edge of the seat is tucked behind the black uprights.
  const edge=u=>[.211*u,z+.017*u*u];
  const section=(p,v)=>[p[0],v,p[1]-(v>0?.003:0)];
  const lower=p=>[p[0],p[1],p[2]-.017];
  let p=edge(-1);
  for(let j=1;j<=4;j++){
    const q=edge(j*.5-1),a=section(p,-.173),b=section(q,-.173);
    const c=section(q,.202),d=section(p,.202),nx=(2.5-j)*.079;
    face(a,b,c,d,[nx,0,.994],seat);
    face(lower(d),lower(c),lower(b),lower(a),[-nx,0,-.994],plinth);
    face(lower(a),lower(b),b,a,[0,-1,0],plinth);
    face(c,d,lower(d),lower(c),[0,1,0],maple);
    if(j===1)face(a,d,lower(d),lower(a),[-1,0,0],plinth);
    if(j===4)face(b,c,lower(c),lower(b),[1,0,0],plinth);
    p=q;
  }
  for(const k of [-1,1]) {
    const x=.195*k,f=.213*k;
    tube([f,-.216,0],[x,-.171,z+.006],.009,frame,null,5);
    tube([f,.207,0],[x,.163,z+.006],.009,frame,null,5);
    tube([x,-.171,z-.008],[k*.177,-.197,h-.026],.011,frame,frame,5);
    tube([x,-.172,z-.022],[x,.165,z-.022],.01,frame,null,5);
  }
}

function stairTrim({box},w,d) {
  const a=w/2,t=-d/2;
  // Each nose has a steel edge, a recessed grip and a pale inset riser.
  box(-a,a,t-.007,t+.032,.002,.008,paint(0x575553,STEEL));
  box(-a,a,t-.007,t+.001,-.146,.002,paint(0xe9e5de,RISER));
  box(-a,a,t-.008,t+.004,-.004,.006,paint(0x292828));
  box(-a,a,t+.002,t+.026,.008,.01,paint(0x353333));
  for(const x of [-a,a])box(x-.001,x+.001,t-.006,t+.297,-.146,.003,paint(0xe4e0d8,RISER));
}

function pedestal({turn},h) {
  turn(0,0,[[.002,.177],[.011,.177,black],[.025,.153,black],
    [.026,.038,black],[.049,.032,black],[h-.059,.032,black],
    [h-.035,.088,black],[h-.025,.091,black],[h-.025,.287,plinth],
    [h-.004,.287,maple],[h,.282,maple]],24,paint(0xe7cda7,BIRCH));
}

function belt({turn,box},w,h,end) {
  const steel=paint(0xb5b1ad,STEEL),cap=paint(0xdedddc,STEEL),a=w/2;
  // Brushed saucer, stem, retracting spool, two steel rings and webbing.
  for(const x of end?[-a,a]:[-a]) {
    turn(x,0,[[.002,.166,black],[.012,.166,steel],[.029,.121,steel],
      [.033,.039,cap],[.052,.029,cap],[.712,.026,steel],[.718,.034,cap],
      [.824,.034,steel],[.826,.03,black],[h-.009,.03,steel],[h,.024,cap]],16,cap);
  }
  box(-a+.028,a-.028,-.004,.004,.734,.791,paint(0x42569e));
  box(a-.054,a-.032,-.011,.011,.729,.801,black);
}

function banquette({box},w,h) {
  const a=w/2;
  box(-a,a,-.192,.132,0,.069,plinth);
  box(-a+.001,a-.001,-.19,.181,.069,h-.047,maple);
  box(-a+.001,a-.001,-.206,.206,h-.047,h,maple);
}

function screen({box},w,h,open) {
  const a=w/2,b=open?1.067:h;
  box(-a,a,-.038,.041,0,b,paint(0xdcc09c,BIRCH));
  const n=Math.round(w/.89);
  for(let j=0;j<n;j++) {
    const l=-a+j*w/n;
    box(l+.001,l+w/n-.001,-.048,-.038,.43,b,paint(j%2?0xe2c5a0:0xe4c8a7,BIRCH));
  }
  if(!open)return;
  for(let i=0;i<=3;i++){
    const x=-a+.08+(w-.16)*i/3;
    box(x-.049,x+.049,-.043,.048,b,h-.063,plinth);
  }
  box(-a,a,-.119,.155,h-.069,h,maple);
}

function rampRail({tube,box},d) {
  const y=d/2;
  const height=p=>(p+y)/d*-LOW;
  const at=(p,z)=>[0,p,height(p)+z];
  for(const h of [.048,.312,.605,.889])tube(at(-y,h),at(y,h),h===.889?.019:.012,rail,rail,7);
  for(let i=0;i<=5;i++){
    const t=-y+i*d/5;
    tube([0,t,.009],at(t,.889),.016,rail,rail,7);
    box(-.036,.036,t-.046,t+.046,0,.023,edge);
  }
  for(let i=0;i<2;i++)tube(at(-y,.025+i*.035),at(y,.025+i*.035),.026,edge,null,6);
}

function dolly({box,tube,face},n,pale) {
  const rim=paint(0x55483c), dark=paint(0x7a533b,BIRCH);
  box(-.493,.493,-.39,.39,.059,.081,rim);
  box(-.49,.49,-.388,.388,.081,.1,maple);
  box(-.325,.327,-.195,.195,.113,.302,plinth);
  for(const k of [-1,1]) {
    const y=k*.235;
    const outline=[[-.333,.523],[-.307,.544],[-.124,.303],[.129,.544],[.314,.544],[.338,.519]];
    for(let i=1;i<outline.length;i++){
      const [a,h]=outline[i-1],[b,g]=outline[i];
      face([a,y,.098],[b,y,.098],[b,y,g],[a,y,h],[0,k,0],maple);
      face([a,y-.013,h],[b,y-.013,g],[b,y+.013,g],[a,y+.013,h],[0,0,1],rim);
    }
    for(const j of [-1,1]){
      const v=j*.319;
      tube([.428*k,v,.034],[.469*k,v,.034],.034,rubber,rubber,6);
      box(.45*k-.023,.45*k+.023,v-.024,v+.024,.039,.058,black);
    }
  }
  // A chair rests on both flanks of the V. The following shell nests
  // into it, with the feet hung clear of the wheels.
  for(let i=0;i<n;i++){
    const wood=pale?maple:dark, metal=pale?plinth:black;
    const H=.52+.063*i;
    const point=(x,y,z)=>[.077-.76*x+.65*z,y,H+.65*x+.76*z];
    const board=(a,b,c,d)=>face(point(a,-.207,b),point(c,-.207,d),
      point(c,.207,d),point(a,.207,b),[.65,0,.76],wood);
    board(-.022,.246,-.068,.389);
    board(-.16,0,.199,0);
    for(const k of [-1,1]){
      const y=k*.194;
      tube(point(-.03,y,.355),point(-.03,y,-.21),.011,metal,metal,6);
      tube(point(-.197,y,-.346),point(-.13,y,0),.009,metal,null,5);
      tube(point(.188,y,.008),point(.242,y,-.413),.009,metal,null,5);
      tube(point(-.124,y,0),point(.196,y,0),.01,metal,null,5);
    }
  }
}

export function diningFitting(m,it,r,z0,z1) {
  const h=z1-z0;
  if(it.dining==="round"){
    pedestal(objectFrame(m,z0,[(r[0][0]+r[8][0])/2,(r[0][1]+r[8][1])/2]),h);
    return true;
  }
  if(r.length!==4 || it.dining==="opal")return false;
  const [a,b,c]=r, dx=b[0]-a[0],dy=b[1]-a[1];
  const w=Math.hypot(dx,dy),d=Math.hypot(c[0]-b[0],c[1]-b[1]);
  const F=objectFrame(m,z0,[(a[0]+c[0])/2,(a[1]+c[1])/2],Math.atan2(dy,dx));
  switch(it.dining) {
    case "modelCase":displayModel(F);break;
    case "beacon":{
      if(it.kind==="grey"){
        F.box(-w/2,w/2,-d/2,d/2,0,h,paint(0x9b9890,STEEL));
        for(const r of [-1,1])F.tube([0,r*(d/2-.002),.047],[0,r*(d/2+.002),.047],.004,leg,black,6);
      }else if(it.kind==="glow"){
        F.box(-.054,.054,-.054,.054,.0,h,paint(0xf2f0e6,OPAL));
      }else F.box(-w/2,w/2,-d/2,d/2,0,h,paint(0xaaa8a4,STEEL));
      break;
    }
    case "patioChair":patioChair(F,h);break;
    case "patioTable":patioTable(F,w,d,h);break;
    case "long": case "square": case "sill":
      diningTable(F,w,d,h,it.dining==="sill");break;
    case "nosing":stairTrim(F,w,d);break;
    case "ply": case "sillChair":plyChair(F,h,it.dining==="sillChair");break;
    case "banquette":banquette(F,w,h);break;
    case "belt":belt(F,w,h,it.end);break;
    case "back":screen(F,w,h,it.open);break;
    case "rampRail":rampRail(F,d);break;
    case "dolly":dolly(F,it.count,it.pale);break;
    case "pier": case "post":pierFinish(F,it,w,d,h);break;
    case "cassette":airUnit(F);break;
    default:return lobbyModel(F,it.dining,w,d,h);
  }
  return true;
}
