// The two opposed views in 0723 (306.13–308.16, 315.755, 376.68) show
// both sides of the nested panels by the glass. 1462 240.99, 252.71 and
// 253.59 separate the tall trolleys from the paper trays and black rack.
import { place } from "./campus3dTakiLayout.js";

export function stairStorage(){
  const rack=(s,x,y,w,d,h,a=-Math.PI/2)=>place("rack",s,x,y,w,d,h,a);
  return [
    rack("trayBank",17.397,31.145,1.125,.439,1.211),
    rack("postcardRack",17.542,30.31,.461,.386,1.556,-1.079),
    rack("slimRack",17.48,29.723,.461,.436,1.406,-1.51),
    rack("metalFrame",17.937,29.616,.375,.356,1.257,-.745),
    // Two sets of three. The top of each screen curls over the broad
    // end of its foot. The second, paler one behind the pier is white.
    ...[29.404,29.722,30.04,31.047,31.379,31.713].map((b,i)=>({
      ...rack("curvedPanel",i<3?20.67:20.602,b,.831,.314,1.38,0),variant:i
    })),
    rack("rollBoard",20.735,27.584,.612,.363,1.39,-1.16),
    rack("rollBoard",20.691,26.528,.986,.466,1.505,-1.405)
  ];
}
