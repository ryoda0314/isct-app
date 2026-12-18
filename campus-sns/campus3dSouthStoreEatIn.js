import { marketLayout } from "./campus3dSouthStoreMarket.js";
import { roundTables } from "./campus3dSouthStoreTables.js";
import { serviceLayout } from "./campus3dSouthStoreService.js";

// South 4. Coordinates in the building grid. A single set of footprints
// supplies the detail mesh, the pick targets and the walk world. All
// figures below are estimates registered to the wall faces and glazing.
// IMG_1393.MOV 35.26, 37.50, 39.22, 42.96, 49.28, 51.17, 53.25,
// 55.95, 58.40. The ten seats include the one by the fire extinguisher.
// Leave the gap between seats seven and eight. Four spread legs fit in
// the footprint, the smaller radius of the seat is used for drawing.
export const southSeats=[
  [89.66,-163.304,.08],[90.4,-163.251,-.19],[90.98,-163.283,.46],
  [91.878,-163.315,-.05],[92.754,-163.426,-.38],[93.705,-163.421,.22],
  [94.497,-163.34,.06],[95.468,-163.297,-.09],
  [95.954,-163.288,.25],[96.788,-163.302,-.42]
];
export const southCounter=[89.261,96.992,-163.983,-163.516];
export const southPosts=[89.844,90.57,91.949,93.579,94.971,96.099];
// IMG_1393 11.667, 11.933, 12.167, 12.24. Six vacant seats and
// one occupied. The larger gap at the near end is visible in both views.
export const northSeats=[
  [92.111,-151.347,-.25],[93.141,-151.34,.14],[93.823,-151.214,.32],
  [94.584,-151.306,-.06],[95.434,-151.233,.03],[95.916,-151.228,-.18],
  [96.434,-151.247,.454]
];
export const northCounter=[91.776,96.656,-151.101,-150.686];

// Centre, elevation, width, height and print. Count the two adjacent
// yellow bills separately. The two ochre papers hang below the top row.
// IMG_1393 9.51, 37.50, 38.37, 42.96, 47.10, 53.25, 55.11, 58.40.
export const southNotices=[
  [96.89,1.502,.269,.383,"event"],[96.602,1.528,.198,.279,"rule"],
  [95.832,1.525,.534,.772,"campus"],[95.183,1.582,.391,.543,"talk"],
  [94.592,1.544,.263,.274,"black"],[94.204,1.561,.185,.257,"seminar"],
  [93.691,1.464,.193,.269,"seminar"],[93.418,1.486,.267,.382,"walk"],
  [93.068,1.49,.281,.382,"club"],[92.752,1.49,.281,.382,"club"],
  [92.377,1.548,.313,.305,"request"],[91.835,1.535,.186,.272,"week"],
  [91.502,1.53,.197,.278,"yellow"],[91.068,1.555,.268,.292,"black"],
  [91.056,1.191,.227,.291,"pair"],[90.804,1.191,.227,.291,"pair"],
  [90.263,1.448,.265,.393,"walk"]
];

// IMG_1393 35.26, 39.22, 49.28, 51.17, 52.00, 53.25. Four columns
// at the south jamb, not four piles of equal bins. Black dollies nest
// into one another. The blue grips can be counted. Rib depths and the
// layered grey and green counts are approximate. x,t,w,d,top,n,finish.
export const southCrates=[
  [97.742,-161.405,.405,.596,.429,4,"dolly"],
  [97.771,-161.872,.367,.557,1.375,18,"blue"],
  [97.741,-162.352,.417,.612,1.064,13,"green"],
  [97.739,-162.871,.434,.613,.898,8,"grey"]
];

// IMG_1393 9.51, 11.67, 35.26, 49.28, 58.40, 61.78. Limit each run
// by the ends of its lamp and by its reflection in the tiled floor.
// The gaps on the glazed side belong to the three brick piers.
// Each row gives start and end s,t. The hidden ends are interpolated.
export const shopStrips=[
  [89.745,-163.364,96.504,-163.364],
  [89.704,-151.106,96.506,-151.106],
  [89.719,-161.422,89.719,-152.74],
  [92.325,-161.422,92.325,-152.74],
  [95.301,-161.422,95.301,-152.74],
  [97.386,-162.548,97.386,-158.723],
  [97.386,-155.831,97.386,-152.007],
  [96.947,-157.919,96.947,-156.835],
  [81.751,-161.204,81.751,-152.804],
  [87.107,-159.658,87.107,-153.515],
  [87.723,-158.083,87.723,-156.289],
  [81.898,-161.42,84.902,-161.42],
  [85.02,-161.621,88.891,-161.621],
  [82.365,-160.069,86.007,-160.069],
  [82.365,-158.274,86.007,-158.274],
  [82.365,-156.472,86.007,-156.472],
  [82.365,-154.677,86.007,-154.677],
  [82.365,-152.881,84.118,-152.881],
  [84.752,-152.881,88.897,-152.881],
  [82.723,-151.111,88.93,-151.111]
];
// The interior detail profiles are in the rectified night survey's
// units. The ceiling, chair seats, cabinet feet, and collision polygons
// use the same correction, constrained by the day survey and tile pitch.
export const cafeUnit=1.056;
const ceiling=2.553,lamp=2.483;
export const cafeCeiling=ceiling*cafeUnit;
export const lampBottom=lamp*cafeUnit;
export const tileAnchor=[94.43,-162.015];

