// South 4, ground floor. s east, t north in the building grid used by
// the original survey. All levels in metres above the local paving.
import { toLngLat,toXY } from "./campusCoordinates.js";
import { cafeLayout,cafeCeiling,tileAnchor } from "./campus3dSouthStoreEatIn.js";
import { northApproach,northLobby } from "./campus3dSouthApproachPlan.js";
import { southCircle } from "./campus3dSouthCirclePlan.js";
import { southDistrict } from "./campus3dSouthDistrictPlan.js";
import { southLanes } from "./campus3dSouthLanesPlan.js";
import { southThree } from "./campus3dSouthThreePlan.js";
import { workshopView } from "./campus3dSouthWorkshopPlan.js";
import { westElevation,westFace,westParking,northwestParking,westPiers,westPane,stockEdge } from "./campus3dSouthWestPlan.js";

export const storeAngle=-7.7*Math.PI/180;
const c=Math.cos(storeAngle),s=Math.sin(storeAngle);
export const storeXY=(x,y)=>[x*c-y*s,x*s+y*c];
export const storeST=([x,y])=>[x*c+y*s,-x*s+y*c];
export const storeLL=(x,y)=>toLngLat(storeXY(x,y));
// IMG_0728.MOV 16.91, 18.33, 21.11 facing south and 52.72, 53.71,
// 58.55 facing north. The nine stay plates line up with the mullion
// grid of the eight openings above, four roof lights to each bay.
export const eastFace=98.35,firstStay=-163.905,upperPitch=3.25;
export const upperSills=[4.465,8.49,12.515];

export function storeRect(x,y,width,depth,angle=0){
  const u=Math.cos(angle),v=Math.sin(angle);
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
    storeLL(x+(u*a*width-v*b*depth)*.5,y+(v*a*width+u*b*depth)*.5));
}
function storeCircle(x,y,r){
  return Array.from({length:16},(_,i)=>storeLL(x+r*Math.cos(i*Math.PI/8),y+r*Math.sin(i*Math.PI/8)));
}

// Check the working copy as parsed by the editor. Ignore labels and cache
// fields only. A moved or replaced object opts out of that survey group.
function shopKey(obj) {
  const text=JSON.stringify(obj,(k,v)=>{
    if(k==="id"||k==="name"||k.startsWith("_"))return;
    if(v && typeof v==="object" && !Array.isArray(v)){
      const out={};
      for(const key of Object.keys(v).sort())out[key]=v[key];
      return out;
    }
    return v;
  });
  let value=2166136261;
  for(let i=0;i<text.length;i++)value=Math.imul(value^text.charCodeAt(i),16777619);
  return value>>>0;
}

// IMG_0728 37.20, 38.60, 39.35, 40.58, 45.54, 47.22, 54.81.
// Two distinct pedestal feet reappear either side of the middle pier.
// One chair backs onto the south jamb. One faces the table from the north.
// The angle is measured about +s, positive local y is the seating direction.
export const outdoorTables=[[99.433,-160.942,-.29],[99.442,-156.289,.32]];
export const outdoorChairs=[[98.647,-163.121,-1.43],[98.959,-160.62,-2.42]];
const forecourt=["table-1","table-2","table-3","chair-1","chair-2","chair-3","chair-4"];

