// Opposite passes below the library skylight, IMG_1077 246–255
// and 367–383 s. The short ribs end in the light trough. Only the
// deeper ones cross the roof. All dimensions are in physical metres.
import earcut from "earcut";
import { objectFrame } from "./campus3dJoinery.js";
import { stacks as S } from "./campus3dLibraryGrid.js";
import { fanRibs, vaultHeight, gallery, ridge, spring, lightwell, wallFace, reception } from "./campus3dLibraryVaultShape.js";
import { paint, CAST, LINEAR, LENS, PANEL } from "./campus3dLibraryFinish.js";
import { fixtureAxes, shade, nickel, glint } from "./campus3dLibraryDesks.js";

const slab=paint(0xe8e6de,CAST),belly=paint(0xc8c6bf,CAST),soffit=paint(0xf5f4f1);
const seam=paint(0x817e75),tube=paint(0xf1efe6),glass=paint(0xfdfdf8,LINEAR);
const lens=paint(0xfffffa,LENS),inset=paint(0xa4a29a),pier=paint(0xd9d9d4,CAST);
export const course=paint(0xe7dfd2,PANEL);
const pi=Math.PI;
const hypot2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
const mid=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(u=>u/l);};

// Reuse the floor's clipped patch, including the actual stair and
// skylight openings. Bisect the longest edges, keeping each shared
// edge on the same dyadic subdivision in both adjacent triangles.
export function vaultPanel(m,pg,patch,zf) {
  const points=[],holes=[];
  for(let j=0;j<pg.length;j++){
    if(j)holes.push(points.length);
    const ring=pg[j];
    points.push(...(hypot2(ring[0],ring[ring.length-1])<1e-12?ring.slice(0,-1):ring));
  }
  const faces=earcut(points.flat(),holes),col=patch.finish==="frosted"?glass:soffit;
  function triangle(a,b,c,n) {
    const x=hypot2(a,b),y=hypot2(b,c),z=hypot2(c,a),s=Math.max(x,y,z);
    if(s>.757 && n<23){
      if(y>s-1.e-12) [a,b,c]=[b,c,a];
      else if(z>s-1.e-12) [a,b,c]=[c,a,b];
      const h=mid(a,b);
      triangle(a,h,c,n+1);triangle(h,b,c,n+1);
      return;
    }
    const p=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];
    const normal=unit([(patch.at([p[0]+.035,p[1]])-patch.at([p[0]-.035,p[1]]))/.07,
      (patch.at([p[0],p[1]+.035])-patch.at([p[0],p[1]-.035]))/.07,-1]);
    for(const q of [a,b,c])m.vert(q,zf+patch.at(q),normal,col);
  }
  for(let j=0;j<faces.length;j+=3)triangle(points[faces[j]],points[faces[j+1]],points[faces[j+2]],0);
}

function member(g,a,b,w,low,high,body=slab,under=belly,corners=null) {
  const [x,y]=a,[u,v]=b,run=Math.hypot(u-x,v-y);
  if(run<.004)return;
  const tx=(u-x)/run,ty=(v-y)/run;
  const [A,B,C,D]=corners || [[x+ty*w/2,y-tx*w/2],[u+ty*w/2,v-tx*w/2],
    [u-ty*w/2,v+tx*w/2],[x-ty*w/2,y+tx*w/2]];
  const [s,t]=low,[l,r]=high;
  const tip=[tx,ty,0],side=[ty,-tx,0];
  const slope=(t-s)/run;
  g.face([...D,s],[...C,t],[...B,t],[...A,s],unit([tx*slope,ty*slope,-1]),under);
  g.face([...A,s],[...B,t],[...B,r],[...A,l],side,body);
  g.face([...C,t],[...D,s],[...D,l],[...C,r],side.map(k=>-k),body);
  g.face([...D,s],[...A,s],[...A,l],[...D,l],tip.map(k=>-k),body);
  g.face([...B,t],[...C,t],[...C,r],[...B,r],tip,body);
}

