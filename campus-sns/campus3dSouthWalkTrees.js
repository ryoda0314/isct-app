// IMG_1138.MOV 15.752 / 16.735 / 19.540 / 21.660 and IMG_1392.MOV
// 11.823–13.200. Lower crowns only. Plan offsets in metres (along the
// avenue northward, then towards the road), height from local paving.
// The envelope comes from 09LD4666-lp. Forks and twig ends are inferred.
import { storeXY } from "./campus3dSouthStorePlan.js";
import { avenueBed } from "./campus3dSouthWalk.js";

const sprays={
  "s4av-ginkgo-11":[[.08,-1.73,4.69,.82],[1.42,.36,5.19,.96],[-1.51,-.11,7.07,1.14],[.99,-1.09,7.02,.75]],
  "s4av-ginkgo-19":[[-1.71,-2.23,5.97,1.03],[-1.69,.91,5.87,.91],[-.88,-.65,4.92,.68],[2.99,-.3,6.9,1.02]],
  "s4av-ginkgo-18":[[-1.62,-.64,5.57,.93],[-.84,-.75,4.27,.49],[-.03,.85,5.4,.56]],
  "s4av-ginkgo-17":[[1.53,-1.8,5.99,1.12],[-1.38,-.92,5.11,.94],[1.71,1.22,5.39,.92],[.63,.19,4.04,.52]],
  // Opposite pavement. Split broad groups of returns into loose sprays.
  "s4av-ginkgo-27":[[-1.93,-.18,5.49,.96],[-.71,1.,5.92,1.19],[2.91,2.19,6.17,.74]],
  "s4av-ginkgo-28":[[-.71,-1.57,6.06,1.11],[1.06,.74,5.25,1.08],
    [-.81,.87,4.67,.88],[2.28,.31,5.32,.81]],
  "s4av-ginkgo-29":[[-2.29,.09,5.34,.95],[-.99,-.17,5.82,1.24],[1.02,-1.24,6.55,1.05]],
};

// IMG_1138.MOV, 29.630, 30.134 and 30.434: four small tufts along the
// exposed face. The tips are measured from the root; the stubs are inferred.
const buds=[[-.477,.13,.28,.142],[-.381,-.322,.81,.169],
  [-.487,-.081,1.112,.136],[-.409,-.281,2.135,.207]];
export function lowerGinkgo(m,t,root,top,bough,foliage,branch) {
  const [x,y,g]=root;
  const at=(a,o,h)=>{
    const [u,v]=storeXY(o,a);
    return [x+u,y+v,g+h];
  };
  for(const [a,o,z,r] of sprays[t.workshopTree]||[]){
    const h=z-.62-r*.76, k=h/(top[2]-g);
    const joint=[x+(top[0]-x)*k,y+(top[1]-y)*k,g+h];
    const elbow=at(a*.66+o*.12,o*.66-a*.12,h+.64);
    const end=at(a,o,z);
    const fork=at(a*.88-o*.26,o*.88+a*.24,z+.226);
    m.part(branch);
    bough(m,[joint,elbow,end],[r*.106,r*.061,.011],t.bark,6);
    bough(m,[elbow,fork],[r*.047,.009],t.bark,4);
    foliage(m,end,r,r*.81,t,13,elbow);
    foliage(m,fork,r*.77,r*.74,t,9,elbow);
  }
  if(t.workshopTree==="s4av-ginkgo-11") {
    const fresh={...t,leafShade:1.61};
    for(const [a,o,z,r] of buds) {
      const heel=at(.54*a,.54*o,z-.083), knuckle=at(.91*a,.91*o,z-.048);
      const tip=at(a,o,z);
      bough(m,[heel,knuckle,tip],[.043,.029,.007],t.bark,5);
      foliage(m,tip,r,r*.84,fresh,18,knuckle);
    }
  }
}

// The near lip catches a cluster of loose fans. The random seed is
// independent of crown growth and the scatter on the adjacent pavement.
export function bedFans(inst, grate, base, trunk, rnd) {
  const {point,mid,left,right,hl,hx,hy,inside} = avenueBed(grate,base);
  const dx=grate[1]-mid;
  const drop = (x,y,z) => {
    const [p,h]=point(x,y,z);
    const w=.045+.033*rnd();
    inst.add("fallenFan",[...p,h+.002*rnd()],Math.PI*2*rnd(),.09*(rnd()-.5),.11*(rnd()-.5),
      w,w,w,.84+.16*rnd(),rnd(),"litter");
  };
  for(let i=0;i<332;i++) {
    const x=hx*(2*rnd()-1), y=hy*(2*rnd()-1);
    if (!inside(x,y,.036) || Math.hypot(x-dx,y)<trunk*1.09) continue;
    drop(x,y,.021);
  }
  for(let i=0;i<24;i++){
    if(i%3===0) {
      const x=left+.07+(right-left-.14)*rnd();
      drop(x,(hy+.073+rnd()*(hl-hy-.14))*(i%2?1:-1),.029);
    } else {
      drop(left+.075+.39*rnd(),(rnd()-.5)*2.28,.029);
    }
  }
}

// Bright fragments followed in at least four of six frames. Discard
// the uncertain one next to the sign footing. Use the rest as a sample
// of the scatter, not a census of the litter or an evergreen decal.
const fragments=[
  [102.36,-166.96],[102.25,-167.37],[101.74,-167.28],[101.42,-168.14],
  [101.40,-167.80],[103.12,-168.13],[102.94,-167.97],[102.65,-166.74],
  [102.58,-167.50],[102.47,-167.93],[102.38,-166.42],[102.29,-167.59],
  [101.37,-167.25],[100.51,-167.80],[103.33,-167.35],[102.98,-166.84],
  [102.88,-167.81],[102.33,-165.57],[99.78,-166.89],
];
export function landingFans(inst,ground,rnd){
  for(const [s,t] of fragments){
    const p=storeXY(s,t),z=ground(p);
    if(!Number.isFinite(z))continue;
    const size=.046+.034*rnd();
    inst.add("fallenFan",[...p,z+.009],Math.PI*2*rnd(),.11*(rnd()-.5),.164*(rnd()-.5),
      size,size,size,.82+.18*rnd(),rnd(),"litter");
  }
}
