// Ground-level view from the actual final stretch of a public route.
// Use the route floor (also on bridges), look at the approach to the door,
// and check a short walk ahead before offering the camera position.
import { toLngLat, toXY } from "./campus3dFeatures.js";
import { routePath } from "./campus3dWalk.js";
import { TOURS, tourSpawn } from "./campus3dScenery.js";
import { storeXY, STORE_BEARING } from "./campus3dTokyuFrame.js";

const SPOTS_WITH_VIEWS = new Set(["taki","main","lib","gate_main","pond","sakura","eki"]);
const inDegrees = v => v*180/Math.PI;

// Older routes often stop in the street. These routes reach a specific
// threshold, sometimes directly above another path at ground level.
// Threshold in local metres, direction into the building, and room to
// stand on this same landing. Don't apply a measured view to a moved pin.
const southLandings={
  // Continue across the forecourt and turn to face the two automatic doors.
  tokyu_store:[[...storeXY(1.46,2.49),STORE_BEARING,6.4]],
  s1:[[20.053,-139.104,7.7,.68],[-16.855,-114.589,-172.3,.78]],
  s3:[[29.6319,-182.3116,97.7,.074],[47.3486,-186.7156,-82.3,1.467]],
  s6:[[86.887,-216.649,97.7,1.68]],
  s7:[[-23.575,-163.217,7.7,1.48]],
  s8:[[.881,-173.375,-172.3,1.61],[-33.385,-182.664,89.76,.92]],
  s9:[[11.073,-219.638,7.7,.56]],
  se1:[[-10.027,-216.781,7.7,.39]],
  se2:[[89.72,-175.91,97.7,1.48]],
  // Here the next walk is along the stair, parallel to the building.
  se3:[[20.632,-98.248,-82.3,.39]],
  se4:[[24.165,-159.071,-82.3,.58]],
  se5:[[-22.367,-106.073,7.7,.91]],
  circle1:[[49.777,-130.746,97.7,.074],[82.335,-136.972,-82.3,1.467],[67.601,-143.659,-82.3,1.467]],
};
const DOOR_DESTINATIONS=new Set(["seven","s4","s2","s2_workshop",...Object.keys(southLandings)]);
export const followsDoor=id=>DOOR_DESTINATIONS.has(id);
export const atThreshold=({x,y,z},[u,v,h])=>Math.hypot(x-u,y-v)<1.35 && Math.abs(z-h)<.55;

function ahead(world,x,y,z,u,v,n) {
  const steps=Math.ceil(n/.12);
  let Z=z;
  for(let k=1;k<=steps;k++) {
    const px=x+u*n*k/steps,py=y+v*n*k/steps;
    const floor=world.floorBelow(px,py,Z+.34);
    if(!floor || Math.abs(floor.z-Z)>.34 || world.blocked(px,py,floor.z))return false;
    Z=floor.z;
  }
  return true;
}

function sightline(world,x,y,z,ex,ey,ez) {
  const steps=Math.max(3,Math.ceil(Math.hypot(ex-x,ey-y)/.28));
  for(let k=1;k<steps;k++) {
    const t=k/steps;
    const z0=z+t*(ez-z);
    if(world.blockedSpan(x+(ex-x)*t,y+(ey-y)*t,z0-.065,z0+.065))return false;
  }
  return true;
}

// A ramp can end parallel to the doorway. Use the door bearing for the
// last part of assisted walking too. A steering gesture still takes priority.
function landingAt(path,place){
  const options=southLandings[place?.id];
  if(!options)return;
  const [x,y]=path.at(path.len);
  return options.find(([a,b])=>Math.hypot(x-a,y-b)<.3);
}

export function arrivalPath(coords,place){
  const path=routePath(coords),landing=landingAt(path,place);
  if(landing)path.finishYaw=landing[2];
  return path;
}

