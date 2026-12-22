import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {VRMLoaderPlugin} from '@pixiv/three-vrm'
import {lightPigments} from '@model/toon'
import {prepareHood87,setHood87} from '@model/hood87'
window.initActor=async w=>{
 const loader=new GLTFLoader().register(parser=>new VRMLoaderPlugin(parser))
 const gltf=await loader.loadAsync('/model.vrm')
 const vrm=gltf.userData.vrm
 const world=new T.Scene(),eye=new T.PerspectiveCamera(42,16/9,.025,100)
 const gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 gl.setSize(w,Math.round(w*9/16));gl.setClearColor(0,0)
 gl.outputColorSpace=T.SRGBColorSpace
 const a=vrm.scene
 a.traverse(o=>{o.frustumCulled=false})
 await prepareHood87(gltf)
 setHood87(vrm,false)
 lightPigments(vrm)
 world.add(a)
 const key=new T.DirectionalLight('#fff0e2',2.23),fill=new T.HemisphereLight('#fffef5','#bea68d',1.15),edge=new T.DirectionalLight('#ffe0cb',1.11)
 key.position.set(-1,3,2);edge.position.set(1,2,-3)
 world.add(key,edge,fill)
 const bone=name=>vrm.humanoid.getNormalizedBoneNode(name)
 const loc=name=>bone(name)?.getWorldPosition(new T.Vector3()).toArray().map(x=>+x.toFixed(5))
 const state={T,gl,w,h:gl.domElement.height,world,eye,vrm,a,key,fill,edge,bone,loc,hood:up=>setHood87(vrm,up)}
 const out=document.createElement('canvas'),d=out.getContext('2d',{alpha:false})
 out.width=w;out.height=gl.domElement.height
 Object.assign(state,{d,out})
 window.unit=state
 vrm.update(0)
 return {model:vrm.meta.name,joints:Object.fromEntries('hips spine chest upperChest neck head leftEye leftShoulder leftUpperArm leftLowerArm leftHand leftIndexProximal leftUpperLeg leftLowerLeg leftFoot'.split(' ').map(n=>[n,loc(n)])),render:gl.capabilities.maxTextures}
}
