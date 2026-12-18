// West 8E, east approach. x runs along the nosings toward W1,
// y runs up the stair towards the front doors. The survey frame uses
// the centre of the lower apron, not the displaced middle handrail.
import { toLngLat,toXY } from "./campusCoordinates.js";
import { entryPlan } from "./campus3dWestEntryPlan.js";
import { bridgePlan } from "./campus3dWestBridgePlan.js";
import { fieldPlan } from "./campus3dWestFieldPlan.js";
import { passagePlan } from "./campus3dWestPassagePlan.js";
import { westTeachingRooms } from "./campus3dWestClassPlan.js";
import { westNineRooms } from "./campus3dWestNinePlan.js";
import { eightGround } from "./campus3dWestEightGround.js";
import { clubSouth } from "./campus3dCircle2SouthPlan.js";
const a=82.22*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
export const eightFoot=[-41.616,6.013];
export const eightXY=(x,y)=>[eightFoot[0]+x*c-y*s,eightFoot[1]+x*s+y*c];
const point=(x,y)=>toLngLat(eightXY(x,y));
const square=(x,y,h)=>[point(x-h,y-h),point(x+h,y-h),point(x+h,y+h),point(x-h,y+h)];

// IMG_1382 36.400, 39.400, 40.967, 43.300, 46.300, 47.267 and
// 53.200. Two parallel benches on each side. Small seats at their
// ends are staggered, leaving an uninterrupted axis to the stair.
// The last corner by the directory is partly hidden.
export const stoneGroups=[
  [[-6.21,-.36],[-5.72,-1.29],[-6.07,-2.22]],
  [[-1.89,-.36],[-2.16,-1.29],[-1.68,-2.22]],
  [[1.86,-.36],[2.34,-1.29],[1.94,-2.22]],
  [[6.24,-.36],[5.97,-1.29],[6.36,-2.22]],
];

// The projecting arc has a visible underside near the head of the tower
// (IMG_1382 49.200). It does not descend all the way to the vestibule.
// Keep the surveyed roof and match the physical glass and door openings
// on the lower floors to the straight mullion line.
export const eightFront=13.16;
const front=x=>point(x,eightFront);
const jambL=-2.38,jambR=2.02;
function tower(f){
  if(f.id==="w8e-main" && f.coords.length===16)return {...f,westEightGlass:true,
    glassFrame:"light",glassRows:Array.from({length:36},(_,i)=>9.78+i)};
  if(f.id==="w8e-spandrel" && f.panels?.length===36)return {...f,panels:[]};
  if(f.id==="w8e-entcanopy")return {...f,westEightHood:true,material:"beige"};
  if(/^w8e-entcol-[12]$/.test(f.id))return {...f,westEightPost:true};
  if(!/^w8e-[3-9]f$/.test(f.id) || f.coords.length!==16 || f.walls?.[5]?.kind!=="curtain")return f;
  const lobby=f.id==="w8e-3f";
  const coords=[...f.coords.slice(0,3),...f.coords.slice(-3)];
  const walls=f.walls.map((w,i)=>{
    if(i===5){
      const ends=[w.coords[0],w.coords.at(-1)];
      if(!lobby)return {...w,coords:ends,pane:true,shellGlazing:true};
      // The glazed air lock stands proud of the mirror wall. Keep the
      // two sliding pairs and their clear opening on the centreline.
      const left=front(jambL),right=front(jambR),tip=point(jambL,11.92);
      const dist=(a,b)=>{const [x,y]=toXY(a),[u,v]=toXY(b);return Math.hypot(x-u,y-v);};
      const middle=dist(ends[0],left)+dist(left,tip)+dist(tip,point(jambR,11.92))/2;
      return {...w,coords:[ends[0],left,tip,point(jambR,11.92),right,ends[1]],
        frame:"aluminum",doors:[[middle-1.05,middle+1.05]],doorHeight:2.36};
    }
    if(lobby && (i===22 || i===23) && w.kind==="glass")
      return {...w,coords:[w.coords[0],front(i===22?jambL:jambR)],frame:"aluminum"};
    return w;
  });
  return {...f,coords,walls};
}

export function westCourts(features){
  features=clubSouth(passagePlan(fieldPlan(bridgePlan(entryPlan(features))),eightXY));
  features=eightGround(features,eightXY);
  if(features.some(f=>f.id==="w8e-main" && f.coords.length===16 && f.glass===45.48))
    features=features.map(tower);
  features=westTeachingRooms(features);
  features=westNineRooms(features);
  const apron=features.find(f=>f.id==="st8-plaza");
  if(!apron || !features.some(f=>f.id==="st8-cube-1"))return features;
  return features.flatMap(f=>{
    if(f.id==="smv4x9rcb0t31" && f.steps?.[1]===12 && f.coords.length===4)
      // Ten dark risers on both unobstructed profiles of IMG_1382
      // (46.300 s, x=462 and 47.267 s, x=949 at 1280 px).
      return {...f,westEightSteps:true,walkTreads:true,steps:[null,10,null],
        name:f.name.replace("12 段","10 段"),z:[.015,8.205,9.8,9.8],riser:1.595/10};
    // The four placeholder cubes were picking up the level of the
    // service lane under the stair, eight metres below the plaza.
    const m=/^st8-cube-([1-4])$/.exec(f.id);
    if(m && f.type==="building" && !f.westSeat){
      return stoneGroups[+m[1]-1].map(([x,y],i)=>({...f,id:i?f.id+"-"+i:f.id,
        coords:square(x,y,.235),groundRef:point(x,-1.39),
        height:.444,westSeat:"cube"}));
    }
    if(/^(?:st8-bench-[12]|walkfilm-w8-bench-[01])$/.test(f.id) && f.type==="building"){
      const [a,,b]=f.coords.map(toXY);
      return {...f,westSeat:"slab",groundRef:f.groundRef||toLngLat([(a[0]+b[0])/2,(a[1]+b[1])/2])};
    }
    return f;
  });
}
