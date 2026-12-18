// Roof returns in 09LD4666. Each end is in two pieces with a
// lower projection towards the single strip through the middle.
// The main sheets and ledges follow measured median heights.
// The posts, translucent finish and secondary steel are estimates.
import {objectFrame} from "./campus3dJoinery.js";
import {storeAngle} from "./campus3dSouthStorePlan.js";
import {storeColor} from "./campus3dSouthStoreMaterials.js";

import {shelterCols,shelterRuns,plateaus} from "./campus3dSouthCircleShelterPlan.js";
const metal=v=>storeColor(v,125);
const fold=metal(0x939692),edge=metal(0xb7b6b3),rib=metal(0x8b8e91);
const plate=metal(0x777873),dark=metal(0x545857),silver=metal(0xc8c9c5);
const origin=(m,g)=>objectFrame(m,g,[0,0],storeAngle);


// Width can change along the curved lip, so share the fold and its
// underside between adjoining sections. Panels are lit on both sides.
function shell(F,profile,skin,count){
  const point=([x,y,z,r],u,h=0)=>[x+u*(r-x),y,z-h];
  const w=.026;
  for(let i=1;i<profile.length;i++){
    const a=profile[i-1],b=profile[i];
    const P=(u,h)=>point(a,u,h),Q=(u,h)=>point(b,u,h);
    const d=(b[2]-a[2])/(b[1]-a[1]),n=1/Math.hypot(d,1);
    F.face(P(0),P(1),Q(1),Q(0),[0,-d*n,n],skin);
    F.face(P(0,w),Q(0,w),Q(1,w),P(1,w),[0,d*n,-n],skin);
    for(const u of [0,1]){
      const x=P(u),y=Q(u),normal=u?1:-1;
      F.face(x,y,Q(u,w),P(u,w),[normal,0,0],edge);
      F.tube(x,y,.022,rib,null,6);
    }
    if(i===1)F.face(P(0,w),P(1,w),P(1),P(0),[0,-1,0],fold);
    if(i===profile.length-1)F.face(Q(0),Q(1),Q(1,w),Q(0,w),[0,1,0],fold);
    // Standing seams visible above the cross members.
    if(count)for(let j=1;j<count;j++)F.tube(P(j/count),Q(j/count),.011,edge,null,5);
  }
}

export function westShelter(m,g,span){
  const G=origin(m,g),roof=storeColor(0xb2b9ba,124);
  if(!span){
    const a=57.619,b=65.892;
    shell(G,[[a,-131.262,2.421,b],[a,-129.073,2.316,b],[a,-128.65,2.332,b]],roof,12);
    for(const [t,h] of [[-131.228,2.35],[-128.697,2.264],[-129.893,2.292]])
      G.box(a,b,t-.036,t+.036,h-.081,h+.035,rib);
    for(const x of shelterCols){
      G.box(x-.04,x+.04,-132.547,-127.313,2.109,2.213,rib);
      for(const t of [-131.243,-129.892,-128.734]){
        G.box(x-.057,x+.057,t-.048,t+.048,2.201,t< -131?2.329:2.245,fold);
      }
    }
    return;
  }
  const [l,r]=plateaus[Math.abs(span)-1],x=(l+r)*.5;
  const north=span>0,t=north?-127.325:-132.537,d=north?-1:1;
  const q=(u,h,a=l,b=r)=>[a,t+d*u,h,b];
  const sheet=[q(-2.602,2.355),q(-.313,2.436),q(0,2.41)];
  const lip=[q(0,2.41),q(.21,2.346,x-1.282,x+1.282),q(.462,2.307,x-1.012,x+1.012),
    q(.749,2.285,x-.891,x+.891),q(.917,2.272,x-.407,x+.407)];
  shell(G,north?sheet.reverse():sheet,roof,6);
  shell(G,north?lip.reverse():lip,roof,0);
  G.box(l,r,t-.074,t+.074,2.23,2.364,fold);
  G.box(l,r,t-2.565*d-.04,t-2.565*d+.04,2.254,2.339,edge);
  for(const s of [x-1.136,x+1.136]){
    const a=t-2.575*d,b=t+.108*d;
    G.box(s-.034,s+.034,Math.min(a,b),Math.max(a,b),2.207,2.274,rib);
    G.tube([s,t,1.815],[s,t-1.117*d,2.235],.039,rib,null,6);
  }
}

export function westPost(m,g,[x,t,j]){
  const F=origin(m,g).at(x,t);
  F.box(-.082,.082,-.082,.082,-.279,.079,plate);
  F.box(-.074,.074,-.074,.074,.073,.095,dark);
  F.box(-.056,.056,-.056,.056,.094,2.239,edge);
  F.box(-.041,.041,-.058,-.054,.111,2.221,fold);
  F.box(-.068,.068,-.077,.077,1.773,1.893,rib);
  F.box(-.068,.068,-.077,.077,2.067,2.176,rib);
  for(const z of [1.804,1.858,2.117])
    F.tube([0,0,z],[0,j?.084:-.084,z],.011,plate,silver,6);
}

export function screenWall(m,g){
  const F=origin(m,g);
  const grey=storeColor(0x656468,126);
  for(const x of [62.131,64.366]){
    F.box(x,x+.09,-124.341,-124.221,-.206,2.452,fold);
    F.box(x+.01,x+.059,-124.754,-124.235,2.193,2.239,rib);
  }
  F.box(62.188,64.431,-124.305,-124.262,-.136,2.362,dark);
  for(const [a,b] of [[-.106,.871],[.882,1.818],[1.829,2.377]])
    F.box(62.144,64.394,-124.262,-124.232,a,b,grey);
  F.box(62.127,64.463,-124.337,-124.197,2.345,2.464,fold);
  F.box(62.121,64.469,-124.339,-124.196,2.462,2.485,edge);
  F.tube([64.328,-124.195,-.139],[64.328,-124.195,2.587],.038,edge,plate,9);
  for(const z of [.163,1.104,2.303,2.471])
    F.tube([64.328,-124.195,z],[64.328,-124.195,z+.033],.048,plate,edge,9);
  F.tube([64.328,-124.195,2.585],[64.328,-124.772,2.277],.042,edge,plate,7);
  // Shallow trench with individual cross bars. Stay flush with the
  // paving. The changing height follows the measured transverse grade.
  for(let i=0;i<44;i++){
    const x=62.132+.053*i,z=-.105-.000065*i;
    F.box(x,x+.052,-124.149,-123.991,z-.044,z,dark);
    F.box(x,x+.01,-124.148,-123.992,z,z+.003,fold);
  }
}
