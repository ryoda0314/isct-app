// One time axis from the first step to the last. No auto cuts or resets.
// Marks are [t, right, forward, eye Z, yaw, pitch, vertical FoV, roll, aim D].
// By default the local floor and eye height coincide at zero; heights in marks
// are relative to the world origin supplied in the chapter.
const {spline,up}=require('../../after-class/timeline.cjs')
function journey(kit,{basis=[0,0,0,0],vfov=56,viewD=7.3}={}){
 const {axis,add}=kit,[x0,y0,z0,b0]=basis
 const place=axis(b0||0,x0,y0,z0)
 return (key,duration,title,marks,opts={})=>{
  let prev=null
  const keys=marks.map(([t,x,y,h,b,p=90,f=vfov,r=0,d=viewD])=>{
   if(prev!==null)b-=360*Math.round((b-prev)/360)
   prev=b
   return [t,place(x,y,h,b,p,f,r,d)]
  })
  const s=add(key,duration,title,keys,{smooth:.191,still:.31,door:true,...opts})
  if(!s.flight&&!s.stride&&opts.steps!==false){
   const stepScale=s.stepScale||.436,first=s.beginWalk??.031,end=s.endWalk??s.duration-.07
   const contacts=[],power=[]
   let phase=.512,last=-1,prior=spline(s.keys,first)
   for(let i=0;i/30+first<=end;i++){
    const u=first+i/30,a=spline(s.keys,u)
    const V=30*Math.hypot(a[0]-prior[0],a[1]-prior[1]),z=30*Math.abs(a[2]-prior[2]);prior=a
    const run=V+.716*z
    const dt=1/(Math.min(2.37,run/(.362+.227*Math.min(2.1,run)))+Math.min(.524,z*.841)+.001)
    phase+=1/(30*dt)
    if(phase>=1&&u-last>.337&&run>.19){
     last=u;phase-=1
     contacts.push(+u.toFixed(4));power.push(+(.489+.511*up(run,.36,1.64)).toFixed(3))
    }
   }
   if(contacts.length){
    s.stride=[first,end,.48,stepScale]
    s.contacts=contacts;s.power=power
   }
  }
  return s
 }
}
module.exports=journey
