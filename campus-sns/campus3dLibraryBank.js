// 緑の丘。西は刈込みの山の上に草の斜面。東は湾曲した低木の
// 裾と高い列の間をあけ、三角の天窓に沿ってもう一度折り返す。
import { crest,boxBeds } from "./campus3dLibraryCrest.js";
import { cedarBed } from "./campus3dLibraryCedarBed.js";
import { cedarGuard } from "./campus3dLibraryCedarGuard.js";
import { eastLane } from "./campus3dLibraryEastLane.js";
import { objectFrame } from "./campus3dJoinery.js";
import { stacks as H } from "./campus3dLibraryGrid.js";
import { vaultHeight, spring, ridge, wallFace } from "./campus3dLibraryVaultShape.js";
import { skyEdge } from "./campus3dLibraryLanternPlan.js";
import { westToe,toe,verge } from "./campus3dLibraryBankPlan.js";
import { looseBarrier } from "./campus3dLibraryBarrier.js";
import { ledge,gardenSlot,bedUnder,stairToe } from "./campus3dLibraryShore.js";
import { crown,foliage } from "./campus3dLibraryBrush.js";

const lawn=foliage(4),low=foliage(2);
const clip=v=>Math.max(0,Math.min(1,v));

function mat(g,ground,west) {
  const left=west?-5.086:6.693,right=west?.278:32.7;
  const count=west?11:43,depth=west?26:21;
  const front=x=>west?12.799:verge(toe,x)+.55;
  const back=x=>west?30.414+Math.min(0,x+1.418)*1.34:
    verge([[6.68,30.491],[12,33.842],[24,38.713],[26.74,39.277],[29,32.81],[32.7,31.18]],x);
  function row(i){
    const x=left+(right-left)*i/count;
    const a=front(x),b=back(x);
    return Array.from({length:depth+1},(_,j)=>{
      const y=a+(b-a)*j/depth,top=ground(x,y);
      // The turf borders the masonry steps and closes the joint all
      // the way along the two rebates. Elevations are off the DEM.
      const course=y<22.18?3.16*clip((y-12.87)/9.386):
        3.16+2.356*clip((y-23.782)/6.983);
      const front=clip(j/4)*clip((depth-j)/2);
      const raw=top+.037+(.068+.054*Math.cos(x*1.426+y*.654))*front;
      const cap=west?course-.161+.173*front:course-.056-.151*(x-left);
      const t=west?1:clip(1-(x-left)/4.387);
      const z=raw+Math.max(0,cap-raw)*t;
      return [x,y,z];
    });
  }
  let a=row(0);
  for(let i=1;i<=count;i++){
    const b=row(i);
    for(let j=0;j<depth;j++){
      const points=[a[j],b[j],b[j+1],a[j+1]];
      if(!west && points.some(p=>skyEdge(p[0],p[1])<.12))continue;
      g.face(...points,[.063,-.316,.947],j<4?low:lawn);
    }
    a=b;
  }
}
function west(g,rnd,ground,h) {
  looseBarrier(g);
  stairToe(g);
  gardenSlot(g,rnd);
  bedUnder(g,[[-4.63,12.377],[.22,12.377]],1.43);
  ledge(g,rnd,westToe,h,true);
  mat(g,ground,true);
  for(const [x,y,w,d,z,k] of [
    [-4.365,13.866,.798,1.037,1.665,0],[-3.626,13.57,1.128,1.018,1.743,1],
    [-2.541,13.616,1.263,1.076,1.777,3],[-1.476,13.664,1.02,1.115,1.838,1],
    [-.543,13.614,.876,1.006,1.669,0],[-4.22,14.955,1.016,1.391,2.136,4],
    [-3.18,15.002,1.276,1.437,2.191,3],[-2.007,15.282,1.111,1.501,2.111,9],
    [-.769,15.13,1.147,1.442,2.091,3],[-4.044,16.89,1.122,1.672,2.596,4],
    [-2.877,16.815,1.223,1.584,2.677,4],[-1.71,17.109,1.227,1.349,2.737,10],
    [-.691,16.93,1.053,1.169,2.598,7]]){
    const base=y<14?.041:ground(x,y)-.15;
    crown(g,rnd,x,y,base,w,d,z-base,k,true,.138);
  }
  // Low square hedge in front, behind the stone line.
  for(let i=0;i<9;i++)crown(g,rnd,-4.541+i*.486,12.898,.035,.367,.471,.504+.086*rnd(),
    i%4===2?1:0,false,.025);
  for(let j=0;j<7;j++){
    const x=-3.167+j*.524,y=26.314+.815*(x+3.167);
    crown(g,rnd,x,y,ground(x,y)-.098,.676,.686,.671,2,false,.153);
  }
}

