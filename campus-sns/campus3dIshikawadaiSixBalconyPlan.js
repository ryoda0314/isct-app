// 09LD4676, positions in the plane of the 6 north facade. The 4 groups
// have separate footprints. d is south from the north edge, u out from
// the flank. The sloping roof starts near z=17.1 and ends near z=16.1.
// i6.jpg resolves the continuous tiled wall and freestanding metal cap.
import { featureKey } from "./campus3dIshikawadaiSurvey.js";

const keys=[
  [1415332867,477017199,2042994047,1708533299],
  [-939378981,-415933879,2072196833,-1352993701],
  [-161988941,-1556962753,-704829105,1645970051],
  [-1623090508,-1823658466,-1849976018,72058882]
];

// Sign, north & south ends, centre of the parapet, return radius,
// projection of the shorter hood, wall height and fall per metre.
export const sixStacks=[
  [-1,37.456,44.197,1.543,1.069,1.348,17.173,.814],
  [-1,6.175,12.838,1.412,1.014,1.302,17.118,.768],
  [ 1,37.628,44.177,1.471,.823,1.297,17.209,.849],
  [ 1,6.241,12.934,1.578,.839,1.363,17.141,.742]
];
export const sixGuard=.876, sixCap=1.124;

// Open chain, from the return at the north door jamb to the south one.
// A parallel inset has the same number of vertices for all rail courses.
export function balconyLine([,a,b,u,r],offset=0){
  const arc=(x,phi)=>Array.from({length:9},(_,i)=>{
    const t=phi+i*Math.PI/16;
    return [x+(r+offset)*Math.sin(t),u-r+(r+offset)*Math.cos(t)];
  });
  return [[a-offset,0],...arc(a+r,-Math.PI/2),...arc(b-r,0),[b+offset,0]];
}

export function sixBalconies(byId,change,ll){
  for(const [j,info] of sixStacks.entries()){
    const prefix="i6-balc-"+(j+1)+"-";
    const old=[2,3,4,"roof"].map(n=>byId.get(prefix+n));
    // A moved slab or edited handrail leaves the whole stack as authored.
    if(old.some((f,i)=>!f || featureKey(f)!==keys[j][i]))continue;
    const [sign,a,b,u,r,depth,h,m]=info;
    const s=sign>0?36.1:0;
    const ring=pts=>ll(pts.map(([d,y])=>[s+sign*y,-d]));
    const rail=ring(balconyLine(info));
    const coords=ring(balconyLine(info,.079));
    for(const f of old.slice(0,3)){
      const z=f.height+sixCap+.019;
      const panels=rail.slice(1).map((q,k)=>({
        coords:[rail[k],q,q,rail[k]],zs:[f.base,f.base,z,z],kind:"white",thickness:.158
      }));
      change(f,{coords,panels,sixStack:j});
    }
    const outline=balconyLine([sign,a+.089,b-.089,depth,Math.min(r-.096,depth-.25)]);
    const low=h-depth*m;
    change(old[3],{sixHood:j,coords:ring(outline),height:h,low,base:h-.137,
      slope:ring([[a,depth],[a,0]]),keel:m,keelMin:low-.137,
      keelSides:outline.map((_,k)=>k===outline.length-1),soffit:"white"});
  }
}