// Heights and reveals are estimates from a common fit to the five views
// at 37.20–45.54 s, constrained by the south and north corners. Count
// the clear lights between stiles, including the narrow end by the jamb.
export const shopBays=[[-163.213,-158.021],[-156.734,-151.55]];
export const shopPiers=[[-164.45,-163.213],[-158.021,-156.734],[-151.55,-150.286]];
export const shopLeaves=12,shopGlass=98.083,shopHead=2.677;
// Inside faces measured by walking up to the return at 51.17–53.25.
// The folded leaves are considerably further out than the brick lining.
export const pierBack=97.079;
export const shopVents=[[-160.05,-157.946],[-156.702,-154.562],[-153.708,-151.722]];
export function glazing(a,b){
  const left=storeLL(shopGlass,a),right=storeLL(shopGlass,b);
  return {coords:[left,right,right,left],zs:[.02,.02,shopHead,shopHead],
    kind:"clear",thickness:.078};
}
const bounds=(a,b,x,y)=>[storeLL(a,x),storeLL(b,x),storeLL(b,y),storeLL(a,y)];
function eastUpper(changes,upper){
  if(!upper||shopKey(upper)!==3307028195)return;
  const windows=upperSills.flatMap((bottom,row)=>Array.from({length:8},(_,i)=>{
    const t=firstStay+(i+.5)*upperPitch;
    const coords=[storeLL(eastFace,t-1.065),storeLL(eastFace,t+1.065)];
    return {coords,bottom,top:bottom+2.637,kind:"glass",panes:2,
      recess:.159,sill:.027,storeSash:[row,i,t]};
  }));
  changes.set(upper,{...upper,windows,storeUpper:true,eave:.049,
    coords:bounds(92.5,eastFace,-164.408,-137.5)});
}
function eastWindows(changes,at){
  const rows=["box","pier-e1","pier-e2","pier-e3","pier-n2"].map(k=>at("7e-"+k));
  const floor=at("7e-1f"),south=at("7e-brick-s");
  if(!rows.every(Boolean)||shopKey(rows)!==1215945740||!south||shopKey(south)!==858234200)return;
  if(floor&&(!floor.items||shopKey(floor.items.slice(4,42))!==1741634368))return;
  const [host,...piers]=rows;
  // One continuous collision panel behind each twelve-leaf assembly.
  const west=at("7e-brick-w"),grade=at("7e-subgrade");
  // Move the rear face, the blind stockroom wall and the cutout together.
  // A changed western bay keeps the user's position and depth.
  const deep=west&&shopKey(west)===1909861632&&
    westPiers.slice(0,3).every(([i])=>changes.get(at("pier-"+i))?.westPier===i);
  const stock=deep?stockEdge:77.6;
  const carves=host.carves.map(v=>({...v,coords:bounds(stock,99.1,-164.119,-149.71)}));
  changes.set(host,{...host,storeFront:true,windows:[],members:[],carves,
    coords:bounds(stock-.26,98.172,-164.4,-150.34),panels:shopBays.map(([a,b])=>glazing(a,b))});
  for(const [i,[a,b]] of shopPiers.entries()){
    changes.set(piers[i],{...piers[i],coords:bounds(pierBack,98.35,a,b),height:shopHead,storePier:i});
  }
  changes.set(piers[3],{...piers[3],coords:bounds(arcadeLights[2][1],pierBack,-151.055,-150.286)});
  changes.set(south,{...south,storeSouthSide:true,coords:bounds(77.25,97.95,-164.45,-164.145)});
  if(deep)changes.set(west,{...west,westCurtain:true,
    coords:bounds(westPane+.036,stock,-164.45,-150.337)});
  // The staff partition remains fixed. Only the footprint on its west moves.
  const footprint=bounds(stock,98.207,-164.119,-150.45);
  if(grade&&shopKey(grade)===2281572246)changes.set(grade,{...grade,coords:footprint});
  if(floor){
    // The hinges, vents and two notices now follow the jambs in 3D.
    changes.set(floor,{...floor,storeFront:true,stock,coords:shopKey(floor.coords)===262761036?footprint:floor.coords});
  }
}

// IMG_0728 66.90, 74.90, 76.20, 79.21, 80.72, 81.51, 82.44,
// 109.60, 116.43. Fixed lights on both sides of the main sliding
// pair. On the eat-in side the single leaf parks behind clear glass.
// Cross-check the two jambs at floor level in IMG_1393 3.967, 6.433,
// 7.600, 8.800 and 10.033. The wide pier is west of the eat-in door.
// Two oblique views at 70.50 and 71.20 s constrain the east return.
export const arcadeLights=[[84.151,85.219],[87.113,88.071],[90.66,97.036]];
// 66.90 and 67.80 s place the visible jambs at 91.69, 93.40 and
// 95.20 m. The narrow clear sidelight receives the sliding panel.
// IMG_1393 2.24 and 3.74 s confirm the film starts beyond it.
export const arcadeSashes=[arcadeLights[2][0],91.699,93.398,95.211,arcadeLights[2][1]];
export const passagePost=[arcadeLights[1][1],89.547];
export const arcadeDoors=[[arcadeLights[0][1],arcadeLights[1][0]],[passagePost[1],arcadeLights[2][0]]];
export const passageGlass=-150.608;
export const westSign=[83.393,-150.036,1.621];
// The fourth board is behind another in the view from the east. Both
// weighted bases can be distinguished from the west at 92.20–92.65 s.
export const noticeBoards=[[93.754,-150.093,1.699],[84.971,-145.854,-1.478],
  [80.594,-145.817,-1.531],[80.098,-145.896,-1.603]];
// IMG_0728.MOV 91.71–93.04 looking back along the north wall and
// 105.41–106.28 approaching the same pier. The red cone is in a slot
// between the pier and a short return, west of the brown double door.
// Tie to the west pier as seen past the door at 66.90 and 67.80 s.
export const vestibule=[81.176,83.964,-145.282,-141.692];
export const vestibuleDoor=[81.932,83.208];
export const foyerReturn=77.951,foyerCone=[77.503,-145.24];
const vestibulePanel=(l,r)=>{
  const a=storeLL(l,-145.107),b=storeLL(r,-145.107);
  return {coords:[a,b,b,a],zs:[.059,.059,2.44,2.44],kind:"clear",thickness:.074};
};
const placements={
  stand:westSign,berries:[96.857,-150.286,.264],order:[92.297,-150.195,2.935],
  now:[83.809,-149.995,1.974]
};

