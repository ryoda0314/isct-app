import { railVehicle } from "./campus3dRailVehicle.js";
import { compile } from "./campus3dPrograms.js";

// One reusable body per end/middle and LOD. A moving coach costs 16 floats
// per frame. The same door travel is evaluated for its glass and steel.
const VS=`
attribute vec3 a_local;
attribute vec3 a_normal;
attribute vec4 a_material;
attribute vec4 a_center;
attribute vec4 a_forward;
attribute vec4 a_line;
attribute vec4 a_service;
uniform mat4 u_matrix;
uniform vec3 u_eye;
uniform vec3 u_light;
uniform vec3 u_sun;
varying highp vec3 v_p;
varying mediump vec4 v_color;
varying mediump vec3 v_n;
varying mediump vec3 v_sight;
varying mediump vec3 v_run;
void main(){
  float shift=floor(a_material.w/16.);
  float k=a_material.w-shift*16.;
  vec3 p=a_local;
  if(shift>.5 && a_center.w*p.y>0.)p.x+=(shift>1.5?-.664:.664)*abs(a_center.w);
  vec3 u=a_forward.xyz,v=vec3(u.y,-u.x,0.);
  vec3 q=a_center.xyz+p.x*u+p.y*v+vec3(0.,0.,p.z);
  gl_Position=u_matrix*vec4(q,1.);
  vec3 delta=u_eye-q;
  vec2 m=normalize(u.xy);
  vec3 view=normalize(vec3(dot(delta.xy,m),dot(delta.xy,vec2(m.y,-m.x)),delta.z*length(u.xy)));
  vec3 n=a_normal;
  vec3 worldN=normalize(vec3(m*n.x+vec2(m.y,-m.x)*n.y,n.z));
  vec3 rgb=a_material.rgb;
  float tunnel=a_line.w;
  float day=clamp(dot(worldN,u_sun),0.,1.);
  vec3 ambient=u_light*(.73+.31*day+.052*max(0.,n.z));
  vec3 station=vec3(.752+.207*abs(n.y)+.127*max(n.z,0.));
  vec3 light=mix(ambient,station,tunnel);
  if(k==1.)rgb=a_line.rgb;
  if(k==6. || k==5.) {
    light=mix(vec3(.924,.913,.849),vec3(1.,.984,.935),clamp(p.z-1.525,0.,1.));
    if(k==6.)rgb=mix(rgb,vec3(.258,.518,.526),step(.6,a_line.b));
  }
  if(k==4.)light=vec3(1.);
  if(k==7.){light=vec3(1.); rgb=a_forward.w>0.?vec3(1.,.958,.82):vec3(1.,.096,.045);}
  if(k==10. && a_service.y<.5)k=13.;
  v_color=vec4(k==15.?a_material.rgb:rgb*light,k);
  v_p=p;
  v_sight=view;
  v_n=n;
  v_run=vec3(a_service.x,a_line.w,a_service.z);
}`;
const FS=`
precision highp float;
varying highp vec3 v_p;
varying mediump vec4 v_color;
varying mediump vec3 v_n;
varying mediump vec3 v_sight;
varying mediump vec3 v_run;
uniform sampler2D u_board;
uniform vec2 u_boardGrid;
void main(){
  float k=v_color.w;
  vec3 col=v_color.rgb,n=normalize(v_n),eye=normalize(v_sight);
  float grazing=pow(1.-clamp(abs(dot(n,eye)),0.,1.),3.);
  vec3 r=reflect(-eye,n);
  float strip=exp(-abs(r.z-.178)*29.);
  float ceiling=exp(-abs(r.z-.375)*8.);
  float tunnel=v_run.y;
  if((k>8.5 && k<9.5) || k>14.5) {
    // Both displays use the very same service record. Allow dark margins
    // on the wider passenger panel without stretching the lettering.
    bool inside=k>14.5;
    vec2 face=inside?vec2(.5+(col.r-.5)*1.346,1.-col.g):vec2(.512+v_p.y/1.32,(v_p.z-3.301)/.204);
    vec2 uv=clamp(face,.005,.995);
    uv=(vec2(mod(v_run.x,u_boardGrid.x),floor(v_run.x/u_boardGrid.x))+vec2(uv.x,1.-uv.y))/u_boardGrid;
    vec3 led=texture2D(u_board,uv).rgb;
    if(inside){
      float edge=smoothstep(.488,.5,abs(face.x-.5));
      led=mix(led,vec3(.067,.094,.129),edge);
      gl_FragColor=vec4(led*.94+vec3(.012,.016,.018),1.);
    }else gl_FragColor=vec4(led*(.94+.06*sin(v_p.z*930.)),1.);
    return;
  }
  if(k>2.5 && k<3.5) {
    vec3 sky=mix(vec3(.218,.307,.349),vec3(.527,.692,.772),smoothstep(-.32,.44,r.z));
    vec3 reflected=mix(sky*mix(1.,.22,v_run.z),vec3(.14,.184,.206)+vec3(.52*strip+.19*ceiling),tunnel);
    float a=min(.96,.413+.40*grazing+.081*strip);
    gl_FragColor=vec4(reflected*a,a);
    return;
  }
  if(k>13.5){
    float twill=.5+.5*cos(187.*v_p.y+3.*cos(102.*v_p.z));
    float fleck=.5+.5*cos(163.*v_p.z-111.*v_p.y);
    vec3 cloth=mix(vec3(.071,.358,.243),vec3(.367,.683,.287),.22+.32*twill+.25*fleck);
    float welting=abs(fract((v_p.y+.236)/.472)-.5);
    gl_FragColor=vec4(cloth*(1.-.24*smoothstep(.415,.493,welting)),1.);
    return;
  }
  if(k>12.5)discard;
  if(k>11.5) {
    vec2 q=(v_p.xy+vec2(.029,.11))/vec2(1.19,.141);
    q.x+=floor(q.y)*.293;
    vec2 f=fract(q);
    float grain=.024*sin(v_p.y*237.+2.35*sin(v_p.x*7.)+.44*sin(q.y*11.));
    float joint=min(min(f.x,1.-f.x)*1.19,min(f.y,1.-f.y)*.141);
    float pool=(1.-smoothstep(.46,1.21,abs(v_p.y)));
    float hue=fract(dot(floor(q),vec2(.5122,.533)));
    col=vec3(.795,.684,.578)*(.675+.253*pool+.104*hue+grain-.09*(1.-smoothstep(.0,.003,joint)));
  } else if((k>1.5 && k<2.5) || k>10.5) {
    float panel=.86+.098*smoothstep(1.2,2.87,v_p.z)+.04*sin(v_p.z*7.);
    float glare=.117*strip+.053*ceiling+.062*grazing;
    float h=smoothstep(1.05,1.77,v_p.z);
    col=col*panel*(.79+.21*h)+vec3(glare)*(.63+.37*tunnel);
  }
  if(k>5.5 && k<6.5) {
    float joint=abs(fract((v_p.x+.239)/.469)-.5);
    float piping=smoothstep(.444,.5,joint);
    col*=.66+.21*smoothstep(1.4,1.72,v_p.z)+.104*cos(3.2*joint)-.18*piping;
    col+=vec3(.018,.036,.04)*max(n.z,0.);
  }
  if(k>7.5 && k<8.5) {
    float sill=smoothstep(2.08,2.53,v_p.z);
    float streak=sin((v_p.y-.26*v_p.z)*12.+r.z*9.);
    float bars=smoothstep(.93,1.,streak)*smoothstep(.1,.83,abs(v_p.y));
    col+=vec3(.063,.105,.147)*(.53*sill+.82*grazing+.47*bars)+vec3(.19*strip+.033*ceiling);
    col*=.79+.21*smoothstep(2.08,2.72,v_p.z);
  }
  gl_FragColor=vec4(col,1.);
}`;