function ceilingDetails(put){
  const h=ceiling;
  for(const [x,y,u,v] of shopStrips){
    const angle=Math.atan2(v-y,u-x);
    put("light","strip",(x+u)/2,(y+v)/2,Math.hypot(x-u,y-v)/cafeUnit,.053,lamp,h,angle);
  }
  // The return grille and the small access door are separate from the
  // long multi-blade cassette. Both halves are visible on the way back.
  for(const [x,y] of [[94.311,-160.205],[94.278,-154.173]])
    put("cassette","cassette",x,y,.801,1.509,h-.019,h);
  for(const [x,y] of [[93.89,-158.458],[93.822,-152.54],[89.877,-159.611]])
    put("box","panel",x,y,.407,.416,h-.006,h+.002);
  for(const [x,y] of [[95.142,-158.083],[95.458,-162.16],[95.5,-152.304],[95.04,-156.302],[90.262,-160.375]])
    put("box","grille",x,y,.256,.261,h-.012,h);
  for(const [x,y] of [[92.745,-162.297],[93.459,-152.105],[90.949,-160.24]])
    put("box","sensor",x,y,.106,.106,h-.059,h);
  for(const [x,y] of [[89.572,-163.315],[89.348,-160.833],[97.909,-151.67]])
    put("box","dome",x,y,.157,.157,h-.12,h);
  for(const mid of [-160.583,-154.137])for(let i=-1;i<=1;i++)
    put("box","slot",97.135,mid+i*1.173,.945,.105,h-.009,h+.001,Math.PI*.5);
  put("box","pull",97.452,-162.091,.019,.019,2.026,h);
  for(const [x,y] of [[83.766,-154.25],[83.916,-157.655],[88.57,-156.091]])
    put("cassette","cassette",x,y,.69,.73,h-.019,h);
}

export function cafeLayout(rect,enabled,lights,doors,circle,service){
  const placed=[];
  const put=(kind,part,x,y,w,d,z0,z1,a=0,extra={})=>{
    const unit=cafeUnit;
    const coords=part==="round"?circle(x,y,w*unit/2):rect(x,y,w*unit,d*unit,a);
    const item={kind,storeCafe:part,storePose:[x,y,a],unit,size:[w,d],coords,z0:z0*unit,z1:z1*unit,...extra};
    if(item.seatSurface)item.seatSurface*=unit;
    if(item.pullOut)item.pullOut*=unit;
    placed.push(item);
  };
  const omit=new Set();
  const drop=(a,b)=>{for(let i=a;i<b;i++)omit.add(i);};
  if(lights){
    drop(234,248);
    ceilingDetails(put);
  }
  if(doors){
    drop(0,4);
    drop(71,76);
    for(const [i,[l,r]] of doors.entries()){
      put("mat","rug",(l+r)/2,i?-151.04:-151.178,i ? .811 : (r-l-.097)/cafeUnit,i ? .655 : .91,.001,.011);
      put("grey","sill",(l+r)/2,i?-150.688:-150.528,(r-l-.038)/cafeUnit,.087,0,.012);
    }
    // The two apertures on the window face of the cabinet and the slot
    // on the other side are visible separately at 6.433 and 10.167.
    put("bincab","binCabinet",91.235,-150.92,1.09,.493,0,.732,0,{n:2});
    put("rack","folding",89.528,-151.488,.916,.268,0,.769,Math.PI*.5);
    put("box","returnPanel",89.213,-151.613,.078,.952,0,2.549);
    put("aframe","caution",89.558,-152.078,.26,.14,0,.626,1.036);
    marketLayout(put,drop,enabled);
  }
  if(enabled(222,228,3528464823)){
    drop(222,228);
    put("hatch","lid",90.22,-161.247,.565,.565,0,.009);
    put("hatch","tape",97.328,-161.168,.581,.598,0,.006);
  }
  if(enabled(155,176,283366951)){
    drop(155,doors?176:169);
    const [l,r,b,f]=southCounter;
    put("box","ledge",(l+r)/2,(b+f)/2,(r-l)/cafeUnit,(f-b)/cafeUnit,.906,.935);
    for(const x of southPosts)put("box","tube",x,-163.581,.061,.061,0,.908);
    for(const [i,[x,y,angle]] of southSeats.entries())
      put("stool","high",x,y,.33,.33,0,.655,Math.PI,
        {style:"chromeRing",legAngle:angle,pullOut:i===0 ? .092 : .073});
    put("box","extinguisher",89.381,-163.122,.189,.196,0,.652,Math.PI/2-.343);
    put("box","bankBoard",89.453,-162.566,.329,.253,0,.917,Math.PI*.5-.112);
    if(doors){
      const [left,right,front,back]=northCounter;
      put("box","windowLedge",(left+right)/2,(front+back)/2,(right-left)/cafeUnit,(back-front)/cafeUnit,.907,.935);
      for(const x of [91.88,93.708,95.318,96.572])
        put("box","tube",x,-151.041,.058,.058,0,.909);
      for(const [x,y,angle] of northSeats)
        put("stool","high",x,y,.33,.33,0,.655,0,
          {style:"chromeRing",legAngle:angle,pullOut:Math.max(.086,.351+y-front)});
    }
  }
  if(enabled(176,186,1587562694)){
    drop(176,186);
    for(const [x,z,w,h,print] of southNotices)
      put("poster","paper",x,-163.979,w,.005,z-h/2,z+h/2,Math.PI,{ink:print});
    for(const t of [-163.097,-162.772])
      put("poster","paper",89.265,t,.29,.005,1.411,1.813,Math.PI/2,{ink:"club"});
  }
  if(enabled(210,215,1777011659)){
    drop(210,215);
    put("screen","television",97.044,-157.384,1.162,.068,1.861,2.513,-Math.PI/2);
    for(const [x,y,w,d,z,n,type] of southCrates)
      put("crates","bins",x,y,w,d,0,z,-Math.PI/2,{n,tray:type});
  }
  if(enabled(186,210,1052597290)){
    drop(186,210);
    roundTables(put);
  }
  if(service)serviceLayout(put,drop);
  return {placed,omit};
}
