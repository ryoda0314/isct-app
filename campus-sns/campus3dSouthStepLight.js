// Material family shared with the shop: p is the same metric grid on
// both sides of the brick corner. Light positions are estimates from
// IMG_1138.MOV 0.81–1.71 and IMG_1392.MOV 17.80–19.40.
import { wallLight } from "./campus3dSouthApproachPlan.js";
const flood="vec3("+[wallLight[0],wallLight[1],wallLight[2]+30.55-31.9375].join(",")+")";
export const SOUTH_STEP_LIGHT=`
float stepLamp(vec3 p){
  vec3 d=p-${flood};
  vec3 q=d*vec3(.214,.321,.278);
  float cone=1.-smoothstep(.14,1.5,length(d.xy+.32*min(d.z,.0)*vec2(-.52,.83))/max(.83,-d.z+.94));
  return (.38+.62*cone)/(1.+dot(q,q));
}
float landingLights(vec3 p){
  vec2 a=vec2(p.x,-168.83)-p.xy;
  a.x=clamp(floor((p.x-85.867)/2.09+.5),0.,3.)*2.09+85.867-p.x;
  return 1./(1.+dot(a,a)*.464+pow(max(0.,6.14-p.z)*.37,2.));
}
vec3 stepMaterial(vec3 p,vec3 n,vec3 v,vec3 col,float id,float day){
  float h=p.z+.1675;
  float up=max(.0,n.z);
  float high=smoothstep(1.08,4.08,h);
  float light=stepLamp(p);
  float porch=landingLights(p);
  float foot=smoothstep(94.3,96.27,p.x);
  float side=smoothstep(-168.49,-166.12,p.y);
  vec3 warm=vec3(1.,.958,.801);
  vec3 night=vec3(.141,.158,.227);
  if(id==126.){
    bool underPanel=p.z>3.37&&p.z<3.59&&n.z<-.71&&abs(p.x-95.93)<.154;
    if(underPanel){
      float strip=.612+.388*step(.91,col.r);
      return mix(vec3(1.31,1.294,1.14)*strip,col*.73,day);
    }
    if(p.z>5.97&&p.z<6.15&&n.z<-.61&&col.r>.968)
      return mix(vec3(1.33,1.31,1.18),vec3(.767,.776,.774),day);
    float wash=light*.721+porch*.801;
    if(p.y> -165.074&&p.x>91.)wash+=.94*smoothstep(89.94,95.69,p.x);
    vec3 tone=col*(.85+.159*max(.0,n.x)+.178*up+.062*max(.0,n.y));
    vec3 lamps=night+warm*wash;
    if(p.x>96.48&&p.x<101.23&&p.z<2.161){
      float machine=shopBand(p.x-98.242,.822,1.258);
      lamps+=vec3(.223,.224,.254)*machine+vec3(.339,.351,.355)*foot;
      bool caseA=p.x>97.286&&p.x<98.148,caseB=p.x>98.494&&p.x<99.333;
      if((caseA||caseB)&&h>.746&&h<1.791&&p.y> -169.857){
        vec3 tint=caseA?vec3(.579,.739,1.):vec3(1.,.778,.791);
        float row=shopBand(mod(h-.811,.323)-.251,0.,.21);
        float cover=.09+.094*pow(1.-max(.0,v.y),2.);
        vec3 c=mix(tone,vec3(.79,.823,.892),cover);
        vec3 lit=c*(.804+.42*row)+tint*(.215+.137*row);
        if(h<1.713&&p.y> -169.704&&col.b<.34&&col.r<.36)lit=col*(.61+row)+tint*.185;
        return mix(lit,c,day);
      }
    }
    return tone*mix(lamps,vec3(1.),day);
  }
  if(id==123.){
    // Wide streaks grow across several courses. The high-frequency grain
    // follows the vertical risers and turns over the flat of the nose.
    vec2 uv=vec2(p.y,abs(n.z)>.5?p.x:p.z);
    float streak=shopNoise(vec2(12.84*p.y+.46*p.z,p.z*1.064));
    float chips=shopNoise(uv*vec2(37.,52.));
    float salts=smoothstep(.45,.871,.67*streak+.33*chips);
    float weathering=shopNoise(uv*vec2(2.81,1.21))-.5;
    float joint=shopBand(mod(p.y+167.88+.146,.293)-.146,.001,.0036);
    float wear=clamp(1.13*high+.135+.33*weathering,.08,1.);
    float walls=smoothstep(.0,.27,1.61-abs(p.y+167.878));
    float band=step(.74,col.r);
    col=col*(.81+.254*chips+.176*weathering-.15*joint);
    col+=vec3(.29,.28,.237)*(salts+.085)*wear*(1.-band);
    col*=.854+.146*walls;
    float falloff=smoothstep(1.12,3.07,h);
    float fill=.89+.27*high+.093*up+.092*band;
    float cone=(1.-smoothstep(2.55,4.05,h))*(.89+.299*side)*(.57+.43*smoothstep(.0,1.05,h));
    vec3 lit=col*(night+warm*(light*(1.46+cone)+porch*.496+.079*up));
    lit+=warm*light*cone*(.398+.16*salts+.116*band)*(.751+.249*walls);
    lit+=vec3(.046,.049,.051)*falloff;
    return mix(lit,col*fill*vec3(1.,1.008,1.027),day);
  }
  if(id==125.){
    vec3 r=reflect(-v,n);
    float bevel=shopBand(r.z-.167,.084,.22);
    float glint=.293*bevel+.41*shopBand(r.z-.34,0.,.122)+.142*abs(r.z);
    float shade=.738+.316*up+.177*max(.0,n.x)+.086*max(.0,n.y);
    vec3 brushed=col*shade+vec3(.89,.902,.91)*glint*.532;
    vec3 lamp=normalize(${flood}-p);
    float gleam=pow(max(.0,dot(lamp,r)),24.);
    night+=warm*((.903+side*1.153)*light+porch*.723);
    return brushed*mix(night,vec3(.989,.986,.985),day)+warm*(1.-day)*gleam*.64;
  }
  vec2 uv=abs(n.z)>.5?p.xy:vec2(abs(n.y)>.5?p.x:p.y,p.z);
  float scale=shopNoise(uv*vec2(15.1,1.36))-.5;
  float speckle=shopNoise(uv*49.32)-.5;
  float shade=.837+.257*up+.096*max(.0,n.x)+.071*max(.0,n.y);
  if(p.y< -169.466){
    float niche=1.-smoothstep(-170.803,-170.171,p.y);
    float ledge=step(2.164,p.z);
    float hatch=1.-smoothstep(.0,.45,abs(p.z-2.164));
    float hood=1.-smoothstep(92.81,93.902,p.x);
    float cover=hood*smoothstep(3.044,6.274,p.z);
    if(p.x>=93.334&&p.z>2.208&&n.y>.89&&p.y> -170.173){
      float vs=shopBand(mod(p.x-93.315,1.047)-.027,.003,.014);
      float hs=shopBand(mod(p.z-2.169,1.506)-.022,.004,.016);
      float joint=max(.229*vs,.298*hs);
      col*=1.-joint-.032*stipple(floor(uv*vec2(.955,.664)));
    }
    float stain=(.54+.463*scale+.336*speckle);
    shade=1.048-.249*cover-.113*niche-.28*hatch*stain;
    shade*=.881+.095*max(.0,n.x)+.095*max(.0,n.y)+.092*up;
    col*=shade*(.997+.041*scale+.056*speckle)*vec3(.993,1.,1.021);
    vec3 bounce=vec3(.443,.456,.466)*shopBand(p.x-98.83,1.373,1.796)*(.861-.66*ledge+.218*niche);
    vec3 floodlight=mix(vec3(.847,.836,.829),warm,.27)*min(.947,light*1.18+porch*.98+.204);
    vec3 lit=col*(night+floodlight*(.539+.461*ledge)+bounce);
    vec3 lamp=${flood}-p;
    float ray=max(0.,dot(v,lamp));
    float radius=length(lamp-v*ray);
    lit+=vec3(1.28,1.246,.936)*shopBand(radius,.042,.297)*.592;
    lit+=vec3(.287,.272,.243)*shopBand(radius,.0,1.96);
    return mix(lit,col,day);
  }
  shade*=.83+.17*smoothstep(.06,.371,h);
  col*=shade*(1.+.121*scale+.098*speckle);
  night+=warm*(light*(1.119+.857*side)+porch*.938);
  if(p.z>5.92)night+=warm*.161;
  return col*mix(night,vec3(.989,1.,1.031),day);
}
// The tile courses and fixtures are measured in metres. The upper
// landing has its own ceiling light, distinct from the workshop below.
vec4 landingFinish(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  vec3 c=base.rgb;
  float z=p.z-3.6625;
  vec2 a=abs(p.xy-vec2(87.11,-172.456))-vec2(.887,1.012);
  float area=1./(1.+1.02*dot(a,a)+.44*(z-2.57)*(z-2.57));
  float inHall=1.-smoothstep(-170.43,-169.81,p.y);
  float lamp=landingLights(p);
  vec3 warm=vec3(1.03,.961,.784);
  if(id==108.){
    vec3 r=reflect(-v,n);
    float edge=pow(1.-clamp(abs(dot(n,v)),0.,1.),3.);
    float sky=smoothstep(.01,.5,r.z);
    float sill=shopBand(r.z-.14,.026,.076);
    vec3 tone=mix(vec3(.34,.322,.245),vec3(.47,.559,.637),sky*day);
    float opacity=.226+edge*.258;
    return vec4((tone*.61+warm*sill*.096)*opacity,opacity);
  }
  if(id==125.)return vec4(stepMaterial(p,n,v,c,id,day),1.);
  float diffuse=1.-.139*abs(n.y)-.072*abs(n.x)-.206*max(.0,-n.z);
  float seam=1.-smoothstep(.015,.23,z);
  float occl=1.-.29*seam*(1.-max(.0,n.z));
  if(id==124.){
    // Slim vertical ceramic strips. Only the west return and the
    // recessed wall behind the stair are tiled.
    if((p.x>88.816&&p.y< -170.09&&abs(n.y)>.82)||
       (p.x<85.52&&p.y< -168.99&&abs(n.x)>.84)){
      vec2 q=vec2((abs(n.y)>.82?p.x:p.y)*21.7,z*4.45);
      q.y+=.5*mod(floor(q.x),2.);
      float detail=1.-smoothstep(6.,17.,length(shopPoint(vec3(u_metalEye.xy*u_metalEye.w,u_metalEye.z))-p));
      vec2 joint=abs(fract(q+.5)-.5);
      float cut=max(1.-smoothstep(.019,.064,joint.x),1.-smoothstep(.003,.014,joint.y));
      c*=1.034-.323*cut*detail-.062*stipple(floor(q));
      c*=1.-.25*smoothstep(2.23,2.558,z);
    }else if(p.y< -170.41&&n.z>.73){
      vec2 joint=abs(fract(p.xy*2.)-.5);
      c*=.995-.052*(1.-smoothstep(.001,.009,min(joint.x,joint.y)));
      c*=1.-.26*(1.-smoothstep(.0,.47,abs(p.x-85.949)))*shopBand(p.y+172.49,1.27,1.62);
      c+=.037*warm*area;
    }
  }
  if(id==126.&&c.r>.986&&n.z<-.57&&z>2.415)return vec4(1.27,1.239,1.124,1.);
  if(id==126.&&z<.023&&p.y< -170.51)c*=.827+.17*step(.5,fract(p.y*93.));
  float porch=lamp*(.741+.156*max(.0,n.x));
  vec3 lit=mix(vec3(.187,.202,.24)+warm*porch,vec3(.534,.538,.556)+warm*(.104+.485*area),inHall);
  vec3 sun=vec3(.934,.94,.954)*mix(.996,.879+.223*area,inHall);
  return vec4(c*diffuse*occl*mix(lit,sun,day),base.a);
}
`;
