// Side stair next to the short entrance from Taki Plaza. On the 2011
// plans (lib201106, pp. 8 and 10) the return points at the reading room,
// one tread ahead of the lower run. The 24 risers are a plan fit. The
// passage outside the stair was added later and appears at 141–146 s
// in IMG_1077. Do not merge the stair door, corridor door and card gate.
import { stacks as S } from "./campus3dLibraryGrid.js";

const high=[3364195736,3335526285,3443920788,1269033220];
const low=[614979698,1541254898,4240206717,2901290000];
const oldHole=2251040645,oldGuard=2400133798,oldWeb=1516762057,oldDeck=4161269198;
const runs=[546273446,4041919175];
const left=23.44,inner=24.728,right=26.016,half=.085;
const top=11.815,pitch=.246,base=top+pitch,back=16.184;
const upperTurn=top+11*pitch,lowerTurn=base+11*pitch,mid=1.75;
const coords=pts=>pts.map(([x,b])=>S.coord([x,-b]));
const cut=coords([
  [left-.022,top],[inner,top],[inner,base],[right+.022,base],
  [right+.022,back+.022],[left-.022,back+.022],
]);
const wall=(x,b,u,d,t,h,kind="conc")=>({kind,h,t,coords:coords([[x,b],[u,d]])});
const spot=(x,b,z)=>({
  ...S.place("dlight","readingSpot",x,-b,.144,.144,z,0,z-.021),mount:"ceiling",
});

function enclosure(walls,h,up) {
  walls.push(
    wall(inner,11.556,inner,lowerTurn+.125,half*2,h),
    wall(right+.045,up?10.335:8.113,right+.045,back,.09,h),
    wall(left-.031,back+.045,right+.083,back+.045,.09,h),
  );
}

// IMG_1077, 132.47–142.50. Fitting the opposing wall planes to the
// white leaf puts the clear width at 1.82 m. The last 1.28 m narrows
// between two plain reveals. Split the run at the shared floor seam.
const reveal=(a,b)=>[8.686,9.81].map(y=>wall(a,y,b,y,.096,2.257,"wall"));
export function bridgePlan(features,original) {
  const f=features.find(q=>q.id==="taki-int-b1");
  if(!f || f.bridgeLink || f.z!==-4.5 || !f.walls?.length)return features;
  const turn=f.walls.find(q=>q.kind==="wall" && original([q])===2407569649);
  if(turn?.doors?.length!==1 || turn.doors[0][0]!==5.6 || turn.doors[0][1]!==7.1)return features;
  const run=27.748;
  const link=[...reveal(27.221,run),
    wall(run-.048,8.342,run-.048,8.728,.096,2.257,"wall"),
    wall(run-.048,9.769,run-.048,10.161,.096,2.257,"wall"),
    ...[8.291,10.212].map(y=>wall(run-.084,y,31.637,y,.096,2.257,"wall")),
  ];
  return features.map(q=>q===f?{...f,bridgeLink:true,walls:[...f.walls,...link]}:q);
}

function highFloor(f,original) {
  const holes=f.holes.map(q=>original([q])===oldHole?{...q,coords:cut,southOpening:true}:q);
  const walls=f.walls.filter(w=>{
    if(w.kind==="rail")return original([w])!==oldGuard;
    if(w.kind!=="conc")return true;
    const key=original([w]);
    // thresholdPlan has already adjusted this jamb to match the mat.
    return !high.includes(key) && key!==2643261365;
  });
  const h=3.9;
  enclosure(walls,h,true);
  walls.push(
    wall(left-.135,9.856,left-.135,16.678,.27,h),
    {...wall(inner+half,base-.029,right,base-.029,.05,1.097,"rail"),crossbars:3},
    // The exposed concrete head stops at the face of the white lobby.
    {...wall(23.305,8.63,23.305,9.864,.27,h),z0:2.156},
    {...wall(26.464,10.326,left-.01,10.326,.153,h,"wall"),
      doors:[[.492,1.472,"left"]],hardware:"stackHatch",doorHeight:2.107},
    {...wall(26.46,8.117,26.46,10.524,.128,h,"wall"),
      doors:[[.652,1.61,"left"]],hardware:"stackPassage",doorHeight:2.111},
    ...reveal(26.502,27.283),
  );
  const items=[...f.items,
    S.place("hatch","bridgeFloor",24.95,-9.19,3.02,2.284,.006,0,-.003),
    S.place("hatch","bridgeRecess",26.86,-9.248,.8,1.028,.006,0,-.003),
    S.place("white","bridgeSoffit",26.86,-9.248,.806,1.049,2.24,0,2.176),
    spot(25.223,9.238,f.ceiling.z),spot(24.072,11.638,f.ceiling.z),
    spot(24.04,13.79,f.ceiling.z),spot(25.377,12.567,f.ceiling.z),
    spot(24.717,15.555,f.ceiling.z),
  ];
  return {...f,holes,walls,items};
}

