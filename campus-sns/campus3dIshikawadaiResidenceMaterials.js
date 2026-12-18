// Wall and gate finishes have 3D coordinates in the residence frame.
// The street function runs only on surveyed paving added by the house
// and family-block builders. Edited outlines remove those patches.
export const RESIDENCE_COAT=134/255;
export const RESIDENCE_VERTEX=`
  if(abs(material*255.-134.)<.25){
    vec2 delta=p*vec2(1.,-.9966762)-vec2(61.455575,-485.5172);
    vec2 q=vec2(dot(delta,vec2(.993254,-.11596)),dot(delta,vec2(.11596,.993254)));
    // In the gallery, the wall behind the stair is more than a metre
    // behind the rail. The front of the parapet receives reflected sky.
    v_uv=vec4(q,a_pos.z-24.9,dot(p,vec2(n.y,-n.x)));
    v_color.rgb=(.632*(ambient+direct)+vec3(.392,.382,.362))*a_color.rgb*u_alpha;
    v_finish.w=1.;
  }
`;
export const RESIDENCE_FRAGMENT=`
  if(abs(mat*255.-134.)<.25){
    vec2 q=v_uv.xy;
    float h=v_uv.z,eye=v_finish.y;
    bool east=q.x>26.;
    float level=mod(h-(east?3.342:.947)+.006,2.804);
    float foot=1.-smoothstep(.045,.499,h-(east?2.352:-.017));
    vec2 st=abs(v_finish.z)>.71?q:v_uv.wz;
    float close=1.-smoothstep(17.,48.,eye);
    float stain=swell(st*vec2(9.34,1.231));
    float grain=swell(st*29.612);
    float dust=swell(st*vec2(1.13,1.62));
    float streak=stain*.609+dust*.391;
    float exposed=1.;
    float lamp=0.;
    if(east && q.y<5.48){
      float line=q.x<58.175 ? .2526*q.x-18.526 : min(.2183*q.x-14.953,.0206*q.x+.943);
      float reveal=q.y-line;
      float sky=smoothstep(-1.26,-.085,reveal);
      float soffit=smoothstep(1.692,2.605,level);
      float stepWall=max(1.-smoothstep(2.34,3.74,abs(q.x-75.92)),
                         1.-smoothstep(2.41,3.84,abs(q.x-43.95)));
      exposed=mix(.68+.32*sky-.093*soffit, .612+.366*smoothstep(.372,2.286,reveal),stepWall);
      float light=stepWall*(1.-smoothstep(.081,2.64,abs(reveal-1.23)));
      lamp=light*(.22+.776*(1.-smoothstep(.067,1.31,abs(level-2.18))));
      lamp+=.221*soffit*(1.-sky);
    }else if(!east){
      exposed=.932-.165*smoothstep(1.753,2.578,level);
      lamp=.215*(1.-smoothstep(.04,1.734,abs(level-2.28)));
    }
    float ramp=east ? 1.-smoothstep(3.395,4.427,q.y) : 0.;
    float grime=foot*(.216+.34*streak)+.059*(1.-ramp)*stain;
    col*=exposed*max(.49,1.-grime+.065*(dust-.5)+close*(.075*(grain-.5)+.067*(stain-.5)));
    col+=vec3(.176,.13,.095)*lamp*u_night.x;
  }
`;
export const RESIDENCE_STREET=`
vec3 residenceRoad(vec3 color,vec2 p,float h,float shadow){
  vec2 along=vec2(.993254,-.115960);
  vec2 across=vec2(-along.y,along.x);
  vec2 o=p-vec2(61.455575,-485.5172);
  vec2 q=vec2(dot(o,along),dot(o,across));
  vec2 sun=vec2(dot(u_paverSun.xy,along),dot(u_paverSun.xy,across));
  float day=u_paverSun.z;
  if(q.y < -22.82){
    vec2 t=q-vec2(14.257,-34.437);
    float contact=1.-smoothstep(.17,1.83,length(t));
    float canopy=1.-smoothstep(2.933,4.699,length(t+sun*8.91));
    float spread=elsiWear(q*1.321)*.432+elsiWear(q*3.792)*.568;
    float shade=canopy*smoothstep(.268,.679,spread);
    float fade=smoothstep(22.895,24.742,-q.y)*(1.-smoothstep(22.1,23.58,q.x));
    color*=1.-fade*(.456*contact+.295*shade*day);
    color+=vec3(.092,.083,.064)*day*fade*(1.-shade)*(1.-shadow*.76);
    float lamp=1./(1.+dot(q-vec2(3.618,-26.692),q-vec2(3.618,-26.692))*.38);
    return color+u_night.x*vec3(.293,.247,.168)*lamp;
  }
  // Distance to the fence and the changing alignment of the north wall.
  float rail=clamp(4.739+max(0.,q.x-63.017)*.426,4.739,11.233);
  float face=q.x<58.175 ? .2526*q.x-18.526 : min(.2183*q.x-14.953,.0206*q.x+.943);
  float curb=abs(q.y-rail);
  if(q.x>79.93)curb=abs(q.y-11.14+.088*(q.x-79.947));
  float foot=min(abs(q.y-face),curb);
  vec2 stair=q-vec2(75.58,1.545);
  vec2 stepFrame=vec2(dot(stair,vec2(.977,.213)),dot(stair,vec2(-.213,.977)));
  // The short north access runs between I9 and two utility buildings.
  float neck=smoothstep(11.27,13.54,q.y);
  float side=min(abs(77.148-q.x),abs(81.926-q.x));
  foot=mix(min(foot,abs(stepFrame.y-2.403)*(1.+.34*max(0.,abs(stepFrame.x)-3.8))
    + max(0.,abs(stepFrame.x-.877)-3.208)),side,neck);
  float lampBase=length(q-vec2(30.126,1.343));
  float contact=1.-smoothstep(.026,.316,min(foot,lampBase-.129));
  // Lamp, shelter posts and seated-height furniture cast short
  // contact shadows even when the direct sun is below the horizon.
  vec2 canopy = q.y>7.2 ? vec2(60.89,14.491) : vec2(45.225,2.837);
  vec2 relative = abs(q-canopy);
  float post=length(vec2(min(relative.x,abs(relative.x-2.967)),q.y-canopy.y-.764));
  contact=max(contact,1.-smoothstep(.047,.306,post));
  vec2 bench=abs(q-vec2(43.809,.2));
  contact=max(contact,.71*(1.-smoothstep(.014,.37,length(max(bench-vec2(.847,.2),vec2(0.))))));
  float wear=elsiWear(q*2.729);
  float grain=elsiGrain(floor(q*114.491));
  float grit=elsiWear(q*57.332);
  float dust=elsiWear(q*12.825);
  float shape=.491*dust+.286*wear+.223*grit;
  float edge=smoothstep(23.48,25.33,q.x)*(1.-smoothstep(22.639,24.762,q.y));
  float speckle=.253*(grain-.5)+.082*(grit-.5)+.081*(shape-.5);
  color*=1.+edge*(speckle-.355*contact-.112*(1.-smoothstep(.189,.955,foot)));
  if(day>.001){
    // Project the main slab and both landings with the live sun.
    vec2 ray=q+sun*max(0.,36.755-h);
    float roof=ray.x<58.175?.2526*ray.x-18.526:min(.2183*ray.x-14.953,.0206*ray.x+.943);
    float stairOut=max(1.-smoothstep(2.387,2.497,abs(ray.x-75.949)),
                       1.-smoothstep(2.393,2.542,abs(ray.x-43.887)));
    float cover=(1.-smoothstep(-.075,.085,ray.y-roof-stairOut*2.416))*
      smoothstep(28.767,29.031,ray.x)*(1.-smoothstep(88.72,88.935,ray.x));
    // Light through the crowns above the bend and behind the fence.
    vec2 flow=q+sun*5.036;
    float foliage=1.-smoothstep(1.53,4.179,length(flow-vec2(67.206,7.953)));
    foliage=max(foliage,1.-smoothstep(2.18,5.137,length(flow-vec2(59.77,9.634))));
    float glints=elsiWear(flow*4.24)*.493+elsiWear(flow*1.427)*.397+.11*grit;
    float leaf=foliage*smoothstep(.318,.593,glints);
    vec2 huts=q+sun*max(0.,30.65-h);
    float shade=neck*smoothstep(81.806,82.013,huts.x);
    // Cast from the two distinct heights, along the current sun.
    vec2 d=abs(q+sun*max(0.,(q.y>7.2?29.76:29.28)-h)-canopy);
    float roofShadow=(1.-smoothstep(3.025,3.166,d.x))*(1.-smoothstep(1.199,1.364,d.y));
    float beam=(1.-cover)*(1.-leaf*.848)*(1.-shade*.878)*(1.-roofShadow*.918);
    float sett=1.-smoothstep(29.61,31.083,q.x);
    float source=day*edge*(1.-.673*shadow)*(1.-contact*.617);
    float street=mix(.622,.97,smoothstep(11.104,16.51,q.y));
    color+=vec3(.245,.217,.185)*source*(.067+.934*beam)*(.863+.274*shape)*street;
    color*=1.+day*edge*(.351*(beam-.638)-.249*leaf);
    // Fan of light across the textured blocks under the east entrance.
    color+=vec3(.148,.144,.137)*sett*source*(.634+.391*grain);
  }
  if(u_night.x>.0){
    float lamp=1./(1.+dot(q-vec2(30.126,.599),q-vec2(30.126,.599))*.218);
    lamp+=1./(1.+dot(stepFrame-vec2(2.,2.),stepFrame-vec2(2.,2.))*.416);
    color+=u_night.x*edge*vec3(.227,.192,.138)*lamp;
  }
  return color;
}
`;
