// West lobby of building 3. Work in metres along the west wall and
// into the building. The positions correspond to the actual four seats,
// two trestles and the equipment inside the two sets of sliders.
// Nearest of the 11 existing downlights in i3-1f, in the unshifted
// facade frame. Four corridor spots, two pairs, and the three offsets.
export const THREE_LIGHTS=[[.81,12.2],[4.01,12.2],[7.21,12.2],[10.41,12.2],
  [5.91,3.8],[10.41,3.8],[5.91,7.8],[10.41,7.8],[1.91,5.81],[1.91,10.30],[7.41,10.30]];
const lobbyLamps=`
float threeLamp(vec2 q){
  vec2 a=vec2(clamp(.81+3.2*floor(.5+(q.x-.81)/3.2),.81,10.41),12.2);
  vec2 b=mix(vec2(5.91,3.8),vec2(10.41,7.8),step(vec2(8.16,5.8),q));
  vec2 c=vec2(1.91,mix(5.81,10.3,step(8.055,q.y)));
  vec2 d=vec2(7.41,10.3);
  return min(min(length(a-q),length(b-q)),min(length(c-q),length(d-q)));
}
`;
export const THREE_TILE=186/255;
export const THREE_VERTEX=`
  if(material>.7279 && material<.7309){
    vec2 along=vec2(-.119992,-.992775);
    vec2 inward=vec2(-along.y,along.x);
    vec2 q=p*vec2(1.,-.996676)-vec2(113.688289,-333.38256);
    vec2 ray=eye.xy*vec2(-1.,.996676);
    v_uv=vec4(dot(q,along),dot(q,inward),dot(ray,along),dot(ray,inward));
    v_finish.z=eye.z;
    v_finish.w=abs(n.z)<.1?-a_pos.z:0.;
  }
`;
export const THREE_FRAGMENT=`
  if(mat>.7279 && mat<.7309 && v_finish.w< -1.){
    vec2 q=v_uv.xy;
    float h=-v_finish.w-30.0625;
    vec2 sun=vec2(dot(u_paverSun.xy,vec2(-.119992,-.992775)),
                  dot(u_paverSun.xy,vec2(-.992775,.119992)));
    // Cast towards the two edges of the west porch, and the return at
    // the upper level. The sign is in front of the north porch extension.
    vec2 roof=vec2(q.x,-q.y)+sun*(3.042-h);
    float shadow=smoothstep(.845,.973,roof.x)*(1.-smoothstep(6.397,6.528,roof.x))*
                 (1.-smoothstep(2.976,3.108,roof.y))*smoothstep(-.06,.01,roof.y);
    float post=(1.-smoothstep(.03,.112,abs(roof.x-1.833)))*
               (1.-smoothstep(.08,.36,abs(roof.y-1.167)));
    float sparkle=.039*(swell(vec2(q.x,h)*82.)-.5);
    float light=smoothstep(-.085,.37,sun.y)*u_paverSun.z*(1.-.832*max(shadow,post));
    vec3 signFace=vec3(.619,.597,.554)+vec3(.392,.381,.34)*light+sparkle;
    signFace*=.68+.32*smoothstep(.109,.477,h);
    col=opacity*signFace*(1.-.746*u_night.x);
  }else if(mat>.7279 && mat<.7309 && v_uv.y<-.003){
    vec2 q=vec2(v_uv.x,-v_uv.y);
    float fine=swell(q*97.976);
    float cover=swell(q*1.785)*.294+swell(q*5.8)*.422+swell(q*13.2)*.284;
    float grit=step(.774,fine)*.112+smoothstep(.474,.748,cover)*.083;
    float wear=1.-smoothstep(.125,.387,abs(q.x-.446+.201*cos(q.y*2.71)));
    float edge=min(q.x-.113,mix(1.655,2.548,step(5.18,q.y))-q.x);
    if(q.y>7.116)edge=1.218-length(q-vec2(1.33,7.116));
    float rim=smoothstep(.04,.211,edge);
    float stem=smoothstep(.131,1.21,length(q-vec2(1.01,6.11)));
    float marker=smoothstep(.0,.221,length(max(vec2(0.),abs(q-vec2(.53,2.23))-vec2(.411,.138))));
    float moss=smoothstep(.506,.736,cover)*(.93-.846*wear);
    vec3 soil=mix(vec3(.344,.278,.207),vec3(.316,.333,.163),moss);
    soil*=.699+.443*fine+.257*cover;
    soil+=vec3(.832,.708,.493)*grit;
    float sun=smoothstep(-.29,.487,dot(u_paverSun.xy,vec2(-.992775,.119992)));
    float light=.865+.331*sun*u_paverSun.z;
    float ao=(.592+.408*rim)*(.572+.428*stem)*(.581+.419*marker);
    col=opacity*soil*ao*light*(1.-.762*u_night.x);
  }else if(mat>.7279 && mat<.7309){
    vec2 q=v_uv.xy;
    float d=abs(v_finish.z);
    vec2 ray=v_uv.zw/max(.39,d);
    float day=1.-u_night.x;
    float oblique=1.-d/max(.01,v_finish.y);
    float court=1.-smoothstep(.28,6.22,q.x);
    float threshold=1.-smoothstep(.32,7.4,q.y);
    float inside=1.-smoothstep(1.51,1.87,abs(q.x-3.61));
    float foyer=(1.-smoothstep(3.32,3.63,q.y))*inside;
    float lining=min(min(q.x,q.y),min(13.-q.x,13.62-q.y));
    float edge=smoothstep(.12,.98,lining);
    vec2 t=abs(fract(q/.6+.019)-.5);
    float width=.006;
#ifdef DERIVATIVES
    width=clamp(.38*max(fwidth(q.x),fwidth(q.y)),.002,.046);
#endif
    float joint=(1.-smoothstep(.001,.002+width,.6*(.5-max(t.x,t.y))))*.003/(.002+width);
    float fleck=swell(q*36.53)-.5;
    float facing=swell(floor(q/.6+.019)*1.27);
    // Soft shadows beneath the couches, low table feet, reading screen
    // and right-hand equipment. The outer edges fade before the wall.
    vec2 seats=abs(vec2(abs(q.x-3.68)-2.203,abs(q.y-6.766)-.633))-vec2(.332,.529);
    float sofa=1.-smoothstep(.0,.331,length(max(vec2(0.),seats)));
    vec2 stand=abs(vec2(q.x-3.596,abs(q.y-6.778)-.813))-vec2(.417,.099);
    float foot=1.-smoothstep(.0,.187,length(max(vec2(0.),stand)));
    vec2 board=abs(q-vec2(3.592,6.772))-vec2(.451,.991);
    float table=1.-smoothstep(.0,.65,length(max(vec2(0.),board)));
    float rack=(1.-smoothstep(.39,.82,abs(abs(q.x-3.61)-1.463)))*foyer;
    float screen=1.-smoothstep(.07,.293,length(max(vec2(0.),abs(q-vec2(.84,4.94))-vec2(.476,.139))));
    vec2 lane=vec2(q.y+ray.y*.739,q.x+ray.x*.82);
    float casing=1.-smoothstep(.017,.198,abs(fract(lane.x/.965)-.5));
    float blind=smoothstep(.13,.19,abs(fract(lane.y/.28)-.5));
    float sheen=oblique*oblique*((.914-.732*casing)*court+
      threshold*(.5+.423*blind)*(.264+.66*inside));
    float lit=.67+.21*court+.319*threshold;
    float spots=1.-smoothstep(.19,2.041,threeLamp(q));
    float lamps=(1.-smoothstep(.074,.547,threeLamp(q+ray*2.976)))*.179;
    vec3 tile=mix(vec3(.313,.311,.298),vec3(.321,.311,.296),foyer);
    tile*=.845+.144*facing+.166*fleck-.312*joint;
    vec3 local=tile*(.69+.31*edge)*mix(.567+.537*spots,lit,day);
    local+=vec3(.168,.192,.212)*sheen*mix(.14,.95,day);
    local+=vec3(.883,.742,.568)*lamps*(1.-.657*day);
    float shadow=(1.-.632*sofa)*(1.-.385*foot)*(1.-.42*table)*(1.-.456*rack)*(1.-.469*screen);
    col=opacity*local*shadow;
  }
`;

