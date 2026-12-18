// Project the visible room through its floor plane. The reflection uses
// the same chair, desk and shelf vertices as the walk view. A second,
// short index list drops the small fittings lost in the rough reflection.
// A stores height above the floor: use it both to vary the blur with
// distance from the contact and to mask out lamps hidden behind furniture.
import { stacks, northAisle } from "./campus3dLibraryGrid.js";
import { washView, westView, deskView } from "./campus3dLibraryWashPlan.js";
import { compile } from "./campus3dPrograms.js";

const levels=[25.9,29.4,38.7,42.78];
// B1 extends well above the slab of the lobby in the reading hall.
// Assign the ceiling by its plan position. A cut through the middle
// of the beams would leave triangular holes in their reflections.
function inHall(pos,a,b,c){
  const x=(pos[a]+pos[b]+pos[c])*31.07377/3-stacks.origin[0];
  const y=(pos[a+1]+pos[b+1]+pos[c+1])*(-30.9705/3)-stacks.origin[1];
  const u=x*stacks.c+y*stacks.s,v=y*stacks.c-x*stacks.s;
  return u> -8.8 && u<26.5 && v>12.65 && v<40.29;
}
function northArm(pos,a){
  const x=pos[a]*31.07377-northAisle.origin[0];
  const y=pos[a+1]*-30.9705-northAisle.origin[1];
  const b=y*northAisle.c-x*northAisle.s;
  if(b<24.489 || b>24.765)return false;
  const t=x*northAisle.c+y*northAisle.s;
  return t>29.139 && t<38.107;
}
export function mirrorIndices(data,runs,lite) {
  if(!runs?.families.includes(6))return null;
  const {pos,index}=data;
  const lists=levels.map(()=>[]);
  const cut=lite?.00225:.00114;
  for(let i=0;i<runs.ends.length;i++) {
    if(runs.families[i]!==6)continue;
    const end=runs.ends[i];
    for(let j=i?runs.ends[i-1]:0;j<end;j+=3) {
      const a=3*(index?index[j]:j),b=3*(index?index[j+1]:j+1),c=3*(index?index[j+2]:j+2);
      const z=(pos[a+2]+pos[b+2]+pos[c+2])/3;
      const story=z<29.363?0:z<33.3?1:z<38.663?(inHall(pos,a,b,c)?1:-1):z<42.748?2:3;
      if(story<0 || z-levels[story]<.022 || z-levels[story]>.001+(story===1?8.22:story===0?3.46:2.79))continue;
      const ux=31.074*(pos[b]-pos[a]),uy=30.97*(pos[b+1]-pos[a+1]),uz=pos[b+2]-pos[a+2];
      const vx=31.074*(pos[c]-pos[a]),vy=30.97*(pos[c+1]-pos[a+1]),vz=pos[c+2]-pos[a+2];
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,d=ux*vy-uy*vx;
      // The white task-light arms sit within 12 cm of the north
      // glazing. They are too thin for the usual distant-floor cutoff.
      const arm=story===0 && z>26.624 && z<27.09 && northArm(pos,a);
      const threshold=arm?.000045:story===1 && z>31.82?.00004:story<2?cut*2.85:cut;
      if(x*x+y*y+d*d<threshold*threshold)continue;
      lists[story].push(a/3,b/3,c/3);
    }
  }
  let size=0;
  const ranges=lists.map(list=>{
    const part=[size*4,list.length];
    size+=list.length;
    return part;
  });
  if(!size)return null;
  const indices=new Uint32Array(size);
  lists.forEach((list,i)=>indices.set(list,ranges[i][0]/4));
  return {indices,ranges};
}

export function mirrorBuffer(gl,data,runs,lite) {
  if(!gl.RG8 || !data.pos)return null;
  const parts=mirrorIndices(data,runs,lite);
  if(!parts)return null;
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,parts.indices,gl.STATIC_DRAW);
  return {buffer,ranges:parts.ranges};
}

const VS=`
attribute vec3 a_pos, a_normal;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform float u_level,u_portrait;
varying highp vec4 v_reflected;
void main() {
  float h=a_pos.z-u_level;
  gl_Position=u_matrix*vec4(a_pos.xy,mix(u_level-h,a_pos.z,u_portrait),1.);
  float gain=.794+.15*a_normal.z+.052*a_normal.x-.033*a_normal.y;
  gain+=.234*smoothstep(2.25,3.84,h)+.148*u_portrait;
  v_reflected=vec4(a_color.rgb*gain,max(.018*u_portrait,h));
}`;
const FS=`
precision highp float;
varying highp vec4 v_reflected;
void main(){
  if(v_reflected.a<.015)discard;
  gl_FragColor=vec4(v_reflected.rgb,min(1.,v_reflected.a*.25));
}`;