// Match the destination on the station board. Keep direction-only labels
// for through services missing a unique match in the local timetable.
function boardAtlas(gl,cabs){
  const canvas=document.createElement("canvas");
  const count=8+(cabs?.length||0),cols=Math.min(4,Math.ceil(count/16)),rows=Math.ceil(count/cols);
  canvas.width=384*cols;canvas.height=60*rows;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#111821";ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.textAlign="center";ctx.textBaseline="middle";
  const names=["目黒","日吉","大井町","溝の口"];
  for(let i=0;i<count;i++){
    ctx.setTransform(.75,0,0,.75,(i%cols)*384,0);
    const y=Math.floor(i/cols)*80,d=cabs?.[i-8],express=d?d.type==="急行":i%2;
    ctx.fillStyle=express?"#c73e2f":"#1d65b6";ctx.fillRect(8,y+6,130,68);
    ctx.fillStyle="#fff";ctx.font='bold 51px "Yu Gothic",sans-serif';
    ctx.fillText(express?"急行":"各停",74,y+44);
    ctx.fillStyle="#ffe6ba";ctx.font='bold 54px "Yu Gothic",sans-serif';
    ctx.fillText(d?.dest || names[i>>1]+"方面",316,y+44,344);
  }
  const tex=gl.createTexture(),old=gl.getParameter(gl.TEXTURE_BINDING_2D);
  const flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);
  gl.bindTexture(gl.TEXTURE_2D,old);
  return {tex,cols,rows,cabs};
}

