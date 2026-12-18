// IMG_1077 at 821.87, 827.77, 851.90, 857.77, 891.77 and 898.43.
// The uprights carry an outer hat section and a separate round grip.
// On B1 the side walls continue up to the slab, with no glass infill.
import { objectFrame } from "./campus3dJoinery.js";
import { paint, SATIN, LINO, readingGlass } from "./campus3dLibraryFinish.js";
import { fixtureAxes } from "./campus3dLibraryDesks.js";
import { sideGrip } from "./campus3dLibrarySideStair.js";
import { coreRun } from "./campus3dLibraryCorePlan.js";

const white=paint(0xf5f6f4),side=paint(0xdde0e1),soffit=paint(0xededeb);
const cap=paint(0xf9f9f7),fine=paint(0xcacfd1,SATIN),lip=paint(0xe1e3e1,SATIN);
const seal=paint(0x52595b),shadow=paint(0x25262a);
const sole=paint(0x28282c,LINO),dark=paint(0x24262a,LINO);

function string(g,x,u,y,r,z,h,c) {
  const a=y-r,b=y+r,l=z(x),t=z(u);
  const k=(l-t)/(u-x),q=Math.hypot(1,k);
  g.face([x,a,l],[u,a,t],[u,a,t+h],[x,a,l+h],[0,-1,0],c);
  g.face([u,b,t],[x,b,l],[x,b,l+h],[u,b,t+h],[0,1,0],c);
  g.face([x,a,l+h],[u,a,t+h],[u,b,t+h],[x,b,l+h],[k/q,0,1/q],c);
  g.face([x,b,l],[u,b,t],[u,a,t],[x,a,l],[-k/q,0,-1/q],c);
  g.face([x,b,l],[x,a,l],[x,a,l+h],[x,b,l+h],[-1,0,0],c);
  g.face([u,a,t],[u,b,t],[u,b,t+h],[u,a,t+h],[1,0,0],c);
}

function glass(M,g,u,v,y,a,b,h) {
  const p=x=>[x,y,a(x)],q=x=>[x,y,b(x)];
  const n=g.world([0,1,0]);
  M.glassy.quad([p(u),q(u),q(v),p(v)].map(g.pt),n,readingGlass.plain);
  // The narrow glazing shoe is visible from the descending side.
  string(g,u,v,y,.012,x=>a(x)-.007,.014,h?fine:side);
  if(h)string(g,u,v,y,.008,x=>b(x)-.006,.006,lip);
}