function lowerFloor(f,original) {
  const walls=f.walls.filter(w=>w.kind!=="conc" ||
    !(low.includes(original([w])) || original([w])===oldWeb));
  const h=3.5;
  enclosure(walls,h,false);
  // 457.0–457.97 s, reverse 562.93–563.60 s. Fit both top corners
  // independently. Opening 975 mm, soffit at 2.103, in the thicker wall.
  walls.push(
    {...wall(23.337,8.028,23.337,10.524,.33,h),
      doors:[[.566,1.541,"left"]],hardware:"stackExit",doorHeight:2.103},
    wall(23.486,7.99,23.67,7.99,.27,h),
    wall(left-.135,10.524,left-.135,16.645,.27,h),
    wall(left-.007,13.615,inner-half+.009,13.615,.092,mid+3*mid/12-.104),
  );
  const flight=(x,a,b,z0,side)=>({
    coords:coords([[x,a],[x,b]]),kind:"rubber",width:inner-left-half,
    z0,rise:mid,steps:12,flush:true,southFlight:side,
  });
  const stairs=f.stairs.map(s=>{
    const i=runs.indexOf(original([s]));
    if(i===0)return flight((inner+half+right)/2,base,lowerTurn,0,"lower");
    if(i===1)return flight((inner-half+left)/2,upperTurn,top,mid,"upper");
    return s;
  });
  const deck={kind:"platform",style:"southLanding",z0:mid-.225,z1:mid,
    coords:coords([[left,upperTurn],[inner,upperTurn],[inner,lowerTurn],[right,lowerTurn],
      [right,back],[left,back]])};
  const items=f.items.map(it=>it.kind==="platform" && original([it])===oldDeck?deck:it);
  items.push(spot(24.446,9.17,f.ceiling.z),spot(25.43,11.423,f.ceiling.z),
    S.place("white","bridgeAlarm",23.112,-9.955,.235,.118,1.731,-Math.PI/2,1.258),
    S.place("white","bridgeSign",22.977,-9.092,.293,.058,2.758,-Math.PI/2,2.457),
    S.place("white","bridgeRiser",23.046,-10.488,.105,.121,3.196));
  const holes=f.ceiling.holes.map(q=>original([q])===oldHole?{...q,coords:cut}:q);
  return {...f,walls,items,stairs,ceiling:{...f.ceiling,holes}};
}

// Check the original geometry in both storeys before slicing for section
// views. An edited platform, stair, partition or opening opts the pair out.
export function southStairPlan(features,original) {
  const b1=features.find(f=>f.id==="lib-int-b1"),b2=features.find(f=>f.id==="lib-int-b2");
  const match=(list,key)=>list?.find(q=>original([q])===key);
  const side=(floor,keys,h)=>keys.every(key=>{
    const w=match(floor.walls,key);
    return w?.kind==="conc" && w.h===h && w.t===.27 && !w.doors?.length;
  });
  if(b1?.z!==-4.5 || b2?.z!==-8 || !b1.items?.length || !b1.ceiling || b1.southStair ||
      b2.southStair || !side(b1,high,3.9) || !side(b2,low,3) ||
      match(b1.walls,oldGuard)?.kind!=="rail" || match(b2.walls,oldWeb)?.h!==4.6 ||
      match(b2.items,oldDeck)?.kind!=="platform" ||
      !match(b1.holes,oldHole) || !match(b2.ceiling?.holes,oldHole))return features;
  for(const [i,key] of runs.entries()){
    const s=match(b2.stairs,key);
    if(s?.steps!==10+i || s.width!==1.2 || s.rise!==mid || s.kind!=="rubber")return features;
  }
  return features.map(f=>f===b1||f===b2?{...f,southStair:true}:f);
}

export function connectSouth(f,id,original) {
  if(!f.southStair)return f;
  return id==="b1"?highFloor(f,original):lowerFloor(f,original);
}
