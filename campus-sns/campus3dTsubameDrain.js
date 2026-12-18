// IMG_1375.MOV 272.133–275.733 and 278.567–280.100. The removable
// covers at the shop, the open channel and the T at the end of the
// cross channel follow the sloping pavement, without a second walk plane.
import { paint, RISER } from "./campus3dTsubameFinish.js";

export const driveDrain={
  key:[53.08,-11.587],stem:[58.691,-11.654],sump:[53.29,-.918],
  head:[53.577,14.673],width:.326,
  lids:[[52.193,-11.597],[52.239,-6.451],[52.29,-4.043]],
};

export function drainParts(inlay){
  const {key,stem,sump,head,width,lids}=driveDrain;
  const part=(id,a,b,lo,hi,w,kind)=>{
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const c=(b[0]-a[0])/d,s=(b[1]-a[1])/d;
    const xy=(t,v)=>[a[0]+t*c-v*s,a[1]+t*s+v*c];
    inlay(id,[xy(lo,-w),xy(d-hi,-w),xy(d-hi,w),xy(lo,w)],kind);
  };
  function square(id,p,d,kind){
    part(id,[p[0]-d,p[1]],[p[0]+d,p[1]],0,0,d,kind);
  }
  part("channel",key,stem,.21,0,width/2,"driveGrate");
  part("channel-rise",key,sump,.21,.205,width/2,"driveGrate");
  part("channel-gate",sump,head,.205,0,width/2,"driveGrate");
  square("drain-key",key,.218,"drivePit");
  square("drain-sump",sump,.214,"drivePit");
  lids.forEach((p,i)=>square("lid-"+(i+1),p,.202,"driveFrame"));
}

const frame=paint(0x48484a,RISER),line=paint(0x343536,RISER);
const edge=paint(0xc2c4c4,RISER),zinc=paint(0xa6a9aa,RISER),grate=paint(0xaab0b4,RISER);

// Inset frame is sampled on the same piecewise planes as the pavement.
// A separate frame leaves the pavers inside the square access covers intact.
export function driveHardware(kind,{length:L,width:W,at},face,rect){
  if(kind==="driveFrame"){
    const w=.018;
    rect(0,0,L,w,.024,frame);
    rect(0,W-w,L,W,.024,frame);
    rect(0,w,w,W-w,.024,frame);
    rect(L-w,w,L,W-w,.024,frame);
    for(const j of [0,1]){
      const v=j?W-w:w,t=j?-1:1;
      face([at(w,v),at(w+.071,v),at(w,v+t*.077)],.024,line);
      rect(.026,v+t*.016-.008,.044,v+t*.016+.008,.026,zinc);
    }
    return;
  }
  const pit=kind==="drivePit",n=pit?1:Math.round(L/.986);
  const pitch=L/n;
  for(let i=0;i<n;i++){
    const l=pitch*i,r=l+pitch;
    const parts=pit?2:4;
    for(let j=0;j<parts;j++){
      const a=l+pitch*j/parts,b=l+pitch*(j+1)/parts;
      rect(a,0,b,W,.021,grate);
      rect(a,0,b,.019,.024,edge);
      rect(a,W-.019,b,W,.024,edge);
    }
    if(pit){
      rect(l,0,l+.022,W,.025,edge);
      rect(r-.022,0,r,W,.025,edge);
    }else{
      rect(l,0,l+.01,W,.025,zinc);
      rect(l+.01,0,l+.016,W,.026,edge);
    }
    if(pit || i%2===0)for(const v of [.053,W-.053]){
      const d=pit?.061:.029;
      rect(l+d-.015,v-.013,l+d+.015,v+.013,.026,frame);
      rect(r-d-.015,v-.013,r-d+.015,v+.013,.026,frame);
    }
  }
}
