// Grass within a few strides of the camera, S__47104056, 59, 62, 64.
// Metres along the promenade and west from it. Never write a new floor,
// count a tuft as an obstacle or put a new shadow over a whole lawn.
import { toXY, toLngLat } from "./campusCoordinates.js";

function boundary(points) {
  const x=points.map(p=>p[0]), y=points.map(p=>p[1]);
  const left=Math.min(...x)-.49,right=Math.max(...x)+.49;
  const near=Math.min(...y)-.49,far=Math.max(...y)+.49;
  const edges=points.map(([a,b],i)=>{
    const [u,v]=points[(i+1)%points.length],s=u-a,t=v-b;
    return [a,b,s,t,1/Math.max(.000001,s*s+t*t)];
  });
  return (a,d)=>{
    if(a<left || a>right || d<near || d>far)return 1;
    let inside=false, r=1;
    for(const [x,y,u,v,k] of edges){
      if((d<y)!==(d<y+v) && a<x+(d-y)*u/v)inside=!inside;
      const t=Math.min(1,Math.max(0,((a-x)*u+(d-y)*v)*k));
      r=Math.min(r,(a-x-u*t)**2+(d-y-v*t)**2);
    }
    return inside?0:Math.max(0,Math.min(1,(Math.sqrt(r)-.15)*3));
  };
}

export function buildLawnGrass(f,groundAt) {
  const lawn=f.westLawn;
  if(lawn?.frame?.length!==3 || !f.grassBorders?.length)return null;
  const [p,q,r]=lawn.frame.map(toXY);
  const u=(q[0]-p[0])/100,v=(q[1]-p[1])/100,w=(p[0]-r[0])/100,h=(p[1]-r[1])/100;
  const det=u*h-v*w;
  if(!Number.isFinite(det) || Math.abs(det)<.95)return null;
  function local(ll){
    const [x,y]=toXY(ll);
    return [((x-p[0])*h-(y-p[1])*w)/det,((y-p[1])*u-(x-p[0])*v)/det];
  }
  const edges=f.grassBorders.map(ring=>boundary(ring.map(local)));
  const clear=[...lawn.trees.map(t=>[...local(t),t[2]*.69]),
    ...lawn.seats.map(ll=>[...local(ll),.68])];
  const values=[],rows=[];
  // Sample each shared corner only once, including the irregular cutouts.
  function column(a){
    const c=[];
    for(let j=0;j<=18;j++){
      const d=10.68+j*.5;
      const z=groundAt(toLngLat([p[0]+u*a+w*d,p[1]+v*a+h*d]));
      let weight=Math.min(1,j*.72,(18-j)*.93,(a-5)*.83,(97-a)*.71);
      for(const edge of edges)if((weight=Math.min(weight,edge(a,d)))===0)break;
      for(const [b,e,radius] of clear){
        const r2=(b-a)**2+(d-e)**2;
        if(r2<(radius+.5)**2)weight=Math.min(weight,Math.max(0,(Math.sqrt(r2)-radius)*2));
      }
      c.push({z,weight});
    }
    return c;
  }
  let current=column(5);
  for(let a=5;a<97;a+=.5){
    rows.push(values.length/10);
    const next=column(a+.5);
    for(let j=0;j<18;j++){
      const corners=[current[j],next[j],current[j+1],next[j+1]];
      const fill=corners.map(p=>p.weight);
      if(!fill.some(x=>x>0))continue;
      const z=corners.map(p=>p.z);
      if(!z.every(Number.isFinite) || Math.max(...z)-Math.min(...z)>.19)continue;
      values.push(a,10.68+j*.5,...z,...fill);
    }
    current=next;
  }
  if(!values.length)return null;
  rows.push(values.length/10);
  return {frame:[p,q,r],rows,planes:Float32Array.from(values)};
}

// One small template. All blade roots are inside the original patch.
// Mirror the clumps per instance to break the half-metre repeat.
function template(lite) {
  const data=[0,0,0,-1, .5,0,0,-1, 0,.5,0,-1,
    .5,0,0,-1, .5,.5,0,-1, 0,.5,0,-1];
  let seed=47104059;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<(lite?19:37);i++){
    const x=.03+.44*rnd(),y=.03+.44*rnd();
    const t=rnd()*6.28318,c=Math.cos(t),s=Math.sin(t),r=.0027+.0046*rnd();
    const length=.011+.016*rnd(), height=.019+.036*rnd(),color=rnd();
    data.push(x-r*c,y-r*s,0,color,x+r*c,y+r*s,0,color,
      x+length*s,y-length*c,height,color);
  }
  return new Float32Array(data);
}

const VS=`#version 300 es
in vec2 a_patch;
in vec4 a_floor, a_fill, a_blade;
uniform vec4 u_axes;
uniform vec2 u_base;
uniform mat4 u_matrix;
out vec2 v_ground;
out vec3 v_blade;
out float v_z;
void main() {
  vec2 p=a_blade.xy;
  if(a_blade.w>=0.){
    vec2 pattern=fract(vec2(dot(a_patch,vec2(1.28,2.7)), dot(a_patch,vec2(4.73,1.83))));
    p=mix(p,.5-p,step(vec2(.5),pattern));
  }
  vec2 f=p*2.;
  float z=mix(mix(a_floor.x,a_floor.y,f.x), mix(a_floor.z,a_floor.w,f.x),f.y);
  float t=mix(mix(a_fill.x,a_fill.y,f.x), mix(a_fill.z,a_fill.w,f.x),f.y);
  v_ground=a_patch+p;
  v_z=z;
  v_blade=vec3(t,a_blade.w,a_blade.z);
  vec2 xy=u_base+u_axes.xy*v_ground.x+u_axes.zw*v_ground.y;
  gl_Position=u_matrix*vec4(xy,z+.013+a_blade.z*t,1.);
}`;

