// Submit both shaders and the link before asking for a status. Querying
// COMPILE_STATUS on a freshly submitted shader synchronises with the driver.
// The sky and shop programs can also run while the mesh worker is busy.
export function linkProgram(gl, vs, fs) {
  const asyncLink=gl.getExtension?.("KHR_parallel_shader_compile");
  let p=gl.createProgram();
  const shaders=[];
  function release(){
    for(const shader of shaders)gl.deleteShader(shader);
    shaders.length=0;
  }
  function cancel(){
    release();
    if(p)gl.deleteProgram(p);
    p=null;
  }
  try{
    for(const [kind,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const s=gl.createShader(kind);
      shaders.push(s);
      gl.shaderSource(s,source);
      gl.compileShader(s);
      gl.attachShader(p,s);
    }
    gl.linkProgram(p);
  }catch(error){cancel();throw error;}
  function finish(){
    if(!p)throw new Error("WebGL program already released");
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
      const log=shaders.map(s=>gl.getShaderInfoLog(s)).filter(Boolean);
      const reason=gl.getProgramInfoLog(p);
      cancel();
      throw new Error(log.join("\n")||reason||"WebGL program link failed");
    }
    release();
    const program=p;
    p=null;
    const cache=read=>{
      const dict=new Map();
      return name=>{
        if(!dict.has(name))dict.set(name,read.call(gl,program,name));
        return dict.get(name);
      };
    };
    return {p:program,loc:cache(gl.getUniformLocation),att:cache(gl.getAttribLocation)};
  }
  return {finish,cancel,ready:()=>!!p&&(!asyncLink||gl.getProgramParameter(p,asyncLink.COMPLETION_STATUS_KHR))};
}
export function compile(gl,vs,fs){
  return linkProgram(gl,vs,fs).finish();
}
