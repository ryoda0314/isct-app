// The fixed panes are in the public room pass; the doors move in a
// separate layer. World and eye coordinates in the same Honkan frame.
// Reflection of the three high windows is visible at 123.50 – 125.68 s.
export const SCREEN_GLASS=`
vec4 honkanScreenGlass(vec3 world, vec3 eye, float day){
  vec3 p=world-vec3(37.876,11.505,34.30);
  vec3 v=normalize(eye-world);
  vec3 r=vec3(-v.x,v.y,-v.z);
  float rim=pow(1.-min(1.,abs(v.y)),3.);
  float light=.0;
  if(r.y>.02){
    vec2 window=p.xz+r.xz*((5.489-p.y)/r.y);
    float x=abs(abs(window.x)-7.07);
    float arc=length(vec2(min(x,abs(x-.75)),max(.0,window.y-2.72)));
    float opening=(1.-smoothstep(.193,.236,arc))*smoothstep(1.844,1.888,window.y);
    light=day*opening;
  }
  // Low ceiling lamps reflected near the rail, on either side.
  vec2 high=p.xy+r.xy*(max(0.,3.098-p.z)/max(.02,r.z));
  float axis=high.x>0.?7.032:6.851;
  vec2 delta=vec2(min(abs(abs(high.x)-axis),abs(abs(high.x)-9.79)),
                  min(abs(high.y+1.56),abs(high.y+4.204)));
  float spot=(1.-smoothstep(.057,.148,length(delta)))*step(.04,r.z);
  float a=.086+.314*rim+.401*light+.362*spot;
  vec3 tint=mix(vec3(.618,.571,.473),vec3(.791,.83,.91),rim)*(.641+.359*day);
  tint=mix(tint,vec3(.9,.968,1.),smoothstep(.01,.87,light));
  tint=mix(tint,vec3(1.,.979,.892),spot);
  return vec4(tint*a,a);
}
`;