// All z profiles here are based on tread noses, not the walking eye.
// Intersect the sloping grips with the horizontal grips one pitch
// *before* the first nosing. This keeps the joints flush at both ends.
function guard(M,g,x0,x1,y,at,spec) {
  if(x1-x0<.018)return;
  const {low=false,flat=false,limit=Infinity,openStart=false,openEnd=false}=spec;
  const head=flat?1.089:1.047,grip=.802;
  const a=x=>at(x)+head,b=x=>at(x)+grip;
  const s=Math.sign(y)||1;
  const z=(fn,off)=>x=>Math.min(limit,fn(x)+off);
  const l=x1-x0;
  const stop=(height,h)=>{
    if(height(x0)>=limit-h)return x0;
    return height(x1)<=limit-h?x1:x0+l*(limit-h-height(x0))/(height(x1)-height(x0));
  };
  const last=stop(a,0);
  if(last-x0>.012)string(g,x0,last,y,.024,z(a,-.044),.044,white);
  if(!low) {
    // 3F has a horizontal middle rail between the posts.
    if(flat && spec.third)string(g,x0,x1,y,.012,z(at,.543),.027,white);
    if(!flat)string(g,x0,x1,y,.022,z(at,-.147),.207,side);
    else string(g,x0,x1,y,.014,z(at,.019),.046,fine);
    if(flat)string(g,x0,x1,y,.023,z(at,.011),.014,seal);
  }
  const p=y-s*(low?.087:.078);
  if(!flat) {
    const v=stop(b,.019);
    if(v>x0+.012)g.tube([x0,p,b(x0)],[v,p,b(v)],.0188,white,cap,9);
    for(const x of [openStart?x0:null,openEnd?x1:null]){
      if(x==null || b(x)>limit-.021)continue;
      g.tube([x,p,b(x)],[x,y,b(x)],.019,white,cap,9);
    }
  }
  const count=Math.max(1,Math.round(l/(low?1.736:flat?1.276:1.188)));
  for(let i=0;i<=count;i++){
    if(i===0 && spec.continuation)continue;
    const x=x0+i*l/count;
    if(at(x)>limit-.017)continue;
    const r=flat?.016:.014,t=flat?.021:.018;
    const foot=at(x)+(flat?.012:low?-.042:.044);
    const top=Math.min(limit,a(x)-.032);
    if(top>foot+.002)g.box(x-r,x+r,y-t,y+t,foot,top,white);
    if(!flat && low)g.box(x-.026,x+.026,y-.023,y+.023,foot,foot+.075,side);
    if(!flat && b(x)<limit-.02){
      g.tube([x,y,b(x)-.035],[x,p,b(x)-.035],.0095,side,null,6);
      g.tube([x,p,b(x)-.035],[x,p,b(x)-.01],.009,white,null,6);
    }
  }
  if(!low) {
    const panels=Math.ceil(l/(flat?1.36:1.06));
    for(let i=0;i<panels;i++){
      const u=x0+.004+i*l/panels,v=x0-.004+(i+1)*l/panels;
      if(at(u)>limit-.174 || v-u<.02)continue;
      const lo=z(at,flat?.065:.06);
      const hi=z(a,flat?-.087:-.141);
      glass(M,g,u,v,y+s*.004,lo,hi,true);
    }
  }
}

function nose(g,x,w,z) {
  // The four parallel silver ribs form one strip in the distance.
  // Keep the seams above the tread. The curved return catches light
  // from below as well as from the landing.
  const a=-w+.018,b=w-.018;
  g.face([x-.004,b,z-.011],[x-.004,a,z-.011],
    [x-.004,a,z+.002],[x-.004,b,z+.002],[-1,0,0],fine);
  g.face([x-.004,a,z+.002],[x,a,z+.005],[x,b,z+.005],[x-.004,b,z+.002],[-.6,0,.8],lip);
  for(let i=0;i<4;i++){
    const u=x+i*.01;
    g.face([u,a,z+.004],[u+.01,a,z+.004],[u+.01,b,z+.004],[u,b,z+.004],
      g.up,i===0?lip:fine);
    g.face([u+.007,a,z+.0049],[u+.009,a,z+.0049],[u+.009,b,z+.0049],[u+.007,b,z+.0049],
      g.up,i===0?side:seal);
  }
}

// 765.70–767.57, looking up the upper run. Only the horizontal
// surfaces have the dark rubber sheet. There is a white folded face
// below the nosing with a soft contact shadow at the foot of each rise.
function rise(g,x,h,w,z,low) {
  if(low)g.face([x,w,z-h],[x,-w,z-h],[x,-w,z],[x,w,z],[-1,0,0],dark);
  else {
    const normal=g.world([-1,0,0]);
    const row=[[z-h,paint(0x989797)],[z-h+.023,side],[z-.034,white],[z-.015,side],[z,seal]];
    for(let j=1;j<row.length;j++){
      const [a,c]=row[j-1],[b,d]=row[j];
      g.m.quadColors([[x,w,a],[x,-w,a],[x,-w,b],[x,w,b]].map(g.pt),normal,[c,c,d,d]);
    }
  }
  g.face([x-.001,w,z-.015],[x-.001,-w,z-.015],[x-.001,-w,z],[x-.001,w,z],[-1,0,0],shadow);
  nose(g,x,w,z);
}

