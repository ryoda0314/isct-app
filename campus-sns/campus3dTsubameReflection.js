// Project the actual room or deck across the north, south and east panes.
// Only the glass pass samples this buffer. The floor uses unit 14 first.
import { angle, east } from "./campus3dTsubameGrid.js";
import { LEVEL, CLEAR } from "./campus3dTsubameDatum.js";
import { south as front, LOW, eastEnd } from "./campus3dTsubameDeck.js";
import { OPAL, LAMP } from "./campus3dTsubameFinish.js";
import { compile } from "./campus3dPrograms.js";

const c=Math.cos(angle),s=Math.sin(angle);
const VS=`
attribute vec3 a_pos,a_normal;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec2 u_scale;
uniform vec4 u_side;
varying vec4 light;
varying float keep;
void main() {
  vec2 n=u_side.zw;
  vec2 q=a_pos.xy/u_scale + vec2(75.,-160.);
  float offset=dot(n,q)-u_side.x;
  keep=offset*u_side.y;
  gl_Position=u_matrix*vec4(a_pos.xy-2.*offset*n*u_scale,a_pos.z,1.);
  float id=floor(255.*a_color.w+.5);
  float on=(id==${OPAL}. || id==${LAMP}.)?1.:0.;
  float dir=.70+.14*a_normal.z+.04*a_normal.y-.072*a_normal.x;
  float t=dot(vec2(${-s},${c}),q);
  float beam=1.10-.79*smoothstep(-2.2,4.4,t);
  if(t < ${front-.05} || t>11.41 || dot(vec2(${c},${s}),q)>43.31)beam=1.12;
  light=vec4(a_color.rgb*dir*beam,on);
}`;
const FS=`
precision mediump float;
varying vec4 light;
varying float keep;
void main() {
  if(keep<.15)discard;
  gl_FragColor=light;
}`;

// Build a sparse view of the opaque buffers once. Thin hardware and small
// triangles disappear in the slightly rough pane, the pendants survive.
export function glazingBuffer(gl,data,runs,lite) {
  if(!gl.RG8 || lite || !runs?.families.includes(7))return null;
  const {pos,index,col}=data, keys=[],below=[];
  const k=col.BYTES_PER_ELEMENT===1?1:255;
  for(let j=0;j<runs.families.length;j++) {
    if(runs.families[j]!==7)continue;
    for(let i=j?runs.ends[j-1]:0;i<runs.ends[j];i+=3) {
      const a=index?index[i]:i,b=index?index[i+1]:i+1,d=index?index[i+2]:i+2;
      const tag=Math.round(col[4*a+3]*k);
      const low=pos[3*a+2]<LEVEL+LOW-.06;
      if(low && (pos[3*a+2]<28.48 || pos[3*a+2]>33.11))continue;
      if(tag!==OPAL && tag!==LAMP) {
        const u=3*a,v=3*b,w=3*d;
        const dx=31.074*(pos[v]-pos[u]),dy=30.97*(pos[v+1]-pos[u+1]),dz=pos[v+2]-pos[u+2];
        const ex=31.074*(pos[w]-pos[u]),ey=30.97*(pos[w+1]-pos[u+1]),ez=pos[w+2]-pos[u+2];
        const x=dy*ez-dz*ey,y=dz*ex-dx*ez,z=dx*ey-dy*ex;
        if(x*x+y*y+z*z<(low?.000319:.000098))continue;
      }
      (low?below:keys).push(a,b,d);
    }
  }
  if(!(keys.length || below.length))return null;
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
  const all=new Uint32Array(keys.length+below.length);
  all.set(keys);all.set(below,keys.length);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,all,gl.STATIC_DRAW);
  return {buffer,count:keys.length,below:below.length};
}

