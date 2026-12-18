// The finish of both enclosed stairs is an inference. Use the
// same rubber, nosing and white metalwork as the filmed basement run.
// The points touching the treads come from stairGeom, never a second
// estimate of the rise or the landing height.
import { objectFrame } from "./campus3dJoinery.js";
import { paint, SATIN, LINO } from "./campus3dLibraryFinish.js";

const off=.082,h=.824;
const grip=paint(0xedecea),collar=paint(0xd6d6d2,SATIN),white=paint(0xe7e7e3);
const rubber=paint(0x292a2f,LINO),edge=paint(0x44454b);
function mount(g,x,y,z,dx,dy) {
  const a=[x+dx*off,y+dy*off,z-.061];
  const b=[x+dx*(off-.01),y+dy*(off-.01),z-.061];
  g.tube(a,b,.031,collar,white,9);
  g.tube(b,[x,y,z-.061],.009,collar,null,7);
  g.tube([x,y,z-.064],[x,y,z-.014],.009,white,null,7);
}
function rail(g,p,q) {
  if(Math.hypot(...q.map((a,i)=>a-p[i]))>.001)
    g.tube(p,q,.019,grip,grip,10);
}

export function sideGrip(g,G,upper,limit,south) {
  const {hw,R,L,riser:r,tread:d}=G;
  const high=x=>r+x*r/d+h;
  const stop=Math.min(L,d*((limit-h-.022)/r-1));
  if(stop<=-d)return;
  for(const s of [1,-1]) {
    const y=(hw-off)*s;
    // On the inner side the partition begins near the first nose.
    const a=upper||south||s<0?-d:-.022;
    if(stop<=a)continue;
    rail(g,[a,y,high(a)],[stop,y,high(stop)]);
    for(let i=0;i<4;i++){
      const x=.128+(L-.274)*i/3;
      if(x<=stop)mount(g,x,y,high(x),0,s);
    }
    if(!upper) {
      const x=south||s<0?a-.082:a;
      rail(g,[x,y,high(a)],[a,y,high(a)]);
      rail(g,[x,y,high(a)],[x,hw*s,high(a)]);
    }
    if(upper && stop===L) {
      rail(g,[L,y,R+h],[L+.274,y,R+h]);
      rail(g,[L+.274,y,R+h],[L+.274,s*hw,R+h]);
      mount(g,L+.169,y,R+h,0,s);
    }
  }
}

// Wrap the wall-mounted grips around both ends of the intermediate
// landing. The two tread lines have a one-pitch offset. Keep the
// shorter run open right up to the nosing of the longer run.
export function sideLanding(M,r,z0,z1,limit,south) {
  const [x,y]=r[0],dx=r[1][0]-x,dy=r[1][1]-y;
  // Rotate into the mirrored plan so the local y-axis still points
  // from the top riser towards the rear wall.
  const origin=south?[x+2*dx,y+2*dy]:r[0];
  const g=objectFrame(M.m,z1,origin,Math.atan2(dy,dx)+(south?Math.PI:0));
  const w=2*Math.hypot(dx,dy),b=Math.hypot(r[2][0]-r[1][0],r[2][1]-r[1][1]);
  const d=Math.hypot(r[5][0]-x,r[5][1]-y);
  for(const [a,c,t] of [[0,w/2,south?b:0],[w/2,w,south?0:b]]){
    g.box(a,c,t,d,z0-z1,-.009,white);
    g.face([a,t,0],[c,t,0],[c,d,0],[a,d,0],g.up,rubber);
    g.plane(a,c,t,-.01,0,edge);
  }
  if(z1+h+.022>=limit)return;
  function bend(a,c,v,rad) {
    const pts=[[a,b,h],[a,v-rad,h]];
    for(let i=1;i<=5;i++){
      const th=i*Math.PI/10;
      pts.push([a+rad*(1-Math.cos(th)),v-rad*(1-Math.sin(th)),h]);
    }
    for(let i=5;i>=0;i--){
      const th=i*Math.PI/10;
      pts.push([c-rad*(1-Math.cos(th)),v-rad*(1-Math.sin(th)),h]);
    }
    pts.push([c,b,h]);
    for(let i=1;i<pts.length;i++)rail(g,pts[i-1],pts[i]);
  }
  bend(off,w-off,d-off,.112);
  bend(w/2-.085-off,w/2+.085+off,b+.207,.095);
  for(const a of [.291,w/2,w-.291])mount(g,a,d-off,h,0,1);
  for(const s of [-1,1])mount(g,s>0?w-off:off,b+.621,h,s,0);
  mount(g,w/2,b+.207,h,0,-1);
}