// The same entrance is drawn by the shell, room and moving-door layers.
// Interpolate metre coordinates, so the reflected branches stay continuous
// across the fixed panes as the sliding leaves move behind them.
export const THREE_PANE=189/255;
export const THREE_RAY=`
vec4 threeRay(vec3 p,vec3 eye){
  vec2 s=vec2(-.119992,-.992775);
  vec2 w=p.xy*vec2(1.,-.996676)-vec2(113.688289,-333.38256);
  return vec4(dot(w,s),p.z-30.0625,dot(eye.xy,vec2(.119992,-.989476)),-eye.z);
}
float threeDistance(vec3 eye){
  return dot(eye.xy,vec2(-.992775,-.119594));
}
`;

export const THREE_REFLECTION=`
${lobbyLamps}
float threeNoise(vec2 p){
  vec2 q=floor(p);
  vec2 t=fract(p);t=t*t*(3.-2.*t);
  vec4 seed=vec4(dot(q,vec2(17.,61.)))+vec4(0.,17.,61.,78.);
  vec4 a=fract(seed*.1031);
  a=fract(a*(a+37.13)*(a+a+13.113));
  return mix(mix(a.x,a.y,t.x),mix(a.z,a.w,t.x),t.y);
}
vec4 threePane(vec4 uv,float d,float light){
  vec2 ray=uv.zw/max(abs(d),.18);
  float facing=1.-smoothstep(-.18,1.05,-d);
  float fresnel=1.-inversesqrt(1.+dot(ray,ray));
  vec2 a=uv.xy+ray*6.19;
  vec2 b=uv.xy+ray*18.3;
  float branch=min(abs(a.x-1.19+.245*a.y-.063*sin(a.y*1.27)),
                   abs(a.x+1.681-1.591*a.y+.117*cos(a.y*2.362))*1.42);
  float trunk=1.-smoothstep(.039,.187,branch);
  float noise=.52*threeNoise(a*1.23)+.34*threeNoise(a*5.43)+.14*threeNoise(a*19.5);
  float crown=smoothstep(.357,.662,noise)*smoothstep(.945,3.455,a.y);
  float stripe=1.-smoothstep(.026,.227,abs(abs(fract((b.x+2.25)/3.41)-.5)-.27));
  float plinth=smoothstep(.2,.52,b.y)*(1.-smoothstep(3.63,4.12,b.y));
  float sky=smoothstep(-.72,2.36,a.y);
  vec3 scene=mix(vec3(.212,.194,.145),vec3(.074,.088,.076),sky);
  float rail=smoothstep(.89,.982,cos((b.y+.231)*3.671));
  float sign=step(.66,stripe)*smoothstep(.97,1.331,b.y)*(1.-smoothstep(1.72,1.759,b.y));
  scene+=vec3(.297,.296,.252)*stripe*plinth;
  scene+=vec3(.236,.227,.173)*(rail*plinth+.826*sign);
  scene=mix(scene,vec3(.142,.181,.104)+.24*noise,crown);
  scene=mix(scene,vec3(.074,.076,.066),trunk*smoothstep(-.086,.335,a.y));
  float canopy=smoothstep(2.74,3.15,uv.y+ray.y*2.97);
  scene*=1.-.787*canopy;
  float flare=pow(abs(cos(atan(ray.x)*3.643+.224)),88.)*smoothstep(.14,1.06,a.y);
  scene+=vec3(.273,.231,.214)*flare*(1.-canopy);
  float glaze=.586+.161*fresnel+.086*trunk+.096*stripe*plinth;
  float opacity=.078+facing*glaze*(.41+.59*light)*smoothstep(.07,2.97,abs(d));
  scene=mix(vec3(.073,.084,.093),scene,.951*light*facing);
  return vec4(scene*opacity,opacity);
}
`;
