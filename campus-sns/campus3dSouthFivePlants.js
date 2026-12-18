// Vegetation above the high retaining wall is anchored to the upper
// grade even where the DEM has been cut away below the footing.
import { toXY } from "./campusCoordinates.js";
import { lectureXY } from "./campus3dSouthLecturePlan.js";
const top=[[-112,3.21],[-102,2.62],[-96,4.34],[-90,3.343],[-82,3.672],[-77,1.889],
  [-72,2.621],[-65,3.226],[-60,2.815],[-54,2.38],[-47,4.03],[-39,1.62],[-34,3.716],
  [-29,4.109],[-25,1.827],[-22,3.01],[-18,1.625]];

function height(d){
  const j=Math.max(1,top.findIndex(v=>v[0]>d));
  const [x,h]=top[j-1],[y,k]=top[j];
  return h+(k-h)*Math.min(1,Math.max(0,(d-x)/(y-x)));
}

export function wallPlanting(m,f,rnd,{shrub,shoot,limb,part,bark}){
  const points=f.coords.map(toXY),n=points.length/2;
  for(let j=1;j<n;j++){
    const at=(i,x)=>{
      const [a,b]=points[i],[c,d]=points.at(-1-i);
      return [a+x*(c-a),b+x*(d-b)];
    };
    const p=at(j-1,.493),q=at(j,.493),w=Math.hypot(p[0]-q[0],p[1]-q[1]);
    const count=Math.max(1,Math.round(w/.857));
    const dir=Math.atan2(q[1]-p[1],q[0]-p[0]);
    for(let k=0;k<count;k++){
      const t=(k+.5)/count,u=.374+.239*rnd();
      const a=at(j-1,u),b=at(j,u);
      const pt=[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t];
      const d=.991048*(pt[0]-64.188946)-.133506*(pt[1]+266.402045);
      const z=f.grade[j-1]*(1-t)+f.grade[j]*t+.038;
      const h=height(d)*(.779+.235*rnd());
      const r=d< -104?.473:.613+.126*rnd();
      shrub(m,pt,z,r,Math.min(h*.761,.713+rnd()*.534),rnd,[0,0]);
      if(h<1.38)continue;
      const phase=dir+rnd(),stem=[...pt,z+h*.774];
      m.part(part.branch);
      limb(m,[...pt,z],stem,.036,.016,bark,5);
      // Short lateral branches with real woody ends in winter. Break
      // up the vertical silhouette on both sides of the cut.
      for(let v=0;v<9;v++){
        const alpha=phase+v*2.3999;
        const dx=Math.cos(alpha),dy=Math.sin(alpha);
        const spread=r*(.69-.042*v+.11*rnd());
        const lo=[pt[0],pt[1],z+h*(.247+.057*v)];
        const hi=[pt[0]+spread*dx,pt[1]+spread*dy,z+h*(.439+.058*v+.075*rnd())];
        limb(m,lo,hi,.019,.006,bark,4);
        const rise=.398+.178*rnd();
        for(const k of [-.65,.54]){
          shoot(m,hi,alpha+k,.416+rnd()*.639,.603,rise,.669+.294*rnd(),rnd);
        }
      }
    }
  }
}

export function islandSaplings(m,rnd,{limb,bark,part,shoot}){
  // IMG_1138 34.195 s. Two young trees at the lip of the planted
  // island. One has a short sawn fork. The taller shrub behind them
  // is represented separately under the mature ginkgo.
  for(const [s,d,h,g,cut] of [[40.983,-.149,1.385,31.529,true],[41.318,-.682,1.843,31.53,false]]){
    m.base=g;
    const [x,y]=lectureXY(s,d);
    const start=[x,y,g],fork=[x-.033,y+.028,g+h*.322];
    m.part(part.branch);
    limb(m,start,fork,.032,.022,bark,6);
    if(cut){
      const b=[x+.089,y-.04,g+.19];
      limb(m,start,b,.041,.036,bark,6);
      limb(m,b,[x+.235,y-.095,g+.535],.036,.031,bark,6);
    }
    for(let k=0;k<6;k++){
      const a=2.399*k;
      const end=[x+.216*Math.cos(a),y+.192*Math.sin(a),g+h*(.677+.041*k+.12*rnd())];
      const junction=[x+.077*Math.cos(a),y+.064*Math.sin(a),g+h*(.471+.022*k)];
      limb(m,fork,junction,.017,.01,bark,4);
      limb(m,junction,end,.012,.006,bark,4);
      for(let j=0;j<5;j++){
        const angle=a+j*2.399,r=.061+.196*rnd();
        const bud=[end[0]+Math.cos(angle)*r,end[1]+Math.sin(angle)*r,end[2]+.139*rnd()];
        limb(m,end,bud,.007,.002,bark,3);
        if(!cut||rnd()<.12)shoot(m,bud,angle,.64,.175,.152,.882,rnd);
      }
    }
  }
}
