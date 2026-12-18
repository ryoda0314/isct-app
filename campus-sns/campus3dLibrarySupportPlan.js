// Projection on the glass plane of AXS 01, checked against the
// November approach at 12.98, 16.12, 25.49 and 34.31 s. The west
// web was measured in the opposite direction, from the corner of
// the stair guard in AXS 03. These are fitted profiles in metres.
import { bladePlan } from "./campus3dLibraryWingGrid.js";
import { toLngLat } from "./campusCoordinates.js";
import { learning as L, northAisle as A } from "./campus3dLibraryGrid.js";

// A short cubic span with prescribed slopes at both ends. The long
// parts remain straight where they meet the two different roof bays.
function bend(out,x1,z1,d0,d1,steps) {
  const [x0,z0]=out.at(-1);
  const len=x1-x0;
  for(let i=1;i<=steps;i++){
    const t=i/steps,b=1-t;
    const z=z0+(z1-z0)*t*t*(3-2*t)+len*t*b*(b*d0-t*d1);
    out.push([x0+len*t,z]);
  }
}

function front() {
  const lower=[[16.125,3.665],[22.346,.359]];
  bend(lower,22.692,.127,-.5315,-.998,9);
  lower.push([26.091,.127]);
  bend(lower,26.511,.483,1.143,.719,10);
  lower.push([30.935,3.665]);
  const upper=[[17.845,3.665],[22.883,1.118]];
  bend(upper,24.241,.829,-.5056,0,15);
  bend(upper,26.141,1.331,0,.676,19);
  upper.push([29.591,3.665]);
  return {lower,upper,origin:L.xy(0,.516),angle:L.angle,depth:.462,plate:[22.692,26.091]};
}

function rear(){
  const lower=[[-.577,3.687],[6.249,.396]];
  bend(lower,6.644,.171,-.482,-.927,8);
  lower.push([9.844,.171]);
  bend(lower,10.266,.527,1.18,.715,9);
  lower.push([14.685,3.687]);
  const upper=[[1.348,3.687],[6.832,1.129]];
  bend(upper,8.235,.884,-.466,0,14);
  bend(upper,9.932,1.562,0,.744,20);
  upper.push([12.79,3.687]);
  return {lower,upper,origin:A.xy(-11.943,0),angle:A.angle+Math.PI/2,depth:.386,plate:[6.644,9.844]};
}

export const supports={front:front(),rear:rear()};
function web(source,which) {
  const {lower,upper,origin,angle,depth}=supports[which];
  const points=[...lower,...upper.slice().reverse()];
  const coords=points.map(([x])=>toLngLat([origin[0]+x*Math.cos(angle),origin[1]+x*Math.sin(angle)]));
  return {...source,coords,zs:points.map(p=>p[1]),thickness:depth,libraryWeb:which};
}

export function supportPlan(features,original){
  const f=features.find(q=>q.id==="lib-learn" && q.type==="building");
  if(!f || f.libraryPiers || !f.glassFrit || f.height!==13 || f.base!==3.7 ||
      f.keel!==.2 || f.keelMin!==3 || original([f])!==3291679371 ||
      f.panels?.length!==2)return features;
  const [a,b]=f.panels;
  if(original([a])!==1560172263 || original([b])!==3828347151 ||
    [a,b].some((q,i)=>q.kind!=="white" || q.thickness!==.5 ||
      q.zs[0]!==[3.54,3.61][i] || q.zs[5]!==0 || q.zs[17]!==.75))return features;
  const panels=[web(a,"front"),web(b,"rear")];
  const libraryKeel=f.soffitJoints?.[0]===1.5 && f.soffitJoints[1]===3 && !f.soffit;
  return features.map(q=>q===f?bladePlan({...q,panels,libraryPiers:true,libraryKeel},original):q);
}
