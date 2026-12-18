// A tap on a wall or a roof belongs to that building, even at a steep pitch.
// Intersect the ray with the surveyed shells. The large triangle streams can
// be released immediately after upload. No picking texture or depth readback.
import { screenRay, fromWorld } from "./campus3dDebug.js";
import { buildingRoof, pointInRing, toLngLat, toXY } from "./campus3dFeatures.js";
import { worldOf } from "./campus3dMesh.js";

const dx=worldOf([1,0])[0]-worldOf([0,0])[0];
const dy=worldOf([0,1])[1]-worldOf([0,0])[1];
const average=ring=>ring.reduce((sum,p)=>[sum[0]+p[0]/ring.length,sum[1]+p[1]/ring.length],[0,0]);
function bounds(ring) {
  const x=ring.map(p=>p[0]),y=ring.map(p=>p[1]);
  return {ring,l:Math.min(...x),r:Math.max(...x),b:Math.min(...y),t:Math.max(...y)};
}
const contains=({ring,l,r,b,t},[x,y])=>x>=l&&x<=r&&y>=b&&y<=t&&pointInRing(x,y,ring);

function owner(f,sites,spotsOf,center) {
  const primary=spotsOf.get(f.id)?.[0];
  if(primary)return primary;
  if(f.id.startsWith("hon-lect-"))return "main_lec";
  if(/^hon-(wing|tower|porch|stair|block|back|court|west)-/.test(f.id))return "main";
  if(/^stn(1f)?-(north|green|south|roof|main|east|west|ticket|atrium|hall)/.test(f.id))return "eki";
  const site=sites.find(b=>contains(b,center));
  return site?.spot || null;
}

// AABB rejection is common. Test a roof plane and the vertical sides exactly
// for a flat shell (including non-convex rings). For a ramp or stepped roof
// use the same height function as the renderer within its clipped interval.
export function closestShell(items,origin,direction,max=Infinity) {
  const [x,y,z]=origin,[u,v,w]=direction;
  if(![x,y,z,u,v,w].every(Number.isFinite) || !(w<0))return null;
  let nearest=max, result=null;
  const U=1/(Math.abs(u)<1e-12 ? 1e-12 : u);
  const V=1/(Math.abs(v)<1e-12 ? 1e-12 : v);
  for(const it of items) {
    const {ring,base,top}=it;
    if(base>z)continue;
    const l=(it.l-x)*U,r=(it.r-x)*U,b=(it.b-y)*V,t=(it.t-y)*V;
    const enter=Math.max(0,(top-z)/w,Math.min(l,r),Math.min(b,t));
    const leave=Math.min(nearest,(base-z)/w,Math.max(l,r),Math.max(b,t));
    if(enter>leave)continue;
    let hit=Infinity;
    if(it.shaped) {
      it.roof ??= buildingRoof(it.feature);
      const count=Math.min(160,Math.max(1,Math.ceil((leave-enter)/.4)));
      for(let j=0;j<=count;j++) {
        const s=enter+(leave-enter)*j/count,px=x+s*u,py=y+s*v;
        if(pointInRing(px,py,ring) && z+w*s<=it.ground+it.roof.hAt([px,py])+.003) { hit=s;break; }
      }
    } else if(pointInRing(x+u*enter,y+v*enter,ring)) {
      hit=enter;
    } else {
      for(let j=0,k=ring.length-1;j<ring.length;k=j++) {
        const ax=ring[k][0]-x,ay=ring[k][1]-y;
        const ex=ring[j][0]-ring[k][0],ey=ring[j][1]-ring[k][1];
        const det=u*ey-v*ex;
        if(Math.abs(det)<1e-10)continue;
        const s=(ax*ey-ay*ex)/det;
        if(s<enter-1e-6 || s>leave+1e-6 || s>=hit)continue;
        const f=(ax*v-ay*u)/det;
        if(f>=0 && f<=1)hit=s;
      }
    }
    if(hit<nearest){nearest=hit;result=it;}
  }
  return result;
}

export function buildingTargets(features,buildings,spotsOf,groundAt) {
  const sites=buildings.filter(b=>b.s && b.p?.length>2)
    .map(b=>({...bounds(b.p.map(([lat,lng])=>toXY([lng,lat]))),spot:b.s}));
  const targets=[];
  for(const f of features) {
    if(f.type!=="building" || f.indoor || f.coords?.length<3 || f.height<1.6)continue;
    const ring=f.coords.map(toXY), limit=bounds(ring);
    // Small railings and rooftop fittings are part of the larger shell.
    if((limit.r-limit.l)*(limit.t-limit.b)<5)continue;
    const center=average(ring);
    const spot=owner(f,sites,spotsOf,center);
    if(!spot && (limit.r-limit.l)*(limit.t-limit.b)<34)continue;
    const g=groundAt(f.groundRef||toLngLat(center));
    if(!Number.isFinite(g))continue;
    targets.push({...limit,spot,ground:g,base:g+(f.base||0),top:g+f.height,feature:f,
      shaped:!!(f.cuts?.length||f.slope||f.arch||f.dome||f.boards?.length)});
  }
  return targets;
}

export function pickBuilding(targets,M,point,transform,ground) {
  if(!M || !targets?.length || !(transform.width && transform.height))return null;
  const ray=screenRay(M,point.x,point.y,transform.width,transform.height);
  if(!ray)return null;
  const o=fromWorld(ray.o);
  // Use a short baseline near the target rather than interpolating in
  // latitude all the way to the far plane. The vertical unit is one metre.
  const d=[ray.d[0]/dx,ray.d[1]/dy,ray.d[2]];
  const norm=Math.hypot(...d);
  if(!(norm>0))return null;
  const dir=d.map(n=>n/norm);
  const max=Number.isFinite(ground) && dir[2]<-.01 ? (ground-o.z-1)/dir[2] : Infinity;
  return closestShell(targets,[o.x,o.y,o.z],dir,max);
}
