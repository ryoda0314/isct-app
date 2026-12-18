// Batches for occupied lecture rooms, aisles and halls. Opaque room
// geometry is already ordered by floor and fixture. Keep the exact
// triangle order, vertex attributes, reflection ranges and index offsets.
// Bounds are conservative, including long edges straddling a doorway.
// All four LOD ends coincide: no distance cutoff, even on a phone.
export function roomChunks({pos,count},kxy){
  if(!pos || !(kxy>0) || count<36_000)return null;
  const span=3*192, n=Math.ceil(count/span);
  const start=new Uint32Array(n), ends=new Uint32Array(4*n), box=new Float32Array(6*n);
  const pad=.08*kxy;
  for(let i=0;i<n;i++){
    const s=i*span, e=Math.min(s+span,count);
    start[i]=s;
    ends.fill(e,i*4,i*4+4);
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for(let j=s*3;j<e*3;j+=3){
      const x=pos[j],y=pos[j+1],z=pos[j+2];
      if(x<x0)x0=x;if(y<y0)y0=y;if(z<z0)z0=z;
      if(x>x1)x1=x;if(y>y1)y1=y;if(z>z1)z1=z;
    }
    const p=i*6;
    box[p]=x0-pad;box[p+1]=y0-pad;box[p+2]=z0-.08;
    box[p+3]=x1+pad;box[p+4]=y1+pad;box[p+5]=z1+.08;
  }
  return {start,ends,box,n,stats:{rooms:true}};
}
