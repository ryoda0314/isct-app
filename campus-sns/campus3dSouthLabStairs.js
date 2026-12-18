// sl3-2-1 shows a narrow pale leading edge and a darker riser, with
// run-off against each side. sl5-1 and sl5-5 show the short level section
// of a continuous exterior stair on the other side of the lane.
import { color } from "./campus3dSouthPorch.js";

const tread=[0x736961,0x796f67,0x786d62,0x716962].map(color);
const riser=[0x49403b,0x574d43,0x514239,0x52473f].map(color);
const rear=color(0x3f3832),edge=color(0xb9b3a6),rim=color(0x998e80),wet=color(0x443831);

// These three flights have straight, constant-width centre lines. Follow
// prepareSlope's actual tread profile including the flat landing. Never
// reinterpolate floor heights from the slope for the walking surface.
export function labTreads(m,sl,steps){
  const [x,y]=sl.xy[0],[x1,y1]=sl.xy.at(-1),L=Math.hypot(x1-x,y1-y);
  if(L<.02)return;
  const u=(x1-x)/L,v=(y1-y)/L,half=sl.f.width/2;
  const at=(s,d)=>[x+s*u-d*v,y+s*v+d*u];
  const open=sl.f.labFlight!==3;
  const strip=(a,b,c,d,z,col)=>m.quad([[at(a,d),z],[at(a,c),z],
    [at(b,c),z],[at(b,d),z]],[0,0,1],col);
  for(const [i,{s0,s1,top}] of steps.entries()){
    const base=open?top-.334:sl.prof.e[0]-.16;
    const h=top+.003,prev=steps[i-1]?.top??sl.prof.e[0];
    m.prism([at(s0,half),at(s1,half)],[at(s0,-half),at(s1,-half)],
      [base,base],[top,top],{top:tread[i%4],side:riser[(3*i)%4],bottom:rear},{bottom:open});
    if(top-prev>.04){
      const w=half-.067;
      strip(s0,s0+.039,-w,w,h,edge);
      strip(s0+.044,s0+.057,-w,w,h,rim);
      const end=s=>at(s0-.002,s);
      m.quad([[end(w),top-.018],[end(-w),top-.018],[end(-w),h],[end(w),h]],[-u,-v,0],rim);
    }
    strip(s1-.031,s1,-half,half,h,rear);
    const d=.086+.007*(i%3);
    strip(s0,s1-.031,-half,-half+d,top+.002,wet);
    strip(s0,s1-.031,half-d,half,top+.002,wet);
  }
}
