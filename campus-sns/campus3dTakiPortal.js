// Decorative vinyl at the entrance to the library. All marks are drawn
// in the wall plane from the petal outline, including the colour variation.
import { paint, ALLOY, BULB, CEMENT } from "./campus3dTakiSpace.js";
import { lettering } from "./campus3dTakiLetters.js";
import { runTube } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";

const violet=paint(0x805d9e),plum=paint(0x644378),lavender=paint(0xc5abd9);
const dark=paint(0x47314f),pollen=paint(0xc08c53),edge=paint(0xd9c6db);
const leaf=paint(0x868557),stem=paint(0x6b7048);
const blend=(a,b,k)=>a.map((v,j)=>v+(b[j]-v)*k);
function petal(g,x,z,y,a,r,w,base,tip,mid){
  const c=Math.cos(a),s=Math.sin(a),normal=g.world([0,-1,0]);
  const pt=(u,v)=>g.pt([x+r*c*u-w*s*v,y,z+r*s*u+w*c*v]);
  let line;
  for(const [u,d] of [[0,.01],[.19,.408],[.539,.803],[.744,.986],[.912,.75],[.992,.319],[1,.032]]){
    const col=blend(base,tip,u);
    const row=[[pt(u,-d),col],[pt(u,0),blend(col,mid,.332)],[pt(u,d),col]];
    if(line)for(let j=0;j<2;j++){
      const A=line[j],B=line[j+1],C=row[j+1],D=row[j];
      for(const [p,col] of [A,B,C,A,C,D])g.m.vert(...p,normal,col);
    }
    line=row;
  }
}

function blossom(g,x,z,r,turn){
  for(let i=0;i<9;i++){
    const a=turn+i*Math.PI*2/9;
    const base=i%3===0?plum:violet,tip=i%2?lavender:blend(violet,edge,.53);
    petal(g,x,z,-.002-.00054*i,a,r*(.932+.1*Math.sin(i*5.8)),r*.354,base,tip,plum);
  }
  for(let i=0;i<11;i++){
    const a=i*Math.PI*2/11;
    petal(g,x,z,-.0074,a,r*.143,r*.021,i%2?dark:plum,pollen,pollen);
  }
}
function butterfly(g,x,z,r,turn){
  for(const s of [-1,1]){
    const a=turn+s*.912+Math.PI/2;
    petal(g,x,z,-.009,a,r,r*.427,plum,lavender,dark);
    petal(g,x,z,-.008,a+s*1.143,r*.715,r*.342,dark,violet,edge);
    petal(g,x,z,-.01,a,r*.784,r*.186,dark,violet,lavender);
  }
  petal(g,x-.025*r,z-.268*r,-.012,Math.PI/2+turn,r,Math.min(.0025,r*.06),dark,plum,dark);
}

const wallColor=paint(0xf1efea),skirt=paint(0xb1ada5),vinyl=paint(0x888381);
const pi=Math.PI;

