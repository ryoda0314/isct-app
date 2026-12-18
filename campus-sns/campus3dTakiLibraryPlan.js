// B1. The long edge is common to the hall below, the rail and the top
// of the skew stair. Furniture is located in metres along and in from it.
import { toLngLat } from "./campusCoordinates.js";
import { plazaXY } from "./campus3dTakiSpace.js";
import { centerOf, place } from "./campus3dTakiLayout.js";
import { groupPlan, oldGroup, passage } from "./campus3dTakiRoundPlan.js";
import { alcovePlan, oldAlcove } from "./campus3dTakiAlcovePlan.js";
import { oldWork, sharedWork, studyWall } from "./campus3dTakiWorkPlan.js";
import { oldMeeting, meetingPlan, meetingWalls, corridorLabels } from "./campus3dTakiMeetPlan.js";
import { serviceFurniture, passageWalls, corridorWalls } from "./campus3dTakiPassagePlan.js";
import { stairStorage } from "./campus3dTakiLandingPlan.js";
import { globalLounge } from "./campus3dTakiGlobalPlan.js";

export const galleryAngle=Math.atan2(9.2,11.37),galleryBase=26.89;
const c=Math.cos(galleryAngle),s=Math.sin(galleryAngle);
export const along=(u,d)=>[c*u+s*d,galleryBase+s*u-c*d];
const nearRail=(it)=>{
  if(it.kind!=="table" && it.kind!=="chair" || it.style)return false;
  const [x,y]=centerOf(it),d=s*x-c*(y-galleryBase);
  return x<11 && y>27 && d>.44 && d<1.42;
};

// The footage spans different dates and the chairs are loose. Use the
// grouping in 0723 (248.26, 253.49, 403.58, 407–412, 422.57). 1081 (0–3s)
// and 1462 (223–228s) provide the empty chair backs, feet and desk joints.
// Each tuple is a chair, not a place inferred by dividing the row length.
export const galleryChairs=[
  [1.686,.682,-.023],[2.824,.861,.043],[3.823,.914,-.086],
  [5.176,.809,.037],[6.112,.862,.043],
  [8.91,.914,-.053],[9.732,.697,.046],[10.555,.917,.008],[11.604,.984,-.061],
  [13.378,.858,.038],[14.178,.879,-.006],[15.237,.862,.023]
];

function rows(){
  const t=(kind,style,u,d,w,l,h,yaw=0)=>place(kind,style,...along(u,d),w,l,h,galleryAngle+yaw);
  const list=galleryChairs.map(([u,d,angle])=>t("chair","readingSteel",u,d,.432,.463,.777,angle));
  // Short T feet, an inset cable rail and a white apron below each top.
  for(const [x,n] of [[1.184,3],[8.488,4]]) {
    for(let j=0;j<n;j++)list.push({...t("table","readingDesk",x+.899+j*1.798,
      .297,1.795,.463,.725),variant:(x>8?3:0)+j});
  }
  list.push(
    t("white","servicePier",7.544,.512,1.798,1.19,4.218),
    t("white","eventPier",16.911,.476,2.086,1.117,4.2),
    t("rack","libraryRack",.693,.878,.764,.427,1.494,-.388),
    t("rack","travelRack",7.418,1.349,.818,.425,1.598,-.028),
    t("box","readingFan",8.053,1.317,.298,.305,.713,.138),
    // Sightlines through the two square islands in 1081 at 0.08 and 1462
    // at 222.9–228.1. The rear island stands further in from the rail.
    // One obstacle up to the top shelf, not a pair of walkable steps.
    {...t("openshelf","island",10.757,2.209,1.205,1.205,.969,-Math.PI/2-.028),variant:0},
    {...t("openshelf","island",13.602,2.676,1.205,1.205,.969,-Math.PI/2-.053),variant:1}
  );
  return list.concat(stairDisplays(t));
}

// Three leaflet trolleys, a narrow panel and one further trolley to
// the south. The next unit is an open shelf, not a fifth trolley.
function stairDisplays(t){
  const rack=(s,x,y,w,d,h,a=-Math.PI/2)=>place("rack",s,x,y,w,d,h,a);
  return [
    t("aframe","replyChalk",15.706,1.428,.47,.443,1.082,-.112),
    t("aframe","replyBoard",16.583,1.331,1.19,.481,1.49,.007),
    t("rack","replyCase",17.591,1.31,.706,.419,1.065),
    t("table","replyDesk",18.206,1.592,.461,.561,.767,-.453),
    t("box","replyBox",18.644,1.231,.383,.431,.763,-.402),
    t("rack","bookDrive",18.369,.605,.716,.49,1.611,-.525),
    rack("standingMap",17.312,35.613,.535,.553,1.441,Math.PI),
    rack("landingNotice",16.848,35.782,.373,.289,1.09,Math.PI-.031),
    rack("serviceNotice",17.352,32.753,.556,.334,1.447),
    ...stairStorage(),
    ...[34.914,34.152,33.391,32.122].map((y,variant)=>({
      ...rack("leafletCart",17.362,y,.745,.398,1.398),variant
    }))
  ];
}

