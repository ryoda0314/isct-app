// Axis in the editable deck plan. a increases towards the library, o to
// the east. Keep the surveyed objects with the deck, never on another site.
import { toXY, toLngLat } from "./campusCoordinates.js";
import { pitOutline } from "./campus3dVergePits.js";
import { promenadeJunction } from "./campus3dPromenadeJunction.js";
import { lawnPaths } from "./campus3dLawnPaths.js";
import { westLane } from "./campus3dWestLane.js";

const yaw = 7.9 * Math.PI / 180;
const s = Math.sin(yaw), c = Math.cos(yaw);
export const deckPoint = (a,o) => [41.5+a*s+o*c, 20.3+a*c-o*s];

// The DEM is sampled on a half-metre lattice. On slopes a half-texel
// offset is enough to hide individual boards. Leave space for the solid
// surface in the display tiles only. Do not move feet or the low rail.
export function promenadeSubgrade(sl) {
  if (sl.f.type!=="slope" || sl.f.material!=="wood" || !/^deck-ramp-(n|s1|s2)$/.test(sl.f.id)
      || sl.xy.length!==2 || sl.prof.s.length!==2) return sl;
  const [[x0,y0],[x1,y1]]=sl.xy, L=sl.cum[1];
  if (!(L>1)) return sl;
  const dx=(x1-x0)/L, dy=(y1-y0)/L;
  const clearance=Math.min(.072,.021+.58*Math.abs(sl.elev[1]-sl.elev[0])/L);
  const run=sl.f.id==="deck-ramp-n" ? L-1.12 : L;
  return {...sl,burn(x,y,v){
    const z=sl.burn(x,y,v);
    const u=(x-x0)*dx+(y-y0)*dy;
    if (u<-.63 || u>run) return z;
    const t=Math.max(0,u/L);
    const d=(y-y0)*dx-(x-x0)*dy-sl.cv[0]*(1-t)-sl.cv[1]*t;
    const inside=sl.hwv[0]*(1-t)+sl.hwv[1]*t-Math.abs(d);
    // The two skew ramps have solid cladding. Seen from a low seat
    // (S__47104062,64), an elevated DEM sample on the outside of a
    // board used to extrude turf triangles across that cladding.
    if(sl.f.id!=="deck-ramp-n" && inside<1.04 && inside>-.24 && v<z)
      return v+(z-v)*Math.max(0,(inside-.79)/.25)-clearance*Math.max(0,inside)/1.04;
    if (inside<0) return z;
    return z-clearance*Math.min(1,(run-u)*3,(u+.63)*4);
  }};
}

// The rain grid and walking terrain are queried in metres. The raw DEM
// drops away at the outer edge and now under the ramp too. Interpolate
// along the actual ramp axis, including the sideways run down to the lawn.
export function promenadeSurface(slopes) {
  const ramps=slopes.filter(sl=>sl.f.type==="slope" && sl.f.material==="wood" &&
    /^deck-ramp-(n|s1|s2)$/.test(sl.f.id) && sl.xy.length===2 && sl.prof.s.length===2);
  return (x,y)=>{
    for(const sl of ramps){
      if (x<sl.box[0] || x>sl.box[2] || y<sl.box[1] || y>sl.box[3])continue;
      const z=sl.burn(x,y,NaN);
      if(Number.isFinite(z))return z;
    }
    return null;
  };
}

// South to north. Existing root stations checked against 09LD4656-lp.
// h and inside reach are estimates from canopy returns, not trunk surveys.
// Where crowns overlap, the lower limbs in IMG_0494 and S__47104047-52
// take precedence. Do not restore the two missing northernmost trees.
//
// The 2023 crown at W1 predates the staked replacement in 52, 57 and
// IMG_0727 at 67.882 s. Its original bench is still in place.
// station, offset, height, projected reach over the walk, fork, lean
// (along, toward walk at fork), direction of low limb, crown density.
const west = [
  [50.65,-7.60, 4.7,1.9,1.46, .05, .03,  .24,.78],
  [59.25,-7.75, 9.6,4.7,1.62,-.12,-.16, 2.74,.80],
  [67.95,-7.60, 9.8,6.6,1.38, .24, .09,-1.55,.93],
  [76.10,-7.65,11.0,6.8,1.50,-.21, .23,  .65,.94],
  [83.75,-7.70,10.6,6.5,1.73, .15,-.38,-2.87,.92],
  [90.94,-7.85,12.8,6.4,1.65,-.18, .23,-1.08,1.0],
  [98.15,-7.70,10.0,5.1,1.48, .35, .23,  .63,.86],
  [106.89,-7.85,11.5,7.3,1.24, .14, .36, 2.73,1.0],
];
const east = [
  [50.75,7.15,10.2,5.2,1.31, .13, .12,  .51,.98],
  [59.65,6.85, 6.2,3.4,1.43,-.14, .21, 2.41,.61],
  [68.00,6.80, 8.9,4.5,1.53,-.32,-.09,-1.24,.89],
  [76.14,6.90,12.1,6.8,1.87, .11, .17, 2.87,.99],
  [83.51,6.75,11.3,5.2,1.61,-.08, .30, 1.77,.82],
  [90.70,7.00,12.0,6.9,1.84,-.33, .23,-2.78,.94],
  [98.30,6.90,10.8,5.8,1.37,-.32, .06, 1.20,.79],
  [106.85,7.00,12.0,7.0,1.51,-.15,-.26,-2.79,.96],
];

