// The clipped banks in S__47112227–29. First form the overlapping
// domes and clipped flanks, then scatter the exposed ends of sprigs.
// One surface family for the bank, with hand-coloured layers of
// yellow new growth, pale speckling and darker autumn patches.
import { paint,LINO } from "./campus3dLibraryFinish.js";
import { skyEdge } from "./campus3dLibraryLanternPlan.js";

const leaves=[0x4f5b2a,0x435327,0x374825,0x485a2a,0x5a6b34,0x566e33,
  0x829040,0x738438,0x444e28,0x583d2f,0x7f873e,0x606b36];
export const foliage=(k,r=1)=>{
  const c=paint(leaves[k],LINO);
  for(let i=0;i<3;i++)c[i]*=r;
  return c;
};
const tau=Math.PI*2;
const normal=(u,v,w)=>{
  const d=Math.hypot(u,v,w);
  return [u/d,v/d,w/d];
};
// The last row stops short of the inclined metal caps. Handle the
// circular section in the horizontal plane, never using screen space.
function prune(p,side,edge){
  if(side<0)p[0]=Math.min(.215,Math.max(-5.148,p[0]));
  else p[0]=Math.max(6.71,p[0]);
  if(!edge)return;
  const [x,y]=p;
  const d=skyEdge(x,y);
  if(d>=.104 || y<26.65)return;
  const u=skyEdge(x+.002,y)-d,v=skyEdge(x,y+.002)-d;
  const w=(.094-d)/Math.max(.0005,Math.hypot(u,v));
  p[0]+=w*u;p[1]+=w*v;
}

// Do not let the large crowns of the lower bank emerge through the
// glazed face. The extreme east limit of each horizontal slice follows
// the lower bend of the surveyed rim.
const fanEdge=[[31.04,32.691],[31.33,31.618],[31.73,30.767],[32.27,30.003],
  [32.94,29.325],[33.701,28.768],[34.562,28.346],[35.46,28.076],[36.42,27.961],[37.31,28.021]];
function trim(p){
  if(p[0]<27.68 || p[1]<31.045)return;
  let i=1;
  while(i+1<fanEdge.length && fanEdge[i][0]<p[1])i++;
  const [x,a]=fanEdge[i-1],[y,b]=fanEdge[i];
  const end=a+(b-a)*Math.min(1,(p[1]-x)/(y-x));
  p[0]=Math.min(p[0],end-.094);
}

export function crown(g,rnd,x,y,z,rx,ry,height,tone,detail=true,tilt=0,bank=false,floor){
  const side=x<.6?-1:1;
  const safe=x>17.32 && x<24.82 && y<35.28;
  const n=detail?10:7,phi=tau*rnd();
  const world=(a,r,h,k=0)=>{
    const u=Math.cos(a),v=Math.sin(a);
    const p=[x+rx*r*u,y+ry*r*v,z+height*h+tilt*r*v];
    prune(p,side,safe);
    if(bank)trim(p);
    if(floor && h<.14)p[2]=Math.max(p[2],floor(p[0],p[1]));
    return [p,normal(u/Math.max(.58,rx),v/Math.max(.58,ry),k)];
  };
  // Leave some unevenness near the shoulder between the returns.
  const rows=detail?[[.74,-.33,-.6,.482],[1.014,.283,.05,.817],[.943,.708,.409,.955],
    [.694,.925,1.361,1.02],[.307,.998,4.4,1.064]]:
    [[.744,-.49,-.54,.627],[1.016,.404,.214,.886],[.728,.859,.964,1.037],[.29,.99,3.872,1.096]];
  const ring=[];
  const vert=([p,n,c])=>g.m.vert(...g.pt(p),g.world(n),c);
  for(const [r,h,k,f] of rows) {
    const row=[];
    for(let i=0;i<n;i++){
      const v=phi+(i+rnd()*.146)*tau/n;
      const p=world(v,r*(.897+.187*rnd()),h+(rnd()-.5)*.103,k);
      p.push(foliage(tone,f*(.906+.17*rnd())));
      row.push(p);
    }
    if(ring.length){
      const last=ring.at(-1);
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        vert(last[i]);vert(last[j]);vert(row[j]);
        vert(last[i]);vert(row[j]);vert(row[i]);
      }
    }
    ring.push(row);
  }
  const top=ring.at(-1);
  for(let j=1;j<n-1;j++){vert(top[0]);vert(top[j]);vert(top[j+1]);}
  const count=detail?28:9;
  for(let j=0;j<count;j++){
    const a=phi+tau*(j+rnd())/count,h=rnd();
    const v=h<.48?1.003:h<.79?.936:.746-1.6*(h-.79);
    const [p,n]=world(a,v*(.914+.21*rnd()),.183+.813*h,h*h*1.93);
    const [u,b,w]=p,tx=Math.cos(a),ty=Math.sin(a),r=.042+.064*rnd();
    const right=[u-ty*r,b+tx*r,w+.013],left=[u+ty*r*.726,b-tx*r*.726,w-.005];
    const high=[u+tx*r*.633,b+ty*r*.633,w+.025+.865*r];
    for(const p of [right,left,high]) {
      prune(p,side,safe);
      if(bank)trim(p);
    }
    const col=foliage(rnd()<.351?Math.floor(rnd()*8):tone,.776+.466*rnd());
    g.m.vert(...g.pt(left),g.world(n),col);
    g.m.vert(...g.pt(right),g.world(n),col);
    g.m.vert(...g.pt(high),g.world(n),col);
  }
}
