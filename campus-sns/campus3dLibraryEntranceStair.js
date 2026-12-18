// Main stair under the prow of the reading room. Every tread is shared
// with the DEM and walkWorld. All dimensions below are local metres from
// the original survey, cropped against the actual basement opening.
import { objectFrame } from "./campus3dJoinery.js";
import { entranceFlight as run } from "./campus3dLibraryApproach.js";
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { paint, LENS, PANEL, SATIN, readingGlass } from "./campus3dLibraryFinish.js";
import { nickel, glint } from "./campus3dLibraryDesks.js";

const dark=paint(0x474b4c,SATIN),ribbon=paint(0x86898b,SATIN);
const cap=paint(0xebece9,SATIN),foot=paint(0x64645d);
const step=paint(0x816e60,PANEL),back=paint(0x665954,PANEL);
const walls=paint(0xefe7d6,PANEL),platform=paint(0x786553,PANEL);
const stone=paint(0xd3c7af,PANEL),light=paint(0xfff6e2,LENS);
const {center,low,high,top,start,rail,first,last}=run;

function tactile(g,at,z,lo,hi,split) {
  // Parallel metal studs are set directly into the dark brick. At the
  // bottom they are in two groups, terminating just short of the posts.
  const step=.061;
  const count=Math.floor((hi-lo)/step);
  for(let j=0;j<5;j++){
    const y=at+(j-2)*step;
    for(let i=0;i<count;i++){
      const x=(lo+hi+(2*i+1-count)*step)*.5;
      if(split && Math.abs(x-rail)<.147)continue;
      const plate=(a,b,r,h,c)=>g.face(
        [x+a-r,y+b-r,z+h],[x+a+r,y+b-r,z+h],[x+a+r,y+b+r,z+h],[x+a-r,y+b+r,z+h],g.up,c);
      plate(0,.002,.015,.0023,foot);
      let prev=[x+.013,y,z+.003],ring=[x+.009,y,z+.007];
      for(let k=1;k<=6;k++){
        const cos=Math.cos(k*Math.PI/3),sin=Math.sin(k*Math.PI/3);
        const p=[x+.013*cos,y+.013*sin,z+.003],q=[x+.009*cos,y+.009*sin,z+.007];
        g.face(prev,p,q,ring,[.6*cos,.6*sin,.8],k<=3?nickel:ribbon);
        g.face(ring,q,[x,y,z+.007],[x,y,z+.007],g.up,cap);
        prev=p;ring=q;
      }
    }
  }
}

function rails(g,treads) {
  const hw=.021;
  const pos=axis=>Math.min(start,Math.max(top,axis));
  const highAt=b=>{
    const i=b<top?0:b<first?1:b<last?2:b<start?3:4;
    if(i===4)return 0;
    const h=run.heights[i],k=run.heights[i+1];
    return h-low+(k-h)*(pos(b)-run.axis[i])/(run.axis[i+1]-run.axis[i]);
  };
  const a=top-.306,b=start+.415;
  const heights=[.677,.875];
  function post(y,z){
    const end=highAt(y)+.909;
    g.box(rail-hw,rail+hw,y-hw,y+hw,z,end,ribbon);
    g.box(rail-hw,rail-hw+.005,y-hw-.001,y+hw+.001,z+.008,end,glint);
    g.box(rail-.05,rail+.05,y-.054,y+.054,z,z+.009,dark);
    g.box(rail-.044,rail+.044,y-.05,y+.05,z+.009,z+.013,nickel);
    for(const s of [-1,1]){
      for(const h of heights){
        const y0=end-.909+h-.033;
        g.tube([rail,y,y0],[rail+s*.064,y,y0],.008,dark,nickel,6);
        g.tube([rail+s*.064,y,y0],[rail+s*.064,y,y0+.029],.008,nickel,null,6);
      }
    }
  }
  post(a,high-low+.004);
  for(const [i,t] of treads.entries()){
    if(![1,4,7,10,13,16,18,21,24,27,30].includes(i))continue;
    const y=run.axis[0]+(t.s0+t.s1)*.5;
    post(y,t.top-low+.002);
  }
  for(const y of [first+.129,last-.129])post(y,run.landing-low+.002);
  post(b,.014);
  // The upper and lower grip rails continue horizontally over the
  // landing and have short returned ends, with no floating break.
  for(const side of [-1,1]){
    const x=rail+.064*side;
    for(const h of heights){
      const path=[a,top,first,last,start,b].map(y=>[x,y,highAt(y)+h]);
      for(let i=1;i<path.length;i++){
        const start=path[i-1],end=path[i];
        g.tube(start,end,.0195,i===1||i===5?nickel:glint,cap,10);
        const lift=p=>[x,p[1],p[2]+.0185];
        g.tube(lift(start),lift(end),.0028,cap,null,5);
      }
      for(const point of [path[0],path.at(-1)])g.tube(point,[rail,point[1],point[2]],.0195,glint,ribbon,9);
    }
  }
  // The wall-side rail only runs beside the gap under the lintel.
  const u=-7.642;
  g.tube([u,8.681,.012],[u,8.681,.935],.021,nickel,cap,10);
  g.tube([u,8.681,.935],[u,8.297,.945],.021,glint,null,10);
  g.tube([u,8.297,.945],[u,7.404,1.384],.021,glint,null,10);
  g.tube([u,7.404,1.384],[-7.539,7.404,1.384],.021,nickel,null,9);
  g.turn(u,8.681,[[.01,.054],[.021,.054,ribbon],[.026,.033,glint]],10,cap);
}