function cherry(f) {
  const m = /^deck-cherry-([we])([1-8])$/.exec(f.id);
  if (!m || f.kind!=="cherry" || f.trunkDiameter!==.92 || f.forkHeight!==1.48) return f;
  const i = Number(m[2])-1, side = m[1]==="w" ? 1 : -1;
  const [a,o,height,reach,forkHeight,along,inward,phase,density] = (side===1 ? west : east)[i];
  const [x,y] = toXY(f.coords[0]), q = deckPoint(a,o);
  // Never substitute a survey for later manual edits.
  const originalCrown = 13 + ((i*2)%5)*.4;
  if (Math.abs(x-q[0])>.025 || Math.abs(y-q[1])>.025 ||
      f.height!==9.5+(i%3)*.5 || Math.abs(f.crown-originalCrown)>.01) return f;
  const replacement=side===1 && i===0;
  return {...f, height, forkHeight, crown:replacement ? 3.8 : Math.max(reach*2, height*.98),
    ...(replacement ? {sapling:"replacement",staked:true,trunkDiameter:.15} : {}),
    promenade:{side,along,inward,phase,density,reach,index:i,braced:side<0 && i===0}};
}

// The university's cherry guide records 14 Jindai Akebono planted in
// March 2021. There are two series of seven low clusters outside the
// original rows in the 2023 survey. Keep the young tree *on* the deck
// separate. Positions are estimates, especially under the older crowns.
// [original editable id, station, offset, estimated 2026 height, crown]
const verge=[
  [5,46.69,-15.48,4.53,3.83], [4,55.10,-15.41,4.93,4.13],
  [3,63.37,-15.21,4.24,3.42], [2,72.01,-15.44,4.68,4.05],
  [6,80.01,-15.64,4.82,4.02], [7,87.40,-15.69,4.43,3.73],
  [1,94.44,-15.51,4.52,3.63],
  [8,46.67,14.20,4.61,3.92], [9,55.17,14.12,4.54,3.81],
  [10,63.85,13.94,4.28,3.58], [11,72.44,14.16,4.77,4.04],
  [12,79.98,14.05,4.62,3.83], [13,87.24,14.17,4.34,3.42],
  [14,94.46,13.78,4.54,3.70],
];
const originalYoung=[[114.4,-17.75],[72.9,-14.7],[60.6,-17.8],[54.7,-14.9],[40.1,-17.9]];
function at(ll,a,o) {
  if (!ll) return false;
  const [x,y]=toXY(ll), [u,v]=deckPoint(a,o);
  return Math.hypot(x-u,y-v)<.026;
}
function vergeTree([index,a,o,height,crown]){
  return {id:"deck-young-"+index,type:"tree",kind:"cherry",staked:true,
    name:"本館前のジンダイアケボノ",sapling:"jindai",coords:[toLngLat(deckPoint(a,o))],
    height,crown,trunkDiameter:.147, forkHeight:1.33, stakeSide:o>0 ? -1 : 1,
    ...(o>0 ? {vergePit:[1.38,.91]} : {})};
}

