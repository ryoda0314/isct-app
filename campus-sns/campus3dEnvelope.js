// Building details in the same east/north/metres frame as Mesh. All panels,
// fins, sills and shadows are actual faces. s follows the edge, d points out.
export const up = [0,0,1];
export const down = [0,0,-1];
export const tintBy = (color, value) => [color[0]*value,color[1]*value,color[2]*value,color[3]];
export const ringDirection = ring => Math.sign(ring.reduce((sum,[x,y],i) => {
  const b=ring[(i+1)%ring.length];
  return sum + x*b[1] - y*b[0];
},0)) || 1;

export function wallFrame(mesh, a, b, direction, ground) {
  const dx=b[0]-a[0], dy=b[1]-a[1], length=Math.hypot(dx,dy);
  const u=dx/(length||1), v=dy/(length||1);
  const n=[direction*v,-direction*u,0], along=[u,v,0], back=[-u,-v,0];
  const at=(s,d)=>[a[0]+u*s+n[0]*d, a[1]+v*s+n[1]*d];
  const pt=(s,d,z)=>[at(s,d),ground+z];
  const face=(x,y,lo,hi,offset,color,top) => {
    const p=[pt(x,offset,lo),pt(y,offset,lo),pt(y,offset,hi),pt(x,offset,hi)];
    if (top) mesh.quadColors(p,n,[color,color,top,top]);
    else mesh.quad(p,n,color);
  };
  const lip=(x,y,lo,hi,outer,inner,color) => {
    // Folded fins and PV blades. A negative slope faces the sky.
    const h=hi-lo, r=outer-inner, l=Math.hypot(h,r)||1;
    mesh.quad([pt(x,outer,lo),pt(y,outer,lo),pt(y,inner,hi),pt(x,inner,hi)],
      [n[0]*h/l,n[1]*h/l,r/l],color);
  };
  const band=(x,y,lo,hi,d0,d1,col,closed=true) => {
    const A=at(x,d0), B=at(y,d0), C=at(y,d1), D=at(x,d1);
    const l=ground+lo, h=ground+hi;
    mesh.quad([[D,l],[C,l],[C,h],[D,h]],n,col);
    mesh.quad([[D,h],[C,h],[B,h],[A,h]],up,col);
    if(!closed) return;
    mesh.quad([[A,l],[B,l],[C,l],[D,l]],down,tintBy(col,.83));
    mesh.quad([[A,l],[D,l],[D,h],[A,h]],back,col);
    mesh.quad([[C,l],[B,l],[B,h],[C,h]],along,col);
    mesh.quad([[B,l],[A,l],[A,h],[B,h]],[-n[0],-n[1],0],col);
  };
  const brace=(x0,z0,x1,z1,d,width,depth,c) => {
    const dx=x1-x0, dz=z1-z0, k=Math.hypot(dx,dz)||1;
    const sx=dz*width/(2*k), sz=-dx*width/(2*k);
    const verts=off=>[pt(x0-sx,off,z0-sz),pt(x1-sx,off,z1-sz),pt(x1+sx,off,z1+sz),pt(x0+sx,off,z0+sz)];
    const P=verts(d+depth*.5), Q=verts(d-depth*.5);
    mesh.quad(P,n,c);
    mesh.quad(Q,[-n[0],-n[1],0],c);
    const N=[u*dz/k,v*dz/k,-dx/k];
    mesh.quad([P[2],Q[2],Q[3],P[3]],N,c);
    mesh.quad([P[0],Q[0],Q[1],P[1]],N.map(t=>-t),c);
  };
  return {a,b,at,pt,length,n,face,band,brace,lip};
}

// Return a frame aligned with the building. The origin is the middle of
// the footprint of the object, with dimensions w along and d across it.
export function roofFrame(mesh,[x,y],degrees,w,d,ground) {
  const a=degrees*Math.PI/180, u=Math.cos(a), v=Math.sin(a);
  const start=[x-u*w/2+v*d/2,y-v*w/2-u*d/2];
  return wallFrame(mesh,start,[start[0]+u*w,start[1]+v*w],-1,ground);
}

export function serviceBox(mesh, frame, w, d, h, caseColor, ventColor, capColor) {
  const {at,pt,band,face}=frame;
  const rim=Math.min(.22,h*.12);
  band(0,w,.02,h,0,d,caseColor);
  mesh.quad([pt(0,0,0),pt(w,0,0),pt(w,0,h),pt(0,0,h)],
    [-frame.n[0],-frame.n[1],0],caseColor);
  band(-.08,w+.08,h,h+rim,-.09,d+.09,capColor);
  if (w<1 || h<.58) return;
  const count=Math.max(1,Math.floor(w/1.8));
  for(let i=0;i<count;i++) {
    const x=(i+.1)*w/count, y=(i+.9)*w/count;
    face(x,y,h*.2,h*.85,d+.04,ventColor);
    for (let j=1;j<5;j++) {
      const z=(.2+.13*j)*h;
      face(x,y,z,z+Math.min(.08,.035*h),d+.07,caseColor);
    }
  }
  if(h<1.7&&d>1.1) {
    const r=Math.min(.49,d*.4,w*.35);
    const p=(s,t)=>[at(w/2+s,d/2+t),frame.pt(0,0,h+rim+.02)[1]];
    for(let i=0;i<10;i++) {
      const a=i*Math.PI/5,b=(i+1)*Math.PI/5;
      const point=(angle,amp)=>p(Math.cos(angle)*r*amp,Math.sin(angle)*r*amp);
      mesh.quad([point(a,.21),point(a,1),point(b,1),point(b,.21)],up,ventColor);
    }
  }
}
