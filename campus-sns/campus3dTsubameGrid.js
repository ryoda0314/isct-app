// W5 survey frame. s points along the long windows toward the east deck,
// t across the dining room toward the tracks. Elevations relative to 2F.
import { toLngLat, toXY } from "./campusCoordinates.js";

export const angle=17.5*Math.PI/180;
const c=Math.cos(angle), s=Math.sin(angle);
export const east=(a,b)=>[-75+c*a-s*b,160+s*a+c*b];
export const local=([x,y])=>[(x+75)*c+(y-160)*s,(y-160)*c-(x+75)*s];
export const plan=p=>local(toXY(p));
export const coord=(a,b)=>toLngLat(east(a,b));
export function centre(it) {
  const sum=it.coords.reduce(([a,b],p)=>{
    const [u,v]=plan(p);
    return [a+u,b+v];
  },[0,0]);
  return sum.map(q=>q/it.coords.length);
}
// The first edge is the chair back. With yaw=0 a guest faces +t.
export function rect(a,b,w,d,yaw=0) {
  const u=Math.cos(yaw),v=Math.sin(yaw),x=w*.5,y=d*.5;
  const p=(i,j)=>coord(a+i*u-j*v,b+i*v+j*u);
  return [p(-x,-y),p(x,-y),p(x,y),p(-x,y)];
}
export const circle=(a,b,r,n=16)=>Array.from({length:n},(_,i)=>{
  const t=i*2*Math.PI/n;
  return coord(a+Math.cos(t)*r,b+Math.sin(t)*r);
});
export const place=(kind,a,b,w,d,z0,z1,props={},yaw=0)=>({
  kind,coords:rect(a,b,w,d,yaw),z0,z1,...props,
});
export const pier=i=>-37.86+8.06*(i-1);
// At the north glazing the Y2 axis falls at the left edge of the
// pier (1078 119.400 and 121.533, 1487 32.733).
export const northPier=i=>pier(i)+.46;
