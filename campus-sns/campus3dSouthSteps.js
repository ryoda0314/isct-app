// North approach to South 2, looking west from the south end of Seven.
// Local x points up the flight. Positive y is on the left (south).
import { objectFrame } from "./campus3dJoinery.js";
import { storeColor } from "./campus3dSouthStoreMaterials.js";

const stone=storeColor(0x534f48,123), treadStone=storeColor(0x96938c,123);
const nose=storeColor(0xd7d2c3,123), recess=storeColor(0x302f2c,123);
const curb=storeColor(0xd3cbbb,124), cap=storeColor(0xe8e3d6,124);
const rail=storeColor(0xb2aea6,125), edge=storeColor(0xe6e0d8,125), shadow=storeColor(0x74716d,125);

// IMG_1138.MOV 0.81 + 1.22, 39 verticals including both end bars.
// IMG_0728.MOV 47.22, only the near part of the opposite run is clear.
// The count on this side is inferred by symmetry.
export const northBarCount=39;

export function northFlight(m,{f,flight:g}){
  const {at,rise,length,riser,tread,low,under,slope}=g;
  const start=at(0,0),end=at(length,0);
  const G=objectFrame(m,low,start,Math.atan2(end[1]-start[1],end[0]-start[0]));
  const half=f.width*.5,clear=half-g.cheek;
  const front=(x,z,h,c)=>G.face([x,clear,z],[x,-clear,z],[x,-clear,h],[x,clear,h],[-1,0,0],c);
  const flat=(x,a,z,c)=>G.face([x,clear,z],[x,-clear,z],[a,-clear,z],[a,clear,z],[0,0,1],c);
  // Keep the entire top of each tread at the walking elevation. A narrow
  // chamfer turns down from the pale leading strip over a recessed drip.
  for(let i=0;i<f.steps;i++){
    const x=i*tread,z=(i+1)*riser;
    front(x,z-riser,z-.024,stone);
    front(x-.017,z-.024,z-.006,nose);
    G.face([x-.017,clear,z-.006],[x-.017,-clear,z-.006],[x-.011,-clear,z],[x-.011,clear,z],[-.7071,0,.7071],nose);
    G.face([x,clear,z-.024],[x,-clear,z-.024],[x-.017,-clear,z-.024],[x-.017,clear,z-.024],[0,0,-1],recess);
    if(i===f.steps-1){
      flat(x-.011,x,z,nose);
    }else{
      flat(x-.011,x+.046,z,nose);
      flat(x+.046,x+tread,z,treadStone);
    }
  }
  const a=under(0)-low,b=under(length)-low,d=Math.hypot(length,rise);
  G.face([0,-clear,a],[0,clear,a],[length,clear,b],[length,-clear,b],[rise/d,0,-length/d],curb);
  front(0,a,0,curb);
  // The cheek curves up out of the horizontal plinth before the first bar.
  const foot=.84,last=length-.071;
  const crest=s=>slope(s)+.204;
  const stations=[0,.157,.286,.416,.544,.675,.788,foot,length];
  const heights=[.515,.515,.520,.535,.563,.609,.663].map(h=>h+low).concat(crest(foot),crest(length));
  for(const side of [-1,1]){
    const y=side*(half+clear)*.5;
    const band=(path,w,lo,hi,top,wall,bottom)=>m.prism(
      path.map(s=>at(s,y+w)),path.map(s=>at(s,y-w)),lo,hi,
      {top,side:wall,bottom:wall},{bottom});
    band(stations,g.cheek*.5,stations.map(under),heights,cap,curb,true);
    if(!f.railing)continue;
    const path=[foot-.05,last+.034];
    const hand=(w,h0,h1,top,wall)=>band(path,w,path.map(s=>slope(s)+h0),
      path.map(s=>slope(s)+h1),top,wall,true);
    hand(.032,.999,1.024,rail,shadow);
    hand(.04,1.024,1.077,edge,rail);
    hand(.038,1.077,1.086,edge,edge);
    for(let j=0;j<northBarCount;j++){
      const s=foot+(last-foot)*j/(northBarCount-1);
      G.box(s-.016,s+.016,y-.022,y+.022,crest(s)-low-.012,slope(s)-low+1.011,rail);
    }
  }
}
