// A small, optional finder for the walking camera. Its points are the same
// catalogue objects that the sky draws, never a chart in screen coordinates.
import { BRIGHT_STARS } from "./campus3dStarCatalog.js";
import { equatorialDirection, twilightLimit } from "./campus3dStars.js";
import { visiblePlanets } from "./campus3dPlanets.js";

// HR numbers in path order. Adjacent digits select two stars to join.
// The lines are conventional aids to recognition, not IAU boundaries.
// https://eco.mtk.nao.ac.jp/koyomi/wiki/B5A8C0E12FB5A8C0E1A4CEC0B1BAC2.html
const patterns = [
  ["Orion", [2061,1790,1852,1903,1948,2004,1713], ["0126540", "234"]],
  ["Winter", [2061,2491,2943], ["0120"]],
  ["Spring", [5340,5056,4534], ["0120"]],
  ["Summer", [7001,7557,7924], ["0120"]],
  ["Square", [15,39,8781,8775], ["01230"]],
  ["Dipper", [4301,4295,4554,4660,4905,5054,5191], ["01230","3456"]],
  ["Cassiopeia", [21,168,264,403,542], ["01234"]],
  ["Polaris", [424], []],
];

const DEG = Math.PI/180;
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit = a => {
  const n=Math.hypot(...a);
  return a.map(v=>v/n);
};
const smooth = (lo,hi,x) => {
  const t=Math.min(1,Math.max(0,(x-lo)/(hi-lo)));
  return t*t*(3-2*t);
};

// Same atmospheric estimates as the naked-eye pass. Cloud extinction is
// evaluated separately in the sky shader, at the actual moving cloud.
export function stellarAir(e) {
  const m=e.moon, vis=Number(e.weather?.fog)||30000;
  const fog=Math.min(1,Math.max(0,(1500-vis)/1300))**.8;
  const moon=smooth(-1,3,m.elevation)*m.sunlightFraction*m.lit**1.65*
    (.35+.65*Math.sqrt(Math.max(0,m.dir[2])));
  return [twilightLimit(e.sun.elevation), .20+.36*(1-smooth(3000,30000,vis)), fog, moon];
}

const byHR=new Map();
function fixed(hr) {
  if(!byHR.has(hr)){
    const [,ra,dec,magnitude]=BRIGHT_STARS.find(row=>row[0]===hr);
    byHR.set(hr,{direction:equatorialDirection(ra,dec),magnitude,hr});
  }
  return byHR.get(hr);
}

// Match the star vertex shader, including refraction near the horizon.
export function guidePoint(body,e,air) {
  const v=body.direction,m=e.stars;
  const [x,y,z]=[0,1,2].map(i=>m[0][i]*v[0]+m[1][i]*v[1]+m[2][i]*v[2]);
  if(z<=0) return null;
  const alt=Math.asin(Math.min(z,1))/DEG;
  const refr=alt<89.9 ? 1.02/60/Math.tan((alt+10.3/(alt+5.11))*DEG) : 0;
  const h=(alt+refr)*DEG,k=Math.cos(h)/(Math.hypot(x,y)||1);
  const dir=[x*k,y*k,Math.sin(h)];
  const airmass=1/(dir[2]+.50572*(alt+6.07995)**-1.6364);
  const mag=body.magnitude+air[1]*Math.max(0,airmass-1)-2.5*Math.log10(Math.max(1e-5,1-air[2]));
  const angle=Math.acos(Math.max(-1,Math.min(1,dot(dir,e.moon.dir))));
  const sun=dot(dir,e.sun.dir);
  if(angle<e.moon.radius || sun>.999982) return null;
  const limit=air[0]-.92*Math.exp(-dir[2]*4.6)-air[3]*(.45+2.1*Math.exp(-angle*3.6))
    -.58*Math.max(0,sun)*smooth(-.22,-.02,e.sun.dir[2]);
  const strength=smooth(-.18,.82,limit-mag)*smooth(0,.014,dir[2]);
  return {dir,strength,mag,id:body.hr??body.name};
}

function target(key,bodies,paths,e,air) {
  const points=bodies.map(body=>guidePoint(body,e,air));
  if(points.some(p=>!p || p.dir[2]<.045 || p.strength<.012)) return null;
  const centre=unit([0,1,2].map(i=>points.reduce((v,p)=>v+p.dir[i],0)));
  const azimuth=(Math.atan2(centre[0],centre[1])/DEG+360)%360;
  const elevation=Math.asin(centre[2])/DEG;
  const radius=Math.acos(Math.min(1,...points.map(p=>dot(p.dir,centre))))/DEG;
  return {key,points,centre,azimuth,elevation,radius,paths};
}

export function guideChoices(e,only="") {
  if(!e || e.sun.elevation>=3) return [];
  const w=e.weather,air=stellarAir(e);
  if (air[2]>=.98 || (w?.cloud>=.97 && (w.type==="stratus" || w.type==="cumulonimbus"))) return [];
  const result=[];
  for(const [key,ids,paths] of patterns) {
    if(only && key!==only) continue;
    const g=target(key,ids.map(fixed),paths,e,air);
    if(g) result.push(g);
    if(only) return result;
  }
  for(const body of visiblePlanets(e.date)){
    if(only && only!==body.name) continue;
    const g=target(body.name,[body],[],e,air);
    if(g) result.push(g);
  }
  return result.sort((a,b)=>b.elevation-a.elevation);
}

// Each arc has a plane through the observer and a bisector that limits
// the line to the shorter arc between the two apparent directions.
export function guideGeometry(group) {
  if(!group) return null;
  const {points,centre,radius,paths}=group;
  const pins=[],arcs=[];
  for(const p of points) pins.push(...p.dir, .45+.55*Math.sqrt(p.strength));
  for(const path of paths) for(let i=1;i<path.length;i++){
    const a=points[path[i-1]].dir,b=points[path[i]].dir;
    const normal=unit([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]);
    const mid=unit(a.map((v,k)=>v+b[k]));
    arcs.push(...normal,0,...mid,dot(mid,a));
  }
  return {pins:new Float32Array(pins),arcs:new Float32Array(arcs),
    focus:[...centre,Math.cos((radius+6)*DEG)]};
}
