// Exercise the player capsule against the real DEM, stairs, railings,
// town and bridge slabs. Never teleport across an obstructed step.
export function traverse(world, points, startZ, step=.155) {
  let [x,y]=points[0];
  let floor=world.floorBelow(x,y,startZ+.26);
  if(!floor || world.blocked(x,y,floor.z))return {ok:false,x,y,z:startZ,cause:"start"};
  let maxStep=0,distance=0;
  const onDeck=new Set();
  const risers=new Set();
  for(let i=1;i<points.length;i++) {
    const [a,b]=points[i];
    const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/step));
    for(let j=n;j>0;j--){
      const dx=(a-x)/j,dy=(b-y)/j;
      const r=world.move(x,y,floor.z,dx,dy,{deck:floor.deck});
      const dz=Math.abs((r?.floor?.z??-Infinity)-floor.z);
      if (!r?.floor || dz>.55 || Math.hypot(x+dx-r.x,y+dy-r.y)>.007)
        return {ok:false,x,y,z:floor.z,distance,cause:dz>.55?"grade":"obstacle",dz};
      maxStep=Math.max(maxStep,dz);
      // A ramp can finish on the level part of a stair feature. When
      // real treads are available, include both entry and exit steps.
      for(const d of [floor.deck,r.floor.deck]){
        if(d?.f?.type==="stairs" && (!d.treadAt || dz>.035))risers.add(d.f.id);
      }
      x=r.x;y=r.y;floor=r.floor;
      distance+=Math.hypot(dx,dy);
      if(floor.deck?.f?.id) onDeck.add(floor.deck.f.id);
    }
  }
  return {ok:true,distance,maxStep,z:floor.z,onDeck:[...onDeck],risers:[...risers]};
}