function tread(g,x,u,z,w,r,low) {
  const depth=low?.167:.101;
  g.face([x,-w,z],[u,-w,z],[u,w,z],[x,w,z],g.up,sole);
  // The underside is folded sheet, visible all the way down the
  // stacked well. The seams below line up with the riser above.
  const a=x+.043,b=u+.043;
  g.face([a,w,z-depth],[b,w,z-depth],[b,-w,z-depth],[a,-w,z-depth],g.down,soffit);
  g.face([a,-w,z-depth-r],[a,w,z-depth-r],[a,w,z-depth],[a,-w,z-depth],[1,0,0],white);
  for(const s of [-1,1]){
    const y=w*s;
    g.face([x,y,z-depth],[u,y,z-depth],[u,y,z],[x,y,z],[0,s,0],side);
    g.face([x,y,z-depth-r],[a,y,z-depth-r],[a,y,z-depth],[x,y,z-depth],[0,s,0],side);
    if(!low){
      const e=y-s*.025,f=y-s*.029;
      g.face([x,e,z+.002],[u,e,z+.002],[u,y,z+.002],[x,y,z+.002],g.up,side);
      g.face([x,f,z+.002],[u,f,z+.002],[u,e,z+.002],[x,e,z+.002],g.up,seal);
    }
  }
}

export function coreStair(M,G,s,cutTop){
  const {A,zA,u,R,L,hw,riser:r,tread:d,nT}=G;
  const limit=cutTop-zA;
  if(limit<=0)return;
  const g=objectFrame(M.m,zA,A,Math.atan2(u[1],u[0]));
  const sideRun=s.northFlight || s.southFlight;
  const low=s.coreFlight==="b1" || !!sideRun;
  const count=Math.min(nT,Math.floor((limit+.0001)/r));
  for(let i=0;i<count;i++){
    const x=i*d,z=(i+1)*r;
    rise(g,x,r,hw,z,low);
    tread(g,x,x+d,z,hw,r,low);
  }
  if(limit>=R-.001) {
    rise(g,L-.003,r,hw,R,low);
    g.face([L-.002,hw,R-r-.101],[L-.002,-hw,R-r-.101],
      [L-.002,-hw,R-r],[L-.002,hw,R-r],[-1,0,0],side);
  }
  if(sideRun)return sideGrip(g,G,sideRun==="upper",limit,!!s.southFlight);
  const height=x=>r+x*r/d;
  for(const dir of [-1,1]){
    const y=dir*(hw-.023);
    guard(M,g,-d,Math.min(d*count,L),y,height,
      {low,limit,openStart:!s.upperRun,continuation:s.upperRun});
    if(s.upperRun && limit>R+.018){
      guard(M,g,L,L+.279,y,()=>R,{low,limit,continuation:true,openEnd:true});
    }
  }
}

export function coreLanding(M,it,r,z0,z1){
  const {g,w,d}=fixtureAxes(M.m,r,z1);
  const low=it.coreFlight==="b1",run=coreRun(it.coreFlight);
  const pitch=(run.far-run.end)/(run.upper-1);
  const a=-w/2,b=w/2;
  g.box(a,b,-d/2,d/2,z0-z1,-.007,soffit);
  g.face([a,-d/2,0],[b,-d/2,0],[b,d/2,0],[a,d/2,0],g.up,sole);
  for(const s of [-1,1]) {
    const y=s*(d/2-.023);
    guard(M,g,a+pitch,b,y,()=>0,{low,continuation:true});
    const v=s*d/2;
    g.face([a,v,-.009],[b,v,-.009],[b,v,0],[a,v,0],[0,s,0],side);
    if(!low)string(g,a,b,y,.019,()=>-.008,.017,fine);
  }
}

export function coreGuard(M,pts,id,zf,limit) {
  if(limit-zf<.112)return;
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],dx=pts[i][0]-a[0],dy=pts[i][1]-a[1];
    const g=objectFrame(M.m,zf,a,Math.atan2(dy,dx)),l=Math.hypot(dx,dy);
    if(id==="3f" && i===1) {
      // Cross-section of the edge at the open stair, visible from below.
      g.box(0,l,-.044,.003,-.254,-.021,soffit);
      g.box(0,l,-.048,.006,-.026,-.019,fine);
    }
    guard(M,g,0,l,-.026,()=>0,{flat:true,third:id==="3f",limit:limit-zf,
      continuation:i>1});
  }
}
