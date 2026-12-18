// Daylight enters from above the dry garden. IMG_0723 557.32 s
// shows the blue cast on the white return. Two low lights rake across
// the bed at night (IMG_1462, 23.97 and 37.15 s). All inputs are mesh
// coordinates, local normals, the baked light field and the time of day.
export const GARDEN_GLASS=`
// The narrower panels are portable partitions. Keep the frames and
// the people-free scene behind them visible. Colour is pre-multiplied.
vec4 gardenPane(vec3 q,vec3 delta,float incidence,float day,bool mobile) {
  float edge=1.-min(1.,abs(incidence));
  float fade=pow(edge,3.);
  vec3 ray=normalize(delta+vec3(.0001));
  float up=-ray.z;
  float h=q.z+8.;
  float t=(3.076-h)/max(.001,up);
  float d=length(ray.xy)*t;
  float across=q.y+ray.y*t;
  float span=abs(fract((across-14.173)*.514+.5)-.5);
  float s=1.-smoothstep(.01,.045,span);
  float fall=smoothstep(.022,.09,up)*(1.-smoothstep(6.,14.1,d));
  float rib=1.-smoothstep(.037,.095,span);
  float high=(.059+.191*s-.039*step(.06,span)+.116*rib)*fall;
  float haze=smoothstep(.77,1.55,h)*(1.-smoothstep(1.56,2.76,h));
  float pale=1.-smoothstep(.018,.032,abs(fract((q.x+q.y)*.151)-.442));
  float a=mobile ? .062+.196*fade:.142+.29*fade;
  vec3 c=mix(vec3(.292,.321,.316),vec3(.652,.734,.864),day);
  if(mobile)c=vec3(.788,.816,.832);
  c+=high+.083*haze+.076*pale;
  return vec4(c*a,a);
}

// Broken rock, with light seams on a dark ground. Vary the scale of
// the grain relative to view distance. Large relief is real geometry.
vec3 hornfels(vec3 p,vec3 col,vec3 field,float distanceToEye,float day){
  vec2 st=vec2(p.y+.432*p.x,p.z+.637*p.x-.244*p.y);
  float split=swell(st*6.17);
  float layers=swell(st*vec2(14.,23.)+split*2.6);
  float near=1.-smoothstep(3.2,9.25,distanceToEye);
  float fleck=swell(st*112.);
  float value=.599+.472*split+.307*layers+.312*(fleck-.5)*near;
  float seam=1.-smoothstep(.023,.060,abs(layers+.27*split-.897));
  value+=.213*seam;
  vec3 quartz=vec3(.996,.972,.882);
  vec3 lit=col*mix(.86+.388*field,vec3(.965,.994,1.132),day);
  return lit*value+quartz*(seam*.042+near*.092*max(0.,fleck-.64));
}
// Project the broken outline of the standing stone and its lower
// shoulder from each of the gravel lights onto the plaster behind.
float cutOff(vec2 p,float slope){
  float z=abs(p.x-slope*p.y);
  float profile=1.277-.21*z-1.88*z*z;
  float shoulder=.675-1.073*pow(abs(p.x+.672),2.);
  float v=max(max(profile,shoulder),.451-1.734*pow(abs(p.x-.645),2.));
  float fine=swell(p*vec2(9.,7.))+.35*swell(p*27.);
  return 1.-smoothstep(-.034,.052,p.y-(v+.153*(fine-.666)));
}
vec3 gardenLining(vec3 q,float day){
  float b=q.y-32.501,h=q.z+8.;
  vec2 a=vec2((b+1.327)*.698,(h-.09)*.669+.105);
  vec2 c=vec2((b-1.527)*.694,(h-.09)*.605+.105);
  float shadow=.139*cutOff(a,-.188)+.212*cutOff(c,.171);
  float light=.096*cos(b*.512)*exp(-.25*h);
  float foot=.58+.42*smoothstep(.046,.374,h);
  float fall=smoothstep(.7,3.5,h);
  vec3 diffuse=mix(vec3(.494,.5,.487),vec3(.563,.639,.766),day);
  diffuse+=.074*day*fall-.047*(1.-day)*fall;
  return foot*(diffuse+light-(1.-.874*day)*shadow);
}`;
