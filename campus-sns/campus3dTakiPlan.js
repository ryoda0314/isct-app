import { cafePlan, footprint, receptionPosition } from "./campus3dTakiLayout.js";
import { atticPlan } from "./campus3dTakiAtticPlan.js";
import { libraryPlan } from "./campus3dTakiLibraryPlan.js";
import { wellFloor, wellOpening } from "./campus3dTakiWellPlan.js";
import { kitchenPlan } from "./campus3dTakiKitchenPlan.js";
import { workshopPlan } from "./campus3dTakiWorkshopPlan.js";
import { gardenPlan } from "./campus3dTakiGardenPlan.js";
import { eventPlan } from "./campus3dTakiEventPlan.js";
import { storagePlan } from "./campus3dTakiStoragePlan.js";
import { loosePlan, pianoPlan, eventDisplays } from "./campus3dTakiLoosePlan.js";

// Footprints double as walk geometry. Flat sheets, overhead banners and
// fittings attached to the columns do not need a second collider.
function portable([type,x,y,yaw,w,d,h,variant]) {
  const coords=footprint(x,y,w,d,yaw);
  const kind=type==="bistro"?"chair":type==="stool"?"stool":"box";
  return {kind,coords,z0:0,z1:h,fitting:{type,x,y,yaw,w,d,variant}};
}

const north=Math.PI, east=Math.PI/2;
const foyer=[
  // IMG_0723 00:19..22: arched carrier, portrait screen, slim floor guide.
  ["entry",27.54,25.98,east,.63,.52,1.24,"guide"],
  ["entry",27.55,26.636,east,.603,.53,1.39,"schedule"],
  ["entry",28.025,27.278,east,.514,.34,1.28,"directory"],
  ["rack",21.63,25.375,.49,.804,.44,1.536],
  ["entry",22.66,25.77,.46,.63,.52,1.24,"orange"],
  // 00:40..43, 01:16..21. The posters face the sofas. They are on the
  // north side of the stair, not obstructing the service desks.
  ["mobile",11.01,17.213,north,1.285,.48,1.678,"cyan"],
  ["mobile",12.385,17.194,north,1.285,.48,1.678,"yellow"],
  ["handouts",13.967,17.229,north,1.63,.52,1.02],
  ["entry",15.133,17.302,north,.53,.4,1.364,"guide"],
  ["chairStore",11.58,16.037,.10,.704,.91,.953],
  ["post",19.36,17.21,.75,.325,.27,1.19],
  ["post",19.55,15.025,2.72,.325,.27,1.19],
  // 815915878 at 12.73 s, viewed from the other side in IMG_0723
  // at 78.39 s. The tape runs out from the column towards the stairs.
  ["rope",7.316,15.226,-east,1.885,.25,.921],
  ["roundStand",9.098,14.842,.124,.807,.807,1.056,"pump"],
  ["roundStand",10.925,14.834,.26,.807,.807,1.056],
  ["post",17.24,24.19,.32,.308,.268,1.208],
  ["entry",13.5,13.895,north,.603,.40,1.24,"guide"],
  ["entry",20.308,13.795,north,.603,.40,1.24,"guide"],
  ["post",25.338,14.405,0,.26,.26,.916,"end"],
  ["post",26.906,14.44,0,.26,.26,.916,"end"],
  ["stool",23.626,19.85,.29,.31,.31,.451],
  // West lobby. The low rail is behind an enclosed alcove at this end.
  ["westWall",3.51,19.104,0,6.78,.202,3.50],
  ["return",6.842,20.14,0,.193,2.22,3.5],
  ["entry",1.012,18.068,1.15,.578,.39,1.237,"guide"],
  ["rack",1.875,18.587,.59,.788,.44,1.536],
  ["entry",2.62,18.583,.38,.498,.36,1.316,"directory"],
  ["post",1.249,17.433,1.437,.285,.235,1.181],
  ...[4.093,5.817].flatMap((x,j)=>[
    ["smallTable",x,18.385,0,.702,.642,.713],
    ["bistro",x-.58,18.39,-east+(j?.082:-.08),.411,.434,.851],
    ["bistro",x+.56,18.37,east+(j?.023:.146),.411,.434,.851]
  ])
];

// Adapt the pre-existing surveyed floors without modifying the map editor's
// original objects. Only recognise the original pair of flights. A future
// custom stair in the same building must keep its own rise and landing.
export function plazaFloorPlan(f) {
  if(f.id==="taki-int-2f")return atticPlan(f);
  // The surveyed column heights include the slab above. Terminate them
  // inside it, otherwise the caps show through the finished floor. Some
  // columns stand in double-height spaces, so never crop by storey alone.
  if(f.id==="taki-int-b1" || f.id==="taki-int-b2") {
    const crosses=i=>(i.kind==="white" || i.kind==="core") && i.z0===0 &&
      Math.abs(i.z1-f.height)<1e-4;
    const floor=f.items?.some(crosses)?{...f,items:f.items.map(i=>crosses(i)?{...i,z1:i.z1-.075}:i)}:f;
    if(f.id==="taki-int-b1")return wellOpening(libraryPlan(floor));
    const basement=workshopPlan(kitchenPlan(wellFloor(floor)));
    const hall=storagePlan(eventPlan(gardenPlan(basement)));
    return eventDisplays(pianoPlan(loosePlan(hall)));
  }
  if(f.id!=="taki-int-1f" || f.stairs?.length!==2)return f;
  const [a,b]=f.stairs;
  if(a.kind!=="wood" || b.kind!=="wood" || a.steps || b.steps ||
    Math.abs(a.rise-2.18)>.005 || Math.abs(b.rise-1.68)>.005)return f;
  // IMG_0723, 01:35–01:44 and 03:50–03:53. The last nosing of each
  // flight touches the landing. The plan spans give 353 and 352 mm treads.
  const total=a.rise+b.rise,mid=total*14/27;
  const landing=f.items?.find(i=>i.kind==="wood" && Math.abs(i.z1-a.rise)<.005 && i.coords.length===4);
  if(!landing)return f;
  const atMid=v=>Math.abs(v-a.rise)<.005;
  const center=landing.coords.reduce(([x,y],p)=>[x+p[0]/4,y+p[1]/4],[0,0]);
  const reverse=([a,b])=>(b[0]-a[0])*(center[1]-a[1]) < (b[1]-a[1])*(center[0]-a[0]);
  const takiReception=f.items.some(i=>i.kind==="slats" && i.coords.length===3 &&
    i.gaps?.[0]?.[0]===12.3 && i.lean===.4 && i.w===.42);
  const adapted={...f,takiReception,
    stairs:[{...a,plazaFlight:true,steps:14,flush:true,rise:mid},
      {...b,plazaFlight:true,steps:13,flush:true,z0:mid,rise:total-mid}],
    items:f.items.map(i=>i===landing?{...i,plazaLanding:true,z1:mid,z0:mid-(i.z1-i.z0)}:takiReception?receptionPosition(i):i)
      .concat(takiReception?foyer.map(portable):[]),
    walls:f.walls?.map(w=>w.kind==="mesh" && atMid(w.z0)?
      {...w,plazaLanding:true,reverse:reverse(w.coords),z0:mid,h:1.08}:w)
  };
  return takiReception?cafePlan(adapted):adapted;
}
