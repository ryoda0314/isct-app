// Outside finishes use the spare component of the packed vertex colour.
// Alpha < .75 is reserved for the existing luminous surfaces and cast metal.
import { ROOM_VERTEX, ROOM_LIGHT } from "./campus3dTakiLightMap.js";
import { PATIO_CONCRETE } from "./campus3dTakiPatioFinish.js";
import { SIGNAL_LED, SIGNAL_LENS, SIGNAL_PAINT } from "./campus3dSignalCycle.js";
import { DINING_GRID, DINING_VERTEX, DINING_LIGHT } from "./campus3dTsubameMaterials.js";
import { STORE_GRID, STORE_VERTEX, STORE_LIGHT } from "./campus3dSouthStoreMaterials.js";
import { PUBLIC_VERTEX, PUBLIC_LIGHT, roomPrograms } from "./campus3dPublicRooms.js";
import { PAN_VERTEX, PAN_MATERIAL } from "./campus3dSeatPan.js";
import { WING_INK } from "./campus3dLibraryFilm.js";
import { LIBRARY_VERTEX, LIBRARY_LIGHT, LIBRARY_GRID } from "./campus3dLibraryMaterials.js";
import { WORKSHOP_GLASS } from "./campus3dTakiWorkshopMaterials.js";
import { GARDEN_GLASS } from "./campus3dTakiGardenMaterials.js";
import { RESIDENCE_VERTEX, RESIDENCE_FRAGMENT } from "./campus3dIshikawadaiResidenceMaterials.js";
import { SOUTH_VERTEX, SOUTH_FRAGMENT } from "./campus3dIshikawadaiSouthMaterials.js";
import { TWO_VERTEX, TWO_FRAGMENT } from "./campus3dIshikawadaiTwoMaterials.js";
import { SIX_VERTEX, SIX_FRAGMENT } from "./campus3dIshikawadaiSixMaterials.js";
import { LAB_VERTEX, LAB_FRAGMENT } from "./campus3dIshikawadaiLabMaterials.js";
import { ONE_VERTEX, ONE_FRAGMENT, ONE_RAY, ONE_ENV } from "./campus3dIshikawadaiOneMaterials.js";
import { THREE_PANE, THREE_VERTEX, THREE_FRAGMENT, THREE_RAY, THREE_REFLECTION } from "./campus3dIshikawadaiThreeMaterials.js";
import { LECTURE_VERTEX, LECTURE_FRAGMENT, FIVE_GLASS } from "./campus3dSouthLectureMaterials.js";
import { SEVEN_VERTEX, SEVEN_FRAGMENT } from "./campus3dIshikawadaiSevenMaterials.js";
import { SOUTH_SALES, southPrograms } from "./campus3dSouthPass.js";
import { ISHIKAWADAI, COURT_GLASS, LIBRARY_TILE, LIBRARY_PATH, LIBRARY_REST } from "./campus3dSurfaceRuns.js";
import { COURT_RAY, COURT_PANES } from "./campus3dIshikawadaiGlazing.js";
import { PIANO_VERTEX, PIANO_REFLECTION } from "./campus3dTakiPianoMaterials.js";
import { COURT_VERTEX, COURT_FUNCTIONS, COURT_FRAGMENT } from "./campus3dTakiCourtMaterials.js";
export const finish = (rgb, code) => [rgb[0],rgb[1],rgb[2],code];
export const GLAZING = .86, SOLAR = .89, BRICK = .945, ROOF = .965, BLOCK = .925;
export const POLISHED_STEEL=220/255, BLUE_GLASS=221/255;
export const WATER = .91, IVORY = 238/255, CLOCK = 172/255, ASHLAR = 217/255;
export const SMALL_BOND = 239/255, LARGE_BOND = 240/255;
export const COURT_TILE = 237/255, PORCH_GRANITE = 242/255;
export const PORCH_TILE = 180/255;
export const WEST_ENTRY = 176/255, SHADED_ENTRY = 177/255;
export const FOYER = 178/255, CERAMIC = 234/255, CLADDING = 235/255;
export const SILL_LIGHT = 225/255, HEAD_LIGHT = 226/255;
export const CENTENNIAL_METAL = 40/255;
import { WEST_PANE, WEST_RAY } from "./campus3dWestGlazing.js";
export const CURTAIN = 222/255, FRIT = 224/255, WHITE_METAL = 185/255;
// 162–166 are a density ramp for the climbing screens at the station.
export const IVY = 162;
export const FOLDED_SOFFIT = 188/255;
export const LEAF_SOFFIT = 190/255;

