// Row-predicted, planar visibility and light fields shared by the indoor
// passes. A page has either one scalar channel or two independent ones.
// Keep the WebGL state of the rest of MapLibre intact on upload and exit.
export function unpackLightPages(bytes,pages,lite=false) {
  const divisor=lite?2:1;
  const length=pages.reduce((sum,[x,y,n])=>sum+n*x*y,0)/(divisor*divisor);
  if(bytes.length!==length)throw new Error("Incomplete indoor light data");
  let start=0;
  return pages.map(([width,height,components])=>{
    const w=width/divisor,h=height/divisor,area=w*h;
    const data=new Uint8Array(area*components);
    for(let k=0;k<components;k++){
      for(let row=0;row<h;row++){
        let value=0;
        for(let i=row*w;i<(row+1)*w;i++){
          value=(value+bytes[start++])&255;
          data[i*components+k]=value;
        }
      }
    }
    return {w,h,data,components};
  });
}

export function lightAtlas(gl,{unit,lite,name,pages,repaint}) {
  const url="/map-3d/"+name+"-"+(lite?"lite":"detail")+".bin";
  let textures=null,loading=null,ready=null,nextTry=0;
  function unload(){
    if(loading)loading.abort();
    loading=null;
    ready=null;
    if(textures)for(const t of textures)gl.deleteTexture(t);
    textures=null;
  }
  function request(){
    if(!gl.RG8 || typeof DecompressionStream==="undefined" || performance.now()<nextTry)return;
    const control=new AbortController();
    loading=control;
    fetch(url,{signal:control.signal})
      .then(async res=>{
        if(!res.ok || !res.body)throw Error("Missing light map");
        const stream=res.body.pipeThrough(new DecompressionStream("gzip"));
        return new Uint8Array(await new Response(stream).arrayBuffer());
      }).then(bytes=>{
        if(loading!==control)return;
        ready=unpackLightPages(bytes,pages,lite);
        repaint();
      }).catch(()=>{
        if(loading===control)nextTry=performance.now()+60000;
      }).finally(()=>{if(loading===control)loading=null;});
  }
  const bindTexture=(i,t)=>{
    gl.activeTexture(gl.TEXTURE0+unit+i);
    gl.bindTexture(gl.TEXTURE_2D,t);
  };
  function upload(){
    const pre=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
    const alignment=gl.getParameter(gl.UNPACK_ALIGNMENT);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    textures=ready.map(({w,h,data,components},i)=>{
      const t=gl.createTexture();
      bindTexture(i,t);
      gl.texImage2D(gl.TEXTURE_2D,0,components===1?gl.R8:gl.RG8,w,h,0,components===1?gl.RED:gl.RG,gl.UNSIGNED_BYTE,data);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      return t;
    });
    ready=null;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,alignment);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);
  }
  return {
    update(near,keep) {
      if(!keep){unload();return false;}
      if(ready)upload();
      else if(textures)textures.forEach((t,i)=>bindTexture(i,t));
      else if(near && !loading)request();
      if(textures)gl.activeTexture(gl.TEXTURE0);
      return !!textures;
    },
    unbind(){
      if(!textures)return;
      textures.forEach((_,i)=>bindTexture(i,null));
      gl.activeTexture(gl.TEXTURE0);
    },
    remove:unload,
  };
}