// S__47104057/58/61–64, 73–76/78 and IMG_0727 116.087–123.957 s.
// Only two cantilever seats, both on the lawn north of the diagonal.
// Never hide a moved tree, relocated seat or reworked fixture.
function superseded(f) {
  // S__47104069–71 and 78: the edge nearest the main building is
  // open. X panels are positively visible in the north in 0492–0494.
  if (/^deck-xrail-e[12]$/.test(f.id) && f.kind==="xbrace" && f.rim && !f.bay &&
      f.height===1 && f.thickness===.05 && f.coords.length===2) {
    const ends=f.id.endsWith("1")?[.30,26.60]:[29.60,57.50];
    return ends.every((a,i)=>at(f.coords[i],a,10.8));
  }
  if (f.id==="deck-young-deck")
    return f.kind==="cherry" && f.staked && f.height===4.5 && f.crown===3.5 && at(f.coords[0],16,-6);
  if (f.id==="deck-bench-young")
    return f.style==="treeSeat" && f.height===.42 && f.thickness===.3 && f.coords.length===5 &&
      [[14.7,-7],[17.3,-7],[17.3,-5],[14.7,-5],[14.7,-7]].every((p,i)=>at(f.coords[i],...p));
  if (f.id==="deck-lawn-bench-3" || f.id==="deck-lawn-bench-4") {
    const a=f.id.endsWith("3") ? 14.6 : 9.6;
    return f.style==="cantilever" && f.height===.42 && f.thickness===.78 &&
      f.coords.length===2 && at(f.coords[0],a,-12.3) && at(f.coords[1],a+1.8,-12.3);
  }
  return false;
}

// Ginkgo row on the west lawn. 2023 LP returns grouped by height and
// by direction, with +a towards the library and +o towards the deck.
// Radii are envelopes in metres, not the lengths of individual limbs.
// Sector 0 looks along the walk. Sector 2 looks across it to the east.
// The shrub in the NW sector of no. 3 is lower and separate from its crown.
const lawnRow=[
  [[20.40,-23.40,15.4,8.7],20.43,-23.89,15.4,.90,2.28,
    [4.4,4.3,3.9,4.6,4.6,4.6,4.3,4.4],[4.1,3.7,3.1,4.2,4.3,3.1,3.5,4.3],[2.5,2,1.9,2.5,2.6,1.9,1.7,2.2]],
  [[35.60,-24.40,12.7,7.8],36.43,-24.10,12.6,.81,2.12,
    [3.8,3.1,3.4,3.1,3.7,4.1,4,3.7],[3.1,2.8,2.1,2.4,2.7,3.3,3.2,3],[1.9,1.8,1.4,.9,1.4,1.7,1.9,1.9]],
  [[49.40,-23.60,13.1,8.0],50.25,-24.00,13.2,.86,2.25,
    [3.9,3.9,3.5,4,3.2,3.4,3.5,3.4],[2.9,3.1,2.6,2.6,2.6,2.9,2.9,3.2],[1.4,1.3,.9,1.2,.8,.6,1.4,2]],
  [[62.50,-23.50,17.8,8.8],63.82,-23.82,17.8,.95,2.52,
    [3.3,2.8,2.9,3.5,2.3,2.2,2.7,3.6],[3.5,3.1,3.3,3.7,3.2,3.6,3.7,3.1],[2.1,1.6,2.4,2.8,2.7,2.5,2.1,1.9]],
  [[90.50,-23.50,15,9],91.22,-23.90,13.4,.84,3.08,
    [3.2,3.5,3,4.1,4.7,3.7,3.4,3],[3,3.1,3.2,3.5,3.4,3.1,3,3.2],[1.9,1.4,1.8,2.7,2.1,2,1.9,1.8]],
];

// Low non-ground returns in the same eight sectors (metres above
// the lawn). Missing/occluded returns are interpolated in the model.
const lowerEdge=[
  [3.13,2.85,3.28,3.31,3.12,3.37,3.61,3.25],
  [3.66,3.83,3.03,2.87,3.43,2.56,3.06,3.53],
  [3.54,3.84,4.09,4.12,2.71,3.36,4.9,3.54],
  [2.16,5.3,4.01,3.9,4,null,5.16,2.29],
  [3.72,3.95,3.76,4.24,3.79,4.39,4.76,5.21],
];
function westGinkgo(f) {
  const i=6-Number(f.id.slice(-1));
  const [old,a,o,height,trunkDiameter,clear,...radii]=lawnRow[i];
  if(f.kind!=="ginkgo" || f.coords.length!==1 || f.lawnCrown || f.trunkDiameter ||
     f.height!==old[2] || f.crown!==old[3] || !at(f.coords[0],old[0],old[1]))return f;
  return {...f,coords:[toLngLat(deckPoint(a,o))],height,crown:2*Math.max(...radii.flat()),
    trunkDiameter,fallDelay:f.fallDelay ?? 6,lawnCrown:{clear,radii,lower:lowerEdge[i]}};
}

