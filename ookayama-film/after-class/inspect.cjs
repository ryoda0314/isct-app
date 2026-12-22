const fs=require("fs")
module.exports=async({run,page,shoot,wait},j)=>{
 const info=await run(async(a)=>{
  const m=ref.current.getMap()
  await window.pose(a,720,.85,512)
  const gl=m.painter.context.gl
  const tags=['SAMPLES','DEPTH_BITS','STENCIL_BITS','DRAW_FRAMEBUFFER_BINDING','DEPTH_FUNC','DEPTH_RANGE','DEPTH_WRITEMASK','VIEWPORT']
  const result={ctx:gl.getContextAttributes(),mat:Array.from(film.extrasRef.current.matrix),params:Object.fromEntries(tags.map(k=>[k,gl.getParameter(gl[k])])),keys:Object.keys(m.transform),errors:gl.getError(),width:gl.drawingBufferWidth,height:gl.drawingBufferHeight}
  return new Promise(r=>{
   m.once('render',()=>{
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const saveTex=gl.getParameter(gl.TEXTURE_BINDING_2D),saveFb=gl.getParameter(gl.FRAMEBUFFER_BINDING)
    result.depth=gl.getParameter(gl.DEPTH_BITS)
    result.stencil=gl.getParameter(gl.STENCIL_BITS)
    const fb=gl.createFramebuffer(),d=gl.createTexture(),cs=gl.createTexture()
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb)
    gl.bindTexture(gl.TEXTURE_2D,d);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH24_STENCIL8,w,h)
    gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.TEXTURE_2D,d,0)
    gl.bindTexture(gl.TEXTURE_2D,cs);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h)
    gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,cs,0)
    result.fb=gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)
    result.err1=gl.getError()
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT,gl.NEAREST)
    result.err2=gl.getError()
    gl.bindFramebuffer(gl.FRAMEBUFFER,saveFb);gl.bindTexture(gl.TEXTURE_2D,saveTex)
    gl.deleteFramebuffer(fb);gl.deleteTexture(d);gl.deleteTexture(cs)
    r(result)
   });m.triggerRepaint()
  })
 },j.inspect)
 console.log(JSON.stringify(info));fs.writeFileSync('work/gl.json',JSON.stringify(info))
}