const FS=`#version 300 es
precision highp float;
in vec2 v_ground;
in vec3 v_blade;
in float v_z;
uniform vec4 u_view;
uniform vec2 u_snowWet;
out vec4 color;
float hash(vec2 p){
  vec3 k=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  k+=dot(k,k.yzx+33.33);
  return fract((k.x+k.y)*k.z);
}
void main(){
  float range=distance(vec3(v_ground,v_z),u_view.xyz);
  float strength=v_blade.x*(1.-smoothstep(.56*u_view.w,u_view.w,range))*(1.-.96*u_snowWet.x);
  float footprint=max(length(dFdx(v_ground)),length(dFdy(v_ground)));
  if(strength<.008)discard;
  vec3 tint;
  if(v_blade.y<0.){
    // Thin, crossed highlights in two sizes, fixed to the soil. Suppress
    // frequencies above the pixel footprint to keep the distant lawn still.
    vec2 p=mat2(.83,.558,-.558,.83)*v_ground;
    float shortStems=(hash(floor(p*vec2(94.,166.)))-.5)*(1.-smoothstep(.006,.016,footprint));
    float tufts=(hash(floor(mat2(.67,-.742,.742,.67)*p*vec2(54.,37.)))-.5)
      *(1.-smoothstep(.013,.036,footprint));
    float dry=hash(floor(v_ground*vec2(22.,27.)))-.5;
    tint=vec3(.66*shortStems+.39*tufts-.016)+vec3(.21,.015,-.058)*dry;
  } else {
    float light=clamp(18.*v_blade.z,0.,1.);
    tint=mix(vec3(-.48,-.39,-.31),vec3(.41,.47,.26),light)
      +vec3(.49,.15,.06)*(v_blade.y-.38);
  }
  // Preserve the existing albedo, season, shadow and night lighting.
  color=vec4(clamp(.5+strength*tint*(1.-.12*u_snowWet.y),0.,1.),.5);
}`;

export const prepareLawnGrass=prepare=>prepare(VS,FS,"a_patch a_floor a_fill a_blade","u_axes u_base u_view");

// The layer owns the program. Replacement terrain only changes the
// instance buffers, including when a new tile corrects a slope.
export function createLawnGrass(gl,{frame,rows,planes},lite,{p,a,u},worldOf){
  const [base,q,r]=frame.map(worldOf);
  const ax=(q[0]-base[0])/100,ay=(q[1]-base[1])/100;
  const dx=(base[0]-r[0])/100,dy=(base[1]-r[1])/100;
  const det=ax*dy-ay*dx;
  const radius=lite?7:10;
  const mesh=template(lite),count=mesh.length/4;
  const vao=gl.createVertexArray(),instance=gl.createBuffer(),patch=gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,patch);
  gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(a.a_blade);
  gl.vertexAttribPointer(a.a_blade,4,gl.FLOAT,false,16,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,instance);
  gl.bufferData(gl.ARRAY_BUFFER,planes,gl.STATIC_DRAW);
  for(const attr of [a.a_patch,a.a_floor,a.a_fill]){
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribDivisor(attr,1);
  }
  return {
    draw(matrix,eye,snow,wet,blend){
      if(!eye || Math.abs(eye[2]-34)>radius+1 || snow>=.96)return;
      const x=eye[0]-base[0],y=eye[1]-base[1];
      const along=(x*dy-y*dx)/det,west=(y*ax-x*ay)/det;
      if(west<10.68-radius || west>19.68+radius || along<=5-radius || along>=97+radius)return;
      const first=rows[Math.max(0,Math.floor((along-5-radius)*2))];
      const end=rows[Math.min(rows.length-1,Math.ceil((along-5+radius)*2))];
      if(!(end>first))return;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,instance);
      gl.vertexAttribPointer(a.a_patch,2,gl.FLOAT,false,40,first*40);
      gl.vertexAttribPointer(a.a_floor,4,gl.FLOAT,false,40,first*40+8);
      gl.vertexAttribPointer(a.a_fill,4,gl.FLOAT,false,40,first*40+24);
      gl.useProgram(p);
      gl.uniformMatrix4fv(u.u_matrix,false,matrix);
      gl.uniform2fv(u.u_base,base);
      gl.uniform4f(u.u_axes,ax,ay,dx,dy);
      gl.uniform4f(u.u_view,along,west,eye[2],radius);
      gl.uniform2f(u.u_snowWet,snow,wet);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.blendFuncSeparate(gl.DST_COLOR,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
      gl.drawArraysInstanced(gl.TRIANGLES,0,count,end-first);
      gl.blendFunc(blend?.[0]??gl.ONE,blend?.[1]??gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    },
    destroy(){
      gl.deleteBuffer(patch);
      gl.deleteBuffer(instance);
      gl.deleteVertexArray(vao);
    },
  };
}
