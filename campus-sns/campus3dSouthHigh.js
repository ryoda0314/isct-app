// S7/S8 opposed porches, the level-five link, and S9 at the end of
// the lane. Door and stair positions are from the existing 1:1 floors.
import { liftWall } from "./campus3dSouthLounge.js";
import { s7AED } from "./campus3dSouthLoungePlan.js";
import { s8Gate } from "./campus3dSouthDistrictPlan.js";
import { nineLanding } from "./campus3dSouthNineLobby.js";
import { toXY } from "./campusCoordinates.js";
import { storeST } from "./campus3dSouthStorePlan.js";
import { color,enamel,tiled,alloy,glass,steel,cream,nickel,zinc,snow,gun,scarlet,
  rubber,slate,aqua,navy,lit,flat,track,label,spots,mat,planter,aed,sideDoor } from "./campus3dSouthPorch.js";

const pi=Math.PI,umber=enamel(0x594a40),grey=tiled(0xb3ac99);
const darkGrey=color(0x646765),warmGrey=color(0xb7b1a8);
// Fan the light across a slatted soffit. The baffles are actual strips
// so that their silhouette remains legible from both ends of the road.
function soffit(F,a,b,d,z,count){
  F.box(a,b,-d,.076,z,z+.143,enamel(0x443a34));
  for(let i=0;i<count;i++){
    const y=-d*(i+.5)/count;
    F.box(a,b,y-.021,y+.009,z-.029,z+.003,umber);
  }
  F.box(a,b,-d-.058,-d,z-.044,z+.143,steel);
}
function cheek(F,x,y,h,shade){
  F.box(x-.095,x+.101,y,.103,-.046,h,shade);
  F.box(x-.101,x+.108,y-.009,.106,-.009,.129,gun);
}
function seven(G,F){
  const P=F.at(-1.5,-164.25,.06);
  flat(P,-3.866,4.557,-2.868,.117,.016,tiled(0xcbaa87));
  flat(P,-3.753,4.489,-2.982,-2.867,.017,tiled(0x928274));
  mat(P,-.668,.667,-1.024,.028,.017,enamel(0x387863));
  cheek(P,-3.84,-1.514,3.236,tiled(0xe1d0a1));
  cheek(P,4.553,-1.514,3.236,grey);
  soffit(P,-4.184,4.871,2.797,2.916,33);
  P.box(-4.18,4.87,-2.803,-1.5,3.051,3.368,steel);
  spots(P,-3.799,4.516,-2.164,2.878,5);
  spots(P,-3.799,4.516,-.735,2.878,5);
  P.box(-3.819,4.527,-.061,.102,2.783,2.929,gun);
  track(P,-3.776,4.5,-1.098,1.095,2.798);
  for(let i=0;i<3;i++)planter(P,2.84+i*.541,-.42,.426+.029*i,i);
  const S=F.at(2.273,-165.719,.064);
  S.box(-.455,.456,-.095,.088,-.038,1.563,alloy(0x97958e));
  S.box(-.462,.46,-.101,.09,.018,.432,slate);
  S.box(-.459,.461,-.098,.096,1.471,1.638,navy);
  S.plane(-.454,-.279,-.102,1.478,1.632,aqua);
  label({...G,F:S.at(0,-.1)},"S7",-.226,1.517,.083,snow);
  for(let i=0;i<4;i++)S.plane(.168-i*.08,.224-i*.08,-.106,.256,.268,cream);
  for(let i=0;i<3;i++){
    const y=-.76-i*.072;
    P.box(-3.72,-3.706,y-.36,y+.246,1.256+i*.193,1.364+i*.193,gun);
  }
  if(G.inside){
    liftWall(F);
    aed(G,F.at(...s7AED,.06));
  }
}
function warning(G,F){
  F.box(-.275,.275,-.161,.164,.085,.901,enamel(0xf1ba4d));
  F.box(-.299,.299,-.203,.204,.023,.134,enamel(0xe0ad4c));
  F.plane(-.246,.246,-.169,.235,.875,snow);
  F.plane(-.222,.222,-.175,.266,.741,aqua);
  F.plane(-.175,.175,-.178,.765,.831,scarlet);
  for(let i=0;i<4;i++)F.plane(-.18,.174,-.184,.331+i*.047,.346+i*.047,snow);
  // Roundel and diagonal, inset on the blue field.
  F.tube([0,-.182,.603],[0,-.186,.603],.104,snow,snow,12);
  F.tube([-.068,-.19,.536],[.068,-.19,.672],.017,scarlet,null,5);
}
function eight(G,F){
  const P=F.at(24.1,-172.25,.03,pi);
  flat(P,-3.812,3.807,-2.53,2.42,.015,tiled(0xb79080));
  flat(P,-3.799,3.782,-2.92,-2.531,.014,tiled(0xa5998f));
  cheek(P,-3.74,-1.22,3.18,tiled(0xbfb3a6));
  cheek(P,3.74,-1.22,3.18,tiled(0xbfb3a6));
  soffit(P,-3.963,3.957,2.493,2.936,23);
  spots(P,-3.491,3.494,-1.77,2.905,4);
  P.box(-3.717,3.715,-.073,.086,2.843,2.962,gun);
  for(const y of [0,2.4]){
    track(P.at(0,y),-3.692,3.687,-.896,.898,2.896);
    for(const [a,b] of [[-3.67,-.92],[.92,3.67]])P.box(a,b,y-.079,y-.049,.896,.935,zinc);
  }
  mat(P,-1.278,1.286,.342,2.25,.019,slate);
  warning(G,P.at(-3.157,-1.189));
  warning(G,P.at(3.273,-1.093));
  aed(G,F.at(27.098,-175.3,.03,-pi*.5));
}
function roundEnd(F,f,west){
  const pts=f.coords.map(p=>storeST(toXY(p)));
  // Follow each survey chord, including the much longer north return
  // on the perforated end. Preserve the original curved glass behind.
  const metal=west?warmGrey:alloy(0xc9c9c0);
  for(let j=0;j<pts.length-1;j++){
    const [x,y]=pts[j],[s,t]=pts[j+1],l=Math.hypot(s-x,t-y);
    const P=F.at(x,y,0,Math.atan2(t-y,s-x));
    const n=Math.round(l/(west?2.03:1.65))||1;
    const gate=west&&f.westGate&&j===3;
    for(let i=0;i<n;i++){
      const u=l*i/n;
      P.box(u-.033,u+.034,-.066,.009,gate&&i===0?2.426:.143,33.064,metal);
    }
    for(let i=1;i<9;i++){
      const z=i===8?32.94:.03+4.08*i;
      P.box(0,l,-.106,.005,z-.096,z+.04,west?darkGrey:metal);
      if(west&&(!gate||i>1))P.box(0,l,-.074,.005,z-2.018,z-1.99,darkGrey);
    }
    if(west){
      const panels=gate?[[0,.151],[2.205,l]]:[[0,l]];
      for(const [a,b] of panels){
        P.box(a,b,-.042,.053,.028,.203,darkGrey);
        P.plane(a,b,-.054,.204,2.419,glass(0x8e8985));
      }
    }
    else if(j!==0&&j<pts.length-2){
      P.plane(.029,l-.028,-.039,.256,32.933,glass(0x627977));
      P.box(0,l,-.069,.006,.087,.301,steel);
    }
  }
}
function bridge(F){
  for(const [x,t,angle] of [[3.202,-171.05,pi/2],[-.102,-165.75,-pi/2]]){
    const J=F.at(x,t,0,angle);
    J.box(.003,5.297,-.071,.014,15.912,16.213,warmGrey);
    J.box(.009,5.293,-.079,.003,19.366,19.57,steel);
    for(const u of [.95,3.359])J.box(u-.071,u+1.062,-.121,.022,17.269,17.348,gun);
    for(const u of [.203,5.08])J.box(u,u+.053,-.059,.036,15.94,19.333,darkGrey);
  }
}
export function highCampus(G,F,f){
  switch(f.southDistrict){
    case "s7":return seven(G,F);
    case "s8":{
      if(f.westGate)westAccess(G,F);
      return eight(G,F);
    }
    case "s8-end-w":return roundEnd(F,f,true);
    case "s8-end-e":return roundEnd(F,f,false);
    case "s8-bridge":return bridge(F);
    case "s9":return nine(G,F,f);
  }
}

