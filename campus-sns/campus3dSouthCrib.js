// The change of alignment in IMG_1382.MOV 151.267–170.333. Here a
// sloping DEM would fill the spaces between the planters. Approximate
// the underlying cut by three ramps, then carry the level verge up to
// its measured edge. Every dimension stays in the promenade frame.
const stations=[
  // north, lower edge, upper road edge, upper level, lower pavement
  [5.24,82.543,79.45,29.213,23.816],
  [7.54,81.838,78.854,29.058,23.852],
  [9.886,81.199,78.159,28.866,23.864],
  [12.21,80.657,77.542,28.709,23.883],
  [14.523,80.053,77.066,28.561,23.886],
  [16.811,79.562,76.592,28.464,23.891],
  [19.064,79.436,76.349,28.388,23.868],
];

export function southCrib({ll,get,at,patch,place,fixture}){
  const wall=get("w9-crib-s"),base=get("film-crib-base-s");
  const bays=[0,1].map(i=>get("film-crib-bay-s"+i));
  const original=[1,2,3].map(i=>get("w1-g-bank-"+i));
  if(wall?.height!==4.46 || !at(wall.groundRef,20.211,-78.301) ||
    !at(wall.coords[0],17.094,-77.595) || base?.grade?.length!==4 ||
    Math.abs(base.grade[0]-23.551)>.006 ||
    !bays.every((f,i)=>f?.height===4.48 && f.streetFixture==="retainingCells" &&
      at((f.untrimmedCrib||f.coords)[0],17.101+3.123*i,-75.694-.011*i)) ||
    !original.every((f,i)=>f?.type==="slope" && !f.fixedHeights &&
      f.z?.every(z=>z===0) && at(f.coords[0],[7.358,11.318,15.188][i],-80.036+.043*i)))return;

  for(const [i,f] of original.entries()){
    const [a,d,t,H,z]=stations[2*i+1];
    patch(f,{coords:[ll(a,-d),ll(a,-t)],fixedHeights:[z-.08,H-.06]});
  }
  const surface=(key,name,f,outer,inner,opts)=>{
    const pts=outer.concat(inner.slice().reverse());
    const shape={sections:true,coords:pts.map(([x,d])=>ll(x,-d)),grade:pts.map(p=>p[2]),...opts};
    if(f)patch(f,shape);
    else place({id:"deck-south-bank-"+key,name,type:"surface",...shape});
  };
  surface("shoulder","擁壁上の車道の路肩",null,
    stations.map(([a,,t,H])=>[a,t+.096,H]),stations.map(([a,,,H])=>[a,74.59,H+.041]),
    {groundBlend:.237,terrainOnly:true,kind:"road"});
  // The top of the embankment is at the back of the shelves. It is
  // not a plane through their mouths. Recess the terrain behind them.
  surface("cut","南の植栽棚の奥の土留め",null,
    stations.map(([a,d,,,z])=>[a,d+.019,z-.047]),
    stations.map(([a,,t,,z])=>[a,t+.369,z-.211]),
    {groundBlend:.233,terrainOnly:true,kind:"soil"});
  const toes=stations.map(([a,d,,,z])=>[a,d,z]);
  const turn=toes.slice(0,6).concat([[17,79.536,23.89]]);
  const outer=[[5.24,88.587,23.703],[7.54,87.474,23.687],[9.886,86.79,23.682],
    [12.21,86.708,23.692],[14.523,86.873,23.711],[16.811,87.063,23.732],[17,87.095,23.734]];
  surface("road","西1号館の下の道",null,outer,turn,
    {groundBlend:.355,kind:"road",paving:"campusAsphalt"});
  if(at(get("w3-g-nflat")?.coords[4],5.237,-81.678) && at(get("w1-main")?.coords[1],5.326,-95.004))
    southBend({surface,place,get,patch,at,fixture,ll},outer);
  // A narrow upstand under the drain outlets, independent of the road.
  surface("toe","下の道の側溝",null,toes.map(([a,d,z])=>[a,d+.177,z+.043]),
    toes.map(([a,d,z])=>[a,d-.227,z+.076]),{kind:"slab",paving:"apronConcrete",groundBlend:.104});

  // One tall run followed by two shorter runs. The transition points
  // are estimates. Reuse the last existing bay in front of the tree.
  for(let i=0;i<stations.length-1;i++){
    const [l,d,,H,z]=stations[i], [r,e,,K,v]=stations[i+1];
    const turn=Math.atan2(d-e,r-l),width=Math.hypot(r-l,d-e);
    const a=(l+r)*.5,b=(d+e)*.5;
    const depth=2.85,h=(H+K-z-v)*.5;
    const old=i===5 ? bays[0] : null;
    const key=old?.id || "deck-south-bank-bay-"+i;
    const shape=fixture(key,old?.name||"植栽棚と水抜き管",i<2?"laneTallBay":"laneMiddleBay",
      a-depth*.5*Math.sin(turn),-b+depth*.5*Math.cos(turn),width+.024,depth,h,turn);
    shape.groundRef=ll(a,-b-.36);
    if(old)patch(old,shape);
    else place(shape);
    // A few natural groups occupy the roadside cells. Do not populate
    // every opening or repeat a regular interval up the bank.
    const rows=[[1,3,6],[2,5,4],[2,4],[2,1,5,7],[1,3,4],[1,4,5]][i];
    for(const [k,j] of rows.entries()){
      const source=i<=2 ? get("film-crib-plant-"+([0,3,6][i]+k)) : null;
      if(source && (source.streetFixture!=="cribPlants" || !at(source.groundRef,20.211,-78.301)))continue;
      const u=(i+3*j+k)%2 ? .452 : -.572;
      const ratio=width/2.45;
      const x=u*ratio,offset=2.364*j/(i<2?8:7)+.16;
      const o=x*Math.sin(turn)+offset*Math.cos(turn);
      const g=(.131+j*.566)*h/(i<2?5.236:4.67);
      const shrub=fixture(source?.id||"deck-south-bank-plant-"+i+"-"+k,
        source?.name||"擁壁の低木","cribPlants",a+x*Math.cos(turn)-offset*Math.sin(turn),
        -b+o,.71,.299,g+.266,turn);
      const data={...shrub,groundRef:shape.groundRef,base:g,cribCanopy:.401+.231*((7*i+k)%4)};
      if(source)patch(source,data);
      else place(data);
    }
  }

  // Corner beyond the last exposed pipe, then the recess occupied
  // by the leaning stem in 168.867 s. The right cheek meets the stair.
  const ref=ll(21.65,-80.22);
  patch(wall,{groundRef:ref,height:4.21,step:undefined,cuts:undefined,
    coords:[[19.06,76.18],[19.06,75.782],[23.337,75.754],[23.337,76.18]].map(([a,d])=>ll(a,-d))});
  patch(bays[1],{height:4.247,groundRef:ref,streetFixture:"laneShelfBack",
    coords:[[19.03,75.827],[23.337,75.795],[23.337,77.711],[19.03,77.743]].map(([a,d])=>ll(a,-d))});
  place({...fixture("deck-bank-wall-s","下の道の石積みの隅","laneWing",19.074,-78.153,.248,2.863,4.463,0),
    groundRef:ref});
  surface("recess","西1号館の桜の根床",base,
    [[19.06,79.51,23.905],[21.1,79.54,23.913],[23.33,79.49,23.921]],
    [[19.06,76.03,23.87],[21.1,76.03,23.877],[23.33,76.03,23.87]],
    {kind:"soil",paving:"rootBed",groundBlend:.18});
  surface("soil","扇形階段の南側の植栽帯",null,
    [[18.94,81.15,23.914],[19.54,82.874,23.925],[21.89,82.905,23.927],[23.258,82.905,23.956]],
    [[18.94,79.34,23.906],[19.54,78.762,23.925],[21.89,78.732,23.934],[23.258,78.635,23.937]],
    {kind:"soil",paving:"rootBed",bankLitter:true,groundBlend:.189});

  const bank=get("w9-hedge-bank"),end=get("w9-crib-s-hedge");
  if(bank?.height===.9 && at(bank.coords[0],16.951,-73.545) && at(bank.coords[2],22.889,-75.712))
    patch(bank,{height:.368,thickness:.515,laneBed:"edge",coords:[ll(18.79,-75.989),ll(22.916,-75.644)]});
  if(end?.height===.9 && at(end.coords[0],16.881,-77.839))
    patch(end,{height:.55,thickness:.518,laneBed:"edge",coords:[ll(15.302,-76.5),ll(18.964,-76.103)]});
  const hedge=get("w1st-hedge-s"),bed=get("w1st-planter-s");
  if(bed?.height===.2 && at(bed.groundRef,25.099,-74.721) &&
     hedge?.height===.9 && at(hedge.coords[0],27.249,-75.449)){
    patch(hedge,{height:.145,thickness:.396,laneBed:"stair"});
    patch(bed,{lanePlanter:true});
  }

  // The line is visible above the shelves. Heights follow the road
  // and the post spacing follows its northern continuation.
  const rail=get("w9-rail-se");
  if(rail?.height===1.1 && at(rail.coords[0],62.18,-76.943))
    place({id:"deck-south-bank-rail",name:"植栽棚の上の防護柵",type:"wall",
      kind:"rail",thickness:.174,height:.898,bars:3,laneGuard:true,
      coords:[[5.23,79.13],[7.986,78.442],[10.801,77.617],[13.715,76.905],
        [16.667,76.413],[19.592,75.641],[22.57,75.341],[25.472,75.251],[26.927,75.244]]
        .map(([a,d])=>ll(a,-d))});
}

