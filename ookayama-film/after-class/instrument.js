// Concert inserts. 1:1 construction of the instrument touched by the walker, in millimetres.
import * as T from 'three'
import {lacquer} from './lacquer.js'
import {pedalUnit} from './damper.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export function instrument(stage,action){
 const steel=(c,r=.42,m=.05)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m})
 const ebony=steel('#16161d',.24,.15), lip=steel('#29242b',.32,.09),red=steel('#922938',.91),dark=steel('#100e14',.8),brass=steel('#d5ac63',.22,.42)
 const black=steel('#1c1c23',.3,.06),matteside=steel('#ded5c0',.42),resin=steel('#f4f1e5',.36)
 const kbd=new T.Group();stage.add(kbd)
 const rounded=new Map()
 function box(x,y,z,w,h,d,mat=ebony,bevel=0,parent=stage){
  const k=[w,h,d,bevel].join(',')
  if(!rounded.has(k))rounded.set(k,bevel?new RoundedBoxGeometry(w,h,d,2,bevel):new T.BoxGeometry(w,h,d))
  const obj=new T.Mesh(rounded.get(k),mat);obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;parent.add(obj)
  return obj
 }
 box(0,545,-135,1480,1022,236,ebony,7)
 box(0,1106,-100,1482,162,266,ebony,5)
 box(0,365,-46,1411,610,121,ebony,4)
 box(0,667,123,1436,85,305,ebony,6)
 box(0,700,276,1402,18,8,lip,3)
 box(0,703,169,1270,18,209,dark,2)
 box(0,787,94,1413,23,24,ebony,4)
 box(0,816,63,1414,66,26,ebony,4).rotation.x=-.664
 box(0,866,15,1519,16,72,lip,3)
 box(0,781.6,106,1418,4,5,brass,2)
 box(0,738,105.5,1241,22,19,red,.7)
 // Open lid and inlaid brass rail. Old-fashioned dark felt behind the sharps.
 box(0,878,79.5,1420,187,23,ebony,2.6).rotation.x=-.109
 box(0,967,66.5,1425,12,37,lip,3)
 box(0,947,86,1419,2.15,6,brass,.9)
 box(0,770,99,1423,20,13,ebony,.6)
 for(let s of [-1,1]){
  box(s*668,735,177,101,72,203,ebony,3.6)
  box(s*729,443,15,42,771,211,ebony,3.2)
  box(s*705,334,199,37,615,51,ebony,4.9)
  box(s*710,789,81,45,92,102,ebony,6)
 }
 // The honey-coloured planks seen under the keybed.
 const wood=['#beaa90','#baa88d','#bda98f','#c7b098','#c3af92','#c6b094','#bcaa86'].map(t=>steel(t,.92))
 box(0,-15,-410,4000,27,4500,dark)
 for(let i=-12;i<=12;i++)box(i*161,-8.6,-410,160,17.1,4400,wood[(i+17)%7],.41)
 const pedals=pedalUnit(stage,box,brass,action)

 const pieces=[]
 for(let n=21;n<=108;n++){
  const key=action.keys[n],x=key.x,k=new T.Group()
  k.position.set(x,738,0)
  kbd.add(k);pieces.push([n,k])
  if(!key.black){
   const w=1231/52-1.22
   const a=action.keys[n-1]?.black?6.48:0,b=action.keys[n+1]?.black?6.48:0
   // The top of a natural runs continuously from its round lip into its narrow tail.
   const shape=new T.Shape()
   const left=-w/2,right=w/2
   shape.moveTo(left,-273.4);shape.lineTo(right,-273.4)
   shape.lineTo(right,-216);shape.lineTo(right-b,-216);shape.lineTo(right-b,-113.7)
   shape.lineTo(left+a,-113.7);shape.lineTo(left+a,-216);shape.lineTo(left,-216);shape.closePath()
   const top=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:5.92,bevelThickness:.29,bevelSize:.26,bevelSegments:3}),resin)
   top.rotation.x=-Math.PI/2;top.position.y=-6.21;top.castShadow=top.receiveShadow=true;k.add(top)
   box(0,-14.5,193.5,w,17.72,154.18,matteside,.56,k)
   box(0,-14.65,270.83,w,17.72,2.74,resin,.52,k)
  }else{
   box(0,1,159.27,12.74,17.32,111.42,dark,.82,k)
   box(0,11.04,159.87,12.24,7.36,109.61,black,1.29,k)
  }
 }
 // Both the reflected view and the principal view see this exact key dip.
 const panel=lacquer(stage)
 const render=t=>{
  pedals(t)
  for(const [n,k] of pieces)k.rotation.x=action.depression(n,t)
 }
 render.panel=panel
 return render
}
