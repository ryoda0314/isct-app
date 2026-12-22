// Left hand on the phone, from the point of view of the player.
// Orthographic in the phone's own image plane. One mm is 10 design pixels.
import * as T from 'three'
import {skinSurface} from './skin.js'
import {skin} from './hands.js'
const scene=new T.Scene(),eye=new T.OrthographicCamera(-65,65,75,-75,10,1200)
const V=(...v)=>new T.Vector3(...v)
const smooth=(t,a,b)=>(t=Math.min(1,Math.max(0,(t-a)/(b-a))),t*t*(3-2*t))
let render,field,env,sun
window.mount=()=>{
 render=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 render.setSize(1690,1950)
 render.shadowMap.enabled=true;render.shadowMap.type=T.PCFShadowMap
 render.setClearColor(0x000000,0)
 render.outputColorSpace=T.SRGBColorSpace
 render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=.922
 eye.up.set(0,0,-1)
 eye.position.set(35,467,75);eye.lookAt(35,0,75)
 env=new T.HemisphereLight('#fffffd','#bb8f72',1.35);scene.add(env)
 sun=new T.DirectionalLight('#fff1e9',1.55)
 sun.position.set(-166,296,-121);sun.target.position.set(35,0,74)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-92,right:92,top:106,bottom:-106,near:40,far:940})
 sun.shadow.bias=-.00014;sun.shadow.normalBias=.051;sun.shadow.camera.updateProjectionMatrix()
 scene.add(sun,sun.target)
 const screen=new T.PointLight('#f4fff9',1721,89)
 screen.position.set(35,11,57);scene.add(screen)
 const cover=new T.Mesh(new T.BoxGeometry(71,8.2,147),new T.MeshBasicMaterial({colorWrite:false}))
 cover.position.set(35,-4.06,73);cover.renderOrder=-12;cover.castShadow=true;scene.add(cover)
 const glass=new T.Mesh(new T.PlaneGeometry(70.2,142),new T.ShadowMaterial({opacity:.164,transparent:true}))
 glass.rotation.x=-Math.PI/2;glass.position.set(35,.09,75);glass.receiveShadow=true;scene.add(glass)
 field=skinSurface(scene,skin,1.01)
}
window.hold=({time,light})=>{
 const press=smooth(time,20.806,21.277)*(1-smooth(time,21.335,21.861))
 const push=smooth(time,21.189,21.301)*(1-smooth(time,21.318,21.44))
 env.color.set(['#fcfeff','#fff8ee','#ffefe2'][light]);env.intensity=[1.33,1.21,1.13][light]
 sun.intensity=[1.64,1.19,.94][light]
 sun.position.set([-166,110,-84][light],296,-118)
 field.start(V(23,-6,119))
 const bone=(a,b,r,R,k=3.8,h=1)=>field.capsule(V(...a),V(...b),r,R,k,h)
 const finger=(pts,radii)=>{
  for(let i=1;i<pts.length;i++)bone(pts[i-1],pts[i],radii[i-1],radii[i],i===1?3.74:2.07)
 }
 // Wrap the palm around the lower half and cup the far edge with the fingers.
 bone([-37,-31,164],[-9,-25,125],24,23,4,.71)
 bone([-11,-22,125],[7,-22,95],21,23,6,.74)
 bone([2,-22,104],[32,-23,82],21,18,6,.71)
 bone([5,-25,113],[35,-23,106],21,15,7,.82)
 bone([21,-24,68],[38,-21,90],12,16,6,.73)
 bone([17,-24,77],[44,-22,64],11,10,6,.81)
 finger([[41,-22,66],[65,-20,56],[77.4,-9.63,52],[73.86,1.75,49.34]],[10.42,8.17,7.25,6.61])
 finger([[39,-22,81],[66,-20,75.33],[79.31,-10.33,70.55],[74.58,1.28,68.85]],[11.48,8.62,7.64,7.015])
 finger([[37,-21,96],[63,-22,93],[77.65,-11.23,89.1],[74.74,-.72,86.15]],[10.37,8.41,7.2,6.71])
 finger([[31,-20,107],[56,-21,111],[72.5,-13.81,107],[73.18,-3.27,104.38]],[9.73,7.8,6.68,6.26])
 const x=-7.05+19.45*press,y=7.18+5.33*press-4.38*push,z=70.43-14.56*press
 const B=[-14.15+12.25*press,5.52+8.67*press,92.16-13.54*press]
 const F=[x,y,z]
 finger([[-7,-15,123],[-14.12+3*press,-2.6+6.19*press,108.54-8.97*press],B,F],[16.6,13.33,9.77,8.33])
 field.update()
 render.render(scene,eye)
 return render.domElement.toDataURL('image/png').split(',')[1]
}
