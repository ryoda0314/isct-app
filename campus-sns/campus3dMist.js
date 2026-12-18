import { linkProgram } from "./campus3dPrograms.js";
import { RAIN_COVER } from "./campus3dRainGround.js";

// A short visibility in the weather controls is an artistic estimate.
// Evenly spaced opacity samples give more depth resolution close to the
// eye. Render them far to near, stopping at the campus depth buffer.
export function mistExtinction(weather) {
  const v=Number(weather?.fog);
  if (!v || v>=2500 || weather.src==="unknown")return 0;
  return (3/Math.max(42,v))*Math.min(1,(2500-v)/900);
}

export function mistIntervals(extinction, n) {
  if(!(extinction>0) || !(n>0))return [];
  const step=(1-Math.exp(-extinction*270))/n;
  return Array.from({length:n},(_,i)=>{
    const start=(n-1-i)*step, a=1-start;
    return [a,step/a];
  });
}

const VS=`#version 300 es
uniform mat4 u_matrix;
uniform vec2 u_perM;
uniform vec2 u_intervals[16];
out vec3 v_ray;
flat out vec2 v_interval;
void main(){
  vec2 ndc=gl_VertexID==0?vec2(-1.,-1.):gl_VertexID==1?vec2(3.,-1.):vec2(-1.,3.);
  vec3 scale=vec3(u_perM.x,-u_perM.y,1.);
  vec3 x=scale*vec3(u_matrix[0].x,u_matrix[1].x,u_matrix[2].x);
  vec3 y=scale*vec3(u_matrix[0].y,u_matrix[1].y,u_matrix[2].y);
  vec3 w=scale*vec3(u_matrix[0].w,u_matrix[1].w,u_matrix[2].w);
  vec3 ray=cross(x-ndc.x*w,y-ndc.y*w);
  v_ray=ray/dot(ray,w);
  v_interval=u_intervals[gl_InstanceID];
  gl_Position=vec4(ndc,0.,1.);
}`;
const FS=`#version 300 es
precision highp float;
#define texture2D texture
${RAIN_COVER}
uniform vec3 u_eye, u_colour;
uniform mat4 u_matrix;
uniform vec2 u_perM;
uniform float u_path;
in vec3 v_ray;
flat in vec2 v_interval;
out vec4 mist;
void main(){
  // A stable subpixel distribution avoids bands across a level road
  // without reading back depth or accumulating earlier camera frames.
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float distanceM=-log(v_interval.x*(1.-j*v_interval.y))*u_path;
  vec3 dir=normalize(v_ray);
  vec3 p=u_eye+distanceM*dir;
  vec4 clip=u_matrix*vec4(p.x*u_perM.x,-p.y*u_perM.y,p.z,1.);
  if(clip.w<=0. || abs(clip.z)>clip.w || p.z<rainTop(p.xy))discard;
  gl_FragDepth=.5+.5*clip.z/clip.w;
  float a=v_interval.y*(1.-.92*smoothstep(.07,.69,dir.z));
  mist=vec4(u_colour*a,a);
}`;

export const prepareMist = gl => linkProgram(gl, VS, FS);

export function createMist(gl, lite, shader=prepareMist(gl).finish()) {
  const vao=gl.createVertexArray(),n=lite?9:14;
  const loc=Object.fromEntries(["matrix","perM","eye","colour","path","cover","near","coverRect","coverBase","patch"].map(k=>[k,shader.loc("u_"+k)]));
  const bands=shader.loc("u_intervals[0]");
  let uploaded=0;
  return {
    draw(M,perM,eye,colour,extinction,bindCover) {
      gl.useProgram(shader.p);
      gl.bindVertexArray(vao);
      bindCover(loc);
      if(uploaded!==extinction) {
        gl.uniform2fv(bands,new Float32Array(mistIntervals(extinction,n).flat()));
        gl.uniform1f(loc.path,1/extinction);
        uploaded=extinction;
      }
      gl.uniformMatrix4fv(loc.matrix,false,M);
      gl.uniform2fv(loc.perM,perM);
      gl.uniform3fv(loc.eye,eye);
      gl.uniform3fv(loc.colour,colour);
      gl.drawArraysInstanced(gl.TRIANGLES,0,3,n);
    },
    remove(){gl.deleteVertexArray(vao);gl.deleteProgram(shader.p);}
  };
}