function nine(G,F,f){
  const P=F.at(40.35,-215.48,.32);
  flat(P,-2.321,1.936,-1.61,.073,.017,tiled(0xb09981));
  mat(P,-.612,.586,-1.091,-.624,.017,enamel(0x716962));
  mat(P,-1.036,1.043,.266,2.562,.017,slate);
  cheek(P,-1.864,-1.361,2.985,tiled(0xe5ded1));
  cheek(P,1.879,-.323,2.994,tiled(0xd9d3c7));
  P.box(-2.342,2.115,-1.524,.225,2.869,3.03,gun);
  P.box(-1.903,1.933,-.064,.103,2.786,2.921,nickel);
  spots(P,-1.885,1.738,-.845,2.855,3);
  track(P,-1.818,1.855,-.946,1.049,2.793);
  const J=P.at(-1.751,-1.043,0,Math.PI/2);
  J.box(-.163,.143,-.046,.037,1.115,1.421,gun);
  J.plane(-.14,.112,-.051,1.132,1.395,steel);
  J.box(-.209,.184,-.019,.018,1.548,1.731,scarlet);
  for(const z of [1.592,1.658])J.plane(-.157,.126,-.025,z,z+.015,snow);
  if(G.inside)nineLanding(G,F);
  // Keep both views of the actual flights open. Match the datum of
  // every existing transom, including the spandrel at the top flight.
  for(const w of f.windows){
    if(w.kind!=="glass"||!w.rows)continue;
    const [[a,b],[c,d]]=w.coords.map(p=>storeST(toXY(p)));
    const L=Math.hypot(c-a,d-b),J=F.at(a,b,0,Math.atan2(d-b,c-a));
    for(const z of [w.bottom,...w.rows]){
      J.box(-.131,L+.119,-.149,-.013,z-.072,z+.068,alloy(0x474b48));
      J.box(-.131,L+.119,-.154,-.073,z+.067,z+.087,steel);
    }
    for(let i=0;i<=3;i++){
      const u=L*i/3;
      J.box(u-.027,u+.027,-.104,-.042,w.bottom,w.top,gun);
    }
  }
  const S=F.at(44.342,-215.813,1.721);
  label({...G,F:S},"S9",-.523,0,.51,aqua);
}

function westAccess(G,F){
  const {x,y,angle,width}=s8Gate;
  const P=F.at(x,y,.03,angle);
  P.box(-1.137,1.137,-.101,.187,2.329,2.484,zinc);
  sideDoor(G,P,width,2.352,"s8Screen",.5);
  const W=F.at(-5.594,-184.751,.03,-pi/2);
  flat(W,-1.152,1.797,-2.036,.114,.019,tiled(0xa4907c));
  mat(W,-.911,.901,-.893,-.138,.021,gun);
  sideDoor(G,W,1.676,2.15,"s8Pair",.5);
  W.box(-1.108,1.303,-2.117,.058,2.541,2.746,enamel(0xb6b0a6));
  W.box(-.297,.307,-1.345,-1.072,2.523,2.54,lit);
  for(const u of [-.876,.867])W.box(u-.036,u+.037,-.115,.06,.051,2.279,snow);
  W.plane(-1.173,-.898,-.104,.896,1.218,snow);
  W.plane(-1.147,-.924,-.109,1.063,1.156,scarlet);
  W.box(.958,1.059,-.136,-.057,1.024,1.269,nickel);
}