// Share the small reflection target across the two stacks floors.
// The floor pass has already saved the GL state and selected the
// read-only subset of library geometry. Render live book instances last.
function silvering(gl,lite) {
  // The longest aperture is 8.91 × 1.93 m. Keep the thin strip light
  // visible as it passes a panel edge, including on a small screen.
  const w=lite?194:334,h=lite?818:1356;
  let frame,depth,color,rect,ground,failed=false,needsUnbind=false;
  const unit=gl.TEXTURE0+15;
  function release(){
    if(frame)gl.deleteFramebuffer(frame);
    if(depth)gl.deleteRenderbuffer(depth);
    if(color)gl.deleteTexture(color);
    if(ground)gl.deleteBuffer(ground);
    frame=depth=color=rect=ground=null;
  }
  // The usual floor mask is a different mesh, drawn after this pass.
  // Close each reflected floor so a sightline through the mirror
  // cannot pick up book instances on the other level.
  function drawGround(prog,level){
    if(!ground){
      ground=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,ground);
      const corners=[[-13,18],[46,18],[-13,34.09],[46,34.09]];
      const block=[[-6.1,-17.35],[27.1,-17.35],[-6.1,42.67],[27.1,42.67]];
      const coords=[...block.map(p=>stacks.xy(...p)),...corners.map(p=>northAisle.xy(...p))]
        .flatMap(([x,y],k)=>[x/31.07377,y/-30.97050,levels[k<4?0:1],0,0,1,.654,.663,.663,1]);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(coords),gl.STATIC_DRAW);
    }else gl.bindBuffer(gl.ARRAY_BUFFER,ground);
    const ids=["a_pos","a_normal","a_color"].map(name=>prog.att(name));
    ids.forEach((at,i)=>{
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at,i===2?4:3,gl.FLOAT,false,40,i*12);
    });
    gl.drawArrays(gl.TRIANGLE_STRIP,level*4,4);
    ids.forEach(at=>gl.disableVertexAttribArray(at));
  }
  function reset(){rect=null;}
  function draw(view,drawMesh,books,cam,library,day){
    if(!view || failed)return;
    if(!frame){
      frame=gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
      gl.activeTexture(unit);
      color=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,color);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
      for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
      gl.bindTexture(gl.TEXTURE_2D,null);
      const last=gl.getParameter(gl.RENDERBUFFER_BINDING);
      depth=gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
      gl.bindRenderbuffer(gl.RENDERBUFFER,last);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
        failed=true;
        release();
        return;
      }
    }else gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
    gl.viewport(0,0,w,h);
    gl.clearBufferfv(gl.COLOR,0,[.755,.749,.714,1]);
    gl.clearBufferfv(gl.DEPTH,0,[1]);
    drawMesh(view.matrix,1);
    for(const rack of books||[])rack?.draw(view.matrix,cam,library,day);
    gl.activeTexture(gl.TEXTURE0+14);
    rect=view.rect;
  }
  function bind({loc}){
    if(!gl.RG8)return;
    gl.uniform4fv(loc("u_washRect"),rect||[0,0,0,0]);
    gl.uniform1i(loc("u_wash"),rect?15:0);
    if(!rect || needsUnbind)return;
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D,color);
    gl.activeTexture(gl.TEXTURE0);
    needsUnbind=true;
  }
  function unbind(){
    if(!needsUnbind)return;
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.activeTexture(gl.TEXTURE0);
    needsUnbind=false;
  }
  return {draw,bind,unbind,release,reset,drawGround};
}

