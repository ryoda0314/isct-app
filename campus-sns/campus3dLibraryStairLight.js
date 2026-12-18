// The glazing runs immediately outside the folded tread and riser
// profile. Intersect its reflection with the sloping line through the
// nosings, then resolve the nearest horizontal tread on that line.
// Extents are from the same run table as the walk surfaces.
import { coreRun } from "./campus3dLibraryCorePlan.js";

const dec=x=>Number(x).toFixed(6);
function profile(id,upper){
  const r=coreRun(id);
  const deck=r.z*r.lower/(r.lower+r.upper),base=id==="2f"?4.8:0;
  const [x,end,count,z]=upper?[r.far,r.end,r.upper,deck]:[r.start,r.near,r.lower,0];
  return `vec4(${[x,end,(x-end)/(count-1),base+z].map(dec).join(",")})`;
}

export const STAIR_PANES=`
vec4 stairGlass(vec3 a,vec3 r,float fres) {
  bool high=a.z>4.76;
  float rise=high?.17:.14117647;
  vec4 lo=high?${profile("2f",false)}:${profile("1f",false)};
  vec4 hi=high?${profile("2f",true)}:${profile("1f",true)};
  float stripe=0.,shade=0.,panel=0.;
  for(int i=0;i<2;i++){
    vec4 f=i==0?lo:hi;
    float k=rise/f.z;
    float dz=a.z-f.w-rise+k*(a.x-f.x);
    float d=dz/max(.001,-r.z-k*r.x);
    if(d<0. || d>8.)continue;
    vec2 xy=a.xy+r.xy*d;
    float b=23.071;
    float fw=.007+.012*d;
    float u=1.-smoothstep(.612-fw,.658+fw,abs(xy.y-b));
    u*=smoothstep(f.y-.036,f.y+.022,xy.x)*(1.-smoothstep(f.x-.027,f.x+.044,xy.x));
    float period=abs(fract((f.x-xy.x+.016)/f.z+.5)-.5)*f.z;
    float lip=1.-smoothstep(.008-fw,.021+fw,period);
    float sheen=1.-smoothstep(.013,.032+fw,abs(abs(xy.y-b)-.622));
    stripe=max(stripe,lip*u);
    shade=max(shade,(1.-lip)*u);
    panel=max(panel,sheen);
  }
  vec3 tint=mix(vec3(.736,.787,.798),vec3(.22,.23,.245),shade*.902);
  tint+=vec3(.219,.204,.166)*min(1.,stripe+panel);
  float alpha=min(.634,.058+.248*fres+(.118+.373*fres)*max(stripe,shade)+.107*stripe+.073*panel);
  return vec4(tint*alpha,alpha);
}
`;

