import * as T from 'three'
export function concertLens(renderer,stage,eye){
 const {width:w,height:h}=renderer.domElement
 const z=new T.DepthTexture(w,h,T.UnsignedIntType)
 const rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true,depthTexture:z,samples:4,colorSpace:T.SRGBColorSpace})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={col:{value:rt.texture},depthMap:{value:z},size:{value:new T.Vector2(w,h)},fov:{value:1},focus:{value:360},fstop:{value:3},time:{value:0}}
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
 vertexShader:`
 varying vec2 tex;
 void main(){tex=uv; gl_Position=vec4(position.xy,0.,1.);}
 `,
 fragmentShader:`
 uniform sampler2D col,depthMap;
 uniform vec2 size;
 uniform float fov,focus,fstop,time;
 varying vec2 tex;
 float dep(vec2 q){return 78000./(6500.-texture2D(depthMap,q).r*6488.);}
 vec3 point(vec2 q){return dep(q)*vec3((q-.5)*vec2(1.7777778,1.)*fov,1.);}
 float noise(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
 void main(){
  vec2 pix=1./size;
  vec3 p=point(tex);
  float n=noise(floor(gl_FragCoord.xy));
  float d=p.z;
  vec3 dx=p-point(tex-vec2(pix.x,0.)),ex=point(tex+vec2(pix.x,0.))-p;
  vec3 dy=p-point(tex-vec2(0.,pix.y)),ey=point(tex+vec2(0.,pix.y))-p;
  vec3 normal=-normalize(cross(abs(dx.z)<abs(ex.z)?dx:ex,abs(dy.z)<abs(ey.z)?dy:ey));
  float occlusion=0.;
  vec2 unit=vec2(.5625,1.);
  vec2 r=vec2(cos(1.2*n),sin(1.2*n));
  float blur=clamp((abs(focus/d-1.)*fstop-.75)*size.y/1080.,0.,24.);
  vec3 color=texture2D(col,tex).rgb*1.5;
  float weight=1.5;
  for(int i=0;i<32;i++){
    r=mat2(-.73737,.67549,-.67549,-.73737)*r;
    float s=(float(i)+.65)/32.;
    vec2 a=tex+r*unit*(.8+s*s*38.)/(fov*d);
    vec3 v=point(a)-p;
    float l=length(v);
    occlusion+=max(0.,dot(normal,v)/max(l,.01)-.09)*(1.-smoothstep(4.,48.,l));
    vec2 q=tex+pix*r*max(.43,blur)*sqrt(s);
    float w=blur<1.?1.:smoothstep(-.085,.0,dep(q)/d-.881);
    vec3 sampleColor=texture2D(col,q).rgb;
    color+=w*sampleColor;weight+=w;
  }
  color=color/weight;
  color*=1.-min(.59,occlusion*.085);
  color=mix(color,color*vec3(1.048,.992,.957),smoothstep(.05,.83,color.r));
  color+=vec3(.0104,.0116,.0175)*(1.-smoothstep(.012,.18,color.g));
  vec2 v=(tex-.5)*vec2(1.18,1.);
  color*=1.-.213*smoothstep(.27,.821,length(v));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=.013*(noise(gl_FragCoord.xy+floor(time*30.)*vec2(7.1,3.2))-.5);
 }
 `})
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 // Resolve several actual subframes through a short shutter. Accumulate in
 // linear light so black keys don't darken the edge of the moving skin.
 const acc=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,colorSpace:T.LinearSRGBColorSpace})
 const finalScene=new T.Scene()
 const resolve=new T.ShaderMaterial({uniforms:{bufferImage:{value:acc.texture},ratio:{value:1}},
 depthTest:false,depthWrite:false,vertexShader:mat.vertexShader,fragmentShader:`
 varying vec2 tex;
 uniform sampler2D bufferImage;
 uniform float ratio;
 void main(){
  gl_FragColor=vec4(texture2D(bufferImage,tex).rgb*ratio,1.);
  #include <colorspace_fragment>
 }`})
 finalScene.add(new T.Mesh(new T.PlaneGeometry(2,2),resolve))
 mat.transparent=true;mat.blending=T.AdditiveBlending
 return (t,camera,sample=0,count=1)=>{
   uniforms.time.value=t;uniforms.fov.value=2*Math.tan(Math.PI*eye.fov/360)
   uniforms.focus.value=camera[8]||eye.position.distanceTo(new T.Vector3(...camera.slice(3,6)))
   uniforms.fstop.value=camera[9]??18
   renderer.setRenderTarget(rt);renderer.render(stage,eye)
   renderer.setRenderTarget(acc);renderer.autoClear=false
   if(!sample){
     renderer.setClearColor(0,0);renderer.clear(true,false,false)
   }
   renderer.render(scene,cam)
   renderer.autoClear=true
   if(sample===count-1){
     resolve.uniforms.ratio.value=1/count
     renderer.setRenderTarget(null)
     renderer.render(finalScene,cam)
   }
 }
}
