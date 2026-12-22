// The heel stays on the floor. The right shoe pivots with the tip of the
// sustaining pedal, timed against precisely the same pedal changes as the WAV.
import * as T from 'three'
const smooth=(t,a,b)=>(t=Math.min(1,Math.max(0,(t-a)/(b-a))),t*t*(3-2*t))
export function pedalUnit(stage,box,brass,score){
 const down=score.pedals
 const felt=col=>new T.MeshStandardMaterial({color:col,roughness:.93,side:T.DoubleSide})
 const wool=felt('#25283b'),piping=felt('#8eb4c9'),cloth=felt('#dfd7c4')
 const leather=felt('#e5d8bd'),sole=felt('#886652')
 const add=(p,g,c,x,y,z)=>{
   const a=new T.Mesh(g,c);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;p.add(a);return a
 }
 const sphere=new T.SphereGeometry(1,24,18)
 const oval=(p,x,y,z,u,v,w,col)=>{const q=add(p,sphere,col,x,y,z);q.scale.set(u,v,w);return q}
 // Centre pedal and soft pedal rest level. The toe depresses the right pedal.
 let damper,foot,knee
 for(let s of [-1,0,1]){
   const pivot=new T.Group()
   pivot.position.set(s*69,43,56)
   stage.add(pivot)
   box(0,-1,54,19,11,116,brass,3,pivot)
   box(0,0,138,35,16,76,brass,7,pivot)
   if(s>0)damper=pivot
 }
 const stripe=(g,y,r,h,col)=>add(g,new T.CylinderGeometry(r+.2,r,h,36),col,0,y,0)
 for(let s of [-1,1]){
   const right=s>0,X=right?76:-118,Z=right?371:445
   const shoe=new T.Group()
   shoe.position.set(X,6,Z);shoe.rotation.order='YXZ';shoe.rotation.y=right?.035:.088
   stage.add(shoe)
   oval(shoe,0,10,-94,45,14,119,sole)
   oval(shoe,0,27,-133,47,31,88,leather)
   oval(shoe,0,41,-43,40,42,69,leather)
   oval(shoe,0,52,-108,43,9,11,piping)
   oval(shoe,0,56,-108,9,7,9,piping)
   for(let dir of [-1,1])oval(shoe,dir*16,58,-109,14,5,10,piping).rotation.y=dir*.28
   const leg=new T.Group()
   leg.position.set(X,54,Z-24);stage.add(leg)
   leg.rotation.x=right?-.068:-.188
   leg.rotation.z=right?-.05:-.068
   const top=right?95:-91,z=right?318:338
   add(leg,new T.CylinderGeometry(44,29,337,48),cloth,0,167,0)
   oval(leg,0,219,5,45,113,45,cloth)
   stripe(leg,331,45,19,cloth)
   stripe(leg,324,45.7,4,piping)
   stripe(leg,335,45.7,5,piping)
   add(leg,new T.CylinderGeometry(50,43,110,40),wool,0,389,0)
   const thigh=new T.Group()
   thigh.position.set(top,492,z);stage.add(thigh)
   oval(thigh,0,1,7,57,61,69,wool)
   const femur=add(thigh,new T.CylinderGeometry(56,77,399,48),wool,0,0,204)
   femur.rotation.x=-Math.PI/2
   if(right){foot=shoe;knee=thigh}
 }
 return t=>{
   let press=0
   for(const [a,b] of down){
     if(t<a-.074||t>b+.068)continue
     press=Math.max(press,smooth(t,a-.074,a+.031)*(1-smooth(t,b-.047,b+.068)))
   }
   damper.rotation.x=.119*press
   // The foot lands on the projecting front edge with its heel at z=371.
   foot.rotation.x=Math.atan((49-20.8*press)/(371-229))
   knee.position.z=318+press*1.82
   knee.position.y=492-press*1.36
 }
}

