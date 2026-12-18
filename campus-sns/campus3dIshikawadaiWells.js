// The floor of each open cut, the landings, stair treads and border are
// built here once for drawing and once for walking. d points south.
import { approach } from "./campus3dEntrance.js";
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { i1xy } from "./campus3dIshikawadaiPlan.js";
import { cases, wells, wellRises } from "./campus3dIshikawadaiWellsPlan.js";

export function southWells(mesh,ground,S,api){
  const F=wallFrame(mesh,i1xy(0,0),i1xy(1,0),1,ground);
  const {band}=F;
  const K=approach(mesh,F,S,api);
  const {box,block,line}=K;
  const kerb=S.color(0x938f86),shade=S.color(0x635e57),grey=S.color(0xbfbbb2);
  for(const {left:a,right:b,low:l,high:h,z} of wells){
    const floor=z+.009,walk=.007;
    // Small skirts underneath the original road hide the raster join
    // across the two longitudinal retaining walls. No ledge in the lane.
    box(a-.994,a,-.372,2.611,z-.302,walk,kerb);
    box(b,b+.994,-.372,2.611,z-.302,walk,kerb);
    box(a,b,1.772,2.987,z-.302,walk,kerb);
    box(a,b,-.427,-.273,z-.302,.022,S.joint);
    box(a,b,-.32,1.782,z-.316,floor,shade);
    // East end visible behind the lamp in 1391 at 70.45–70.82.
    // The measured hollow extends under this part of the street face.
    box(a-.102,b+.053,1.607,2.007,z-.22,.252,S.joint);
    box(a-.103,b+.055,1.634,1.955,.246,1.268,S.concrete);
    box(a-.122,b+.069,1.583,1.994,1.268,1.332,S.rim);
    const stop=h>l?a:b;
    box(stop-.112,stop+.112,-.324,1.799,-.41,1.276,S.ivory);
    if(mesh){
      for(let j=0;j<15;j++){
        const y=.28+j*.0658;
        F.lip(a-.123,b+.061,y,y+.052,1.993,1.952,S.concrete);
      }
      // Folded end plates hide the blade edges from the approach.
      for(const x of [a-.115,b+.073])
        band(x-.021,x+.021,.227,1.278,1.591,2.011,S.concrete);
      const posts=Math.ceil((b-a)/1.46);
      for(let k=0;k<=posts;k++){
        const x=a+(b-a)*k/posts;
        band(x-.026,x+.026,.226,1.292,1.591,2.004,S.trim);
      }
      band(a-.148,b+.118,.183,.219,2.005,2.029,shade);
      // Drain channel and reveal in front of the closed basement wall.
      band(a+.115,b-.115,floor,floor+.008,1.372,1.523,S.shadow,false);
      for(const d of [1.408,1.444,1.48])
        band(a+.115,b-.115,floor+.008,floor+.015,d,d+.009,kerb,false);
      band(a,b,floor+.006,floor+.243,-.29,-.197,S.dark);
    }
    const n=wellRises,step=(walk-floor)/n,d=(h-l)/(n-1);
    const edge=.047;
    for(let j=0;j<n;j++){
      const u=l+d*j,v=u+d,t=floor+(j+1)*step;
      const from=Math.min(u,v),to=Math.max(u,v);
      box(from,to,.375,1.622,z-.054,t,tintBy(grey,.927+.049*Math.cos(j*3.384)));
      if(mesh){
        band(u-.013,u+.013,t-edge,t+.003,.377,1.606,S.rim);
        for(const f of [.13,.28]){
          const x=u+d*f;
          band(x-.006,x+.006,t,t+.004,.433,1.568,shade,false);
        }
      }
    }
    // The descending rail follows the inner edge, leaving a turn before
    // the closed basement wall. The outer edge has the horizontal guard.
    const P=(j,u)=>[l+d*j,.373,floor+(j+1)*step+u];
    for(const q of [0,.5,1]){
      const [x,y,y0]=P(q*(n-1),0);
      line([x,y,y0-.045],[x,y,y0+.94],.026,S.trim);
    }
    for(const h of [.504,.931])line(P(0,h),P(n-1,h),h>.8?.032:.02,S.rim,8);
    block(Math.min(l,h)-.047,Math.max(l,h)+.047,.342,.403,z-.044,.947);
  }
  for(const row of cases)enclosures(mesh,F,S,K,row);
}

// The caps have distinct elevations. Neither LAS nor the reflected view
// resolves the individual boxes, so keep their spacing a single estimate.
function enclosures(mesh,F,S,K,[a,b,h,n]){
  const {box,line}=K;
  const {band,face}=F;
  const base=S.color(0x585e5d),ivory=S.color(0xd5d8d3);
  const front=1.938;
  box(a-.117,b+.066,-.12,2.037,-.083,.16,S.joint);
  box(a,b,-.016,front,.264,h-.035,ivory);
  if(!mesh)return;
  band(a-.025,b+.038,h-.048,h+.002,-.062,front+.037,S.rim);
  band(a-.021,b+.019,.256,.323,-.026,front+.022,base);
  for(const d of [.228,1.722])band(a-.005,b,.145,.257,d,d+.096,S.trim);
  for(let j=0;j<n;j++){
    const x=a+j*(b-a)/n,y=a+(j+1)*(b-a)/n,c=(x+y)*.5;
    const enamel=tintBy(ivory,.869+.025*Math.cos(x*15.3));
    band(x+.029,y-.024,.351,h-.152,front,front+.021,enamel,false);
    band(x+.062,y-.057,h-.121,h-.081,front,front+.034,S.trim,false);
    band(y-.045,y-.024,.341,h-.064,front+.025,front+.043,base,false);
    face(x+.104,x+.238,h-.245,h-.205,front+.027,S.trim);
    face(x+.106,x+.207,h-.235,h-.221,front+.031,S.concrete);
    line([y-.125,front+.079,.821],[y-.125,front+.079,1.019],.013,base);
    for(const z of [.821,1.019])line([y-.125,front+.012,z],[y-.125,front+.079,z],.013,base);
    for(let k=0;k<6;k++){
      const z=.421+.029*k;
      face(c-.209,c+.211,z,z+.009,front+.024,S.trim);
    }
  }
  // Dark gap over the shared sleepers, with a short bent conduit entering
  // the plinth. This side is visible in the reflection of the west pane.
  const x=b-.133;
  line([x,front+.072,.127],[x,front+.072,.711],.029,S.trim);
  line([x,front+.072,.711],[x,front+.008,.711],.027,S.trim);
}
