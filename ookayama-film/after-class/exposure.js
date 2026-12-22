// Accumulate actual 3D camera samples into one shutter exposure in linear light.
// Keep it in an independent WebGL context so the map never inherits lens state.
(()=>{
 function build(width,height){
   const output=document.createElement('canvas')
   output.width=width;output.height=height
   const gl=output.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
   if(!gl.getExtension('EXT_color_buffer_float'))throw Error('Missing HDR accumulation buffer')
   function program(src){
    const pg=gl.createProgram()
    for(const [type,shader] of [[gl.VERTEX_SHADER,`#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`],[gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D plate;
    uniform float gain;
    out vec4 ink;
    void main(){`+src+'}']]){
     const s=gl.createShader(type);gl.shaderSource(s,shader);gl.compileShader(s)
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
     gl.attachShader(pg,s);gl.deleteShader(s)
    }
    gl.linkProgram(pg)
    if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg))
    return pg
   }
   const add=program('ink=vec4(pow(texture(plate,uv).rgb,vec3(2.2)),1.);')
   const resolve=program('ink=vec4(pow(texture(plate,uv).rgb*gain,vec3(1./2.2)),1.);')
   gl.activeTexture(gl.TEXTURE0)
   const setup=type=>{
     const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
     gl.texStorage2D(gl.TEXTURE_2D,1,type,width,height)
     for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST)
     return tex
   }
   const raw=setup(gl.RGBA8),sum=setup(gl.RGBA16F)
   const fb=gl.createFramebuffer()
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,sum,0)
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('accumulation failed')
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.viewport(0,0,width,height)
   return {width,height,show(source,index,count){
     gl.bindTexture(gl.TEXTURE_2D,raw)
     gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source)
     gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.useProgram(add)
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
     if(!index){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
     gl.drawArrays(gl.TRIANGLES,0,3)
     if(index+1<count)return null
     gl.disable(gl.BLEND)
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(resolve)
     gl.uniform1f(gl.getUniformLocation(resolve,'gain'),1/count)
     gl.bindTexture(gl.TEXTURE_2D,sum)
     gl.drawArrays(gl.TRIANGLES,0,3)
     const err=gl.getError()
     if(err!==gl.NO_ERROR)throw Error('shutter pass '+err)
     return output
   }}
 }
 let cache
 window.exposureSample=(source,index,count)=>{
  if(!cache||cache.width!==source.width||cache.height!==source.height)cache=build(source.width,source.height)
  return cache.show(source,index,count)
 }
})()

