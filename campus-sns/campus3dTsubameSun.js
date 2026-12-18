// The campus depth buffer covers over a kilometre. At walking distance
// the narrow gaps between the metal slats and the shadows of 22 mm legs
// need a finer projection. Reuse the existing furniture vertex/index
// buffers. Redraw only on a changed solar angle or replacement mesh.
import { drawSurface } from "./campus3dIndex.js";
import { compile } from "./campus3dPrograms.js";
import { LEVEL } from "./campus3dTsubameDatum.js";
import { angle } from "./campus3dTsubameGrid.js";

const c=Math.cos(angle),s=Math.sin(angle);
const size=1536;
const VS=`
attribute vec3 a_pos;
uniform vec2 u_scale;
uniform vec2 u_direction;
void main(){
  vec2 q=a_pos.xy/u_scale+vec2(75.,-160.);
  vec2 st=mat2(${c},${-s},${s},${c})*q;
  float h=a_pos.z-${LEVEL};
  gl_Position=vec4((st-u_direction*h-vec2(47.,3.))/16.,.75-h*.25,1.);
  // The continuous canopy is handled analytically by w5Sunlight.
  // Exclude fascia and lamp trim so they cannot draw a second line.
  if(h>2.89 && st.x>43.30)gl_Position.z=-1.1;
}`;
const FS=`precision mediump float;
void main(){gl_FragColor=vec4(1.);}`;

export function deckSun(gl,perM,lite){
  let image=null,frame=null,program=null,key,main,inside,failed=false;
  let enabled=false,used=false;
  function release(){
    if(image)gl.deleteTexture(image);
    if(frame)gl.deleteFramebuffer(frame);
    if(program)gl.deleteProgram(program.p);
    key=main=inside=program=frame=image=null;
    enabled=false;
  }
  function create(){
    program=compile(gl,VS,FS);
    frame=gl.createFramebuffer();
    image=gl.createTexture();
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
    gl.bindTexture(gl.TEXTURE_2D,image);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT16,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_SHORT,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,image,0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
      failed=true;
      release();
    }
  }
  function cast(b) {
    if(!b?.runs)return;
    const {families,ends}=b.runs;
    const attr=program.att("a_pos");
    gl.enableVertexAttribArray(attr);
    gl.bindBuffer(gl.ARRAY_BUFFER,b.pos);
    if(b.index)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.index);
    gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0);
    let start=-1,end=0;
    for(let i=0;i<families.length;i++){
      if(families[i]!==7)continue;
      const a=i?ends[i-1]:0;
      if(start<0)start=a;
      else if(a-end>800){drawSurface(gl,b,start,end-start);start=a;}
      end=ends[i];
    }
    if(start>=0)drawSurface(gl,b,start,end-start);
  }
  function update(eye,sun,mesh,interior) {
    enabled=false;
    if(!gl.RG8 || lite || failed)return;
    const d=eye?Math.max(32-eye[0],eye[0]-64,Math.abs(eye[1]-3)-16,Math.abs(eye[2]-1)*2):Infinity;
    if(d>18 || !sun?.strength){
      if(image && (d>31 || !sun?.strength))release();
      return;
    }
    if(key===sun.key && main===mesh && inside===interior){enabled=true;return;}
    if(!mesh?.runs?.families.includes(7) && !interior?.runs?.families.includes(7))return;
    const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT);
    const depth=gl.isEnabled(gl.DEPTH_TEST),func=gl.getParameter(gl.DEPTH_FUNC);
    const range=gl.getParameter(gl.DEPTH_RANGE),mask=gl.getParameter(gl.DEPTH_WRITEMASK);
    const on=[gl.CULL_FACE,gl.SCISSOR_TEST,gl.STENCIL_TEST].filter(k=>gl.isEnabled(k));
    const old=gl.getParameter(gl.VERTEX_ARRAY_BINDING),vao=gl.createVertexArray();
    const attr=gl.getParameter(gl.ARRAY_BUFFER_BINDING);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE3);
    try{
      if(!image)create();
      if(failed)return;
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
      gl.viewport(0,0,size,size);
      on.forEach(k=>gl.disable(k));
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.depthRange(0,1);
      gl.depthMask(true);
      gl.clearBufferfv(gl.DEPTH,0,[1]);
      gl.useProgram(program.p);
      gl.uniform2f(program.loc("u_scale"),perM.e[0],perM.n[1]);
      gl.uniform2f(program.loc("u_direction"),-sun.dx*c-sun.dy*s,sun.dx*s-sun.dy*c);
      cast(mesh);
      cast(interior);
      enabled=true;main=mesh;inside=interior;key=sun.key;
    }finally{
      gl.bindVertexArray(old);
      gl.deleteVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,attr);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.viewport(...vp);
      if(!depth)gl.disable(gl.DEPTH_TEST);
      gl.depthFunc(func);gl.depthRange(...range);gl.depthMask(mask);
      on.forEach(k=>gl.enable(k));
      gl.activeTexture(gl.TEXTURE0);
    }
  }
  return {
    update,release,
    bind({loc}){
      if(!gl.RG8)return;
      gl.uniform1f(loc("u_w5SunTexel"),enabled?1/size:0);
      gl.uniform1i(loc("u_w5Shade"),enabled?3:0);
      if(!enabled)return;
      // Unit 3 is used by the campus shadow pass. That pass rebinds
      // its comparison texture when returning to an exterior material.
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D,image);
      gl.activeTexture(gl.TEXTURE0);
      used=true;
    },
    unbind(){
      if(!used)return;
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.activeTexture(gl.TEXTURE0);
      used=false;
    },
  };
}
