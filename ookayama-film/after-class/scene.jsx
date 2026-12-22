import React from 'react'
import {createRoot} from 'react-dom/client'
import {CampusMap3D} from '../../campus-sns/components/CampusMap3D.jsx'
import {BASEMAP} from '../../campus-sns/campusBasemapData.js'
import {parseFeatures,toXY,toLngLat} from '../../campus-sns/campus3dFeatures.js'
import {eyeCamera} from '../../campus-sns/campus3dWalk.js'
import {setWorldClock} from '../../campus-sns/campus3dClock.js'
import {dem} from '../../campus-sns/campusDem.js'
import {floorG0} from '../../campus-sns/campus3dInterior.js'
import {WALK_VIEWS,walkingLanding} from '../../campus-sns/campus3dScenery.js'
const ref=React.createRef()
const delay=t=>new Promise(r=>setTimeout(r,t))
const timedate=(hour=14,date="2026-04-03")=>setWorldClock({time:Date.parse(date+"T00:00:00+09:00")+Math.round(hour*3600000),speed:0})
async function boot(){
 timedate(8.27)
 const features=parseFeatures(await (await fetch('/map-3d/features.json')).json())
 const ground=(x,y)=>dem.groundAt(toLngLat([x,y]))
 Object.assign(window,{ref,features,toXY,toLngLat,eyeCamera,dem,ground,timedate,WALK_VIEWS,delay,
  stops:()=>{const world=film.worldForView()
   return WALK_VIEWS.filter(v=>v?.walk).map(v=>{
    const [x,y,yaw,pitch,fov]=v.walk
    const floor=features.find(f=>f.id===v.floor)
    const hit=walkingLanding(v,world,film.viewRef.current,f=>floorG0(f,ll=>dem.groundAt(ll)))
    const z=hit?.z??(floor?floorG0(floor,ll=>dem.groundAt(ll))+floor.z+(v.rise||0):ground(x,y))
    return {key:v.id,area:v.parent,name:v.names[0],en:v.names[1],floor:v.floor,host:floor?.host,bridge:v.bridgeId,exact:!!hit,blocked:!!world.blocked(x,y,z),a:[x,y,z+1.605,yaw,pitch,fov]}
   })
  },
  positions:()=>WALK_VIEWS.map(v=>{if(!v.walk)return null;const [x,y,yaw,pitch,fov]=v.walk
  const b=features.find(f=>f.id===v.floor);return [v.id,v.names[0],x,y,(b?floorG0(b,ll=>dem.groundAt(ll))+b.z+(v.rise||0):ground(x,y))+1.62,yaw,pitch,fov,b?.host]})})
 console.log('loaded features',features.length)
 createRoot(document.getElementById('root')).render(<CampusMap3D ref={ref} initialView={{lng:139.684,lat:35.60575,zoom:18,bearing:155,pitch:54}} data={BASEMAP} features={features} accent="#1846e8" dark={false} debug={false} detail={false} trains={true} trainXray={false} lookMode="auto" onLoad={()=>console.log("map loaded")} onError={e=>console.error(String(e))}/>)
}
boot().catch(e=>console.error(e.stack))
window.pose=async ([x,y,z,b,p,f,roll=0,D],settle=0,q=.98,w=0,frame=null)=>{
 const m=ref.current.getMap()
 if(!window.started){
  m.stop();m.setMaxZoom(24);m.setMaxPitch(180);m.setCenterClampedToGround(false)
  m._elevateCameraIfInsideTerrain=()=>({})
  if(m.terrain)m.terrain.depthAtPoint=()=>1
  window.film.sky()
  window.started=true
 }
 if(Math.abs(f-m.transform.fov)>.00001)m.setVerticalFieldOfView(f)
 const cam=eyeCamera({x,y,z},b,p,{height:m.transform.height,fov:f*Math.PI/180}, D||Math.max(9,Math.min(400,(z-30)/Math.max(.1,Math.cos(p*Math.PI/180)))))
 m.jumpTo({...cam,roll})
 if(settle>0) await delay(settle)
 return new Promise((resolve,reject)=>{
  m.once("render",()=>{
    try{
     let cv=m.getCanvas()
     if(w&&w!==cv.width){
      const c=document.createElement("canvas"); c.width=w;c.height=w*9/16
      const ctx=c.getContext("2d");ctx.imageSmoothingQuality="high";ctx.drawImage(cv,0,0,c.width,c.height)
      cv=c
     }
     if(frame){
      cv.toBlob(async blob=>{
       try{
         const result=await fetch('/take/'+frame,{method:'POST',body:blob})
         if(!result.ok)throw Error('capture failed')
         resolve(Array.from(window.film.extrasRef.current.matrix))
        }catch(err){reject(err)}
       },'image/jpeg',q)
     }else resolve(cv.toDataURL("image/jpeg",q).split(",")[1])
    }catch(e){reject(e)}
  })
  m.triggerRepaint()
 })
}

