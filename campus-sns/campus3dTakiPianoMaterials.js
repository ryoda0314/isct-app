// Upright in the lower hall. 66 is fixed black lacquer, 67 the
// rotating fallboard, 68 the pulled-out bench. Positions in metres.
// Both views occur in the walks. In the daytime view the key cover
// is open. Moving down to the seated eye also opens it at night.
import { C, S } from "./campus3dTakiSpace.js";

export const EBONY=66, KEY_COVER=67, PIANO_STOOL=68;
export const PIANO_VERTEX=`
  if(material>.257 && material<.2685) {
    mat2 axes=mat2(${C},${S},-${S},${C});
    vec3 q=plazaPoint(vec3(p.x,-p.y*.9966762,a_pos.z));
    vec3 view=plazaPoint(vec3(u_metalEye.x*u_metalEye.w,-u_metalEye.y*u_metalEye.w*.9966762,u_metalEye.z));
    vec3 normal=vec3(axes*vec2(n.x,-n.y),n.z);
    float sit=1.-smoothstep(.053,.43,length((view-vec3(11.205,14.702,-6.738))*vec3(1.,1.,1.58)));
    vec3 old=q;
    if(material>.2645)q.y+=.283*sit;
    else if(material>.2607){
      float angle=1.708*max(sit,1.-smoothstep(.27,.64,u_night.x));
      float c=cos(angle),s=sin(angle);
      mat2 turn=mat2(c,s,-s,c);
      vec2 hinge=vec2(14.191,-7.216);
      q.yz=hinge+turn*(q.yz-hinge);
      normal.yz=turn*normal.yz;
    }
    vec2 d=q.xy-old.xy;
    vec2 dx=vec2(dot(axes[0],d),dot(axes[1],d));
    gl_Position=u_matrix*vec4(a_pos+vec3(dx/vec2(u_metalEye.w,-.9966762*u_metalEye.w),q.z-old.z),1.);
    // Interpolate the unnormalised reflection; all vertices of the
    // long front share a normal, so this remains affine on each face.
    // The strip above the hinge is gently convex. Interpolate the
    // end tangents here, without tessellating each reflected light.
    if(material<.2607 && abs(normal.y)>.69 && abs(normal.y)<.83 &&
        abs(normal.z)>.49 && old.y>14.125 && old.z> -7.2 && old.z< -7.13){
      float tilt=mix(.463,.862,smoothstep(-7.197,-7.132,q.z));
      normal=vec3(0.,cos(tilt),sin(tilt));
    }
    vec3 N=normalize(normal+vec3(.000001));
    vec3 r=reflect(q-view,N);
    float edge=1.-abs(dot(N,normalize(r+vec3(.000001))));
    float strip=1.-smoothstep(.012,.07,abs(abs(N.z)-.698));
    float fresnel=edge*edge*edge;
    float soften=material>.2645?.47:1.;
    v_color.rgb+=vec3(.997,.961,.941)*(.083*fresnel+.043*strip)*soften*u_alpha;
    v_uv=vec4(q,r.z);
    v_finish.yz=r.xy;
    v_finish.w=.4*sit;
  }
`;

