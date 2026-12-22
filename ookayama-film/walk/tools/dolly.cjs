// All pan keys are relative to the local bearing of the surveyed stop. Each
// camera mark consists of elapsed time, across, along, yaw, tilt, fov, rise, roll.
module.exports=function dolly(kit){
 const {add,axis,get,walkplane}=kit
 const mark=(to,D=7.1)=>k=>{
  const [t,x,y,b,p=90,f=54,dz=0,r=0,d=D]=k
  return [t,to(x,y,dz,b,p,f,r,d)]
 }
 function track(at,dur,label,marks,o={}){
  const s=o.key||at
  const point=typeof at==='string'?walkplane(at,o.heading):axis(at[3],...at)
  const keys=marks.map(mark(point,o.dist||7.12))
  const {key:_,heading,dist,...props}=o
  return add(s,dur,label,keys,{...props,at:typeof at==='string'?at:null})
 }
 return {track,mark}
}