const VS = `
#ifdef HALL_LIGHT
${PAN_VERTEX}
#endif
#if defined(SOUTH_STORE) || defined(BASE_SURFACE)
${STORE_GRID}
#endif
#ifdef W5_DINING
${DINING_GRID}
#endif
#ifdef LIBRARY
${LIBRARY_GRID}
#endif
attribute vec3 a_pos;
attribute vec3 a_normal;
attribute vec4 a_color;
uniform mat4 u_matrix;
${ROOM_VERTEX}
uniform vec3 u_lightpos, u_lightcolor;
uniform float u_lightintensity, u_alpha;
uniform vec4 u_metalEye;
uniform vec3 u_season;
#if defined(CAMPUS) || defined(BASE_SURFACE)
uniform vec3 u_signal;
#endif
uniform vec2 u_night;
varying vec4 v_color;
varying vec4 v_finish;
varying vec4 v_uv;
#ifdef BACK
uniform vec3 u_cam;
uniform float u_kxy;
varying float v_back;
#endif
#ifdef DEPTH
uniform mat4 u_shadow;
varying vec4 v_cast;
#endif
#ifdef ISHIKAWADAI
${THREE_RAY}
${ONE_RAY}
#endif
#ifdef COURT_GLASS
${COURT_RAY}
#endif
void main() {
  vec3 pos=a_pos;
  vec3 n=a_normal;
  float material=a_color.a;
#ifdef HALL_LIGHT
  if(abs(material*255.-${PAN_MATERIAL}.)<.5){
    lowerPan(pos,n,u_metalEye.w);
    material=73./255.;
  }
#endif
  gl_Position = u_matrix * vec4(pos, 1.0);
  vec3 eye=vec3((u_metalEye.xy-pos.xy)*u_metalEye.w,u_metalEye.z-pos.z);
  vec3 E=normalize(eye+vec3(.00001));
  vec3 L=normalize(u_lightpos);
  float facing=max(0., dot(n,L));
  float diffuse=clamp(facing*1.20,0.,1.);
  float k=u_lightintensity;
  // Warm direct sun, cool sky, soft bounce on the soffits. Keep evening
  // tones and independently lit signs, shop windows and instruments intact.
  float sky=.56+.44*n.z;
  vec3 ambient=mix(vec3(.81,.755,.70), vec3(.91,.975,1.07),sky);
  ambient*=1.-k*(1.08-.32*sky);
  ambient*=mix(vec3(1.),u_lightcolor,.69);
  vec3 direct=vec3(1.03,1.,.94)*u_lightcolor*(k*1.04*diffuse);
  vec3 lit=(a_color.rgb+.012)*(ambient+direct);
  if (material>.825 && material<.848) {
    vec3 foliage=a_color.rgb*vec3(1.+u_season.y*.19,1.+u_season.y*.20,1.);
    foliage=mix(foliage,vec3(.75,.39,.11)*(.56+a_color.g),u_season.z);
    lit=foliage*(ambient+direct)*(.5+.5*smoothstep(.17,.38,k));
  }
  if (material>.755 && material<.825) {
    float night=clamp((material-.77)/.052,0.,1.);
    vec3 base=mix(vec3(.60,.617,.625),vec3(.841,.784,.68),a_color.b);
    if(a_color.b<.22) base=mix(vec3(.391,.362,.35),vec3(.64,.62,.61),a_color.b*4.4);
    if(a_color.b>.75) base=mix(vec3(.553,.56,.554),vec3(.78,.762,.739),fract(17.*a_color.b));
    lit=base*(ambient+direct)*(1.-.65*night);
  }
  float directional=clamp(dot(a_normal,u_lightpos),0.,1.);
  if (material<.75) lit=a_color.rgb;
  if (material>.633 && material<.653) {
    vec3 vine=a_color.rgb;
    vine*=vec3(1.+u_season.y*.126,1.+u_season.y*.14,1.);
    vine=mix(vine,vec3(.53,.36,.16)*(.6+vine.g),.32*u_season.z);
    lit=vine*(ambient+direct);
  }
  if (material>.72 && material<.731) {
    lit=a_color.rgb*(ambient+direct)*.5+a_color.rgb*u_lightcolor*.5;
  }
  if (material>.734 && material<.74)
    lit=a_color.rgb*(.48*(ambient+direct)+vec3(.495,.47,.452));
  if (material>.743 && material<.747)
    lit=a_color.rgb*(.59*(ambient+direct)+vec3(.395,.365,.334));
  if(material>.67 && material<.68) lit=vec3(.965,.919,.824)*a_color.b;
  if(material>.931 && material<.935) lit=mix(lit,a_color.rgb,.39);
  if(material>.9275 && material<.931) lit=mix(lit,a_color.rgb,.342);
  if(material>.947 && material<.951) lit=mix(lit,a_color.rgb,.48);
  if (material>.620 && material<.630) {
    vec3 R=reflect(-E,n);
    float skyR=smoothstep(-.25,.65,R.z);
    float beam=smoothstep(.68,.98,cos(13.*R.x+4.*R.y))*smoothstep(.13,.84,R.z);
    float lamp=pow(max(0.,dot(R,normalize(vec3(-.44,.31,.84)))),16.);
    vec3 env=mix(vec3(.75,.72,.66),vec3(.95,1.02,1.09),skyR)+beam*.30;
    lit=a_color.rgb*env*(.91+.12*directional)+vec3(1.,.90,.72)*(.40*lamp+.10*beam);
  }
  // Glass and PV surfaces reflect the sky, horizon and sun at grazing angles.
  if (material>.854 && material<.905) {
    vec3 R=reflect(-E,n);
    float fresnel=pow(1.-clamp(abs(dot(n,E)),0.,1.),3.);
    vec3 horizon=mix(vec3(.23,.255,.24),vec3(.83,.88,.90),smoothstep(-.24,.06,R.z));
    horizon=mix(horizon,vec3(.27,.53,.79),smoothstep(.04,.82,R.z));
    float glint=pow(max(dot(R,L),0.),68.);
    float reflectance=material<.875 || (material>.881 && material<.888) ? .21+.43*fresnel : .085+.24*fresnel;
    float sunlight=smoothstep(.25,.38,k);
    lit=mix(lit,horizon*u_lightcolor,reflectance*(.095+.905*sunlight));
    lit+=vec3(1.,.95,.86)*(.31*glint*sunlight);
  }
#ifdef BASE_SURFACE
  // The entrance materials carry untinted RGB so the full shader can
  // shade brick, plaster and glass in metres. Even the first frame
  // should have a dusk response and a softly lit shop behind the doors.
  float southCode=material*255.;
  if(southCode>=107.5 && southCode<126.5){
    vec3 local=shopPoint(vec3(pos.xy*u_metalEye.w,a_pos.z));
    bool store=local.x>75. && local.x<97.5 && local.y< -149.1 && local.y> -166.3 && local.z<3.62;
    bool lamp=abs(southCode-121.)<.5 || (southCode>125.5 && a_color.r>.993 && a_color.g>.927);
    float dayShade=.84+.12*max(0.,n.z)+.112*directional;
    float nightShade=store?.915:(.226+.078*max(0.,n.z));
    lit=a_color.rgb*(lamp?1.:mix(dayShade,nightShade,u_night.x));
  }
  // The library fan stores its arc coordinate in RG. During async
  // linking show plain ceramic, never the two coordinate bytes.
  if(abs(material*255.-88.)<.5 && abs(a_color.b*255.-211.)<.5 &&
      pos.z>=33.41 && pos.z<=39.2)
    lit=vec3(.836,.816,.784)*(.839+.081*n.z+.061*directional)*(1.-.69*u_night.x);
#endif
  v_color=vec4(clamp(lit,0.,1.)*u_alpha,u_alpha);
  v_finish=vec4(material,length(eye),n.z,(material>.633 && material<.653)?1.:step(.72,material));
  if(material>.693 && material<.702) v_finish.z=dot(eye,n);
  // Real metre coordinates; no photo sampling, all courses and seams are analytic.
  vec2 p=pos.xy*u_metalEye.w;
  v_uv=vec4(p, dot(p,vec2(n.y,-n.x)),a_pos.z);
#if defined(CAMPUS) || defined(BASE_SURFACE)
  // The painted columns keep a cool rim against a low sun. A broad
  // reflection follows the round pole while its brackets remain flat.
  if(abs(material*255.-${Math.round(SIGNAL_PAINT*255)}.)<.45){
    vec3 reflected=reflect(-E,n);
    float rim=pow(1.-min(1.,abs(dot(n,E))),2.);
    float clear=smoothstep(.18,.66,k);
    float horizon=smoothstep(-.52,.28,reflected.z);
    float spec=pow(max(0.,dot(reflected,L)),34.);
    vec3 bounce=mix(vec3(.828,.825,.841),vec3(.925,1.,1.132),sky);
    vec3 paint=a_color.rgb*(mix(ambient,bounce,.45+.33*clear)+.74*direct);
    paint+=vec3(.794,.871,1.)*(.011+.029*horizon+.078*rim);
    paint+=u_lightcolor*(.18+.19*clear)*spec;
    vec3 dusk=(a_color.rgb+.012)*(ambient+direct);
    v_color.rgb=mix(paint,dusk,u_night.x)*u_alpha;
    v_finish.w=1.;
  }
  // The pale jointed wall and stainless vault seen over the west arm.
  // IMG_1549 192.045 s. A side facing away from the low sun still
  // reflects the cool sky. The curved underside mostly sees the street.
  if(abs(material*255.-40.)<.45){
    vec3 mirror=reflect(-E,n);
    float horizon=smoothstep(-.52,.26,mirror.z);
    vec3 indirect=mix(vec3(.67,.646,.62),vec3(.973,1.,1.046),horizon);
    float glint=pow(max(0.,dot(mirror,L)),17.);
    vec3 panels=a_color.rgb*(indirect*(.897+.068*sky)+direct*.19);
    panels+=u_lightcolor*(.41*glint+.039*pow(max(0.,1.-abs(dot(n,E))),2.));
    // Horizontal metal on the adjacent dropped kerb reflects the sky
    // even while the sun is high. Retain the local light spill at night.
    float lowSun=.125+.83*(1.-smoothstep(.18,.59,L.z));
    float cool=(1.-u_night.x)*mix(lowSun,.96,smoothstep(.69,.99,n.z));
    v_color.rgb=mix((a_color.rgb+.012)*(ambient+direct),panels,cool)*u_alpha;
    v_finish.w=1.;
  }
  // The icon is actual geometry. RG gives the lens coordinates for a
  // close-range LED array. Keep both the warm-up and main pass in sync.
  if(abs(material*255.-${SIGNAL_LED}.)<.45 || abs(material*255.-${SIGNAL_LENS}.)<.45){
    float index=floor(a_color.b*255.+.5);
    float channel=index<3.?u_signal.x:(index<6.?u_signal.y:u_signal.z);
    bool on=abs(channel-index)<.5;
    float kind=index==7.?2.:mod(index,3.);
    vec3 light=kind<.5?vec3(1.,.046,.077):
      (kind<1.5?vec3(1.,.667,.027):vec3(.045,.984,.724));
    float focus=.63+.37*smoothstep(.04,.87,dot(E,n));
    vec3 iris=vec3(.145,.15,.143)*(.6+.31*sky)*(1.-u_night.x*.72);
    v_color.rgb=(on?light*focus:iris)*u_alpha;
    v_uv=vec4(a_color.rg*24.,on?1.:0.,index);
  }
#endif
#ifdef SOUTH_STORE
  ${STORE_VERTEX}
#endif
#ifdef W5_DINING
  ${DINING_VERTEX}
#endif
#ifdef LIBRARY
  ${LIBRARY_VERTEX}
#endif
#ifdef PUBLIC_ROOM
  ${PUBLIC_VERTEX}
  v_uv.z=pos.z;
#endif
#if defined(ROOM_SURFACE) || defined(PANELS)
  if(material>.1589 && material<.226) {
    vec3 room=roomVertex(a_pos,n,u_metalEye.w);
    // The B1 counter has a full-width steel blind. Lift it in daylight
    // (0723, 312 s) and lower it at night (1462, 244 s). This is not a
    // schedule. Compress the blind in the vertex stage to keep early Z.
    if(material>.1786 && material<.1823 && room.z< -1.8){
      float pull=smoothstep(.38,.76,u_night.x);
      float dz=max(0.,-1.91-room.z)*(1.-pull);
      gl_Position=u_matrix*vec4(a_pos.xy,a_pos.z+dz,1.);
      room.z+=dz;
    }
    // Surface detail on the glass and stones uses the true position.
    bool garden=room.z< -4.31 && room.y>22.38 && room.y<41.36 && room.x>17.774;
    bool mirror=material>.1824 && material<.186 && (garden ||
      (room.z< -5.15 && room.x>14. && room.y<.42) ||
      (room.z< -2.8 && room.x<1.29 && room.y>28.2 && room.y<33.8));
    if(mirror || (garden && material>.202 && material<.206))
      room=roomVertex(a_pos,vec3(0.),u_metalEye.w);
    v_uv=vec4(room,dot(E,n));
    v_finish.w=dot(n.xy,vec2(.22,-.28));
    // Brushed metal needs the reflected elevation and bearing. Reuse
    // the distance slot, which is unused by this material in the fragment.
    if(material>.1947 && material<.1975){
      vec3 mirror=reflect(-E,normalize(n+vec3(.00001)));
      v_finish.y=mirror.z;
      v_finish.w=.27*mirror.x-.216*mirror.y;
    }
    if(material>.163 && material<.166 && room.z< -6.96 && room.x>15.9 &&
       room.x<25.64 && room.y<12.8){
      v_uv.z=room.z-.158*n.z;
      v_finish.y=(a_color.r-.5)*.5;
      v_color.rgb=a_color.b*vec3(1.011,1.007,1.)*u_alpha;
    }
    if(material<.1628){
      // Spots on the inclined fan. Distance along and below each lens
      // is carried in two otherwise unused channels of the painted beam.
      v_finish.y=(a_color.r-.5)/.36;
      v_uv.w=(a_color.g-.5)/.78;
      v_color.rgb=a_color.b*vec3(1.,1.,.992)*u_alpha;
    }
    if(material>.1824 && material<.186){
      vec3 view=plazaPoint(vec3(u_metalEye.x*u_metalEye.w,-u_metalEye.y*u_metalEye.w*.9966762,u_metalEye.z));
      vec3 delta=view-room;
      v_finish.yz=delta.xy;
      if(garden)v_finish.w=dot(E,n);
      v_uv.w=delta.z;
    }
  }
#endif
#ifdef COURTYARD
  ${COURT_VERTEX}
#endif
#ifdef POLISH
  ${PIANO_VERTEX}
#endif
#ifdef CAMPUS
  if(material>.743 && material<.747) {
    // Mirror the planks at the crease. The plan grid is north-up, WebGL is y south.
    vec2 axis=vec2(.974370,-.224951);
    float u=dot(p,axis), v=dot(p,vec2(axis.y,-axis.x));
    float side=sign(dot(n.xy,axis));
    v_uv=vec4(u*side*.9138+v*.4061,v*.9138-u*side*.4061,0.,0.);
  }
#endif
#ifdef COURT_GLASS
  float tag=floor(material*255.+.5);
  v_uv=courtRay(tag,vec3(p,a_pos.z),eye,n,v_finish.z);
#endif
#ifdef ISHIKAWADAI
  ${LECTURE_VERTEX}
  ${SEVEN_VERTEX}
  ${THREE_VERTEX}
  ${ONE_VERTEX}
  ${LAB_VERTEX}
  ${SIX_VERTEX}
  ${TWO_VERTEX}
  ${SOUTH_VERTEX}
  ${RESIDENCE_VERTEX}
  if(abs(material*255.-${Math.round(THREE_PANE*255)}.)<.25){
    v_uv=threeRay(vec3(p,a_pos.z),eye);
    v_finish.z=threeDistance(eye);
    v_finish.w=0.;
  }
#endif
#ifdef CAMPUS
  // For the two curtain walls interpolate components of the ray, not
  // reflection strength. A single pane can span the entire 42 m facade.
  if(material>.868 && material<.881) {
    vec2 tangent=vec2(n.y,-n.x);
    v_uv=vec4(dot(p,tangent),a_pos.z,dot(eye.xy,tangent),eye.z);
    ${WEST_RAY}
    v_finish.z=dot(eye,n);
  }
  if(material>.861 && material<.868){
    // Retain world position for the lamps. In the other two channels
    // interpolate the view-dependent reflection of the sky and tree line.
    vec3 mirror=reflect(-eye,normalize(n));
    v_uv.z=mirror.x;
    v_finish.z=mirror.z;
    // Pale metal flush with the four tree beds, separate from the
    // cylindrical handrails. Carry the cross-street distance in metres.
    if(material<.865 && n.z>.999 && abs(a_pos.z-31.68)<.18 && abs(p.x-80.)<5.){
      vec2 d=p*vec2(1.,-.996676)-vec2(80.01,-184.37);
      vec2 axis=vec2(.133986,.990983);
      float a=dot(d,axis), o=dot(d,vec2(axis.y,-axis.x));
      if(a> -28.49 && a<.1 && o>.8 && o<4.06)v_finish.w=(a_color.r<.4?8.:2.)+o;
    }
  }
  if(material>.704 && material<.708) {
    v_uv.zw=eye.xy*vec2(-1.,.996676);
    v_finish.z=eye.z;
  }
  if(material>.688 && material<.692){
    vec2 north=vec2(.112581,.993643);
    vec2 q=p*vec2(1.,-.996676)-vec2(128.342,-395.315);
    vec2 fromEye=eye.xy*vec2(-1.,.996676);
    v_finish.z=dot(fromEye,vec2(north.y,-north.x));
    v_uv=vec4(dot(q,north),a_pos.z-29.95,dot(fromEye,north),-eye.z);
  }
  if(material>.67 && material<.68) v_uv.xy=(a_color.rg-.5)*2.7;
  if(material>.905 && material<.915) {
    // Interpolate eye distances, not angles, across the pond's long triangles.
    v_uv=vec4(p,eye.z,max(0.,dot(reflect(-L,n),E)));
    v_finish.zw=eye.xy;
  }
  if(material>.825 && material<.848 || material>.981 && material<.99) {
    v_uv=vec4(p,a_pos.z,material>.98?1.:u_season.x);
    v_finish.z=dot(n,E);
  }
  if (material>.755 && material<.825) {
    v_uv=vec4(a_color.rg*vec2(32.,16.),a_color.b,clamp((material-.77)/.052,0.,1.));
  }
#endif
#ifdef BACK
  v_back=u_kxy>0.?dot(n,vec3((pos.xy-u_cam.xy)*u_kxy,pos.z-u_cam.z)):0.;
#endif
#ifdef DEPTH
  // Push the test point slightly toward the sunlit side to avoid self-shadow
  // acne on surfaces nearly parallel to the light or just behind trim.
  vec3 offset=(.14+.46*(1.-facing))*n+.13*L;
  // The broad unbroken inner wall sees the sun at grazing angles.
  // The outer PCF taps can sample their own receiver (0.53 m texels).
  if(material>.237 && material<.241 && abs(n.z)<.2)
    offset+=n*max(0.,.84-.253*facing-dot(n,offset))+vec3(0.,0.,.294);
  vec3 samplePoint=a_pos+vec3(offset.xy/u_metalEye.w,offset.z);
  v_cast=vec4((u_shadow*vec4(samplePoint,1.)).xyz,clamp(facing*3.5,0.,1.)*k);
#endif
}`;

