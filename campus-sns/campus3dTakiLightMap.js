// Baked visibility samples from the plaza's solid mesh, measured in metres.
// See scripts/ookayama/plaza_light.py. GL units 0–4 belong to floor finishes,
// reflections, street lamps, the sun and paving respectively.
import { TAKI_ORIGIN, C, S, plazaAB } from "./campus3dTakiSpace.js";
import { lightAtlas, unpackLightPages } from "./campus3dLightAtlas.js";

const pages=[[1804,1920,2],[1824,2016,2],[912,1008,1]];
export const PLAZA_DATUM=33.9048346;
export function decodeIrradiance(bytes,lite=false) {
  return unpackLightPages(bytes,pages,lite);
}

export function plazaLighting(gl,perM,lite,repaint) {
  const divisor=lite?2:1;
  const scale=[1/perM.e[0],1/perM.n[1]];
  const pos=cam=>[...plazaAB([cam[0]*scale[0],cam[1]*scale[1]]),cam[2]-PLAZA_DATUM];
  const atlas=lightAtlas(gl,{unit:5,lite,name:"taki-irradiance",pages,repaint});
  let origin=null,fade=0;
  return {
    update(cam,hasFloor){
      origin=cam&&pos(cam);
      const r=origin?Math.hypot(origin[0]-16,origin[1]-24,origin[2]):Infinity;
      fade=atlas.update(r<108,hasFloor&&r<=146)?Math.max(0,Math.min(1,(108-r)/31)):0;
    },
    bind(prog,night,isFloor=false){
      const loc=prog.loc;
      const on=fade>0 && origin;
      gl.uniform3f(loc("u_room"),on ? fade : 0,1-night[0],divisor);
      if(!on){
        gl.uniform1i(loc("u_probes"),2);
        if(isFloor){
          gl.uniform1i(loc("u_contact"),2);
          gl.uniform1i(loc("u_highlights"),2);
        }
        return;
      }
      gl.uniform1i(loc("u_probes"),5);
      if(isFloor){
        gl.uniform1i(loc("u_contact"),6);
        gl.uniform1i(loc("u_highlights"),7);
        gl.uniform3fv(loc("u_roomEye"),origin);
      }
    },
    unbind:atlas.unbind,
    remove:atlas.remove,
  };
}

// Matrices and coordinates are shared by floor and solid shaders. Keep the
// small difference in east and north Mercator scales so feet meet shadows.
const transform=`
vec3 plazaPoint(vec3 p) {
  const mat2 axes=mat2(${C},${S},-${S},${C});
  return vec3(axes*(p.xy-vec2(${TAKI_ORIGIN[0]},${TAKI_ORIGIN[1]})),p.z-${PLAZA_DATUM});
}`;

export const ROOM_VERTEX=`
${transform}
vec3 roomVertex(vec3 p,vec3 n,float unit) {
  vec3 q=vec3(p.x*unit,-p.y*unit*.9966762,p.z);
  return plazaPoint(q+.158*vec3(n.x,-n.y,n.z));
}`;

export const ROOM_LIGHT=`
uniform vec3 u_room;
uniform highp sampler2D u_probes;
vec2 decodeLight(vec2 rg) {
  return rg*vec2(255./144.,255./92.)+vec2(.26,0.);
}
vec2 sliceUV(float layer,vec2 xy) {
  return (vec2(mod(layer,11.),floor(layer/11.))+xy)/vec2(11.,8.);
}
vec2 probe(vec3 p){
  vec3 f=(p+vec3(5.5,1.,8.25))*4.;
  vec2 halfCell=vec2(.5*u_room.z);
  vec2 size=vec2(164.,240.);
  vec2 q=clamp(f.xy,halfCell,size-halfCell)/size;
  float h=clamp(f.z-.5,0.,86.999);
  float layer=floor(h);
  vec2 a=texture2D(u_probes,sliceUV(layer,q)).rg;
  vec2 b=texture2D(u_probes,sliceUV(layer+1.,q)).rg;
  return decodeLight(mix(a,b,h-layer));
}
// Preserve highlight detail where daylight and spotlights overlap. A common
// gain for the three channels keeps the timber warm right up to the window.
vec3 roomHighlight(vec3 rgb) {
  float peak=max(rgb.r,max(rgb.g,rgb.b));
  float excess=max(0.,peak-.806);
  return rgb*(1.-excess*excess/((excess+.192)*max(peak,.01)));
}
bool inWorkshop(vec3 p) {
  return p.z< -4.714 && p.x>14. && p.x<25.61 && p.y>-.21 && p.y<13.69;
}
vec3 roomIllumination(vec2 field) {
  float sky=field.y*u_room.y;
  vec3 gain=mix(vec3(.976,.959,.925),vec3(1.0,.989,.966),u_room.y)*field.x;
  gain+=vec3(.291,.338,.394)*sky;
  return gain;
}
`;

