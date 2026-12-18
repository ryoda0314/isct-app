// Two curved leaves slide behind the fixed sidelights. The photo confirms
// the drum and centre seam. Arc travel and motor speed are estimates.
import { doorArc, drumRadius } from "./campus3dIshikawadaiPlan.js";
import { I1_PANE, I1_INOX } from "./campus3dIshikawadaiOneMaterials.js";
export function curvedLeaves(solid,glass,d,fraction) {
  const [nx,ny]=d.n;
  const X=(d.a[0]+d.b[0])/2,Y=(d.a[1]+d.b[1])/2;
  const at=(a,r,z)=>[[X+r*(nx*Math.cos(a)+ny*Math.sin(a)),
    Y+r*(ny*Math.cos(a)-nx*Math.sin(a))],d.z0+z];
  const inox=[.64,.65,.66,I1_INOX], pane=[.63,.80,.89,I1_PANE], h=d.z1-d.z0;
  for(const side of [-1,1]){
    const step=side*doorArc/8, start=side*(.003+fraction*(Math.PI/2-doorArc-.005));
    for(let j=0;j<8;j++) {
      const a=start+step*j,b=a+step,t=(a+b)*.5;
      const n=[nx*Math.cos(t)+ny*Math.sin(t),ny*Math.cos(t)-nx*Math.sin(t),0];
      const strip=(mesh,r,z,w,c)=>mesh.quad([at(a,r,z),at(b,r,z),at(b,r,w),at(a,r,w)],n,c);
      strip(glass,drumRadius-.041,.075,h-.055,pane);
      strip(solid,drumRadius-.029,.006,.076,inox);
      strip(solid,drumRadius-.029,h-.056,h,inox);
      if(j===0||j===7){
        const k=j===0?a:b;
        solid.quad([at(k-.012,drumRadius-.032,0),at(k+.012,drumRadius-.032,0),
          at(k+.012,drumRadius-.032,h),at(k-.012,drumRadius-.032,h)],n,inox);
      }
    }
  }
}
