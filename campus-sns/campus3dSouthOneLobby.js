// Ground floor. s1AED1 and ec5a67f8… show the cabinet between a stand
// and a short box at right angles to the two sliding doors. s1ev1-1
// and s1ev2-1 both show the call plate to the left of the centre seam.
import { toXY } from "./campusCoordinates.js";
import { storeST } from "./campus3dSouthStorePlan.js";
import { alloy, enamel, tiled, cream, gun, steel, nickel, scarlet,
  zinc, flat, aed, lit, spots } from "./campus3dSouthPorch.js";

const paper=enamel(0xe9e5d9),rim=alloy(0x797974),slab=tiled(0x86604e);
const plaster=enamel(0xcecac0),blue=enamel(0x4879a6),bead=alloy(0x3c3934);

export function oneAirlock(G,F){
  const T=F.at(38.5,-134.445,.31);
  // Dark L along the inner edge of the threshold, visible behind the pier.
  flat(T,-3.415,3.416,.048,2.493,.017,slab);
  flat(T,-3.409,1.049,1.333,1.633,.021,tiled(0x55453c));
  flat(T,.747,1.049,.05,1.331,.021,tiled(0x55453c));
  const R=F.at(41.61,-133.05,.31,-Math.PI/2);
  aed(G,R);
  // The two narrow uprights and horizontal courses continue past the AED.
  R.box(-1.085,1.322,.237,.299,.006,3.018,tiled(0xac916a));
  // Short tiled returns on the cabinet end. Stop before the sliding
  // leaves. The brick-lined recess is visible through the outer pane.
  for(const x of [-1.09,1.318]){
    R.box(x-.036,x+.036,-.961,.244,.009,2.974,tiled(0xb19876));
    for(let j=1;j<16;j++)R.box(x-.038,x+.038,-.96,.225,j*.186,j*.186+.009,enamel(0x877057));
  }
  for(const x of [-.463,.85])R.box(x-.036,x+.037,.169,.259,.007,3.019,rim);
  for(let j=1;j<16;j++)R.plane(-1.08,1.308,.233,j*.186,j*.186+.01,enamel(0x6b5943));
  R.box(-1.054,-.673,-.123,.192,.002,.102,gun);
  R.tube([-.864,.044,.103],[-.864,.044,.756],.021,nickel);
  R.box(-.99,-.742,-.013,.079,.486,.788,paper);
  R.plane(-.957,-.782,-.017,.717,.751,blue);
  R.box(.814,1.214,-.125,.229,.004,.729,cream);
  R.box(.815,1.214,-.13,.229,.709,.737,nickel);
  R.plane(.884,1.139,-.134,.621,.673,steel);
  R.box(.863,1.194,-.135,.181,.003,.069,rim);
  // Registration of both glass tracks is independent of the moving leaves.
  for(const side of [-3.432,3.431]){
    T.box(side-.045,side+.045,.022,2.523,.001,.108,gun);
    T.box(side-.038,side+.038,.022,2.523,2.701,2.792,nickel);
  }
}

function stainless(F,wall,hall,first){
  for(const side of [-1,1]){
    const X=side*.475;
    const a=side===1?.506:-1.51,b=side===1?1.493:-.506;
    F.box(a,b,-hall,.024,.01,3.047,wall);
    F.box(a,b,-hall-.006,-hall+.006,.006,.076,rim);
    F.box(X-.025,X+.025,-hall-.014,.015,.006,2.137,rim);
    F.box(X-.021,X+.021,-hall-.022,-hall-.013,.009,2.144,nickel);
    F.box(X-.031,X+.031,-hall-.01,.011,2.127,2.167,steel);
  }
  F.box(-.511,.511,-hall,.025,2.164,3.044,wall);
  F.box(-.503,.503,-hall-.014,.023,2.10,2.164,gun);
  F.box(-.505,.505,-hall-.023,-hall-.014,2.113,2.162,nickel);
  F.box(-.498,.498,-hall-.021,.025,.003,.012,steel);
  for(const t of [.052,.098,.139])F.box(-.449,.449,-t-.006,-t,.011,.015,bead);
  // The low buttons on EV1 and the arrow panels on the two hall stations
  // are drawn by the lift. Keep paper signs clear of the clickable faces.
  const h=first?1.57:1.48;
  F.box(-1.223,-.821,-hall-.009,-hall+.011,h-.208,h,paper);
  F.plane(-1.186,-.855,-hall-.012,h-.058,h-.032,scarlet);
  for(let j=0;j<3;j++)F.plane(-1.184,-.855+j*.03,-hall-.011,h-.105-j*.031,h-.096-j*.031,zinc);
  if(!first){
    F.box(-.764,-.589,-hall-.012,-hall+.016,.918,1.663,bead);
    F.plane(-.747,-.606,-hall-.014,.929,1.293,steel);
    F.plane(-.704,-.647,-hall-.014,1.486,1.503,lit);
    F.plane(-.700,-.648,-hall-.014,1.399,1.416,scarlet);
  }
}
export function oneLiftLobby(F,pair){
  if(pair?.length!==2)return;
  for(const it of pair){
    const [a,b]=it.coords.slice(0,2).map(p=>storeST(toXY(p)));
    const x=(a[0]+b[0])*.5,y=(a[1]+b[1])*.5;
    const R=F.at(x,y,.31,Math.atan2(b[1]-a[1],b[0]-a[0]));
    stainless(R,plaster,it.hall,it.southLanding==="s1-east");
    spots(R,-.772,.772,-.978,3.007,2);
    flat(R,-1.47,1.47,-.401,-it.hall,.014,tiled(0x857d71));
    if(it.southLanding==="s1-west"){
      // The blue noticeboard left of EV2 stays on the solid reveal.
      R.box(-1.479,-.879,-it.hall-.017,-it.hall+.002,.014,2.139,blue);
      R.box(-.887,-.852,-it.hall-.026,-it.hall+.003,.008,2.171,nickel);
      R.box(-1.026,-.816,-it.hall-.034,-it.hall-.01,1.369,1.51,paper);
      R.plane(-1.013,-.829,-it.hall-.035,1.446,1.468,scarlet);
    }
  }
}
