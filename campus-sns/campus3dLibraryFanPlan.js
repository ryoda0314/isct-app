// Lower library, 480–524 s. The wide curved crosspiece follows the
// glass room. In the stacks the ribs rotate until they are normal to
// the diagonal outer wall. The last ribs die into the white blockwork.
import { stacks as S } from "./campus3dLibraryGrid.js";

const head=3.198;
const endWall=25.767;
const front=[[-6.163,14.206],[-2.268,14.223],[.922,13.58],[4.294,14.205],[7.39,13.923],
  [10.444,15.06],[13.206,16.781],[15.548,19.041],[17.711,21.472],[20.191,23.584],
  [23.22,25.491],[endWall,26.783],[endWall,39.35]];
const glass=[[-4.449,23.054],[-2.069,23.061],[1.043,23.293],[4.139,23.726],[7.09,24.699],
  [9.71,26.385],[11.887,28.618],[13.983,30.932],[16.131,33.057]];
const diagonal=[[-4.473,24.962],[15.537,34.521],[endWall,39.407]];
const arc=[...glass,[15.537,34.521],diagonal[2]];
const deg=Math.PI/180;
const dist=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);

function line(out,style,a,b,d,h,over=0,kind="white") {
  const len=dist(a,b)+over;
  if(len<.24)return;
  const yaw=Math.atan2(b[1]-a[1],b[0]-a[0]);
  out.push(S.place(kind,style,(a[0]+b[0])*.5,(a[1]+b[1])*.5,len,d,head,yaw,h));
}
function header(out,points,height,width) {
  for(let i=1;i<points.length;i++)line(out,"journalHead",points[i-1],points[i],width,height,.043);
}

// x at height y in plan, direction of the run. Fitted by extending
// the two visible soffit edges to a common horizontal datum at y=24.
const ribs=[[ -3.642,-87],[-2.059,-89],[-.53,-89],[1.03,-90],[2.599,-89],[4.152,-87],
  [5.876,-76],[7.601,-68],[9.461,-60.25],[11.753,-51.7],[14.242,-50.23],
  [16.872,-50.24],[19.296,-53.56],[21.125,-58.73]];
for(let i=0;i<6;i++)ribs.push([22.518+i*1.7481,-64.48]);

function crossing(points,x,y,dx,dy) {
  for(let j=1;j<points.length;j++) {
    const [a,b]=points[j-1],u=points[j][0]-a,v=points[j][1]-b;
    if(Math.abs(u*dy-v*dx)<.000001)continue;
    const t=((x-a)*dy-(y-b)*dx)/(u*dy-v*dx);
    if(t>=-.0001 && t<=1.0001)return [a+t*u,b+t*v];
  }
  return null;
}
function span(x,angle,y=24,lo=front,hi=arc) {
  const a=angle*deg,dx=Math.cos(a),dy=Math.sin(a);
  const p=crossing(lo,x,y,dx,dy),q=crossing(hi,x,y,dx,dy);
  if(!p || !q || q[1]<p[1])return;
  return [p,q];
}
function along([p,q],u){
  const t=u/dist(p,q);
  return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
}
function suspended(out,run,margin=.683) {
  if(!run)return;
  const h=dist(...run);
  if(h<margin*2+.41)return;
  const gap=.074;
  const n=Math.max(1,Math.round((h-2*margin)/4.851));
  for(let j=0;j<n;j++){
    const w=(h-2*margin)/n,a=margin+w*j;
    line(out,"journalStrip",along(run,a),along(run,a+w-gap),.074,2.703,0,"light");
  }
}

function ceiling(out) {
  header(out,front.slice(0,-1),2.567,.627);
  header(out,glass,2.583,.627);
  header(out,diagonal,2.629,.546);
  // Break the north and south spans at the curved crossbeam. A row of
  // square columns is set into the straight beam above the carrels.
  for(const [i,[x,t]] of ribs.entries()){
    const run=span(x,t);
    if(!run)continue;
    const [u,k]=ribs[i+1]||[];
    const a=i>13?.397:.391;
    if(i===4 || i===5){
      // The stair enclosure cuts across two bays. The lower flight
      // runs east, the upper one follows the diagonal under the hood.
      // Neither rib nor pendant can continue across the slab opening.
      const near=[[2,15.404],[8,15.404]];
      const far=[[2,21.304],[3.995,20.916],[7.832,15.404]];
      const t0=x+(u-x)*a,k0=t+(k-t)*a;
      for(const short of [span(x,t,24,front,near),span(x,t,24,far,arc)])
        if(short)line(out,"journalRib",...short,.306,2.594);
      for(const strip of [span(t0,k0,24,front,near),span(t0,k0,24,far,arc)])
        suspended(out,strip,.356);
      continue;
    }
    line(out,"journalRib",...run,.306,2.594);
    if(i===ribs.length-1)continue;
    suspended(out,span(x+(u-x)*a,t+(k-t)*a),i>13?.508:.827);
  }
}

export function fanPier(it,x,y) {
  if(x< -2.91 || x>24.66 || y<13.46 || y>39.)return null;
  if(it.coords.length===4 && Math.abs(y-.4774*x-27.1)<.075)
    return {...it,z1:head,style:"fanSquare"};
  if(it.coords.length!==16)return null;
  const p=S.plan(it.coords[0]),rad=Math.hypot(p[0]-x,p[1]-y);
  if(rad>.387 && x>22.992)return {...it,z1:head,style:"castPier"};
  if(rad<.262)return {...it,z1:head,style:"castColumn"};
  if(rad<.344)return {...it,z1:head,style:"roundPier"};
  return null;
}

export function fanRoof(out) {
  ceiling(out);
  for(const [x,y] of [[18.127,23.91],[19.624,24.917],[20.85,25.746],[22.16,26.453],[23.771,27.213],
    [24.691,30.344],[24.62,32.95],[24.062,37.334]]) {
    const it=S.place("hatch","floorDiffuser",x,y,.206,.206,0,0,-.01);
    out.push({...it,color:"#575451",slotted:true});
  }
}
export function obliqueLamp(it){
  const [x,y]=S.center(it);
  return x> -4.361 && x<25.81 && y>.4774*x+11.11 && y<.4774*x+27.1;
}
