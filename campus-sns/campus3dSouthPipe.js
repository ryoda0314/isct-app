// Sweep one unbroken cross-section around each mitred or radiused
// elbow. A succession of capped cylinders left wedges of sky between
// the bends, particularly visible from the lower S2 landing.
const dot=(a,b)=>a.reduce((s,u,i)=>s+u*b[i],0);
const delta=(a,b)=>a.map((u,i)=>u-b[i]);
const shift=(p,u,d)=>p.map((x,i)=>x+d*u[i]);
const unit=u=>u.map(x=>x/(Math.hypot(...u)||1));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export function southPipe(G,path,r,colour,radius=.1,segments=8){
  const dirs=path.slice(1).map((p,i)=>unit(delta(p,path[i])));
  let U=unit(cross(dirs[0],Math.abs(dirs[0][2])<.88?[0,0,1]:[1,0,0]));
  let last=null;
  function ring(p,dir){
    U=unit(shift(U,dir,-dot(dir,U)));
    const V=cross(dir,U);
    const normal=j=>{
      const angle=j*2*Math.PI/segments;
      return U.map((u,k)=>u*Math.cos(angle)+V[k]*Math.sin(angle));
    };
    const n=[],q=[];
    for(let j=0;j<segments;j++){
      q.push(shift(p,normal(j),r));
      n.push(normal(j+.5));
    }
    if(last)for(let j=0;j<segments;j++){
      const k=(j+1)%segments;
      G.face(last.q[j],last.q[k],q[k],q[j],unit(shift(n[j],last.n[j],1)),colour);
    }
    last={q,n};
  }
  ring(path[0],dirs[0]);
  for(let j=1;j<path.length-1;j++){
    const p=path[j],u=dirs[j-1],v=dirs[j];
    const cut=Math.min(radius,Math.hypot(...delta(p,path[j-1]))*.49,Math.hypot(...delta(p,path[j+1]))*.49);
    const N=dot(u,v)<.98?5:1;
    for(let k=0;k<=N;k++){
      const a=k*Math.PI/(N*2),c=Math.cos(a),s=Math.sin(a);
      const tangent=unit(u.map((q,i)=>q*c+v[i]*s));
      ring(shift(shift(p,u,-cut*(1-s)),v,cut*(1-c)),tangent);
    }
  }
  ring(path[path.length-1],dirs[dirs.length-1]);
}