// At the toe of the eastern slope the canopy begins less than a
// metre above the soffit. Clip the bottom ring to the roof itself,
// retaining the crowns' surveyed heights and the open light shaft.
function bankFloor(x,y){
  if(x>wallFace || y<spring(x)-.1 || y>ridge(x)+.1)return -Infinity;
  return vaultHeight(x,y)-4.5+.167;
}
function east(g,rnd,ground,h){
  ledge(g,rnd,toe,h);
  bedUnder(g,toe,2.341);
  mat(g,ground,false);
  const put=(x,y,rx,ry,z,k,fine=true,lift=0)=>{
    const foot=ground(x,y)-.116;
    crown(g,rnd,x,y,foot,rx,ry,Math.max(.184,z-foot),k,fine,lift,x>25.73,bankFloor);
  };
  // Start the curve beside the lower stainless guard. The low,
  // neatly sheared row ends where the taller wave meets the glass.
  for(let x=6.958;x<32.99;x+=.479+.09*rnd()){
    const y=verge(toe,x)+.754;
    put(x,y,.454,.546,.47+.227*rnd(),[1,0,1,4,9][Math.floor(rnd()*5)],false,.033);
  }
  for(let x=7.14;x<32.8;x+=.918+.493*rnd()){
    const y=verge(toe,x)+1.664;
    const height=x<11?1.374:x<16?1.48:x<19?1.536:x<29?1.296:1.073;
    put(x,y,1.091+.27*rnd(),1.045+.231*rnd(),height+.28*rnd(),Math.floor(11*rnd()),true,.19);
  }
  for(let x=7.06;x<31.78;x+=.97+.387*rnd()){
    const y=verge(toe,x)+2.964;
    if(x>19.688 && x<22.096)continue;
    const height=x<11?2.112:x<16?1.826:x<19?2.018:x<28?1.875:1.411;
    put(x,y,.956+.422*rnd(),1.067+.21*rnd(),height+.302*rnd(),Math.floor(11*rnd()),true,.12);
  }
  // A swathe of grass behind the first wave, then the taller bank
  // beneath the tree and the two splayed double rows by the glass.
  for(let x=7.391;x<16.422;x+=1.18){
    const y=27.154+(x-7.391)*.861;
    for(const d of [0,1.237]){
      const z=ground(x,y+d);
      put(x,y+d,1.14,1.289,z+1.122+.882*rnd(),Math.floor(rnd()*11),true,.069);
    }
  }
  for(let i=0;i<9;i++){
    const y=25.315+i*1.081,x=19.217+.187*rnd();
    const e=22.759-.479*(y-27.756);
    const z=1.66+.393*(y-26.482);
    put(x,y,.871,1.28,z+.752+.386*rnd(),[2,0,4,3,6,1,1,2,9][i],true,.201);
    put(x-1.101,y,1.027,1.274,z+.97+.461*rnd(),[2,10,1,4,4,9,4,5,3][i],true,.206);
    if(i<2)continue;
    put(e+.74,y,.986,1.188,z+.588+.263*rnd(),[2,7,9,0,4,1,5,3,2][i],true,.197);
  }
  for(let x=15.96;x<27;x+=1.247)for(let j=0;j<3;j++){
    const y=33.541+(x-16)*.27+j*1.113;
    const z=ground(x,y);
    put(x,y,1.117+.252*rnd(),1.264,z+.886+.639*rnd(),Math.floor(rnd()*9),false,.127);
  }
  for(let y=28.061;y<35.32;y+=1.003)for(let x=22.26;x<29;x+=1.217){
    if(y<verge(toe,x)+3.482 || skyEdge(x,y)<.5 || (y>31.546 && x>27.5))continue;
    const z=ground(x,y);
    put(x,y,1.138,1.072,z+.556+.531*rnd(),Math.floor(rnd()*11),true,.223);
  }
}

export function libraryBank(m,area,rnd,at,coords) {
  if(area==="hidden")return;
  if(area==="lane")return eastLane(m,rnd);
  if(area==="box")return boxBeds(m,rnd);
  const g=objectFrame(m,33.9,H.origin,H.angle);
  if(area==="guard")return cedarGuard(g,rnd);
  const ground=(x,y)=>at(...H.xy(x,y))-33.9;
  if(area==="crest")return crest(g,rnd,ground,coords);
  if(area==="roots")return cedarBed(g,rnd,ground,coords);
  const h=(x,y)=>.031-.039*clip((x-12.516)/2.67);
  if(area==="west")west(g,rnd,ground,h);
  else east(g,rnd,ground,h);
}