// The apparent second stool at 67.63 s is a reflection. Intersect
// the reflected ray with the cushion and four legs of the *same*
// piece of furniture. No second mesh, pick target or rendered image.
export const PIANO_REFLECTION=`
float blackCaseHit(vec3 at,vec3 dir,vec3 halfBox) {
  vec3 t=-at*dir;
  vec3 k=abs(dir)*halfBox;
  vec3 low=t-k,high=t+k;
  float enter=max(max(low.x,low.y),max(.0005,low.z));
  float leave=min(high.x,min(high.y,high.z));
  float softness=.004+.048*smoothstep(.35,2.84,enter);
  return smoothstep(-softness,softness,leave-enter);
}
// Simplified silhouettes of a table group in the polished front. The
// bevels and high keys only subtend a few pixels in the reflection.
float blackSeat(vec3 q,vec3 inv,bool side) {
  if(side){q=q.yxz;inv=inv.yxz;}
  float seat=blackCaseHit(q-vec3(0.,0.,.406),inv,vec3(.203,.198,.021));
  seat+=blackCaseHit(q-vec3(0.,-.195,.586),inv,vec3(.186,.022,.173));
  for(int i=0;i<4;i++){
    vec2 leg=vec2(i<2?-.179:.179,i==0||i==2?-.171:.171);
    seat+=blackCaseHit(q-vec3(leg,.207),inv,vec3(.009,.009,.2));
  }
  return min(1.,seat);
}
float blackGroup(vec3 q,vec3 inv){
  float top=blackCaseHit(q-vec3(0.,0.,.685),inv,vec3(.497,.497,.026));
  float foot=blackCaseHit(q-vec3(0.,0.,.344),inv,vec3(.051,.051,.326));
  foot+=blackCaseHit(q-vec3(0.,0.,.012),inv,vec3(.27,.27,.011));
  return min(1.,top*.48+foot*.819);
}
vec3 blackCase(vec3 pos,vec3 ray,float slide,vec3 color,bool bench) {
  vec3 p=pos+vec3(0.,0.,8.);
  vec3 d=normalize(ray+vec3(.00001));
  float up=smoothstep(-.081,.21,d.z);
  float below=smoothstep(.095,.52,-d.z);
  vec3 ceiling=vec3(.431,.436,.439);
  vec3 reflected=mix(vec3(.525,.49,.444),ceiling,up);
  // The horizontal band is distant plaster, then the floor. Fade out
  // its grain before the reflected ray becomes parallel to the boards.
  vec2 ground=p.xy+d.xy*(p.z/max(.128,-d.z));
  float rings=cos(ground.x*33.87+.12*sin(1.73*ground.y));
  reflected*=mix(.771,1.,below)+below*(.017*rings+.034*sin(3.07*ground.x));
  reflected*=mix(.83,1.,smoothstep(.1,1.04,p.z));
  vec3 inv=sign(d+.00001)/max(abs(d),vec3(.0001));
  if(d.z<.02 && p.z>.315 && !bench){
    float hall=blackGroup(p-vec3(11.94,17.95,0.),inv);
    hall+=blackGroup(p-vec3(9.48,17.56,0.),inv);
    hall+=blackGroup(p-vec3(8.70,15.58,0.),inv);
    hall+=.55*blackSeat(p-vec3(11.869,17.223,0.),inv,false);
    hall+=.73*blackSeat(p-vec3(11.198,17.953,0.),inv,true);
    hall+=.51*blackSeat(p-vec3(12.635,18.062,0.),inv,true);
    hall+=.66*blackSeat(p-vec3(10.117,17.358,0.),inv,true);
    hall+=.64*blackSeat(p-vec3(9.351,15.635,0.),inv,true);
    hall+=.61*blackSeat(p-vec3(9.202,16.909,0.),inv,false);
    reflected*=1.-.718*(1.-exp(-1.38*hall))*smoothstep(-.02,.048,-d.z);
    // The keybed casts a dark line across the back of the instrument.
    if(p.z<.629)reflected*=mix(.43,1.,smoothstep(.014,.18,.614-p.z));
  }
  if(!bench && p.z<1.04){
    vec3 q=p-vec3(11.205,14.419+.283*slide,0.);
    float silhouette=blackCaseHit(q-vec3(0.,0.,.414),inv,vec3(.296,.175,.067));
    for(int j=0;j<4;j++){
      vec2 foot=vec2(j<2?-.251:.251,j==1||j==3?-.144:.144);
      silhouette+=blackCaseHit(q-vec3(foot,.176),inv,vec3(.021,.021,.173));
    }
    reflected*=1.-.846*min(1.,silhouette);
  }
  // The same grid of ceiling lenses as the hall track model. As
  // the eye moves, the brightest reflection crosses the brass line.
  vec2 lid=p.xy+d.xy*((2.914-p.z)/max(.081,d.z));
  vec2 pitch=vec2(2.13,2.067);
  vec2 grid=clamp(floor((lid-vec2(8.253,15.078))/pitch+.5),vec2(-3.,0.),vec2(2.,2.));
  vec2 lens=lid-vec2(8.253,15.078)-pitch*grid;
  float r2=dot(lens,lens);
  float glow=(.872*exp(-95.*r2)+.14*exp(-8.*r2))*smoothstep(.12,.37,d.z);
  if(d.z>.1 && lid.x<13.6 && lid.y<20.23) {
    float beam=1.-smoothstep(.102,.214,abs(lens.y-.31));
    float steel=1.-smoothstep(.012,.046,abs(lens.y+.054));
    reflected*=1.+.16*beam-.32*steel;
  }
  float soft=bench?smoothstep(.084,.127,color.r):0.;
  float upface=smoothstep(.017,.968,d.z);
  float gain=mix(.204+.174*upface,.061,soft);
  // Elliptical highlights around the padded welt and the two buttons.
  float leather=0.;
  if(bench){
    float u=abs(p.x-11.205);
    float v=abs(p.y-14.419-.283*slide);
    float welt=abs(max(u-.29,v-.169));
    float button=abs(length(vec2(u-.142,v))-.012);
    leather=(.079*exp(-257.*welt)+.242*exp(-279.*button))*smoothstep(.432,.481,p.z);
    gain*=mix(.78,1.,soft);
  }
  if(!bench && p.z>.728 && p.z<.983 && p.y<14.228 && d.z<-.11) {
    // With the lid open the moving white and black notes are visible
    // one more time in the lacquer. Use the same A0/C8 interval.
    vec2 keys=p.xy+d.xy*((.738-p.z)/d.z);
    float index=(11.8085-keys.x)/.023673;
    if(index>0. && index<52. && keys.y>14.213 && keys.y<14.372){
      float stepNo=mod(floor(index-.5),7.);
      float ink=1.-smoothstep(.208,.32,abs(fract(index-.5)-.5));
      if(stepNo==1. || stepNo==4. || keys.y>14.318)ink=0.;
      float gap=1.-smoothstep(.406,.497,abs(fract(index)-.5));
      reflected=mix(vec3(.066),vec3(.716,.681,.618),gap*(1.-ink));
    }
  }
  vec3 ink=color+reflected*gain+vec3(1.,.981,.917)*(glow*(1.-.923*soft)+leather);
  if(bench)ink*=.834;
  return ink;
}
`;