function portable(f,storeSign,[x,y,a],width,thickness,height){
  const d=thickness*.5;
  return {...f,storeSign,storePose:[x,y,a],bearing:187.7-a*180/Math.PI,
    coords:[storeLL(x+d*Math.sin(a),y-d*Math.cos(a))],legs:1,width,thickness,height,z:0};
}

function arcade(changes,at,added){
  const cap=at("passage-ceiling"),north=at("1f-n"),f=at("7e-1f");
  if(cap&&shopKey(cap)===1520659461){
    changes.set(cap,{...cap,storeArcade:"ceiling",coords:bounds(westFace,98.35,-150.398,-145.282),
      carves:cap.carves.map(c=>({...c,top:3.061}))});
  }
  if(north&&shopKey(north)===2086295343){
    // The public vestibule and the recess behind the parked cycles
    // have independent openings. Retain the original bay if edited.
    const courtBay=changes.get(at("pier-144"))?.westPier===144&&changes.get(at("pier-138"))?.westPier===138;
    const side=courtBay?foyerReturn:77.3;
    const [l,r,y,back]=vestibule,[a,b]=vestibuleDoor;
    changes.set(north,{...north,storeArcade:"north",courtBay,
      coords:[[foyerReturn,y],[98.3,y],[98.3,-137.5],[side,-137.5],...(courtBay?[]:[[side,-144.013],
        [foyerReturn,-144.013]])].map(([s,t])=>storeLL(s,t)),
      windows:courtBay?[]:north.windows.filter((_,i)=>i===5),
      panels:[vestibulePanel(l,a),vestibulePanel(b,r)],
      carves:[{coords:bounds(l,r,y-.114,back),bottom:.07,top:2.59,rail:false,lit:true}]});
    const pier=at("pier-144");
    if(changes.get(pier)?.westPier===144){
      if(!at("foyer-cone"))added.push({id:"s4-foyer-cone",name:"南4号館玄関脇のコーン",
        type:"building",height:.759,storeArcade:"cone",groundRef:pier.groundRef,
        coords:storeRect(...foyerCone,.362,.362)});
    }
  }
  if(f&&(!f.items||shopKey(f.items.slice(0,4))!==1892101942||shopKey(f.items.slice(71,76))!==2070106943||
    shopKey(f.items.slice(42,63))!==2646698045||
    shopKey(f.items.slice(63,71))!==261484241||shopKey(f.walls)!==2890377570))return;
  const wall=at("7e-brick-nw"),post=at("7e-pier-n1"),jamb=at("7e-pier-n2");
  if(!wall||!post||!jamb||shopKey(wall)!==3007803884||shopKey(post)!==1071417062||
    shopKey(jamb)!==3844640845)return;
  const panels=arcadeLights.map(([a,b])=>{
    const p=storeLL(a,passageGlass),q=storeLL(b,passageGlass);
    return {coords:[p,q,q,p],zs:[.02,.02,b>passagePost[1]?2.646:2.424,b>passagePost[1]?2.646:2.424],kind:"clear",thickness:.042};
  });
  changes.set(wall,{...wall,storeArcade:"front",height:2.864,members:[],panels,
    coords:bounds(77.253,arcadeLights[0][0],-150.754,-150.351)});
  changes.set(post,{...post,storeArcade:"post",height:2.866,coords:bounds(...passagePost,-151.053,-150.343)});
  if(changes.has(jamb))changes.set(jamb,{...changes.get(jamb),storeArcade:"return",height:2.862});
  if(f){
    const walls=f.walls.slice();
    for(const [i,[l,r]] of arcadeDoors.entries()){
      // Preserve the reverse winding of the east leaf so that it parks
      // east of the aperture. Keep the sill clear of the fixed sash.
      const coords=[storeLL(l,passageGlass),storeLL(r,passageGlass)];
      walls[5+i]={...walls[5+i],coords:i?coords.reverse():coords,doors:[[.015,r-l-.015]]};
    }
    changes.set(f,{...(changes.get(f)||f),walls,storePassage:true});
  }

  const main=at("7e-fascia"),extra=at("7e-fascia-w");
  if(main&&extra&&shopKey(main)===814386596&&shopKey(extra)===2032277494){
    changes.set(main,{...main,storeSign:"fascia",coords:[storeLL(86.117,-150.139)],
      width:3.988,height:.663,thickness:.244,z:2.206});
    changes.set(extra,null);
  }
  const left=at("7e-stand-1"),right=at("7e-stand-2");
  if(left&&right&&shopKey(left)===3486570350&&shopKey(right)===3178591395){
    changes.set(left,portable({...left,storeLead:true},"cabinet",placements.stand,.566,.524,1.347));
    changes.set(right,null);
  }
  const board=at("7e-nosmoking");
  if(board&&shopKey(board)===1341055009){
    // IMG_0728 66.90: three fronts. 92.65 resolves the hidden fourth.
    for(const [i,pose] of noticeBoards.entries()){
      const id=i?"s4-7e-no-bikes-"+i:board.id;
      const face=portable({...board,id,print:undefined,name:"ピロティ内 駐輪禁止"},"noBikes",pose,.455,.35,1.133);
      if(!i)changes.set(board,face);
      else if(!at("7e-no-bikes-"+i))added.push(face);
    }
  }
  const flag=at("7e-order-flag"),now=at("7e-nobori");
  if(flag&&shopKey(flag)===1880353029){
    changes.set(flag,portable(flag,"order",placements.order,.329,.304,1.725));
    if(!at("7e-berries"))added.push(portable({...flag,id:"s4-7e-berries",name:"東端の店頭のぼり"},
      "berries",placements.berries,.369,.302,2.057));
  }
  if(now&&shopKey(now)===1719538680)
    changes.set(now,portable(now,"now",placements.now,.329,.304,1.725));
}

