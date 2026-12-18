// Six paired consultation desks. The upholstered seat, back and arms
// are separate from the thin aluminium folding frame. See 1462 241.7–245.3
// and 0723 303.6–308.2. All positions relative to each individual seat.
import { paint, ALLOY, FELT } from "./campus3dTakiSpace.js";
import { white, steel, rubber, runTube, bentBack, rounded } from "./campus3dTakiJoinery.js";
import { printTop } from "./campus3dTakiPrints.js";
import { pad } from "./campus3dTakiLounge.js";

const shell=paint(0xebece7),rim=paint(0xd1d2cf),holes=paint(0x8e9391);
const chrome=paint(0x9b9d98,ALLOY),foot=paint(0xd3d2cc,ALLOY),tray=paint(0x393837);
const top=paint(0xf0efe8),flask=paint(0xe2e2dd),blue=paint(0x385998);

function interviewChair(g,h,it){
  const r=.47,F=g.at(0,.211);
  bentBack(F,[[.005,.521],[.013,.54],[.013,h-.012],[.007,h],[0,h-.002],
    [-.006,h-.029],[-.006,.546]],r,.465,shell,9);
  // Two lines of little ventilation slots at the top of the back.
  for(let j=-5;j<=5;j++){
    const u=j*.077;
    const p=F.at(.484*Math.sin(u),-.484*Math.cos(u),0,u);
    for(let i=0;i<2;i++){
      const z=h-.039-.028*i;
      p.plane(-.009,.009,-.001,z,z+.006,holes);
    }
  }
  for(const s of [-1,1]){
    const x=s*.224;
    runTube(g,[[x*.896,-.221,.056],[x*.929,-.155,.183],[x,.061,.402],
      [x,.075,.414],[x,.075,.533]],.0088,chrome,6);
    runTube(g,[[x*.946,.23,.056],[x*.965,.195,.132],[x*.92,-.107,.403],
      [x*.914,-.151,.612]],.0094,chrome,6);
    g.tube([x*.906,-.116,.337],[x*.995,-.116,.337],.017,steel,chrome,7);
    runTube(g,[[x*.886,-.207,.576],[x,-.103,.546],[x,.065,.552],[x,.081,.534],
      [x,.081,.504]],.013,shell,6);
    g.box(x-.013,x+.013,-.122,.069,.546,.559,shell);
    g.tube([x*.92,-.12,.409],[x*.92,-.197,.59],.0135,white,null,5);
    for(const d of [-1,1]){
      const y=d<0?-.221:.23,xx=x*(d<0?.896:.946);
      g.tube([xx,y,.063],[xx+.006*s,y+.013*d,.031],.012,chrome,null,6);
      g.tube([xx-.016,y+.016*d,.025],[xx+.019,y+.016*d,.025],.025,rubber,tray,8);
    }
  }
  g.tube([-.211,-.14,.384],[.211,-.14,.384],.012,chrome,null,6);
  g.tube([-.222,.057,.392],[.222,.057,.392],.011,chrome,null,6);
  rounded(g.at(0,.013),.427,.377,.071,.384,.018,rim,rim,2);
  pad(g.at(0,.022),.438,.423,.11,.421,.067,paint(it.cloth,FELT),.03,2);
}

export function pump(g){
  g.turn(0,0,[[0,.034],[.011,.038,flask],[.133,.038,flask],[.146,.033,flask],
    [.157,.018,flask],[.176,.018,rim],[.179,.008,shell],[.209,.008,shell]],10,flask);
  g.box(-.011,.044,-.01,.009,.202,.216,flask);
  g.box(.034,.047,-.01,.009,.195,.214,flask);
}
// A kidney-shaped top. In the central part of the far edge the curvature
// turns inward. Retain these normals when the camera is level with the rim.
function bean(g,z){
  const point=t=>{
    const y=Math.sin(t),x=Math.cos(t),d=.41*y-.132*Math.exp(-x*x*9)*Math.max(0,y);
    return [.619*x+.022*y,d];
  };
  const at=(p,h)=>[p[0],p[1],h];
  const tri=(p,q,z,dir,col)=>{
    for(const v of [[0,0],p,q])g.m.vert(...g.pt(at(v,z)),dir,col);
  };
  let p=point(0);
  for(let j=1;j<=40;j++){
    const q=point(j*Math.PI/20);
    tri(p,q,z,g.up,top);
    tri(q,p,z-.025,g.down,rim);
    const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);
    const side=[dy/l,-dx/l,0];
    g.face(at(p,z-.024),at(q,z-.024),at(q,z),at(p,z),side,rim);
    p=q;
  }
}
function interview(g,h,it,M){
  const p=g.at(0,0,0,-Math.PI/2);
  bean(p,h);
  p.box(-.402,.403,-.042,.048,h-.113,h-.029,tray);
  for(const x of [-.354,.354]){
    p.box(x-.018,x+.018,-.021,.041,.034,h-.035,foot);
    p.box(x-.029,x+.029,-.171,.157,h-.042,h-.024,chrome);
    for(const s of [-1,1]){
      const a=s*.327;
      p.tube([x,0,.042],[x,a,.025],.024,foot,chrome,7);
      p.turn(x,a,[[.002,.02],[.019,.018,steel]],6,foot);
    }
  }
  pump(p.at(-.49,.012,h,-1.073));
  if(it.variant===5)pump(p.at(-.36,.092,h,.384));
  printTop(M,p.at(.406,-.031,h+.002,-.291),"loungeCard",-.079,.079,-.061,.061,0);
  if(it.variant<3){
    const q=p.at(-.356,.118,h);
    q.box(-.057,.057,-.01,.015,0,.106,white);
    q.plane(-.042,.041,-.011,.063,.077,blue);
  }
}

export const interviewFittings={interview,interviewChair};