function beams(g) {
  for(const {x,y,u,v,length,w,short} of fanRibs){
    const n=short?1:Math.ceil(length/.81);
    const p=t=>[x+u*t,y+v*t];
    const drop=short?.488:.526;
    for(let j=0;j<n;j++){
      const a=p(j*length/n),b=p((j+1)*length/n);
      const h=vaultHeight(...a),k=vaultHeight(...b);
      member(g,a,b,w,[h-drop,k-drop],[h+.105,k+.105]);
    }
  }
  // The continuous curved fascia hides the strip lights when looking
  // across the room from below the flat ceiling.
  for(let i=0;i<70;i++){
    const x=j=>reception+j*(wallFace+.01-reception)/70;
    const a=x(i),b=x(i+1);
    member(g,[a,spring(a)],[b,spring(b)],.425,[3.043,3.043],[3.165,3.165],belly,belly);
  }
  // The high return sits above the gallery, with a narrow shadow line.
  for(let j=0;j<38;j++){
    const a=reception+(wallFace-reception)*j/38,b=a+(wallFace-reception)/38;
    const ha=vaultHeight(a,gallery(a)),hb=vaultHeight(b,gallery(b));
    member(g,[a,gallery(a)],[b,gallery(b)],.491,[ha-.62,hb-.62],[ha+.13,hb+.13]);
  }
}

function west(g) {
  // The triangular cheek above the gates ends on the flat ceiling.
  // Two narrow horizontal joints mark the change in cast lift.
  const x=reception+.021,y=spring(x);
  for(let j=0;j<30;j++){
    const a=y+(ridge(x)-y)*j/30,b=y+(ridge(x)-y)*(j+1)/30;
    const h=vaultHeight(x,a),k=vaultHeight(x,b);
    g.face([x,a,2.753],[x,b,2.753],[x,b,k+.11],[x,a,h+.11],[1,0,0],slab);
    for(const z of [4.126,5.498]) {
      if(Math.max(h,k)>z-.02)
        g.face([x+.001,a,z],[x+.001,b,z],[x+.001,b,z+.013],[x+.001,a,z+.013],[1,0,0],seam);
    }
  }
}

function lantern(g) {
  // Intersect the two offset edges at each mitre of the triangular
  // lightwell. Each corner is shared, including its sloping soffit.
  const offsets=lightwell.map(([x,y],i)=>{
    const [a,b]=lightwell[(i+2)%3],[u,v]=lightwell[(i+1)%3];
    const [p,q]=unit([y-b,a-x]),[r,s]=unit([v-y,x-u]);
    const k=.094/(1+p*r+q*s);
    return [(p+r)*k,(q+s)*k];
  });
  for(let i=0;i<3;i++){
    const [x,y,z]=lightwell[i],[u,v,h]=lightwell[(i+1)%3];
    const n=8;
    for(let j=0;j<n;j++){
      const p=t=>[x+t*(u-x),y+t*(v-y)];
      const a=p(j/n),b=p((j+1)/n);
      const l=z+(h-z)*j/n,r=l+(h-z)/n;
      const edge=(p,t,k)=>{
        const [e,d]=offsets[i],[c,o]=offsets[(i+1)%3];
        return [p[0]+k*(e+t*(c-e)),p[1]+k*(d+t*(o-d))];
      };
      const corners=[edge(a,j/n,1),edge(b,(j+1)/n,1),edge(b,(j+1)/n,-1),edge(a,j/n,-1)];
      member(g,a,b,.188,[l,r],[vaultHeight(...a)+.66,vaultHeight(...b)+.66],slab,slab,corners);
    }
  }
  // The ribs to the east stop on the thickened side, not across
  // the opening. The row beyond it carries the four pendant spots.
  for(const x of [21.392,22.754,23.954,24.768]){
    const start=spring(x);
    const end=x<22.77?26.29+.479*(x-20.14):ridge(x);
    const y0=x<22.77?27.575+(22.758-x)*1.837:start;
    for(const [p,q] of x<22.77?[[start,end],[y0,ridge(x)]]:[[start,end]]){
      const n=Math.ceil((q-p)/.65);
      for(let j=0;j<n;j++){
        const a=p+(q-p)*j/n,b=p+(q-p)*(j+1)/n;
        const l=vaultHeight(x,a),h=vaultHeight(x,b);
        member(g,[x,a],[x,b],.237,[l-.426,h-.426],[l+.064,h+.064]);
      }
    }
  }
}