function reviseFloor(changes,original){
  if(!original?.items)return;
  const result=changes.get(original);
  if(!result)return;
  const surveyed=result.storeFront && original.walls && shopKey(original.walls)===2890377570;
  const enabled=(from,to,stamp)=>surveyed && shopKey(original.items.slice(from,to))===stamp;
  const lights=enabled(234,248,3296699992) && original.ceiling && shopKey(original.ceiling)===411590673;
  const service=enabled(107,110,1244743763)&&enabled(113,145,2587217012)&&
    enabled(145,155,3338270191)&&enabled(215,222,3068612092)&&enabled(228,234,1522165145)&&
    shopKey(original.rooms)===2450146082;
  if(service){
    // Clear the end of the aisle for the ATM and move the service room
    // boundary with it. No raised strip of the old concrete in the shop.
    const edge=-162.453,left=80.471,right=89.196,t=-150.472;
    const rooms=[
      [[left,t],[left,edge],[right,edge],[right,-164.04],[98.207,-164.04],[98.207,t]],
      [[result.stock,t],[result.stock,-164.04],[right,-164.04],[right,edge],[left,edge],[left,t]]
    ];
    result.rooms=original.rooms.map((room,i)=>({...room,coords:rooms[i].map(p=>storeLL(...p))}));
    const partitions=[
      [left,t,left,edge],[left,edge,right,edge],
      [right,edge,right,-164.04],[right,-164.04,97.96,-164.04],
      [88.998,-160.186,88.998,-153.972],null,null,[88.105,edge,88.105,-161.697]
    ];
    result.walls=result.walls.map((w,i)=>{
      if(!partitions[i])return w;
      const [x,y,u,v]=partitions[i];
      return {...w,coords:[storeLL(x,y),storeLL(u,v)]};
    });
  }
  const {placed,omit}=cafeLayout(storeRect,enabled,lights,result.storePassage&&arcadeDoors,storeCircle,service);
  if(lights){
    result.ceiling={...original.ceiling,z:cafeCeiling,storeLights:true};
    if(original.grid && shopKey(original.grid)===1276842206)
      result.grid=[352.3,.6,...tileAnchor];
    if(original.trim && shopKey(original.trim)===751344449)
      result.trim={...original.trim,band:[2.259,2.368],bands:[[2.235,2.248]]};
  }
  // Apply every measured group against the original, stable editor
  // indices. Dropping a hinge must not shift a till or a chair.
  const cold=service&&enabled(103,107,1717213422);
  const items=original.items.flatMap((item,i)=>{
    if(omit.has(i)||(result.storeFront&&i>=4&&i<42)||(result.storePassage&&i>=42&&i<71))return [];
    if(!cold||i<103||i>106)return [item];
    const coords=item.coords.map(point=>{
      const [x,y]=storeST(toXY(point));
      return storeLL(x-.409,-150.608+(y+151.605)*1.081);
    });
    return [{...item,coords}];
  });
  changes.set(original,{...result,items:items.concat(placed)});
}