// The 4 tall, separate summits behind the lawn, visible from 56/59
// and 67/76. Keep the west buildings' original ground contacts and
// the smaller broadleaf halfway between the two pairs. Last array:
// lateral reach in five height bands, from the lowest whorl upwards.
const skyline=new Map([
  ["w1-tree-1",[9.118,-89.710,25.9,13,26.1,.3,-.2,[6.2,6.4,5.8,4.2,.9]]],
  ["w1-tree-2",[17.123,-90.227,24.8,13,25.1,.3,.5,[6.7,6.9,6.4,4.5,1.2]]],
  ["w9-tree-1",[35.857,-89.455,25,12,25.6,1.66,.4,[7.1,7.35,6.8,4.8,1.1]]],
  ["w9-tree-2",[47.860,-89.494,23.5,10.5,24.3,-.3,.3,[5.2,5.35,4.8,3.15,.78]]],
]);

function fittings(f) {
  if(f.type==="tree" && f.kind==="broad" && !f.trunkDiameter && skyline.has(f.id)) {
    const [a,o,h,d,height,da,doo,radii]=skyline.get(f.id);
    if(f.height===h && f.crown===d && f.coords?.length===1 && at(f.coords[0],a,o))
      return {...f,kind:"cedar",height,crown:2*Math.max(...radii),
        skylineCedar:{dx:s*da+c*doo,dy:c*da-s*doo,radii}};
  }
  if(f.id==="rd-h-lawn-w" && f.kind==="lawn" && f.paving==="grass" &&
     f.coords?.length===31 && at(f.coords[18],0,-10.648) &&
     at(f.coords[19],5.404,-10.648) && at(f.coords[20],97.734,-10.502)){
    const frame=[[0,0],[100,0],[0,100]].map(q=>toLngLat(deckPoint(...q)));
    return {...f,westLawn:{frame,trees:[],seats:[]}};
  }
  if(/^deck-ginkgo-[2-6]$/.test(f.id))return westGinkgo(f);
  if(/^deck-lawn-bench-[12]$/.test(f.id) && f.style==="cantilever" &&
     f.height===.42 && f.thickness===.78 && f.coords?.length===2){
    // Positions from two clusters of LP returns, profile from the near
    // and far ends in 62 and 64. A visitor sits in the flat middle.
    const [old,a]=f.id.endsWith("1")?[49.2,49.57]:[44.7,44.88];
    if(at(f.coords[0],old,-12.2) && at(f.coords[1],old+1.8,-12.2)){
      const point=t=>toLngLat(deckPoint(a+t,-12.40));
      return {...f,coords:[point(0),point(1.53)],height:.369,
        thickness:.78,lawnSeat:true,groundRef:point(.765)};
    }
  }
  // Lamp between the green notice and the fourth ginkgo. Keep the id
  // shared with the nighttime point light and the wet ground reflection.
  if(f.id==="rd-h-path-light-5" && f.streetFixture==="gardenLamp" && f.height===.54 &&
     f.coords?.length===4 && at(f.groundRef,54.532,-24.628) &&
     [[54.42,-24.74],[54.42,-24.516],[54.644,-24.516],[54.644,-24.74]].every((p,i)=>at(f.coords[i],...p))) {
    const moved=fixture(f.id,f.name,f.streetFixture,53.22,-22.86,.224,.224,.54);
    return {...f,coords:moved.coords,groundRef:moved.groundRef};
  }
  if (f.type==="stairs" && f.coords?.length===2 && !f.treadFinishes){
    // Two exposed timber treads and three drops. The first walking
    // interval is already part of the wing, see IMG_0727 34.467–36.333.
    if(f.id==="deck-steps-wing-s" && f.width===1.8 && f.material==="wood" && f.steps?.[0]===3 &&
       !f.z?.some(Number.isFinite) && at(f.coords[0],97.94,-20.4) && at(f.coords[1],96.305,-20.401))
      return {...f,coords:[98.34,96.906].map(a=>toLngLat(deckPoint(a,-20.42))),
        width:1.88,promenadeTread:"lawn",wingLanding:true,walkTreads:true};
    // Both treads have three bright strips in S__47104057/58. Keep
    // the original flights, including the less certain eastern risers.
    if (/^deck-steps-lawn-[ab]$/.test(f.id) && f.steps?.[0]===2 && f.material==="wood")
      return {...f, promenadeTread:"lawn"};
    if (/^deck-steps-e[123]$/.test(f.id) && f.steps?.[0]===3 && !f.material)
      return {...f, promenadeTread:"road"};
  }
  // S__47104050: stripes angle towards the library. 2023 intensity peaks
  // repeat every .9 m along bearings 59.4 and 58.9 degrees respectively.
  if ((f.id==="tsz-cw-2" || f.id==="tsz-cw-3") && f.type==="crosswalk" &&
      f.width===3 && f.coords.length===2) {
    const second=f.id.endsWith("2");
    const [p,q]=second ? [[58.98,11.24],[58.99,19.74]] : [[90.28,11.18],[90.29,19.68]];
    if(at(f.coords[0],...p) && at(f.coords[1],...q)){
      const ends=second ? [[59.52,12.78],[63.16,17.37]] : [[90.71,12.53],[94.96,17.78]];
      return {...f,width:second ? 2.53 : 2.38,coords:ends.map(t=>toLngLat(deckPoint(...t)))};
    }
  }
  // Cross-grain in 49/50, 52 and 57. The central aisle, diagonal spurs
  // and the path to the hall each keep their own existing course.
  if (/^deck-side-(w2|w3|e2|e3|w3-north)$/.test(f.id) && f.kind==="wood" &&
      f.boards?.[0]===.12 && f.boards[1]===7.9) return {...f,boards:[.12,97.9]};
  if (/^deck-young-[1-5]$/.test(f.id) && f.staked && f.kind==="cherry" &&
      f.height===4.5 && f.crown===3.5) {
    const n=Number(f.id.slice(-1));
    if (at(f.coords[0],...originalYoung[n-1]))
      return {...f,...vergeTree(verge.find(([k])=>k===n))};
  }
  if (/^deck-disc-lamp-[1-4]$/.test(f.id) && f.height===3.15 && f.panels?.length===2 &&
      f.members?.length===3 && f.panels[1].zs?.[0]===3.52) {
    const i=Number(f.id.slice(-1))-1;
    if (at(f.groundRef,i<2 ? 8.6 : 27.9,[-5.08,5.07,-5.09,5.03][i])) {
      const [a,o]=[[7.95,-5.62],[7.95,5.03],[27.9,-5.14],[27.9,5.03]][i];
      return fixture(f.id,f.name,"deckSaucer",a,o,.15,.15,2.724);
    }
  }
  if ((f.id==="jm-tree-11" || f.id==="jm-tree-18") && f.kind==="broad" && f.crown===7.8)
    return {...f, kind:"round", crown:f.id==="jm-tree-11"?9.4:9.84, vergeCrown:true};
  // Through the fork in 69/70, the foliage descends to the level of
  // the notice boards. Separate it from the bare cherry in front.
  if(f.id==="jm-tree-31" && f.kind==="broad" && f.height===17.5 &&
      f.crown===8.6 && at(f.coords[0],46.88,24.02))
    return {...f,kind:"round",vergeCrown:true,crown:9.43};
  if(f.kind==="ginkgo" && (
      (f.id==="jm-tree-29" && f.crown===9.1 && at(f.coords[0],61.13,23.25)) ||
      (f.id==="jm-tree-23" && f.crown===7.7 && at(f.coords[0],75.37,22.97))))
    return {...f,canopyApron:true};
  if (f.type==="tree") return cherry(f);
  // The west seat frames the lawn in S__47104057/58. At the opposite
  // tree a row of 2023 returns ends on a diagonal, not a square corner.
  // Keep the back and sides of the seat but free the path to the steps.
  if (/^deck-bench-[ew]1$/.test(f.id) && f.style==="treeSeat" && f.thickness===.32 &&
      f.height===.42 && f.coords.length===5) {
    const east=f.id==="deck-bench-e1", a=east?49:48.9, o=east?5.4:-9.35;
    const original=[[a,o],[a+3.5,o],[a+3.5,o+3.5],[a,o+3.5],[a,o]];
    if (original.every((v,i)=>at(f.coords[i],...v))) {
      const loop=east ?
        [[49.59,5.49],[51.33,5.49],[52.21,6.56],[52.21,8.32],[49.59,8.32]] :
        [[49.19,-9.05],[52.19,-9.05],[52.19,-6.14],[49.19,-6.14]];
      return {...f,coords:[...loop,loop[0]].map(q=>toLngLat(deckPoint(...q)))};
    }
  }
  if (f.id==="deck-bench-e7" && f.style==="treeSeat" && f.thickness===.32) {
    // S__47104049/50. The seat next to the sign is shorter than its
    // northern neighbour. The two views resolve both pairs of end feet.
    const [x,y]=toXY(f.coords[0]), q=deckPoint(96.55,5.15);
    if(Math.hypot(x-q[0],y-q[1])<.025) {
      const coords=[[97.12,5.44],[99.66,5.44],[99.66,8.37],[97.12,8.37],[97.12,5.44]];
      return {...f,thickness:.29,coords:coords.map(p=>toLngLat(deckPoint(...p)))};
    }
  }
  if (f.id==="deck-xrail-ne" && f.height===1 && f.coords.length===2) {
    const [x,y]=toXY(f.coords[0]), q=deckPoint(91.8,10.8);
    if(Math.hypot(x-q[0],y-q[1])<.03)
      return {...f,coords:[toLngLat(deckPoint(95.85,10.8)),f.coords[1]],
        paired:true,crosses:24,height:.949};
  }
  if (/^deck-xrail-e[1-3]$/.test(f.id) && f.height===1 && !f.bay)
    return {...f,paired:true,crosses:f.id.endsWith("1")?24:26,height:.949};
  if (f.id==="deck-xrail-ne-end" && f.bay===1.3)
    return {...f, crosses:6, paired:true};
  if (f.id==="deck-xrail-nw" && f.bay===1.6)
    return {...f, crosses:5}; // four exposed, one behind the notice
  if ((f.id==="deck-sign-ne" || f.id==="deck-sign-nw") && f.z===.46) {
    // Signs are mounted to the outside face. Otherwise the braces pass
    // through the lettering and the top stands above the railing.
    const o=f.id.endsWith("ne") ? 4.99 : -5.91;
    return {...f,z:.14,coords:[toLngLat(deckPoint(121.355,o))]};
  }
  if (f.id?.startsWith("deck-lowrail-") && f.height===.3) return {...f,height:.103};
  if (f.id==="deck-ground" && f.faces?.length===16 && f.coords.length===16)
    return {...f,faces:f.faces.map((face,i)=>{
      if(!face?.deck)return face;
      if(i===6||i===10)return {...face,piers:i===6?9:7};
      if((i===14||i===15) && face.postPitch===.9 && !face.piers)
        return {...face,lawnLip:true};
      return face;
    })};
  return f;
}