function corner(it){
  const [x,y]=centerOf(it);
  if(it.kind==="white" && it.z1>4) {
    // The piers on the east side of the open stair meet the girder of
    // the sloping fan above. There is no 1F slab over the two columns.
    if(!it.style && Math.abs(x-20.7)<.08 && (Math.abs(y-30.59)<.06 || Math.abs(y-36.39)<.06))
      return [{...it,z1:y<34?8.05:6.44}];
    // The column is fully enclosed by the continuous plaster return.
    if(Math.abs(x-20.6)<.08 && Math.abs(y-25)<.08)return [];
    if(!it.style && Math.abs(x-13.8)<.07 && Math.abs(y-22.49)<.07)return [{...it,style:"pcPier"}];
    if(it.flowers && Math.abs(x-13.8)<.1 && Math.abs(y-31.7)<.1)return [{...it,style:"bluePier"}];
    if(Math.abs(x-13.8)<.1 && Math.abs(y-37.6)<.1)return [];
  }
  if(it.kind==="aframe" && y>34.9 && y<36 && x<14)return [];
  if(it.kind==="openshelf" && x>9 && x<13 && y>31 && y<34 && it.z1<=1)return [];
  return [it];
}

// The clear span, landing height, and the 13+14 risers in the source
// plan agree with 1462 (259.16, 261.01, 265.94) and 0723 (249–258).
// Keep the exact rise and nosings used by the walking solid.
function court(f){
  const [a,b]=f.stairs||[];
  if(a?.steps!==13 || b?.steps!==14 || !a.flush || !b.flush ||
    a.width!==2.7 || b.width!==2.7 || Math.abs(a.rise-2.17)>.001 ||
    Math.abs(b.z0-a.rise)>.001 || Math.abs(b.rise-2.33)>.001)return f;
  const at=f.items.find(it=>it.kind==="platform" && it.rails?.[1]==="expanded" &&
    Math.abs(it.z1-a.rise)<.001 && Math.abs(centerOf(it)[0]-19)<.02);
  if(!at)return f;
  const landing={...at,courtLanding:true,z0:at.z1-.28};
  // A slim round column carries the stringers, separate from the
  // rectangular column on the line of the exterior glass. 0723 306.93.
  const leg=place("white","courtLeg",19.012,29.86,.138,.138,at.z1+.07);
  return {...f,stairs:f.stairs.map(s=>s===a||s===b?{...s,plazaFlight:"court"}:s),
    items:f.items.map(i=>i===at?landing:i).concat(leg)};
}

// A 1–6 mm sliver doubled back around two edges of the dry garden.
// Sampling the tip got the B2 height and an apparent diagonal ramp
// through the two-storey glass. Only the east strip carries a real lid.
// Trim matching geometry here, before both meshing and collision.
function courtLid(l){
  const p=l.coords;
  if(p?.length!==10)return l;
  const close=(i,a,b)=>{
    const [x,y]=centerOf({coords:[p[i]]});
    return Math.hypot(x-a,y-b)<.055;
  };
  if(!close(2,20.95,36.29)||!close(9,20.95,36.29)||!close(3,25.52,39.2)||
    !close(5,25.87,27.30)||!close(7,27.61,27.86)||!close(8,27.59,40.54))return l;
  return {...l,coords:[p[3],p[4],p[5],p[7],p[8]]};
}

export function libraryPlan(f){
  if(f.takiLibrary || f.items?.filter(nearRail).length!==10)return f;
  // The top stair arrives at u=14.63. The low grille continues in front
  // of the short return on the landing up to the notice pillar.
  const walls=f.walls.flatMap(studyWall).flatMap(meetingWalls).flatMap(passageWalls).map(w=>
    w.kind==="mesh" && w.coords.length===2 && !w.z0?
    {...w,coords:[toLngLat(plazaXY(...along(15.932,0))),w.coords[1]],h:1.12}:w);
  const keep=i=>!nearRail(i) && !oldGroup(i) && !oldAlcove(i) && !oldWork(i) && !oldMeeting(i);
  const main=globalLounge(f.items.filter(keep).flatMap(corner));
  return court({...f,takiLibrary:true,lids:f.lids?.map(courtLid),walls:walls.concat(passage(),corridorWalls()),rooms:corridorLabels(f.rooms),
    items:main.concat(rows(),groupPlan(),alcovePlan(),sharedWork(),meetingPlan(),serviceFurniture())});
}