function terrace(changes,rows){
  if(!rows.every(Boolean)||shopKey(rows)!==2725963783)return;
  rows.forEach((f,i)=>{
    const chair=i>=3,pose=chair?outdoorChairs[i-3]:outdoorTables[i];
    if(!pose){changes.set(f,null);return;}
    const [x,y,a]=pose;
    // Table bases were lifted with the top, and the old chair meshes
    // were ignored by the seat picker. One footprint now drives all three.
    const item={...f,storeYard:chair?"chair":"table",storePose:pose,
      coords:storeRect(x,y,chair ? .525 : .708,chair ? .535 : .708,a),
      height:chair ? .795 : .725,base:0,groundRef:storeLL(x,y)};
    delete item.streetFixture;
    delete item.members;
    delete item.panels;
    changes.set(f,item);
  });
}

// Two rows at the north end of South 4 (IMG_0728 19.18–32.85).
// Re-use the 18 avenue and 10 canopy objects. This is the size of the
// original fleet, not a census of a partly occluded parking area. Anchors
// are the white bike against the wall, child cover, sign bases, last
// two handlebars beside the planter and first small bike on grey pavers.
// Headings point from the rear wheel to the front basket.
const city="southCity",sport="southCross",cover="southHood";
const wallBikes=[
  [98.639,-138.373,-1.491,city,"#f7f5ed"],
  [99.709,-138.384,3.078,cover,"#262935"],
  [99.643,-139.066,3.203,city,"#292930"],
  [99.683,-139.866,3.054,city,"#a1b2ad"],
  [99.603,-140.442,3.113,city,"#bd643e"],
  [99.595,-141.029,3.185,city,"#3b393a"],
  [99.599,-141.505,3.186,city,"#929997"],
  [99.724,-142.263,3.096,city,"#2f3236"],
  [99.446,-142.877,3.074,city,"#e4e1d5"],
  [99.929,-143.519,.048,city,"#565557",1.487,.982],
  [99.623,-144.137,3.073,sport,"#7e3c46"],
  [99.379,-144.752,3.188,sport,"#2b3036"],
  [99.326,-145.378,3.143,city,"#686559"]
];
const avenueBikes=[
  [102.521,-135.929,3.334,"southMini","#282b32",1.534,.896],
  [102.588,-136.813,3.253,sport,"#f3f0e9"],
  [102.505,-137.68,3.13,sport,"#29292f"],
  [102.557,-138.535,3.278,city,"#eeeae4"],
  [102.89,-139.452,3.078,sport,"#ecebdd"],
  [102.818,-140.198,3.117,sport,"#dfded8"],
  [102.746,-140.894,3.203,city,"#ededec"],
  [102.71,-141.552,3.175,sport,"#454785"],
  [102.711,-142.227,3.079,city,"#ced4d6"],
  [102.671,-142.836,3.141,city,"#edf0eb"],
  [102.625,-143.496,3.224,city,"#8a999e"],
  [102.571,-144.168,3.077,city,"#92a3a6"],
  [102.524,-144.816,3.145,sport,"#344259"],
  [102.462,-145.406,3.138,city,"#39363a"],
  [102.351,-145.987,3.158,sport,"#272932",1.646]
];
function cycles(changes,groups,added){
  const row=(prefix,n)=>Array.from({length:n},(_,i)=>groups.get(prefix+(i+1)));
  const shop=row("ave-cycle-seven-",18),north=row("ave-cycle-canopy-",10);
  const stock=[...shop,...north],poses=[...wallBikes,...avenueBikes];
  if(!stock.every(Boolean)||shopKey(shop)!==375863516||shopKey(north)!==3269432068)return;
  stock.forEach((f,i)=>{
    const [x,y,a,streetFixture,cycleColor,len=1.728,height=streetFixture===cover?1.35:1.04]=poses[i];
    changes.set(f,{...f,streetFixture,cycleColor,height,groundRef:storeLL(x,y),coords:storeRect(x,y,len,.519,a)});
  });
  const signs=[
    ["parking","駐輪場",[99.754,-137.823,2.808],.388,.41,1.528],
    ["building","大岡山南4号館 講義室案内",[99.106,-143.812,1.614],.766,.146,1.454],
    ["district","南地区の案内板",[101.756,-139.333,1.526],.875,.252,1.403],
    ["barrier","自転車の進入を止める折り畳み看板",[101.466,-147.729,1.543],.849,.267,.641]
  ];
  for(const [key,name,pose,w,d,h] of signs){
    const id="s4-7e-"+key;
    if(!groups.has(id))added.push(portable({id,type:"sign",name,style:"white",tilt:0,lines:[],rules:[]},key,pose,w,d,h));
  }
}

