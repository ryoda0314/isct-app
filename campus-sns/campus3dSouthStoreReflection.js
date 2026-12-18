// A low resolution projection of the store itself. Floor and east glass
// share the opaque triangles, the framebuffer, and a texture unit. No
// CPU readback, photo texture, or additional copy of the vertex buffers.
import { shopBays, shopGlass, storeAngle } from "./campus3dSouthStorePlan.js";
import { compile } from "./campus3dPrograms.js";

const C=Math.cos(storeAngle),S=Math.sin(storeAngle),unit=14;
const VS=`
attribute vec3 a_pos,a_normal;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec2 u_scale;
uniform float u_z;
uniform bool u_glass;
varying vec4 sheen;
void main(){
  vec2 d=vec2(${C},${S});
  vec3 q=a_pos;
  if(u_glass)q.xy+=2.*(${shopGlass}-dot(d,q.xy/u_scale))*u_scale*d;
  else q.z=2.*u_z-q.z;
  gl_Position=u_matrix*vec4(q,1.);
  float id=floor(a_color.a*255.+.5);
  float shell=.74+.092*a_normal.z-.065*a_normal.x;
  float light=id==121. && a_color.r>.98?1.:0.;
  float blocker=id==121.?0.:1.;
  vec3 c=mix(a_color.rgb*shell,vec3(.49,.477,.468),light);
  sheen=vec4(c,u_glass?light:blocker);
}`;
const FS=`
precision mediump float;
varying vec4 sheen;
void main(){gl_FragColor=sheen;}`;

// Chunks are in world coordinates and can be indexed or expanded. The
// runs trim the work to the store's own materials, even on the full map.
// Screws and similar sub-pixel surfaces are below the reflection footprint.
export function shopIndices(data,runs,scale) {
  if(!runs?.families.includes(8))return null;
  const {col,pos,index}=data,k=col.BYTES_PER_ELEMENT===1?1:255;
  const sx=1/scale.e[0],sy=1/scale.n[1],list=[];
  for(let j=0;j<runs.families.length;j++){
    if(runs.families[j]!==8)continue;
    for(let i=j?runs.ends[j-1]:0;i<runs.ends[j];i+=3){
      const a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2;
      const id=Math.round(k*col[a*4+3]),u=3*a,v=3*b,w=3*c;
      if(id>122||(id<115&&id!==110&&id!==109))continue;
      const x=pos[u]*sx,y=pos[u+1]*sy,z=pos[u+2],s=C*x+S*y,t=C*y-S*x;
      if(z<31.968||z>34.71||s<80.36||s>=shopGlass-.009||t< -164.18||t> -150.493)continue;
      if(id!==121){
        const p=(pos[v]-pos[u])*sx,q=(pos[v+1]-pos[u+1])*sy,r=pos[v+2]-z;
        const h=(pos[w]-pos[u])*sx,l=(pos[w+1]-pos[u+1])*sy,m=pos[w+2]-z;
        const X=q*m-r*l,Y=r*h-p*m,Z=p*l-q*h;
        if(X*X+Y*Y+Z*Z<.000014)continue;
      }
      list.push(a,b,c);
    }
  }
  return list.length?new Uint32Array(list):null;
}

export function shopBuffer(gl,data,runs,lite,scale){
  if(lite||!gl.RG8)return null;
  const indices=shopIndices(data,runs,scale);
  if(!indices)return null;
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  return {buffer,count:indices.length};
}

