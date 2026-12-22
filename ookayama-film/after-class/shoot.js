// Send only the final, shaded colour buffer across the local socket.
window.storyFrame=async (spec)=>{
 const before=performance.now(), stamp=()=>{if(filename==='bench')window.tt?.push(Math.round(performance.now()-before))}
 const {a,sec,time,glass,w,hold,tag,filename,quality}=spec
 const [x,y,z,b,p,f,roll=0,D]=a
 const m=ref.current.getMap()
 // Render time is unrelated to the movement of the steps. Advance them by 1/FPS only.
 window.storyT=(time??0)+8.4
 window.escTime=null
 if(!window.started)await pose(a,380,.8,252)
 // The walking map hides DEM tile skirts and the fill-extrusion bases inside
 // closed underground floors. Our camera bypasses the app's walking tick.
 const underground=spec.id==='offTheTrain'||spec.below
 if(underground&&!window.buriedShot){
   window.buriedShot={terrain:m.getTerrain(),buildings:m.getLayer('cb-buildings')?m.getLayoutProperty('cb-buildings','visibility')||'visible':null}
   if(m.terrain)m.setTerrain(null)
   if(window.buriedShot.buildings)m.setLayoutProperty('cb-buildings','visibility','none')
 }else if(!underground&&window.buriedShot){
   const {terrain,buildings}=window.buriedShot
   if(terrain){m.setTerrain(terrain);if(m.terrain)m.terrain.depthAtPoint=()=>1}
   if(buildings)m.setLayoutProperty('cb-buildings','visibility',buildings)
   window.buriedShot=null
 }
 if(underground&&m.terrain)throw Error('Tile skirts visible below ground')
 window.storySec=sec??null
 const doors=film.doorsRef.current
 if(spec.approach){
  let dirty=false
  for(let [i,d] of doors.list.entries()){
   const dx=x-(d.a[0]+d.b[0])/2,dy=y-(d.a[1]+d.b[1])/2
   const dist=Math.hypot(dx,dy)
   let v=0
   if(d.gate){
     // Card is presented to the reader of the selected lane. Use the actual app opening code.
     if(d.gate.card==='ic' && Math.hypot(d.gate.m[0]-187.45,d.gate.m[1]-292.46)<.15 && (spec.tap??0)>0){
       d.until=performance.now()+4500
       const op=[0]
       film.stepDoors([d],op,{x:spec.origin[0],y:spec.origin[1],z:z-1.62},spec.tap)
       v=op[0]
     }else if(d.gate.card==='student'&&spec.pass&&Math.hypot(d.gate.m[0]-spec.pass.xy[0],d.gate.m[1]-spec.pass.xy[1],d.gate.zf-spec.pass.xy[2])<.092){
       // Use the library's own readers and sliding panels. Rebuild each
       // instant from the contact time, including while a DEM tile loads.
       const elapsed=spec.pass.elapsed,hold=spec.pass.hold??4.2,open=elapsed<hold
       d.until=open?performance.now()+4500:0
       const op=[open?0:1]
       film.stepDoors([d],op,{x,y,z:z-1.605},open?elapsed:elapsed-hold)
       v=op[0]
     }else d.until=0
   }else if(z-.3>d.z0&&z-1.6<d.z1&&dist<2.65){
     const range=2.5
     const u=Math.max(0,Math.min(1,(range-dist)/1.34))
     v=u*u*(3-2*u)
   }
   if(doors.open[i]!==v){doors.open[i]=v;dirty=true}
  }
  if(dirty)doors.dirty=true
 }else if(doors.open.some(Boolean)){doors.open.fill(0);doors.dirty=true}
 if(Math.abs(f-m.transform.fov)>.00001)m.setVerticalFieldOfView(f)
 // A distant map centre puts the near clip plane behind the first jamb.
 // Use the app's walking distance for the two narrow entrances to Honkan.
 const passage=spec.id==='door'||spec.id==='hallway'
 const distance=passage?8:D??Math.max(8,Math.min(400,(z-30)/Math.max(.1,Math.cos(p*Math.PI/180))))
 const cam=eyeCamera({x,y,z},b,p,{height:m.transform.height,fov:f*Math.PI/180},distance)
 m.jumpTo({...cam,roll})
 stamp();if(hold)await delay(hold)
 return new Promise((resolve,reject)=>{
  m.once('render',()=>{
   try{
    if(spec.lock){
      const f=film.extrasRef.current,A=f?.filmAssets
      if(!A||A.failed.length||!A.books||!A.market||!A.plaza||!A.geometry.mesh||!A.geometry.floors||A.stamps<spec.lock.stamps||film.insideHosts.current?.size!==spec.lock.hosts||film.viewRef.current.filter(q=>q.type==="floor").length!==228)throw Error('Incomplete map at '+spec.id)
      if(A.compiled!==18||A.ready||A.waiting.length||f.materialsPending||film.meshSeqRef.current!==film.meshShownRef.current||film.insideSeqRef.current!==film.insideShownRef.current||!m.areTilesLoaded()){resolve('pending');return}
      if(m.painter.context.gl.isContextLost())throw Error('Map lost its WebGL context')
    }
    if((spec.id==='offTheTrain'||spec.id==='upstairs') && window.escTime!==window.storyT)throw Error('Missing/suspended escalator at '+time+'s')
    stamp();if(glass)window.expose({...glass,time},a)
    stamp();let cv=m.getCanvas()
    const matrix=Array.from(film.extrasRef.current.matrix)
    if(spec.stack){
      cv=window.exposureSample(cv,...spec.stack)
      if(!cv){resolve(matrix);return}
    }
    if(w&&w!==cv.width){
      const v=window.storyCanvas||(window.storyCanvas=document.createElement('canvas'))
      if(v.width!==w){v.width=w;v.height=Math.round(w*9/16)}
      const pen=v.getContext('2d',{alpha:false});pen.imageSmoothingQuality="high";pen.drawImage(cv,0,0,v.width,v.height)
      cv=v
    }
    if(!filename){resolve(cv.toDataURL('image/jpeg',quality??.954).slice(23));return}
    const send=async blob=>{
     try{
      stamp();if(!blob)throw Error("empty frame")
      const result=await fetch('/take/'+filename,{method:'POST',body:blob})
      if(!result.ok)throw Error('capture failed')
      resolve(matrix)
     }catch(err){reject(err)}
    }
    if(!spec.encoder||spec.encoder==='data'){
      const str=cv.toDataURL('image/jpeg',quality??.986).slice(23)
      const v=Uint8Array.fromBase64(str)
      send(v)
    }else if(spec.encoder==='native')cv.toBlob(send,'image/jpeg',quality??.986)
    else {
      const store=window.filmEncoder||=new OffscreenCanvas(cv.width,cv.height)
      if(store.width!==cv.width||store.height!==cv.height){store.width=cv.width;store.height=cv.height}
      const ctx=store.getContext('2d',{alpha:false,willReadFrequently:true})
      ctx.drawImage(cv,0,0)
      store.convertToBlob({type:'image/jpeg',quality:quality??.986}).then(send,reject)
    }
   }catch(err){reject(err)}
  })
  m.triggerRepaint()
 })
}
