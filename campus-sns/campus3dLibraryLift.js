// Library-only lift. The hall and car leaves part at the centre on
// separate tracks (668.4 and 677.4 s). Coordinates: +x is right when
// facing out of the car, -y goes into the shaft.
import { objectFrame } from "./campus3dJoinery.js";
import { carKeys, carControls, landingDisplay } from "./campus3dLibraryLiftControls.js";

export const readingLift=L=>L.levels.some(lv=>lv.panel==="strip" && /^lib-int-/.test(lv.id));
const stone=[.763,.765,.75,.5],shadow=[.434,.429,.407,.5],steel=[.683,.686,.678,.5];
const trim=[.826,.806,.781,.5],black=[.092,.086,.092,.5],white=[.966,.959,.946,.5];
const light=[1,.992,.961,.5],smoke=[.731,.737,.746,.5],cream=[.941,.911,.864,.5];

function panel(g,l,r,y,a,b,finish=3,reverse=false){
  const q=(x,z)=>g.pt([x,y,z]);
  const c=(x,z)=>[(reverse?r-x:x-l)/2.55,z/2.55,finish/255,7/255];
  g.m.quadColors([q(l,a),q(r,a),q(r,b),q(l,b)],g.world([0,-1,0]),
    [c(l,a),c(r,a),c(r,b),c(l,b)]);
}

function split(g,w,h,f,outside,pattern=false){
  const dx=(w+.022)*f;
  for(const s of [-1,1]){
    const l=s>0?dx+.0018:-dx-w-.018;
    const r=s>0?dx+w+.018:-dx-.0018;
    // Leave the front face to the hairline shader. A second flat
    // plane less than a millimetre behind it could win the depth test
    // several metres down the stack aisle and grey out a whole leaf.
    panel(g,l,r,0,.005,h,outside?(pattern?0:1):2,s===-1);
    g.face([r,.029,.005],[l,.029,.005],[l,.029,h],[r,.029,h],[0,1,0],steel);
    const edge=s>0?l:r;
    g.face([edge,0,.005],[edge,.029,.005],[edge,.029,h],[edge,0,h],[-s,0,0],black);
    const a=s>0?l:r-.0022;
    g.plane(a,a+.0022,-.0023,.005,h,black);
  }
}

function frame(g,x,d,w,h,finish){
  // Return the side cheeks into the reveal. Keep the original clear
  // opening and contact plane defined by liftSides in the walk world.
  for(const s of [-1,1]){
    const edge=g.at(s*x,0,0,-s*Math.PI/2);
    const left=s>0?-d:0;
    panel(edge,left,left+d,-.001,0,h,finish);
    edge.plane(left,left+.004,-.002,.005,h,shadow);
    const u=x*s;
    g.box(u-.005,u+.005,-.005,.019,0,h+.009,steel);
  }
  g.box(-x,x,-.006,d,h-.002,h+.011,steel);
  g.box(-x,x,d-w,d,.002,.006,trim);
  for(let i=0;i<6;i++){
    const y=d-.007-i*.01;
    g.face([-x,y,.007],[x,y,.007],[x,y+.003,.007],[-x,y+.003,.007],g.up,shadow);
  }
}

function interior(g,x,d0,d1,h,active,underground){
  g.box(-x,x,-d1,-d0,-.108,.005,stone);
  g.box(-x,x,-d1,-d0,h,h+.096,light);
  g.box(-x+.018,x-.018,-d1+.026,-d0-.039,h-.031,h,white);
  const back=g.at(0,-d1+.04,0,Math.PI);
  const side=d1-d0-.04,mid=-d0-side/2;
  for(const s of [-1,1]){
    const v=s*(x-.02);
    g.box(v-.02,v+.02,-d1,-d0,0,h,smoke);
    const wall=g.at(s*(x-.04),mid,0,-s*Math.PI/2);
    panel(wall,-side/2,side/2,-.0009,.005,h,4);
    wall.plane(-side/2,side/2,-.002,.01,.161,steel);
    wall.plane(-side/2,side/2,-.003,.158,.163,trim);
    wall.plane(-.002,.002,-.0016,.163,h,smoke);
    const d=side/2-.189;
    for(const i of [-1,1]){
      const t=d*i;
      wall.tube([t,-.002,.839],[t,-.017,.839],.035,trim,cream,12);
      wall.tube([t,-.016,.839],[t,-.069,.839],.014,steel,null,10);
    }
    wall.tube([-d,-.067,.839],[d,-.067,.839],.019,cream,white,12);
    const beam=s*(x-.206);
    g.box(beam-.103,beam+.103,-d1+.187,-d0-.228,h-.039,h-.027,light);
  }
  g.box(-x,x,-d1,-d1+.04,0,h,steel);
  panel(back,-x+.04,x-.04,-.0009,.005,h,4);
  back.plane(-x+.04,x-.04,-.002,.01,.161,steel);
  for(const s of [-1,1]){
    const v=(x-.171)*s;
    back.tube([v,0,.84],[v,-.071,.84],.017,steel,null,10);
    back.plane(v*.45-.002,v*.45+.002,-.0018,.163,h,smoke);
  }
  back.tube([-x+.171,-.068,.84],[x-.171,-.068,.84],.019,white,null,12);

  // 670.6–676.8 s: shallow white reader on the right return, directly
  // over the handrail. In the map, choosing 2 or 3 simulates the tap.
  if(underground)return;
  const reader=g.at(x-.04,-d0-.402,1.03,-Math.PI/2);
  reader.box(-.073,.073,-.024,-.002,-.081,.082,trim);
  reader.box(-.069,.069,-.041,-.022,-.078,.078,white);
  reader.plane(-.059,.059,-.0415,-.069,.069,smoke);
  reader.plane(-.051,.051,-.042,-.063,.063,white);
  reader.plane(-.037,.037,-.043,-.054,.058,active?[.57,1,.589,.5]:[.679,.794,.919,.5]);
  reader.plane(-.029,.029,-.044,-.039,.043,white);
  reader.plane(-.022,.022,-.045,-.031,-.017,active?[.254,.702,.398,.5]:[.244,.411,.779,.5]);
  reader.box(-.238,.197,-.009,0,.237,.533,white);
  for(let j=0;j<8;j++){
    const z=.281+.027*j;
    reader.plane(-.198,.166-j%3*.016,-.0099,z,z+.0035,j===7?shadow:steel);
  }
}

