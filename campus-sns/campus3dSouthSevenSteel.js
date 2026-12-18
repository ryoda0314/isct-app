// Visible stair and guards use the same deck outlines and riser heights as
// sevenSteelWalk. Thin perforated infill is separate from the load-bearing
// channels, the round handrail and the treads.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { sevenSteelSections,sevenStair } from "./campus3dSouthSevenSteelPlan.js";
import { laboratorySections } from "./campus3dSouthLabOnePlan.js";
import { drawOneEnds } from "./campus3dSouthOneStair.js";
import { color,alloy,enamel,gun,zinc,sideDoor } from "./campus3dSouthPorch.js";

const metal=alloy(0x453936),skin=alloy(0x66554b),web=color(0x463c39);
const deck=color(0x67605a),flange=alloy(0x52413c),lip=alloy(0x9c9286);
const down=[0,0,-1],up=[0,0,1];
function guard(F,g,screen){
  const {a,b,z,h,deck}=g;
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
  const P=F.at(...a,z,Math.atan2(dy,dx)),k=h-z;
  const pos=(t,d)=>[L*t,0,d+k*t];
  const seg=(d,r,col)=>P.tube(pos(0,d),pos(1,d),r,col,null,6);
  seg(1.111,.027,skin);
  const band=(d,w,col)=>{
    const a=pos(0,d),b=pos(1,d),c=pos(1,d+w),e=pos(0,d+w);
    P.face(a,b,c,e,[0,-1,0],col);
    P.face(e,c,b,a,[0,1,0],col);
  };
  band(.164,.786,screen||web);
  band(.133,.048,web);
  band(.94,.049,skin);
  if(!deck)band(-.166,.283,flange);
  const n=Math.ceil(L/.735);
  for(let j=0;j<n;j++){
    const u=L*j/n,v=k*j/n;
    P.box(u-.019,u+.019,-.021,.021,v-.03,v+1.118,metal);
  }
}
function platform(m,F,ring,z,thick){
  const at=(i,h)=>F.pt([...ring[i],h]);
  for(let j=2;j<ring.length;j++){
    for(const i of [0,j-1,j])m.vert(...at(i,z),up,deck);
    for(const i of [0,j,j-1])m.vert(...at(i,z-thick),down,web);
  }
  ring.forEach(([x,y],i)=>{
    const [a,b]=ring[(i+1)%ring.length];
    F.line(x,y,a,b,z-thick,z,.035,metal);
    F.line(x,y,a,b,z-thick-.012,z-thick+.017,.06,flange);
  });
}
export function exteriorStair(m,z0,f,look,pushAutoDoor){
  if(f.oneSteel)return drawOneEnds(m,z0,f,pushAutoDoor);
  const F=objectFrame(m,z0,[0,0],storeAngle);
  const {plates,guards,flights,posts}=f.labSteel?laboratorySections(f.steelCut):sevenSteelSections(f.steelCut);
  for(const {ring,z,rise,story} of plates){
    if(rise)continue;
    platform(m,F,ring,z,story===0?.356:.166);
    if(story===null||f.labSteel)continue;
    const D=F.at(-21.807,sevenStair.door,z,-Math.PI/2);
    sideDoor({pushAutoDoor},D,1.141,2.135,"s7Stair");
    D.box(-.691,.691,-.228,.016,2.16,2.218,skin);
    D.box(.656,.899,-.119,.008,1.267,1.52,gun);
    D.plane(.675,.884,-.123,1.291,1.496,enamel(0xd6cdbb));
  }
  for(const {a,x,u,z,going,n,rise} of flights){
    for(let i=0;i<n;i++){
      const t=a+i*going,h=z+(i+1)*rise,y=t+going;
      F.box(x,u,Math.min(t,y),Math.max(t,y),h-.061,h,deck);
      F.box(x,u,t-.018,t+.018,h-.033,h+.004,lip);
    }
  }
  for(const g of guards)guard(F,g,look.perforated);
  for(const {x,t,z} of posts){
    F.box(x-.058,x+.058,t-.061,t+.061,-.318,z,web);
    F.box(x-.127,x+.127,t-.118,t+.118,-.315,.172,color(0x83807b));
    F.box(x-.098,x+.098,t-.088,t+.088,.172,.204,zinc);
  }
}