// On the square pier by the short sofa arm the same family of vinyls
// is blue, with a stem on each face. Visible from the stair in 1081.
const blueMid=paint(0x4877ad),blueInk=paint(0x325684),blueTip=paint(0x9bbadd);
function flight(g,x,z,size,t,ink){
  for(const d of [1,-1]){
    const pt=(a,b)=>{
      const u=size*d*a,v=size*b;
      return [x+Math.cos(t)*u-Math.sin(t)*v,-.007,z+Math.sin(t)*u+Math.cos(t)*v];
    };
    g.face(pt(0,0),pt(.83,.846),pt(1,.398),pt(.618,-.118),[0,-1,0],ink);
    g.face(pt(.04,.02),pt(.613,-.012),pt(.512,-.44),pt(.209,-.40),[0,-1,0],blueMid);
  }
}
function cornflower(g,x,z,r,turn){
  for(let i=0;i<8;i++){
    const angle=turn+i*Math.PI/4;
    petal(g,x,z,-.002-.00051*i,angle,r*(.924+.118*Math.cos(i*2)),r*.41,
      blueInk,i%2?blueTip:blueMid,blueMid);
  }
  g.tube([x,-.005,z],[x,-.01,z],r*.16,blueMid,blueInk,8);
}
export function bluePier(g,h,it,M){
  g.box(-.247,.247,-.249,.249,.05,h,wallColor);
  g.box(-.249,.249,-.251,.251,0,.055,skirt);
  for(let i=0;i<4;i++){
    const p=g.at(0,0,0,i*pi/2).at(0,-.251);
    const dx=i%2?-.148:.119,z=i%2?.709:.62,x=i%2?.038:.068;
    const arc=t=>[x+dx*(1-t*t),-.001,.073+(z-.073)*t];
    runTube(p,Array.from({length:9},(_,i)=>arc(i/8)),.003,stem,4);
    for(const d of [-1,1]){
      const [a,,b]=arc(.529);
      petal(p,a,b,-.003,d===1?.406:2.722,.063,.019,stem,leaf,stem);
    }
    cornflower(p,x,z,.092,.31*i);
    for(let j=0;j<11;j++){
      const t=.532*j+.169*i;
      flight(p,.144*Math.sin(t)+.051*Math.sin(7*t),.458+.067*j,.015+.005*Math.cos(6*t),.7*Math.sin(5*t),j%3?blueMid:blueInk);
    }
    for(const [x,y] of [[-.178,1.415],[-.095,1.368],[.167,1.529]])cornflower(p,x,y,.039,i+x);
    flight(p,-.095,1.148,.044,-.438,dark);
    if(i===1){
      p.plane(-.075,.075,-.007,.899,1.129,wallColor);
      printPanel(M,p,"guide",-.069,.069,-.009,.901,1.122);
    }
  }
}