export function shopReflections(gl,scale,bindAttr){
  const sx=scale.e[0],sy=scale.n[1];
  const bays=shopBays.map(pair=>pair.map(t=>[(shopGlass*C-S*t)*sx,(shopGlass*S+C*t)*sy]));
  const width=576,height=352;
  let frame,image,depth,shader,viewport,failed=false,bound=false;
  let cached=null,floor=false,pane=false;
  function remove(){
    if(frame)gl.deleteFramebuffer(frame);
    if(image)gl.deleteTexture(image);
    if(depth)gl.deleteRenderbuffer(depth);
    if(shader)gl.deleteProgram(shader.p);
    frame=image=shader=depth=cached=null;
    floor=pane=bound=false;
  }
  function allocate(){
    shader=compile(gl,VS,FS);
    image=gl.createTexture();frame=gl.createFramebuffer();depth=gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D,image);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height*2,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0);
    const old=gl.getParameter(gl.RENDERBUFFER_BINDING);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height*2);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    gl.bindRenderbuffer(gl.RENDERBUFFER,old);
    gl.bindTexture(gl.TEXTURE_2D,null);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
      failed=true;
      remove();
    }
  }
  function update(plan,M,planes,base,inside){
    floor=pane=false;
    if(failed||!plan?.store||!(base?.shop||inside?.shop)){
      if(frame&&!plan?.store)remove();
      return;
    }
    const glass=bays.some(pair=>planes.every(([a,b,c,d])=>pair.some(([x,y])=>
      a*x+b*y+c*(plan.z+(c>0?2.715:0))+d>=0)));
    if(cached&&cached.base===base&&cached.inside===inside&&cached.z===plan.z&&
      cached.glass===glass&&M.every((v,i)=>v===cached.M[i])){
      floor=true;pane=glass;return;
    }
    viewport=gl.getParameter(gl.VIEWPORT);
    const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING);
    const range=gl.getParameter(gl.DEPTH_RANGE),func=gl.getParameter(gl.DEPTH_FUNC);
    const write=gl.getParameter(gl.DEPTH_WRITEMASK),test=gl.isEnabled(gl.DEPTH_TEST);
    const on=[gl.BLEND,gl.CULL_FACE,gl.SCISSOR_TEST,gl.STENCIL_TEST].filter(k=>gl.isEnabled(k));
    gl.activeTexture(gl.TEXTURE0+unit);
    try{
      if(!frame)allocate();
      if(failed)return;
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
      on.forEach(k=>gl.disable(k));
      gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthRange(0,1);gl.depthFunc(gl.LEQUAL);
      gl.clearBufferfv(gl.COLOR,0,[.09,.094,.112,0]);
      gl.clearBufferfv(gl.DEPTH,0,[1]);
      gl.useProgram(shader.p);
      gl.uniformMatrix4fv(shader.loc("u_matrix"),false,M);
      gl.uniform2f(shader.loc("u_scale"),sx,sy);
      gl.uniform1f(shader.loc("u_z"),plan.z);
      for(const mesh of [base,inside]){
        if(!mesh?.shop)continue;
        const attrs=[bindAttr(shader,"a_pos",mesh.pos,3),bindAttr(shader,"a_normal",mesh.nrm,3),
          bindAttr(shader,"a_color",mesh.col,4)];
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.shop.buffer);
        for(let row=0;row<=(glass?1:0);row++){
          gl.viewport(0,height*row,width,height);
          gl.uniform1i(shader.loc("u_glass"),row);
          gl.drawElements(gl.TRIANGLES,mesh.shop.count,gl.UNSIGNED_INT,0);
        }
        attrs.forEach(a=>gl.disableVertexAttribArray(a));
      }
      floor=true;pane=glass;
      cached={base,inside,z:plan.z,glass,M:M.slice()};
    }finally{
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(...viewport);
      if(!test)gl.disable(gl.DEPTH_TEST);
      gl.depthRange(...range);gl.depthFunc(func);gl.depthMask(write);
      on.forEach(k=>gl.enable(k));
      gl.activeTexture(gl.TEXTURE0);
    }
  }
  function bind({loc},ground=false){
    if(!gl.RG8)return;
    const active=ground?floor:pane;
    if(active){
      // The reading room and the shop occupy disjoint light plans. Reuse
      // the floor's existing reflection sampler on smaller WebGL 2 devices.
      gl.uniform1i(loc(ground?"u_reflection":"u_storeScene"),unit);
      gl.uniform4f(loc("u_storeRect"),viewport[0],viewport[1],1/viewport[2],1/viewport[3]);
      if(!bound){
        gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,image);
        gl.activeTexture(gl.TEXTURE0);bound=true;
      }
    }else{
      gl.uniform4f(loc("u_storeRect"),0,0,0,0);
      if(!ground)gl.uniform1i(loc("u_storeScene"),0);
    }
  }
  function unbind(){
    if(!bound)return;
    gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,null);
    gl.activeTexture(gl.TEXTURE0);bound=false;
  }
  return {remove,update,bind,unbind};
}
