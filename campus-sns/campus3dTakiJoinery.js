// Small indoor furniture primitives. They share the floor plan's local
// axes and shade correctly from either side, including in the stairwell.
import { plazaAB, plazaSpace, paint, ALLOY } from "./campus3dTakiSpace.js";

export const steel=paint(0x949393,ALLOY),black=paint(0x363638);
export const white=paint(0xe9e9e1),rubber=paint(0x26252a);

export function itemFrame(M,r,z){
  const [a,b,c]=r.map(plazaAB);
  return plazaSpace(M.m,z,[(a[0]+c[0])/2,(a[1]+c[1])/2],
    Math.atan2(b[1]-a[1],b[0]-a[0]));
}

export function runTube(g,points,radius,color,sides=6){
  for(let j=1;j<points.length;j++)g.tube(points[j-1],points[j],radius,color,null,sides);
}
export function hoop(g,r,z,color=steel,tube=.008,n=16){
  const points=[];
  for(let i=0;i<=n;i++) {
    const a=2*Math.PI*i/n;
    points.push([r*Math.cos(a),r*Math.sin(a),z]);
  }
  runTube(g,points,tube,color,5);
}

// Square or oblong furniture top with rounded outside corners, a bottom
// surface and a separate edge finish. Only convex shapes are needed here.
export function rounded(g,w,d,r,z,h,top,side=top,steps=3) {
  const p=[];
  for(let j=0;j<4;j++) {
    const x=(j===0 || j===3?1:-1)*(w/2-r),y=(j<2?1:-1)*(d/2-r);
    for(let k=0;k<=steps;k++){
      const t=(j+k/steps)*Math.PI/2;
      p.push([x+r*Math.cos(t),y+r*Math.sin(t)]);
    }
  }
  const down=g.world([0,0,-1]),cap=g.world([0,0,1]);
  for(let j=0;j<p.length;j++){
    const a=p[j],b=p[(j+1)%p.length],dx=b[0]-a[0],dy=b[1]-a[1],s=Math.hypot(dx,dy);
    if(s<1e-7)continue;
    g.face([...a,z],[...b,z],[...b,z+h],[...a,z+h],[dy/s,-dx/s,0],side);
    if(j>0 && j<p.length-1) {
      for(const v of [p[0],a,b])g.m.vert(...g.pt([...v,z+h]),cap,top);
      for(const v of [p[0],b,a])g.m.vert(...g.pt([...v,z]),down,side);
    }
  }
}

// Sections around Z. The path follows the inside, rolled upper lip, outside
// and underside of a curved back. Give the end caps a little upholstery.
export function bentBack(g,profile,r,span,cloth,n=12) {
  const points=(j,[dr,h])=>{
    const a=(2*j/n-1)*span;
    return [(r+dr)*Math.sin(a),-(r+dr)*Math.cos(a),h];
  };
  for(let j=0;j<n;j++) {
    const a=((2*j+1)/n-1)*span;
    for(let k=0;k<profile.length;k++){
      const p=profile[k],q=profile[(k+1)%profile.length];
      const dr=q[0]-p[0],dz=q[1]-p[1],s=Math.hypot(dr,dz)||1;
      g.face(points(j,p),points(j+1,p),points(j+1,q),points(j,q),
        [-dz*Math.sin(a)/s,dz*Math.cos(a)/s,dr/s],cloth);
    }
  }
  for(const j of [0,n]) {
    const sign=j===0?-1:1;
    const normal=g.world([sign*Math.cos(span),Math.sin(span),0]);
    for(let i=1;i<profile.length-1;i++)for(let k of [0,i,i+1]){
      g.m.vert(...g.pt(points(j,profile[k])),normal,cloth);
    }
  }
}
