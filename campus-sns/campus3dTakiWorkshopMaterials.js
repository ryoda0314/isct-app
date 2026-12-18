// B2. The south windows see a sunken court in the day walk
// (IMG_1063 16.78 s). At night (IMG_1462 142.56 s), the second
// set of desks and the ceiling lights are a reflection. Trace the
// window ray in the local room grid. No second scene draw, depth
// readback, extra texture unit or camera image is needed.
export const WORKSHOP_GLASS=`
float workRibs(float y) {
  float side=y<6.7?-1.:1.;
  float span=abs(y-6.7);
  float index=min(3.,floor(span/1.79+.5));
  return side*(span-index*(index==1.?1.846:index==2.?1.798:1.775));
}
float deskRow(vec2 p) {
  // Width of the passage along the central track exceeds that
  // between tables. There is a single at the far right.
  float d=abs(abs(p.y-6.52)-2.96);
  float block=d>.945?abs(d-1.89):d;
  float edge=max(block-.693,abs(p.y-6.52)-5.57);
  if(p.x>21.99)edge=max(edge,p.y-11.395);
  return edge;
}

float deskMirror(vec3 p,vec3 ray,float end) {
  // Reflected table tops, their black lipping and narrow screens.
  float down=max(.0008,-ray.z);
  float t=(p.z-.703)/down;
  vec2 pt=p.xy+ray.xy*t;
  float i=clamp(floor((pt.x-16.724)/1.117+.5),0.,5.);
  float dx=pt.x-16.724-1.117*i-.093*step(4.5,i);
  float w=.013+min(abs(t)*.0014,.032);
  float d=max(abs(dx)-.222,deskRow(pt));
  float here=step(.0001,t)*step(t,end);
  float top=(1.-smoothstep(-w,w,d))*here;
  float rim=(1.-smoothstep(.009,.023+w,abs(d)))*here;
  float light=(.191-.052*min(1.,t*.063))*top-.078*rim;
  // Find the next upright in the reflected ray, within the band
  // that can intersect a chair back. Do not repeat this row
  // outside the room or across the centre aisle.
  float first=max(0.,(p.z-.78)/down);
  float s=ray.x>0.?1.:-1.;
  float a=first*ray.x+p.x;
  float x=17.167+(floor((a-17.167)/1.117)+step(.0001,s))*1.117;
  float k=first+(x-a)*s/max(.006,abs(ray.x));
  vec2 yz=p.yz+k*ray.yz;
  if(k>=0. && k<end && x>17.1 && x<23. && yz.y>.124 && yz.y<.815){
    float width=abs(fract((abs(yz.x-6.52)-2.96+.945)/1.89)-.5)*1.89;
    float seat=max(deskRow(vec2(x,yz.x)),abs(width-.351)-.213);
    float back=max(seat,abs(yz.y-.642)-.137);
    float prop=1.-smoothstep(.004,.028,abs(width-.6));
    float chair=.214*(1.-smoothstep(-.015,.016,back))+.053*prop;
    light=mix(light,chair,step(k,t)+step(t,k)*(1.-top));
  }
  return light;
}

float workshopMirror(vec3 p,vec3 ray) {
  float edge=ray.x<0.?14.096:25.433;
  float end=min(17.2,abs(edge-p.x)/max(.007,abs(ray.x)));
  vec3 struck=p+end*ray;
  float light=.017;
  if(struck.z>=2.834){
    float slope=max(.001,ray.z);
    vec2 under=p.xy+ray.xy*((2.834-p.z)/slope);
    vec2 lid=p.xy+ray.xy*((3.149-p.z)/slope);
    float distanceToRib=workRibs(under.y);
    float band=1.-smoothstep(-.098,.121,distanceToRib);
    float ceiling=.198+.053*band;
    ceiling-=.094*(1.-smoothstep(.063,.142,abs(distanceToRib)));
    ceiling+=.078*exp(-6.*abs(workRibs(lid.y)-.21));
    float x=(under.x-16.306)/3.214;
    float sx=abs(fract(x+.5)-.5)*3.214;
    float sy=min(abs(abs(under.y-5.92)-3.397),abs(abs(under.y-8.724)-3.526));
    float speaker=length(vec2(sx,sy));
    ceiling-=.131*(1.-smoothstep(.057,.21,speaker));
    vec2 lens=p.xy+ray.xy*((2.69-p.z)/slope);
    float proj=max(abs(lens.x-18.64)-.181,abs(abs(lens.y-6.118)-3.442)-.23);
    vec2 turned=p.xy+ray.xy*((2.566-p.z)/slope);
    proj=min(proj,max(abs(turned.x-19.445)-.247,abs(turned.y-5.918)-.211));
    ceiling-=.133*(1.-smoothstep(.027,.136,proj));
    light=mix(light,ceiling,smoothstep(2.815,2.938,struck.z));
  } else {
    float rear=smoothstep(12.78,13.73,struck.y);
    float pier=1.-smoothstep(.28,.52,abs(p.x+13.61*ray.x-20.35));
    light+=mix(.063,.079*pier-.012,rear)*smoothstep(-.25,.7,struck.z);
    light+=.026*(1.-smoothstep(.14,.91,struck.z));
    if(ray.z<-.001 && p.z>.12)light+=deskMirror(p,ray,end);
  }
  return light;
}

vec3 workshopGlass(vec3 p,vec3 eye,float sun) {
  p.z+=8.;
  vec3 ray=vec3(-eye.x/max(.053,abs(eye.y)),1.,-eye.z/max(.053,abs(eye.y)));
  float day=smoothstep(.036,.86,sun);
  float edge=1.-inversesqrt(dot(ray,ray));
  vec2 wall=p.xz+1.79*ray.xz;
  float top=smoothstep(2.,2.049,wall.y);
  float steps=smoothstep(1.96,2.026,wall.y-(16.1-wall.x)*.721);
  float stripe=.94+.06*smoothstep(.09,.29,abs(fract(wall.x/.175)-.5));
  float shade=smoothstep(.15,1.98,wall.y);
  float farLight=.292*top*stripe+.222*(1.-steps)*(1.-smoothstep(14.7,15.9,wall.x));
  farLight-=.076*shade+.111*smoothstep(20.3,24.9,wall.x);
  farLight+=.021*(swell(wall*vec2(9.,2.))-.5);
  vec3 court=mix(vec3(.162,.174,.18),vec3(.553,.608,.706),day);
  court+=vec3(.7,.71,.78)*farLight*(.063+.937*day);
  float ghost=workshopMirror(p,ray);
  float fresnel=1.+.79*edge*edge;
  return court+vec3(.956,1.,1.)*(ghost*fresnel*(1.-.53*day)+.083*edge*edge);
}`;
