// Lower hall. In IMG_1462 (149.97–152.27, 157.73 s) the shells,
// downturned front and bright turned-out feet are visible on three sides.
import { paint, ALLOY, BOARD, FELT } from "./campus3dTakiSpace.js";
import { rounded, white, steel, black, rubber } from "./campus3dTakiJoinery.js";
import { pad } from "./campus3dTakiLounge.js";
import { caster } from "./campus3dTakiSeminar.js";

const chrome=paint(0xbabab8,ALLOY),tarnish=paint(0x7c7a79,ALLOY);
const veneer=paint(0xe5d4b4,BOARD),edge=paint(0xcdba97,BOARD),rim=paint(0xdac7a5,BOARD);
const stem=paint(0x373636,ALLOY),ivory=paint(0xf0f0ea);
const tones={P:paint(0xc7c8d2),S:paint(0xb4c6c8),W:paint(0xdad8d1),R:paint(0x995752)};

// Die-cast cross foot. The high point of each spoke is at the collar,
// with a pair of narrow bevels catching the lights. Small levelling feet
// just under the four tips keep the blades off the floor.
function spoke(g,len) {
  let last;
  for(const [x,w,z] of [[.022,.024,.06],[len-.021,.027,.034],[len,.023,.029]]){
    const p=[[x,-w,.012],[x,-w,z-.006],[x,-w+.006,z],
      [x,w-.006,z],[x,w,z-.006],[x,w,.012]];
    if(last){
      const normals=[[0,-1,0],[.04,-.8,.6],[.064,0,.998],[.04,.8,.6],[0,1,0],g.down];
      for(let j=0;j<6;j++){
        const k=(j+1)%6;
        g.face(last[j],last[k],p[k],p[j],normals[j],j===0 || j===4?tarnish:chrome);
      }
    }
    last=p;
  }
  g.face(last[0],last[1],last[4],last[5],[1,0,0],steel);
  g.face(last[1],last[2],last[3],last[4],[1,0,0],chrome);
  g.tube([len-.023,0,0],[len-.023,0,.013],.017,rubber,null,7);
}
function cross(g,h) {
  for(let j=0;j<4;j++)spoke(g.at(0,0,0,Math.PI*(j+.5)/2),.479);
  g.turn(0,0,[[.011,.039],[.056,.038,steel],[.062,.032,chrome],
    [.066,.026,black],[h-.069,.026,stem],[h-.044,.054,rubber],
    [h-.04,.112,black],[h-.022,.112,black]],12);
}
function hallSquare(g,h) {
  cross(g,h);
  rounded(g,.985,.985,.006,h-.022,.018,edge,edge,1);
  rounded(g,.985,.985,.006,h-.004,.004,veneer,rim,1);
}

// A single double-curved pressed sheet. Each section describes half
// width, centre Y, Z and the extra Y,Z at the two edges. The normals
// also give a constant thickness around the tight bend at the back.
const shell=[
  [.179,.208,.399,-.01,.009],[.199,.201,.408,-.009,.011],
  [.209,.177,.416,-.008,.012],[.21,.108,.418,0,.013],
  [.208,.012,.416,0,.012],[.203,-.116,.413,.006,.01],
  [.201,-.161,.42,.012,.008],[.199,-.187,.435,.019,.006],
  [.196,-.203,.46,.025,.003],[.192,-.21,.498,.029,0],
  [.186,-.212,.566,.033,0],[.179,-.229,.651,.03,0],
  [.174,-.255,.752,.025,0],[.168,-.258,.767,.024,0],
  [.152,-.259,.773,.019,0]
];
const diff=(p,q)=>p.map((x,j)=>x-q[j]);
function normal([a,b,c],[u,v,w]){
  const n=[b*w-c*v,c*u-a*w,a*v-b*u],l=Math.hypot(...n);
  return n.map(x=>x/l);
}
function mould(steps) {
  const grid=shell.map(([w,y,z,dy,dz])=>Array.from({length:steps+1},(_,i)=>{
    const t=2*i/steps-1;
    return [w*t,y+dy*t*t,z+dz*t*t];
  }));
  const end=grid.length-1;
  return grid.map((row,j)=>row.map((pt,i)=>{
    const n=normal(diff(grid[Math.min(j+1,end)][i],grid[Math.max(j-1,0)][i]),
      diff(row[Math.min(i+1,steps)],row[Math.max(i-1,0)]));
    return {n,p:pt,q:pt.map((x,k)=>x-.01*n[k])};
  }));
}
const sheet=mould(6);
function bentSeat(g,color) {
  let prev;
  const lip=(a,b,n)=>g.face(a.p,b.p,b.q,a.q,n,color);
  for(const [j,row] of sheet.entries()){
    const line=row.map(({n,p,q})=>{
      const axis=g.world(n);
      return {p,q,t:[...g.pt(p),axis,color],b:[...g.pt(q),axis.map(x=>-x),color]};
    });
    const last=line.length-1;
    for(let i=0;i<last;i++){
      const c=line[i+1],d=line[i];
      if(!prev){lip(c,d,[0,.72,-.694]);continue;}
      const a=prev[i],b=prev[i+1];
      for(const u of [a,d,c,a,c,b])g.m.vert(...u.t);
      for(const u of [a,b,c,a,c,d])g.m.vert(...u.b);
      if(j===sheet.length-1)lip(d,c,[0,.212,.977]);
    }
    if(prev)for(const i of [0,last])lip(prev[i],line[i],[i?1:-1,0,0]);
    prev=line;
  }
  // Short light inventory mark, just under the rim, on the rear only.
  g.face([-.024,-.2656,.749],[.024,-.2656,.749],[.024,-.268,.759],
    [-.024,-.268,.759],[0,-.973,-.23],ivory);
}
function hallChair(frame,h,it){
  const g=frame.at(0,it.inset);
  bentSeat(g,tones[it.tone]);
  for(const s of [-1,1]){
    const x=.245*s,k=.195*s;
    for(const t of [-1,1]){
      const y=.243*t;
      const a=[x,y,.009],b=[.203*s,.18*t,.37],c=[.199*s,.174*t,.39],d=[k,.15*t,.399];
      g.tube([x,y,0],a,.0118,rubber,black,6);
      g.tube(a,b,.0066,chrome,null,7);
      g.tube(b,c,.0066,chrome,null,6);
      g.tube(c,d,.0066,chrome,null,6);
      g.tube(d,[k,0,.399],.0066,chrome,null,6);
      g.box(k-.011,k+.011,.124*t-.012,.124*t+.012,.399,.414,black);
    }
  }
}

