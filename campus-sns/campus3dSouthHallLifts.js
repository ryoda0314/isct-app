// Ground-floor lobbies on the two sides of the link. SSC photos
// amap_s7_s7ev1/2.jpg and amap_s8_s8ev1/2.jpg show paired stainless
// leaves, different jambs and a pair of diagonal lamps at South 8.
import { tiled,alloy,enamel,steel,gun,lit,nickel,flat,snow } from "./campus3dSouthPorch.js";
import { toXY } from "./campusCoordinates.js";
import { storeST } from "./campus3dSouthStorePlan.js";
const pi=Math.PI,stone=tiled(0x94795d),beige=tiled(0xd3c7ac);
const kick=alloy(0x695e53),cast=enamel(0x524c46),bronze=alloy(0x91806d);

function carOpening(R,tone,fromLeft,seven,hall){
  const top=2.12;
  const out=-hall;
  for(const s of [-1,1]){
    const x=s*.498;
    R.box(x-.048,x+.048,out+.013,.039,.007,top,nickel);
    R.box(x-.045,x+.045,out-.008,out+.028,.008,top,seven?steel:bronze);
    R.box(x-.038,x+.038,out-.01,out+.034,.002,.165,kick);
  }
  R.box(-.542,.542,out-.013,.036,2.102,2.192,steel);
  R.box(-.546,.546,out-.01,.018,.003,.019,nickel);
  R.box(-.547,.547,out,.052,2.195,2.982,tone);
  R.box(-.236,.239,out-.044,out,2.218,2.334,gun);
  R.plane(-.027,.025,out-.048,2.233,2.311,lit);
  const x=fromLeft ? .703 : -.703;
  R.box(x-.069,x+.069,out-.014,out+.029,.913,1.433,seven?steel:bronze);
  R.plane(x-.053,x+.053,out-.015,1.026,1.265,cast);
  if(seven){
    R.box(x-.161,x+.163,out-.009,out+.026,1.658,1.827,snow);
    for(let i=0;i<3;i++)R.plane(x-.134,x+.112,out-.011,1.692+i*.042,1.699+i*.042,gun);
  }else{
    // Dark inset in front of each threshold, divided into six tiles.
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const a=-.498+i*.333,t=out-.071-(j+1)*.323;
      flat(R,a,a+.326,t,t+.318,.016,tiled(0x766f66));
    }
  }
}
function jamb(R,a,b,tone,hall){
  if(b-a<.004)return;
  R.box(a,b,-hall,.018,.009,2.994,tone);
  R.box(a,b,-hall-.006,-hall+.008,.011,.119,kick);
}
export function liftAisle(F,lifts,seven){
  if(lifts?.length!==2)return;
  const R=F.at(0,0,seven?.06:.03);
  const wall=seven?stone:beige;
  for(const it of lifts){
    const ends=it.coords.slice(0,2).map(p=>storeST(toXY(p)));
    const x=(ends[0][0]+ends[1][0])/2,t=(ends[0][1]+ends[1][1])/2;
    const E=R.at(x,t,0,-pi/2);
    const half=seven?1.096:1.146;
    jamb(E,-half,-.545,wall,it.hall);
    jamb(E,.545,half,wall,it.hall);
    carOpening(E,wall,it.hallOffset>0,seven,it.hall);
    E.box(-half,half,-it.hall-.017,-it.hall+.008,2.861,2.993,kick);
  }
  if(seven){
    // The 1.5 m cross corridor continues on both sides. Do not cap its
    // mouth with low skirting or a full-height return.
    const W=R.at(-5.311,-155.407,0,pi/2);
    jamb(W,0,7.694,stone,.019);
    const end=R.at(-4.202,-147.693);
    jamb(end,0,2.591,stone,.015);
    end.box(.23,2.346,-.037,-.014,.925,2.158,bronze);
    end.plane(.268,2.317,-.044,.969,2.115,enamel(0x4d4c48));
    for(let i=0;i<4;i++)end.plane(.431+i*.438,.79+i*.438,-.048,1.211,1.928,enamel(0xc8c4b5));
    R.box(-5.298,-1.642,-155.428,-147.691,2.934,2.972,enamel(0xa49b8d));
    for(const y of [-154.078,-151.332,-148.819]){
      R.box(-3.675,-3.089,y-.286,y+.286,2.871,2.943,gun);
      R.box(-3.632,-3.131,y-.249,y+.251,2.862,2.896,lit);
    }
    flat(R,-5.291,3.004,-157.021,-155.401,.007,tiled(0x9b7755));
    flat(R,-5.282,-1.654,-155.421,-147.696,.013,tiled(0x9d7958));
    R.box(-5.33,3.065,-157.016,-155.426,2.919,2.976,enamel(0xa49983));
    // In the lounge photograph the lift core turns into a light panel
    // with a glazed inset. It is on the far side of the cross corridor.
    const turn=R.at(1.55,-155.588);
    turn.box(0,4.584,-.008,.01,.007,2.989,enamel(0xe0dbca));
    turn.box(.348,1.396,-.023,-.007,.01,2.175,bronze);
    turn.plane(.395,1.347,-.026,.028,2.128,enamel(0x8c857b));
    turn.plane(.453,1.278,-.03,1.069,2.026,enamel(0x575752));
    turn.plane(.472,1.254,-.032,1.19,1.851,enamel(0xd3cbb8));
    turn.box(.429,.603,-.068,-.029,.975,1.002,steel);
    const west=R.at(-7.55,-155.588);
    west.box(0,2.22,-.009,.019,.009,2.986,stone);
    for(const x of [-5.391,3.092]){
      R.box(x-.125,x+.112,-157.072,-156.903,.012,2.986,stone);
    }
    for(const x of [-5.346,-1.576]){
      R.box(x-.063,x+.065,-155.601,-155.282,.012,2.985,stone);
    }
    for(const x of [-5.074,-2.072,.93,3.927]){
      R.box(x-.214,x+.215,-156.584,-156.054,2.878,2.923,gun);
      R.box(x-.181,x+.182,-156.553,-156.105,2.868,2.888,lit);
    }
    R.box(-1.641,1.536,-155.644,-155.56,2.832,2.979,stone);
    for(const [a,b] of [[-1.632,-.735],[.806,1.49]]){
      R.box(a,b,-155.621,-155.573,.02,2.853,stone);
    }
  }else{
    const W=R.at(7.881,-183.623,0,pi/2);
    jamb(W,0,7.603,beige,.024);
    flat(R,7.89,10.52,-183.712,-178.894,.008,tiled(0xb08d7e));
    R.box(7.885,10.531,-183.664,-178.902,2.932,2.956,enamel(0xb8b8b3));
    for(const t of [-182.358,-180.037]){
      const P=R.at(9.17,t,0,t< -181?.477:-.477);
      P.box(-.071,.071,-.649,.649,2.888,2.935,gun);
      P.box(-.053,.053,-.635,.635,2.88,2.894,lit);
    }
  }
}