function roadDetails(out,add) {
  // The nearest dark rectangles lie on asphalt, outside the deck steps.
  // A strip of paving separates the far kerb from the notice boards.
  const ll=(a,o)=>toLngLat(deckPoint(a,o));
  const bed=(id,name,kind,paving,points)=>add({id,name,type:"surface",kind,paving,
    coords:points.map(q=>ll(...q)),pavingBearing:7.9});
  for(const f of out.filter(t=>t.vergePit)){
    add({id:f.id+"-soil",name:"ジンダイアケボノの植え桝",type:"surface",kind:"soil",paving:"rootBed",
      coords:pitOutline(f).map(toLngLat)});
  }
  if(!out.some(f=>f.id==="tsz-road" && f.kind==="road"))return;
  // White display and roadside clip behind the low branch. The glazing
  // has a post at each visible joint. The bay behind the trunk is inferred.
  if(out.some(f=>f.id==="jm-tree-31" && f.vergeCrown)) {
    [2,1,0].forEach((variant,i)=>add(fixture("deck-east-posting-"+i,
      "手島像の南の掲示板","deckPosting"+variant,52.52+1.57*i,20.92,1.56,.152,1.905,westward)));
    add({id:"deck-east-shrub",type:"wall",kind:"hedge",name:"事務局前の歩道に沿う低木",
      coords:[ll(41.52,24.79),ll(41.74,21.60),ll(44.38,21.78)],height:1.72,thickness:1.14});
  }
  const line=(n,kind,a,b,width)=>add({id:"deck-verge-line-"+n,name:"桜並木東側の路面標示",
    type:"marking",kind,width,coords:[ll(...a),ll(...b)]});
  // Seven and eight bars are estimates. Their centres, the two stop bars
  // and the centre line were fitted separately. Do not bridge the gap
  // across the crossing or cover the soil under a tree.
  line(1,"stop",[57.97,14.08],[57.97,17.28],.363);
  line(2,"stop",[89.58,13.95],[89.58,17.14],.367);
  line(3,"solid",[50.29,14.96],[57.82,14.96],.119);
  line(4,"solid",[65.21,14.94],[89.39,14.94],.118);
  line(5,"solid",[95.58,14.91],[98.43,14.91],.112);
  line(6,"solid",[96.11,14.17],[98.32,11.69],.11);
  // Do not put a full-width crossing on the very weak central return.
  // Three worn strips at the southern stairs are recoverable in 2023.
  for(const [i,o] of [14.37,16.17,17.07].entries())add({
    id:"deck-verge-worn-"+i,name:"本館寄りの階段前の白線",type:"marking",
    kind:"solid",width:.39,finish:"faded",coords:[ll(26.94,o),ll(29.74,o)]});
  bed("deck-verge-pavers","掲示板前の舗装","brick","herring",
    [[81.43,18.42],[108,18.42],[108,19.93],[81.43,19.93]]);
  bed("deck-verge-kerb","掲示板前の縁石","slab","apronConcrete",
    [[81.43,18.34],[108,18.34],[108,18.46],[81.43,18.46]]);
}

