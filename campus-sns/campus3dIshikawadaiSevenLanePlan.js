// The west face of the utility room is nearly flush with the stair glass.
// Joint sight lines from IMG_0729 131.11 and IMG_1139 62.04 / 66.93–68.23,
// with the canopy footprint and the outdoor stair landings from 09LD4676.
export const hutWest=49.817,hutEast=52.642,hutNorth=-.345,hutSouth=-4.242;
export const hutLight=-3.535,hutPitch=.741;
export const shedEnd=62.514;

// Blue, mint, green, then the child seat. Further east only a lower
// bound can be read. The last two tarps stand for obscured silhouettes.
// x and t at the midpoint, lean of the front wheel axis from north,
// frame enamel, optional cover. All positions use the actual contact ring.
export const laneBikes=[
  [49.771,-5.229,-.271,"#58a8c3"],[50.449,-5.195,-.16,"#a9daca"],
  [51.51,-5.185,.116,"#98ac51"],[52.439,-5.363,.055,"#714840","hood"],
  [53.065,-5.236,.015,"#423e42"],[53.753,-5.268,-.036,"#ced0cb"],
  [54.401,-5.162,-.109,"#785d54"],[55.083,-5.252,-.041,"#455062"],
  [55.685,-5.178,.037,"#5c5954"],[56.375,-5.279,.078,"#8f8474"],
  [57.117,-5.21,-.094,"#818d92"],[57.874,-5.272,-.061,"#2c3032"],
  [58.593,-5.187,.041,"#67686d"],[59.319,-5.265,.067,"#54464b"],
  [60.41,-5.218,-.084,"#807d74","silver"],[61.344,-5.152,.108,"#455168","slate"]
];
const oldBikes=[[-1491888510,341128579],[-1012574607,-1935828914],
  [2123179186,126298686],[-1160893127,505499267]];
export function laneBikeXY([x,t,s],u,v){
  const c=Math.sqrt(1-s*s);
  return [x+u*s-v*c,t+u*c+v*s];
}

export function sevenLanePlan(list,key,ll,rect,old,changes,added){
  const hut=changes.get(old.get("hut"));
  hut.coords=rect(hutWest,hutEast,hutSouth,hutNorth);
  hut.windows=[{...hut.windows[0],coords:[ll(50.331,hutNorth),ll(51.177,hutNorth)]},
    {...hut.windows[1],coords:[ll(hutWest,hutLight),ll(hutWest,hutLight+4*hutPitch)],bottom:1.114,top:2.187}];
  const shed=changes.get(old.get("bikeshed"));
  shed.coords=rect(hutEast,shedEnd,hutSouth,-.303);
  delete shed.members;
  const rail=old.get("lightwell-s-rail"),well=old.get("lightwell-s");
  const occupied=new Set(list.map(f=>f.host));
  if(rail && well && key(rail)===1227989782 && key(well)===1536059979 &&
      !occupied.has(rail.id) && !occupied.has(well.id) && !list.some(f=>f.id==="elsi-s-stair")){
    const tree=list.find(f=>f.id==="elsi-tree-18");
    // Height 5–7 m across 84.8..91.4 m. Place the crown over the
    // surveyed spread, keeping the west limbs outside the stair rail.
    const [tx,ty]=tree?.coords?.[0]||[];
    if(tree?.kind==="round" && tree.height===8.5 && tree.crown===7 && !tree.trunkDiameter &&
        !tree.staked && Math.abs(tx-139.6851418)<.00000012 && Math.abs(ty-35.6017903)<.00000012){
      changes.set(tree,{...tree,coords:[ll(88.121,-3.344)],crown:6.54});
    }
    // The concrete edge in 1139 68.12 is continuous as far as the
    // stairs. Keep the original sunken court and both short returns.
    changes.set(rail,{...rail,kind:undefined,name:"石川台7号館 南のからぼりの立上り",
      coords:[ll(61.927,.029),ll(61.927,-4.103),ll(80.695,-4.103),ll(80.695,-.267)],
      height:1.254,thickness:.164});
    added.push({id:"elsi-s-stair",type:"building",name:"石川台7号館 南の屋外階段",seven:"yard",
      material:"steel",height:10.083,coords:rect(79.552,84.54,-4.139,-.056),groundRef:old.get("up").groundRef});
  }
  const bikes=oldBikes.map((_,i)=>list.find(f=>f.id==="film-hut-bike-"+i));
  if(!bikes.every((f,i)=>f && !occupied.has(f.id) && oldBikes[i].includes(key(f))) ||
     list.some(f=>f.id?.startsWith("elsi-lane-bike-")))return;
  shed.laneBikes=true;
  for(const [i,bike] of laneBikes.entries()){
    const coords=[[-.875,-.266],[.875,-.266],[.875,.266],[-.875,.266]].map(([u,v])=>ll(...laneBikeXY(bike,u,v)));
    const f={...bikes[i],coords,streetFixture:i<2?"crossCycle":i===3?"childCycle":"parkedCycle",height:i<2?1.002:i===3?1.308:1.048,
      cycleColor:bike[3]};
    if(i<bikes.length)changes.set(bikes[i],f);
    else added.push({...f,type:"building",name:"石川台7号館 南側の駐輪列",id:"elsi-lane-bike-"+i});
  }
}
