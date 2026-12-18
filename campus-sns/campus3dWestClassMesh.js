// West teaching walls, folded drapery and AV equipment. All dimensions
// here are local metres. Origins are the centres of the teaching walls,
// +x is the students' right and -y goes to the rear of the room.
import { objectFrame } from "./campus3dJoinery.js";
import { POLISHED_STEEL } from "./campus3dSunMaterials.js";
import { westDeskOrChair } from "./campus3dWestLectureSeats.js";

const steel=[.517,.52,.494,POLISHED_STEEL],edge=[.695,.706,.698,POLISHED_STEEL];
const white=[.888,.884,.839,.5],reveal=[.635,.624,.597,.5],light=[1,.983,.951,.5];
const neutral=[.763,.744,.692,1],rubber=[.143,.137,.134,1],black=[.063,.066,.07,1];
const dark=[.211,.22,.222,1],glass=[.1,.104,.125,1],cool=[.325,.341,.368,1];
const slate=[.119,.182,.169,.5],wiped=[.166,.242,.225,.5],chalk=[.778,.802,.774,1];
const stain=[.398,.287,.173,.5];
const gold=[.841,.668,.336,1],drape=[.421,.501,.639,.5],fold=[.284,.338,.461,.5];
const half=Math.PI*.5;

function chalkboard(F,x,w,lo,hi,bays,split){
  const l=x-w/2,u=x+w/2;
  F.box(l-.043,u+.043,-.033,.103,lo-.062,hi+.042,steel);
  const mid=(lo+hi)*.5;
  for(let i=0;i<bays;i++){
    const a=l+w*i/bays,b=l+w*(i+1)/bays;
    for(const [s,t] of split?[[lo,mid-.011],[mid+.011,hi]]:[[lo,hi]]){
      const pts=[[a,-.04,s],[b,-.04,s],[b,-.04,t],[a,-.04,t]].map(F.pt);
      // A slightly lighter chalk film along the trough and falloff
      // below the top extrusion. The boards have no baked lettering.
      F.m.quadColors(pts,F.world([0,-1,0]),[wiped,wiped,slate,slate]);
    }
    F.plane(a-.013,a+.013,-.046,lo-.012,hi+.006,edge);
    if(split)F.box(a+.025,b-.025,-.064,-.041,mid-.016,mid+.016,edge);
  }
  F.plane(u-.012,u+.017,-.049,lo-.012,hi+.006,edge);
  F.box(l-.047,u+.047,-.144,.012,lo-.049,lo,edge);
  F.plane(l,u,-.147,lo-.045,lo-.03,rubber);
  F.box(l+.19,l+.33,-.117,-.056,lo,lo+.038,stain);
  F.box(l+.19,l+.33,-.117,-.056,lo+.038,lo+.061,gold);
  F.box(u-.39,u-.309,-.114,-.092,lo,lo+.021,chalk);
}
function screenCase(F,x,w,z){
  F.box(x-w/2,x+w/2,-.279,-.081,z-.105,z,white);
  F.box(x-w/2+.047,x+w/2-.047,-.213,-.176,z-.132,z-.102,dark);
  for(const dir of [-1,1]){
    const a=x+dir*(w/2-.064);
    F.box(a-.04,a+.04,-.196,0,z-.047,z+.023,steel);
  }
}
function speaker(F,x,h,large){
  const G=F.at(x,-.19,h,Math.sign(x)*-.147),r=large?.176:.127;
  G.box(-r,r,-.107,.126,-r*1.22,r*1.22,black);
  G.plane(-r+.012,r-.012,-.11,-r*1.19,r*1.19,rubber);
  G.tube([0,-.109,-r*.32],[0,-.113,-r*.32],r*.69,black,black,10);
  G.tube([0,-.114,r*.68],[0,-.117,r*.68],r*.244,steel,dark);
  G.plane(-.023,.023,-.116,-r*1.16,-r*1.025,edge);
  G.box(-.045,.045,.124,.243,-.045,.084,steel);
}
function display(F){
  const G=F.at(-1.85,-.84,0,.066);
  for(const x of [-.49,.49]){
    G.box(x-.031,x+.031,-.261,.261,.054,.116,steel);
    G.box(x-.031,x+.031,.025,.087,.1,1.351,dark);
    for(const y of [-.21,.21])G.tube([x-.029,y,.046],[x+.029,y,.046],.046,rubber,black);
  }
  G.box(-.645,.645,-.13,.192,.608,.648,dark);
  G.box(-.928,.928,-.061,.034,1.008,2.09,black);
  G.plane(-.905,.905,-.063,1.037,2.065,glass);
  G.face([-.904,-.066,2.064],[.23,-.066,2.064],[-.368,-.066,1.038],[-.904,-.066,1.038],
    [0,-1,0],[.121,.126,.148,1]);
  G.plane(.83,.846,-.068,1.013,1.026,[.35,.813,.367,.5]);
}
function projector(F,x,d,h,fan=false){
  const G=F.at(x,-d,h),top=fan?.4:.205;
  G.box(-.1,.1,-.1,.1,-.023,.045,steel);
  G.tube([0,0,-.018],[0,0,-top],.023,steel);
  G.box(-.165,.165,-.096,.096,-top-.021,-top,black);
  G.box(-.235,.235,-.181,.18,-top-.157,-top-.02,fan?dark:neutral);
  G.box(-.223,.223,-.177,.179,-top-.17,-top-.155,fan?black:white);
  for(let i=0;i<4;i++)G.plane(-.187,.037,-.182,-top-.135+.022*i,-top-.123+.022*i,rubber);
  G.tube([.123,.159,-top-.095],[.123,.205,-top-.095],.062,black,black,10);
  G.tube([.123,.202,-top-.095],[.123,.208,-top-.095],.045,steel,[.144,.271,.293,1],10);
  G.plane(.162,.177,-.183,-top-.133,-top-.119,[.384,.853,.434,.5]);
}

