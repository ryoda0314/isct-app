// Both long sides begin at the glass tip. Before the blades there are
// three slender joints. The east face has 32 deep fins, with one last
// clear bay before the corner. The shorter return is estimated from 02.
import { upperOpening } from "./campus3dLibraryTerracePlan.js";
import { learning as L } from "./campus3dLibraryGrid.js";

function line(end,count,first,pitch,side) {
  const angle=Math.atan2(end[1],end[0]),length=Math.hypot(...end);
  const c=Math.cos(angle),s=Math.sin(angle);
  const fins=Array.from({length:count},(_,j)=>first+pitch*j);
  const bars=[first-pitch*3,first-pitch*2,first-pitch,...fins];
  const u=([x,y])=>x*c+y*s;
  const v=([x,y])=>(-x*s+y*c)*side;
  return {angle:L.angle+angle,length,fins,bars,side,u,v};
}

export const fronts=[
  line([42.089,0],32,4.477,1.1752,1),
  line([34.28,16.354],28,4.481,1.1545,-1),
];
export function curtainAxis(a,b){
  a=L.local(a);b=L.local(b);
  return fronts.find(grid=>Math.abs(grid.v(a)-.164)<.044 && Math.abs(grid.v(b)-.164)<.044);
}

export function bladePlan(f,original){
  const fins=f.fins;
  if(fins?.length!==2 || f.glassPitch!==1.17 || f.glassRows?.join()!=="5.33,7.41,9.12,11.2" ||
     original([fins[0]])!==4209480153 || original([fins[1]])!==2157014401 ||
     fins.some(q=>q.depth!==.55 || q.width!==.1 || q.pitch!==1.17))return f;
  return upperOpening({...f,libraryFins:true},original);
}
