// Offline repair of small obstructions in an already surveyed connection.
// A* can only move inside a narrow corridor around the input segment.
// The output is a short polyline tested with the actual walking capsule
// after string pulling, not the definition of a new road.
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const round=p=>p.map(n=>+n.toFixed(2));
function push(heap,v){
  let i=heap.length;
  while(i){
    const k=(i-1)>>1;
    if(heap[k].f<=v.f)break;
    heap[i]=heap[k];i=k;
  }
  heap[i]=v;
}
function pop(heap){
  const v=heap[0],last=heap.pop();
  if(heap.length){
    let i=0;
    for(;;){
      let k=i*2+1;
      if(k>=heap.length)break;
      if(k+1<heap.length && heap[k].f>heap[k+1].f)k++;
      if(heap[k].f>=last.f)break;
      heap[i]=heap[k];i=k;
    }
    heap[i]=last;
  }
  return v;
}

export function detour(p,q,{w,zAt,both,limit=4.5,pitch=.5}){
  const dist=length(p,q);
  if(dist<.6)return;
  const n=Math.ceil(dist/pitch),width=Math.floor(limit/pitch);
  const all=new Map(),d=[(q[0]-p[0])/dist,(q[1]-p[1])/dist];
  function cell(i,j){
    const key=i*(width*2+1)+j;
    if(all.has(key))return all.get(key);
    const a=mid(p,q,i/n);
    const pt=!j&&i===0?p:!j&&i===n?q:round([a[0]-j*d[1]*pitch,a[1]+j*d[0]*pitch]);
    const z=w.floorBelow(...pt,zAt(pt)+.26)?.z;
    const r=Number.isFinite(z)&&!w.blocked(...pt,z)?{i,j,pt,z,g:Infinity}:null;
    all.set(key,r);
    return r;
  }
  const start=cell(0,0),end=cell(n,0);
  if(!start||!end)return;
  start.f=dist;start.g=0;
  const heap=[start];
  while(heap.length){
    const a=pop(heap);
    if(a.closed)continue;
    a.closed=true;
    if(a===end)break;
    for(let r=-1;r<=1;r++)for(let s=-1;s<=1;s++){
      const i=a.i+r,j=a.j+s;
      if(i< -3||i>n+3||Math.abs(j)>width||(!s&&!r))continue;
      const b=cell(i,j);
      if(!b||b.closed||Math.abs(a.z-b.z)>.52)continue;
      const turn=a.prev && (a.i-a.prev.i!==r||a.j-a.prev.j!==s);
      const g=a.g+length(a.pt,b.pt)*(1+.02*Math.abs(j))+(turn?.14:0);
      if(g>=b.g)continue;
      const t=mid(a.pt,b.pt,.5);
      if(w.blocked(...t,(a.z+b.z)*.5))continue;
      b.g=g;b.prev=a;
      b.f=g+length(b.pt,q)*1.05;
      push(heap,b);
    }
  }
  if(!end.prev)return;
  const path=[];
  for(let r=end;r;r=r.prev)path.unshift(r.pt);
  if(path.length*pitch>dist*1.36+5)return;
  // Keep the furthest directly visible point, preferring the end of
  // a straight stretch. Every retained chord must work both ways.
  const via=[];
  for(let i=0;i<path.length-1;){
    let j=i;
    for(let k=path.length-1;k>i;k--){
      if(k===path.length-1&&i===0)continue;
      if(k>i+2&&k+1<path.length&&length(mid(path[k-1],path[k+1],.5),path[k])<.02)continue;
      if(both(path[i],path[k])){j=k;break;}
    }
    if(j===i)return;
    if(j!==path.length-1)via.push(path[j]);
    if(via.length>6)return;
    i=j;
  }
  return both(p,q,via)?via:undefined;
}