// Curtains hang clear of the frame. Model each fold as a return,
// a lit ridge and a valley, leaving openings between pulled panels.
function curtains(F,length,top,bottom,n,blue){
  F.box(-length/2,length/2,-.119,.047,top-.077,top+.059,neutral);
  const ridge=blue?drape:[.581,.577,.62,.5],shadow=blue?fold:[.413,.399,.45,.5];
  const strips=blue?9:12;
  for(let k=0;k<n;k++){
    const pitch=(length-.082*strips)/Math.max(n-1,1);
    const a=n===1?-.219:-length/2+k*pitch;
    for(let i=0;i<strips;i++){
      const s=a+.082*i;
      F.face([s,-.037,bottom],[s+.041,-.107,bottom+.008],[s+.041,-.084,top],[s,-.037,top],
        [-.725,-.685,0],shadow);
      F.face([s+.041,-.107,bottom+.008],[s+.082,-.037,bottom],[s+.082,-.037,top],[s+.041,-.084,top],
        [.725,-.685,0],ridge);
    }
  }
}
function vent(F,x,d,z,w){
  const a=x-w*.5,b=x+w*.5;
  F.box(a-.04,b+.04,-d-.235,-d+.235,z-.037,z,white);
  F.face([a,-d-.19,z-.039],[a,-d+.19,z-.039],[b,-d+.19,z-.039],[b,-d-.19,z-.039],F.down,cool);
  for(let i=-2;i<=2;i++){
    const v=-d+.067*i;
    F.face([a,v-.011,z-.041],[a,v+.011,z-.041],[b,v+.011,z-.041],[b,v-.011,z-.041],F.down,edge);
  }
}
function theatre(F,cut){
  // Two electric screens and the lecturer's counter are part of the
  // original plan. Retain their working faces and add the fittings.
  for(const x of [-3.83,3.77])screenCase(F,x,3.93,3.48);
  for(const x of [-5.992,5.916])speaker(F,x,2.91,true);
  F.box(-1.704,1.645,-3.012,-2.986,.082,.89,stain);
  F.box(-1.711,1.647,-3.024,-2.984,.027,.093,black);
  F.box(-1.53,-1.147,-2.69,-2.395,.965,1.024,white);
  F.tube([-1.29,-2.44,1.024],[-1.256,-2.486,1.44],.023,white);
  F.tube([-1.256,-2.486,1.44],[-1.472,-2.625,1.364],.023,white);
  F.box(-1.52,-1.433,-2.681,-2.593,1.306,1.378,white);
  if(cut)return;
  for(const x of [-3.73,-.04,3.73])projector(F,x,5.84,4.123,true);
  // The 515 existing timber pieces rise toward the back. Line the
  // reveals underneath, keeping the top row free of hanging fixtures.
  for(let j=0;j<7;j++){
    const d=3.21+j*1.92,z=3.64+j*.211;
    for(const x of [-5.36,-2.684,0,2.684,5.36]){
      const G=F.at(x,-d,z,.053*x);
      for(const side of [-.541,.541])G.box(side-.015,side+.015,-.021,.021,.041,.472,dark);
      G.box(-.793,.793,-.093,.093,.013,.063,steel);
      G.box(-.716,.716,-.072,.072,0,.014,[1,.899,.687,.5]);
    }
  }
}
// On the W8E photographs the front and corridor walls are faced
// with tall veneer panels. Omit the already cut openings on both
// layers. The narrow trim is on the same side as the notice board.
function panelling(F,w,h,open=[]){
  const gaps=[...open].sort((a,b)=>a-b),edge=-w/2,top=h-.041;
  const seam=[.473,.319,.169,.5],shade=[.608,.416,.257,.5];
  const finishes=[[.71,.521,.315,.5],[.74,.548,.348,.5],[.724,.526,.328,.5]];
  const step=w/Math.ceil(w/.925);
  const section=(a,b,lo)=>{
    if(b-a<.009)return;
    F.plane(a,b,0,lo,top,seam);
    for(let j=0;j<w/step-.2;j++){
      const u=Math.max(a,edge+j*step),v=Math.min(b,edge+(j+1)*step-.008);
      if(v-u<.006)continue;
      for(const [s,t] of [[lo,2.144],[2.155,top]]){
        if(t-s<=0)continue;
        const face=[[u,-.004,s],[v,-.004,s],[v,-.004,t],[u,-.004,t]].map(F.pt);
        const c=finishes[(j+2)%3];
        F.m.quadColors(face,F.world([0,-1,0]),s<1?[shade,shade,c,c]:[c,c,shade,shade]);
      }
    }
    if(!lo)F.box(a,b,-.014,.015,0,.092,stain);
  };
  let a=edge;
  for(const x of gaps){
    section(a,x-.523,0);
    section(x-.523,x+.523,2.144);
    F.box(x-.561,x-.516,-.056,.043,0,2.152,stain);
    F.box(x+.516,x+.561,-.056,.043,0,2.152,stain);
    F.box(x-.56,x+.56,-.056,.043,2.11,2.158,stain);
    a=x+.523;
  }
  section(a,w/2,0);
}
function jamb(F,w,z=2.1){
  const x=w/2+.047;
  for(const p of [-x,x])F.box(p-.034,p+.034,-.027,.138,0,z+.052,edge);
  F.box(-x-.034,x+.034,-.04,.138,z,z+.056,steel);
  F.plane(x+.106,x+.257,-.008,1.374,1.54,neutral);
  F.plane(x+.139,x+.226,-.01,1.407,1.485,dark);
}
function walls(F,room,cut){
  const {name,width:w,depth:d,timber,height:h}=room, side=w*.5;
  if(timber){
    panelling(F.at(0,-.133),w-.124,h);
    const small=name==="W8E-306";
    const doors=small?[1.478,6.723]:[1.502,name==="W8E-307"?11.595:10.45];
    const G=F.at(side-(small?.218:.147),-d*.5,0,-half);
    panelling(G,d-.273,h,doors.map(a=>a-d/2));
    // Yellowed paper notices, switch, box and waste bin by the door.
    const A=G.at(2.334-d*.5,-.026);
    A.plane(-.186,.09,-.008,1.274,1.628,white);
    A.plane(-.155,.048,-.01,1.512,1.573,steel);
    A.plane(-.139,.021,-.01,1.343,1.435,neutral);
    A.box(-.171,-.027,-.02,.03,1.058,1.234,white);
    A.plane(-.143,-.053,-.022,1.128,1.184,neutral);
    F.box(side-.731,side-.38,-.561,-.182,0,.604,neutral);
    F.box(side-.754,side-.358,-.58,-.163,.591,.657,white);
    F.box(side-.703,side-.408,-.546,-.194,.656,.728,[.247,.359,.174,.5]);
    return;
  }
  if(name.startsWith("W3") && name!=="W3-707"){
    const left=name==="W3-207",paper=name.endsWith("05"),sign=left?-1:1;
    const loc=left?[1.753,11.606]:paper?[5.526]:[1.507,7.009];
    for(const y of loc)jamb(F.at(sign*(side-.103),-y,0,-sign*half),1.03);
    if(!paper && !cut){
      const R=F.at(-sign*(side-.088),-d*.5,0,sign*half);
      R.box(-d*.5+.18,d*.5-.18,-.097,.102,.879,.981,neutral);
      R.box(-d*.5+.18,d*.5-.18,-.113,-.004,h-.233,h-.056,neutral);
      for(let j=0;j<21;j++){
        const z=h-.234-j*.064;
        R.face([-d*.5+.21,-.064,z],[d*.5-.21,-.064,z],[d*.5-.21,-.026,z+.018],
          [-d*.5+.21,-.026,z+.018],[0,-.558,.83],left?cool:neutral);
      }
    }
  }
  if(name.startsWith("WL2")){
    for(const y of [2.793,11.895])jamb(F.at(side-.038,-y,0,-half),1.2);
  }
}

