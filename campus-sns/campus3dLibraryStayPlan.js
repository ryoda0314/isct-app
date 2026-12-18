// The white diagonals do not restart at the same bay on each floor.
// Axis 0 is the long east window, 1 the oblique return (also measured
// from the tip), 2 the transverse wall behind the central staircase.
// In each plane a section is [height, left edge, right edge] in metres.
import { toLngLat } from "./campusCoordinates.js";
import { learning as L, northAisle as A } from "./campus3dLibraryGrid.js";
import { fronts } from "./campus3dLibraryWingGrid.js";

const profile=(a,b,w,h,k=0)=>[[k,a-w/2,a+w/2],[h,b-w/2,b+w/2]];

// On 2F two arms meet in a curved saddle below the handrail line.
// Only the inside blend is rounded. The outer edges stay straight.
function fork() {
  const c=-2.949,a=.374,f=.805,y=.916;
  const right=[],left=[];
  const rise=z=>a+z*1.185;
  for(let j=0;j<=9;j++) {
    const z=f+(y-f)*j*j/81;
    const inner=(j/9)*.441-.151*j*j/81;
    const outer=rise(z);
    right.push([z,c+inner,c+outer]);
    left.push([z,c-outer,c-inner]);
  }
  right.push([2.55,c+2.167,c+rise(2.55)]);
  left.push([2.55,c-rise(2.55),c-2.167]);
  return [[[0,c-a,c+a],[f,c-rise(f),c+rise(f)]],left,right];
}

function plane(i) {
  const side=i===0?1:-1;
  const angle=i===2?A.angle:fronts[i].angle;
  const origin=i===2?A.xy(0,24.471):L.origin;
  const c=Math.cos(angle),s=Math.sin(angle);
  const xy=(x,d)=>[origin[0]+x*c-d*s*side,origin[1]+x*s+d*c*side];
  return {side,angle,origin,xy};
}

// End positions from the window planes in IMG_1077, 710.80, 725.00,
// 726.47, 740.90, 770.00, 788.27, 807.53. The faint 3F western tip
// and the portions below the counters are interpolated.
function measurements(id){
  if(id==="2f")return [
    [0,profile(14.825,10.319,1.553,2.55)],
    [1,profile(13.456,8.975,1.483,2.55)],
    [0,profile(31.368,35.074,1.273,2.55)],
    [1,profile(29.024,32.155,1.186,2.55)],
    ...fork().map(rows=>[2,rows]),
  ];
  return [
    [0,profile(7.865,3.167,1.529,2.50)],
    [1,profile(7.034,2.811,1.392,2.50)],
    [0,profile(36.738,40.708,1.282,2.50)],
    [1,profile(33.321,36.433,1.06,2.5)],
    [2,profile(1.816,4.653,.961,2.5)],
  ];
}

export function stayPlan(walls,id,original) {
  const old=walls.filter(q=>q.kind==="wall" && q.h===.96 && q.z0===.02 && q.z02>2.4 && q.t===.23);
  if(old.length!==2 || original([old[0]])!==720600510 || original([old[1]])!==271350166 ||
     !walls.some(q=>q.wingFrame))return walls;
  // The three coplanar solids on the other side of the 3F well are
  // proxies for a single diagonal. Fit its near face from the long edge
  // at 769.20–769.97 and the reverse view at 810.17–810.83.
  const westKeys=[4082533777,1413431248,2140102980];
  const western=id==="3f"?walls.filter(w=>w.kind==="conc" && w.h===2.50 &&
    westKeys.includes(original([w]))):[];
  const replace=western.length===3;
  const keep=walls.filter(w=>!old.includes(w) && !(replace && western.includes(w)));
  const sections=measurements(id);
  if(replace)sections.push([2,profile(-7.909,-10.765,.955,2.50)]);
  for(const [dir,rows] of sections){
    const westernStay=dir===2 && id==="3f" && rows[0][2]<-6;
    const a=stayAxes[dir],d=westernStay?.405:dir===2?.287:.314,t=dir===2?.195:.226;
    const start=Math.min(...rows.map(q=>q[1])),end=Math.max(...rows.map(q=>q[2]));
    const coords=[start,end].map(x=>toLngLat(a.xy(x,d)));
    keep.push({kind:"wall",z0:rows[0][0],t,h:rows.at(-1)[0]-rows[0][0],coords,
      wingStay:{dir,rows,d}});
  }
  return keep;
}

export function stayBody(add,w,zf,radius) {
  const {dir,rows,d}=w.wingStay,a=stayAxes[dir];
  for(let i=1;i<rows.length;i++) {
    const [z,l,r]=rows[i-1],[v,p,q]=rows[i];
    const count=Math.ceil((v-z)/.103);
    for(let j=0;j<count;j++){
      const u=j/count,b=(j+1)/count;
      const lo=l+(p-l)*(p<l?b:u),hi=r+(q-r)*(q>r?b:u);
      add.edge(a.xy(lo,d),a.xy(hi,d),radius+w.t*.5,
        [[zf+z+(v-z)*u,zf+z+(v-z)*b]],false);
    }
  }
}
export const stayAxes=[plane(0),plane(1),plane(2)];