export function railRenderer(gl) {
  if(!gl.drawElementsInstanced || !gl.createVertexArray)return null;
  const models=new Map(),program=compile(gl,VS,FS);
  const attr=(name,size,stride,offset,rate=0)=>{
    const a=program.att(name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a,size,gl.FLOAT,false,stride*4,offset*4);
    gl.vertexAttribDivisor(a,rate);
  };
  let atlas=null;
  function model(key) {
    if(models.has(key))return models.get(key);
    const buf=railVehicle(!!(key&1),!!(key&2),!!(key&4));
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vert=gl.createBuffer(),index=gl.createBuffer(),pose=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vert);
    gl.bufferData(gl.ARRAY_BUFFER,buf.vertices,gl.STATIC_DRAW);
    attr("a_local",3,10,0);attr("a_normal",3,10,3);attr("a_material",4,10,6);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,buf.indices,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,pose);
    for(const [i,name] of ["a_center","a_forward","a_line","a_service"].entries())attr(name,4,16,i*4,1);
    const part={vao,vert,index,pose,solid:buf.opaqueCount,glass:buf.indices.length-buf.opaqueCount,
      bytes:buf.indices.BYTES_PER_ELEMENT,format:buf.indices.BYTES_PER_ELEMENT===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT};
    models.set(key,part);
    return part;
  }
  function draw(groups,M,eye,light,cabs) {
    if(!groups?.length || !eye)return;
    const vao=gl.getParameter(gl.VERTEX_ARRAY_BINDING),cull=gl.isEnabled(gl.CULL_FACE),blend=gl.isEnabled(gl.BLEND);
    const active=gl.getParameter(gl.ACTIVE_TEXTURE);
    gl.activeTexture(gl.TEXTURE0);
    const old=gl.getParameter(gl.TEXTURE_BINDING_2D);
    if(!atlas || atlas.cabs!==cabs){
      if(atlas)gl.deleteTexture(atlas.tex);
      atlas=boardAtlas(gl,cabs);
    }
    gl.bindTexture(gl.TEXTURE_2D,atlas.tex);
    gl.useProgram(program.p);
    gl.uniform1i(program.loc("u_board"),0);
    gl.uniform2f(program.loc("u_boardGrid"),atlas.cols,atlas.rows);
    gl.uniformMatrix4fv(program.loc("u_matrix"),false,M);
    gl.uniform3fv(program.loc("u_eye"),eye);
    gl.uniform3fv(program.loc("u_light"),light.color);
    gl.uniform3fv(program.loc("u_sun"),light.pos);
    gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
    gl.depthMask(true);
    for(const {key,data} of groups) {
      const p=model(key);
      gl.bindVertexArray(p.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,p.pose);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
      gl.drawElementsInstanced(gl.TRIANGLES,p.solid,p.format,0,data.length/16);
    }
    // Blend the window glass over the seats, with solid frames in the depth buffer.
    gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    for(const {key,data} of groups) {
      const p=model(key);
      gl.bindVertexArray(p.vao);
      gl.drawElementsInstanced(gl.TRIANGLES,p.glass,p.format,p.solid*p.bytes,data.length/16);
    }
    gl.depthMask(true);
    gl.bindVertexArray(vao);
    if(cull)gl.enable(gl.CULL_FACE);
    if(!blend)gl.disable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D,old);
    gl.activeTexture(active);
  }
  function dispose() {
    for(const p of models.values()){
      gl.deleteVertexArray(p.vao);
      for(const b of [p.vert,p.index,p.pose])gl.deleteBuffer(b);
    }
    if(atlas)gl.deleteTexture(atlas.tex);
    gl.deleteProgram(program.p);
  }
  return {draw,dispose};
}