const north=-Math.PI/2, westward=Math.PI;
function fixture(id,name,streetFixture,a,o,width,depth,height,rot=north) {
  const x=Math.cos(rot), y=Math.sin(rot);
  const ll=(u,v)=>toLngLat(deckPoint(a+u*x+v*y,o+u*y-v*x));
  const w=width/2,d=depth/2;
  return {id,name,streetFixture,type:"building",height,groundRef:ll(0,0),
    coords:[ll(-w,-d),ll(w,-d),ll(w,d),ll(-w,d)]};
}

// IMG_0492–0494, S__47104049/50, IMG_0727 5.867, 10.533, 15.667,
// 49.19 and 56.08. In 09LD4656-lp the first four pairs of circular
// caps form isolated clusters at TP 36.83–36.89. The last pair is
// less certain under interlocking crowns. Keep the four southern lights.
const posts=[
  [112.60,5.00,112.58,-5.89],
  [95.26,4.95,95.27,-5.88],
  [80.95,5.09,80.84,-5.83],
  [64.58,5.05,64.40,-5.78],
  // S__47104069 and 70. The west cap is above the diagonal board joint.
  [47.14,5.04,46.97,-5.78],
];
function addFittings(add) {
  posts.forEach(([a,o,b,p],i)=>{
    for(const [u,v,suffix] of [[a,o,"e"],[b,p,"w"]])
      add(fixture("deck-row-lamp-"+suffix+(i+1),"桜並木の円盤灯","deckSaucer",u,v,.15,.15,2.724));
  });
  add(fixture("deck-tree-lectern","桜並木の説明板","deckLectern",112.55,5.58,.45,.283,1.002,north-.33));
  add(fixture("deck-no-cycle","北口の自転車通行禁止標識","deckDismount",121.29,4.04,.41,.332,1.183,north-.42));
  add(fixture("deck-lawn-notice","本館前の芝生の案内板","deckLawnNotice",54.79,-22.13,.904,.05,1.192,0));
  // One separate case, then eleven narrower divisions. Approximate the
  // observed occupied portions and keep blank bays empty (IMG_0494).
  [1,5,2,0,0,0,0,3,4,2,1,2].forEach((variant,i)=>{
    const a=100.62-1.57*i-(i?.25:0);
    add(fixture("deck-verge-case-"+(i+1),"並木の東向かいの掲示板","deckPosting"+variant,
      a,20.38,1.56,.152,1.905,westward));
  });
  for (const station of verge) if (station[0]>5) add(vergeTree(station));
  // 09LD4656: a separate tall crown by the side entrance, and a much
  // smaller one between the two existing trees behind the display cases.
  // Leave the entrance and the pedestrian connection at the crossing open.
  for(const [id,a,o,height,crown,kind,trunkDiameter] of [
    ["ginkgo",116.73,22.74,17.6,8.84,"ginkgo",.76],
    ["understory",95.74,23.18,6.63,5.47,"round",.24],
  ]) add({id:"deck-verge-"+id,type:"tree",name:"東側掲示板通りの木",
    coords:[toLngLat(deckPoint(a,o))],height,crown,kind,trunkDiameter,vergeCrown:true});
  for(const [i,start,end] of [[1,82.96,88.58],[2,92.1,101.81]])
    add({id:"deck-verge-hedge-"+i,type:"wall",name:"掲示板裏の低木",
      kind:"hedge",height:.83,thickness:1.24,
      coords:[start,end].map(a=>toLngLat(deckPoint(a,21.38)))});
}

