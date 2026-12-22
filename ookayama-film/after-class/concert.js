import * as T from 'three'
import {instrument} from './instrument.js'
import {hands} from './hands.js'
import makeAction from './keymotion.js'
const stage=new T.Scene(),eye=new T.PerspectiveCamera(43,16/9,12,6500)
import {concertLens} from './concertLens.js'
let action,place,pose,gl,drawLens
const mix=(x,y,q)=>x+(y-x)*q
function source(col,power,pos,to=[0,720,208],cast=false){
 const a=new T.DirectionalLight(col,power)
 a.position.set(...pos);a.target.position.set(...to);stage.add(a);stage.add(a.target)
 if(cast){
  a.castShadow=true
  a.shadow.mapSize.set(2048,2048)
  Object.assign(a.shadow.camera,{left:-740,right:740,top:540,bottom:-540,near:250,far:4100})
  a.shadow.bias=-.00016;a.shadow.normalBias=.32;a.shadow.radius=4.3;a.shadow.blurSamples=10
  a.shadow.camera.updateProjectionMatrix()
 }
}
window.initRecital=(score,w)=>{
 action=makeAction(score)
 stage.background=new T.Color('#635843')
 gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 gl.setSize(w,w*9/16);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
 gl.outputColorSpace=T.SRGBColorSpace
 gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.93
 document.body.appendChild(gl.domElement)
 stage.add(new T.HemisphereLight('#fff9f4','#ba937b',1.07))
 source('#fff4de',1.62,[-1193,2626,746],[0,738,210],true)
 source('#dae9ff',.49,[1116,1785,-833])
 source('#ffdfc5',.29,[431,876,535])
 place=instrument(stage,action);pose=hands(stage);drawLens=concertLens(gl,stage,eye)
}
window.playFrame=({t,camera,width,quality,exposure=false})=>{
 const [x,y,z,sx,sy,sz,f,r=0]=camera
 eye.fov=f;eye.position.set(x,y,z);eye.lookAt(sx,sy,sz);eye.rotateZ(r*Math.PI/180);eye.updateProjectionMatrix()
 eye.updateMatrixWorld()
 const shutter=.00735
 let count=1
 if(exposure){
  // Adapt the exposure samples to the fastest visible fingertip.
  let distance=0
  const screen=p=>new T.Vector3(...p).project(eye)
  for(const h of [0,1]){
   const a=action.position(h,t-.5*shutter),b=action.position(h,t+.5*shutter)
   if(a.ready<.0001&&b.ready<.0001)continue
   for(let j=0;j<5;j++)for(let k of [0,2,3]){
    const p=screen(a.joints[j][k]),q=screen(b.joints[j][k])
    if(p.z>1||Math.abs(p.x)>1.17||Math.abs(p.y)>1.27)continue
    distance=Math.max(distance,Math.hypot((p.x-q.x)*960,(p.y-q.y)*540))
   }
  }
  count=distance<1.25?1:distance<3.5?2:distance<6.7?3:distance<10.5?5:7
 }
 for(let sample=0;sample<count;sample++){
  const tau=t+shutter*((sample+.5)/count-.5)
  const state=[0,1].map(i=>action.position(i,tau))
  place(tau,state);pose(state)
  drawLens(t,camera,sample,count)
 }
 let cv=gl.domElement
 if(width&&width!==cv.width){
  const a=document.createElement('canvas')
  a.width=width;a.height=width*9/16;let p=a.getContext('2d',{alpha:false})
  p.imageSmoothingQuality="high";p.drawImage(cv,0,0,a.width,a.height);cv=a
 }
 return cv.toDataURL('image/jpeg',quality??.95).slice(23)
}
