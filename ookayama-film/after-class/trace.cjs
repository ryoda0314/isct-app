const fs=require('fs')
module.exports=async({run,page,wait},job)=>{
 const pose=require('./timeline.cjs').frame(job.time??-2.5)
 await run(async q=>{window.storySec=q.sec;window.storyT=q.time+8.4;await window.pose(q.a,872,.81,256)},pose)
 const hit=await run(async ({picks})=>{
  const m=ref.current.getMap(),gl=m.painter.context.gl
  const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
  const drawCalls=['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced','drawRangeElements']
  const result=[],rgba=new Uint8Array(4),orig={}
  let prev='',N=0,K=0
  const params=k=>gl.getParameter(k)
  const attrib=(pr,i)=>{
    const attr=gl.getActiveAttrib(pr,i)
    const a=gl.getAttribLocation(pr,attr.name)
    const num=k=>gl.getVertexAttrib(a,k)
    return [attr.name,a,num(gl.VERTEX_ATTRIB_ARRAY_SIZE),num(gl.VERTEX_ATTRIB_ARRAY_TYPE),num(gl.VERTEX_ATTRIB_ARRAY_STRIDE),num(gl.VERTEX_ATTRIB_ARRAY_DIVISOR),gl.getVertexAttribOffset(a,gl.VERTEX_ATTRIB_ARRAY_POINTER)]
  }
  for(const method of drawCalls){
    orig[method]=gl[method]
    gl[method]=function(...args){
     const yes=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)===null
     const out=orig[method].call(this,...args)
     if(!yes)return out
     N++
     const read=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)
     if(read)gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null)
     const v=picks.map(([x,y])=>{
      gl.readPixels(Math.round(x*W/1920),Math.round((1080-y)*H/1080),1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
      return Array.from(rgba).join(',')
     }).join(' / ')
     if(read)gl.bindFramebuffer(gl.READ_FRAMEBUFFER,read)
     if(v!==prev){
      const pr=params(gl.CURRENT_PROGRAM),attributes=Array.from({length:params(gl.CURRENT_PROGRAM)?gl.getProgramParameter(pr,gl.ACTIVE_ATTRIBUTES):0},(_,i)=>attrib(pr,i))
      const shaders=gl.getAttachedShaders(pr).map(s=>gl.getShaderSource(s).slice(0,250))
      if(K++<100)result.push({N,method,args,v,attributes,shaders,stack:new Error().stack.split('\n').slice(2,7)})
      prev=v
     }
     return out
    }
  }
  return new Promise(r=>{
    m.once('render',()=>{
      for(const method of drawCalls)gl[method]=orig[method]
      r({N,K,result,matrix:Array.from(film.extrasRef.current.matrix)})
    })
    m.triggerRepaint()
  })
 },{picks:job.trace})
 console.log('draws',hit.N,hit.K)
 fs.writeFileSync('work/'+(job.out||'trace')+'.json',JSON.stringify(hit,null,1))
}
