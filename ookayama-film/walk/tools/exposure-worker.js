// Decouple encoding the camera sensor from painting the following frame.
// Keep one immutable ImageBitmap per timestamp. The OffscreenCanvas belongs
// to the worker, so JPEG compression does not wait for a page idle callback.
let store,pen,chain=Promise.resolve()
async function encode({image,url,no,quality}){
 try{
  if(!store||store.width!==image.width||store.height!==image.height){
   store=new OffscreenCanvas(image.width,image.height)
   pen=store.getContext('bitmaprenderer',{alpha:false})
  }
  pen.transferFromImageBitmap(image)
  const data=await store.convertToBlob({type:'image/jpeg',quality})
  const result=await fetch(url,{method:'POST',body:await data.arrayBuffer(),cache:'no-store'})
  postMessage({no,result:result.ok?true:String(result.status)})
 }catch(e){postMessage({no,result:e.message})}
 finally{image.close()}
}
onmessage=e=>{chain=chain.then(()=>encode(e.data))}
