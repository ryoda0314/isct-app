// Circle 1. Sky on the open side of the stair, reflected brick
// towards the store and a row of small lights under the gallery.
import {COOP_LIGHT} from "./campus3dSouthCoopLight.js";
import {LANE_LIGHT} from "./campus3dSouthCircleLaneLight.js";
export const CIRCLE_LIGHT=`
${LANE_LIGHT}
${COOP_LIGHT}
// The pale cement panels reflect cool sky above the canopy and
// warm paving in the deep reveal. The sliding window has a screen on
// the right. Evaluate the crown along the reflected line of sight.
vec4 circleUpperLight(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  float h=p.z-.311;
  float z=mod(h+.005,4.);
  vec3 d=reflect(-v,n);
  float corner=step(p.y,-130.807);
  float progress=smoothstep(2.9,15.,h);
  float rim=smoothstep(98.21,98.46,p.x);
  vec3 col=base.rgb;
  if(id==108.){
    float gauze=smoothstep(-124.714,-124.691,p.y);
    vec2 u=p.yz+d.yz*(106.642-p.x)/max(.201,abs(d.x));
    float leaf=shopNoise(u*8.21);
    float vein=shopNoise(u*27.16);
    float mass=shopNoise(u*.37);
    float mask=mass+.31*(leaf-.5)+.24*(vein-.5);
    float gap=smoothstep(.47,.719,mask);
    // Intersect the near side of the crown. A ray from the third
    // floor clears the crown by the time it reaches the trunk.
    vec3 rel=(p-vec3(106.642,-128.898,11.54))/vec3(3.367,3.764,6.533);
    vec3 dir=d/vec3(3.367,3.764,6.533);
    float stop=max(0.,-dot(dir,rel)/max(.001,dot(dir,dir)));
    float miss=length(rel+stop*dir);
    float shade=smoothstep(.922,1.113,miss-.159*(mass-.5));
    float canopy=shopBand(u.x+128.79,2.769,4.344);
    vec3 sky=mix(vec3(.738,.768,.838),vec3(.344,.402,.575),smoothstep(9.71,16.91,u.y));
    float edge=smoothstep(.194,.46,miss);
    vec3 tree=vec3(.072,.091,.072)+vec3(.28,.285,.15)*leaf*vein;
    tree+=vec3(.394,.368,.227)*gap*(.499+.501*edge);
    tree+=vec3(.165,.183,.056)*smoothstep(11.28,17.,u.y)*leaf;
    tree*=.764+.162*shade;
    vec3 tint=mix(sky,tree,canopy*(1.-shade));
    tint=mix(tint,vec3(.219,.233,.251),gauze*.76);
    float a=mix(.932+.023*gauze,.767,shade);
    if(v.x<0.)a=.147+.093*gauze;
    a*=.33+.67*day;
    tint*=.17+.85*day;
    if(h<7.02&&v.x>.03&&d.z>.0){
      vec2 at=p.xy-v.xy*(6.889-h)/max(.026,-v.z);
      float light=shopBand(at.y+124.473,.022,.061)*shopBand(at.x-97.12,.517,.088);
      tint+=vec3(.749,.717,.623)*light;
    }
    if(base.r>.83)return vec4(mix(vec3(.207,.237,.287),tint,.812),1.);
    return vec4(tint*a,a);
  }
  if(col.r>.993&&col.g>.989)return vec4(col,1.);
  float fine=shopNoise(p.yz*72.61)-.5;
  float diffuse=shopNoise(p.yz*vec2(1.64,1.36))-.5;
  vec3 light=vec3(.915,.935,.972);
  if(id==124.){
    float line=shopBand(h-4.17,.002,.012)+shopBand(h-8.177,.002,.016)
       +shopBand(h-12.187,.002,.017)+shopBand(h-16.50,.002,.015);
    float bay=abs(p.y+124.707);
    float joint=shopBand(bay-.975,.002,.012)+shopBand(bay-1.91,.002,.012)
      +shopBand(bay-5.202,.002,.011)+shopBand(p.y+130.812,.003,.012)
      +shopBand(p.y+133.939,.002,.011);
    float stain=shopNoise(vec2(p.y*21.903,h*.72));
    float run=smoothstep(.682,.887,stain)*(1.-smoothstep(.01,.38,mod(.179-h,4.)));
    float reveal=shopBand(bay,.891,.11)*shopBand(z-1.117,.002,.069);
    float ambient=.647+.152*progress+.028*diffuse+.018*fine;
    float open=smoothstep(.161,.548,abs(v.z));
    ambient+=.224*(1.-open)+.054*smoothstep(.104,.534,v.y);
    light=mix(vec3(1.001,1.008,1.062),vec3(.969,1.012,1.082),progress)*ambient;
    light*=1.-.281*line-.118*joint-.039*run-.18*reveal;
    if(corner>.5){
      float inset=1.-smoothstep(97.159,98.448,p.x);
      float inside=shopBand(p.y+132.377,1.508,.108);
      light=mix(light,vec3(.643,.677,.692)+.189*progress,inside*inset);
    }
    light*=.801+.201*rim+.062*n.z;
    if(n.z<-.51&&corner>.5){
      float outer=smoothstep(96.775,98.46,p.x);
      light=vec3(.378,.397,.435)+vec3(.147,.136,.117)*outer+.13*progress;
    }
  }else{
    float shine=.778+.248*abs(n.x)+.175*shopBand(d.z-.299,.033,.179);
    light=vec3(.961,.971,1.018)*shine*(.764+.236*rim);
    if(corner>.5)light*=.818+.312*progress;
  }
  vec3 night=vec3(.173,.198,.259)+vec3(.163,.151,.13)*(1.-rim)*corner;
  return vec4(col*mix(night,light,day),base.a);
}
vec4 southCircleFinish(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  if(p.z>.095&&p.z<1.967&&((p.x>80.378&&p.x<81.485&&p.y< -132.118&&p.y> -134.018)||
     (p.x>62.449&&p.x<64.226&&p.y< -122.319&&p.y> -123.46)))
    return collectionFinish(p,n,v,base,id,day);
  if(p.x>=67.694&&p.y< -130.489&&
     (p.x<81.481||(p.x<84.981&&(p.y> -131.992||id==124.))))return laneFinish(p,n,v,base,id,day);
  if(p.x>81.481&&p.x<81.612&&p.y< -131.991&&p.y> -134.606&&id==126.){
    float shade=1.-smoothstep(.019,.43,abs(p.z-.351));
    float along=smoothstep(-134.423,-131.99,p.y);
    float light=.995-.193*shade-.171*along+.039*(shopNoise(p.yz*96.)-.5);
    vec3 sky=vec3(.995,1.006,1.07)*light;
    return vec4(base.rgb*mix(vec3(.223,.24,.284),sky,day),base.a);
  }
  if(p.y< -133.625&&p.y> -134.614&&p.x>94.216&&p.x<98.481&&p.z<3.285){
    float outer=smoothstep(95.734,98.437,p.x);
    float dim=smoothstep(1.79,3.285,p.z)*(1.-smoothstep(97.277,98.436,p.x));
    float back=1.-smoothstep(-134.581,-134.296,p.y);
    float shade=.467+.401*outer-.235*dim+.154*back;
    shade*=1.-.211*shopBand(p.z-.277,.017,.157);
    float seam=shopBand(p.z-.682,.004,.016)+shopBand(p.x-97.553,.005,.016);
    vec3 light=vec3(1.051,1.043,1.056)*shade*(1.-.124*seam);
    if(id==125.)light+=vec3(.19,.171,.132)*smoothstep(-.31,.65,reflect(-v,n).z);
    vec3 night=vec3(.497,.412,.318)*(1.-.461*back);
    return vec4(base.rgb*mix(night,light,day),base.a);
  }
  if(p.x>94.218&&p.y> -134.721&&
    ((p.z>4.294&&p.x<98.77)||(p.y< -131.071&&p.x>97.46)))
    return circleUpperLight(p,n,v,base,id,day);
  if(p.y> -131.072 && p.x>90.012 && p.z<4.29)
    return coopFinish(p,n,v,base,id,day);
  vec3 col=base.rgb;
  float floorZ=p.z-.311;
  float h=mod(floorZ+.018,4.);
  float corridor=shopBand(p.y+131.057,.226,2.479);
  float shade=shopBand(p.x-90.267,2.975,4.12);
  float rise=smoothstep(.13,5.63,floorZ);
  float daylight=.662+.129*rise+.13*max(n.z,0.)-.26*corridor+.058*n.x;
  float point=shopBand(mod(p.x-86.881,2.66)-1.33,.185,.973);
  float lamp=.113+.25*point*(.36+.64*smoothstep(.42,3.133,h));
  vec3 ambient=mix(vec3(.982,.757,.586)*(.183+lamp*corridor+.083*shade),
    mix(vec3(.99,.903,.828),vec3(.931,.996,1.083),rise)*daylight,day);
  if(id==124. && p.x<67.987){
    float stone=shopNoise(p.xy*48.7),sparkle=shopNoise(p.xy*182.1);
    float ramp=smoothstep(-129.2,-127.74,p.y)*(1.-smoothstep(-121.21,-120.421,p.y));
    float edge=shopBand(p.x-66.052,.034,.55)*ramp;
    float shelter=shopBand(p.x-61.712,3.829,1.413)*shopBand(p.y+129.862,4.836,1.513);
    // Coarser open asphalt along the white ramp. Shade the narrow
    // strip between the wall, the shelter edge and the bin separately.
    float lane=shopBand(p.x-65.291,.592,1.134)*shopBand(p.y+124.47,2.84,1.141);
    float light=.49+.453*day+.186*(1.-smoothstep(-134.138,-130.355,p.y))-.134*shelter;
    light*=1.-lane*(.276+.251*day);
    light-=.326*shopBand(p.x-63.345,.94,.427)*shopBand(p.y+122.893,.52,.23);
    return vec4(col*light*(.457+.58*stone+.487*sparkle-.311*edge),base.a);
  }
  if(p.x<67.989&&p.y> -131.&&p.y< -118.51){
    vec2 q=abs(n.z)>.72?p.xy:p.yz;
    float grit=shopNoise(q*131.)-.5;
    float region=shopNoise(q*vec2(3.08,1.53))-.5;
    float lamp=shopBand(p.y+122.822,.24,1.673)+shopBand(p.y+120.175,.24,1.521);
    float corner=1.-smoothstep(.008,.437,abs(floorZ));
    float dull=shopBand(p.y+124.584,1.92,1.815);
    float shade=.881-.125*dull-.121*corner+.047*n.z;
    float recess=shopBand(p.x-66.152,.65,.318)*shopBand(p.y+120.427,.009,.093);
    float underFlight=shopBand(p.y+120.85,1.011,1.214)*smoothstep(63.12,65.76,p.x);
    shade*=1.-day*(.285*recess+.111*underFlight)*(1.-smoothstep(1.85,2.91,floorZ));
    vec3 light=mix(vec3(.243,.229,.261)+vec3(.327,.291,.206)*lamp,
      mix(vec3(1.,.931,.861),vec3(.934,.96,1.021),dull)*shade,day);
    if(id==123.){
      float pad=1.-smoothstep(-127.324,-127.301,p.y);
      float rim=shopBand(p.x-66.219,.004,.073)+shopBand(p.x-67.638,.01,.093);
      float rust=shopBand(p.y+122.85,.793,.663)*smoothstep(67.124,67.523,p.x);
      col*=.961+.133*grit+.119*region-.156*rim-.103*rust;
      if(floorZ<.041&&p.x>65.3){
        vec2 bowl=abs(p.xy-vec2(67.281,-121.477));
        float shadow=1.-smoothstep(.019,.432,max(bowl.x,bowl.y)-.296);
        col*=1.-.158*shadow-.014*shopBand(p.y+122.147,.436,.352);
        col*=1.+.089*shopBand(p.y+124.907,.176,.37);
      }
      if(p.y> -125.274 && p.y< -124.918&&p.x>66.307&&p.x<67.562){
        vec2 at=vec2(67.498,-124.981)-p.xy;
        float d=length(mod(at+.0302,.0604)-.0302);
        col*=.991-.33*shopBand(d-.011,.002,.008);
      }
      col=mix(col*1.152,vec3(.145,.126,.128)*(.996+.539*grit+.19*region),pad);
    }else if(id==125.){
      vec3 r=reflect(-v,n);
      float shine=shopBand(r.z-.512,.045,.228);
      col*=.613+.438*smoothstep(-.31,.442,r.z)+.39*shine;
      if(floorZ<.025&&n.z>.76&&p.y< -124.8)col*=p.y< -127.25?1.54:.917;
    }else{
      float under=smoothstep(1.916,3.447,h)*shopBand(p.y+121.654,1.46,2.834);
      col*=1.-.146*under+.012*grit+.032*region-.097*corner;
      if(p.x<66.239&&p.y> -127.825&&p.y< -122.291)
        light*=1.037+.146*smoothstep(-127.322,-126.673,p.y);
      if(p.x>67.48&&p.x<67.626&&p.y> -124.746&&p.y< -122.252){
        col*=1.-.125*shopBand(p.z-2.294,.007,.118);
        col*=1.-.122*shopBand(p.y+123.511,.03,.143);
      }
    }
    return vec4(col*light,base.a);
  }
  if(id==108.){
    vec3 ray=reflect(-v,n);
    float slats=shopBand(fract(floorZ*26.)-.5,.07,.246);
    float sky=smoothstep(.32,.78,ray.z);
    float bay=shopBand(mod(p.x-85.,4.)-2.,.8,.21);
    float strip=shopBand(ray.z-.237,.026,.114);
    col=mix(vec3(.208,.189,.184),vec3(.497,.461,.394),bay*(.896+.143*slats));
    col+=vec3(.314,.327,.382)*(.193*strip+.237*sky);
    return vec4(col*(.843+.174*day),1.);
  }
  if(id==123.){
    vec2 uv=abs(n.z)>.61?p.xy:vec2(abs(n.x)>.61?p.y:p.x,p.z);
    float grit=shopNoise(uv*214.);
    float dust=shopNoise(uv*18.);
    col*=.917+.106*grit+.077*dust;
    // Contact with cheek walls and a little wear under the nosings.
    float margin=shopBand(abs(p.y+133.8)-.449,.011,.104);
    col*=1.-.129*margin;
    if(abs(n.x)>.71){
      float vertical=fract(floorZ*5.75);
      col*=.857+.134*shopBand(vertical-.43,.142,.43);
    }
  }else if(id==125.){
    vec3 r=reflect(-v,n);
    float light=smoothstep(-.316,.614,r.z);
    float glint=shopBand(r.x-.47,.041,.213)+shopBand(r.z-.33,.054,.235);
    col*=.666+.672*light+.228*glint;
    col+=vec3(.079,.028,.023)*(1.-light);
  }else if(id==126.){
    if(col.g>.986 && col.r>.99)return vec4(col,1.);
    float under=(1.-smoothstep(3.02,4.123,floorZ))*smoothstep(84.85,85.27,p.x);
    ambient*=1.-(.141+.116*smoothstep(1.917,3.117,h))*under*corridor;
    ambient*=1.-.208*(1.-smoothstep(.059,.429,h));
    if(n.z<-.81)ambient*=.713+.271*point;
    vec2 uv=abs(n.z)>.6?p.xy:vec2(abs(n.x)>.61?p.y:p.x,p.z);
    col*=.981+.015*shopNoise(uv*36.)+.063*n.z;
    if(p.y< -134.373 && p.x>93.531 && p.x<94.253)
      ambient*=vec3(1.09,1.163,1.181);
  }
  return vec4(col*ambient,base.a);
}
`;
