// The two long walls of the triangular reading wing meet at the south tip.
// The stacks use the same orthogonal axes, rotated 90°, on another origin.
// Keep placement in physical metres all the way through the seating and
// collision passes. Only the public feature boundaries use longitude/latitude.
import { toXY, toLngLat } from "./campusCoordinates.js";

function grid(origin,angle) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const xy=(u,v)=>[origin[0]+u*c-v*s,origin[1]+u*s+v*c];
  const local=([x,y])=>[(x-origin[0])*c+(y-origin[1])*s,(y-origin[1])*c-(x-origin[0])*s];
  const plan=p=>local(toXY(p));
  const coord=([x,y])=>toLngLat(xy(x,y));
  const rect=(x,y,w,d,t=0)=>{
    const a=Math.cos(t)*w/2,b=Math.sin(t)*w/2;
    const p=Math.sin(t)*d/2,q=Math.cos(t)*d/2;
    return [[x-a+p,y-b-q],[x+a+p,y+b-q],[x+a-p,y+b+q],[x-a-p,y-b+q]].map(coord);
  };
  const place=(kind,style,x,y,w,d,z1,yaw=0,z0=0)=>({kind,style,z0,z1,coords:rect(x,y,w,d,yaw)});
  const center=it=>local(it.coords.reduce((p,ll)=>{
    const q=toXY(ll);
    p[0]+=q[0]/it.coords.length;p[1]+=q[1]/it.coords.length;
    return p;
  },[0,0]));
  return {origin,angle,c,s,xy,local,plan,coord,rect,place,center};
}

const tip=toXY([139.6840374,35.6061748]);
const north=toXY([139.6841018,35.6065505]);
export const learning=grid(tip,Math.atan2(north[1]-tip[1],north[0]-tip[0]));
export const stacks=grid(toXY([139.6841201,35.6063238]),-8*Math.PI/180);
// The north aisle and the long exterior return share the auditorium axis.
export const northAisle=grid(stacks.origin,stacks.angle+Math.atan2(16.35418,34.27956));
export const readingGrid=f=>f.order<0?stacks:learning;
export const isReadingFloor=f=>(f.host==="lib-learn" || f.host==="lib-under") &&
  /^lib-int-(1f|2f|3f|b1|b2)$/.test(f.id);
