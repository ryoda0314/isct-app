// Downsample the 1440p camera originals with a narrow focus band in flight.
// Palette rolls into warm highlights and cooler shadows, with a soft shoulder.
const gradeShot=(()=>{
 const cv=document.createElement("canvas");cv.width=1920;cv.height=1080
 const g=cv.getContext("webgl2",{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true})
 const p=g.createProgram()
 const shader=(type,s)=>{
  let a=g.createShader(type);g.shaderSource(a,"#version 300 es\n"+s);g.compileShader(a)
  if(!g.getShaderParameter(a,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(a))
  g.attachShader(p,a)
 }
 shader(g.VERTEX_SHADER,`out vec2 uv;
 void main(){
 vec2 v=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 uv=vec2(v.x,1.-v.y);gl_Position=vec4(v*2.-1.,0.,1.);
 }`)
 shader(g.FRAGMENT_SHADER,`precision highp float;
 in vec2 uv;out vec4 frag;
 uniform sampler2D img,other;
 uniform float blend,t,amount;
 vec3 readPix(vec2 v){
  vec3 a=texture(img,v).rgb;
  return blend>0.?mix(a,texture(other,v).rgb,blend):a;
 }
 void main(){
  // A matched axial cut into the tower and another through the plaza doors.
  float d1=t-14.,d2=t-19.;
  float k=abs(d1)<abs(d2)?d1:d2;
  float ramp=pow(1.-smoothstep(0.,.30,abs(k)),1.6);
  vec2 center=abs(d1)<abs(d2)?vec2(.5,.36):vec2(.5,.54);
  float power=abs(d1)<abs(d2)?.36:.21;
  vec2 u=mix(uv,center,(k<0.?power:0.)*ramp);
  float edge=length((u-.5)*vec2(.87,1.));
  float air=1.-smoothstep(7.,11.,t)+smoothstep(31.99,35.,t);
  float coc=.31+air*3.9*pow(smoothstep(.15,.6,abs(u.y-.46)),1.8)+amount;
  vec2 px=vec2(1./1920.,1./1080.);
  vec3 col=readPix(u)*2.,glow=vec3(0.);
  vec2 d=vec2(.98,.2);
  for(int i=0;i<12;i++){
    d=mat2(-.73737,.67549,-.67549,-.73737)*d;
    vec2 r=d*sqrt((float(i)+.5)/12.)*px;
    col+=readPix(u+r*coc+(uv-center)*ramp*(float(i)-5.5)*.018);
    vec3 l=readPix(u+r*(5.+coc));
    glow+=max(vec3(0.),l-.68);
  }
  col/=14.;
  col+=vec3(.054,.046,.03)*ramp;
  float lum=dot(col,vec3(.25,.64,.11));
  float eve=smoothstep(28.6,31.7,t);
  float outside=1.-smoothstep(18.98,19.,t)+smoothstep(27.97,28.,t);
  col=mix(vec3(lum),col,1.12+.08*outside+.10*eve);
  col=(col-.46)*(1.09+.06*outside-.08*eve)+.473;
  col+=vec3(.044,.061,.092)*(1.-smoothstep(.0,.42,lum));
  col+=vec3(.012,.003,-.013)*smoothstep(.44,.93,lum);
  col+=glow/12.*(.18+.13*eve);
  col+=vec3(.02,.023,.038)*eve;
  col+=.032*eve*sqrt(max(vec3(0.),col));
  col*=1.-smoothstep(.29,.78,edge)*.147;
  col-=max(vec3(0.),col-.9)*.33;
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(t*30.)*2.,vec2(.06711056,.00583715))))-.5;
  frag=vec4(col+grain*.008,1.);
 }`)
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))
 g.useProgram(p)
 const tex=[g.createTexture(),g.createTexture()]
 for(let i=0;i<2;i++){
  g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,tex[i])
  for(const k of ['TEXTURE_MIN_FILTER','TEXTURE_MAG_FILTER'])g.texParameteri(g.TEXTURE_2D,g[k],g.LINEAR)
  for(const k of ['TEXTURE_WRAP_S','TEXTURE_WRAP_T'])g.texParameteri(g.TEXTURE_2D,g[k],g.CLAMP_TO_EDGE)
  g.uniform1i(g.getUniformLocation(p,i?'other':'img'),i)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,null)
 }
 return (ims,t,blend,blur=0)=>{
  for(let [i,a] of ims.entries()){
   g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,tex[i])
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,a)
  }
  for(let [key,v] of Object.entries({t,blend,amount:blur}))g.uniform1f(g.getUniformLocation(p,key),v)
  g.drawArrays(g.TRIANGLES,0,3);return cv
 }
})()