// IMG_0728 29.97, 35.00, 54.81 and 58.55. Opposite faces of the
// same lit sign, west of the round bed. Offsets from the reverse views
// are less precise than those of the window piers (roughly +/- .25 m).
export const planterPose=[102.072,-150.786,0], planterR=.869;
export const standPose=[100.817,-150.51,-.035];
const plants=["","-shrub","-leaves-1","-leaves-2","-leaves-3","-leaves-4","-leaves-5"];
function garden(changes,at){
  const rows=plants.map(k=>at("7e-planter"+k));
  if(!rows.every(Boolean)||shopKey(rows)!==2837805014)return;
  const [x,t]=planterPose;
  const rim=Array.from({length:32},(_,i)=>storeLL(x+planterR*Math.cos(i*Math.PI/16),
    t+planterR*Math.sin(i*Math.PI/16)));
  // Low brickwork and the overhanging plant share one solid footprint.
  const [bed,...bushes]=rows;
  changes.set(bed,{...bed,storeYard:"planter",storePose:planterPose,
    height:.77,groundRef:storeLL(x,t),coords:rim});
  for(const f of bushes)changes.set(f,null);
  const guide=[1,2,3,4].map(i=>at("7e-guide-"+i));
  if(guide.every(Boolean)&&shopKey(guide)===2091766676){
    changes.set(guide[0],{...guide[0],storeSign:"guide",coords:[storeLL(x,t)],
      bearing:187.7,width:.08,thickness:.08,legs:1,z:0,height:2.64});
    for(const f of guide.slice(1))changes.set(f,null);
  }
  const cabinet=at("7e-stand-3");
  if(cabinet&&shopKey(cabinet)===990004518){
    const [a,b,r]=standPose;
    changes.set(cabinet,{...cabinet,storeSign:"cabinet",bearing:187.7-r*180/Math.PI,
      width:.57,thickness:.48,height:1.335,z:0,legs:1,
      coords:[storeLL(a+.24*Math.sin(r),b-.24*Math.cos(r))]});
  }
}

// Ordered profiles of the two paved strips. 09LD4666-lp.las, street
// returns 31.85–32.06 m. Keep the entrance landing of South 2, the
// South 4 survey datum (103,-150) and the door sill fixed. The few
// points under the roof do not resolve the slope across the passage.
export const porchSections=[
  [-164.42,31.774,31.792],[-162.92,31.927,31.842],
  [-161,31.949,31.867],[-158,31.944,31.889],[-155,31.951,31.915],
  [-150.398,31.954,31.935],[-150,31.956,31.93681],[-147.5,31.974,31.963],
  [-145.282,31.986,31.989],[-141.5,32.016,32.025],[-137.503,32.057,32.045]
];
function plate(f,sections,x0,x1,colors,contact){
  const row=sections.map(([y,z])=>[x0,y,z]);
  for(const [y,,z] of [...sections].reverse())row.push([x1,y,z]);
  return {...f,coords:row.map(([x,y])=>storeLL(x,y)),grade:row.map(p=>p[2]),
    groundBlend:.145,sections:true,storePaving:colors,storeContact:contact};
}

