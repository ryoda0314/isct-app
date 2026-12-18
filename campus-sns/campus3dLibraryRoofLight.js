// Outside skin over the splayed lining of the B1 reading hall. The
// header, two folded jambs and four narrow caps all drain to the
// same low edge. The light diffusing layer below is the white patch
// visible from B1. There is no textured quad from the survey photos.
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { objectFrame } from "./campus3dJoinery.js";
import { paint,SATIN,PANEL } from "./campus3dLibraryFinish.js";
import { lantern as shape } from "./campus3dLibraryLanternPlan.js";
const glass=paint(0xaccdce,PANEL);
const edge=paint(0x7c807d,SATIN),silver=paint(0xc4cdcd,SATIN);
const cap=paint(0xe6e4da,SATIN),sill=paint(0x565953,SATIN);
const {pitch,first,base,last,len,top,low}=shape;
const normal=[0,-pitch,1].map(v=>v/Math.hypot(1,pitch));
const right=last-first,head=top-first;
function metal(g,a,b,w,z,h,top,side,sunk=false) {
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),c=dx/l,d=dy/l;
  const at=([x,y],v,t)=>[x-d*w*v,y+c*w*v,low+(y+c*w*v)*pitch+t];
  g.face(at(a,-1,h),at(b,-1,h),at(b,1,h),at(a,1,h),normal,top);
  for(const s of [-1,1]) {
    g.face(at(a,s,z),at(b,s,z),at(b,s,h),at(a,s,h),[-s*d,s*c,0],side);
    if(sunk){
      const toe=p=>{const [x,y]=at(p,s,z);return [x,y,.627];};
      g.face(toe(a),toe(b),at(b,s,z),at(a,s,z),[-s*d,s*c,0],sill);
    }
  }
}
export function roofLight(m) {
  const g=objectFrame(m,33.9,A.xy(first,base),A.angle);
  const outline=[[0,0],[right,0],[head,len]];
  for(const point of outline)m.vert(...g.pt([...point,low+pitch*point[1]]),g.world(normal),glass);
  for(let i=0;i<3;i++){
    const a=outline[i],b=outline[(i+1)%3];
    metal(g,a,b,.086,-.14,.026,edge,sill,true);
    metal(g,a,b,.062,.025,.062,silver,edge);
    metal(g,a,b,.049,.062,.066,cap,silver);
  }
  for(let i=1;i<=4;i++){
    const y=i*len/5,a=[i*head/5,y],b=[right+(head-right)*i/5,y];
    metal(g,a,b,.022,-.023,.009,sill,edge);
    metal(g,a,b,.012,.009,.018,silver,silver);
  }
  for(let i=0;i<5;i++){
    const y=(i+.5)*len/5;
    for(const x of [head*y/len,right+(head-right)*y/len])
      g.tube([x,y,low+pitch*y+.063],[x,y,low+pitch*y+.076],.012,edge,silver,6);
  }
}
