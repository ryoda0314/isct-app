// 緑の丘の斜面上の三角の天窓。ガラスの弱い反射だけで平面を
// 当てた勾配 (-.188, .398)。縦軸は建物の北側と同じ向き。
// 2階平面図の短辺約2.9 m。S__47112228 と 29 では下辺は生垣の奥。
import { stacks as H, northAisle as A } from "./campus3dLibraryGrid.js";

const dy=6.872,x=20.084,y=26.487;
const low=1.527,pitch=.441;
const bottom=A.local(H.xy(x,y)),a=A.c*H.c+A.s*H.s,b=A.s*H.c-A.c*H.s;
const first=bottom[0],base=bottom[1],last=first+2.977;
const len=dy*a,top=first+b*dy;
const corners=[[first,base],[top,base+len],[last,base]];
const height=low+pitch*len;
export const lantern={low,height,pitch,first,base,last,len,top,corners};
export function skyPlan(f) {
  const coords=corners.map(A.coord);
  return {...f,readingLight:true,height,base:.521,coords,groundRef:H.coord([5.1,7.5]),
    cuts:[{slope:[[first,base],[first,base+len]].map(A.coord),low}]};
}

// Signed horizontal distance from the light shaft, used to trim
// the shrubs without cutting anything away from the glass itself.
export function skyEdge(x,y){
  const t=a*x+b*y-first,h=a*y-b*x-base;
  return Math.max(-h,-a*t+b*h,(t-(last-first))*a+(last-top)*h/dy);
}