const FS = `
precision highp float;
uniform vec3 u_paverSun;
uniform float u_wave;
uniform vec3 u_lightcolor;
uniform float u_lightintensity;
uniform vec4 u_hands;
uniform vec2 u_night;
uniform vec3 u_lampRegion;
uniform sampler2D u_lampMap;
${ROOM_LIGHT}
float hand(vec2 p,vec2 dir,float arm,float weight){
  float t=dot(p,dir);
  float width=weight*(1.12-.4*clamp(t/arm,0.,1.));
  return length(p-dir*clamp(t,-.115,arm))-width;
}
float stipple(vec2 xy){
  vec3 p=fract(vec3(xy.xyx)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float swell(vec2 p){
  vec2 q=floor(p), t=fract(p);
  t=t*t*(3.-2.*t);
  return mix(mix(stipple(q),stipple(q+vec2(1,0)),t.x),
             mix(stipple(q+vec2(0,1)),stipple(q+vec2(1,1)),t.x),t.y);
}
// Integral of a line repeated at each joint. Sample its area over the full
// pixel footprint so the small cream tiles still have relief at street scale.
vec2 stripeArea(vec2 p,float width) {
  p+=.5*width;
  return floor(p)*width+min(fract(p),vec2(width));
}
vec2 joints(vec2 p,vec2 span,float width) {
  vec2 kernel=max(span,vec2(.006));
  return (stripeArea(p+.5*kernel,width)-stripeArea(p-.5*kernel,width))/kernel;
}
// Occlusion beneath the 7 m deep north portico, including the returns of the
// pilasters. Axes of the survey frame in the local Mercator grid (y south).
float porticoLight(vec3 p) {
  vec2 d=p.xy-vec2(39.951,-11.922);
  vec2 q=vec2(dot(d,vec2(.991,.134)),dot(d,vec2(.134,-.991)));
  float s=abs(q.x), h=p.z-33.88;
  float shelter=(1.-smoothstep(7.9,9.82,s))*(1.-smoothstep(3.,7.1,q.y));
  shelter*=smoothstep(-5.1,-1.2,q.y)*(1.-smoothstep(5.44,7.12,h));
  float rr=abs(mod(q.x,3.52)-1.76);
  float depth=smoothstep(-.5,.1,q.y)*(1.-smoothstep(.42,.55,q.y));
  float pilaster=(1.-smoothstep(.45,.84,rr))*(1.-smoothstep(.06,.44,q.y));
  float overhead=smoothstep(15.91,16.65,h)*(1.-smoothstep(16.64,16.82,h));
  float trim=(.225*overhead+.115*pilaster)*depth*(1.-smoothstep(8.61,8.73,s));
  trim*=smoothstep(7.,7.5,h)*(1.-smoothstep(16.58,16.8,h));
  return 1.-shelter*(.416+.26*smoothstep(1.15,5.03,h))-trim;
}
// Reflected light below the entrance arches. The five pendants are 3.52 m
// apart and start behind the outer row of granite piers.
vec3 entryBounce(vec3 p) {
  vec2 d=p.xy-vec2(39.951,-11.922);
  vec2 q=vec2(dot(d,vec2(.991,.134)),dot(d,vec2(.134,-.991)));
  float h=p.z-33.88;
  float inside=smoothstep(-1.68,.11,q.y)*(1.-smoothstep(4.84,6.81,q.y));
  inside*=1.-smoothstep(8.08,9.24,abs(q.x));
  float ceiling=1.-smoothstep(5.44,6.08,h);
  float pend=length(vec2(mod(q.x+1.76,3.52)-1.76,h-4.53));
  float hot=.54+.61/(1.+.21*pend*pend);
  float base=mix(.20,.577,smoothstep(1.23,1.68,h));
  return vec3(.998,.564,.177)*(inside*ceiling*hot*base);
}
varying vec4 v_color;
varying vec4 v_finish;
varying vec4 v_uv;
#ifdef BACK
varying float v_back;
#endif
#ifdef DEPTH
uniform highp sampler2DShadow u_sunDepth;
uniform vec2 u_shadowK;
varying vec4 v_cast;
float shadowAt(vec3 uv) {
  // Four bilinear comparison taps. Fade to unshadowed outside our survey.
  vec2 edge=min(uv.xy,1.-uv.xy);
  float w=smoothstep(.003,.04,min(edge.x,edge.y));
  float s=.58*u_shadowK.y;
  return w*(1.-.25*(
    texture(u_sunDepth,uv+vec3(-s,.32*s,0.))+
    texture(u_sunDepth,uv+vec3(s,-.32*s,0.))+
    texture(u_sunDepth,uv+vec3(.32*s,s,0.))+
    texture(u_sunDepth,uv+vec3(-.32*s,-s,0.))));
}
#endif
#ifdef COURTYARD
${COURT_FUNCTIONS}
#endif
#if defined(LIBRARY) || defined(CAMPUS)
${WING_INK}
#endif
#ifdef LIBRARY
${LIBRARY_LIGHT}
#endif
#ifdef W5_DINING
${DINING_LIGHT}
#endif
#ifdef SOUTH_STORE
${STORE_LIGHT}
#endif
#ifdef PUBLIC_ROOM
${PUBLIC_LIGHT}
#endif
#if defined(ROOM_SURFACE) || defined(PANELS)
${WORKSHOP_GLASS}
${GARDEN_GLASS}
#endif
#ifdef POLISH
${PIANO_REFLECTION}
#endif
#ifdef ISHIKAWADAI
${FIVE_GLASS}
${THREE_REFLECTION}
${ONE_ENV}
#endif
#ifdef COURT_GLASS
${COURT_PANES}
#endif
void main() {
#ifdef BACK
  if(v_back>0.) discard;
#endif
  vec3 col=v_color.rgb;
  float mat=v_finish.x;
#if defined(CAMPUS) || defined(BASE_SURFACE)
  if(abs(mat*255.-${SIGNAL_LENS}.)<.45){
    // The hood and case occlude the diffusion at their real depths.
    // Keep the profile legible when a limb is narrower than a pixel.
    vec2 p=(v_uv.xy-12.)*.097;
    float farLens=smoothstep(5.,24.,v_finish.y);
    float core=exp2(-5.*p.x*p.x-1.74*p.y*p.y);
    float haze=exp2(-1.53*dot(p,p));
    float rim=1.-smoothstep(.81,1.04,max(abs(p.x),abs(p.y)));
    float spread=core*(.109+.285*farLens)+haze*(.086+.055*u_night.x);
    vec3 lens=mix(vec3(.035,.045,.052),vec3(.153,.175,.192),.5+.45*p.y);
    lens*=v_color.a*(1.-u_night.x*.79)*(.68+.32*rim);
    col=lens+v_color.rgb*(v_uv.z*spread*rim);
  }
#endif
#if defined(CAMPUS) && defined(DERIVATIVES)
  if(abs(mat*255.-${SIGNAL_LED}.)<.45) {
    vec2 cell=fract(v_uv.xy)-.5;
    vec2 span=fwidth(v_uv.xy);
    float visible=1.-smoothstep(.24,.9,max(span.x,span.y));
    float led=smoothstep(.28,.47,length(cell));
    col*=1.-visible*(.16+.55*v_uv.z)*led;
    if(v_uv.w<5.5){
      float radius=length(v_uv.xy-12.)*.1025;
      col*=1.-.214*smoothstep(.72,1.,radius);
      col+=vec3(.078,.061,.054)*v_color.a*v_uv.z*(1.-smoothstep(.02,.77,radius));
    }
  }
#endif
  float opacity=v_color.a;
#ifdef COURT_GLASS
  vec4 pane=courtyardPane(v_uv,v_finish.z,1.-u_night.x,floor(mat*255.+.5));
  col=pane.rgb;
  opacity=pane.a;
#endif
#ifdef SOUTH_STORE
  vec4 surface=storeSurface(v_uv.xyz,vec3(v_finish.yz,v_uv.w),v_color,floor(mat*255.+.5));
  col=surface.rgb;
  opacity=surface.a;
#endif
#ifdef W5_DINING
  float diningID=floor(mat*255.+.5);
  vec3 diningNormal=vec3(v_finish.yz,v_uv.w);
  if(diningID==143.) {
    vec4 pane=w5Pane(v_uv.xyz,diningNormal);
    col=pane.rgb;
    opacity=pane.a;
  } else col=w5Surface(col,v_uv.xyz,diningNormal,diningID);
#endif
#ifdef LIBRARY
#ifdef LIBRARY_TILE
  const float libID=88.;
#elif defined(LIBRARY_PATH)
  const float libID=94.;
#else
  float libID=floor(mat*255.+.5);
#endif
  vec3 libNormal=vec3(v_finish.yz,v_uv.w);
  if(libID>=95.) {
    vec4 windowColor=libraryPane(v_uv.xyz,libNormal,libID);
    col=windowColor.rgb;
    opacity=windowColor.a;
  } else col=librarySurface(col,v_uv.xyz,libNormal,libID);
#endif
#ifdef PUBLIC_ROOM
  float id=floor(mat*255.+.5);
  vec3 normal=vec3(v_finish.yz,v_uv.w);
#ifdef HALL_LIGHT
  if(id==83.) col=lobbyLight(col,v_uv.xyz,normal);
  else col=hallLight(col,v_uv.xyz,normal,id);
#elif defined(STUDY_LIGHT)
  if(id==81. && v_uv.x< -30.67 && opacity<.97) {
    vec4 plate=diningGlass(v_uv.xyz);
    col=plate.rgb;
    opacity=plate.a;
  } else col=studyLight(col,v_uv.xyz,normal,id);
#elif defined(FOYER_LIGHT)
  bool wing=v_uv.y>3.21 && v_uv.y<6.43 && abs(v_uv.x-37.876)>16.56;
  bool basement=v_uv.z>30.57 && v_uv.z<34.19;
  bool junction=basement && ((v_uv.x>12.4 && v_uv.x<14.774 && v_uv.y> -3.58) ||
     (v_uv.x>61. && v_uv.x<63.462 && v_uv.y> -1.7) ||
     (v_uv.x>91.88 && v_uv.x<94.42 && v_uv.y>.01)) && v_uv.y<3.707;
  bool well=v_uv.z>29.63 && v_uv.z<34.083 && v_uv.y>6.269 && v_uv.y<9.529 &&
    ((v_uv.x>54.759 && v_uv.x<91.49) || (v_uv.x> -11.884 && v_uv.x<21.106));
  if(id==78. && well && opacity>=.97)col=lightwellSurface(col,v_uv.xyz,normal);
  else if(id==78. && ((v_uv.z>34.37 || basement) && wing || junction)) {
    if(basement && opacity<.97){
      vec4 pane=lightwellPane(v_uv.xyz);
      col=pane.rgb;
      opacity=pane.a;
    } else if(opacity<.97) {
      bool east=v_uv.x>54.9 && v_uv.x<63.;
      opacity=east?.59:.28;
      col=vec3(.923,.944,.98)*(.99-.63*u_night.x)*opacity;
    } else col=galleryLight(col,v_uv.xyz,normal);
  } else if(opacity<.97) {
    vec4 plate=id==78.?foyerGlass(v_uv.xyz,col/max(opacity,.001)):vestibuleGlass(v_uv.xyz,normal);
    col=plate.rgb;
    opacity=plate.a;
  } else col=foyerLight(col,v_uv.xyz,normal,id);
#else
  {
    vec3 field=col/max(opacity,.001);
    vec2 q=abs(field.xy*2.-1.);
    opacity*=field.z*(1.-smoothstep(.016,1.,dot(q,q)));
    col=vec3(.068,.032,.017)*opacity;
  }
#endif
#endif
#ifdef COURTYARD
  ${COURT_FRAGMENT}
#endif
#ifdef POLISH
  if(mat>.257 && mat<.2685 && u_room.x>0.) {
    vec3 ray=vec3(v_finish.yz,v_uv.w);
    col=mix(col,blackCase(v_uv.xyz,ray,v_finish.w*2.5,col,mat>.2645),u_room.x);
  }
#endif
#if defined(ROOM_SURFACE) || defined(PANELS)
  if(mat>.1589 && mat<.226 && u_room.x>0.){
    float type=floor(mat*255.+.5);
    vec3 q=v_uv.xyz;
#ifdef PANELS
    if(type==46. && q.z< -1.8){
      float t=fract((q.z+4.5)/.071);
      float lip=smoothstep(.01,.054,t)*(1.-smoothstep(.065,.16,t));
      float roll=smoothstep(.74,.983,t)*.048-.102*lip;
      vec3 grey=col*roomIllumination(probe(q))*(.966+roll);
      col=mix(col,roomHighlight(grey),u_room.x);
    } else if(type==46.) {
      // South roller blinds. Ink-free weave with a soft moving daylight
      // silhouette in the west bay. The real glass stays behind the shade.
      vec2 uv=q.xz;
      float here=q.z-3.86;
      float top=smoothstep(2.09,2.146,here);
      float day=smoothstep(.16,.66,u_room.y);
      float west=1.-smoothstep(3.62,4.36,q.x);
      float pull=q.x>19.?day:1.;
      float outside=1.-smoothstep(-.22,.07,v_uv.w);
      float sun=smoothstep(.3,2.2,q.x);
      vec2 point=uv*1.1+vec2(u_room.y*.41,-.2);
      float clouds=.57*swell(point)+.28*swell(3.2*point)+.15*swell(8.*point);
      float shade=west*smoothstep(.14,.69,clouds+.25*(1.-sun));
      float stripe=1.-smoothstep(.4,6.,v_finish.y);
      float fibre=swell(uv*vec2(62.,376.));
      bool bar=col.b<opacity*.70;
      vec3 screen=mix(vec3(.334,.33,.329),vec3(.848,.863,.893),day);
      screen+=vec3(.13,.135,.125)*day*west;
      screen-=vec3(.371,.364,.327)*shade*day;
      screen-=vec3(.204,.208,.212)*top;
      screen+=stripe*.108*(fibre-.5);
      if(bar)screen=vec3(.49,.476,.453)*(.6+.4*day);
      float alpha=mix(bar?.99:.884,.472,outside)*pull;
      col=mix(col,screen*alpha,u_room.x);
      opacity=mix(opacity,alpha,u_room.x);
    } else if(type==47. && q.z< -5.15 && q.x>14. && q.y<.42){
      col=mix(col,workshopGlass(q,vec3(v_finish.yz,v_uv.w),u_room.y)*opacity,u_room.x);
    } else if(type==47. && opacity<.78 && q.z< -4.4 && q.x>17.82 && q.y>22.6 && q.y<41.2){
      vec4 pane=gardenPane(q,vec3(v_finish.yz,v_uv.w),v_finish.w,u_room.y,col.r>opacity*.47);
      col=mix(col,pane.rgb,u_room.x);
      opacity=mix(opacity,pane.a,u_room.x);
    } else if(type==47.) {
      // Trace a reflected ray into the room. Below are the lounge and
      // the elevated gallery, both with a west-facing screen.
      vec3 ray=vec3(v_finish.y,-v_finish.z,-v_uv.w);
      float ux=max(.12,abs(ray.x));
      vec2 windowAt=q.yz+ray.yz*(q.x/ux);
      float glass=(1.-smoothstep(1.75,2.38,abs(windowAt.x-9.12)))*
        (1.-smoothstep(.84,1.26,abs(windowAt.y-4.94)));
      float posts=.52+.48*smoothstep(.012,.23,abs(fract(windowAt.x*.97)-.5));
      float up=max(ray.z,.008);
      vec2 lid=q.xy+ray.xy*((7.03-q.z)/up);
      float strips=abs(fract((lid.y-8.)/2.79+.5)-.5)*2.79;
      float fall=smoothstep(1.1,4.53,lid.x)*smoothstep(.012,.073,up);
      float line=(1.-smoothstep(.026,.102,strips))*.396+.19*exp(-8.*strips);
      float edge=1.-clamp(ux/length(ray+vec3(.00001)),0.,1.);
      vec3 tint=col+vec3(.041,.046,.061)*(.53+2.4*edge*edge);
      tint+=glass*posts*vec3(.052,.074,.129)*(.38+.71*u_room.y);
      tint+=vec3(.898,.924,1.)*line*fall;
      if(q.z < -2.8 && q.x<1.02 && q.y>28.2 && q.y<33.8){
        // B2 nine-panel display. A daylight title card (0723 04:38)
        // and a dark screen reflecting the staircase at night (1462).
        float day=smoothstep(.4,.74,u_room.y);
        vec2 across=q.yz+ray.yz*((q.x-6.7)/ux);
        float riser=1.-smoothstep(.07,.18,abs(fract((across.y+8.)/.146)-.5));
        vec3 mirror=vec3(.05,.052,.077)+edge*edge*.061;
        mirror+=(.019+.015*riser)*smoothstep(-6.94,-6.67,across.y);
        float tone=.018*sin((q.z+3.46)*4.7);
        tint=mix(mirror,col*(.98+tone)+.277*mirror,day);
      } else if(q.z< -5.92 && abs(q.x-14.462)<.033 &&
          (abs(q.y-22.45)<.738 || abs(q.y-31.719)<.744)) {
        // Inactive screens on the two wheeled frames. The southern
        // one faces the bright workshop partition (1462, 126.4 s).
        // Project the reflected ray to the partition and near pier.
        vec2 pier=q.yz+ray.yz*((q.x-20.71)/ux);
        float south=1.-step(26.,q.y);
        float post=1.-smoothstep(.28,.86,abs(pier.x-20.24));
        float split=abs(fract((pier.x-13.71)/1.42)-.5);
        float diffuse=smoothstep(-7.83,-6.73,pier.y);
        float pane=.55+.24*south-.3*post-.21*smoothstep(.436,.52,split);
        float top=1.-smoothstep(-5.14,-4.82,pier.y);
        float light=diffuse*top*(.28+.226*south)*pane;
        float highlight=smoothstep(-5.38,-4.79,pier.y)*(1.-post);
        float haze=smoothstep(-1.42,2.16,ray.y)*south;
        float fresnel=.14+.69*edge*edge;
        tint=col*.64+vec3(.986,.968,.953)*(fresnel*(.12+light+.065*highlight)+haze*.047);
      } else if(q.z < -1.8){
        vec2 rear=vec2(q.y,q.z+4.5)+ray.yz*((q.x-20.45)/ux);
        vec2 pane=abs(rear-vec2(46.053,1.526));
        float sheet=(1.-smoothstep(1.91,2.03,pane.x))*(1.-smoothstep(.52,.58,pane.y));
        float marks=smoothstep(.24,.72,swell(rear*vec2(6.,8.)));
        float cloth=1.-smoothstep(.34,.46,abs(rear.y-.38));
        float seat=1.-smoothstep(.40,.7,q.z+4.5+ray.z*(2.8/ux));
        float frame=1.-smoothstep(.008,.081,abs(fract(rear.x/.456)-.5));
        vec2 spot=q.xy+ray.xy*((-1.54-q.z)/up);
        vec2 dr=abs(fract((spot-vec2(21.31,44.114))/vec2(1.424,1.682)+.5)-.5);
        float glow=exp(-382.*dot(dr,dr))*smoothstep(.01,.34,ray.z)*
          (1.-smoothstep(2.2,2.54,abs(spot.x-23.48)))*(1.-smoothstep(3.9,4.27,abs(spot.y-47.44)));
        tint=col+vec3(.036,.031,.042)*(.32+edge*edge);
        tint+=vec3(.036,.034,.031)*(sheet*(.19+marks-frame*.18)-cloth*.24+glow*5.6);
        tint+=vec3(.04,.037,.035)*seat;
      }
      col=mix(col,tint,u_room.x);
    }
#else
    if(type<52.5 || type>55.5) {
      vec2 field=probe(q);
      float nz=v_finish.z;
      float edge=1.-abs(v_uv.w);
      vec3 gain=roomIllumination(field);
      float brighter=clamp((col.r+col.g+col.b)/1.95,.12,1.);
      float face=1.+v_finish.w*.174+nz*.049;
      vec3 shaded=col*gain*face;
      if(inWorkshop(q)){
        // Neutral fluorescent light in the workshop. The concealed
        // cove throws long overlapping diamonds down the end walls.
        shaded*=mix(vec3(1.045,1.066,1.112),vec3(1.022,1.036,1.058),u_room.y);
        if(type==48. && q.x>16.412 && q.x<22.686 && q.y<12.362){
          float level=q.z+8.-.158*nz;
          if(nz>.96 && abs(level-.701)<.008)shaded*=1.06+.074*edge;
          if(abs(nz)<.1 && level>.28 && level<.68) {
            // Lip shadow and indirect light from the pale floor
            // on the modesty panel of each folding desk.
            shaded*=.983-.23*exp(-34.*(.679-level))-.078*(.665-level);
          }
        }
        if(type==48. && abs(nz)<.05 && (q.x<14.354 || q.x>25.24)){
          float drop=max(.0,-5.16-q.z);
          float side=abs(workRibs(q.y));
          float spread=.061+drop*.724;
          float cove=1.-smoothstep(spread-.087,spread+.14,side);
          float crossing=smoothstep(1.77-spread-.12,1.77-spread+.184,side);
          float wash=.67+.134*cove+.066*crossing;
          float foot=1.-.08*exp(-7.7*abs(q.z+8.));
          shaded=mix(shaded,col*vec3(1.004,1.002,1.017)*foot*(wash+.243*gain.g),.815);
        }
        if(type==48. && q.z> -5.298 && q.y<13.23){
          float light=exp(-2.46*abs(workRibs(q.y)-.249));
          float edge=smoothstep(-5.307,-5.052,q.z);
          shaded+=vec3(.981,.996,1.)*edge*(.076+.286*light)*brighter;
        }
      }
      if(type==41.) {
        float h=v_uv.w;
        float r=.072+.526*max(h,0.);
        float d=v_finish.y/r;
        float cone=smoothstep(-.058,.06,h)*exp(-.98*d*d);
        float glow=exp(-22.*(v_finish.y*v_finish.y+h*h));
        shaded+=vec3(.99,.974,.936)*(.42*cone+.107*glow);
      }
      if(type==42. && q.z< -4.66 && ((q.x>16.14 && q.y>40.5) ||
          (abs(q.x-5.17)<.6 && abs(q.y-13.81)<.05))) {
        // The two B2 air returns. Integrate the thin metal
        // slats over a pixel as the camera backs down the corridor.
        float row=(q.z+8.)/.0156;
        float span=3.14159*max(.00001,fwidth(row));
        float vis=sin(span)/span*(1.-smoothstep(1.26,3.14,span));
        shaded*=.971+.472*vis*cos(6.283185*row);
      } else if(type==42. && q.z< -6.96 && q.x>15.9 && q.x<25.64 && q.y<12.8) {
        // Close view of the visitor's chair in IMG_1462 at 138.68 s.
        // Seven alternating rows (7,6,7,6,7,6,7). The slots narrow
        // towards the lower back. Use the original surface height here.
        vec2 st=vec2(v_finish.y/.052,(-7.237-q.z)/.0228);
        float row=floor(st.y+.5);
        float aa=.42*length(fwidth(st))+.009;
        vec2 cell=vec2(st.x+.5*mod(row,2.),st.y);
        vec2 p=fract(cell+.5)-.5;
        float span=max(.002,.168-row*.027);
        vec2 inset=vec2((p.x-clamp(p.x,-span,span))*2.28,p.y);
        float inBand=(1.-step(3.35,abs(st.x-p.x)))*(1.-step(3.5,abs(row-3.)));
        float roll=1.-smoothstep(.161-aa,.161+aa,length(inset+vec2(0.,.105)));
        float slot=1.-smoothstep(.135-aa,.135+aa,length(inset));
        float appear=1.-smoothstep(.13,.79,aa);
        shaded*=1.+inBand*mix(-.041+.004*row,.34*roll-.736*slot,appear);
      } else if(type==42.) {
        // Perforated desk inserts and oak stair fronts. The dot strips on
        // the indoor and outdoor landings have raised stainless caps.
        bool stair=q.y>29. && q.x<16. && q.z< -2.;
        bool dots=stair && nz>.8;
        vec2 grid=stair?(dots?q.xy/.0545:q.yz*55.):q.xy*40.;
        vec2 dx=fwidth(grid);
        float rad=.39*max(dx.x,dx.y)+.009;
        vec2 p=fract(grid)-.5;
        float d=length(p);
        float hole=1.-smoothstep(.192-rad,.192+rad,d);
        float hi=1.-smoothstep(.25-rad,.25+rad,length(p+vec2(.013,.054)));
        float visible=1.-smoothstep(.19,.63,rad);
        if(dots){
          float cap=1.-smoothstep(.208-rad,.208+rad,d);
          float rim=1.-smoothstep(.165-rad,.165+rad,length(p-vec2(.071,-.081)));
          float avg=1.-smoothstep(.25,.8,rad);
          vec3 base=q.y>35.19+.8405*q.x ? col : shaded;
          vec3 bead=vec3(.66,.645,.603)+.36*hi-.512*rim;
          shaded=mix(mix(base,vec3(.82),.14),mix(base,bead,cap),avg);
        } else shaded*=mix(.961,1.+.184*hi-.625*hole,visible);
      }
      if(type==43.) {
        // Horizontal ash shelves. Keep the grain on a long board rather
        // than changing to end grain every few centimetres.
        float across=mix(q.z,q.y,step(.68,abs(nz)));
        float cut=across*97.+swell(vec2(q.x*2.,across*6.))*1.11;
        float grain=swell(vec2(q.x*1.4,cut));
        float fibre=swell(vec2(q.x*11.,cut*2.36+grain));
        float show=1.-smoothstep(3.,12.,v_finish.y);
        shaded*=1.+show*(.112*(grain-.5)+.071*(fibre-.47));
      }
      if(type==44. || type==45.) {
        vec2 straw=type==44.?q.xy:q.yx;
        float glint=1.-smoothstep(.8,4.8,v_finish.y);
        float curl=swell(straw*vec2(5.2,117.));
        float reeds=swell(straw*vec2(25.,446.));
        shaded*=1.+glint*(.116*(curl-.5)+.084*(reeds-.5));
        shaded+=vec3(.041,.039,.035)*edge*edge;
      }
      if(type==56. || type==57.) {
        float course=type==56.?q.x:q.z;
        float run=q.y;
        float t=course+.005*sin(run*4.+course*7.);
        float line=swell(vec2(run*1.78,t*113.));
        float grain=swell(vec2(run*22.,t*251.+line));
        float visible=1.-smoothstep(2.7,9.,v_finish.y);
        shaded*=1.+visible*(.189*(line-.5)+.079*(grain-.5));
        shaded+=vec3(.046,.048,.05)*edge*edge;
      }
      if(type==49. && v_finish.y<29.) {
        // Sawn vertical boards, deformed rings around the knots. Shift each
        // board by its own phase, with filtered grain at oblique angles.
        float s=q.x+q.y*.987;
        float id=floor(s/.202);
        float seed=stipple(vec2(id,1.47));
        float v=q.z*.72+seed*2.97;
        vec2 knot=vec2(fract(s/.202)-.26-seed*.53,(fract(v*1.33)-.5)*2.);
        float d2=dot(knot,knot);
        float hasKnot=smoothstep(.26,.85,stipple(vec2(id,floor(v*1.33))));
        float shade=exp(-d2*6.)*hasKnot;
        float wave=swell(vec2(s*10.,v*3.2));
        float warp=s*117.+wave*1.32+2.32*shade;
        float grain=swell(vec2(warp,v*4.5));
        float detail=swell(vec2(warp*3.7,v*10.));
        float rings=cos(warp*3.65+8.*grain);
        float show=1.-smoothstep(3.1,15.,v_finish.y);
        float stain=.177*(grain-.47)+.15*(wave-.5)+.123*(seed-.48);
        stain+=show*(.076*(detail-.45)+.031*rings);
        stain-=exp(-81.*d2)*.31*hasKnot;
        shaded*=1.+stain*(1.-smoothstep(19.,29.,v_finish.y));
      }
      if(type==50.) {
        // A dark horizon, light from the high windows and a long ceiling
        // reflection. On the turned legs and tap these bands travel around
        // the cylinder as the visitor moves. The local probes still supply
        // the daylight fraction and the brightness of the surrounding room.
        float u=v_finish.y,az=v_finish.w;
        float ceiling=smoothstep(-.06,.44,u);
        float rail=1.-smoothstep(.0,.25,abs(u+.08+az*.16));
        float high=1.-smoothstep(.0,.16,abs(u-.63+az*.79));
        float band=1.-smoothstep(.0,.178,abs(az+.114+.097*u));
        float polished=smoothstep(.47,.823,col.r);
        float amount=.32+.65*polished;
        vec3 ref=mix(vec3(.81,.754,.672),vec3(1.,1.01,1.035),ceiling);
        ref*=.88-.465*rail-.174*band+.71*high+.265*edge*edge;
        float brushed=(swell(vec2((q.x+.77*q.y)*5.,q.z*98.))-.5)*.051;
        shaded=mix(shaded,ref*gain*(.37+.744*col),amount*.718);
        shaded+=vec3(.115,.128,.149)*(.29*band+.39*edge+.91*high);
        shaded*=1.+brushed;
      }
      if(type==51.) {
        // The two-ply weave fades out before it aliases on small screens.
        vec2 stitch=vec2(q.x+.732*q.y,q.z-.63*q.y+.13*q.x);
        float pixels=max(length(dFdx(stitch)),length(dFdy(stitch)));
        float nap=(1.-smoothstep(1.24,5.8,v_finish.y))*(1.-smoothstep(.0019,.009,pixels));
        float thread=swell(stitch*vec2(147.,232.));
        float fleck=stipple(floor(stitch*414.))*(1.-smoothstep(.0011,.0036,pixels));
        shaded*=1.+(.091*(thread-.505)+.065*(fleck-.46))*nap;
        shaded+=vec3(.044,.043,.042)*edge*edge;
        // Ridged brush mat between the two doors on B1, 0723 446.46.
        // q includes the 158 mm upward displacement to the light probe.
        if(q.z< -4.30 && q.z> -4.36 && q.y>43.46 && q.y<47.69 && q.x>16.24 && q.x<20.2){
          float t=(q.y-43.5)/.031;
          float s=abs(fract(t)-.5);
          float dark=smoothstep(.163,.43,s);
          float light=1.-smoothstep(.0,.134,abs(fract(t)-.351));
          float contrast=1.-smoothstep(.24,.79,fwidth(t));
          shaded*=1.+contrast*(.13-.59*dark+.45*light);
        }
      }
      // The pale lacquer on the long court seat catches the upper
      // glazing and the ceiling even in the evening (1462 11.60 s).
      if(q.x>18.83 && q.x<25.62 && q.y>23.21 && q.y<40.83 && nz>.982){
        if((type==43. || type==56.) && abs(q.z+7.442)<.004){
          float glare=.013+.121*pow(max(0.,edge),2.);
          float streak=swell(vec2(q.x*1.23,q.y*2.262));
          shaded+=vec3(.952,.985,1.)*(glare+.038*streak+.084*field.y);
        }
        if(type==48. && abs(q.z+7.22)<.004)shaded+=.084+.033*edge;
      }
      if(type==52. && q.z< -4.395 && q.x>25.496 && q.x<25.545 && q.y>27.246 && q.y<39.21){
        shaded=gardenLining(q,u_room.y);
      } else if(type==52. && q.z< -6.274 && q.x>22.36 && q.x<25.482 && q.y>29.45 && q.y<34.13){
        shaded=hornfels(q,col,gain,v_finish.y,u_room.y);
      } else if(type==52.) {
        vec2 plane=abs(nz)>.78?q.xy:vec2(q.x+.99*q.y,q.z);
        float grain=swell(plane*4.23)*.061+.038*swell(plane*27.);
        shaded*=.949+grain;
      }
      shaded+=vec3(.014,.011,.004)*brighter*field.x;
      col=mix(col,roomHighlight(shaded),u_room.x);
    } else col=mix(col,type==55.?vec3(1.,.981,.83):vec3(1.,1.,.982),u_room.x);
#endif
  }
#endif
#ifdef CAMPUS
  if(mat>.743 && mat<.747) {
    float t=v_uv.y/.122;
    float plank=floor(t);
    float seed=stipple(vec2(plank,7.));
    float grain=swell(vec2(v_uv.x*.53+seed*111.,t*9.5+seed));
    float gap=.014;
    float near=1.;
#ifdef DERIVATIVES
    vec2 span=fwidth(v_uv.xy);
    near=1.-smoothstep(.032,.22,span.y);
    gap=joints(vec2(t,0.),vec2(span.y/.122,.02),.014).x;
#endif
    col*=1.-.32*gap+near*(.082*(seed-.5)+.072*(grain-.5));
  }
  if(mat>.734 && mat<.74) {
    // Fine corrugation follows the axis of the concourse (19.29°).
    // Integrate across each pixel as the soffit recedes. Drawing a
    // second set of near-coplanar strips shimmers at street distance.
#ifdef DERIVATIVES
    vec2 u=vec2(dot(v_uv.xy,vec2(.330349,.943859))/.076,0.);
    vec2 span=fwidth(u);
    float slot=joints(u,span,.102).x;
    float lip=joints(u+.139,span,.078).x;
    col*=1.-.315*slot+.139*lip;
#else
    col*=.979;
#endif
  }
#endif
#ifdef ISHIKAWADAI
  ${LECTURE_FRAGMENT}
  ${SEVEN_FRAGMENT}
  ${THREE_FRAGMENT}
  ${ONE_FRAGMENT}
  ${LAB_FRAGMENT}
  ${SIX_FRAGMENT}
  ${TWO_FRAGMENT}
  ${SOUTH_FRAGMENT}
  ${RESIDENCE_FRAGMENT}
  if(abs(mat*255.-${Math.round(THREE_PANE*255)}.)<.25){
    vec4 panel=threePane(v_uv,v_finish.z,1.-u_night.x);
    col=panel.rgb;
    opacity=panel.a;
  }
#endif
#ifdef CAMPUS
  if(mat>.861 && mat<.868){
    float az=v_uv.z/max(.01,v_finish.y);
    float el=v_finish.z/max(.01,v_finish.y);
    float day=1.-u_night.x;
    float q=az*6.+dot(v_uv.xy,vec2(.12,.04));
    // Wide window reflections are low contrast below the glass roof.
    // Filter the crown, so the transition across adjacent panes is soft.
    float canopy=swell(vec2(q,el*5.));
    float horizon=.184+.061*sin(q*1.4)+.175*(canopy-.5);
    float sky=smoothstep(horizon-.19,horizon+.19,el);
    vec3 tree=mix(vec3(.070,.114,.118),vec3(.318,.368,.287),canopy);
    vec3 env=mix(tree,vec3(.718,.879,.97),sky);
    if(mat>.865){
      float face=clamp(abs(az),0.,1.);
      env=mix(env,vec3(.256,.572,.836),sky*smoothstep(.12,.89,el));
      float cloud=swell(vec2(az*4.,el*6.)+v_uv.xy*.053);
      env+=vec3(.215)*sky*smoothstep(.42,.93,cloud);
      float mixK=opacity<.95?.28+.40*sky+.16*face:.39+.24*face;
      env*=mix(vec3(.63,.65,.68),vec3(.96,.985,1.),smoothstep(.13,.78,el));
      vec3 film=env*vec3(.90,.975,1.05)*(.13+.87*day);
      if(opacity<.95){
        opacity=clamp(mixK,.22,.86)*(.54+.46*day);
        col=film*opacity;
      }else col=mix(col,film,mixK);
    }else{
      float streak=smoothstep(.79,.997,sin(az*22.+el*1.8))+.66*smoothstep(.90,.997,cos(az*44.));
      col=col*(.35+.37*sky)+vec3(.82,.848,.855)*(.19+.5*streak)*(.42+.58*day);
      // The workshop rail reflects a bright doorway to the west and
      // a dark soffit, with a narrow highlight around the upper bend.
      if(day<.999 && abs(v_uv.x-79.)<2. && abs(v_uv.w-32.)<.97){
        vec2 p=v_uv.xy*vec2(1.,-.996676);
        vec2 axis=vec2(.133986,.990983);
        vec2 rail=vec2(dot(p,vec2(axis.y,-axis.x)),dot(p,axis));
        if(abs(rail.x-102.294)<.092 && abs(rail.y+170.837)<1.263){
          float reflected=pow(max(.0,-az),6.)*(1.-smoothstep(.25,.95,abs(el)));
          vec3 metal=vec3(.083,.081,.076)+vec3(.711,.701,.638)*reflected+vec3(.191,.188,.172)*streak;
          col=mix(metal,col,day);
        }
      }
    }
  }
  if (mat>.868 && mat<.881) {
    bool frit=mat>.875;
    vec3 ray=normalize(vec3(v_uv.zw,v_finish.z)+.00001);
    float normal=abs(ray.z);
    float day=1.-u_night.x;
    float front=smoothstep(-.04,1.6,v_finish.z);
    float bay=floor(v_uv.x/(frit?1.17:2.0));
    float sheet=stipple(vec2(bay,2.3));
    // A diffuse band of foliage below sky level, with a slight change
    // in the reflected angle at the edge of each individual sheet.
    float q=ray.x*8.+.06*v_uv.x;
    float y=-ray.y+.008*(sheet-.5);
    float rim=.038+.026*sin(q*1.7)+.019*cos(q*4.6)+.034*sin(q*.65);
    float openSky=smoothstep(rim-.07,rim+.036,y);
    vec3 sky=mix(vec3(.716,.82,.882),vec3(.20,.47,.73),smoothstep(.00,.75,y));
    vec3 trees=mix(vec3(.112,.163,.146),vec3(.255,.365,.322),.5+.5*sin(q*2.44));
    vec3 ground=mix(vec3(.21,.253,.264),trees,smoothstep(-.18,.04,y));
    vec3 env=mix(ground,sky,openSky);
    float fresnel=pow(1.-normal,3.);
    vec3 film=frit?vec3(.127,.306,.431):vec3(.042,.088,.103);
    vec3 tint=mix(film,env,.34+.38*fresnel);
    float blinds=.5+.5*sin(v_uv.y*1.654);
    if (frit) {
      // The photovoltaic fins and white print desaturate the reflection
      // of the sky, particularly when sighting down the long wall.
      float edge=1.-smoothstep(.17,.91,normal);
      float skyFilm=day*openSky;
      vec3 silver=vec3(.716,.747,.752)+.086*sheet;
      tint=mix(tint,silver,skyFilm*(.194+.501*edge));
      tint*=.884+.116*blinds;
    }
    tint*=mix(vec3(.19,.24,.33),u_lightcolor,day);
    tint*=.96+.072*sheet;
    opacity=mix(.048,(frit?.63:.50)+.29*fresnel,front)*(.39+.61*day);
    if (v_color.a>.98) opacity=1.;
    // Only the outside face contributes print here. On approach from a
    // reading room it is handled by the inner pane in libraryPane.
    if (frit) {
      float level=v_uv.y-(v_uv.y<42.033?38.7:42.78);
      float fill=wingPrint(v_uv.x,level)*smoothstep(.042,.12,v_finish.z);
      vec3 white=mix(vec3(.376,.379,.352),vec3(.906,.93,.918),day);
      tint=mix(tint,white,fill*.763);
      opacity+=fill*(1.-opacity)*.795;
    }
    if(u_night.x>.001 && front>.01) {
      // AXS evening view: the two library levels shine through the frit,
      // separated by a deep floor belt. Never light the sky above the rooms.
      float height=v_uv.y;
      float floorBand=smoothstep(38.66,39.08,height)*(1.-smoothstep(42.29,42.66,height))
        +smoothstep(42.79,43.19,height)*(1.-smoothstep(46.03,46.36,height));
      float clear=frit ? .095+.905*floorBand : .51;
      float seat=.73+.27*smoothstep(.14,.78,sheet);
      float nightGlass=clear*u_night.y*front;
      vec3 warm=frit ? vec3(1.,.655,.209) : vec3(.827,.692,.498);
      tint=mix(tint,warm*seat,nightGlass*.9);
      opacity+=nightGlass*(1.-opacity)*.65;
    }
    ${WEST_PANE}
    col=tint*opacity;
  }
  // West-facing door. Cast the reflected ray towards the two parallel
  // blocks, using the measured setbacks of 1 and 3. The sky is narrow
  // at the sides. In the shade or past the threshold the reflection
  // diminishes, leaving a sight line into and out of the lobby.
  if(mat>.688 && mat<.692 && opacity<.95) {
    vec2 pos=v_uv.xy;
    float normal=max(.012,v_finish.z);
    vec2 ray=v_uv.zw/normal;
    bool north=ray.x>0.;
    float side=north?14.97:-1.32;
    float d=min(108.,abs(side-pos.x)/max(.009,abs(ray.x)));
    float distanceToBlock=north?29.:14.05;
    d=max(d,distanceToBlock);
    float elevation=pos.y+ray.y*d;
    float h=north?23.6:29.4;
    float wall=(1.-smoothstep(h-.47,h+.47,elevation))*(1.-smoothstep(27.,53.,d));
    float sky=smoothstep(-.022,.094,ray.y);
    vec3 skyColor=mix(vec3(.45,.43,.37),vec3(1.,.978,.917),sky);
    skyColor=mix(skyColor,vec3(.59,.762,.977),smoothstep(.093,.468,ray.y));
    vec3 warm=north?vec3(.704,.618,.491):vec3(.333,.331,.315);
    vec2 grid=abs(fract(vec2(d/(north?6.9:7.18),elevation/(north?3.68:3.81)))-.5);
    float panes=(1.-smoothstep(.284,.335,grid.x))*(1.-smoothstep(.191,.271,grid.y));
    float rail=1.-smoothstep(.027,.104,abs(fract(elevation/3.8+.04)-.5));
    warm+=.074*rail+.053*step(.28,grid.x);
    warm*=1.-panes*.59;
    vec3 reflection=mix(skyColor,warm,wall);
    float day=1.-u_night.x;
    float flash=.253+.297*sky+.202*wall;
    opacity=(.086+day*flash)*smoothstep(1.19,2.738,normal);
    col=opacity*mix(vec3(.186,.174,.148),reflection,day);
  }
  if(mat>.704 && mat<.708) {
    // Satin tile at I8. Reflect each of the three real soffit lights.
    // The low glancing highlight from across the lane is much broader.
    vec3 view=normalize(vec3(v_uv.zw,v_finish.z)+.00001);
    vec2 p=v_uv.xy*vec2(1.,-.996676);
    vec2 axis=vec2(.993571,-.113203);
    vec2 fromCenter=vec2(121.49,-430.24)-p;
    float u=dot(fromCenter,axis);
    float index=clamp(floor(u/1.739+.5),-1.,1.);
    vec3 light=vec3(fromCenter-index*axis*1.739,3.47);
    float incidence=max(.001,dot(view,normalize(light)));
    float white=max(.001,dot(view,normalize(vec3(vec2(117.796,-421.246)-p,5.322))));
    float beam=(.222*pow(white,18.)+.093*pow(white,85.)+.282*pow(incidence,64.));
    float warm=.168/(1.+.077*dot(light.xy,light.xy));
    float variability=.065*(swell(p*13.1)-.5);
    float s=u_night.x;
    // Use the real downlight grid for the local axes. The arch projects
    // 0.69 m and the threshold sits 4.01 m behind the front. Attenuate
    // the tile field and the wide inlays together under this cover.
    float d=-.911-dot(fromCenter,vec2(-axis.y,axis.x));
    float exposure=smoothstep(-3.88,1.45,d+.081*u);
    float hood=1.-smoothstep(.12,1.02,d);
    float drum=1.-smoothstep(.417,1.094,length(vec2(u-3.8,d-.241)));
    float wall=1.-smoothstep(.013,.907,min(3.413+u,5.4-u));
    float rack=1.-smoothstep(.0,.877,abs(u+2.966));
    float shelter=max(wall*hood,rack*(1.-smoothstep(-2.962,-.286,d)));
    float shade=(.59+.313*exposure)*(1.-.296*drum-.169*shelter);
    col=col*(mix(shade,.789,s)+variability)+vec3(.85,.79,.688)*warm*(.364+.648*s);
    col+=vec3(1.,.99,.953)*(.132+.926*s)*beam;
  }
  // Adapt from sun to a shaded doorway, becoming fully transparent as
  // the camera goes in. Never darken a view from the interior.
  if(mat>.693 && mat<.702) {
    opacity=.748*smoothstep(.77,6.34,v_finish.z);
    // In the deep porch of I8 the daylight contrast collapses at
    // dusk. Retain a clear sight line towards the street from inside.
    if(mat<.696)opacity*=.808*(1.-smoothstep(.055,.83,u_night.x));
    col*=opacity/max(.001,v_color.a);
  }
  if(mat>.67 && mat<.68) {
    vec2 p=v_uv.xy;
    float d=min(min(hand(p,u_hands.xy,.578,.061),hand(p,u_hands.zw,.843,.041)),length(p)-.091);
    float aa=.008;
#ifdef DERIVATIVES
    aa=max(.002,.58*max(fwidth(p.x),fwidth(p.y)));
#endif
    col=mix(vec3(.109,.099,.09),col,smoothstep(-aa,aa,d));
  }
  if(mat>.633 && mat<.653) {
    // A stem supports many overlapping leaves. Taper the tip of each
    // rotated blade, with a brighter edge on the lit side of the midrib.
    vec2 p=v_uv.zw;
    float density=(mat*255.-162.)*.25;
    float branch=swell(p*vec2(2.97,1.71));
    float crown=swell(p*vec2(1.23,.84));
    float near=1.-smoothstep(25.,97.,v_finish.y);
    vec2 uv=p*vec2(8.9,10.3);
    uv.x+=.45*floor(uv.y)+branch*1.16;
    float seed=stipple(floor(uv));
    vec2 cell=fract(uv)-.5;
    cell.x+=(seed-.5)*.97*cell.y;
    float blade=length(cell*vec2(1.+.55*cell.y,.85));
    float fleck=.47*branch+.28*crown+.25*seed;
    float threshold=mix(.586,.249,density);
    if(fleck-near*.68*max(0.,blade-.382)<threshold)discard;
    float fold=.2+cell.x-abs(cell.x)*.67-.84*cell.y;
    float ridge=1.-smoothstep(.009,.054,abs(cell.x));
    col*=.65+.5*branch+.42*seed+.19*(crown-.5);
    float bright=(1.-.82*u_night.x)*(.976-.405*density);
    col+=bright*near*(.065*fold+.028*ridge);
    col+=bright*vec3(.092,.038,-.014)*smoothstep(.75,.94,seed);
  }
  if(mat>.825 && mat<.848 || mat>.981 && mat<.99) {
    vec3 p=v_uv.xyz;
    float d=stipple(floor(p.xy*10.37)+floor(p.z*10.37)*vec2(.404,1.036));
    float lobe=stipple(floor(2.82*p.xy)+floor(p.z*2.82)*vec2(1.27,.57));
    float twig=stipple(floor(p.xy*5.81)+floor(p.z*5.81)*vec2(.776,.258));
    float edge=1.-smoothstep(.03,.51,abs(v_finish.z));
    float weight=1.-smoothstep(99.,308.,v_finish.y);
    if((d*.54+twig*.265+lobe*.195)>v_uv.w*(.98-weight*(.183+.452*edge)))discard;
    col*=1.+(.31+.69*weight)*((d-.48)*.246+(lobe-.46)*.325+(twig-.5)*.20);
  }
#endif
#ifdef DEPTH
  if (u_shadowK.x>0. && v_cast.w>.01 && v_finish.w>.5) {
    float cover=shadowAt(v_cast.xyz)*u_shadowK.x*v_cast.w;
    col*=vec3(1.)-vec3(.88,.78,.63)*cover;
  }
#endif
#ifdef CAMPUS
  // The canopy casts a shadow, but the brushed steel still reflects
  // the open side of the lane. Mirror rays vary with the walking eye.
  if(mat>.861 && mat<.865 && v_finish.w>2.5) {
    float inset=step(7.,v_finish.w);
    float side=v_finish.w-2.-6.*inset;
    vec2 ray=vec2(v_uv.z,v_finish.z)/max(.05,v_finish.y);
    float lane=1.-smoothstep(1.16,2.59,side+2.7*(ray.y-.22)+1.1*ray.x);
    vec3 sheen=mix(vec3(.399,.395,.314),vec3(.952,.968,1.),lane);
    float footprint=v_finish.y*.004;
#ifdef DERIVATIVES
    footprint=length(fwidth(v_uv.xy));
#endif
    // 2.3 mm slots become smaller than a pixel well before the strips
    // do. Preserve the mean reflectance instead of resolving black dots.
    float resolve=1.-smoothstep(.002,.021,footprint);
    float value=mix(.957-.09*inset,1.-.79*inset,resolve);
    col=mix(col,sheen*(.88+.12*u_lightintensity)*opacity,.905*(1.-u_night.x))*value;
  }
#ifdef DERIVATIVES
  if(mat>.2258 && mat<.2295 && v_color.a<.95) {
    bool fence=v_color.r<.79*v_color.a;
    vec2 uv=v_uv.zw/(fence?vec2(.056,.073):vec2(.079,.041));
    vec2 d=vec2(uv.x+uv.y,uv.x-uv.y);
    vec2 wires=clamp(joints(d,fwidth(d),fence?.078:.118),vec2(0.),vec2(1.));
    float coverage=wires.x+wires.y-wires.x*wires.y;
    // Fine expanded metal is open between strands. Coverage tends to
    // 22% at a distance, with a slight roll to the strands close up.
    float glint=1.-smoothstep(.031,.067,abs(fract(d.y+.51)-.5));
    float shade=.91+.09*glint*(1.-smoothstep(1.5,5.,v_finish.y));
    col*=shade*coverage/max(opacity,.01);
    opacity=coverage;
  }
  if(mat>.9905 && mat<.996) {
    // Expanded aluminium in front of the windows. Unresolved diamonds
    // converge to the same average opening fraction at a distance.
    vec2 uv=v_uv.zw/vec2(.077,.037);
    vec2 lattice=vec2(uv.x+uv.y,uv.x-uv.y);
    vec2 delta=max(fwidth(lattice),vec2(.001));
    vec2 w=1.-smoothstep(vec2(.076),vec2(.12)+delta*.28,abs(fract(lattice)-.5));
    float wire=mix(max(w.x,w.y),.52,smoothstep(.16,.82,max(delta.x,delta.y)));
    float a=.245+.735*wire;
    col*=a;
    opacity*=a;
  }
  if(mat>.905 && mat<.915) {
    vec2 p=mat2(.90,.436,-.436,.90)*v_uv.xy;
    float tide=u_wave*.26;
    float scale=1.-smoothstep(.14,.53,length(fwidth(p)));
    float flow=swell(p*.34+vec2(.08,-.11)*tide);
    float w=swell(p*vec2(1.7,5.3)+vec2(flow,3.1*flow-tide));
    float crest=swell(p*vec2(3.1,8.4)+vec2(w+tide,.7*tide));
    // Approximate the opening between the crowns. Their eastern side rises
    // steeply towards the tennis courts. The reflection follows the observer.
    vec3 view=normalize(vec3(v_finish.zw,v_uv.z)+vec3(.00001));
    float sheen=pow(1.-clamp(view.z,.01,1.),3.);
    vec2 ray=-view.xy*vec2(1.,-.996676);
    vec2 q=v_uv.xy*vec2(1.,-.996676)-vec2(-186.,269.);
    vec2 ripples=(vec2(crest,w)-.5)*scale;
    vec2 roof=q+(ray+vec2(.031,.049)*ripples)*11./max(.069,view.z);
    float belt=roof.x+.102*roof.y;
    float crown=abs(belt)+3.45*exp(-.017*roof.y*roof.y);
    float sky=1.-smoothstep(3.4,10.6,crown+.109*abs(roof.y));
    float gap=swell(roof*.212+vec2(.09,.39)*w);
    float twigs=swell(roof*.789+.24*ripples);
    float mask=sky+.73*(gap-.5)+.38*(twigs-.5)+.31*(w-.5)*scale;
    float clear=smoothstep(.23,.69,mask)*smoothstep(.116,.65,view.z+sky*.34);
    vec3 trees=mix(vec3(.091,.148,.082),vec3(.216,.268,.118),gap);
    vec3 image=mix(trees,vec3(.485,.641,.761),clear);
    float light=clamp(col.g*2.86,.042,1.1);
    col=mix(col*(.85+flow*.174+.097*(w-.5)*scale),image*light,.25+.19*clear+.479*sheen);
    float sparkle=smoothstep(.755,.987,w*.6+crest*.4);
    col+=light*vec3(.89,.97,1.)*(.111*sheen+.22*clear+.067*scale*sparkle)*(.48+.52*v_uv.w);
  }
  ${PATIO_CONCRETE}
  if ((mat>.848 && mat<.98 || mat>.996) && v_uv.w>32.5 && v_uv.w<51.2 &&
      abs(v_uv.x-40.)<11. && abs(v_uv.y+12.)<9.) {
    col*=porticoLight(v_uv.xyw);
    if(u_night.x>.001 && (mat<.854 || mat>.91)) {
      col+=u_night.x*opacity*entryBounce(v_uv.xyw)*(.61+1.94*min(.221,col.r));
    }
  }
  if(u_night.x>.001 && mat>.719 && (mat>.996 || mat<.876) &&
      abs(v_uv.x-120.)<13.6 && abs(v_uv.y-422.)<9.4 && v_uv.w>27.45 && v_uv.w<35.05) {
    // The post in front of the condenser grilles and the lit porch
    // brighten the U bars on both sides of the opening (1391, 70.09).
    vec2 q=v_uv.xy*vec2(1.,-.996676)-vec2(117.796,-421.246);
    float fall=(1.-smoothstep(5.17,9.26,length(q)))*(1.-smoothstep(3.29,6.33,v_uv.w-27.7));
    vec2 r=q-vec2(7.26,1.419);
    float corner=1.-smoothstep(1.1,4.9,length(r));
    fall+=corner*(1.-smoothstep(28.79,31.96,v_uv.w))*.774;
    float pool=1./(1.+.029*dot(q,q));
    float metal=mat>.861 && mat<.865?1.28:1.;
    col+=vec3(1.,.908,.724)*u_night.x*opacity*fall*pool*(.114+1.13*col.r)*metal;
  }
  // I4 north stair and west elevation. This uses the same local grid
  // as the walk solids. Keep the lamp pool under the edge of the canopy.
  if((mat>.848 && mat<.869 || mat>.996 || mat>.72 && mat<.731) &&
      abs(v_uv.x-134.)<11.2 && abs(v_uv.y-407.)<18.5 &&
      v_uv.w>27.43 && v_uv.w<49.51 && v_finish.y<123.) {
    vec2 delta=v_uv.xy*vec2(1.,-.996676)-vec2(128.342,-395.315);
    vec2 q=vec2(dot(delta,vec2(.993643,-.112581)),dot(delta,vec2(.112581,.993643)));
    float height=v_uv.w-29.95;
    if(mat>.996 && q.x>-1.12 && q.x<18.36 && q.y>-24.39 && q.y<4.04) {
      // Fine mineral grain, weathering on the plinth and occasional
      // runoff below the recessed grid. No image or sampled facade.
      vec2 p=abs(v_finish.z)>.66?q:vec2(v_uv.z,height);
      float near=1.-smoothstep(26.,71.,v_finish.y);
      float wash=swell(p*vec2(1.36,1.26));
      float streak=swell(p*vec2(9.56,.376)+wash*.14);
      float grain=swell(p*vec2(24.1,25.2));
      float fade=1.-smoothstep(.02,.51,abs(height)-.15*(wash-.51));
      float concrete=step(.31,col.r)*step(.26,col.b);
      float stone=.061*(wash-.48)+.052*near*(grain-.51)+.041*(streak-.58);
      col*=1.+stone+.106*concrete*(1.-u_night.x);
      col*=1.-fade*(.17+.12*streak);
      if(q.x<.36 && q.y<.17) {
        float deep=smoothstep(-.91,-.068,q.x);
        float under=1.-smoothstep(.24,1.14,mod(4.03-height,3.4));
        col*=mix(vec3(1.),vec3(.839,.785,.734),deep*(.8+.19*under));
        col*=1.-.22*under*deep;
      }
    }
    if(q.x>-.4 && q.x<7.44 && q.y>-.14 && q.y<4.34 && height<4.131) {
      float z=max(.08,4.048-height);
      float dist=length(vec2(q.x-4.853,abs(q.y-1.996)-.867));
      float cone=1.-smoothstep(.069+.249*z,.252+1.22*z,dist);
      float pool=cone*smoothstep(.082,.38,z)/(1.+.112*z*z+.399*dist*dist);
      float cover=smoothstep(2.71,4.87,q.x)*(1.-smoothstep(3.844,4.29,q.y));
      col*=1.-cover*.175*(1.-u_night.x);
      float metal=(mat>.861 && mat<.865)?.39:1.;
      col+=vec3(1.,.795,.566)*opacity*metal*(.091+.652*u_night.x)*(.94*pool+.142*cover);
    }
  }
  // Three pendants beneath the I1 roof. Their warm falloff also reaches
  // the stair nosings. Position is in render metres with south positive.
  if(u_night.x>.001 && abs(v_uv.x-89.)<7. && abs(v_uv.y-391.)<6. &&
     v_uv.w>29. && v_uv.w<37. && mat>.848){
    vec2 delta=v_uv.xy*vec2(1.,.99668)-vec2(89.14,390.03);
    float along=dot(delta,vec2(.99337,.11494));
    float dist=length(vec3(along-1.49*clamp(floor(along/1.49+.5),-1.,1.),
      dot(delta,vec2(-.11494,.99337)),v_uv.w-34.04));
    float energy=(mat>.861 && mat<.865)?.24:.73;
    col+=vec3(1.,.721,.405)*u_night.x*opacity*energy*(.88+.71*col.r)/(1.+.54*dist*dist);
  }
  if(mat>.849 && mat<.854 && v_finish.y<95.) {
    vec2 p=v_uv.zw;
    float grain=swell(p*vec2(3.,4.))*.50+swell(p*vec2(8.,14.))*.27+swell(p*32.)*.23;
    float weight=1.-smoothstep(33.,95.,v_finish.y);
    col*=vec3(.966,.994,.97)*(1.+weight*(grain-.49)*.398);
    col+=vec3(.031,.037,.039)*weight*smoothstep(.48,.74,grain);
  }
  if (mat>.915 && mat<.98 && v_finish.y<360.) {
    bool roof=mat>.955 || v_finish.z>.65;
    vec2 xy=roof?v_uv.xy:v_uv.zw;
    bool ivory=mat>.931 && mat<.935;
    bool courtTile=mat>.9275 && mat<.931;
    bool polished=mat>.947 && mat<.951;
    bool runningBond=mat>.935 && mat<.943 && !roof;
    bool clad=mat>.920 && mat<.924 && !roof;
    bool glazed=mat<.920 && !roof;
    vec2 p=xy/(roof?vec2(2.6,3.8):glazed?vec2(.30,.12):ivory?vec2(.111,.064):mat>.935?vec2(.225,.078):vec2(.43,.236));
    if(runningBond) p=xy/(mat<.939?vec2(.123,.0615):vec2(.204,.101));
    if(courtTile && !roof)p=xy/vec2(.102,.052);
    vec2 span=max(vec2(.001),fwidth(p));
    if(glazed || (!roof && mat>.935)) p.x+=.5*mod(floor(p.y),2.);
    vec2 q=abs(fract(p-.5)-.5);
    vec2 line=1.-smoothstep(vec2(0.),span+vec2(roof?.006:.026),q);
    line*=1.-smoothstep(vec2(.25),vec2(.7),span);
    float mortar=max(line.x,line.y);
    float grain=fract(sin(dot(floor(p),vec2(.5028,1.1041)))*478.44);
    float weight=(1.-smoothstep(.13,.56,max(span.x,span.y)))*(1.-smoothstep(270.,360.,v_finish.y));
    if(polished){
      // Speckle follows the curved shaft in world space. Filter at
      // distance instead of flickering one pixel per inclusion.
      vec2 rock=vec2(dot(v_uv.xy,vec2(.834,.552))+.28*v_uv.w,v_uv.w-.227*xy.x);
      float edge=max(length(dFdx(rock)),length(dFdy(rock)));
      float fleck=stipple(floor(rock*156.));
      col*=1.+.151*(swell(rock*13.)-.5)+(.69*fleck-.331)*(1.-smoothstep(.004,.026,edge));
    }else if(clad) {
      // Large panels, fine horizontal grooves and darker vertical butt joints.
      vec2 grid=xy/vec2(3.78,.6772);
      vec2 a=fwidth(grid);
      vec2 gap=vec2(joints(grid,a,.004).x,joints(grid,a,.022).y);
      float seam=gap.x+gap.y-gap.x*gap.y;
      float value=stipple(floor(grid));
      col*=1.-.457*seam+.025*(value-.5)*(1.-smoothstep(.27,1.,a.y));
      col+=.026*col*joints(grid+vec2(0.,.021),a,.018).y;
    } else if(glazed) {
      // The original 300 x 120 mm running bond is on planar walls.
      // Keep the stagger, 6% grey units and low-contrast fired glaze.
      float shift=stipple(floor(p));
      float kiln=stipple(floor(p)+vec2(124.3,8.54));
      float face=.95+kiln*.06-step(.94,shift)*(.098+.137*kiln);
      vec2 seam=joints(p,span*vec2(1.,.42),.024);
      float shade=.061*(seam.x+seam.y)+.028*line.y;
      col*=mix(.968,face-shade,1.-smoothstep(.35,1.61,max(span.x,span.y)));
    } else if((ivory || courtTile || runningBond) && !roof) {
      if(courtTile){
        // The north street lamp and recessed downlights illuminate the
        // ground storey, then fall away up the return walls (1391, 76.72).
        // The renderer stores Mercator y southwards. Survey t runs north.
        vec2 delta=v_uv.xy*vec2(1.,-.9966762)-vec2(88.79,-425.6);
        vec2 st=vec2(dot(delta,vec2(.993572,-.113203)),dot(delta,vec2(.113203,.993572)));
        float z=v_uv.w-27.70;
        vec3 q=vec3(st.x-43.14,st.y-1.32,z-3.06);
        float wash=1./(1.+dot(q*q,vec3(.0047,.119,.037)));
        float arch=(1.-smoothstep(3.25,5.4,abs(st.x-32.138)))*
          (1.-smoothstep(3.36,4.15,z))*(1.-smoothstep(1.,3.52,abs(st.y+1.791)));
        float pool=1.-smoothstep(.24,2.6,length(vec2((q.x+.79)*.71,q.z-.36)));
        float strip=smoothstep(.21,1.06,abs(st.y+.07));
        float inner=(1.-smoothstep(4.18,4.76,abs(st.x-32.22)))*(1.-smoothstep(3.65,3.88,z));
        // Blue skylight reaches the east return under the stair.
        float east=smoothstep(57.095,57.184,st.x)*(1.-smoothstep(.349,.469,st.y));
        float heel=1.-smoothstep(.221,3.19,z);
        col*=mix(vec3(1.),vec3(.504,.575,.672)+.104*smoothstep(2.,16.,z),
          east*(1.-u_night.x));
        col*=1.-inner*(1.-smoothstep(-3.98,.4,st.y))*(.272-.172*u_night.x);
        col*=1.-.093*heel*(1.-u_night.x);
        col*=1.-.125*u_night.x;
        col+=vec3(.235,.198,.021)*u_night.x*max(wash,arch*.96);
        col+=vec3(.297,.306,.377)*u_night.x*pool*(1.-strip*.59);
        col*=.657+.343*smoothstep(.055,1.51,z);
      }
      vec2 cover=joints(p,span,runningBond?.079:.109);
      float seam=cover.x+cover.y-cover.x*cover.y;
      float fade=1.-smoothstep(.94,2.5,max(span.x,span.y));
      float age=.64*swell(xy*vec2(2.65,1.78))+.36*swell(xy*vec2(8.36,6.4));
      float tile=stipple(floor(p));
      col*=1.+(age-.47)*.076*(1.-smoothstep(49.,112.,v_finish.y));
      col+=col*fade*((tile-.48)*.082-(runningBond?.32:courtTile?.239:.15)*seam);
      if(ivory && v_uv.w<35.42 && v_uv.x>54. && v_uv.x<124.){
        // North wall of I1. Work in the same frame as the actual stone
        // steps. Other ivory facades keep their existing lighting.
        vec2 o=v_uv.xy*vec2(1.,-.9966762)-vec2(53.,-410.5);
        vec2 st=vec2(dot(o,vec2(.993373,-.114937)),dot(o,vec2(.114937,.993373))-22.3);
        float h=v_uv.w-27.70;
        if(st.x>1.17 && st.x<65.94 && st.y>-.99 && st.y<4.93 && h>1.92){
          float d=abs(st.x-33.55);
          float hood=1.-smoothstep(3.55,4.30,d);
          float reveal=(1.-smoothstep(5.08,6.29,h))*(1.-smoothstep(.0,1.64,st.y));
          float road=1.-smoothstep(2.24,2.57,h);
          float foot=hood*(1.-smoothstep(3.23,3.62,h));
          float edge=max(0.,st.y-3.88);
          col*=1.-.256*road-.158*foot-.139*hood*reveal-.134*min(1.,edge);
          col*=1.+fade*((tile-.5)*.061-.097*seam)+.117*(age-.53);
          vec2 lit=vec2(d-1.148,h-5.86);
          col+=vec3(.291,.214,.126)*u_night.x*hood/(1.+dot(lit,lit)*.346);
        }
      }
    } else {
      col=col*(1.+(grain-.48)*(roof?.033:.056)*weight)+mortar*(roof?-.031:mat>.935?.08:-.041)*weight;
    }
  }
  // Repeating window bays for context buildings. Fade out mullions before
  // they alias; the walls also cover irregular and very narrow footprints.
  if (mat>.755 && mat<.825) {
    vec2 p=v_uv.xy;
    vec2 f=fract(p);
    vec2 span=clamp(fwidth(p),vec2(.001),vec2(.8));
    float cells=1.-smoothstep(.32,.84,max(span.x,span.y));
    float block=fract(73.4*v_uv.z);
    float balcony=step(.72,block);
    vec2 bounds=vec2(.163+.162*block,.19+.134*fract(v_uv.z*29.13));
    vec2 aperture=1.-smoothstep(bounds-.3*span,bounds+vec2(.012)+.42*span,abs(f-vec2(.5,.55)));
    float pane=aperture.x*aperture.y;
    float light=fract(sin(dot(floor(p),vec2(23.19,2.155))+v_uv.z*231.)*226.13);
    float rail=1.-smoothstep(.02,.046+span.y,abs(f.y-.94));
    float mullion=1.-smoothstep(.01,.03+span.x,abs(f.x-.50));
    vec3 glass=col*vec3(.469,.553,.633)*(.64+.55*light+.22*f.y);
    float blind=step(.783,light)*step(.71-light*.24,f.y);
    glass=mix(glass,col*.93,blind*.86);
    glass=mix(glass,vec3(.98,.799,.495),step(.78,light)*v_uv.w);
    vec3 facade=mix(col*(1.-(.047+.213*balcony)*rail),glass,pane*(1.-.45*mullion));
    float curb=balcony*step(.135,f.y)*step(f.y,.33);
    facade=mix(facade,col*.721,curb*.89);
    col=mix(col*.905,facade,cells);
  }
#endif
  if (mat>.881 && mat<.888 && u_night.y>.002) {
    // Soft interior spill is strongest at the transom, interrupted by the
    // dark return and a few diffusing blinds. Keep the real sash geometry.
    float height=clamp(mat*255.-225.,0.,1.);
    float v=smoothstep(.015,.28,height)*(1.-smoothstep(.93,1.,height));
    float top=1.-smoothstep(.01,.18,abs(height-.81));
    float run=sin(v_uv.z*1.4+floor(v_uv.w*.25)*4.);
    vec3 lamp=mix(vec3(.912,.681,.419),vec3(.846,.878,.825),.44+.39*run);
    float shade=.28+v*.42+.133*run+.27*top;
    col=mix(col,lamp*shade,u_night.y*.92*opacity);
  }
  if (u_night.x>.001 && (mat>.848 && mat<.868 || mat>.888 && mat<.905 || mat>.915) && v_uv.w<55.) {
    vec2 lightUV=(v_uv.xy*vec2(1.,.99668)+u_lampRegion.xy)*u_lampRegion.z;
    vec4 glow=texture2D(u_lampMap,lightUV);
    float dz=glow.a*64.-v_uv.w;
    float f=u_night.x*opacity/(1.+dz*dz*.118);
    // Light is diffuse and attenuates above the level of the luminaires.
    col+=glow.rgb*f*(.33+.79*col)*(1.-smoothstep(2.,8.,-dz));
    col+=(col*vec3(.108,.152,.259)+vec3(.016,.018,.03)*opacity)*u_night.x;
    // The small iron casting at the South 2 landing receives the same
    // warm floodlight as the brick plane beneath it (IMG_1392 13.20).
    if(abs(v_uv.w-31.797)<.024 && v_finish.z>.96) {
      vec2 lid=v_uv.xy*vec2(1.,-.996676)-vec2(78.061,-178.823);
      if(dot(lid,lid)<.158)col+=vec3(.381,.326,.167)*u_night.x*opacity;
    }
  }
#endif
  gl_FragColor=vec4(col,opacity);
}`;