export function diningMirror(gl,perM,bindAttr) {
  const w=800,h=450,unit=14;
  const sx=perM.e[0],sy=perM.n[1];
  const window=(l,r,t,low,high,row,end=false)=>{
    const ends=[l,r].map(k=>end?east(t,k):east(k,t)).map(([x,y])=>[x*sx,y*sy]);
    return {t,row,end,inView:planes=>planes.every(([a,b,c,d])=>
      ends.some(([x,y])=>a*x+b*y+c*(c<0?low:high)+d>=0))};
  };
  const south=window(-22,eastEnd,front,LEVEL+LOW,LEVEL+CLEAR,0);
  const north=window(-4.8,27,10.947,LEVEL+1.085,LEVEL+2.966,1);
  const side=window(front,-2.634,eastEnd,LEVEL+LOW,LEVEL+CLEAR,2,true);
  // The room below the terrace borrows the south viewport. The
  // upper floor and the shop never need it at the same eye height.
  const shop=window(41.85,46.94,-7.018,28.56,31.64,0);
  let frame,depth,image,prog,viewport,active=false,failed=false,bound=false;
  const last=new Float32Array(16),occupied=new Float32Array(3);
  let saved=null;
  function release(){
    if(frame)gl.deleteFramebuffer(frame);
    if(depth)gl.deleteRenderbuffer(depth);
    if(image)gl.deleteTexture(image);
    if(prog)gl.deleteProgram(prog.p);
    prog=frame=image=depth=null;
    active=bound=false;saved=null;
  }
  function allocate() {
    prog=compile(gl,VS,FS);
    image=gl.createTexture();
    frame=gl.createFramebuffer();
    depth=gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
    gl.bindTexture(gl.TEXTURE_2D,image);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,3*h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0);
    const prev=gl.getParameter(gl.RENDERBUFFER_BINDING);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,3*h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    gl.bindRenderbuffer(gl.RENDERBUFFER,prev);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
      failed=true;
      release();
    }
    gl.bindTexture(gl.TEXTURE_2D,null);
  }
  function update(M,planes,eye,parts) {
    active=false;
    if(!gl.RG8 || failed || !eye || !parts.some(p=>p?.glazing))return;
    const [u,v,z]=eye;
    const low=z< -2.25 && z> -6.13 && u>30 && u<55 && v> -18 && v<1.1;
    if(!low && (u< -22.5 || u>53 || v< -13 || v>16.6 || z<-.44 || z>4.2)){
      if(image && (Math.abs(u-10)>43 || Math.abs(v)>19 || Math.abs(z)>7))release();
      return;
    }
    const visible=[];
    // From the entrance you see the long wall through the return.
    if(low){
      if(shop.inView(planes))visible.push(shop);
    }else{
      if(south.inView(planes) && (u<eastEnd || v<1.2))visible.push(south);
      if(north.inView(planes) && !(u>27.2 && v>1.27 && v<11.34) && u<eastEnd && v>front)visible.push(north);
      if(u>24 && v<3.5 && side.inView(planes))visible.push(side);
    }
    if(!visible.length)return;
    viewport=gl.getParameter(gl.VIEWPORT);
    if(saved && parts.every((p,i)=>p===saved[i]) && last.every((v,i)=>v===M[i])){
      active=true;
      return;
    }
    occupied.fill(0);
    const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING),range=gl.getParameter(gl.DEPTH_RANGE);
    const func=gl.getParameter(gl.DEPTH_FUNC),write=gl.getParameter(gl.DEPTH_WRITEMASK);
    const prev=gl.isEnabled(gl.DEPTH_TEST);
    const on=[gl.BLEND,gl.CULL_FACE,gl.SCISSOR_TEST,gl.STENCIL_TEST].filter(k=>gl.isEnabled(k));
    gl.activeTexture(gl.TEXTURE0+unit);
    try {
      if(!frame)allocate();
      if(failed)return;
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
      on.forEach(k=>gl.disable(k));
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.depthRange(0,1);
      gl.depthFunc(gl.LEQUAL);
      gl.clearBufferfv(gl.DEPTH,0,[1]);
      gl.clearBufferfv(gl.COLOR,0,[.06,.062,.064,0]);
      gl.useProgram(prog.p);
      gl.uniformMatrix4fv(prog.loc("u_matrix"),false,M);
      gl.uniform2f(prog.loc("u_scale"),sx,sy);
      for(const part of parts)if(part?.glazing) {
        const attrs=[bindAttr(prog,"a_pos",part.pos,3),bindAttr(prog,"a_normal",part.nrm,3),
          bindAttr(prog,"a_color",part.col,4)];
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,part.glazing.buffer);
        for(const {t,row,end} of visible) {
          gl.viewport(0,row*h,w,h);
          const facing=(end?u:v)>t?1:-1;
          gl.uniform4f(prog.loc("u_side"),t,facing,end?c:-s,end?s:c);
          occupied[row]=1;
          const {count,below}=part.glazing;
          gl.drawElements(gl.TRIANGLES,low?below:count,gl.UNSIGNED_INT,low?count*4:0);
        }
        attrs.forEach(a=>gl.disableVertexAttribArray(a));
      }
      last.set(M);
      saved=parts;
      active=true;
    }finally{
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.viewport(...viewport);
      if(!prev)gl.disable(gl.DEPTH_TEST);
      gl.depthFunc(func);
      gl.depthRange(...range);
      gl.depthMask(write);
      on.forEach(k=>gl.enable(k));
      gl.activeTexture(gl.TEXTURE0);
    }
  }
  return {
    update,release,
    bind({loc}) {
      if(!gl.RG8)return;
      gl.uniform1i(loc("u_diningMirror"),active?unit:0);
      if(active){
        gl.uniform4f(loc("u_pane"),viewport[0],viewport[1],1/viewport[2],1/viewport[3]);
        gl.uniform3fv(loc("u_w5Rows"),occupied);
        if(!bound){
          gl.activeTexture(gl.TEXTURE0+unit);
          gl.bindTexture(gl.TEXTURE_2D,image);
          gl.activeTexture(gl.TEXTURE0);
          bound=true;
        }
      }else gl.uniform4f(loc("u_pane"),0,0,0,0);
    },
    unbind(){
      if(!bound)return;
      gl.activeTexture(gl.TEXTURE0+unit);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.activeTexture(gl.TEXTURE0);
      bound=false;
    },
  };
}