export const STAIR_LIGHT=`
// The two warm spots in the well are below the ground-floor slab.
// Tilt the cones inward. A narrower patch is visible at the base of
// each lamp, while the opposite wall receives only scattered light.
float coreSpot(vec3 a,vec3 lamp) {
  vec3 v=a-lamp;
  float dz=-v.z;
  float range=.145+.359*clamp(dz,0.,2.86);
  v.y-=.084*dz;
  float width=dot(v.xy,v.xy)/(range*range);
  float rim=1.-smoothstep(.83,1.34,width);
  return rim*smoothstep(.02,.224,dz)/(1.+width*.699+.12*dz*dz);
}
float lampGlint(vec3 a,vec3 r,vec3 p,float rough) {
  vec3 v=p-a;
  float d=dot(r,v);
  vec3 off=v-r*d;
  return smoothstep(.15,.63,d)*(.73+.27*min(1.,r.z))*
    exp(-dot(off,off)/(.008+rough*d*d));
}
vec3 coreRubber(vec3 b,vec3 a,vec3 n,vec3 r,float fres,float day) {
  if(n.z<.802)return b*.761;
  vec2 f=a.xy*vec2(71.,103.);
  float grain=castNoise(f);
  float lump=castNoise(f*.137);
  vec3 ray=normalize(r+vec3(.019*lump,.016*grain,.039*castNoise(f*.079)));
  float depth=1./max(.132,ray.z);
  float stretch=(1.-smoothstep(.078,.333,ray.z));
  float centre=a.y-23.07;
  float side=smoothstep(.426,.689,abs(centre));
  float gloss=.967+.214*grain+.194*lump;
  float spot=0.;
  float intensity=0.;
  vec3 source=vec3(.987,.971,.945);
  if(a.z<-.066){
    vec3 p=vec3(-3.557,22.613,-1.012),q=vec3(-1.242,22.604,-1.637);
    spot=lampGlint(a,ray,p,.015)+lampGlint(a,ray,q,.012);
    float shine=coreSpot(a,p)+coreSpot(a,q);
    source=vec3(1.,.817,.615);
    intensity=.047+.081*shine;
  }else{
    // Grazing highlights along the reflected window mullions.
    float nearWindow=max(.008,ray.y);
    float d=(24.21-a.y)/nearWindow;
    float screen=1.-smoothstep(1.068,4.42,d*ray.z);
    float t=a.x+d*ray.x;
    float band=1.-smoothstep(.036,.155+.016*d,abs(fract(t/1.22)-.5));
    float whiteWall=smoothstep(.549,.739,abs(centre+1.193*depth*ray.y));
    intensity=.064+.089*whiteWall+screen*(.075+.163*band+.069*day);
    if(a.z<4.772){
      spot=lampGlint(a,ray,vec3(1.341,23.092,3.259),.026);
      spot+=.67*lampGlint(a,ray,vec3(-2.079,23.294,4.379),.011);
    }else{
      spot=lampGlint(a,ray,vec3(1.801,23.074,7.337),.016);
      spot+=.64*lampGlint(a,ray,vec3(-2.837,23.361,8.456),.014);
    }
  }
  // Low-amplitude break-up is fixed to the floor while the image
  // of the light stretches and follows the moving eye.
  float response=(.654+fres*.667+.173*stretch)*gloss*(1.-side*.675);
  return b*(1.+.119*grain-.224*side)+source*(intensity+.529*spot)*response;
}

vec3 coreLighting(vec3 lit,vec3 rgb,vec3 a,vec3 n,vec3 r,float fres,float id,float day){
  if(id==88.)return coreRubber(lit,a,n,r,fres,day);
  float age=smoothstep(-4.12,-.13,a.z);
  if(a.z<.004){
    vec3 p=vec3(-3.557,22.613,-1.012),q=vec3(-1.242,22.604,-1.637);
    float lamp=coreSpot(a,p)+coreSpot(a,q);
    // Decouple the near wall scallop from the beam on the tread.
    // The edge grazes the formwork a few cm below the can.
    vec2 ray=p.xz-a.xz,second=q.xz-a.xz;
    float scallop=(1.-smoothstep(.539,.911,abs(ray.x)/(.044+.251*max(0.,ray.y))))*
      smoothstep(.061,.258,ray.y)*(1.-smoothstep(1.712,2.99,ray.y));
    scallop+=(1.-smoothstep(.539,.911,abs(second.x)/(.044+.243*max(0.,second.y))))*
      smoothstep(.061,.258,second.y)*(1.-smoothstep(1.619,2.75,second.y));
    lamp+=.658*scallop*(1.-smoothstep(22.379,22.797,a.y));
    float glow=exp(-.523*dot(a.xz-p.xz,a.xz-p.xz))+.944*exp(-.603*dot(a.xz-q.xz,a.xz-q.xz));
    float landing=smoothstep(-5.31,-3.744,a.x)*(1.-smoothstep(-2.52,-.42,a.z));
    vec3 light=mix(vec3(.816,.793,.748),vec3(.563,.55,.542),age);
    light+=vec3(.135,.062,.013)*landing+vec3(1.,.797,.61)*(.095*glow+.495*lamp);
    vec3 material=(id==89.?mix(rgb,lit,.211):rgb);
    return mix(lit,material*light,(id==89.?.828:.471));
  }
  float column=1.-smoothstep(.021,.22,abs(a.x+.321*a.z+1.846));
  float edge=1.-smoothstep(.004,.149,min(abs(a.y-22.36),abs(a.y-23.789)));
  float over=smoothstep(.58,1.19,-n.z);
  float open=smoothstep(-2.584,1.617,a.x);
  float soft=.851+.039*n.x+.021*n.z+.037*column+.089*day;
  vec3 bounce=vec3(1.,.998,.982)*soft+vec3(.062,.049,.039)*open;
  if(id==89.)bounce*=.901;
  vec3 base=rgb*bounce;
  float mixin=(id==84.?.628:.349);
  if(id==84. && rgb.r>.69 && (over>.23 || edge>.29))mixin=.807;
  return mix(lit,base,mixin);
}
`;