function forecourtDetails(changes,groups,at,added){
  const rails=[0,1,2].map(i=>groups.get("ave-seven-rack-"+i+"-tube"));
  if(rails.every(Boolean)&&shopKey(rails)===3769293783){
    for(const [i,t] of [-140.142,-141.941,-139.563].entries()){
      const f=rails[i];
      changes.set(f,{...f,coords:storeRect(99.342,t,1.325,.07)});
    }
  }
  const plaza=at("7e-floor-plaza"),passage=at("7e-floor-passage");
  const drain=groups.get("ave-seven-drain");
  if(plaza&&shopKey(plaza)===953067150){
    const active=k=>!!changes.get(at("7e-"+k));
    const contact=1+(active("table-1")?1:0)+(active("planter")?2:0)+
      (changes.has(groups.get("ave-cycle-seven-1"))?5:0);
    changes.set(plaza,plate(plaza,porchSections,98.2,103.18,
      {light:"#b0998b",dark:"#776150"},contact));
    // Carry the bare-earth survey under the lip: the terrain shader
    // otherwise leaves a 45 cm recess at the visible edge of the plaza.
    // Keep the surveyed top surface and pedestrian level identical.
    if(!groups.has("s4-7e-forecourt-earth")){
      const rows=porchSections.slice(1).concat([[-136.5,32.048,32.061],[-135.5,32.06,32.074]]);
      const edge=plate({id:"s4-7e-forecourt-earth",type:"surface",name:"店舗前の舗装端の下地",
        kind:"brick",terrainOnly:true},rows,98.23,103.446);
      added.push({...edge,groundBlend:.687});
    }
    // Inlaid access hatch. The same paving continues inside the steel rim.
    if(!groups.has("s4-7e-paver-hatch"))added.push({id:"s4-7e-paver-hatch",
      name:"店頭の点検蓋",type:"surface",kind:"slab",roadInset:"paverHatch",
      coords:storeRect(100.8,-158.26,.615,.615)});
    if(drain&&shopKey(drain)===4202528375)
      changes.set(drain,{...drain,coords:storeRect(103.137,-150.96,26.84,.078,Math.PI/2)});
  }
  if(passage&&shopKey(passage)===693673284){
    const rows=porchSections.slice(5,9).map(([t,z],i)=>[t,[32.036,32.037,32.04,32.044][i],i?z:31.961]);
    // The track is recessed into the portal. Overlap the mouth of
    // the floor slab by 15 cm. A vertical ray at 90.1,-150.47 used
    // to find the interior tile in front of the aluminium threshold.
    rows.unshift([-150.604,32.035,31.962]);
    changes.set(passage,plate(passage,rows,westFace,98.2,{light:"#af8873",dark:"#735241"},5));
    // IMG_0728 105.41–106.28: a level joint between asphalt and
    // brick. Span the terrain samples either side of the raised plate.
    if(!groups.has("s4-7e-court-earth")){
      const ground=plate({id:"s4-7e-court-earth",type:"surface",name:"西口の舗装端の下地",
        kind:"road",terrainOnly:true},[
          [-163.93,31.988,32.059],[-157.68,31.982,32.056],[-151.009,32.003,32.065],
          [-148.04,31.983,32.07],[-145.282,31.991,32.072],[-138.417,31.996,32.061]
        ],73.346,77.656);
      added.push({...ground,groundBlend:.689});
    }
    if(!groups.has("s4-7e-west-lane")){
      const lane=[
        // Continue through the shallow dip west of the service yard.
        // The old end of the raised paving made a transverse 14 cm step.
        [-173.812,31.773,31.75],[-171.314,31.703,31.681],[-169.8,31.646,31.642],
        [-167.46,31.579,31.589],[-166,31.787,31.79],[-164.43,31.925,31.987],
        [-163.24,31.965,32.027],[-158.118,31.992,32.046],[-151.645,32.007,32.036],
        ...rows.map(([t,z])=>[t,31.98,z]),[-143.70,31.987,32.051],[-137.503,32.027,32.05]
      ];
      added.push(plate({id:"s4-7e-west-lane",name:"南4号館西側の通路",kind:"road",
        paving:"campusAsphalt",type:"surface"},lane,73.044,westFace,undefined,1));
      for(let i=0;i<2;i++){
        const high=westPiers[i+1][2],low=westPiers[i][3];
        const z=i?32.041:32.032;
        const deep=changes.get(at("7e-brick-w"))?.westCurtain;
        added.push(plate({id:"s4-7e-west-pavers-"+i,name:"駐輪列の下のれんが",type:"surface",
          paving:"clayHerring",kind:"redbrick"},[[low,z,z+.014],[high,z+.004,z+.016]],
          westFace,deep?westPane+.072:77.327,{light:"#9b7969",dark:"#654c3b"},deep?5:0));
      }
    }
    if(!groups.has("s4-7e-passage-hatch"))added.push({id:"s4-7e-passage-hatch",
      name:"ピロティの点検蓋",type:"surface",kind:"slab",roadInset:"paverHatch",
      coords:storeRect(97.364,-147.796,.662,.662)});
  }
  const canopy=at("canopy"),rods=groups.get("walkfilm-seven-canopy-rods");
  if(canopy&&shopKey(canopy)===2052184256&&(!rods||shopKey(rods)===3841926577)){
    changes.set(canopy,{...canopy,storeCanopy:true,coords:bounds(100.914,101.067,-163.96,-137.85)});
    if(rods)changes.set(rods,null);
  }
}