function teachingWall(F,room,cut){
  const {name,width:w,depth:d,height:h,stepped,timber,projectors:p}=room;
  if(name==="WL1-301"){theatre(F,cut);return;}
  walls(F,room,cut);
  const twin=name==="W8E-101",wide=name==="W2-401",two=name.startsWith("WL2");
  const is3=name.startsWith("W3"),small=p===0,lecture=two||stepped;
  const screenTop=stepped?2.775:Math.min(h-.09,wide||twin?2.916:2.514);
  const boardWidth=wide?6.69:two?8.01:stepped?7.766:timber?w-1.035:is3?small?4.19:5.27:5.61;
  const x=wide?.31:is3?(small?-.22:0):0;
  const G=F.at(0,-.176);
  if(twin){
    G.box(-4.459,4.459,-.013,.176,.059,3.361,white);
    for(const k of [-1,1])chalkboard(G,1.847*k,3.626,1.061,2.879,1,true);
  }else{
    chalkboard(G,x,boardWidth,stepped?1:wide?.842:two?.92:.877,stepped?2.45:wide?2.453:2.122,
      wide||lecture?3:1,wide||stepped);
  }
  if(two)chalkboard(F.at(0,-d+.124,0,Math.PI),0,7.211,.91,2.02,3,false);
  if(name==="W8E-307"||name==="W8E-308"){
    const long=name==="W8E-308";
    chalkboard(F.at(w/2-.193,long?-4.47:-4.7,0,-half),0,long?5:4.6,.9,2.1,1,false);
  }
  if(twin){
    const A=F.at(-4.68,-1.412);
    A.box(-.441,.441,-.332,.33,.868,1.108,dark);
    A.plane(-.304,.304,-.309,.103,.838,rubber);
    A.box(-.273,.028,-.202,.117,1.108,1.129,steel);
    A.box(-.268,.044,-.151,-.108,1.128,1.217,cool);
  }
  if(small)display(F);
  else {
    const spacing=wide?5.217:twin?3.108:0;
    if(spacing)for(const sign of [-1,1])screenCase(F,x+sign*spacing,wide?3.028:2.848,twin?3.221:screenTop);
    else if(!stepped)screenCase(F,x,Math.min(w*.632,6.401),screenTop);
    const sx=twin?6.448:stepped?5.89:wide?3.466:Math.min(w*.5-.43,boardWidth*.5+.412);
    for(const sign of [-1,1])speaker(F,sign*sx,stepped?2.51:Math.min(2.521,h-.33),lecture||wide);
  }
  if(cut)return;
  if(!stepped){
    F.box(-w/2+.05,w/2-.05,-.688,-.011,h-.179,h,white);
    F.box(-w/2+.065,w/2-.065,-.703,-.682,h-.18,h-.148,reveal);
  }
  const dist=stepped?4.045:twin?4.12:timber?d*.364:Math.min(d*.437,6.22);
  for(let i=0;i<p;i++){
    const dx=p===2?(i?1:-1)*(wide?4.53:twin?3.127:w*.224):0;
    projector(F,x+dx,dist,stepped?name==="WL1-201"?2.92:4.75:h);
  }
  if(two || timber){
    const l=d-.886,side=F.at(-w/2+.126,-d/2,0,half);
    curtains(side,l,Math.min(h-.137,2.822),.259,two?4:name==="W8E-308"?10:2,two);
  }
  if(stepped){
    for(const sign of [-1,1]){
      const at=(x,y)=>F.at(sign*x,-y,0,-sign*half);
      curtains(at(7.079,6.875),2.32,2.872,1.203,2,true);
      curtains(at(7.701,10.844),3.91,3.346,1.54,2,true);
      curtains(at(8.435,14.659),3.34,3.62,1.87,2,true);
    }
  }
  if(is3 || two || twin){
    const cols=twin?[-4.558,-1.956,.657,3.24]:[-w*.197,w*.197];
    for(const dx of cols)for(const t of twin?[.19,.589]:[.297,.716])vent(F,dx,d*t,h,.552);
  }
  if(wide || name==="W2-402"){
    const count=wide?4:3;
    for(let k=0;k<count;k++){
      const a=(k-(count-1)*.5)*(wide?3.6:2.35)+(wide?.317:0);
      F.box(a-.263,a+.263,-d+.13,-.699,h-.181,h,reveal);
      F.box(a-.241,a+.241,-d+.13,-.699,h-.197,h-.177,white);
      F.box(a-.097,a+.097,-d+.362,-.836,h-.214,h-.196,light);
    }
  }
}
function fixture(F,r,z,room){
  const [a,b,,c]=r;
  const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const u=len(a,b),v=len(a,c),e=u>v?b:c;
  const w=Math.max(u,v)*.5,h=Math.min(u,v)*.5;
  const G=objectFrame(F.m,z,[(r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2],
    room.name.startsWith("W3")||room.timber ?
      -room.bearing*Math.PI/180:Math.atan2(e[1]-a[1],e[0]-a[0]));
  G.box(-w-.021,w+.021,-h-.023,h+.023,-.002,.043,reveal);
  G.face([-w,-h,-.005],[-w,h,-.005],[w,h,-.005],[w,-h,-.005],G.down,light);
}
export function westClasses(m,zf,rooms,cut){
  const data=new Map();
  for(const room of rooms){
    const F=objectFrame(m,zf,room.origin,-room.bearing*Math.PI/180);
    teachingWall(F,room,cut);
    data.set(room.name,{F,room,cut});
  }
  return data;
}
export function westTeachingItem(m,veil,classes,it,r,z0,z1){
  if(it.westNose>=0){
    // Exposed first tread carries the yellow safety line. Keep the
    // other noses grey, with a small marker at each end of a flight.
    const i=it.westNose,a=r[i],b=r[(i+1)%r.length];
    const dx=b[0]-a[0],dy=b[1]-a[1],w=Math.hypot(dx,dy);
    if(w>.17){
      const G=objectFrame(m,z1,a,Math.atan2(dy,dx));
      const stripe=(l,u,c)=>G.face([l,.008,.006],[u,.008,.006],[u,.047,.006],[l,.047,.006],G.up,c);
      if(it.westTier===1)stripe(0,w,gold);
      else {
        stripe(w>1.6?.167:.006,w-.006,cool);
        if(w>1.6)stripe(.041,.16,white);
      }
    }
    return false;
  }
  const entry=classes?.get(it.westRoom);
  if(!entry || r.length!==4)return false;
  const {room,F,cut}=entry;
  if(it.kind==="chair"||it.kind==="table"||it.theatreBlock!=null){
    westDeskOrChair(m,veil,it,r,z0,z1,room);
    return true;
  }
  if(it.kind==="light"){
    if(!cut && !room.name.startsWith("W2"))fixture(F,r,z0,room);
    return true;
  }
  if(it.kind==="dark" && (it.westDisplay || room.stepped && it.color==="#2b2d30"))return true;
  return it.kind==="white" && ["#2f5242","#9aa0a4","#e8e8e4"].includes(it.color);
}
