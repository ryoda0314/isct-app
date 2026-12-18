// South 7, dark return stair in amap_s7_s7V2.jpg, also the foreground
// of amap_s8_s8v2-2.jpg. 09LD4665-lp.las & 09LD4666-lp.las put the
// round end at the *storey* landings. Keep those decks coplanar with the
// application's eight floors. Use the measured rise fractions at the
// intermediate turns. The number of treads and door sizes are inferred.
import { storeXY } from "./campus3dSouthStorePlan.js";
import { laboratorySections } from "./campus3dSouthLabOnePlan.js";
import { oneSections } from "./campus3dSouthOneStairPlan.js";
export const sevenStair={
  west:-24.397,center:-23.119,east:-21.807,
  turn:-152.107,back:-150.321,foot:-154.819,heel:-157.819,door:-156.253,
  floors:[.06,4.08,8.09,12.11,16.13,19.49,22.86,26.22],
  survey:[.04,4.6,8.2,11.8,15.4,18.8,22.4,25.8],
  middle:[2.4,6,9.6,13.2,16.6,20.2,23.6]
};
const {west,center,east,turn,back,foot,heel,floors,survey,middle}=sevenStair;
const quad=(x,s,a,b)=>[[x,a],[s,a],[s,b],[x,b]];

export function sevenSteelSections(cut=7){
  const plates=[],guards=[],flights=[],posts=[];
  const edge=(a,b,z,h=z,deck=true)=>guards.push({a,b,z,h,deck});
  const landing=(ring,z,edges,story)=>{
    plates.push({ring,z,story});
    for(const k of edges)edge(ring[k],ring[(k+1)%ring.length],z);
  };
  const run=(x,u,a,b,z,h)=>{
    const n=Math.round((h-z)/.172);
    const rise=(h-z)/n,going=(b-a)/n;
    const flight={x,u,a,b,z,h,n,rise,going};
    flights.push(flight);
    for(let i=0;i<n;i++){
      const y=a+i*going,t=y+going;
      plates.push({ring:quad(x,u,Math.min(y,t),Math.max(y,t)),z:z+(i+1)*rise,rise});
    }
    for(const v of [x,u])edge([v,a],[v,b],z,h,false);
  };
  const last=Math.min(cut,floors.length-1);
  let cap=floors[last];
  for(let i=0;i<=last;i++){
    const z=floors[i],h=floors[i+1];
    // South deck, approximately semicircular at its free end. The short
    // straight return under the exit also closes the gap to the inner sill.
    const radius=(east-west)/2;
    const arc=Array.from({length:11},(_,j)=>{
      const t=Math.PI+j*.1*Math.PI;
      return [west+radius+radius*Math.cos(t),heel+radius*Math.sin(t)];
    });
    const rim=[...arc,[east,foot],[west,foot]];
    landing(rim,z,i?[0,1,2,3,4,5,6,7,8,9,12]:[],i);
    if(i===7)break;
    const mid=z+(h-z)*(middle[i]-survey[i])/(survey[i+1]-survey[i]);
    cap=Math.max(cap,mid);
    landing(quad(west,east,turn,back),mid,[1,2,3],null);
    run(center+.046,east-.033,foot,turn,z,mid);
    if(cut>i)run(west+.033,center-.046,turn,foot,mid,h);
    else edge([west,turn],[center-.046,turn],mid);
  }
  for(const x of [west+.04,center,east-.052]){
    for(const t of [turn+.061,foot-.049])posts.push({x,t,z:cap+.097});
  }
  // The top platform has no rising flight on the inner side.
  if(last===7)edge([center,foot],[east,foot],floors[7]);
  return {plates,guards,flights,posts};
}

export function exteriorStairWalk(z0,solid,edge,body,f){
  const {plates,guards,posts}=f.oneSteel?oneSections(f.oneSteel,f.steelCut):
    f.labSteel?laboratorySections(f.steelCut):sevenSteelSections(f.steelCut);
  const p=a=>storeXY(...a);
  for(const {ring,z,rise,story} of plates){
    const span=[[z0+z-(rise||(story===0?.437:.166)),z0+z]];
    solid(ring.map(p),[],()=>span,1,.004);
  }
  for(const {a,b,z,h} of guards){
    const n=Math.max(1,Math.ceil(Math.abs(h-z)/.182));
    const at=i=>storeXY(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);
    for(let j=0;j<n;j++){
      const low=z0+z+(h-z)*j/n;
      edge(at(j),at(j+1),body+.026,[[low-.181,low+(h-z)/n+1.113]],null,false);
    }
  }
  for(const {x,t,z} of posts){
    const v=storeXY(x,t);
    edge(v,v,body+.063,[[z0-.437,z0+z]],null,false);
  }
}
