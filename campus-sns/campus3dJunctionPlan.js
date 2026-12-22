// 大岡山駅前。平面座標は東・北 m。09LD4656 の腕の点列を S__47054853,
// S__47104021–28, 35, 37–42, IMG_1549 181–203 s と照合。
// p is the shaft, end the axis through the vehicle heads, walk the end
// of the lower cantilever. One walking signal per pole, two poles per corner.
// Faces use the direction towards the approaching viewer, clockwise from north.
import { toXY, toLngLat } from "./campusCoordinates.js";

export const junctionOrigin=[153.2,255];

// The same stop can place the camera 96 m behind the crossing and
// 140 m above sea level in portrait. Include the focus of that aerial
// view, but never a walking camera outside the station neighbourhood.
export function nearStationView(distance,altitude,map){
  if(!(altitude>0))return false;
  if(distance<72 && altitude<110)return true;
  if(altitude<50 || altitude>310 || distance>310)return false;
  const target=map?.getCenter?.();
  if(!target)return false;
  const [x,y]=toXY([target.lng,target.lat]);
  return Math.hypot(x-junctionOrigin[0],y-junctionOrigin[1])<32;
}

export const junctionMasts = {
  sw: { p:[140.51,249.26], end:[140.03,251.55], face:81, reverse:256,
    walk:[142.69,249.45], ped:348, armZ:5.31, plateZ:6.33, height:6.86, button:true,buttonFace:89,
    walkH:3.575, walkRise:.17, pivot:.502 },
  nw: { p:[143.44,267.51], end:[146.07,268.17], face:166,
    walk:[144.04,265.38], ped:69, armZ:5.53, height:6.71, button:true },
  ne: { p:[166.36,262.92], end:[166.79,260.05], face:258, reverse:80,
    walk:[164.17,262.64], ped:172, armZ:5.33, plateZ:6.122, plateInset:.56,
    walkH:3.703, pivot:.488, height:6.92, cabinet:true },
  se: { p:[160.11,241.92], end:[157.27,242.11], face:342, reverse:177,
    walk:[160.23,244.08], ped:254, armZ:5.42, plateZ:6.55, height:6.97,
    button:true,buttonFace:355,walkH:3.737,pivot:.591 },
  // The other four shafts have no high three-lamp arms. The tops and
  // bases here are less well sampled by the laser than the main heads.
  west:  { p:[138.18,257.47], walk:[140.38,258.45], ped:155, height:6.92, button:true,buttonFace:86,
    walkH:3.68, pivot:.443 },
  // IMG_1549 183.182–188.105. LAS returns across the lower arm at
  // (153.455,269.088,37.03) and (153.362,269.258,37.06). The
  // shaft continues above the paired fittings at 39.49–39.60 m.
  north: { p:[152.615,271.073], walk:[153.526,268.943], ped:248, height:6.94,
    walkH:3.586, pivot:.538 },
  east:  { p:[168.08,251.79], walk:[165.892,251.294], ped:352, height:6.897,
    walkH:3.612, pivot:.562, button:true, buttonFace:252 },
  // Rear plate, pivot and cable/pipe visible in S__47587336 and
  // S__47104026. The long touch switch is visible only in IMG_0720.
  south: { p:[151.59,239.84], walk:[151.81,242.02], ped:74, height:6.76,
    walkH:3.49, walkRise:.148, pivot:.51, touchFace:341 }
};

const previous={
  sw:[147,248.6,5.6,3.2,20,330,347,74,"south","南"],
  nw:[141.6,258.9,6.2,3,120,165,167,69,"west","西"],
  ne:[154.6,266.4,5.6,3.5,215,262,249,172,"north","北"],
  se:[161.9,250.4,5.6,3.5,300,80,352,254,"east","東"]
};
const near=(coord,x,y)=>{
  if (!coord) return false;
  const p=toXY(coord);
  return Math.hypot(p[0]-x,p[1]-y)<.012;
};
const mast=(key,feature)=>{
  const {p,end,face,ped,height}=junctionMasts[key];
  const dx=end?end[0]-p[0]:0,dy=end?end[1]-p[1]:0;
  return {...feature, type:"signal",junctionMast:key,coords:[toLngLat(p)],
    face:face??null, peds:[ped], height:height-.35, arm:Math.hypot(dx,dy),
    bearing:(Math.atan2(dx,dy)*180/Math.PI+360)%360};
};

// Keep the source four editor records intact. A moved or reconfigured
// corner takes precedence over this survey. The same copies go to the
// renderer, lamp clearance, station cut and pedestrian collision builder.
export function junctionPlan(features) {
  if(!features.some(f=>f.type==="signal" && f.id?.startsWith("x-sig-") && !f.junctionMast))
    return features;
  const result=[];
  for(const f of features) {
    const corner=f.type==="signal" && f.id?.startsWith("x-sig-") && f.id.slice(6);
    const old=previous[corner];
    if(old && !f.junctionMast && f.coords.length===1 && near(f.coords[0],old[0],old[1]) &&
      f.height===old[2] && f.arm===old[3] && f.bearing===old[4] && f.face===old[5] &&
      f.peds?.length===2 && f.peds[0]===old[6] && f.peds[1]===old[7]){
      // Both heads at the corner disappear together in a station
      // section, including the shaft just outside the platform edge.
      const sectionAnchor=f.coords[0];
      result.push(mast(corner,{...f,sectionAnchor}));
      const id="x-ped-"+old[8];
      if(!features.some(q=>q.id===id))result.push(mast(old[8],{
        id,sectionAnchor,name:"大岡山駅前 "+old[9]+"側の歩行者用信号機",from:f.from,until:f.until
      }));
    }else result.push(f);
  }
  return result;
}
