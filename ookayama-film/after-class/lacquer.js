// Polished, gently rough black lacquer on the open fallboard.
// The same animated meshes are drawn through a camera reflected in the actual
// plane. The oblique near plane clips everything behind the face of the wood.
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
export function lacquer(scene){
 const shader={
   name:'PianoLacquer',
   uniforms:{color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null},depthMap:{value:null},inverseClip:{value:new T.Matrix4()}},
   vertexShader:`
     uniform mat4 textureMatrix;
     varying vec4 reflectionUV;
     varying vec3 toEye;
     varying vec3 faceNormal;
     varying vec2 local;
     void main(){
       reflectionUV=textureMatrix*vec4(position,1.);
       vec4 p=modelViewMatrix*vec4(position,1.);
       toEye=-p.xyz;faceNormal=normalMatrix*normal;local=uv;
       gl_Position=projectionMatrix*p;
     }`,
   fragmentShader:`
     uniform sampler2D tDiffuse,depthMap;
     uniform mat4 inverseClip;
     uniform vec3 color;
     varying vec4 reflectionUV;
     varying vec3 toEye,faceNormal;
     varying vec2 local;
     float travel(vec2 st){
       float d=texture2D(depthMap,st).r;
       vec4 q=inverseClip*vec4(st*2.-1.,d*2.-1.,1.);
       return max(0.,length(q.xyz/q.w)-length(toEye));
     }
     vec3 reflected(vec2 st){
       // The keybed is lit. The area back towards the bench falls into shade.
       float dist=travel(st);
       float lit=1.-.982*smoothstep(184.,514.,dist);
       return texture2D(tDiffuse,st).rgb*lit;
     }
     void main(){
       vec2 uv=reflectionUV.xy/reflectionUV.w;
       float ct=clamp(dot(normalize(faceNormal),normalize(toEye)),0.,1.);
       // Broaden the reflection gradually with distance from the keyboard.
       // Sample the HDR reflected view in linear light, before the lens pass.
       vec2 unit=1./vec2(textureSize(tDiffuse,0));
       float sigma=.62+1.2*smoothstep(.04,.9,local.y)+1.47*smoothstep(96.,390.,travel(uv));
       float total=1.;
       vec3 reflection=reflected(uv);
       vec2 dir=vec2(1.,0.);
       for(int i=0;i<24;i++){
         dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
         float t=(.43+float(i))/24.;
         vec2 p=uv+unit*dir*sigma*sqrt(t)*2.42;
         float w=exp(-2.92*t);
         reflection+=reflected(p)*w;
         total+=w;
       }
       reflection/=total;
       float fresnel=.038+.65*pow(1.-ct,5.);
       vec3 undercoat=color*mix(.64,1.12,smoothstep(.0,1.,local.y));
       vec3 coated=undercoat*(1.-fresnel)+reflection*vec3(.966,.983,1.)*fresnel;
       gl_FragColor=vec4(coated,1.);
       #include <colorspace_fragment>
     }`
 }
 const w=1536
 const panel=new Reflector(new T.PlaneGeometry(1413,179),{
   textureWidth:w,textureHeight:w*9/16,color:0x171923,multisample:2,
   clipBias:0,shader
 })
 const target=panel.getRenderTarget()
 target.depthTexture=new T.DepthTexture(w,w*9/16,T.UnsignedIntType)
 const uniforms=panel.material.uniforms
 uniforms.depthMap.value=target.depthTexture
 const capture=panel.onBeforeRender
 panel.onBeforeRender=function(renderer,scene,camera,...args){
   capture.call(this,renderer,scene,camera,...args)
   // Reflector uses an oblique clip plane, so unproject with that exact matrix.
   uniforms.inverseClip.value.copy(panel.camera.projectionMatrix).invert()
 }
 panel.name='Lacquered fallboard'
 panel.rotation.x=-.109
 const n=new T.Vector3(0,0,1).applyEuler(panel.rotation)
 panel.position.set(0,878,79.5).addScaledVector(n,11.86)
 scene.add(panel)
 return panel
}