// The moulded white back sweeps down into two narrow armrests. Its
// centre is deeper than the wings. Each station gives the position
// across, the lower edge Y/Z and upper edge Y/Z. In the close view
// at 98.87 s the lower edge of the folded cushion is visible below it.
const sections=[
  [0,-.216,.501,-.262,.744],
  [.082,-.208,.512,-.256,.744],
  [.153,-.188,.544,-.235,.746],
  [.20,-.154,.579,-.207,.751],
  [.219,-.12,.595,-.19,.738],
  [.224,-.079,.6,-.163,.656],
  [.225,-.041,.601,-.115,.627],
  [.225,.052,.601,.052,.624]
];
const tag=paint(0xb4a463);
function wings(g) {
  for(const s of [-1,1]){
    let prev;
    for(const [x,y,z,u,h] of sections){
      const a=Math.min(x/.219,1);
      const row=[[s*x,y,z],[s*x,u,h],[s*(x+.01*a),u-.013*(1-a),h],
        [s*(x+.01*a),y-.013*(1-a),z]];
      if(prev)for(let j=0;j<4;j++){
        const k=(j+1)%4;
        const n=normal(diff(row[j],prev[j]),diff(prev[k],prev[j]));
        g.face(prev[j],row[j],row[k],prev[k],n.map(v=>-s*v),j<2?ivory:white);
      }
      prev=row;
    }
    g.face(...prev,[0,1,0],white);
  }
  g.face([-.026,-.237,.535],[.026,-.237,.535],[.026,-.239,.544],
    [-.026,-.239,.544],[0,-.983,-.185],tag);
}
function swingPad(g,up){
  if(up){
    g.tube([.24,.046,.602],[.247,.188,.702],.0125,steel,null,8);
    g.tube([.247,.188,.702],[.021,.188,.702],.011,steel,null,8);
    rounded(g.at(.123,.247),.392,.297,.017,.709,.016,ivory,white,3);
    return;
  }
  // The tablet pivots to the outside for storage. A slight toe-in
  // leaves room for the next tablet when the chair is nested.
  const p=g.at(.28,.028,0,.166);
  p.box(-.01,.01,-.145,.145,.307,.691,white);
  p.box(.009,.012,-.133,.133,.321,.676,ivory);
  for(let i=0;i<8;i++)p.box(.011,.014,-.118,.118,.355+.039*i,.361+.039*i,white);
  g.tube([.233,.019,.616],[.255,.062,.674],.016,chrome,null,6);
  g.tube([.259,.013,.68],[.246,.126,.68],.02,tarnish,steel,7);
}

export function rollingChair(g,tone,folded,tablet) {
  wings(g);
  const cloth=paint(tone,FELT);
  if(folded) {
    pad(g.at(0,-.118),.416,.377,.064,.495,.052,cloth,1.417,2);
  } else {
    rounded(g,.427,.41,.047,.368,.018,black,rubber,2);
    pad(g.at(0,.014),.434,.418,.051,.414,.052,cloth,.024,3);
  }
  for(const s of [-1,1]){
    const x=s*.236;
    const rear=[s*.253,-.245,.05],toe=[s*.209,.243,.048];
    const bend=[s*.247,-.221,.112],p=[x,.042,.611];
    g.tube(rear,bend,.011,white,null,6);
    g.tube(bend,p,.011,white,null,7);
    g.tube(toe,[s*.222,-.125,.403],.011,steel,null,7);
    g.tube([x,-.145,.577],[x,-.082,.375],.011,white,null,6);
    g.tube([x,-.082,.375],[s*.213,-.102,.373],.012,white,null,6);
    g.tube([x-.018,-.076,.376],[x+.018,-.076,.376],.015,steel,black,8);
    g.tube([x,-.146,.573],[s*.216,-.148,.618],.012,white,null,6);
    caster(g,rear[0],rear[1],s);
    caster(g,toe[0],toe[1],-s);
  }
  g.tube([-.23,-.101,.373],[.23,-.101,.373],.01,black,null,7);
  if(folded || tablet)swingPad(g,!!tablet);
}

// R-5 at 125.20–126.43 has a writing tablet on the right arm. The
// chair pulled up at E has no visible leaf.
function hallCaster(g,h,it){
  rollingChair(g,it.tablet?0x809da8:0x394a7a,false,it.tablet);
}
export const eventFittings={hallSquare,hallChair,hallCaster};
