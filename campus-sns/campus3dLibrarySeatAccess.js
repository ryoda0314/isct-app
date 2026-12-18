// Vertical panels affecting the B2 seating sightline. A tab or a tap
// on the other side of the return must not carry a visitor through it.
// Use the same editor polygons and the same local cut lengths as the mesh.
import { toXY } from "./campusCoordinates.js";

export const baffleHeight=.582;
export function baffle(w,d,j){
  const u=(j-1)*w/3,s=j===1?-1:1;
  const lo=j===0?-w/2+.091:u-w/6+.002;
  const hi=j===2?w/2-.091:u+w/6-.002;
  return {lo,hi,v:d*.5-.068,s,edge:j?u-w/6:null};
}

function panel(a,b,base,head){
  const x=b[0]-a[0],y=b[1]-a[1];
  return {a,x,y,base,head,minX:Math.min(a[0],b[0]),maxX:Math.max(a[0],b[0]),
    minY:Math.min(a[1],b[1]),maxY:Math.max(a[1],b[1])};
}

export function readingPartitions(f,z) {
  const panels=[];
  for(const it of f.items){
    // At the ends of the panes a round pier or a square mullion
    // closes the line of sight. Use its actual plan, including the
    // facets of the round piers, so oblique views still work.
    if((it.style==="roundPier" || it.style==="fanSquare" || it.style==="castColumn" ||
        it.style==="endScreen" || it.style==="lowerClockPier" || it.style==="wellReturn") && it.coords?.length>=3){
      const pts=it.coords.map(toXY);
      for(let k=0;k<pts.length;k++){
        panels.push(panel(pts[k],pts[(k+1)%pts.length],z+(it.z0||0),z+it.z1));
      }
      continue;
    }
    const screen=it.style==="screenRow";
    if(!screen && it.style!=="boothSide" && it.style!=="boothPanel")continue;
    if(it.coords?.length!==4)continue;
    const [a,b,c,d]=it.coords.map(toXY);
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const D=Math.hypot(d[0]-a[0],d[1]-a[1]);
    if(L<.01 || D<.001)continue;
    const pt=(x,y)=>[0,1].map(i=>(a[i]+c[i])/2+
      (b[i]-a[i])*x/L+(d[i]-a[i])*y/D);
    if(!screen){
      panels.push(panel(pt(-L/2,0),pt(L/2,0),z+it.z0,z+it.z1));
      continue;
    }
    const bottom=z+it.z1,top=bottom+baffleHeight;
    for(let k=0;k<3;k++){
      const {lo,hi,v,s,edge}=baffle(L,D,k);
      panels.push(panel(pt(lo,s*v),pt(hi,s*v),bottom,top));
      if(edge!=null)panels.push(panel(pt(edge,-v),pt(edge,v),bottom,top));
    }
  }
  for(const wall of f.walls||[]) {
    // The frameless panes on the refresh room are part of the
    // continuous glazing even where no separate pane mesh is needed.
    // Each sliding opening has its own wall segment.
    if(wall.kind!=="glass" || wall.studyGlazing!=="plain" ||
       wall.doors?.length || wall.h<2.5)continue;
    const p=wall.coords.map(toXY);
    for(let i=1;i<p.length;i++)panels.push(panel(p[i-1],p[i],z+(wall.z0||0),z+wall.h));
  }
  return (seat,reach)=>{
    const [x,y]=seat.c;
    const nearby=panels.filter(p=>p.minX<x+reach && p.maxX>x-reach &&
      p.minY<y+reach && p.maxY>y-reach);
    if(nearby.length)seat.partitions=nearby;
  };
}

// Test the actual contact segment. Reject only if it crosses the face
// between its two ends and below its head. Short baffles can be seen over.
export function crossesPartition(panels,o,p){
  const dx=p[0]-o[0],dy=p[1]-o[1],dz=p[2]-o[2];
  for(const {a,x,y,base,head} of panels){
    const det=dx*y-dy*x;
    if(Math.abs(det)<1e-9)continue;
    const u=a[0]-o[0],v=a[1]-o[1];
    const t=(u*y-v*x)/det;
    if(t<=0 || t>=1 || o[2]+t*dz<base || o[2]+t*dz>head)continue;
    const w=(u*dy-v*dx)/det;
    if(w>=0 && w<=1)return true;
  }
  return false;
}