export const ROOM_FLOOR=`
${transform}
uniform highp sampler2D u_contact;
uniform highp sampler2D u_highlights;
uniform vec3 u_roomEye;
uniform float u_plazaFinish;
// Do not mirror a strip on the far side of a partition. The fan over
// the lobby and the lines inside the service office have different heights.
float ceilingZone(vec2 p,float level){
  if(level< -6.){
    if(p.y<13.69)return p.x<14.?8.:p.x<25.6?1.:2.;
    if(p.x>27.55)return 3.;
    return 4.;
  }
  if(level< -2.)return p.y<16.67 && p.x<25.75?1.:p.y>39.3?2.:3.;
  if(level<1.)return p.x<7.26?1.:p.y<13.23?2.:3.;
  return p.y<6.25?1.:p.y>11.34?2.:3.;
}
// IMG_1462, 137.87, 139.30 and 140.45 s. Every sixth workshop plank
// has a row of short, drilled inserts. Seven holes across. Estimate
// pixel size from incidence for the shared GLSL ES 1.00 floor pass.
// Fold the holes into their mean value before they become subpixel.
float drilledOak(vec2 p,vec3 eye,vec3 origin){
  vec2 v=p-eye.xy;
  float cosine=max(.25,eye.z+8.);
  float span=.00132*(dot(v,v)/cosine+cosine);
  float x=(p.x-origin.x)/origin.z;
  float distanceX=abs(fract(x+.5)-.5)*origin.z;
  float d=clamp(span,.001,.067);
  float band=1.-smoothstep(.089-d,.089+d,distanceX);
  if(band<.001)return 1.;
  float t=(p.y-origin.y)/.9;
  float y=(fract(t)-.5)*36.;
  vec2 hole=fract(vec2(distanceX/.0225,y)+.5)-.5;
  float aa=clamp(span*.54/.0225,.009,.6);
  float live=1.-smoothstep(.072,.394,aa);
  float mask=(1.-smoothstep(16.67,16.91,abs(y)))*(1.-step(.0788,distanceX));
  float bore=1.-smoothstep(.151-aa,.151+aa,length(hole));
  float edge=1.-smoothstep(.179-aa,.179+aa,length(hole-vec2(.053,.055)));
  float join=1.-smoothstep(0.,.08+aa,18.-abs(y));
  return 1.-band*(.023+.124*join+.035*(1.-live)+mask*live*(.718*bore-.181*edge));
}
vec3 plazaFloor(vec3 rgb,vec3 world,vec4 finish){
  if(u_room.x<=0. || u_plazaFinish==0.)return rgb;
  vec3 p=plazaPoint(vec3(world.xy*vec2(31.07377,-30.97050),world.z));
  if(u_plazaFinish==5.){
    if(p.z> -7.7 || p.x<20.8 || p.x>25.91 || p.y<25.31 || p.y>39.42)return rgb;
    vec2 a=p.xy-vec2(21.75,35.31),b=p.xy-vec2(21.893,29.894);
    float u=dot(a,vec2(.641,-.767)),v=dot(b,vec2(.685,.729));
    float fall=exp(-.11*dot(a,a))*exp(-2.18*pow(abs(dot(a,vec2(.767,.641))),2.))*smoothstep(-.043,1.24,u);
    fall+=exp(-.107*dot(b,b))*exp(-2.61*pow(abs(dot(b,vec2(.729,-.685))),2.))*smoothstep(-.041,1.34,v);
    float drop=smoothstep(.29,.877,abs(p.x-24.26)*.287+abs(p.y-32.45)*.887);
    vec3 light=mix(vec3(.518,.527,.5)+1.372*fall,vec3(1.222,1.342,1.661)+.51*fall,u_room.y);
    return mix(rgb,roomHighlight(rgb*light*(.697+.303*drop)),u_room.x);
  }
  if(u_plazaFinish==4.){
    vec3 lit=roomIllumination(probe(p+vec3(0.,0.,.08)));
    return roomHighlight(rgb*mix(vec3(.975),lit,.62*u_room.x));
  }
  if(p.x< -5.3 || p.x>35.04 || p.y<-.26 || p.y>58.8 || p.z< -8.1 || p.z>4.16)return rgb;
  bool b2=p.z< -4.59, below=p.z<-.07, top=p.z>3.76;
  if(!below && p.y>30.77)return rgb;
  float level=b2?-8.:below?-4.5:top?3.86:0.;
  bool ground=abs(p.z-level)<.032;
  vec2 offset=vec2((below?!b2:top)?912.:0.,below?0.:1320.);
  vec2 size=vec2(1824.,2016.);
  vec2 floorPixel=offset+(p.xy+vec2(5.5,1.))*22.;
  vec2 light=ground?decodeLight(texture2D(u_contact,floorPixel/size).rg):probe(p+vec3(0.,0.,.145));
  bool cement=u_plazaFinish==1.;
  vec3 shaded=rgb*roomIllumination(light);
  if(b2 && p.x>12.91 && p.x<26.7 && p.y<16.85){
    float coveMix=smoothstep(12.91,14.,p.x)*(1.-smoothstep(25.595,26.7,p.x));
    coveMix*=1.-smoothstep(11.68,16.85,p.y);
    shaded*=mix(vec3(1.),mix(vec3(.922,.939,.956),vec3(.907,.916,.91),u_room.y),coveMix);
  }
  if(b2 && ground && u_plazaFinish==2.){
    if(p.y>.762 && p.y<12.462 && p.x>14.87 && p.x<25.09)
      shaded*=drilledOak(p.xy,u_roomEye,vec3(15.1246,.762,1.113));
    // IMG_1462 74.37 s shows seven bores across a plank, including
    // the plain returns at the join. These inserts stop and restart.
    // Rows at the sides of the garden have a different phase from
    // the continuous grain. Keep the dark holes out of the gaps.
    if(p.y>14.53 && p.y<42.78 && p.x>2.31 && p.x<25.12){
      float row=floor((p.x-2.5106)/2.226+.5);
      bool north=p.y>36.45+.613*(p.x-20.41);
      bool south=p.y<24.54+.314*(p.x-20.42);
      float start=14.562, end=0.;
      if(row>=7.){
        // 117.2–135.8 s, five groups along the main aisle.
        if(row==7. || north || south){
          start+=5.31*floor((p.y-start)/5.31);
          end=start+2.70;
        }
      } else if(row<6.){
        // Return from the piano, 80–97 and 155–163 s. The nearest
        // visible rows have offset ends. Continue behind the tables
        // on that spacing where their legs hide the seams.
        float base=row==0.?17.22:row==1.?16.28:row==2.?17.565:
          row==3.?18.563:row==4.?19.331:14.61;
        float period=row==0.?6.98:row==3.?3.715:3.465;
        start=base+period*floor((p.y-base)/period);
        end=min(start+(row==0.||row==3.?2.70:1.80),26.8+row*1.84);
        if((row==1. && p.y>29.) || (row==2. && p.y>28.9))end=0.;
        if(row==4. && p.y<17.26){ start=14.56; end=17.26; }
      } else if(p.y>34.53 || p.y<19.33){
        start=p.y>34.53?34.77:14.63;
        end=start+2.7;
      }
      if(p.y>start && p.y<end)shaded*=drilledOak(p.xy,u_roomEye,vec3(2.5106,start,2.226));
    }
  }
  float dz=u_roomEye.z-p.z;
  if(ground && dz>.04){
    vec2 ray=(p.xy-u_roomEye.xy)/dz;
    float grazing=1.-inversesqrt(1.+dot(ray,ray));
    float h=b2?2.87:below?3.86:top?3.12:p.x>7.&&p.y>14.?7.05:3.27;
    vec2 dir=ray*h;
    vec2 reflectAt=p.xy+dir;
    vec2 hit=floorPixel+dir*22.;
    float lamp=0.;
    if(reflectAt.x>-.1 && reflectAt.x<34.9 && reflectAt.y>0. && reflectAt.y<(below?58.:31.)){
      if(ceilingZone(p.xy,level)==ceilingZone(reflectAt,level)){
        lamp=texture2D(u_highlights,hit/size).r*2.65625;
        lamp*=1.-smoothstep(5.8,15.,length(dir));
      }
    }
    vec2 bounce=probe(vec3(p.xy+ray*.92,level+1.55));
    float brightness=smoothstep(.4,1.02,light.x);
    float spec=brightness*(.39+grazing*.61);
    vec3 white=vec3(1.,.972,.895);
    float rough=clamp(.86+(finish.r-finish.b)*.78, .6,1.1);
    shaded+=white*(cement?.071:.125)*lamp*spec*rough;
    shaded+=vec3(.86,.93,1.)*min(.59,bounce.y)*(.042+.151*grazing)*spec*u_room.y;
    shaded+=white*spec*max(0.,bounce.x-.84)*.148;
  }
  return mix(rgb,roomHighlight(shaded),u_room.x);
}
`;