export function libraryLiftMesh(m,L,S,{W,d0,d1,hw,dh,f,buttons,aimed,display,write}){
  const {n,m:origin}=L.frame,angle=Math.atan2(-n[0],n[1]);
  const g=objectFrame(m,S.carZ,origin,angle),x=W/2;
  interior(g,x,d0,d1,2.3,S.car.some(k=>L.levels[k]?.order>0),L.levels.some(v=>v.stackLift));
  const inside=g.at(0,-d0-.05);
  for(const s of [-1,1]){
    const a=s>0?hw:-x,b=s>0?x:-hw;
    inside.box(a,b,0,.05,0,2.3,steel);
    panel(inside,a,b,-.0007,.005,2.286);
  }
  inside.box(-hw,hw,0,.05,dh,2.3,stone);
  frame(inside,hw,.054,.054,dh,3);
  // Inner and outer sill grooves remain distinct when the doors open.
  g.box(-hw,hw,-d0,-.11,-.008,.005,trim);
  g.box(-hw,hw,-.11,-.062,-.008,.003,shadow);
  for(const y of [-.119,-.127,-.135]){
    g.face([-hw,y,.006],[hw,y,.006],[hw,y+.003,.006],[-hw,y+.003,.006],g.up,shadow);
  }
  split(g.at(0,-d0+.004),hw,dh,f,false);
  const controls=g.at(hw+carKeys.center,-d0-.07);
  controls.box(-.119,.119,0,.02,.008,2.27,steel);
  panel(controls,-.118,.118,-.0007,.005,2.267);
  carControls(controls,L,S,write);
  const near=L.levels.reduce((lv,t)=>Math.abs(lv.z-S.carZ)<Math.abs(t.z-S.carZ)?lv:t,L.levels[0]);
  const label=String(near.label).replace(/F$/i,"");
  const dir=S.phase==="moving" && S.target!=null ? Math.sign(L.levels[S.target].z-S.carZ):S.dir||0;
  for(const [k,lv] of L.levels.entries()){
    const hall=objectFrame(m,lv.z,origin,angle+Math.PI);
    const reveal=hall.at(0,-lv.hall);
    frame(reveal,hw,lv.hall+.011,.058,dh,5);
    hall.box(-hw,hw,.009,.067,-.008,.005,trim);
    for(const y of [.022,.03,.038,.046]){
      hall.face([-hw,y,.006],[hw,y,.006],[hw,y+.003,.006],[-hw,y+.003,.006],hall.up,shadow);
    }
    const here=!lv.closedToPublic && k===S.level&&Math.abs(lv.z-S.carZ)<.02;
    split(hall.at(0,.013),hw,dh,here?f:0,true,/^lib-int-[123]f$/.test(lv.id));
    if(lv.closedToPublic)continue;
    const strip=reveal.at(hw+.2,-.012);
    strip.box(-.06,.06,0,.015,.76,1.76,shadow);
    panel(strip,-.059,.059,-.0006,.762,1.758);
    strip.plane(-.053,.054,-.0017,1.755,1.758,trim);
    landingDisplay(strip,label,dir);
    display.wheel(strip);
  }
  for(const b of buttons){
    if(b.kind==="hall")display.button(b,aimed(b));
    else if(aimed(b))display.aim(b);
  }
}