export function arrivalView(world,coords,place) {
  if(!world || !place || !(coords?.length>=2))return null;
  const scene=SPOTS_WITH_VIEWS.has(place.id) && TOURS.find(t=>t.id!=="campus" && t.to===place.id);
  if(scene) {
    const shot=tourSpawn(scene);
    const z=world.routeFloor(shot.x,shot.y)?.z;
    if(Number.isFinite(z)&&!world.blocked(shot.x,shot.y,z))return {...shot,z};
  }

  // Keep at least 32 metres of approach for choosing a sightline. A visit
  // to the far district does not require resampling the whole trip on tap.
  const route=routePath(coords);
  let first=coords.length-2;
  while(first>0 && route.cum[first]>route.len-32)first--;
  let path=first>0?routePath(coords.slice(first)):route;
  // The last 32 m can start halfway up a bridge. If that loses the
  // destination level (e.g. the W5 terrace), follow the same continuous
  // profile as the walk from the previous known landing.
  const level=coords.at(-1).routeZ;
  if(first>0 && Number.isFinite(level) &&
      !(Math.abs(path.floorAt(world,path.len)?.z-level)<.36))path=route;
  const [ex,ey]=path.at(path.len);
  const ez=path.floorAt(world,path.len)?.z;
  if(!Number.isFinite(ez))return null;
  // Ramps can run parallel to the wall. Face the opening without
  // backing down the incline or off a narrow landing.
  const landing=landingAt(path,place);
  if(landing){
    const [,,bearing,back]=landing,dir=bearing*Math.PI/180;
    const u=Math.sin(dir),v=Math.cos(dir);
    const x=ex-back*u,y=ey-back*v,z=world.routeFloor(x,y)?.z;
    if(Number.isFinite(z)&&Math.abs(z-ez)<.06&&!world.blocked(x,y,z)&&ahead(world,x,y,z,u,v,back+.937))
      return {x,y,z,yaw:inDegrees(dir),pitch:86,fov:68,datum:toLngLat([x,y]),eye:1.62,scenic:true};
  }
  // South 2 has a short turn across the lower aisle and a second door
  // on the upper landing. Keep the eye on the selected floor. Looking
  // back down the route would put the visitor halfway up the stairs.
  if(place.id==="s2"||place.id==="s2_workshop"){
    const back=Math.min(2,path.len-path.cum[path.cum.length-2]);
    const s=path.len-back,[x,y]=path.at(s),z=path.floorAt(world,s)?.z;
    if(back>.79 && Number.isFinite(z) && Math.abs(z-ez)<.141 && !world.blocked(x,y,z)
      && ahead(world,x,y,z,(ex-x)/back,(ey-y)/back,back)){
      return {x,y,z,yaw:inDegrees(Math.atan2(ex-x,ey-y)),pitch:87,fov:68,
        datum:toLngLat([x,y]),eye:1.62,scenic:true};
    }
  }
  // Stop in front of either door of the shop or the opposite foyer.
  // In the bicycle aisle look along the row, away from parked frames.
  const parking=place.id==="park_15",foyer=place.id==="s4";
  if((parking || foyer || place.id==="seven") && path.len>=1.65){
    const last=path.len-path.cum[path.cum.length-2];
    const back=parking?Math.min(5.6,last):foyer?Math.min(2,last):Math.min(path.len,2);
    const s=path.len-back,[x,y]=path.at(s);
    const z=path.floorAt(world,s)?.z,dist=Math.hypot(ex-x,ey-y);
    if(Number.isFinite(z) && back>1.05 && dist>=back-.03 && !world.blocked(x,y,z) &&
        ahead(world,x,y,z,(ex-x)/dist,(ey-y)/dist,Math.max(1.65,dist))){
      return {x,y,z,yaw:inDegrees(Math.atan2(ex-x,ey-y)),pitch:85,fov:68,
        datum:toLngLat([x,y]),eye:1.62,scenic:true};
    }
  }
  const [cx,cy]=toXY([place.lng,place.lat]);
  const close=place.cat==="outdoor" || place.cat==="restaurant";
  const preferred=close?5.6:12.5;
  let best=null, score=-Infinity;
  // A bend just outside the door is common. A point on the approach before
  // the bend can be very good if the gate and the next steps are unobstructed.
  const far=Math.min(path.len,preferred*1.68);
  for(let d=far;d>1.5;d-=.72) {
    const s=path.len-d,[x,y]=path.at(s);
    const z=path.floorAt(world,s)?.z;
    if(!Number.isFinite(z)||world.blocked(x,y,z))continue;
    const dist=Math.hypot(ex-x,ey-y);
    if(dist<1.45 || dist<.39*d)continue;
    const u=(ex-x)/dist,v=(ey-y)/dist;
    if(!ahead(world,x,y,z,u,v,Math.min(1.9,dist-.26)))continue;
    const clear=sightline(world,x,y,z+1.63,ex,ey,ez+1.43);
    // Keep the entrance within the central half of the view, even for
    // large blocks where the registered building centre is far to the side.
    const door=Math.atan2(u,v), center=Math.atan2(cx-x,cy-y);
    const turn=Math.atan2(Math.sin(center-door),Math.cos(center-door));
    const quality=(clear?12:0)+dist/d*3-Math.abs(dist-preferred)/preferred*3-
      Math.max(0,Math.abs(turn)-.22)*.93-Math.abs(z-ez)/dist;
    if(quality<=score)continue;
    const yaw=door+Math.max(-.23,Math.min(.23,turn*.57));
    // Allow for a corner without facing directly into the side wall.
    const look=ahead(world,x,y,z,Math.sin(yaw),Math.cos(yaw),1.64)?yaw:door;
    score=quality;
    const tilt=Math.max(-.155,Math.min(.17,Math.atan2(ez-z,dist)));
    best={x,y,z,yaw:inDegrees(look),pitch:(close?88:101)+inDegrees(tilt),fov:62,
      datum:toLngLat([x,y]),eye:1.62,scenic:true};
  }
  return best;
}
