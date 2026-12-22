// Bind a high-resolution neutral hand once, and deform THAT mesh for the
// whole take. Surface points keep their identities throughout the motion.
import * as T from 'three'
const V=(...p)=>new T.Vector3(...p)
const ramp=(x,a,b)=>(x=Math.max(0,Math.min(1,(x-a)/(b-a))),x*x*(3-2*x))
export function relaxed(s){
 const roots=[[-16,-5.25,-20.5],[-24.8,2.8,-71],[-8.1,4.2,-74.1],[8.5,3.02,-70.7],[23.9,-.1,-61.4]]
 const lengths=[[39.4,28.4,20.75],[35.4,22,16.6],[39.6,24.4,17.08],[36.8,23.74,16.09],[30.55,18.35,14.72]]
 const r=Math.PI/180
 const joints=roots.map(([x,y,z],i)=>{
  const a=[[s*x,y,z]]
  for(let k=0;k<3;k++){
   const l=lengths[i][k],yaw=([-48,-14,-4,7,19][i]+(i?0:9*k))*r,pitch=(i?[9,28,41]:[15,26,33])[k]*r
   x+=l*Math.sin(yaw)*Math.cos(pitch);y-=l*Math.sin(pitch);z-=l*Math.cos(yaw)*Math.cos(pitch)
   a.push([s*x,y,z])
  }
  return a
 })
 return {palm:[0,0,0],side:s,axes:[s,0,0,0,1,0,0,0,1],joints}
}
function transforms({palm,joints,axes:m,side:s},dir){
 const up=V(m[1],m[4],m[7]),arm=V(dir*.845,-.113,1).normalize()
 const frame=(x,y,z,o)=>new T.Matrix4().makeBasis(x,y,z).setPosition(V(...o))
 const a=V(0,1,0).cross(arm).normalize()
 const list=[frame(a,arm.clone().cross(a),arm,palm),
   frame(V(s*m[0],s*m[3],s*m[6]),up,V(m[2],m[5],m[8]),palm)]
 for(const [i,j] of joints.entries()){
  let transverse
  for(let k=0;k<3;k++){
    const z=V(...j[k]).sub(V(...j[k+1])).normalize()
    if(k===0||i===0)transverse=up.clone().cross(z).normalize()
    const y=z.clone().cross(transverse).normalize()
    list.push(frame(y.clone().cross(z),y,z,j[k]))
  }
 }
 return list
}
function relax(arr,attr,links,alpha){
 const next=new Float32Array(arr)
 for(let i=0;i<links.length;i++){
  const adj=links[i],id=i*attr
  if(!adj.length)continue
  const k=alpha/adj.length
  for(let j=0;j<attr;j++)next[id+j]*=1-alpha
  for(let l of adj)for(let j=0;j<attr;j++)next[id+j]+=k*arr[l*attr+j]
 }
 return next
}
export function rig(skin,bind){
 const g=skin.obj.geometry
 const tris=g.index.array.slice(0,g.drawRange.count)
 let n=0
 for(let v of tris)n=Math.max(n,v+1)
 const links=Array.from({length:n},()=>[])
 for(let i=0;i<tris.length;i+=3){
   const a=tris[i],b=tris[i+1],c=tris[i+2]
   links[a].push(b,c);links[b].push(a,c);links[c].push(a,b)
 }
 const rest=transforms(bind,0).map(m=>m.invert())
 let p=g.attributes.position.array.slice(0,3*n)
 const colors=g.attributes.color.array.slice(0,3*n)
 for(let i=0;i<8;i++){p=relax(p,3,links,.57);p=relax(p,3,links,-.386)}
 const weights=new Float32Array(17*n)
 let lines=[]
 for(let [f,b] of bind.joints.entries()){
  for(let j=0;j<3;j++){
   let a=V(...b[j]),dir=V(...b[j+1]).sub(a),d=dir.length()
   lines.push({f,j,a,dir:dir.normalize(),d})
  }
 }
 for(let i=0;i<n;i++){
  const v=V().fromArray(p,i*3)
  let base=i*17
  let arm=ramp(v.z,-18,12)
  weights[base]=arm;weights[base+1]=1-arm
  if(arm===1)continue
  let best=Infinity,index=-1,along=0
  for(let [j,b] of lines.entries()){
   let a=v.clone().sub(b.a)
   const z=b.dir.dot(a),d=a.addScaledVector(b.dir,-Math.max(0,Math.min(b.d,z))).lengthSq()
   if(d<best){index=j;best=d;along=z}
  }
  let b=lines[index],l=index-b.j
  let dist=along+(b.j>0?lines[l].d:0)+(b.j>1?lines[l+1].d:0)
  const thumb=b.f===0
  const root=ramp(dist,thumb?-6:-15,thumb?37:19)
  const rootWeight=root*(thumb?1-ramp(best,144,585):1-ramp(best,116,328))*(1-arm)
  const first=ramp(dist,lines[l].d-10,lines[l].d+9.8)
  const second=ramp(dist,lines[l].d+lines[l+1].d-8.3,lines[l].d+lines[l+1].d+8.7)
  weights[base+1]-=rootWeight
  weights[base+2+l]=rootWeight*(1-first)
  weights[base+3+l]=rootWeight*(first-second)
  weights[base+4+l]=rootWeight*second
  // Pale peaks over the metacarpals, very faint colour on the knuckles.
  const d1=dist-lines[l].d,d2=d1-lines[l+1].d
  const tint=Math.exp(-d1*d1/48)*.034+Math.exp(-d2*d2/31)*.024
  colors[3*i+1]-=tint;colors[3*i+2]-=.81*tint
 }
 let w=weights
 for(let j=0;j<30;j++)w=relax(w,17,links,.58)
 const bones=new Uint8Array(n*4),mix=new Float32Array(n*4)
 for(let i=0;i<n;i++){
  const order=Array.from({length:17},(_,j)=>j).sort((a,b)=>w[i*17+b]-w[i*17+a])
  const total=order.slice(0,4).reduce((a,j)=>a+w[17*i+j],0)
  for(let j=0;j<4;j++){
    bones[i*4+j]=order[j]
    mix[i*4+j]=w[i*17+order[j]]/total
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setIndex(new T.BufferAttribute(tris,1))
 geometry.setAttribute('color',new T.BufferAttribute(colors,3))
 const xyz=new Float32Array(p.length),pos=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',pos)
 skin.obj.geometry=geometry;g.dispose()
 return (data,dir)=>{
   const matrices=transforms(data,dir).map((m,j)=>m.multiply(rest[j]).elements)
   for(let i=0,a=0;i<n;i++,a+=3){
    const x=p[a],y=p[a+1],z=p[a+2]
    let u=0,v=0,r=0
    for(let j=0;j<4;j++){
     const k=4*i+j,q=mix[k]
     if(!q)break
     const m=matrices[bones[k]]
     u+=q*(m[0]*x+m[4]*y+m[8]*z+m[12])
     v+=q*(m[1]*x+m[5]*y+m[9]*z+m[13])
     r+=q*(m[2]*x+m[6]*y+m[10]*z+m[14])
    }
    xyz[a]=u;xyz[a+1]=v;xyz[a+2]=r
   }
   pos.needsUpdate=true
   geometry.computeVertexNormals()
 }
}

