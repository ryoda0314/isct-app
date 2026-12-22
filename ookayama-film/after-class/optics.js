// Lens, contact shadows and print response on the map's depth buffer.
// The view/projection remains the map's own. Keep all GL state private to the pass.
(()=>{
const VS=`#version 300 es
out vec2 uv;
void main(){
 vec2 v=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 uv=v;gl_Position=vec4(v*2.-1.,0.,1.);
}`
const FS=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D im;
uniform sampler2D depthTex;
uniform vec2 sz,proj;
uniform vec4 op;
uniform vec4 light;
uniform vec4 stage;
uniform float clockTime;
in vec2 uv;
out vec4 outRGB;
float z(vec2 v){return min(5000.,proj.y/max(.000001,proj.x-(texture(depthTex,v).r*2.-1.)));}
vec3 world(vec2 v){return vec3((v-.5)*vec2(1.777778,1.)*op.x,1.)*z(v);}
float rand2d(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
vec3 c(vec2 v){return texture(im,v).rgb;}
float luma(vec3 v){return dot(v,vec3(.2126,.7152,.0722));}
float shadows(vec2 v,vec3 p,float seed){
 vec2 dx=vec2(1./sz.x,0.),dy=vec2(0.,1./sz.y);
 vec3 dl=p-world(v-dx),dr=world(v+dx)-p,dh=world(v+dy)-p,db=p-world(v-dy);
 vec3 n=-normalize(cross(abs(dl.z)<abs(dr.z)?dl:dr,abs(dh.z)<abs(db.z)?dh:db)+vec3(0.,0.,1.e-12));
 float rad=clamp(p.z*.058,.022,2.9);
 float rr=min(.09,rad/(op.x*p.z));
 float s=0.;vec2 rv=vec2(cos(seed),sin(seed));
 for(int i=0;i<18;i++){
   rv=mat2(-.73737,.67549,-.67549,-.73737)*rv;
   float k=(float(i)+1.)/18.;
   vec2 stepVec=rv*vec2(.5625,1.)*(rr*(k*k*.95+.05));
   vec3 b=world(v+stepVec)-p;
   float d=length(b);
   float ang=dot(b,n)/max(d,1.e-5);
   s+=max(0.,ang-.115)*(1.-smoothstep(.08,1.45,d/rad));
 }
 return min(.52,s*.118)*mix(1.,.38,smoothstep(55.,165.,p.z));
}
void main(){
 vec2 px=1./sz;
 vec2 v=uv;
 vec2 offset=v-.5;float edge=length(offset*vec2(1.,.9));
 float seed=rand2d(floor(gl_FragCoord.xy));
 vec3 p=world(v);
 if(op.w>1.5){outRGB=vec4(vec3(log(p.z+.999)/log(150.)),1.);return;}
 vec3 raw=c(v);
 if(op.w<-.5){outRGB=vec4(raw,1.);return;}
 float D=max(.05,p.z);
 float focus=max(.1,op.y);
 float blur=clamp(abs(1.-focus/D)*op.z,0.,18.);
 blur=blur<.52?0.:blur-.42;
 float ao=shadows(v,p,seed*1.25)*light.w;
 float bloomSize=sz.y/1080.;
 vec2 rv=vec2(1.,.0);
 vec3 color=raw*2.;float w=2.;vec3 glow=vec3(0.);
 for(int i=0;i<24;i++){
  rv=mat2(-.73737,.67549,-.67549,-.73737)*rv;
  float r=sqrt((float(i)+.6)/24.);
  vec2 dr=px*rv*r*bloomSize;
  vec2 uv1=v+dr*max(.38,blur);
  vec3 s=c(uv1);
  float wt=blur<.4?1.:smoothstep(-.05,.10,z(uv1)/D-.82);
  color+=s*wt;w+=wt;
  vec3 outer=c(v+dr*(15.+r*13.+blur));
  glow+=outer*smoothstep(.68,1.0,luma(outer))*(1.-r*.51);
 }
 color/=w;glow/=24.;
 float lum=luma(color);
 float night=stage.x, indoor=stage.y, autumn=stage.z;
 color*=1.-ao*(1.-smoothstep(.3,9.,blur)*.7);
 color+=glow*(.108+night*.51+stage.w);
 vec3 shad=vec3(.032,.058,.086);
 vec3 shoulder=vec3(1.02,1.004,.96);
 float l=luma(color);
 color=mix(vec3(l),color,1.04+.075*(1.-indoor)+night*.025);
 color=color*light.x;
 color+=vec3(.045,.01,-.038)*light.y*min(color*1.4,vec3(1.));
 color=(color-.45)*(1.115+light.z-.06*night)+.451;
 color+=shad*(1.-smoothstep(-.07,.39,l))*(1.+night*.14);
 color=mix(color,color*shoulder,smoothstep(.05,.85,l)*(.82-night*.4));
 color+=.012+.032*night;
 if(indoor<.5){
   float haze=(1.-exp(-max(D-19.,0.)*.0015))*(1.-smoothstep(800.,2000.,D));
   color=mix(color,mix(vec3(.8,.86,.93),vec3(.19,.23,.39),night),haze*.8);
 }
 color+=vec3(.075,.03,.005)*autumn*max(0.,1.-distance(uv,vec2(.7,.96))*1.4);
 color-=max(vec3(0.),color-.854)*.46;
 color*=1.-.219*smoothstep(.25,.79,edge);
 color=mix(color,vec3(.013,.021,.038),.017);
 float noise=rand2d(gl_FragCoord.xy+floor(clockTime*30.)*vec2(2.4,3.1))-.5;
 outRGB=vec4(color+.0125*noise,1.);
}`
function rig(g,W,H){
 const pg=g.createProgram()
 for(let [type,src] of [[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){
  const a=g.createShader(type);g.shaderSource(a,src);g.compileShader(a)
  if(!g.getShaderParameter(a,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(a))
  g.attachShader(pg,a);g.deleteShader(a)
 }
 g.linkProgram(pg)
 if(!g.getProgramParameter(pg,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pg))
 const fb=g.createFramebuffer(),vao=g.createVertexArray()
 g.bindFramebuffer(g.DRAW_FRAMEBUFFER,fb)
 const tex=[g.createTexture(),g.createTexture()]
 tex.forEach((t,i)=>{
  g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)
  g.texStorage2D(g.TEXTURE_2D,1,i?g.DEPTH24_STENCIL8:g.RGBA8,W,H)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,i?g.NEAREST:g.LINEAR)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,i?g.NEAREST:g.LINEAR)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
  g.framebufferTexture2D(g.DRAW_FRAMEBUFFER,i?g.DEPTH_STENCIL_ATTACHMENT:g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0)
 })
 if(g.checkFramebufferStatus(g.DRAW_FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('lens buffer')
 const loc={}
 for(let k of ['im','depthTex','sz','proj','op','light','stage','clockTime'])loc[k]=g.getUniformLocation(pg,k)
 return {pg,fb,vao,tex,loc,W,H,del:()=>{g.deleteFramebuffer(fb);g.deleteProgram(pg);tex.forEach(t=>g.deleteTexture(t));g.deleteVertexArray(vao)}}
}
let R
if(window.disposeLens)window.disposeLens()
window.disposeLens=()=>{R?.del();R=null}
window.expose=(o,pose)=>{
 const m=ref.current.getMap(),g=m.painter.context.gl,M=film.extrasRef.current.matrix
 const W=g.drawingBufferWidth,H=g.drawingBufferHeight
 const P=k=>g.getParameter(k)
 const flags=[g.DEPTH_TEST,g.SCISSOR_TEST,g.STENCIL_TEST,g.BLEND,g.CULL_FACE]
 const enabled=flags.map(k=>g.isEnabled(k))
 const active=P(g.ACTIVE_TEXTURE),current=P(g.CURRENT_PROGRAM),vao=P(g.VERTEX_ARRAY_BINDING)
 const dfb=P(g.DRAW_FRAMEBUFFER_BINDING),rfb=P(g.READ_FRAMEBUFFER_BINDING),view=P(g.VIEWPORT),color=P(g.COLOR_WRITEMASK),dm=P(g.DEPTH_WRITEMASK)
 const tex=[]
 for(let i=0;i<2;i++){g.activeTexture(g.TEXTURE0+i);tex.push(P(g.TEXTURE_BINDING_2D))}
 try{
  if(!R||R.W!==W||R.H!==H){R?.del();R=rig(g,W,H)}
  flags.forEach(f=>g.disable(f));g.colorMask(true,true,true,true);g.depthMask(false)
  g.bindFramebuffer(g.READ_FRAMEBUFFER,null)
  g.bindFramebuffer(g.DRAW_FRAMEBUFFER,R.fb)
  g.blitFramebuffer(0,0,W,H,0,0,W,H,g.DEPTH_BUFFER_BIT|g.COLOR_BUFFER_BIT,g.NEAREST)
  g.bindFramebuffer(g.FRAMEBUFFER,null)
  g.bindVertexArray(R.vao);g.useProgram(R.pg);g.viewport(0,0,W,H)
  R.tex.forEach((v,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,v)})
  const u=R.loc
  g.uniform1i(u.im,0);g.uniform1i(u.depthTex,1);g.uniform2f(u.sz,W,H)
  const j=Math.abs(M[3])>Math.abs(M[7])?3:7
  const A=Math.abs(M[j])>1?M[j-1]/M[j]:M[10]/M[11]
  const S=1048576/(40075016.6856*Math.cos(35.605*Math.PI/180))
  const B=(M[15]*A-M[14])/Math.hypot(M[3]*S,M[7]*S,M[11])
  g.uniform2f(u.proj,A,B)
  g.uniform4f(u.op,Math.tan(pose[5]*Math.PI/360)*2,o.f??9,o.ap??.7,o.mode||0)
  g.uniform4f(u.light,o.gain??1,o.warm??0,o.contrast??0,o.ao??1.)
  g.uniform4f(u.stage,o.night??0,o.indoor??0,o.gold??0,o.glow??0)
  g.uniform1f(u.clockTime,o.time||0)
  g.drawArrays(g.TRIANGLES,0,3)
 }finally{
  tex.forEach((v,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,v)})
  g.activeTexture(active);g.useProgram(current);g.bindVertexArray(vao);g.viewport(...view)
  g.bindFramebuffer(g.READ_FRAMEBUFFER,rfb);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,dfb)
  g.colorMask(...color);g.depthMask(dm);flags.forEach((f,i)=>enabled[i]?g.enable(f):g.disable(f))
 }
}
})()
