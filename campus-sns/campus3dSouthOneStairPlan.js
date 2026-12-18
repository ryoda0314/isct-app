// South 1. West/east platforms in 09LD4665-lp.las & 09LD4666-lp.las
// (project TP metres) form five pairs of horizontal bands. Stairs are
// visible only on the west: amap_s1_S1, sl5-11 and south_bldg1-0.
// The latter two building photos are not independent counts of risers.
import { toXY } from "./campusCoordinates.js";
export const oneDecks={
  west:[36.189,39.420,42.673,45.869,49.086],
  east:[36.176,39.426,42.624,45.863,49.122],
  // Heights relative to the common ground ref, roof unchanged.
  floor:[.31,4.24,7.48,10.71,13.92,17.16,20.49],
  westDoor:-125.186,eastDoor:-125.64,
  outside:-34.487,center:-33.53,inside:-32.561,
  toe:-119.336,head:-124.056,lower:-126.884,upper:-126.107,
  back:-129.329,turn:-128.42
};
const {floor,westDoor,eastDoor,outside,center,inside,toe,head,lower,upper,back,turn}=oneDecks;
const rectangle=(x,u,a,b)=>[[x,a],[u,a],[u,b],[x,b]];

export function oneSections(side,cut=5){
  const plates=[],guards=[],flights=[],posts=[];
  const edge=(x,t,u,y,z,h=z)=>guards.push({a:[x,t],b:[u,y],z,h,deck:z===h});
  function deck(x,u,a,b,z,story=null){
    plates.push({ring:rectangle(x,u,a,b),z,story});
  }
  function run(x,u,a,b,z,h,n){
    const rise=(h-z)/n,going=(b-a)/n;
    flights.push({x,u,a,b,z,h,n,rise,going});
    for(let i=0;i<n;i++){
      const start=a+i*going,end=start+going;
      plates.push({ring:rectangle(x,u,Math.min(start,end),Math.max(start,end)),z:z+(i+1)*rise,rise});
    }
    for(const s of [x,u])edge(s,a,s,b,z,h);
  }
  const last=Math.min(cut,5);
  if(side==="east"){
    for(let k=1;k<=last;k++){
      // Five projecting platforms. No diagonal return to ground was
      // found east of the wall, even in the widened crop to s=54.66.
      const z=floor[k],x=48.464,u=50.081,a=-126.984,b=-123.957;
      deck(x,u,a,b,z,k);
      edge(x,a,u,a,z);edge(u,a,u,b,z);edge(u,b,x,b,z);
    }
    return {plates,guards,flights,posts};
  }
  // The straight ground flight passes north of the old frame bounds.
  // Rise counts are estimates. Keep its actual toe out on the paving.
  // Tie the first riser to the live road grid (TP 31.93 at the toe).
  run(center,inside,toe,head,.01,floor[1],24);
  for(let k=1;k<=last;k++){
    const z=floor[k];
    deck(center,-32.256,upper,head,z,k);
    deck(outside,center,lower,head,z);
    edge(outside,lower,outside,head,z);
    if(k>1)edge(outside,head,-32.415,head,z);
    else edge(outside,head,center,head,z);
    if(k===5){
      edge(outside,lower,center,lower,z);
      edge(center,lower,center,upper,z);
    }
    if(k===5)break;
    const half=z+(floor[k+1]-z)*.395;
    run(outside,center,lower,turn,z,half,7);
    deck(outside,inside,back,turn,half);
    edge(outside,turn,outside,back,half);
    edge(outside,back,inside,back,half);
    edge(inside,back,inside,turn,half);
    if(k===last)break;
    run(center,inside,turn,upper,half,floor[k+1],11);
  }
  const top=floor[Math.max(1,last)];
  for(const t of [head-.061,back+.071]){
    posts.push({x:outside+.045,t,z:top});
    if(t<turn)posts.push({x:inside-.046,t,z:top});
  }
  return {plates,guards,flights,posts};
}

export function fitOneEnds(groups,changes,ok,patch,bounds,ll,st,keys){
  const east="s1-stair-e",west="s1-stair-w";
  if(!ok(east,415026540)||!ok(west,3496809408)||
    !keys.every((key,j)=>ok("s1-"+(j+1)+"f",key)))return;
  for(const f of groups.values()){
    if(f.type==="floor"&&(f.host==="s1-main"||f.hosts?.includes("s1-main"))&&
       !/^s1-[1-6]f$/.test(f.id))return;
  }
  const levels=floor.slice(1,-1);
  patch(east,{oneSteel:"east",coords:bounds(48.464,50.081,-126.984,-123.957),levels});
  patch(west,{oneSteel:"west",coords:bounds(outside,-32.256,back,toe),levels,height:18.298});
  const shell=changes.get(groups.get("s1-main"));
  const windows=shell.windows.map(w=>{
    // Move the room opening with its own slab. Preserve the documented
    // door heights on the ground floor and the size of every window.
    const j=keys.findLastIndex((_,i)=>w.bottom>=groups.get("s1-"+(i+1)+"f").z-.002);
    if(j<1)return w;
    const dy=floor[j]-groups.get("s1-"+(j+1)+"f").z;
    return {...w,bottom:w.bottom+dy,top:w.top+dy};
  });
  for(let i=0;i<6;i++){
    const id="s1-"+(i+1)+"f",f=changes.get(groups.get(id));
    const z=floor[i],height=floor[i+1]-z,half=height/2;
    const stairs=(f.stairs||[]).map(s=>({...s,rise:half,z0:s.z0>1?half:0}));
    const items=f.items.map(it=>it.kind==="platform"?{...it,z0:half-.2,z1:half}:
      it.kind==="lift"&&Math.abs(it.z1-f.height)<.04?{...it,z1:height}:it);
    const walls=f.walls.map((w,j)=>{
      const wall=Math.abs(w.h-(f.height-.3))<.04?{...w,h:height-.3}:w;
      if(i===0||j!==1&&j!==3)return wall;
      const end=j===1?eastDoor:westDoor;
      const along=Math.abs(st(toXY(w.coords[0]))[1]-end);
      const x=j===1?48.6:-32.4,dt=j===1?.572:-.572;
      windows.push({kind:"opening",bottom:z,top:z+2.152,
        coords:[ll(x,end-dt),ll(x,end+dt)]});
      return {...wall,doors:[[along-.572,along+.572]]};
    });
    patch(id,{z,height,stairs,items,walls});
  }
  patch("s1-main",{oneDecks:true,windows});
}