// A small, mipmapped render target, allocated only on entering a reading
// room. No copying of the opaque framebuffer and no recursive reflections.
export function readingMirror(gl,lite,bindAttr) {
  const width=lite?288:512,height=lite?224:384;
  const silver=silvering(gl,lite);
  let fbo,render,tex,prog,ready=false,active=false,disabled=false,viewport;
  function release(){
    silver.release();
    if(tex)gl.deleteTexture(tex);
    if(render)gl.deleteRenderbuffer(render);
    if(fbo)gl.deleteFramebuffer(fbo);
    if(prog)gl.deleteProgram(prog.p);
    tex=render=fbo=prog=null;
    ready=active=false;
  }
  function create(){
    prog=compile(gl,VS,FS);
    fbo=gl.createFramebuffer();
    render=gl.createRenderbuffer();
    tex=gl.createTexture();
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    const prev=gl.getParameter(gl.RENDERBUFFER_BINDING);
    gl.bindRenderbuffer(gl.RENDERBUFFER,render);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,render);
    gl.bindRenderbuffer(gl.RENDERBUFFER,prev);
    ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    if(!ready){release();disabled=true;}
  }
  function update(plan,M,b,bIn,day,cam,books,library) {
    silver.reset();
    active=false;
    if(disabled || !plan?.reading || !gl.RG8)return;
    const i=levels.findIndex(z=>Math.abs(z-plan.z)<.044);
    if(i<0 || !(b?.mirror?.ranges[i][1] || bIn?.mirror?.ranges[i][1]))return;
    const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING);
    viewport=gl.getParameter(gl.VIEWPORT);
    const depth=gl.getParameter(gl.DEPTH_RANGE);
    const toggles=[gl.CULL_FACE,gl.BLEND,gl.SCISSOR_TEST,gl.STENCIL_TEST];
    const restore=toggles.filter(k=>gl.isEnabled(k));
    const depthEnabled=gl.isEnabled(gl.DEPTH_TEST);
    const func=gl.getParameter(gl.DEPTH_FUNC);
    const write=gl.getParameter(gl.DEPTH_WRITEMASK);
    gl.activeTexture(gl.TEXTURE0+14);
    try {
      if(!ready)create();
      if(!ready)return;
      gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
      gl.viewport(0,0,width,height);
      restore.forEach(k=>gl.disable(k));
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.depthRange(0,1);
      const background=i<2?[.71,.7,.66,.94]:[.11+.70*day,.15+.73*day,.22+.75*day,0];
      gl.clearBufferfv(gl.COLOR,0,background);
      gl.clearBufferfv(gl.DEPTH,0,[1]);
      gl.useProgram(prog.p);
      const drawMesh=(matrix,portrait)=>{
        gl.uniform1f(prog.loc("u_portrait"),portrait);
        gl.uniformMatrix4fv(prog.loc("u_matrix"),false,matrix);
        gl.uniform1f(prog.loc("u_level"),plan.z);
        for(const part of [b,bIn]){
          const mirror=part?.mirror;
          if(!mirror?.ranges[i][1])continue;
          const attrs=[bindAttr(prog,"a_pos",part.pos,3),bindAttr(prog,"a_normal",part.nrm,3),
            bindAttr(prog,"a_color",part.col,4)];
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mirror.buffer);
          const [offset,count]=mirror.ranges[i];
          gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,offset);
          attrs.forEach(a=>gl.disableVertexAttribArray(a));
        }
        if(portrait)silver.drawGround(prog,i);
      };
      drawMesh(M,0);
      if(i<=1){
        // The west and north apertures cannot both be within 5.8 m.
        const view=i===1?washView(cam,M,plan.z):
          (deskView(cam,M,plan.z) || westView(cam,M,plan.z));
        silver.draw(view,drawMesh,books,cam,library,day);
      }
      active=true;
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.viewport(...viewport);
      gl.depthRange(...depth);
      if(!depthEnabled)gl.disable(gl.DEPTH_TEST);
      gl.depthFunc(func);
      gl.depthMask(write);
      restore.forEach(k=>gl.enable(k));
      if(active){
        gl.activeTexture(gl.TEXTURE0+14);
        gl.bindTexture(gl.TEXTURE_2D,tex);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      gl.activeTexture(gl.TEXTURE0);
    }
  }
  return {
    update,
    bind({loc}) {
      if(!gl.RG8)return;
      gl.uniform1i(loc("u_reflection"),active?14:0);
      if(active){
        gl.uniform4f(loc("u_raster"),viewport[0],viewport[1],1/viewport[2],1/viewport[3]);
        // texture2D accepts a bias from the screen-derived LOD in
        // GLSL ES 1.0. Compensate for portrait and high-DPI viewports.
        gl.uniform1f(loc("u_reflectBias"),Math.log2(Math.min(viewport[2]/width,viewport[3]/height)));
      }
      else gl.uniform4f(loc("u_raster"),0,0,0,0);
    },
    bindWall:silver.bind,
    unbind(){
      silver.unbind();
      if(!active)return;
      gl.activeTexture(gl.TEXTURE0+14);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.activeTexture(gl.TEXTURE0);
    },
    remove:release,
  };
}