// Open approach west of the pilotis. Keep the central passage clear.
// 0728 66.90, 67.80 and 68.40 s, plus the forward view in the South
// Lab 4 guide. Widths of beds and tree canopy from 09LD4666-lp.las.
// Foliage densities and the number of individual shrubs are estimates.
function westCourt(groups,changes,added){
  const lab=groups.get("se4-main"),side=groups.get("s3-main");
  const cap=groups.get("s4-passage-ceiling");
  if(!lab||!side||!changes.get(cap)?.storeArcade||shopKey(lab)!==997973142||shopKey(side)!==3112774712)return;
  const append=(id,feature)=>{
    if(!groups.has("s4-court-"+id))added.push({id:"s4-court-"+id,...feature});
  };
  changes.set(lab,{...lab,storeCourt:true,windows:lab.windows.map(w=>
    shopKey(w)===258820023?{...w,storeShutter:true,recess:.275}:w)});
  changes.set(side,{...side,courtReturn:true});
  const lamp=storeLL(64.858,-149.16);
  append("disc",{type:"building",name:"南3号館北側の街灯",storeArcade:"disc",material:"charcoal",
    coords:storeCircle(64.858,-149.16,.107),height:4.054,groundRef:lamp});
  append("tree",{type:"tree",name:"中庭の広葉樹",kind:"broad",height:7.28,crown:6.25,coords:[storeLL(56.89,-140.675)]});
  const beds=[
    ["west",.702,[[45.1,-146.7],[48.03,-147.71],[49.74,-147.64],[49.89,-145.24],[46.46,-142.2],[45.12,-142.14]]],
    ["south",1.059,[[53.3,-150.359],[56.31,-150.831],[56.798,-149.357],[55.29,-148.46],[53.872,-149.11]]],
    ["pole",.695,[[62.623,-149.74],[65.48,-149.857],[65.712,-148.653],[64.557,-148.574],[62.62,-149.149]]],
    ["entry",1.165,[[69.519,-151.94],[72.882,-151.935],[73.311,-151.146],[72.329,-150.43],[70.172,-149.949],[69.306,-150.35]]],
    ["tree-bed",.549,[[55.25,-141.133],[56.402,-141.998],[58.337,-141.161],[59.812,-139.712],[55.873,-139.683]]]
  ];
  for(const [id,height,poly] of beds){
    const coords=poly.map(([x,y])=>storeLL(x,y));
    append(id,{type:"surface",name:"中庭の植え込み",kind:"shrubs",courtShrubs:true,coords,height});
    append(id+"-edge",{type:"wall",name:"中庭の植え込みの縁石",kind:"concrete",
      coords:coords.concat([coords[0]]),height:.154,thickness:.114});
  }
}

export function southStore(list){
  const groups=new Map();
  for(const f of list)if(f.id?.startsWith("s4-")||f.id?.startsWith("s2-")||f.id?.startsWith("ave-cycle-seven-")||
    f.id?.startsWith("c1-")||f.id==="ave-c1-photo-booth"||f.id==="ave-circle-door-stand"||
    f.id==="s4av-ginkgo-14"||f.id==="ginkgo-bed-14"||f.id==="rd-s-av-walk"||
    f.id?.startsWith("ave-cycle-canopy-")||/^s(?:[015789]|e[1345])-/.test(f.id)||f.id?.startsWith("s3-")||
    f.id?.startsWith("ave-seven-")||f.id==="walkfilm-seven-canopy-rods"||
    f.id?.startsWith("walkfilm-shop-")||f.id==="avenue-stair-head")
    groups.set(f.id,f);
  if(!groups.size)return list;
  const changes=new Map(),at=k=>groups.get("s4-"+k),added=[];
  northApproach(groups,changes,added,shopKey,storeLL,bounds);
  workshopView(groups,changes,added,shopKey,storeLL,bounds);
  northLobby(groups,changes,added,shopKey,storeLL,bounds);
  eastUpper(changes,at("up-e"));
  westElevation(at,changes,shopKey,bounds,storeLL);
  eastWindows(changes,at);
  westParking(at,changes,added,storeLL,storeRect,storeCircle);
  terrace(changes,forecourt.map(k=>at("7e-"+k)));
  cycles(changes,groups,added);
  garden(changes,at);
  forecourtDetails(changes,groups,at,added);
  arcade(changes,at,added);
  northwestParking(at,changes,added,storeLL,storeRect);
  if(changes.get(at("1f-n"))?.courtBay&&!at("7e-west-pavers-nw")){
    added.push(plate({id:"s4-7e-west-pavers-nw",name:"西口北の駐輪部分",type:"surface",
      paving:"clayHerring",kind:"redbrick"},
      [[-144.013,32.05,32.059],[-138.816,32.047,32.062]],westFace,foyerReturn+.035,
      {light:"#9e8068",dark:"#685843"},5));
  }
  westCourt(groups,changes,added);
  southCircle(groups,changes,added,shopKey,storeLL,bounds,storeST,plate,storeRect);
  southThree(groups,changes,added,shopKey,storeLL,bounds,storeST,plate,storeRect);
  southDistrict(groups,changes,added,shopKey,bounds,storeLL,storeST);
  southLanes(groups,changes,added,storeLL,bounds,storeRect);
  reviseFloor(changes,at("7e-1f"));
  return changes.size?list.map(f=>changes.has(f)?changes.get(f):f).filter(Boolean).concat(added):list;
}
