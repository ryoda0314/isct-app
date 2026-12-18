// North light well and access lane. 09LD4676-lp and iih-v1-22/-33
// locate the fence, the turn at its east end and the space between
// the houses. Thin bars and the planting within the kerb are estimates.
import { approach } from "./campus3dEntrance.js";
import { clippedBed } from "./campus3dIshikawadaiSouthBeds.js";

export function houseLane(mesh,F,S,api){
  const {band}=F;
  const {line,box,block}=approach(mesh,F,S,api);
  const pale=S.color(0xd9d8ce),kerb=S.color(0x999080),soil=S.color(0x433727);
  const run=(a,b,c,d,bottom,z,h,count)=>{
    const x=Math.abs(c-a)>.5;
    const point=(u,v)=>[a+u*(c-a),b+u*(d-b),v];
    // The cap projects past the uprights. Keep the foot of the kerb
    // inside the same collision volume so a walker cannot mount it.
    block(a-.132,c+.132,b-.132,d+.132,bottom,h);
    if(!mesh)return;
    band(a-.086,c+.086,bottom,z,b-.086,d+.086,kerb);
    band(a-.132,c+.132,z-.057,z+.023,b-.132,d+.132,S.concrete);
    for(const t of [z+.149,h-.066])line(point(0,t),point(1,t),.021,pale,6);
    for(let j=0;j<=count;j++)line(point(j/count,z+.017),point(j/count,h+.019),.03,pale,6);
    for(let j=1;j<count*12;j++){
      if(j%12===0)continue;
      const [s,t]=point(j/(count*12),0),w=x?.011:.008;
      band(s-w,s+w,z+.107,h-.006,t-.012,t+.012,pale,false);
    }
  };
  run(.528,2.409,25.127,2.409,-.09,2.845,4.071,14);
  run(25.127,.226,25.127,2.409,-.1,2.845,4.071,2);
  run(30.155,4.739,55.365,4.739,1.387,2.892,4.098,14);
  box(.334,.494,-1.974,2.432,-.183,2.846,kerb);
  // Hold soil at the inside of the grade change, leaving the road
  // clear from I5 and the approach at the foot of the exterior stair.
  box(30.422,30.621,-10.872,-7.708,1.575,2.378,kerb);
  block(25.167,25.681,.409,2.591,2.491,3.241);
  if(!mesh)return;
  const seed=api.seeded(97824);
  band(9.713,25.709,2.555,2.625,2.458,3.133,soil);
  band(9.71,25.729,2.534,2.713,3.115,3.208,kerb);
  band(25.25,25.749,2.427,2.586,.385,3.15,soil);
  band(25.651,25.764,2.421,2.654,.375,3.209,kerb);
  if(api.plantings!==false){
    clippedBed(mesh,F,S,seed,10.03,14.616,2.523,3.108,2.675,3.196);
    clippedBed(mesh,F,S,seed,17.961,25.666,2.531,3.103,2.681,3.098);
    clippedBed(mesh,F,S,seed,25.167,25.681,.409,2.591,2.597,3.241);
  }
}
