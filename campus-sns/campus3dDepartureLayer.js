import { compile } from "./campus3dPrograms.js";
import { worldOf } from "./campus3dMesh.js";
import { matrixFor } from "./campus3dLayer.js";
import { serviceClock } from "./campus3dTrains.js";
import { stationService } from "./campus3dRailService.js";
import { departureCell,departurePage,departureBelt,PAGE_W,PAGE_H,BELT_W,BELT_H,STATION_NAMES } from "./campus3dDepartureArt.js";

// Two faces per enclosure, six vertices per face. The bottom strip has
// its own UVs, so it can move without new geometry or image uploads.
const VS=`
attribute vec3 a_pos;
attribute vec4 a_uv;
attribute float a_span;
uniform mat4 u_matrix;
varying highp vec4 v_uv;
varying highp float v_span;
void main(){
  gl_Position=u_matrix*vec4(a_pos,1.);
  v_uv=a_uv;
  v_span=a_span;
}`;
const FS=`
precision highp float;
varying highp vec4 v_uv;
varying highp float v_span;
uniform sampler2D u_page;
uniform sampler2D u_belt;
uniform float u_shift;
void main(){
  vec3 paint=texture2D(u_page,v_uv.xy,-.42).rgb;
  vec3 led=texture2D(u_belt,vec2(v_uv.z*v_span+u_shift,v_uv.w),-.3).rgb;
  if(v_uv.z>=0. && v_uv.z<=1. && v_uv.w>=0. && v_uv.w<=1.)paint=led;
  gl_FragColor=vec4(paint,1.);
}`;

export function screenTriangles(boards){
  const vertices=[];
  for(const {f,g,fr} of boards){
    if(!f.stationScreen && !f.stationPanel)continue;
    for(const back of f.back?[false,true]:[false]){
      const cell=STATION_NAMES[f.stationPanel]||departureCell(f.stationScreen,back);
      const {x,y,w,h,scroll:[sx,sy,sw,sh]=[0,512,512,512]}=cell;
      const advance=(f.width*sw/w)*240/BELT_W;
      const at=(i,j)=>{
        const [p,z]=fr.at((back?1-i:i)*f.width,(1-j)*f.height,back?-f.thickness-.003:.003);
        const [a,b]=worldOf(p);
        return [a,b,g+z,(x+i*w)/PAGE_W,(y+j*h)/PAGE_H,(i*w-sx)/sw,(j*h-sy)/sh,advance];
      };
      const l=at(0,0),r=at(1,0),bl=at(0,1),br=at(1,1);
      vertices.push(...bl,...br,...r,...bl,...r,...l);
    }
  }
  return Float32Array.from(vertices);
}

function page(gl,w,h,repeat=false){
  const canvas=document.createElement("canvas");
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext("2d",{alpha:false});
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const send=()=>{
    gl.bindTexture(gl.TEXTURE_2D,tex);
    const flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
    if(flip)gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    if(flip)gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  };
  return {ctx,tex,send};
}

export function createStationDisplayLayer({frame,exaggeration=1}){
  let map,gl,prog,buf,boards,count,sheet,belt,previous,minute,vao;
  return {
    id:"cb-station-displays",type:"custom",renderingMode:"3d",
    onAdd(m,g){map=m;gl=g;},
    onRemove(){
      if(prog)gl.deleteProgram(prog.p);
      if(buf)gl.deleteBuffer(buf);
      if(sheet)gl.deleteTexture(sheet.tex);
      if(belt)gl.deleteTexture(belt.tex);
      if(vao)gl.deleteVertexArray(vao);
      prog=buf=boards=sheet=belt=previous=minute=vao=map=gl=null;
    },
    render(g,args){
      const f=frame();
      if(!f?.screens?.length)return;
      const clock=serviceClock();
      const table=stationService(f.prep,f.data,clock.day)?.table || f.data;
      const key=clock.day+":"+Math.floor(clock.sec/60);
      const active=gl.getParameter(gl.ACTIVE_TEXTURE),oldVao=gl.getParameter(gl.VERTEX_ARRAY_BINDING);
      const oldBuffer=gl.getParameter(gl.ARRAY_BUFFER_BINDING);
      gl.activeTexture(gl.TEXTURE0);
      const first=gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.activeTexture(gl.TEXTURE1);
      const second=gl.getParameter(gl.TEXTURE_BINDING_2D);
      if(!prog){
        prog=compile(gl,VS,FS);
        buf=gl.createBuffer();
        vao=gl.createVertexArray();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER,buf);
        for(const [name,n,off] of [["a_pos",3,0],["a_uv",4,12],["a_span",1,28]]){
          const i=prog.att(name);
          gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,off);
        }
        sheet=page(gl,PAGE_W,PAGE_H);
        belt=page(gl,BELT_W,BELT_H,true);
        departureBelt(belt.ctx);belt.send();
      }
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      if(boards!==f.screens){
        boards=f.screens;
        minute=null;
        const verts=screenTriangles(boards);
        count=verts.length/8;
        gl.bindBuffer(gl.ARRAY_BUFFER,buf);
        gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
      }
      if(table!==previous || minute!==key){
        departurePage(sheet.ctx,table,clock,boards);
        sheet.send();
        previous=table;minute=key;
      }
      gl.useProgram(prog.p);
      gl.bindTexture(gl.TEXTURE_2D,sheet.tex);
      gl.uniform1i(prog.loc("u_page"),0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,belt.tex);
      gl.uniform1i(prog.loc("u_belt"),1);
      gl.uniform1f(prog.loc("u_shift"),(clock.sec*.42*240/BELT_W)%1);
      gl.uniformMatrix4fv(prog.loc("u_matrix"),false,
        matrixFor(args.modelViewProjectionMatrix,map.transform.worldSize,exaggeration));
      const cull=gl.isEnabled(gl.CULL_FACE),blend=gl.isEnabled(gl.BLEND);
      gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
      gl.drawArrays(gl.TRIANGLES,0,count);
      if(cull)gl.enable(gl.CULL_FACE);
      if(blend)gl.enable(gl.BLEND);
      gl.bindVertexArray(oldVao);
      gl.bindBuffer(gl.ARRAY_BUFFER,oldBuffer);
      gl.bindTexture(gl.TEXTURE_2D,second);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,first);
      gl.activeTexture(active);
    },
  };
}
