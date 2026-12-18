// The B1 and B2 photographs of the column maps in IMG_1077 and the two
// official floor maps place this stair beside the smaller lift. On pp. 8
// and 10 of lib201106.pdf the stroke pitch is the same in both directions.
// 12 lines from B2 (including those past the cut on the B1 sheet), then
// 13 back towards the B1 lobby. This is a plan count, not a filmed climb.
// Fit the transverse walls to the existing shafts before setting the pitch.
import { northAisle as A } from "./campus3dLibraryGrid.js";

const pier=[905967502,4011564047,3966773713,3969822878,235410217];
const lining=[411881936,1579063542,623198700,2191207463,2776848012,478912775,3144285245];
const left=7.077,inner=8.365,right=9.653,half=.085;
const top=38.222,base=38.774,pitch=.276,back=43.159;
const upperTurn=top+12*pitch,lowerTurn=base+11*pitch;
const first=12,last=13,mid=3.5*first/(first+last);
// Extend the cut 22 mm into the lining on three sides. The two floor
// tracings differ by a few millimetres, enough to expose a slab edge.
const cut=[
  [left-.022,top],[inner,top],[inner,base],[right+.022,base],
  [right+.022,back+.022],[left-.022,back+.022],
].map(A.coord);
const panel=(wall,x,y,u,v)=>({...wall,coords:[[x,y],[u,v]].map(A.coord)});
const endWall=w=>panel(w,left-.044,back+.045,right+.044,back+.045);
const divider=w=>panel(w,inner,41.935,inner,37.31);
const wallMatch=(f,items,h,original)=>{
  if(!f?.ceiling || !f.items?.length || !f.stairs || f.northStair)return false;
  const found=new Set(f.walls?.filter(w=>w.kind==="conc" && w.h===h && !w.doors?.length)
    .map(w=>original([w])));
  return items.every(i=>found.has(i));
};
const spot=(t,b,z)=>({
  ...A.place("dlight","readingSpot",t,b,.144,.144,z,0,z-.021),mount:"ceiling",
});

function highFloor(f,original){
  const items=f.items.filter(it=>it.style!=="suspended" ||
    ![3760329781,2962314693].includes(original([it])));
  // The old row of fluorescent fittings ran through three partitions.
  for(const [x,y] of [[7.677,36.634],[7.677,39.177],[9.051,38.268],[8.36,42.505]])
    items.push(spot(x,y,f.ceiling.z));
  const walls=f.walls.map(w=>{
    const i=pier.indexOf(original([w]));
    if(i===0)return divider(w);
    if(i===1)return endWall(w);
    if(i===2)return panel(w,right+.045,back,right+.045,36.053);
    if(i===3)return panel(w,left-.045,37.162,left-.045,back);
    return w;
  });
  walls.push({
    kind:"rail",t:.05,h:1.097,crossbars:3,
    coords:[[inner+half,base-.029],[right,base-.029]].map(A.coord),
  });
  return {...f,northStair:true,items,walls,
    holes:[...(f.holes||[]),{coords:cut,ceil:false}]};
}

function lowerFloor(f,original){
  // The transverse concrete closure is under the upper run, not a
  // full-height partition across its treads. Cap it at the soffit.
  const walls=f.walls.map(w=>{
    if(w.kind!=="conc")return w;
    const i=lining.indexOf(original([w]));
    if(i<0)return w;
    if(i===6)return panel({...w,h:mid+4*.14-.11},left-.009,40.427,inner-half+.007,40.427);
    const side={...w,h:3.5};
    if(i===0)return panel(side,inner,41.935,inner,39.512);
    if(i===1)return panel(side,inner,39.512,inner,38.698);
    if(i===2)return endWall(side);
    if(i===3)return panel({...side,t:.09},left-.045,37.791,left-.045,40.427);
    if(i===4)return panel(side,left-.045,40.427,left-.045,back);
    return panel(side,right+.045,37.075,right+.045,back);
  });
  const flight=(x,a,b,z0,rise,steps,side)=>({
    coords:[[x,a],[x,b]].map(A.coord),kind:"rubber",width:inner-left-half,
    z0,rise,steps,flush:true,northFlight:side,
  });
  const stairs=[...f.stairs,
    flight((inner+half+right)/2,base,lowerTurn,0,mid,first,"lower"),
    flight((inner-half+left)/2,upperTurn,top,mid,3.5-mid,last,"upper"),
  ];
  const deck={kind:"platform",style:"northLanding",z0:mid-.225,z1:mid,
    coords:[[left,upperTurn],[inner,upperTurn],[inner,lowerTurn],[right,lowerTurn],
      [right,back],[left,back]].map(A.coord)};
  const items=[...f.items,deck,spot(7.585,37.251,f.ceiling.z),spot(9.058,38.167,f.ceiling.z)];
  return {...f,northStair:true,items,walls,stairs,
    ceiling:{...f.ceiling,holes:[...(f.ceiling.holes||[]),{coords:cut}]}};
}

// Open a floor only if its landing is present in the source model. This
// preflight happens before slicing by storey, so section views agree too.
export function northStairPlan(features,original){
  const b1=features.find(f=>f.id==="lib-int-b1"),b2=features.find(f=>f.id==="lib-int-b2");
  if(b1?.z!==-4.5 || b2?.z!==-8 || !wallMatch(b1,pier,3.9,original) ||
    !wallMatch(b2,lining,3,original))return features;
  return features.map(f=>f===b1||f===b2?{...f,northStair:true}:f);
}

export function connectNorth(f,id,original){
  if(!f.northStair)return f;
  return id==="b1"?highFloor(f,original):lowerFloor(f,original);
}
