// Light painted steel. The run visible in amap_s1_S1.jpg has an open
// underside, a square heel and intermediate posts set inside the rails.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { oneSections,oneDecks } from "./campus3dSouthOneStairPlan.js";
import { color,alloy,gun,zinc,sideDoor } from "./campus3dSouthPorch.js";

const paint=color(0xe1dfd4),web=alloy(0xbeb9ac),deck=alloy(0x978e81),trim=alloy(0xd5d0c5);
const dark=alloy(0x675f54),underside=color(0x938f84);
function rail(F,{a,b,z,h,deck}){
  const L=Math.hypot(a[0]-b[0],a[1]-b[1]),delta=h-z;
  const R=F.at(...a,z,Math.atan2(b[1]-a[1],b[0]-a[0]));
  const bar=(y,w,c)=>R.tube([0,0,y],[L,0,delta+y],w,c,null,6);
  bar(1.055,.028,paint);
  bar(.104,.022,web);
  if(!deck){
    // Two folded side plates. No opaque guard fill across the open bays.
    const A=[0,0,-.146],B=[L,0,delta-.146],C=[L,0,delta+.147],D=[0,0,.147];
    R.face(A,B,C,D,[0,-1,0],web);R.face(D,C,B,A,[0,1,0],paint);
    bar(-.136,.029,underside);bar(.128,.021,trim);
  }
  const spans=Math.max(1,Math.ceil(L/1.271));
  const count=spans*Math.max(1,Math.round(L/spans/.132));
  for(let i=0;i<count;i++){
    const w=i%(count/spans)===0?.024:.009;
    const x=i/count*L,k=delta*i/count;
    R.box(x-w,x+w,-w,w,k-.012,k+1.052,paint);
  }
}

export function drawOneEnds(m,z0,f,pushAutoDoor){
  const F=objectFrame(m,z0,[0,0],storeAngle);
  const {plates,guards,flights,posts}=oneSections(f.oneSteel,f.steelCut);
  const east=f.oneSteel==="east";
  for(const {ring,z,rise,story} of plates){
    if(rise)continue;
    const [[x,a],,[u,b]]=ring;
    F.box(x,u,a,b,z-.135,z-.021,underside);
    F.box(x,u,a,b,z-.021,z,deck);
    F.box(x-.018,x+.017,a,b,z-.182,z,web);
    F.box(u-.018,u+.018,a,b,z-.182,z,web);
    for(const t of [a,b]){
      F.box(x,u,t-.024,t+.024,z-.178,z,web);
      F.box(x,u,t-.025,t+.025,z-.187,z-.163,trim);
    }
    if(!story)continue;
    const D=F.at(east?48.598:-32.397,east?oneDecks.eastDoor:oneDecks.westDoor,
      z,(east?1:-1)*Math.PI/2);
    sideDoor({pushAutoDoor},D,1.14,2.15,"s1Stair");
    D.box(-.625,.625,-.109,.009,2.151,2.196,web);
    D.box(-.307,.307,-.133,-.042,2.283,2.368,gun);
    D.plane(-.268,.268,-.136,2.294,2.36,paint);
    if(east)for(const y of [a+.339,b-.339]){
      F.tube([x+.127,y,z-1.014],[u-.13,y,z-.161],.06,web,null,4);
    }
  }
  for(const {a,x,u,z,going,n,rise} of flights){
    for(let j=0;j<n;j++){
      const t=a+j*going,k=t+going,h=z+(j+1)*rise;
      F.box(x,u,Math.min(t,k)-.009,Math.max(t,k)+.009,h-.044,h,deck);
      F.box(x,u,t-.017,t+.017,h-.064,h+.003,trim);
      F.box(x+.059,u-.059,t-.019,t+.019,h-.067,h-.048,dark);
    }
  }
  for(const g of guards)rail(F,g);
  for(const {x,t,z} of posts){
    F.box(x-.047,x+.047,t-.053,t+.053,-.098,z,paint);
    F.box(x-.108,x+.108,t-.12,t+.12,-.12,.224,underside);
    F.box(x-.106,x+.106,t-.118,t+.118,.221,.265,zinc);
  }
}
