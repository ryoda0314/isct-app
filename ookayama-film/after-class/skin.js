// A continuous skin surface for the moving hand. Radius fields are blended at the
// joints and knuckles. The grid travels with the wrist to keep sub-pixel detail.
import * as T from 'three'
export function skinSurface(group,mat,step=1.82){
 const nx=Math.ceil(252/step),ny=Math.ceil(153/step),nz=Math.ceil(261/step),nn=nx*ny
 const size=nn*nz,field=new Float32Array(size),grid=new Int32Array(size)
 const pos=new Float32Array(3*110000),nor=new Float32Array(pos.length),col=new Float32Array(pos.length),idx=new Uint32Array(660000)
 const geo=new T.BufferGeometry()
 const data=(k,a)=>{const v=new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage);geo.setAttribute(k,v);return v}
 const attrs=[data('position',pos),data('normal',nor),data('color',col)]
 const element=new T.BufferAttribute(idx,1).setUsage(T.DynamicDrawUsage);geo.setIndex(element)
 const obj=new T.Mesh(geo,mat);obj.castShadow=obj.receiveShadow=true;obj.frustumCulled=false;group.add(obj)
 let ox=0,oy=0,oz=0
 function start(w){
  field.fill(32)
  ox=w.x-126;oy=w.y-91;oz=w.z-180
 }
 function capsule(A,B,r0,r1,k=2.6,height=1){
  const x=A.x-ox,y=A.y-oy,z=A.z-oz,dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z
  const ry=1/(height*height)
  const inv=1/(dx*dx+dy*dy*ry+dz*dz+.00001)
  const boundary=Math.max(r0,r1)+k+5
  const i0=Math.max(1,Math.floor((x+Math.min(dx,0)-boundary)/step)),i1=Math.min(nx-2,Math.ceil((x+Math.max(dx,0)+boundary)/step))
  const j0=Math.max(1,Math.floor((y+Math.min(dy,0)-boundary*height)/step)),j1=Math.min(ny-2,Math.ceil((y+Math.max(dy,0)+boundary*height)/step))
  const l0=Math.max(1,Math.floor((z+Math.min(dz,0)-boundary)/step)),l1=Math.min(nz-2,Math.ceil((z+Math.max(dz,0)+boundary)/step))
  for(let l=l0;l<=l1;l++){
   const b=l*step-z
   for(let j=j0;j<=j1;j++){
    const a=j*step-y,adot=(a*dy*ry+b*dz)
    let p=l*nn+j*nx+i0
    for(let i=i0;i<=i1;i++,p++){
     const u=i*step-x,t=Math.max(0,Math.min(1,(u*dx+adot)*inv))
     const q=u-dx*t,w=a-dy*t,v=b-dz*t
     const D=Math.sqrt(q*q+w*w*ry+v*v)-r0-t*(r1-r0)
     const old=field[p],d=Math.max(0,k-Math.abs(old-D))
     field[p]=Math.min(old,D)-d*d/(4*k)
    }
   }
  }
 }
 const o=[0,1,nx,nx+1,nn,nn+1,nn+nx,nn+nx+1]
 const edges=[]
 for(let k=0;k<8;k++)for(let bit of [1,2,4])if(!(k&bit))edges.push([k,k+bit,bit])
 const table=Array.from({length:256},(_,bits)=>edges.filter(([a,b])=>!!(bits&1<<a)!==!!(bits&1<<b)))
 function update(){
  let v=0,h=0
  const join=(index,u,z,inward)=>{
    const a=grid[index],b=grid[index-u],c=grid[index-u-z],d=grid[index-z]
    idx[h++]=a;idx[h++]=inward?d:b;idx[h++]=c;idx[h++]=a;idx[h++]=c;idx[h++]=inward?b:d
  }
  const clamp=(x)=>Math.min(Math.max(x,0),1)
  for(let z=1;z<nz-2;z++)for(let y=1;y<ny-2;y++){
    let i=z*nn+y*nx+1
    for(let x=1;x<nx-2;x++,i++){
      if(field[i]>step*4.2||field[i]<-step*4.2)continue
      const bits=(field[i]<0?1:0)|(field[i+1]<0?2:0)|(field[i+nx]<0?4:0)|(field[i+nx+1]<0?8:0)|
        (field[i+nn]<0?16:0)|(field[i+nn+1]<0?32:0)|(field[i+nn+nx]<0?64:0)|(field[i+nn+nx+1]<0?128:0)
      if(!bits||bits===255)continue
      let X=0,Y=0,Z=0,dx=0,dy=0,dz=0
      const series=table[bits]
      for(const [a,b,bit] of series){
       const A=i+o[a],B=i+o[b],f=field[A]/(field[A]-field[B]),g=1-f
       X+=bit===1?f:a&1?1:0;Y+=bit===2?f:a&2?1:0;Z+=bit===4?f:a&4?1:0
       dx+=g*(field[A+1]-field[A-1])+f*(field[B+1]-field[B-1])
       dy+=g*(field[A+nx]-field[A-nx])+f*(field[B+nx]-field[B-nx])
       dz+=g*(field[A+nn]-field[A-nn])+f*(field[B+nn]-field[B-nn])
      }
      const s=3*v,d=1/(Math.hypot(dx,dy,dz)||1)
      pos[s]=ox+step*(x+X/series.length)
      pos[s+1]=oy+step*(y+Y/series.length)
      pos[s+2]=oz+step*(z+Z/series.length)
      nor[s]=dx*d;nor[s+1]=dy*d;nor[s+2]=dz*d
      const warmth=clamp((89-step*z)*.026)+clamp((-dy*d+.26)*.58)
      col[s]=1;col[s+1]=.987-.108*warmth;col[s+2]=.99-.141*warmth
      grid[i]=v++
      if((bits&1)!==((bits>>1)&1))join(i,nx,nn,!(bits&1))
      if((bits&1)!==((bits>>2)&1))join(i,nn,1,!(bits&1))
      if((bits&1)!==((bits>>4)&1))join(i,1,nx,!(bits&1))
    }
  }
  if(v>=pos.length/3||h>=idx.length)throw Error('hand detail limit: '+v)
  for(let a of attrs){a.clearUpdateRanges();a.addUpdateRange(0,v*3);a.needsUpdate=true}
  element.clearUpdateRanges();element.addUpdateRange(0,h);element.needsUpdate=true
  geo.setDrawRange(0,h)
 }
 return {start,capsule,update,obj}
}