// Keep the same positions, lighting, seasonal tint, opacity and back-face
// cut while the driver's material-specific fragment programs are linking.
export function baseSurfaceProgram(gl,compile) {
  return compile(gl,"#define BACK\n#define BASE_SURFACE\n"+VS,`
    precision highp float;
    varying vec4 v_color;
    varying float v_back;
    void main(){
      if(v_back>0.) discard;
      gl_FragColor=v_color;
    }`);
}

// Keep the driver's optimiser away from unrelated branches. Reuse one
// linked program for the opaque and back-face passes of each family.
const families=["CAMPUS","ROOM_SURFACE","PANELS","COURTYARD","POLISH","PUBLIC_ROOM","LIBRARY","W5_DINING","SOUTH_STORE"];
families[roomPrograms.hall]="HALL_LIGHT";
families[roomPrograms.foyer]="FOYER_LIGHT";
families[roomPrograms.study]="STUDY_LIGHT";
families[ISHIKAWADAI]="ISHIKAWADAI";
families[COURT_GLASS]="COURT_GLASS";
families[LIBRARY_TILE]="LIBRARY\n#define LIBRARY_TILE";
families[LIBRARY_PATH]="LIBRARY\n#define LIBRARY_PATH";
families[LIBRARY_REST]="LIBRARY\n#define LIBRARY_REST";
southPrograms.forEach((name,i)=>{
  families[SOUTH_SALES+i]="SOUTH_STORE\n#define SOUTH_SPLIT\n#define SOUTH_"+name;
});
export function surfaceProgram(gl, compile, depth, cull=false, family=0) {
  const shadow=depth && (family===0 || family===3 || family===ISHIKAWADAI);
  const header="#define "+families[family]+"\n"+
    (family===roomPrograms.hall || family===roomPrograms.foyer || family===roomPrograms.study?"#define PUBLIC_ROOM\n":"")+
    (cull?"#define BACK\n":"")+(shadow?"#define DEPTH\n":"");
  if (gl.drawBuffers) {
    const base="#version 300 es\n#define DERIVATIVES\n"+header;
    return compile(gl, base+VS.replaceAll("attribute ","in ").replaceAll("varying ","out "),
      base+"out highp vec4 outColor;\n"+FS.replaceAll("varying ","in ").replaceAll("texture2D(","texture(").replace("gl_FragColor","outColor"));
  }
  return compile(gl,header+VS,header+FS);
}