// 151.267, 154.2 and 157.333 s. A continuous turn into the lower
// lane. Leave the existing side street beyond the turn and the
// entrance of West 1 at their original floor levels.
function southBend({surface,place,get,patch,at,fixture,ll},outer){
  const shoulder=[[3.35,94.387,23.65],[3.39,93.35,23.66],[3.576,91.736,23.673],
    [4.075,90.131,23.692],[4.654,89.135,23.702]];
  surface("bend","西1号館南のカーブ",null,shoulder.concat([outer[0]]),
    [[.087,94.387,23.65],[.081,92.22,23.669],[.085,89.514,23.69],
      [.088,86.258,23.74],[.437,84.74,23.774],[5.24,82.543,23.816]],
    {kind:"road",paving:"campusAsphalt",groundBlend:.135});

  // The first exposed bay runs up to the corner of the existing
  // terrace. The precise end hidden by the shelter is approximate.
  const angle=Math.atan2(1.447,3.178);
  const corner=fixture("deck-south-bank-end","曲がり角の植栽棚","laneTallBay",
    3.651-1.012*Math.sin(angle),-83.266+1.012*Math.cos(angle),3.533,2.024,5.609,angle);
  place({...corner,groundRef:ll(3.151,-84.292)});
  const soil=[[5.245,94.387,23.704],[5.239,93.869,23.759],[5.464,93.279,23.793],
    [5.681,92.625,23.783],[6.216,92.119,23.773],
    [6.742,91.56,23.765],[8.03,91.55,23.756],[9.981,91.4,23.79],
    [12.295,91.375,23.833],[14.627,91.28,23.864],[16.829,90.193,23.812],[17,90.186,23.756]];
  const lip=shoulder.concat(outer);
  const edge=(d,z)=>lip.map(([a,o,h],i)=>{
    const [x,y]=soil[i],L=Math.hypot(x-a,y-o);
    return [a+d*(x-a)/L,o+d*(y-o)/L,h+z];
  });
  surface("roots","西1号館前庭の大木の根元",null,edge(.132,.097),soil,
    {kind:"soil",paving:"rootBed",bankLitter:true,groundBlend:.37});
  surface("kerb","西1号館南の縁石",null,lip.map(([a,d,z])=>[a,d,z+.09]),edge(.142,.101),
    {kind:"slab",paving:"apronConcrete",groundBlend:.073});
  for(const [id,a,d,h,diameter] of [["w1-tree-1",9.118,89.71,25.9,1.07],["w1-tree-2",17.123,90.227,24.8,1.13]]){
    const tree=get(id);
    if(tree?.kind==="broad" && tree.height===h && !tree.trunkDiameter && at(tree.coords[0],a,-d))
      patch(tree,{trunkDiameter:diameter});
  }
}
