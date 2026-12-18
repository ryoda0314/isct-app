// The directional depth map uses the existing packed positions. It costs no
// additional mesh memory and is redrawn only when the shape or sun changes.
// Terrain is draped by MapLibre; its tile renderer uses the same sunFrame.
import { lightMatrix } from "./campus3dSun.js";
import { drawSurface } from "./campus3dIndex.js";

const VS = `#version 300 es
uniform mat4 u_shadow;
in vec3 a_pos;
void main(){
  vec4 p=u_shadow*vec4(a_pos,1.);
  gl_Position=vec4(p.xyz*2.-1.,1.);
}`;
const FS = `#version 300 es
precision mediump float;
out vec4 color;
void main(){color=vec4(1.);}`;

export function createShadowMap(gl, compile, lite, kx, ky) {
  // Devices short on memory still get the projected terrain + tree shade.
  if (!gl.drawBuffers || lite || gl.getParameter(gl.MAX_TEXTURE_SIZE)<2048) return null;
  const size = Math.min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const fbo = gl.createFramebuffer(), texture=gl.createTexture();
  let program, matrix, key="", allocated=0;
  if(!fbo || !texture) { remove(); return null; }

  function remove() {
    if (program) gl.deleteProgram(program.p);
    if (texture) gl.deleteTexture(texture);
    if (fbo) gl.deleteFramebuffer(fbo);
  }

  function allocate(n) {
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT16,n,n,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_SHORT,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texture,0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    allocated=ok?n:0;
    return ok;
  }

  const prev=gl.getParameter(gl.FRAMEBUFFER_BINDING), prevTex=gl.getParameter(gl.TEXTURE_BINDING_2D);
  try {
    program=compile(gl,VS,FS);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    // Delay the full allocation until the first sunlit frame.
    if (!allocate(1)) {remove();return null;}
  } catch(e) {
    remove();
    console.warn("[3D map] shadows",e.message);
    return null;
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER,prev);
    gl.bindTexture(gl.TEXTURE_2D,prevTex);
  }

  function update(frame,meshes) {
    if(!frame?.strength || frame.key===key) return;
    const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING), vp=gl.getParameter(gl.VIEWPORT);
    const blend=gl.isEnabled(gl.BLEND), depth=gl.isEnabled(gl.DEPTH_TEST), scissor=gl.isEnabled(gl.SCISSOR_TEST);
    const cull=gl.isEnabled(gl.CULL_FACE), func=gl.getParameter(gl.DEPTH_FUNC), mask=gl.getParameter(gl.DEPTH_WRITEMASK);
    const range=gl.getParameter(gl.DEPTH_RANGE), depthValue=gl.getParameter(gl.DEPTH_CLEAR_VALUE);
    const oldVAO=gl.getParameter(gl.VERTEX_ARRAY_BINDING), vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    try {
      gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
      if (allocated!==size) {
        const old=gl.getParameter(gl.TEXTURE_BINDING_2D);
        gl.bindTexture(gl.TEXTURE_2D,texture);
        if (!allocate(size)) {
          allocate(1); key=frame.key;
          gl.bindTexture(gl.TEXTURE_2D,old);
          return;
        }
        gl.bindTexture(gl.TEXTURE_2D,old);
      }
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.depthRange(0,1);
      gl.depthFunc(gl.LESS);
      gl.clearDepth(1);
      gl.viewport(0,0,size,size);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program.p);
      const attr=program.att("a_pos");
      matrix=lightMatrix(frame,kx,ky);
      gl.uniformMatrix4fv(program.loc("u_shadow"),false,matrix);
      gl.enableVertexAttribArray(attr);
      for(const b of meshes) {
        if(!b?.count) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER,b.pos);
        if (b.index) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.index);
        gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0);
        // Omit isolated runs of interior detail; adjacent cells coalesce.
        if (!b.ch) {drawSurface(gl,b,0,b.count);continue;}
        const {n,start,ends}=b.ch;
        let first=-1, end=0;
        for(let i=0;i<n;i++) {
          const a=start[i], c=ends[i*4+2];
          if(c<=a) continue;
          if(first<0) first=a;
          else if(a-end>3000) {drawSurface(gl,b,first,end-first);first=a;}
          end=c;
        }
        if(first>=0) drawSurface(gl,b,first,end-first);
      }
      key=frame.key;
    } finally {
      gl.bindVertexArray(oldVAO);
      gl.deleteVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.viewport(...vp);
      if(blend) gl.enable(gl.BLEND);
      if(scissor) gl.enable(gl.SCISSOR_TEST);
      if(cull) gl.enable(gl.CULL_FACE);
      if(!depth) gl.disable(gl.DEPTH_TEST);
      gl.depthFunc(func);
      gl.depthRange(...range);
      gl.clearDepth(depthValue);
      gl.depthMask(mask);
    }
  }
  function bind(prog,frame) {
    gl.uniform1i(prog.loc("u_sunDepth"), 3);
    if(matrix) gl.uniformMatrix4fv(prog.loc("u_shadow"),false,matrix);
    gl.uniform2f(prog.loc("u_shadowK"), (matrix && allocated===size)?(frame?.strength||0):0, 1/size);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.activeTexture(gl.TEXTURE0);
  }
  return {update,bind,remove, invalidate(){key="";}, unbind(){
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.activeTexture(gl.TEXTURE0);
  }};
}
