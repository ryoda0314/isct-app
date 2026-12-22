// Articulated first-person performance. Each finger follows its own pitch and touch.
// Each fingertip is a rounded continuation of the same skin surface.
import * as T from 'three'
import {relaxed,rig} from './wrist.js'
import {satin} from './ribbon.js'
import {skinSurface} from './skin.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),blend=(a,b,t)=>a.clone().lerp(b,t)
const tau=Math.PI*2
const raised=(x,n)=>Math.sign(x)*Math.pow(Math.abs(x),n)
function loft(root,num,N,mat,reverse=false,color=false){
 const g=new T.BufferGeometry(),idx=[]
 for(let i=0;i<num-1;i++)for(let h=0;h<N;h++){
   const a=i*N+h,b=i*N+(h+1)%N,d=a+N,e=b+N
   idx.push(a,d,b,d,e,b)
 }
 if(reverse)idx.reverse()
 g.setIndex(idx)
 const pos=new T.Float32BufferAttribute(new Float32Array(num*N*3),3).setUsage(T.DynamicDrawUsage)
 const tint=color?new T.Float32BufferAttribute(new Float32Array(num*N*3),3):null
 if(tint)g.setAttribute('color',tint)
 g.setAttribute('position',pos)
 const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m)
 function ring(j,v,R,U,w,h,q=.96,col=[1,1,1],rib=0){
  for(let i=0;i<N;i++){
   const ang=i*tau/N
   const radius=1+rib*Math.cos(ang*25)
   const a=raised(Math.cos(ang),q)*w*radius,b=raised(Math.sin(ang),q)*h*radius
   const o=i+j*N
   pos.setXYZ(o,v.x+R.x*a+U.x*b,v.y+R.y*a+U.y*b,v.z+R.z*a+U.z*b)
   if(tint)tint.setXYZ(o,...col)
  }
 }
 return {m,ring,done(){pos.needsUpdate=true;if(tint)tint.needsUpdate=true;g.computeVertexNormals()}}
}
const skin=new T.MeshStandardMaterial({color:'#ffcfb5',emissive:'#62312b',emissiveIntensity:.35,roughness:.731,metalness:0,vertexColors:true,side:T.DoubleSide})
const ivory=new T.MeshStandardMaterial({color:'#ece6d8',roughness:1,vertexColors:true,side:T.DoubleSide})
const rib=new T.MeshStandardMaterial({color:'#e7dec8',roughness:1,vertexColors:true,side:T.DoubleSide})
// The wrist and every knuckle come from the same fixed-length skeleton.
// Round the edges between the phalanges, with a narrower waist at each joint.
const tips=[7.55,6.08,6.19,5.92,5.2]
const palmSkin=new T.MeshStandardMaterial({color:'#ffdbcb',emissive:'#693546',emissiveIntensity:.367,roughness:.768,vertexColors:true,side:T.DoubleSide})
function shapeFinger([b,p,q,e],i,cap){
  const thumb=i===0,R=tips[i]
  const round=(a,b,c,t)=>blend(blend(a,b,t),blend(b,c,t),t)
  // Quadratic fillets follow both tangents at each articulated joint.
  const a=blend(b,p,.727),h=blend(p,q,.31),j=blend(p,q,.727),l=blend(q,e,.285)
  const head=blend(b,p,.275)
  cap(b,head,R*(thumb?1.68:1.438),R*(thumb?1.515:1.259),4.59)
  cap(head,a,R*(thumb?1.513:1.267),R*1.148,.413)
  const mid=round(a,p,h,.5)
  cap(a,mid,R*1.148,R*1.16,.31)
  cap(mid,h,R*1.16,R*1.094,.31)
  cap(h,j,R*1.094,R*1.043,.273)
  const m=round(j,q,l,.5)
  cap(j,m,R*1.043,R*1.05,.268)
  cap(m,l,R*1.05,R*.992,.28)
  cap(l,e,R*.992,R,.28)
}
function oneHand(group,index){
 const cuffShape=[[32,26.4,19.8,.52],[29,35.56,27.53,.76],[28.4,39.36,31.77,.99],[29.8,40.24,32.63,1],[32.5,40.47,33.3,1],[35.7,40.1,33,.94],[36.7,40.46,33.28,.98],[48,38.7,32.7,1],[63,37.3,31.6,1],[70,39.25,33,1],[76,40.4,33.65,.84],[80,41.13,34.164,.87]]
 const tie=satin(group)
 const cuff=loft(group,cuffShape.length,150,rib,true,true)
 const sleeveShape=[[70,35.1,30.5,.71],[74,40.6,33.3,.81],[76,44.7,38,.96],[81,50.2,44.8,1],[87,50.48,45.98,.99],[92,49.19,44.7,.98],[104,48.72,43.91,.97],[119,50.3,45.9,1],[124,50.06,45.82,.92],[132,48.8,44.39,.98],[151,51.41,47.8,1],[185,56.6,51.1,1],[221,59.49,54,1],[244,59.13,53.72,.88],[270,62.12,56.1,.9],[404,64.56,59.6,.88]]
 const sleeve=loft(group,sleeveShape.length,64,ivory,true,true)
 function build(){
  const surface=skinSurface(group,palmSkin,1.12),data=relaxed(index?1:-1)
  const {palm:[x,y,z],joints,axes:m}=data
  const direction=0
  const at=(a,b,d)=>V(x+a*m[0]+b*m[1]+d*m[2],y+a*m[3]+b*m[4]+d*m[5],z+a*m[6]+b*m[7]+d*m[8])
  const all=joints.map(b=>b.map(j=>V(...j)))
  surface.start(V(x,y,z))
  const cap=surface.capsule
  const sleeveAxis=d=>V(x+direction*d*.845,y-d*.113,z+d)
  cap(sleeveAxis(54),at(0,-1,6),23.21,20.84,3.7,.564)
  cap(at(0,-1,8),at(0,-1.1,-39),20.84,24.51,4.8,.493)
  cap(at(-7,-.9,-18),at(-15.4,-1.7,-52),14.3,15.72,6.7,.695)
  cap(at(9,-1.5,-22),at(19.42,-2.16,-52),13.08,12.01,6.36,.67)
  cap(at(-9,-5,-13),at(-21,-6.1,-38),12.14,10.91,5.3,.695)
  cap(at(-20,-1,-56),at(19,-2,-53),11.43,10.41,5.88,.78)
  const C=all[0][1]
  cap(at(-14,-4.71,-24),blend(C,at(-16,-5,-41),.408),12.79,10.44,6.91,.891)
  cap(at(-22.52,-3.55,-52),blend(C,at(-16,-5,-41),.205),10.61,9.28,6.87,.736)
  cap(at(-25.15,-4.07,-56.3),blend(C,all[0][2],.137),9.31,7.815,5.33,.57)
  for(let i=1;i<5;i++){
   const base=all[i][0],knuckle=all[i][1]
   cap(at((i-2.5)*10.23,.36,-22),base,10.77,[0,8.97,9.06,8.85,7.84][i],5.5,.919)
   cap(at((i-2.5)*15.6,-.67,-55.88),blend(base,knuckle,.13),10.15,8.22,3.42,.875)
  }
  all.forEach((j,i)=>shapeFinger(j,i,cap))
  surface.update()
  return rig(surface,data)
 }
 const deform=build()
 return data=>{
  const {palm:[x,y,z],side:s}=data
  const direction=clamp((s*218-x)/414,-.473,.473)
  deform(data,direction)
  const u=V(1,.017,-direction).normalize(),n=V(-.015,1,.09).normalize()
  tie(V(x+direction*66.8*.889,y-8.29,z+66.8),u,n,s,.14*Math.sin(x*.033+z*.021)+.05*Math.sin(y*.052))
  for(const [mesh,shape] of [[cuff,cuffShape],[sleeve,sleeveShape]]){
   shape.forEach(([d,w,h,col],j)=>{
    const k=d/220
    const v=V(x+direction*d*(.84+.16*k),y-.11*d-.046*k*d,z+d)
    mesh.ring(j,v,u,n,w,h,.913,[col,col,col],mesh===cuff?.007:.004)
   });mesh.done()
  }
 }
}
export function hands(scene){
 const groups=[new T.Group(),new T.Group()]
 const pose=groups.map((g,i)=>{scene.add(g);return oneHand(g,i)})
 // Leave the off-axis pose intact. It can still be seen in the fallboard.
 return a=>a.forEach((v,i)=>pose[i](v))
}

// Shared garment and skin palette for the station insert.
export {loft,skin,rib,ivory}
