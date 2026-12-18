// Shrubs above the fan. Stand the sheared edge on each level of the
// rim, not on the DEM below the overhanging masonry. The second tier
// falls away towards the flat planted roof behind.
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { objectFrame } from "./campus3dJoinery.js";
import { crown,foliage } from "./campus3dLibraryBrush.js";

export function crest(g,rnd,ground,rim) {
  const soil=foliage(2,.723);
  const path=rim.map(([x,y,z],i)=>{
    const p=rim[Math.max(0,i-1)],q=rim[Math.min(rim.length-1,i+1)];
    const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);
    return (s,d=0)=>[x+s*dy/len,y-s*dx/len,z+d];
  });
  const line=path.map(pt=>{
    const [a,b]=pt(2.49);
    return [pt(.176,-.103),pt(.618,-.027),[a,b,ground(a,b)+.071]];
  });
  for(let j=1;j<path.length;j++) {
    for(let k=1;k<3;k++){
      g.face(line[j-1][k-1],line[j][k-1],line[j][k],line[j-1][k],g.up,soil);
    }
    const d=j/24;
    const [x,y,z]=path[j](.692);
    const tone=[2,2,1,3,1,4,4,1,4,3,5,0,2,3,1,5][j%16];
    const h=.342+.123*rnd()+.114*Math.sin(d*3.31);
    crown(g,rnd,x,y,z-.061,.48+.106*rnd(),.477+.086*rnd(),h,tone,true);
    if(j%2)continue;
    const [u,v]=path[j](1.49);
    const lo=Math.min(z-.287,ground(u,v));
    crown(g,rnd,u,v,lo,.921,.87,Math.max(.444,z+.637+.258*rnd()-lo),j%7,true,.112);
  }
}

export function boxBeds(m,rnd){
  const g=objectFrame(m,38.7,A.origin,A.angle);
  for(let k=0;k<2;k++)for(let i=0;i<10;i++){
    const t=41.386+1.482*k,b=26.52+.91*i;
    crown(g,rnd,t,b,.028,.941,.848,.576+.418*rnd(),(i+k*4)%6,true,.056);
  }
}
