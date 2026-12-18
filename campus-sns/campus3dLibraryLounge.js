// Movable lounge chairs around the central stair, 411–413, 515.5–517.7,
// 545.6–550.6 s. A wide open front and two splayed plywood cheeks.
// The white of the back pad follows the seat cushion, not the outside.
import { objectFrame } from "./campus3dJoinery.js";
import { fixtureAxes, nickel,glint,dark } from "./campus3dLibraryDesks.js";
import { paint, castWall, LINO, CLEARCOAT, PLY, PAPER, SATIN } from "./campus3dLibraryFinish.js";

const yellow=paint(0xeeb446,PLY),lip=paint(0xf5cc65,PLY);
const ply=paint(0xd09b40,PLY),tube=paint(0xc5cbcb,SATIN);
const cloth=Object.fromEntries(Object.entries({
  lime:0xc9e671,ivory:0xfff9e3,cocoa:0x694f3d,yellow:0xf5cf55,rose:0xe18485
}).map(([k,a])=>[k,paint(a,LINO)]));
const maple=paint(0xf0c878,CLEARCOAT),cut=paint(0xe1b064,PLY);
const print=paint(0xf3f1e8,PAPER),ink=paint(0x373b3d,PAPER);

function pod(g,color){
  const back=.275,front=.347,depth=.271;
  const width=y=>back+(front-back)*(.5+y/(depth*2));
  const ring=(p,y,h)=>[[-width(p)+h,p],[width(p)-h,p],[width(y)-h,y],[-width(y)+h,y]];
  const lift=([x,y],h)=>[x,y,h];
  const edge=(a,z,b,h,c)=>{
    for(let i=0;i<4;i++){
      const j=(i+1)%4,u=a[j][0]-a[i][0],v=a[j][1]-a[i][1],l=Math.hypot(u,v);
      g.face(lift(a[i],z),lift(a[j],z),lift(b[j],h),lift(b[i],h),[v/l,-u/l,0],c);
    }
  };
  function top(a,z,c){
    g.face(...a.map(p=>lift(p,z)),[0,0,1],c);
  }
  const base=ring(-depth,depth,0);
  edge(base,.252,base,.275,lip);
  g.face(...base.map(p=>lift(p,.252)),[0,0,-1],ply);
  // Open front lip and inset foam, with a narrow shadow at its seam.
  const skirt=ring(-.218,.268,.025),pad=ring(-.213,.262,.03);
  edge(skirt,.275,skirt,.299,color);
  edge(skirt,.299,pad,.306,color);
  top(pad,.306,color);
  g.box(-back,back,-depth,-.243,.272,.553,yellow);
  g.box(-back,back,-depth,-.241,.551,.554,lip);
  g.box(-.252,.252,-.244,-.218,.296,.541,color);
  g.box(-.25,.25,-.242,-.221,.539,.546,color);
  for(const s of [-1,1]){
    const outer=s*back,f=s*front;
    const rail=[[outer,-depth],[f,depth],[f-s*.026,depth],[outer-s*.026,-depth]];
    if(s<0)rail.reverse();
    edge(rail,.272,rail,.552,yellow);
    top(rail,.552,lip);
    for(const y of [-.213,.213]){
      const x=s*(width(y)-.049);
      g.turn(x,y,[[0,.013],[.011,.013,dark],[.012,.012,tube],[.244,.012,tube],[.249,.018,nickel],[.253,.018,glint]],8);
    }
  }
}

function lectern(g,w,d,h){
  const a=w*.5,b=d*.5;
  for(const z of [h,.631]){
    g.box(-a,a,-b,b,z-.014,z,maple);
    g.box(-a,a,-b+.002,b-.002,z-.041,z-.014,nickel);
    g.plane(-a,a,-b-.0003,z-.013,z-.01,cut);
  }
  for(const y of [-b+.024,b-.024])for(const x of [-a+.025,0,a-.025]){
    g.box(x-.014,x+.014,y-.014,y+.014,.01,h-.04,nickel);
    g.box(x-.017,x+.017,y-.017,y+.017,0,.012,dark);
  }
  // Upright card holders on the shelf, visible edge-on at 411.8 s.
  for(const x of [-.922,.911]){
    g.box(x-.116,x+.116,-.057,.122,h,h+.007,glint);
    g.box(x-.111,x+.111,.024,.035,h+.006,h+.313,print);
    g.plane(x-.084,x+.084,.023,h+.273,h+.283,ink);
    for(let i=0;i<6;i++){
      const u=h+.241-.024*i;
      g.plane(x-.084,x+.069-(i%3)*.01,.023,u,u+.003,ink);
    }
    g.plane(x-.083,x+.074,.023,h+.027,h+.084,cut);
  }
}

function transferCart(g,w,d,h){
  const a=w*.5-.019,b=d*.5-.031;
  for(const z of [.122,.488,.748]){
    g.box(-a,a,-b,b,z-.019,z,cut);
    for(const x of [-a,a])g.box(x-.009,x+.009,-b,b,z-.03,z+.011,dark);
  }
  for(const y of [-b,b]){
    for(const s of [-1,1]){
      const x=s*a;
      g.tube([x,y,.081],[x,y,h-.04],.013,dark);
      g.tube([x,y,h-.04],[x-.039*s,y,h],.013,dark);
      g.tube([x,y-.014,.04],[x,y+.014,.04],.04,dark,dark,10);
      g.tube([x,y+.015,.04],[x,y+.021,.04],.018,nickel,glint);
      g.box(x-.018,x+.018,y-.022,y+.022,.077,.109,nickel);
    }
    g.tube([-.176,y,h],[.176,y,h],.013,dark);
    g.box(-a+.004,a-.004,y-.011,y+.011,.147,h-.068,maple);
    g.plane(-.139,.139,y-.012,h-.16,h-.102,print);
    for(const z of [h-.12,h-.137])g.plane(-.096,.096,y-.013,z,z+.005,ink);
  }
}

export function loungeFitting(m,it,r,z0,z1){
  if(it.style==="journalPod"){
    // Midpoint of both long edges, independent of the taper.
    const p=r.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]);
    const angle=Math.atan2(r[1][1]-r[0][1],r[1][0]-r[0][0]);
    pod(objectFrame(m,z0,p,angle),cloth[it.cloth]);
  }else if(it.style==="landingCheek" || it.style==="journalStand" || it.style==="transferCart"){
    const {g,w,d}=fixtureAxes(m,r,z0);
    if(it.style==="transferCart")transferCart(g,w,d,z1-z0);
    else if(it.style==="landingCheek")g.box(-w/2,w/2,-d/2,d/2,0,z1-z0,castWall);
    else lectern(g,w,d,z1-z0);
  }else return false;
  return true;
}