function brick(g) {
  const p=wallFace;
  const y0=spring(p);
  for(let i=0;i<24;i++){
    const a=y0+(ridge(p)-y0)*i/24,b=y0+(ridge(p)-y0)*(i+1)/24;
    g.face([p,b,3.058],[p,a,3.058],[p,a,vaultHeight(p,a)+.019],
      [p,b,vaultHeight(p,b)+.019],[-1,0,0],course);
  }
}

export function lanternAssembly(m,f,zf){
  const g=objectFrame(m,zf,S.origin,S.angle);
  beams(g);
  lantern(g);
  west(g);
  if(f.walls.some(w=>w.stacksBrick))brick(g);
}

function lamp(m,it,r,z) {
  const {g}=fixtureAxes(m,r,z);
  const [x,y]=S.center(it),high=vaultHeight(x,y)-it.z0;
  const hanging=it.style==="brickLight";
  const stem=hanging?high-.399:.181;
  const yaw=hanging?0:pi+.445;
  const f=g.at(0,0,0,yaw);
  const a=hanging?.497:.308;
  const body=[.036*Math.sin(a),0,.072];
  const end=[-.063*Math.sin(a),0,.072+.099*Math.cos(a)];
  f.tube([-.031,0,.138],[-.031,0,stem],.0095,tube,null,7);
  f.tube([-.039,-.069,.128],[-.039,.069,.128],.012,shade,glint);
  if(!hanging){
    f.box(-.249,-.027,-.02,.02,.145,.181,inset);
    f.box(-.227,-.19,-.068,.068,.097,.183,shade);
  }
  if(hanging)f.box(-.064,.051,-.058,.058,.064,.19,tube);
  else f.tube(body,end,.061,tube,tube,14);
  const axis=[Math.sin(a),0,-Math.cos(a)];
  const tip=body.map((q,i)=>q+.031*axis[i]);
  const bulb=tip.map((q,i)=>q+.007*axis[i]);
  f.tube(body,tip,.061,glint,inset,14);
  f.tube(tip,bulb,.048,tube,lens,14);
}

function column(m,it,r,z,h) {
  const [x,y]=S.center(it);
  const g=objectFrame(m,z,S.xy(x,y),S.angle);
  const [a,b]=S.xy(x,y);
  const radius=r.reduce((s,p)=>s+Math.hypot(p[0]-a,p[1]-b),0)/r.length;
  const profile=[[0,radius-.005],[.01,radius,pier]];
  for(let j=1;j*1.524<h-.18;j++){
    const t=j*1.524;
    profile.push([t-.004,radius,pier],[t,radius-.006,shade],[t+.004,radius,belly]);
  }
  profile.push([h,radius,pier]);
  g.turn(0,0,profile,32,pier);
}

export function lanternFitting(m,it,r,z0,z1){
  if(it.style==="fanPier" || it.style==="galleryPier")column(m,it,r,z0,z1-z0);
  else if(it.style==="wellLight" || it.style==="brickLight")lamp(m,it,r,z0);
  else if(it.style==="coveBar"){
    const {g,w,d}=fixtureAxes(m,r,z0);
    g.box(-w/2,w/2,-d/2,d/2,0,.048,nickel);
    g.box(-w/2+.004,w/2-.004,-d/2+.002,d/2-.002,.048,.063,lens);
  }else return false;
  return true;
}
