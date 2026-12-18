// Reflection of the bike canopy and guard at Circle 1. The pane moves,
// so intersect in the local building grid, independently of the leaf.
export const CIRCLE_PANE=[0,1,1,11/255];
export const CIRCLE_VERTEX=`
  if(tag==11. && a_color.r<.01 && a_color.g>.99 && a_color.b>.99){
    vec2 sc=vec2(1.,-.9966762)*u_entranceEye.w;
    mat2 axes=mat2(.9909832,.1339862,-.1339862,.9909832);
    v_entrance=vec4(axes*(a_pos.xy*sc),a_pos.z-32.248,entryDay);
    v_color=vec4(axes*(u_entranceEye.xy*sc),u_entranceEye.z-32.248,-8.);
    if(v_entrance.x>73.){
      vec2 aim=normalize(axes*(a_normal.xy*vec2(1.,-1.)));
      vec3 ray=v_entrance.xyz-v_color.xyz;
      v_color.xyz=reflect(ray,vec3(aim,0.));
    }
  }
`;

export const CIRCLE_PANE_LIGHT=`
vec4 circlePane(vec3 p,vec3 eye,float day){
  if(p.x>73.){
    // Two pairs on the lane. The vector was reflected using the
    // individual leaf normal before interpolation. Its length does
    // not depend on the viewer's distance to the middle of the door.
    if(eye.y>0.)return vec4(.034,.038,.038,.17);
    vec2 uv=p.xz+eye.xz*(p.y+137.51)/max(.031,-eye.y);
    float light=smoothstep(1.167,1.418,uv.y);
    float block=smoothstep(75.59,75.77,uv.x);
    float sky=light*(1.-.58*block);
    float pier=1.-smoothstep(.214,.325,abs(uv.x-75.992));
    float cover=1.-smoothstep(1.31,1.769,uv.y);
    float grate=1.-smoothstep(.009,.043,abs(mod(uv.x+.012,.411)-.2055));
    vec2 hub=vec2(mod(uv.x,.714)-.357,uv.y-.242);
    float wheel=1.-smoothstep(.009,.035,abs(length(hub)-.311));
    float spoke=pow(abs(cos(atan(hub.y,hub.x+.0001)*9.)),15.);
    float frame=1.-smoothstep(.012,.044,abs(mod(uv.x-.477*uv.y,.816)-.416));
    vec3 tint=vec3(.052,.054,.073)+vec3(.128,.073,.033)*pier;
    tint+=vec3(.186,.173,.154)*(max(grate*.458,wheel*.576)+frame+.297*spoke)*cover;
    tint+=vec3(.23,.208,.133)*grate*smoothstep(.895,1.398,uv.y);
    tint+=vec3(.634,.58,.358)*sky;
    tint+=vec3(.095,.074,.041)*smoothstep(1.61,2.34,uv.y);
    float alpha=mix(.472,.873-.056*light,day);
    return vec4(tint*(.39+.61*day)*alpha,alpha);
  }
  vec3 d=eye-p;
  if(d.x>0.){
    // Looking out. A weak reflection of the lit vestibule still
    // allows the exit and steel handrail to be seen through the door.
    vec3 room=mix(vec3(.38,.32,.24),vec3(.235,.245,.235),day);
    return vec4(.154*room,.154);
  }
  vec2 uv=d.yz/min(d.x,-.024);
  // Intersection at the near and far edges of the bicycle canopy.
  vec2 a=p.yz+uv*(p.x-65.846);
  vec2 b=p.yz+uv*(p.x-57.55);
  float cover=1.-smoothstep(-124.822,-124.702,min(a.x,b.x));
  float roof=smoothstep(2.262,2.318,b.y)*(1.-smoothstep(2.251,2.289,a.y))*cover;
  float upper=smoothstep(2.26,2.32,a.y);
  float reveal=smoothstep(-124.842,-124.74,a.x);
  float sky=upper*(1.-reveal);
  float strip=(1.-smoothstep(.02,.064,abs(a.y-2.264)))*cover;
  vec3 shade=mix(vec3(.069,.074,.059),vec3(.047,.043,.035),roof);
  shade+=vec3(.681,.624,.477)*sky*(.92-.35*smoothstep(-125.272,-124.908,a.x));
  // A narrow patch of sky beside the steel stair. Only the high
  // section clears its landing in the view from sext1-ent1-1.
  float gap=smoothstep(1.912,1.967,a.y)*smoothstep(-121.248,-121.082,a.x);
  shade+=vec3(.762,.682,.49)*gap*(.436+.527*smoothstep(.019,.072,abs(mod(a.x,.137)-.068)));
  shade+=vec3(.093,.106,.124)*strip;
  // A muted reflection at knee height from the pavement and pale
  // lining. Keep the view into the room under the reflection.
  float low=1.-smoothstep(.666,1.377,p.z);
  float joint=1.-smoothstep(.001,.017,abs(a.y-.608));
  shade+=mix(vec3(.011,.018,.013),vec3(.031,.058,.078),low);
  shade+=vec3(.069,.074,.078)*joint;
  shade+=vec3(.054,.041,.009)*(1.-smoothstep(.032,.189,abs(a.x+121.641)));
  vec2 rail=p.yz+uv*(p.x-66.131);
  float bar=1.-smoothstep(.014,.043,abs(rail.y-.696));
  float upright=1.-smoothstep(.01,.027,abs(mod(rail.x+122.468+.3205,.641)-.3205));
  float steel=max(bar,upright*(1.-smoothstep(.656,.699,rail.y)));
  shade+=.119*steel*smoothstep(-127.68,-127.526,rail.x)*(1.-smoothstep(-122.514,-122.432,rail.x));
  float fres=pow(1.-abs(normalize(d).x),3.);
  float alpha=mix(.43,.757+.135*sky+.039*roof+.116*fres,day);
  return vec4(shade*(.402+.598*day)*alpha,alpha);
}
`;
