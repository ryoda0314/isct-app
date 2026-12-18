// Sample the current WebGL colour buffer before rain, paths and labels.
// Only the campus seen by this camera is available. Rays missing the
// viewport or roof field fade back to the sky, canopy and lamp solution.
export function rainScene(gl) {
  const texture=gl.createTexture();
  let w=0,h=0;
  return {
    capture(program,enabled) {
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
      // Multisampled offscreen targets need an explicit resolve. MapLibre
      // also renders to small temporary framebuffers when draping terrain.
      const valid=enabled && width>1 && height>1 && width*height<=4194304 &&
        gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)===null;
      const a=valid?width:1,b=valid?height:1;
      if (w!==a || h!==b) {
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,a,b,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        w=a;h=b;
      }
      if(valid)gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
      gl.uniform1i(program.scene,3);
      gl.uniform2f(program.viewport,valid?1/w:0,valid?1/h:0);
    },
    remove(){gl.deleteTexture(texture);}
  };
}

export const WET_SCENE_GLSL=`
uniform sampler2D u_scene;
uniform vec2 u_viewport;
uniform mat4 u_matrix;
uniform vec2 u_perM;

// First crossing of the roof field by the reflected ray. The refined
// distance determines the parallax of the windows in S__47104071/78.
vec3 wetScene(vec3 p, vec3 dir, float roughness, vec3 sky) {
  if(u_viewport.x<=0. || dir.z<.016 || dir.z>.93)return sky;
  float a=.3,b=0.;
  for(int i=1;i<=7;i++){
    float t=float(i*i)*1.07+.68;
    vec3 q=p+t*dir;
    if(rainTop(q.xy)>max(q.z,p.z+2.85)){b=t;break;}
    a=t;
  }
  bool distant=b==0.;
  if(distant)b=52.;
  else for(int i=0;i<3;i++){
    float t=.5*(a+b);
    vec3 q=p+t*dir;
    if(rainTop(q.xy)>max(q.z,p.z+2.85))b=t;
    else a=t;
  }
  vec3 hit=p+b*dir;
  vec4 clip=u_matrix*vec4(hit.x*u_perM.x,-hit.y*u_perM.y,hit.z,1.);
  if(clip.w<=0.)return sky;
  vec2 uv=clip.xy/clip.w*.5+.5;
  vec2 edge=min(uv,1.-uv);
  // A distant canopy and a skyline can be visible in the current frame
  // beyond the height samples. Preserve their colour at grazing angles.
  float confidence=distant ? .82*(1.-smoothstep(.19,.48,dir.z)) : 1.-.23*smoothstep(30.,52.,b);
  float vis=smoothstep(.002,.052,min(edge.x,edge.y))*confidence;
  if(vis<=0.)return sky;
  vec2 rad=u_viewport*(.46+roughness*27.);
  vec2 v=vec2(rad.x*.59,rad.y);
  vec3 col=texture2D(u_scene,uv).rgb*2.;
  col+=texture2D(u_scene,uv+v).rgb+texture2D(u_scene,uv-v).rgb;
  v.x=-v.x;
  col+=texture2D(u_scene,uv+v).rgb+texture2D(u_scene,uv-v).rgb;
  return mix(sky,col/6.,vis);
}`;
