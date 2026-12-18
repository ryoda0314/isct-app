import { plazaSpace, paint, plazaAB, ALLOY } from "./campus3dTakiSpace.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { desktop, notebook, paperwork, uprightFiles, operatorSeat } from "./campus3dTakiOffice.js";
import { welcomeChairs } from "./campus3dTakiLayout.js";

const oak=paint(0xe8d2a1,56),ply=paint(0xe8d3a8,57),shadow=paint(0xbd9b6d,57);
const steel=paint(0x919093,ALLOY),paper=paint(0xf7f6ef);
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];

// m-055..057 give the surveyed perimeter at the counter top. The movie
// shows the change of section below: interruptions in *two* slat ends
// widen towards the bottom. Do not shrink the gap with the inner triangle.
export function receptionSlats(M,it,r,z0,z1,prism,offset) {
  const inset=d=>offset(r,[-d,-d,-d]);
  const length=i=>Math.hypot(r[(i+1)%3][0]-r[i][0],r[(i+1)%3][1]-r[i][1]);
  const prefix=length(0)+length(1),side=length(2);
  const [t,u]=it.gaps[0].map(d=>(d-prefix)/side);
  const layer=(d,w,lo,hi,top,edge,h)=>{
    const o=inset(d),a=inset(d+w);
    for(let j=0;j<3;j++) {
      const k=(j+1)%3;
      const part=(m,n)=>prism(M.m,[mix(o[j],o[k],m),mix(o[j],o[k],n),mix(a[j],a[k],n),mix(a[j],a[k],m)],z0+lo,z0+hi,top,{bottom:true,sideCol:edge});
      if(j!==2)part(0,1);
      else {part(0,t-.227*(1-h));part(u+.115*(1-h),1);}
    }
  };
  const h=z1-z0,N=15;
  for(let k=0;k<N;k++){
    const f=k/(N-1),d=it.lean*(1-f),z=h*k/N,p=h/N;
    // A recessed, stepped spacer and the projecting nose are distinct solids.
    const gap=k===N-1?.032:.021;
    layer(d+.048,.155,z,z+p-gap,shadow,shadow,f);
    layer(d,k===N-1?it.w:.244,z+p-gap,z+p,oak,ply,f);
  }

  const g=plazaSpace(M.m,z0);
  // Map grid, shared with the original 720 mm work surface.
  for(const y of [20.12,22.01])g.box(24.48,24.524,y-.02,y+.02,.006,.683,steel);
  for(const y of welcomeChairs) {
    operatorSeat(g.at(24.03,y,0,-Math.PI/2));
    desktop(M,g.at(24.82,y,.72,-Math.PI/2));
  }
  const back=g.at(25.5,20.39,1.05,Math.PI/2);
  notebook(M,back.at(.95,.258),false);
  desktop(M,back.at(1.55,.283));
  paperwork(M,back.at(-.685,.205,0,.09),4);
  const stack=g.at(24.855,21.026,.72,Math.PI*.5);
  uprightFiles(stack,4);
  paperwork(M,stack.at(.023,.31,0,-.09),2);
  g.box(24.58,24.767,19.941,20.058,.723,.806,paper);
  g.box(24.629,24.690,19.987,20.005,.805,.875,paper);
  const nameplate=g.at(25.39,22.446,1.05,Math.PI*.5);
  nameplate.box(-.117,.117,0,.014,0,.114,ply);
  printPanel(M,nameplate,"badge",-.108,.108,-.002,.007,.107);
}

// Replace only the two plain monitors and square seats that belong to
// this measured desk. The original objects still carry walking extents.
export function welcomeFitout(M,f,it,r,z0,z1,prism,offset) {
  if(f.id!=="taki-int-1f" || !f.takiReception)return false;
  if(it.kind==="slats" && r.length===3 && it.gaps?.length===1){
    receptionSlats(M,it,r,z0,z1,prism,offset);
    return true;
  }
  if(it.style==="welcomeTask")return true;
  if(it.kind!=="screen" && it.kind!=="seat")return false;
  const [x,y]=plazaAB(r[0]);
  return x>23.7 && x<25 && y>19.9 && y<22.2;
}
