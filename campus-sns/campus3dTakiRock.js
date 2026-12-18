// Reuse every footprint from the garden survey. Subdivide the shoulders
// around each perimeter, keeping the stone bonded to the gravel at the foot.
// A shared vertex ring prevents cracks even on the cut faces.
import { paint, CEMENT, plazaAB, plazaSpace } from "./campus3dTakiSpace.js";

const dir=([x,y,z])=>{
  const length=Math.hypot(x,y,z)||1;
  return [x/length,y/length,z/length];
};
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const normal=(a,b,c)=>{
  const [u,v,w]=sub(b,a),[x,y,z]=sub(c,a);
  return dir([v*z-w*y,w*x-u*z,u*y-v*x]);
};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const mix=(a,b,t)=>a+(b-a)*t;

export function standingStone(m,outline,z0,z1){
  if(outline.length<3)return;
  const g=plazaSpace(m,z0),ring=outline.map(plazaAB);
  const n=ring.length,h=z1-z0;
  const center=ring.reduce(([x,y],[a,b])=>[x+a/n,y+b/n],[0,0]);
  const [x,y]=center;
  const orientation=ring.reduce((s,[a,b],i)=>s+a*ring[(i+1)%n][1]-b*ring[(i+1)%n][0],0);
  if(orientation<0)ring.reverse();
  const seed=x*1.67+y*3.4;
  const frac=t=>t-Math.floor(t);
  const noise=(i,k)=>frac(Math.sin(19.198*i+k*54.68+seed)*5464.23)-.5;
  const large=h>.91,medium=h>.38;
  const subdivisions=large?4:medium?3:2,columns=n*subdivisions;
  const levels=large?17:medium?11:7;
  const point=(i,k)=>{
    const t=k/levels,a=i/subdivisions,j=Math.floor(a),phi=i*Math.PI*2/columns;
    const p=ring[j],q=ring[(j+1)%n],along=frac(a);
    const u=mix(p[0],q[0],along)-x,v=mix(p[1],q[1],along)-y;
    const wear=Math.sin(Math.PI*t);
    const grain=noise(i,k);
    const split=.064*Math.sin(2*phi+12*t+seed)+.079*Math.cos(4*phi-7*t)+.082*Math.sin(10*phi+5*t);
    const cleft=Math.cos(16.83*t+phi*.5+seed);
    const factor=Math.pow(1-t,large ? .432:.49)*(large ? .818:.948);
    const r=factor*(1+wear*(.176+.268*grain+.138*cleft+split));
    const h0=t+wear*(.024*Math.sin(3*phi+t*6)+noise(k,i)*.043);
    const w=h*h0;
    const drift=t*(.141*Math.min(1,h)+.044*Math.sin(5*t));
    const pos=[x+u*r+drift,y+v*r+t*h*(large ? -.187:-.13),w+(k===0?-.026:0)];
    return {pos,pt:g.pt(pos),sum:[0,0,0],grain,cleft};
  };
  const rows=Array.from({length:levels},(_,k)=>Array.from({length:columns},(_,i)=>point(i,k)));
  const peak=point(0,levels);
  const faces=[];
  function facet(a,b,c){
    const N=normal(a.pos,b.pos,c.pos);
    for(const p of [a,b,c])p.sum=add(p.sum,N);
    faces.push([a,b,c,N]);
  }
  for(let i=0;i<columns;i++){
    const j=(i+1)%columns;
    for(let k=1;k<levels;k++){
      const [a,b,c,d]=[rows[k-1][i],rows[k-1][j],rows[k][j],rows[k][i]];
      if((i+k)%2){facet(a,b,c);facet(a,c,d);}
      else {facet(a,b,d);facet(b,c,d);}
    }
    facet(rows[levels-1][i],rows[levels-1][j],peak);
  }
  const light1=[21.75,35.31,.12],light2=[21.893,29.894,.12];
  const tone=paint(0x797a73,CEMENT);
  for(const [a,b,c,f] of faces){
    for(const p of [a,b,c]){
      const N=dir(add(f,dir(p.sum).map(v=>v*.72)));
      const left=Math.max(0,dot(dir(sub(light1,p.pos)),N));
      const right=Math.max(0,dot(dir(sub(light2,p.pos)),N));
      const azimuth=dot(N,[.11,-.13,.083]);
      const angle=.254+.094*N[2]+azimuth+.437*left+.596*right;
      const light=(angle+.161*p.grain+.094*p.cleft)*(.477+.523*Math.min(p.pos[2]*4.13,1));
      const sat=c=>Math.max(.07,Math.min(.89,c*light));
      m.vert(...p.pt,g.world(N),[sat(tone[0]),sat(tone[1]),sat(tone[2]),tone[3]]);
    }
  }
}
