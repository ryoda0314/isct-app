import { toLngLat, toXY } from "./campusCoordinates.js";

const s=Math.sin(7.9*Math.PI/180), c=Math.cos(7.9*Math.PI/180);
const offset=([x,y],a,o)=>[x+s*a+c*o,y+c*a-s*o];

// Coordinates of the three supports in S__47104050 and S__47104059.
// Use the same feet and projected struts for the mesh and for walking.
export function supports(p,side=1) {
  const q=(a,o)=>offset(p,a,side*o);
  return [
    [q(-.365,.17),q(-.224,.116)],
    [q(.365,.17),q(.224,.116)],
    [q(-.07,-.324),q(-.046,-.044)],
  ];
}

export function pitOutline(tree,inset=0) {
  const p=toXY(tree.coords[0]);
  const [w,d]=tree.vergePit;
  return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,o])=>offset(p,a*(w*.5-inset),o*(d*.5-inset)));
}

// A flush steel edge, its inner return and the exposed lip of asphalt.
// The soil under it is a separate rain-permeable ground polygon.
export function vergeRim(m,tree,groundAt,cap,edge) {
  const outer=pitOutline(tree),inner=pitOutline(tree,.027);
  const z=outer.map(p=>groundAt(toLngLat(p)));
  if(!z.every(Number.isFinite))return;
  for(let i=0;i<4;i++){
    const j=(i+1)%4, a=z[i]+.032,b=z[j]+.032;
    m.quad([[outer[i],a],[outer[j],b],[inner[j],b],[inner[i],a]],[0,0,1],cap);
    for(const row of [inner,outer]){
      const k=row===outer ? i : j, l=row===outer ? j : i;
      m.quad([[row[k],z[k]-.06],[row[l],z[l]-.06],
        [row[l],z[l]+.032],[row[k],z[k]+.032]],null,edge);
    }
  }
}
