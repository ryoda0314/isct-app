// Only the two photographed V supports have the recessed web between
// folded white caps. The central sheet and the collision spans are the
// same polygon. Follow its bends with the thin peripheral plates.
import { supports } from "./campus3dLibrarySupportPlan.js";
import { objectFrame } from "./campus3dJoinery.js";
import { paint, PANEL, SATIN } from "./campus3dLibraryFinish.js";

export const webPaint=paint(0xf1f1ef,PANEL),platePaint=paint(0xadaeaf,PANEL);
const inside=paint(0xcdcecd,PANEL),silver=paint(0xbcbdbc,SATIN);
const lip=paint(0xf5f5f1,PANEL),edge=paint(0xd7d6d4,PANEL);
const bedding=paint(0x494746),shadow=paint(0x878688);

function flange(g,points,r,up){
  const t=up?.023:.029;
  for(let i=1;i<points.length;i++){
    const [a,h]=points[i-1],[b,k]=points[i];
    const l=Math.hypot(b-a,k-h),sign=up?1:-1;
    const n=[(h-k)*sign/l,0,(b-a)*sign/l];
    const at=(x,y,z,d)=>[x,y,z+sign*d];
    for(const s of [-1,1]){
      const u=r*s,v=(r+.004)*s,w=(r-.022)*s;
      const path=(y,d,Y,D,normal,col)=>g.face(
        at(a,y,h,d),at(b,y,k,d),at(b,Y,k,D),at(a,Y,h,D),normal,col);
      path(w,.001,u,.002,n,inside);
      path(u,.002,v,t,[0,s,0],edge);
      path(v,t,w,t,n,lip);
      path(w,t,w,.002,[0,-s,0],inside);
    }
    // The return of the white plate is visible between the two flanges.
    g.face(at(a,-r+.022,h,.004),at(b,-r+.022,k,.004),at(b,r-.022,k,.004),
      at(a,r-.022,h,.004),n,up?edge:inside);
  }
}

export function pierDetail(m,p,base){
  const q=supports[p.libraryWeb];
  const g=objectFrame(m,base,q.origin,q.angle);
  const [x0,x1]=q.plate,r=q.depth/2,h=q.lower.find(k=>k[0]===x0)[1];
  flange(g,q.upper,r,true);
  flange(g,q.lower,r,false);
  g.box(x0+.039,x1-.038,-r+.024,r-.023,-.008,h-.075,bedding);
  g.box(x0-.013,x1+.015,-r-.014,r+.013,h-.081,h-.044,lip);
  g.box(x0+.006,x1-.006,-r+.012,r-.016,h-.044,h-.017,shadow);
  g.box(x0-.026,x1+.026,-r-.019,r+.019,h-.016,h+.002,edge);
  for(const s of [-1,1]){
    const f=g.at((x0+x1)/2,0,0,s>0?Math.PI:0);
    const w=(x1-x0)/2;
    f.plane(-w,w,-r-.015,h-.061,h-.055,silver);
    for(let i=0;i<7;i++) {
      const x=-w+.112+(2*w-.224)*i/6;
      f.tube([x,-r-.015,h-.067],[x,-r-.019,h-.067],.009,inside,silver,6);
    }
  }
}

// A separate head between the entrance ceiling and the folded floor.
// Both the lobby and this trim must be present before upstairs loads.
// Split at the intersections of the soffit planes, including where
// their lower envelope drops *below* the head of the glass.
export function lobbyHead(m,ring,ceiling,base,soffit) {
  if(!soffit || !Number.isFinite(base+ceiling))return;
  const gray=paint(0x303536),seal=paint(0x1f2424);
  for(let i=0;i<ring.length;i++){
    const p=ring[i],q=ring[(i+1)%ring.length];
    const dx=q[0]-p[0],dy=q[1]-p[1],w=Math.hypot(dx,dy);
    if(w<.001)continue;
    const n=[dy/w,-dx/w,0];
    const at=t=>[p[0]+dx*t,p[1]+dy*t];
    const planes=soffit.planes.map(({fn:[a,b,c]})=>[a*p[0]+b*p[1]+c+base,a*dx+b*dy]);
    const cuts=[0,1];
    for(const [a,b] of planes){
      for(const [u,v] of [...planes,[ceiling,0]]){
        if(Math.abs(v-b)<1e-6)continue;
        const t=(a-u)/(v-b);
        if(t>.0001 && t<.9999)cuts.push(t);
      }
    }
    cuts.sort((a,b)=>a-b);
    for(let j=1;j<cuts.length;j++){
      if(cuts[j]-cuts[j-1]<.00001)continue;
      const a=at(cuts[j-1]),b=at(cuts[j]);
      const h=base+soffit.at(a),k=base+soffit.at(b);
      const lo=z=>Math.min(ceiling,z)-.009;
      const hi=z=>Math.max(ceiling,z)+.009;
      m.quad([[a,lo(h)],[b,lo(k)],[b,hi(k)],[a,hi(h)]],n,gray);
      m.quad([[a,ceiling-.014],[b,ceiling-.014],[b,ceiling+.003],[a,ceiling+.003]]
        .map(([u,z])=>[[u[0]+.0015*n[0],u[1]+.0015*n[1]],z]),n,seal);
    }
  }
}
