(()=>{
 if(window.closeSensor)window.closeSensor()
 const active=new Map(),link=URL.createObjectURL(new Blob([__worker__],{type:'text/javascript'}))
 const thread=new Worker(link)
 URL.revokeObjectURL(link)
 let count=0,failed=''
 const fail=message=>{
  failed=message||'Sensor failed'
  for(const {resolve} of active.values())resolve(failed)
  active.clear()
 }
 thread.onerror=e=>fail(e.message||'Sensor error')
 thread.onmessage=e=>{
   const {no,result}=e.data
   if(!active.has(no))return fail('Duplicate capture')
   active.get(no).resolve(result)
   active.delete(no)
 }
 window.queueSensor=(cv,url,quality)=>new Promise(resolve=>{
  if(failed)return resolve(failed)
  const no=count++
  active.set(no,{resolve})
  createImageBitmap(cv).then(image=>{
   if(!active.has(no)){image.close();return}
   thread.postMessage({image,url,no,quality},[image])
  }).catch(e=>fail(e.message))
  // A busy graphics driver can defer all in-flight readbacks. The
  // exposure clock is fixed, so a late frame should keep its slot.
  setTimeout(()=>{if(active.has(no))fail('Sensor timeout')},60000)
 })
 window.closeSensor=()=>{thread.terminate();fail('Closed');window.queueSensor=window.closeSensor=null}
})()