function retaining(g) {
  // Light running bond, with a single wash strip on the short side.
  for(const s of [-1,1]){
    const x=center+s*1.881;
    g.face([x,top,.01],[x,7.537,.01],[x,7.537,4.541],[x,top,4.541],[-s,0,0],walls);
    g.box(x-.021,x+.021,top,7.533,4.458,4.534,stone);
  }
  g.box(-11.354,-11.221,3.973,7.462,2.296,2.39,foot);
  g.box(-11.224,-11.209,4.033,7.398,2.304,2.372,light);
  for(let k=0;k<3;k++){
    const b=4.899+1.087*k;
    g.box(-11.234,-11.206,b-.012,b+.012,2.291,2.391,nickel);
  }
  // A small sloping brick cheek returns into the landing.
  const left=-7.574;
  g.face([left,8.316,.017],[-5.958,8.316,.017],[-6.332,7.556,.483],
    [left,7.556,.483],[0,.523,.852],step);
  g.face([left,8.316,.017],[left,7.556,.017],[left,7.556,.483],[left,7.556,.483],[-1,0,0],back);
}

export function entranceStair(m,sl,treads) {
  const g=objectFrame(m,low,A.origin,A.angle);
  const x=center-1.9,y=center+1.9;
  for(const [i,st] of treads.entries()){
    // Use the top of the original forecourt as the very first tread.
    // The upper and lower flights end with a riser into the landing.
    const b=run.axis[0]+st.s1,a=run.axis[0]+st.s0,h=st.top-low;
    const after=i===treads.length-1?0:treads[i+1].top-low;
    if(i===0){
      g.box(-11.676,-7.255,-5.963,b+.004,h+.001,h+.008,platform);
    }else{
      g.face([x,a,h],[y,a,h],[y,b,h],[x,b,h],g.up,step);
      for(const u of [x,y])g.face([u,a,h],[u,b,h],[u,b,-.03],[u,a,-.03],[u<x+.1?-1:1,0,0],back);
    }
    g.face([x,b,h],[y,b,h],[y,b,after],[x,b,after],[0,1,0],back);
  }
  g.box(x,y,start,start+.628,.002,.017,step);
  rails(g,treads);
  retaining(g);
  tactile(g,start+.46,.017,x+.097,y-.212,true);
  tactile(g,top-.521,high-low+.008,x+.107,y-.109,false);
}

// Uninterrupted glass returns above the well. AXS 03 resolves the small
// clips, the offset rail and the three panes along the transverse edge.
export function entranceGuard(m,glassy,f) {
  const e=f.coords.map(A.plan);
  for(let i=0;i<3;i++){
    const p=e[i],q=e[i+1],origin=A.xy(...p);
    const angle=A.angle+Math.atan2(q[1]-p[1],q[0]-p[0]);
    const g=objectFrame(m,33.9,origin,angle);
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),count=i===1?3:8;
    g.box(.001,l,-.15,.15,-.087,.185,stone);
    g.box(.001,l,-.155,.155,.171,.204,stone);
    g.box(.001,l,-.025,.025,1.231,1.266,dark);
    g.box(.001,l,-.021,.021,1.266,1.269,glint);
    g.box(.001,l,-.015,.015,.25,.278,ribbon);
    for(let j=0;j<count;j++){
      const a=j*l/count,b=(j+1)*l/count;
      const pts=[[a+.009,0,.259],[b-.009,0,.259],[b-.009,0,1.239],[a+.009,0,1.239]];
      glassy.quad(pts.map(g.pt),g.world([0,-1,0]),readingGlass.plain);
      g.box(a-.013,a+.013,-.019,.019,.188,1.233,dark);
      g.box(a-.037,a+.037,-.044,.044,.204,.213,nickel);
      g.box(a-.009,a-.006,-.021,-.018,.211,1.233,glint);
    }
    if(i===2)g.box(l-.021,l,-.019,.019,.185,1.249,dark);
  }
}