export function libraryPortal(M,g){
  // During the turn toward the wall (0723 413–420), the writing is
  // immediately right of the reveal. Two flower stems start at the trim.
  const p=g.at(.138,23.044,0,pi/2);
  p.box(-.005,3.859,0,.042,.064,4.212,wallColor);
  p.box(-.005,3.859,-.002,.044,.002,.064,skirt);
  p.box(2.388,2.402,-.005,.003,0,4.216,vinyl);
  lettering(p.at(.551,-.005,1.553),"< LIBRARY",.65,.109,vinyl,.0061);
  butterfly(p,.352,1.667,.055,-.482);
  butterfly(p,.553,.927,.029,-.642);
  butterfly(p,1.022,.595,.025,.376);
  butterfly(p,2.164,1.553,.036,-.42);
  butterfly(p,2.557,1.354,.035,-.669);
  butterfly(p,2.82,.85,.044,.282);
  for(const [x,z,dx] of [[1.305,1.474,.218],[1.817,.947,-.162]]){
    runTube(p,Array.from({length:9},(_,k)=>[x+dx*(1-k*k/64),-.001,.072+k*(z-.079)/8]),.0032,stem,4);
  }
  petal(p,1.491,.565,-.006,2.71,.142,.032,stem,leaf,stem);
  petal(p,1.726,.644,-.006,.447,.151,.03,stem,leaf,stem);
  petal(p,1.676,.348,-.006,2.279,.139,.03,stem,leaf,stem);
  blossom(p,1.305,1.474,.244,.957);
  blossom(p,1.817,.947,.162,.704);

  // Reveal on both sides and a shallow ceiling between the jambs.
  p.box(-1.583,0,-.001,.109,2.2,4.212,wallColor);
  p.box(-1.583,0,.001,.782,2.198,2.263,wallColor);
  p.box(-2.154,-1.583,0,.069,.057,4.212,wallColor);
  p.box(-2.154,-1.582,0,.078,.002,.057,skirt);
  p.box(-1.58,-1.566,.049,.742,.01,.065,skirt);
  p.box(-.021,-.006,.049,.742,.01,.065,skirt);
  p.box(-1.589,-1.572,.25,.365,.987,1.106,skirt);
  p.box(-1.571,-1.567,.268,.352,1.001,1.094,wallColor);
  p.tube([-.7,.372,2.208],[-.7,.372,2.18],.036,skirt,vinyl,9);
  p.box(-1.571,0,.686,.693,-.002,.006,skirt);
  // The room notices are on the main wall next to the two focus booths.
  const a=Math.atan2(2.38,7.07);
  const board=g.at(4.856,19.921,0,pi+a);
  const sheets=["guide","flyer","orange","green","schedule","yellow","cyan","directory"];
  for(let j=0;j<9;j++)for(let i=0;i<(j%4===0?1:3);i++){
    const x=(j-4)*.372+((j+i)%3)*.012,z=1.756-(i*.432);
    const q=board.at(x,-.119,z);
    printPanel(M,q,sheets[(i*3+j*7)%8],-.155,.155,-.006,0,.396);
    for(const x of [-.133,.133])q.plane(x-.009,x+.011,-.009,.398,.418,skirt);
  }
}
// Continue the lining above the library link to the sloped soffit. In a
// B1 cutaway this entire upper piece stays off, just like the ceiling.
export function highLining(g){
  // Under the low terrace. 1462 248.74–250.13 shows a flat concrete
  // soffit, three short drops and the full-height end to the balcony.
  const lid=paint(0x817c74,CEMENT),cord=paint(0x6a6966,ALLOY),lens=paint(0xfffef5,BULB);
  // On plan the outside edge breaks back twice from the west wall.
  // The crease is under a raised terrace, and its outer and inner faces
  // have different finishes. Cover the last wedge up to the leaning girder.
  const rim=[[-.104,18.88],[6.978,18.88],[6.978,23.813],[6.811,23.914],
    [6.54,24.506],[6.829,24.85],[6.37,24.55],[-.104,21.026]];
  g.m.polygon([rim.map(([x,y])=>g.xy(x,y))],g.z0+8.024,g.down,lid);
  g.line(.119,21.133,6.837,24.871,7.936,8.086,.063,lid);
  g.line(6.76,23.846,6.52,24.45,7.883,8.376,.217,wallColor);
  g.line(.12,19.096,6.968,21.474,4.178,8.039,.186,wallColor);
  g.box(6.839,7.027,20.637,21.474,4.172,8.051,wallColor);
  const upper=g.at(6.982,0,0,pi/2);
  for(const [a,b,z,h] of [[19,21.04,11.571,10.774],[21.04,22.14,10.774,10.03],[22.14,23.846,10.03,8.743]]){
    upper.face([a,0,7.986],[b,0,7.986],[b,0,h],[a,0,z],[0,-1,0],wallColor);
  }
  for(const [i,dy] of [0,1.1].entries()){
    const x=6.465-i*.537;
    g.line(.199,19.718+dy,x,21.918+dy,7.973,8.024,.031,cord);
    for(const a of i?[3.534]:[2.279,5.108]){
      const b=19.718+dy+2.2*(a-.199)/(x-.199);
      g.tube([a,b,7.983],[a,b,7.818],.01,cord,null,5);
      g.tube([a,b,7.841],[a,b,7.741],.062,wallColor,lens,8);
    }
  }
  const a=g.at(.141,0,0,Math.PI/2);
  const stations=[[18.35,8.05],[20.407,8.04],[21.2,7.481],[22.53,6.758],
    [23.23,6.39],[24.05,5.904],[25.3,5.19],[26.065,4.671],[26.955,4.289]];
  for(let i=0;i<stations.length-1;i++){
    const [x,z]=stations[i],[b,h]=stations[i+1];
    a.face([x,0,4.145],[b,0,4.145],[b,0,h],[x,0,z],[0,-1,0],wallColor);
  }
  const k=a.at(20.901,-.001);
  k.plane(-.015,.007,0,4.125,7.618,skirt);
  k.plane(2.689,2.702,0,4.125,6.055,skirt);
  a.plane(25.427,25.449,-.001,4.108,5.084,vinyl);
}