export function promenadePlan(features) {
  const deck=features.find(f=>f.id==="deck-ground" && f.elev===34.3);
  if (!deck || !deck.coords?.length) return features;
  const [x,y]=toXY(deck.coords[0]), first=deckPoint(4.46,-9.45);
  if (Math.hypot(x-first[0],y-first[1])>.04) return features;
  const out=features.filter(f=>!superseded(f)).map(fittings);
  const ids=new Set(features.filter(f=>f.id?.startsWith("deck-")).map(f=>f.id));
  const add=f=>{if(!ids.has(f.id)) out.push(f);};
  promenadeJunction(out,add,deckPoint);
  lawnPaths(out,deckPoint);
  westLane(out,deckPoint,fixture);
  if(out.some(f=>f.wingLanding)) {
    add(fixture("deck-wing-plaque","IEEEマイルストーン記念銘板（単一モード半導体レーザ）",
      "deckWingPlaque",94.44,-18.21,.90,.88,.84,westward));
    add(fixture("deck-wing-light","張り出し南の庭園灯","gardenLamp",94.4,-23.4,.224,.224,.54));
  }
  if(features.some(f=>f.id==="deck-xrail-e2" && superseded(f)) ||
      ids.has("deck-edge-red-1")){
    // S__47104069/70, one narrow red marker and a pair. The feet are
    // concealed by the lip, so the offset and permanence are uncertain.
    [42.20,37.45,37.01].forEach((a,i)=>add(fixture("deck-edge-red-"+(i+1),
      "車道側の赤い目印","deckRedMarker",a,10.684,.205,.205,.48)));
  }
  addFittings(add);
  // A small dark hollow at the heel of *each* seat in 62 & 63.
  // Separate the exposed soil from standing water. It does not rain
  // permanently, and this shallow footprint does not alter the DEM.
  for(const f of out.filter(f=>f.lawnSeat)){
    const north=f.id.endsWith("1"),[a,o]=toXY(f.groundRef);
    const footprint=[
      [-.83,.03],[-.72,-.12],[-.33,-.20],[.21,-.14],[.68,-.08],[.84,.04],
      [.83,.26],[.73,.45],[.39,.54],[-.17,.57],[-.41,.51],[-.58,.41],[-.79,.32],
    ];
    const coords=footprint.flatMap(([u,v],i)=>{
      const [u1,v1]=footprint[(i+1)%footprint.length];
      const model=(x,y)=>toLngLat([a+s*x-c*y,o+c*x+s*y]);
      const depth=(north?.345:.356),scale=north?1:.93;
      return [model(u,depth+v*scale),
        model((u+u1)*.5+.037*Math.sin(i*13),depth+(v+v1)*.5*scale+.042*Math.cos(i*4))];
    });
    add({id:f.id+"-hollow",name:"芝生の腰掛けの下の土",type:"surface",
      coords,kind:"soil",paving:"rootBed",holdsWater:true});
  }
  if (out.some(f=>f.promenade?.braced))
    add(fixture("deck-low-branch-marker","桜の低い枝の手前の白い標識","deckBranchMarker",44.62,3.19,.345,.296,1.18,.08));
  roadDetails(out,add);
  const turf=out.find(f=>f.id==="rd-h-lawn-w" && f.westLawn);
  if(turf?.westLawn.frame){
    // The terrain workers receive only the features that modify
    // elevations. Attach the survey to the matching deck terrace.
    const ix=out.findIndex(f=>f.id==="deck-ground");
    if(!turf.grade && out[ix].westGrade==null)out[ix]={...out[ix],westGrade:true};
    const westLawn={frame:turf.westLawn.frame,trees:[],seats:[]};
    for(const f of out){
      if(f.lawnCrown || (f.sapling==="jindai" && f.stakeSide===1))
        westLawn.trees.push([...f.coords[0], f.lawnCrown ? 1.38 : .43]);
      if(f.laneTree && !["crook","split","lean"].includes(f.laneTree))
        westLawn.trees.push([...f.coords[0],.64+f.trunkDiameter*.96]);
      if(f.lawnSeat)westLawn.seats.push(f.groundRef);
    }
    // Keep the cutouts out of the ground-tile properties. The grass
    // builder alone needs the individual stone and ramp boundaries.
    const grassBorders=out.filter(f=>f.coords?.length>2 && (f.holdsWater || f.lawnFlag ||
      /^deck-(s[12]-w|slab-[ab]|lawn-stones-|brick-s)/.test(f.id) ||
      /^rd-h-(brickpath|south-landing)/.test(f.id))).map(f=>f.coords);
    out[out.indexOf(turf)]={...turf,westLawn,grassBorders};
  }
  const sign=out.find(f=>f.id==="deck-sign-ne" && f.style==="notice");
  const rail=out.find(f=>f.id==="deck-xrail-ne" && f.paired);
  if(sign && rail) add({...sign,id:"deck-sign-east",bearing:277.9,z:.133,
    height:.812,width:1.008,coords:[toLngLat(deckPoint(96.45,10.75))]});
  return out;
}
