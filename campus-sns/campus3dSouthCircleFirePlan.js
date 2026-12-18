// Steel stair, west of Circle Building 1. Coordinates in the South 4
// survey frame. z=0 is the existing floor (32.248 m). 09LD4666 has a
// horizontal band at 34.53 + 4k. Slopes fit -0.743 (N) and +0.749 (S).
// Riser count, the bottom turn and guard details are estimates. Keep the
// exact same treads and openings for the visible model and foot contact.
import {storeXY} from "./campus3dSouthStorePlan.js";

export const iron={
  west:63.538,lower:64.989,upper:65.253,base:66.723,top:67.488,east:67.586,
  north:-119.171,center:-120.305,south:-121.548,behind:67.924,
  mid:2.279,lip:.13,post:65.556,apron:65.361,wall:-120.412,jamb:66.817
};
const {west,lower,upper,base,top,east,north,center,south,behind,mid,lip,post}=iron;
const rect=(a,b,y,t)=>[[a,y],[b,y],[b,t],[a,t]];

export function steelPlan(get,changes,ll){
  const wing=get("up-w");
  const hall=changes.get(get("1f"));
  if(!hall?.circleWestEntry||!changes.get(get("up"))?.laneWing)return;
  const fire=get("fire");
  changes.set(fire,{...fire,circleSteel:true});
  changes.set(get("1f"),{...hall,circleGuard:true});
  const a=south-.017,b=north+.02;
  const windows=wing.windows.map(w=>({...w,kind:"opening",
    coords:[ll(67.7,a),ll(67.7,b)],recess:.152,top:w.bottom+2.673}));
  // The last landing meets the existing roof. Keep the rail on both
  // sides, including a short return along the north side of the exit.
  const panel=wing.panels[0];
  const end=(p,q)=>({...panel,coords:[p,q,q,p]});
  const panels=[end(panel.coords[0],ll(67.746,south)),
    end(ll(67.746,center),panel.coords[1])];
  changes.set(wing,{...wing,windows,panels});
  for(const name of ["2f","3f","4f"]){
    const f=get(name),floor=changes.get(f);
    const walls=floor.walls.map((w,i)=>i!==4?w:{...w,doors:[[a+130.796,b+130.796]],
      doorHeight:2.673,coopScreen:true});
    changes.set(f,{...floor,walls});
  }
}

export function steelSections(cut=4){
  const decks=[],flights=[],guards=[],columns=[];
  const guard=(x,y,s,t,z,h=z,inside=false)=>guards.push({x,y,s,t,z,h,inside});
  const pad=(a,b,y,t,z)=>decks.push({p:rect(a,b,y,t),z});
  pad(iron.apron,67.704,-121.244,-119.111,0);
  pad(66.718,67.696,-119.111,-118.666,0);
  pad(iron.apron,66.066,-121.799,-121.244,0);
  for(const x of [west+.036,post])for(const y of [south-.048,north+.048]){
    const z=x===post?(y<center?15.69:14.98):15.49;
    // The near footing in c1-back_garbage-area_handbook-p5 sits
    // partway along the transverse beam, not at its southern end.
    if(x<post&&y<center)columns.push({x:63.653,y:-120.845,z});
    else columns.push({x,y,z});
  }
  for(let k=0;k<4;k++){
    const z=k*4,h=z+mid,u=z+4+lip;
    const toe=k?lower:64.945;
    pad(west,toe,center,north,h);
    pad(west,upper,south,center,h);
    pad(top,behind,south,center,u);
    if(k<3)pad(east,behind,center,north,u);
    guard(west,north,west,south,h);
    guard(west,north,toe,north,h);
    guard(west,south,upper,south,h);
    guard(toe,center,upper,center,h,h,true);
    guard(top,south,67.727,south,u);
    if(k<3)guard(east,north,67.727,north,u);
    else guard(top,center,67.727,center,u);
    const run=(a,b,y,t,i,j,count,n)=>{
      // A tread ends at a riser, never halfway across a landing.
      const step=(b-a)/n,r=(j-i)/count,first=i+r;
      for(let l=0;l<n;l++){
        const x=a+step*l;
        decks.push({p:rect(x,x+step,y,t),z:first+l*r,rise:Math.abs(r),
          edge:r>0?3:1});
      }
      const low=first-r*.5,high=first+(n-.5)*r;
      const inside=r>0?t:y,outside=r>0?y:t;
      guard(a,outside,b,outside,low,high);
      guard(a,inside,b,inside,low,high,true);
      flights.push({a,b,y,t,low,high});
    };
    run(upper,top,south,center,h,u,10,9);
    if(k)run(lower,east,center,north,h,z+lip,12,11);
    else{
      // Only the foot of the first flight turns. A north approach
      // follows six low returns and leaves the solid screen behind
      // the washbasin visible in both west entrance photographs.
      const r=h/12;
      run(toe,base,center,north,h,0,12,7);
      const pivot=[base,north],side=67.665,wide=side-base,deep=north-center;
      const corner=[side,center];
      const limits=[[side,north],[side,north-wide*.75355],
        [base+deep*.67451,center],[base+deep*.36397,center],[base,center]];
      for(let i=0;i<4;i++){
        const p=[pivot,limits[i]];
        if(i===1)p.push(corner);
        p.push(limits[i+1]);
        decks.push({p:p.reverse(),z:(i+1)*r,rise:r,edge:p.length-2});
      }
      guard(base,center,side,center,r*4.5,r*2);
    }
  }
  if(cut<4){
    // A floor plan keeps the rising run to its own intermediate
    // landing. Do not float the remaining storeys over the section.
    const cap=cut*4+mid;
    return {
      decks:decks.filter(part=>part.z<=cap+.001),
      flights:flights.filter(part=>Math.max(part.low,part.high)<=cap),
      guards:guards.filter(g=>Math.max(g.z,g.h)<=cap+.001),
      columns:columns.map(q=>({...q,z:Math.min(q.z,cap+1.174)}))
    };
  }
  return {decks,flights,guards,columns};
}

export function steelWalk(g0,solid,edge,body,cut){
  const z0=g0+.09,{decks,guards,columns}=steelSections(cut);
  for(const {p,z,rise} of decks){
    const span=[[z0+z-(rise||(z===0?.358:.175)),z0+z]];
    solid(p.map(([x,y])=>storeXY(x,y)),[],()=>span,2,.004);
  }
  const screen=[[z0-.03,z0+2.147]];
  edge(storeXY(65.412,iron.wall),storeXY(iron.jamb,iron.wall),body+.037,screen,null,false);
  const cheek=rect(iron.jamb,67.676,-121.223,center).map(([x,y])=>storeXY(x,y));
  solid(cheek,[],()=>[[z0-.043,z0+3.274]]);
  for(const {x,y,z} of columns){
    const p=storeXY(x,y);
    edge(p,p,body+.108,[[g0-.3,z0+z]],null,false);
  }
  for(const {x,y,s,t,z,h} of guards){
    // Break the sloped contact into short spans, to leave headroom
    // under the rising stringer on the approach from the sink.
    const n=Math.max(1,Math.ceil(Math.abs(h-z)/.19));
    const xy=i=>storeXY(x+(s-x)*i/n,y+(t-y)*i/n);
    for(let i=0;i<n;i++){
      const a=z0+z+(h-z)*i/n,b=a+(h-z)/n;
      edge(xy(i),xy(i+1),body+.029,[[Math.min(a,b)-.186,Math.max(a,b)+1.146]],null,false);
    }
  }
}
