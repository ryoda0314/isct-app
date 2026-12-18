// S1. s1ent1-1/2 and s1ent2-1/2 show two very different entrances
// below the same V feet. Keep the established nine stations per elevation.
import { toXY } from "./campusCoordinates.js";
import { storeST } from "./campus3dSouthStorePlan.js";
import { oneAirlock, oneLiftLobby } from "./campus3dSouthOneLobby.js";
import { oneDecks } from "./campus3dSouthOneStairPlan.js";
import { color,enamel,tiled,glass,snow,steel,gun,nickel,zinc,cream,scarlet,
  ramp,flat,leaves,pylon,spots,track,sideDoor } from "./campus3dSouthPorch.js";

const pi=Math.PI,white=color(0xd7d7d0),concrete=color(0xbdbbb7);
function brace(F,x,end,rise){
  // Paired plates, a common shoe, and the foot bolts under two RHS diagonals.
  const P=F.at(x,-.314);
  P.box(-.294,.294,-.198,.293,.032,1.207,concrete);
  P.box(-.291,.291,-.197,.207,1.207,1.236,zinc);
  P.box(-.195,.195,-.129,.131,1.236,1.49,white);
  for(const sign of [-1,1]){
    const Q=P.at(0,0,0,sign===1?0:pi);
    const s=end?1.61:1.051;
    Q.tube([.105,0,1.44],[s,0,3.682+rise],.154,white,white,4);
    Q.box(.168,.192,-.131,.131,1.24,1.582,steel);
    for(let j=0;j<3;j++)Q.box(.053+j*.036,.095+j*.036,-.148,-.129,1.266+j*.082,1.307+j*.082,gun);
    Q.box(s-.123,s+.131,-.281,.281,3.522+rise,3.668+rise,nickel);
  }
}
function screen(F,left,right,north,survey){
  const lift=i=>survey?oneDecks.floor[i+1]-3.67-3.365*i:0;
  const first=lift(0);
  // The lower bank in the two views from the northwest (S1 and sl5-11)
  // is visibly deeper. Rib counts are estimated from the near corner.
  for(let i=0;i<9;i++){
    const x=-27.9+9*i;
    const u=north?(i===3?-.136:x):i===7?33.96:x;
    brace(F,north?-u:u,false,first);
  }
  for(let i=0;i<5;i++){
    const z=(i?3.155:2.806)+3.365*i+lift(i);
    const count=i?8:13,step=.188;
    for(let j=0;j<count;j++){
      const h=z+j*step;
      F.box(left,right,-1.066,-1.047,h,h+.168,glass(j%2?0xb3b6b9:0xacb1b4));
      F.box(left,right,-1.088,-.984,h+.165,h+.185,color(0xced0d0));
    }
    F.box(left,right,-1.078,-.958,z-.036,z+.005,color(0x818589));
    for(const x of [left+.054,right-.054])
      F.box(x-.034,x+.034,-1.075,-.072,z-.019,z+count*step,white);
  }
  F.box(left,right,-.372,-.005,3.326+first,3.479+first,color(0xa1a3a5));
  F.box(left,right,-1.016,-.142,3.721+first,3.874+first,color(0x888e91));
  for(let i=0;i<=18;i++){
    const x=left+.118+(right-left-.236)*i/18;
    F.box(x-.036,x+.036,-1.095,-.877,2.806+first,18.253,color(0x969b9c));
    for(let j=0;j<5;j++){
      const z=3.571+3.365*j+lift(j);
      F.box(x-.053,x+.053,-1.041,-.008,z,z+.108,white);
    }
  }
}
function venetian(F,w){
  const [[a,y],[b]]=w.coords.map(p=>storeST(toXY(p)));
  const G=F.at(a,y,0,b<a?pi:0),length=Math.abs(b-a);
  if(length<2.7)return;
  if(w.bottom>4){
    // Narrow end windows retain their existing glass and reveals.
    const W=G.at(0,0,w.bottom),h=w.top-w.bottom;
    const tone=[0x768d84,0x81958b,0x768981,0x687e75];
    const bay=Math.abs(Math.round(a*.22)+Math.floor(w.bottom*1.6));
    W.plane(.026,length-.027,-.081,.015,h-.019,glass(tone[bay%4]));
    W.box(0,length,-.145,.002,-.044,.027,nickel);
    for(let i=1;i<4;i++)W.box(length*i/4-.022,length*i/4+.022,-.119,-.074,0,h,nickel);
    W.box(.012,length-.012,-.119,-.072,h-.3,h-.27,nickel);
    if(bay%5===2){
      W.box(.067,.694,-.576,-.182,h-.671,h-.131,cream);
      W.tube([.364,-.552,h-.407],[.364,-.594,h-.407],.211,zinc,gun,10);
      W.tube([.653,-.225,h-.166],[.653,-.225,h+.264],.052,white);
    }
    return;
  }
  G.box(0,length,-.192,.029,1.181,1.26,nickel);
  G.plane(0,length,-.088,1.26,3.017,glass(0x788f7c));
  for(let i=0;i<=3;i++){
    const x=length*i/3;
    G.box(x-.022,x+.022,-.121,-.075,1.261,3.019,nickel);
  }
  G.box(0,length,-.128,-.084,2.977,3.021,zinc);
}
function southEntrance(G,F){
  const J=F.at(38.5,-134.6,.31);
  flat(J,-3.963,3.96,-1.891,.205,.038,tiled(0xc09985));
  flat(J,-3.963,3.96,-1.719,-1.407,.041,tiled(0x877371));
  flat(J,-.151,.151,-1.402,.197,.041,tiled(0x786b69));
  J.box(-3.552,3.53,-1.249,.317,2.867,3.056,gun);
  J.box(-3.551,3.553,-1.249,-1.168,2.889,3.095,enamel(0x77726d));
  J.box(-3.516,3.512,-.163,.153,2.731,2.878,zinc);
  spots(J,-3.37,3.37,-.709,2.864,5);
  track(J.at(0,.148),-3.475,3.475,-1.497,1.497,2.799);
  track(J.at(0,2.704),-3.475,3.475,-1.497,1.497,2.799);
  // Rounded outside corners visible at the left of the main sliding pair.
  J.box(-2.246,-1.492,-.381,.075,-.009,2.885,snow);
  J.box(-2.123,-1.615,-.507,-.354,-.009,2.872,snow);
  for(const x of [-2.12,-1.618])J.tube([x,-.38,0],[x,-.38,2.869],.127,snow,null,14);
  J.box(1.656,2.004,.141,.158,1.046,1.453,snow);
  J.box(1.699,1.976,.129,.141,1.21,1.384,scarlet);
  J.plane(1.669,1.984,.128,1.098,1.135,gun);
  ramp(F,28.167,34.487,-136.252,.019,.311);
  F.box(28.399,34.332,-136.899,-136.31,-.05,.159,concrete);
  F.box(28.476,34.247,-136.842,-136.39,.158,.179,color(0x685a43));
  for(let i=0;i<14;i++)leaves(F,28.667+i*.41,-136.62,.166,.351,.58+.118*Math.cos(i),i);
  oneAirlock(G,F);
}
function northEntrance(G,F){
  const N=F.at(-1.35,-116.4,.31,pi);
  flat(N,-1.929,3.216,-1.785,.088,.037,tiled(0xbd9381));
  for(const [a,b] of [[-10.314,-.818],[.778,4.301]]){
    N.box(a,b,-.395,.003,-.473,.863,color(0xafafaa));
    N.box(a,b,-.433,.027,.862,.914,zinc);
  }
  sideDoor(G,N,1.097,2.1,"s1North");
  N.box(.716,.907,-.084,.012,1.021,1.256,gun);
  N.plane(.753,.867,-.089,1.066,1.204,cream);
  N.plane(-.838,-.622,-.013,1.231,1.526,snow);
  N.plane(-.819,-.641,-.019,1.417,1.482,scarlet);
  pylon(G,F.at(1.441,-114.5,0,pi),"S1");
}
export function southOne(G,F,f){
  screen(F.at(0,-134.6),-32,48.2,false,f.oneDecks);
  screen(F.at(0,-116.4,0,pi),-48.2,32,true,f.oneDecks);
  for(const w of f.windows)if(w.kind==="dark")venetian(F,w);
  southEntrance(G,F);
  northEntrance(G,F);
  oneLiftLobby(F,f.oneLiftPair);
}
