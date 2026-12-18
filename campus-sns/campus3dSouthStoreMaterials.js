// South 4. The positions used by these finishes are in the local store
// grid. No image or UVs from the reference films are used in rendering.
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { SOUTH_STEP_LIGHT } from "./campus3dSouthStepLight.js";
import { CIRCLE_LIGHT } from "./campus3dSouthCircleLight.js";
import { DISTRICT_LIGHT } from "./campus3dSouthDistrictLight.js";
import { THREE_LIGHT } from "./campus3dSouthThreeLight.js";
import { SOUTH_WORKSHOP } from "./campus3dSouthWorkshopLight.js";
import { shopStrips, lampBottom } from "./campus3dSouthStoreEatIn.js";

export const SHOP_PANE=108, SHOP_SASH=109, SHOP_BRICK=110, SHOP_LINTEL=111, SHOP_SKYLIGHT=112;
export const SHOP_SOFFIT=113,SHOP_FROST=114;
export const SHOP_CHROME=115,SHOP_WOOD=116,SHOP_PLASTIC=117,SHOP_LAMINATE=118;
export const SHOP_PARTITION=119,SHOP_STEEL=120,SHOP_LIGHT=121,SHOP_DISPLAY=122;
export const storeColor=(v,id)=>[(v>>16)/255,((v>>8)&255)/255,(v&255)/255,id/255];

const c=Math.cos(storeAngle),s=Math.sin(storeAngle);
export const STORE_GRID=`
vec2 shopRotate(vec2 v){ return mat2(${c},${-s},${s},${c})*v; }
vec3 shopPoint(vec3 v) {
  return vec3(shopRotate(v.xy*vec2(1.,-.9966762)),v.z-31.9375);
}
`;
export const STORE_VERTEX=`
  v_uv=vec4(shopPoint(vec3(p,a_pos.z)),n.z);
  v_finish.yzw=vec3(shopRotate(n.xy*vec2(1.,-1.)),facing);
`;

// Analytic antialiasing at the narrow fluorescent edges. Use the same
// measured runs as the mesh. A ray through the window is folded back
// towards the ceiling. The divider hides most of the sales-floor lights.
const fixed=n=>n.toFixed(4);
const edgeDistance=shopStrips.map(([x,t,u,v])=>{
  const centre=(fixed((x+u)/2)+","+fixed((t+v)/2));
  const bound=fixed(.0265+Math.abs(u-x)*.5)+","+fixed(.0265+Math.abs(v-t)*.5);
  return "  a=abs(q-vec2("+centre+"))-vec2("+bound+");dist=min(dist,max(a.x,a.y));";
}).join("\n");

export const STORE_LIGHT=`
uniform vec4 u_metalEye;
uniform vec4 u_storeRect;
uniform highp sampler2D u_storeScene;
${STORE_GRID}
float shopNoise(vec2 p){
  vec2 a=floor(p),v=fract(p); v=v*v*(3.-2.*v);
  return mix(mix(stipple(a),stipple(a+vec2(1.,0.)),v.x),
    mix(stipple(a+vec2(0.,1.)),stipple(a+1.),v.x),v.y);
}
float shopBand(float q,float core,float blur){
  return 1.-smoothstep(core,core+blur,abs(q));
}
float shopWindowLight(vec3 p,vec3 r){
  vec2 q=p.xy+r.xy*(${fixed(lampBottom+.02)}-p.z)/max(.002,r.z);
  float dist=1.;
  vec2 a;
${edgeDistance}
  float dx=.011;
#ifdef DERIVATIVES
  dx=clamp(.47*fwidth(dist),.006,.126);
#endif
  float cut=p.y+r.y*(p.x-88.998)/max(.01,-r.x);
  float divider=step(q.x,88.998)*step(-160.186,cut)*step(cut,-153.972);
  float core=1.-smoothstep(-dx,dx,dist);
  float halo=.16*(1.-smoothstep(0.,.149,dist));
  return (.85*core+halo)*min(1.,.046/dx)*(1.-divider)
    *step(.002,r.z)*step(p.z,${fixed(lampBottom+.02)});
}
// Dark recessed mortar, staggered half-brick returns and an uneven fired
// skin. The sill shades the first course and the ground darkens the last.
vec3 firedClay(vec3 p,vec3 n,vec3 base){
  float u=abs(n.x)>.6?p.y+164.45:98.35-p.x;
  vec2 q=vec2(u/.204,p.z/.0708);
  float width=.02;
#ifdef DERIVATIVES
  width=max(.009,fwidth(q.y)*.52);
#endif
  // English bond. The shorter header courses are particularly clear
  // on the west return at 109.60 s and beside the louvre at 63.97 s.
  float header=mod(floor(q.y),2.);
  q.x=q.x*(1.+header)+.5*header;
  float cell=stipple(floor(q));
  vec2 seam=abs(fract(q)-.5);
  float bevel=max((seam.x-.474+.021*header)*(2.64-1.32*header),seam.y-.438);
  float edge=smoothstep(-width,width,bevel)*(1.-smoothstep(.13,.88,width));
  float grain=shopNoise(vec2(u*21.,p.z*52.))-.5;
  vec3 b=base*(.872+.237*cell+.083*grain);
  b+=vec3(.072,-.004,-.025)*(stipple(floor(q)+29.)-.45);
  b=mix(b,vec3(.21,.163,.157),edge*.748);
  b*=1.-.09*smoothstep(.42,.5,seam.y)*(1.-edge);
  b*=.758+.242*smoothstep(.0,.41,p.z);
  b*=1.-.285*shopBand(p.z-2.67,0.,.257);
  float tone=shopNoise(vec2(u*1.135,p.z*1.177))-.5;
  b=b*vec3(.938,.981,1.017)+tone*vec3(.092,.078,.088);
  float shade=smoothstep(-145.63,-144.536,p.y);
  b*=1.-.294*shade*(1.-smoothstep(1.16,2.384,p.z));
  b+=vec3(.038,.039,.028)*shade*max(.0,n.y);
  return b;
}
// A small indoor environment for the highly polished leg tubes. The
// reflected edges follow the eye and the ceiling plane, including when
// looking up from a chair. Use the same local metres as the counters.
float shopHighlight(vec3 p,vec3 r){
  vec2 c=p.xy+r.xy*(2.715-p.z)/max(.04,r.z);
  float edge=shopBand(c.y+163.364,.022,.071);
  float rail=shopBand(c.x-97.068,.023,.09);
  float centre=shopBand(c.x-92.325,.03,.103);
  float high=max(rail,max(edge,centre))*smoothstep(.02,.18,r.z);
  return high+.23*shopBand(r.z-.18,0.,.17);
}
vec3 eatInFinish(vec3 p,vec3 n,vec3 v,vec3 col,float id) {
  vec3 r=reflect(-v,n);
  float rim=pow(1.-clamp(abs(dot(v,n)),0.,1.),3.);
  float nearFloor=smoothstep(.0,.227,p.z);
  float lum=.83+.153*n.z+.042*abs(n.y)-.052*n.x;
  float warm=smoothstep(-163.94,-163.31,p.y);
  float window=smoothstep(96.7,98.2,p.x);
  float gloss=shopHighlight(p,r);
  if(id==115. || id==120.){
    float across=dot(r.xy,vec2(.805,.593));
    float band=shopBand(r.z-.13,.074,.112);
    float column=shopBand(across-.15,.065,.34)+shopBand(across+.711,.037,.084);
    float glint=.64*shopBand(r.z-.338,.014,.041)+.59*shopBand(across+.365,.011,.049);
    float a=.332+.095*(1.-r.z)+.17*abs(r.z)-.33*band;
    a+=.374*column+glint+.853*gloss;
    if(id==120.)a=mix(.825*lum,a,.237);
    return col*(a+.161*rim)*(.491+.509*nearFloor);
  }
  if(id==121.){
    if(p.z<2.697)return col;
    vec2 a=abs(p.xy-vec2(94.301,-157.235));
    float edge=min(abs(a.x-1.0),abs(a.x-1.976));
    float rim=min(abs(a.y-6.129),max(0.,edge-.029));
    float lamps=shopBand(rim,.01,.864);
    float spread=shopBand(rim,.003,.338);
    float deck=smoothstep(89.275,90.42,p.x);
    float west=shopBand(fract((-p.y-152.889)/1.8)-.014,.012,.426);
    float corners=min(-150.455-p.y,min(p.y+163.982,98.08-p.x));
    float ao=.805+.195*smoothstep(.023,1.337,corners);
    float levels=mix(.891+.137*west,.886+.091*lamps+.072*spread,deck);
    float ripple=shopNoise(p.xy*41.)-.5;
    return (col*levels+vec3(.013,.015,.033)+ripple*.021)*ao;
  }
  if(id==122.)return col*(.56+.4*abs(n.z))+vec3(.047,.048,.057)*rim+.025*gloss;
  if(id==116.){
    vec2 q=p.xy+vec2(.6,.29)*p.z;
    float fibre=shopNoise(vec2(9.*q.x,165.*q.y+2.*sin(q.x*12.)));
    float sap=shopNoise(q*vec2(5.,29.));
    float line=shopBand(fract(p.z/.003)-.5,.06,.19)*(1.-abs(n.z));
    col*=.967+.1*(fibre-.5)+.098*(sap-.5)-.046*line;
    col+=.033*rim+.186*gloss;
    lum+=.026+.024*sin(p.x*18.+p.y*4.);
  }
  if(id==118.){
    lum+=.084;
    col+=.227*gloss+.087*rim;
    col*=.831+.169*warm;
  }
  if(id==119.) {
    float seam=shopBand(fract((p.x-89.298)/.961)-.5,0.,.002);
    float occlusion=shopBand(p.z-.956,.002,.281)*step(p.z,.96);
    float under=smoothstep(.952,1.092,p.z);
    float raking=shopNoise(p.xz*vec2(.683,1.521));
    float cove=shopBand(p.z-2.249,.002,.148);
    lum=.91+.113*under+.028*raking-.071*seam-.191*occlusion-.115*cove;
    col+=.013*(shopNoise(p.xz*58.)-.5);
  }
  if(id==117.){
    if(p.z<.035 && n.z>.99 && col.b>col.r && col.b<.45){
      float yarn=stipple(floor(p.xy*235.))-.5;
      float weave=shopNoise(p.xy*73.)-.5;
      return col*vec3(1.,1.014,1.086)+.163*yarn+.104*weave;
    }
    col+=.044*rim+.076*gloss;
  }
  float fall=(.674+.326*nearFloor)*(.86+.14*warm);
  fall*=1.-.084*window+.091*(1.-u_night.x)*window;
  if(id==119.)fall+=.058;
  return col*lum*fall;
}
vec3 lintel(vec3 p,vec3 base){
  float u=p.y;
  float streak=shopNoise(vec2(u*36.,p.z*4.));
  float moss=shopNoise(vec2(u*4.2,p.z*1.3));
  float wash=smoothstep(.51,.74,streak*.5+moss*.5)*smoothstep(2.657,2.821,p.z);
  if(p.z>2.834)wash*=.045;
  float girder=abs(fract((p.y+163.905)/.8125+.5)-.5);
  float support=1.-smoothstep(.025,.313,girder);
  float eave=smoothstep(3.031,3.777,p.z);
  float edge=shopBand(p.z-2.667,.01,.054);
  return base*(.98+.045*moss-.346*wash-.14*edge-(.18+.21*support)*eave);
}
${SOUTH_STEP_LIGHT}
${SOUTH_WORKSHOP}
${THREE_LIGHT}
${DISTRICT_LIGHT}
${CIRCLE_LIGHT}
vec4 storeSurface(vec3 p,vec3 n,vec4 base,float id){
  vec3 cam=shopPoint(vec3(u_metalEye.xy*u_metalEye.w,u_metalEye.z));
  vec3 v=normalize(cam-p+vec3(.00001));
  float day=1.-u_night.x;
#if !defined(SOUTH_SPLIT) || defined(SOUTH_ENTRIES)
  if(id>=123.&&((p.x<50.33&&p.x> -42.&&p.y< -83.&&p.y> -224.7)||
    (p.y< -224.7&&p.y> -242.&&p.x>23.&&p.x<105.)))
    return districtFinish(p,n,v,base,id,day);
#endif
#if !defined(SOUTH_SPLIT) || defined(SOUTH_CLUB)
  if(id==125.&&p.x>104.65&&p.x<107.63&&p.y> -130.42&&p.y< -127.91){
    float sky=.827+.222*pow(1.-clamp(v.z,.0,1.),2.);
    float tree=1.-smoothstep(.33,1.27,length(p.xy-vec2(106.642,-128.898)));
    vec3 light=mix(vec3(.221,.235,.265),vec3(1.02,1.018,1.062)*sky,day);
    return vec4(base.rgb*light*(1.-.31*tree),base.a);
  }
  if((id==125.||(id==124.&&p.z>2.13))&&p.x>57.51&&p.x<65.936&&p.y> -135.21&&p.y< -124.653)
    return shelterFinish(p,n,v,base,id,day);
  if((id>=123.||id==108.)&&p.y> -137.519&&p.y< -117.689&&
     (p.x>59.97||(id==124.&&p.x>55.987))&&p.x<101.)
    return southCircleFinish(p,n,v,base,id,day);
#endif
#if !defined(SOUTH_SPLIT) || defined(SOUTH_THREE)
  if((id>=123.||id==108.)&&p.x<74.989&&p.y< -149.997)
    return southThreeFinish(p,n,v,base,id,day);
#endif
#if !defined(SOUTH_SPLIT) || defined(SOUTH_LAB)
  if((id>=123.||id==108.)&&p.z>3.246&&p.x>83.3&&p.x<93.82&&p.y< -168.95&&p.y> -178.06)
    return landingFinish(p,n,v,base,id,day);
  if((id>=123.||id==108.)&&p.x>76.45&&p.x<77.34&&p.y< -170.202&&p.z<3.626)
    return serviceSideLight(p,n,v,base,id,day);
  if((id>=123.||id==108.)&&p.y< -170.223 && p.x>77.&&p.z<=3.246)
    return workshopMaterial(p,n,v,base,id,day);
#endif
#if !defined(SOUTH_SPLIT) || defined(SOUTH_LAB) || defined(SOUTH_THREE) || defined(SOUTH_CLUB)
  if(id>=123.)return vec4(stepMaterial(p,n,v,base.rgb,id,day),base.a);
#endif
#if !defined(SOUTH_SPLIT) || defined(SOUTH_SALES)
  if(id>=115.)return vec4(eatInFinish(p,n,v,base.rgb,id),base.a);
  if(id==111. && p.x<74.){
    float cloud=shopNoise(vec2((abs(n.x)>.6?p.y:p.x)*1.84,p.z*.383));
    float stain=smoothstep(.0,.568,p.z)*(.957+.041*cloud);
    vec3 tone=base.rgb*(.973+.103*max(0.,n.x)+.087*n.z+.058*(cloud-.5));
    tone*=.753+.247*stain;
    // Low service return of SL4, facing the 32 m facade of S8 across
    // a 10.8 m lane. Keep the east loading bay in its courtyard light.
    if(p.x>15.03&&p.x<44.76&&p.y< -160.08&&p.y> -160.43){
      float sky=smoothstep(1.62,15.23,p.z);
      float wash=shopNoise(p.xz*vec2(6.28,.763));
      tone*=vec3(.653,.639,.604)+.21*sky+.068*wash;
    }
    if(p.x>52. && p.y< -149.69){
      vec2 face=vec2(abs(n.x)>.5?p.y:p.x,p.z);
      float seam=shopBand(mod(face.y+.225,3.357)-.654,0.,.023);
      float age=shopNoise(face*vec2(9.1,.962))*.72+shopNoise(face*vec2(2.332,.238))*.28;
      float well=1.-smoothstep(.31,1.27,abs(p.x-62.12)-3.14);
      float contact=smoothstep(-152.041,-149.883,p.y);
      tone*=.823+.136*max(n.y,0.)+.09*age-.185*seam;
      tone*=1.-.449*well*(1.-contact);
      tone*=.82+.18*smoothstep(.07,1.762,p.z);
    }else tone*=1.-.162*shopBand(mod(p.z+.025,4.)-.03,0.,.041);
    return vec4(tone*mix(vec3(.226,.25,.319),vec3(.987,1.,1.032),day),base.a);
  }
  if(id==111. && p.x<77.96 && p.z>2.666 && p.y> -164.45){
    // West: a white, fine-grained panel with a stained concrete drip
    // edge. Use a continuous finish across the pilotis slab joint.
    float u=abs(n.x)>.51?p.y:p.x;
    float runoff=shopNoise(vec2(u*29.,p.z*.981))*.35+shopNoise(vec2(u*4.63,p.z*1.43))*.65;
    float grit=shopNoise(vec2(u,p.z)*162.)-.5;
    float water=1.-smoothstep(2.918,3.287,p.z);
    float grooves=shopBand(p.z-2.925,.001,.014);
    float contact=1.-smoothstep(76.03,76.214,p.x);
    vec3 tone=base.rgb*vec3(.947,.961,.984);
    tone*=.983+.058*grit-.055*runoff+.037*n.z;
    float streaks=smoothstep(.451,.832,runoff)*(.42+.58*shopNoise(vec2(u*99.,p.z*11.)));
    float drip=shopBand(p.z-2.89,.003,.08)*smoothstep(.381,.733,runoff+.285*grit);
    tone-=vec3(.184,.192,.212)*water*streaks-.012;
    tone*=1.-.21*drip;
    tone*=.74+.26*contact-.157*grooves;
    if(n.z<-.7)tone*=.524;
    return vec4(tone*mix(vec3(.216,.242,.301),vec3(1.,1.,1.015),day),base.a);
  }
  if(id==111. && p.z>3.69){
    // Wind-driven streaks on the return and the precast front panels.
    float u=abs(n.x)>.58?p.y:p.x;
    float old=shopNoise(vec2(u*1.61,p.z*.17))+.34*shopNoise(vec2(u*27.,p.z*1.24));
    float h=mod(p.z-4.22,4.025);
    float weather=smoothstep(.27,1.23,old)*(1.-smoothstep(0.,3.4,4.025-h));
    vec3 col=base.rgb*(1.023-.072*weather+.039*n.z-.061*max(0.,n.y));
    col*=.81+.19*smoothstep(98.185,98.35,p.x);
    if(p.x<98.14)col=base.rgb*(.958-.049*weather+.084*n.z);
    col*=.782+.218*smoothstep(3.61,4.36,p.z);
    return vec4(col*(vec3(.228,.241,.306)+day*vec3(.772,.759,.694)),base.a);
  }
  if(id==113.){
    float dist=min(abs(p.y+150.246),abs(p.y+145.414));
    float rim=shopBand(dist-.356,.053,1.667)+.337*shopBand(dist-.396,.021,.396);
    float axial=smoothstep(89.,98.45,p.x)+1.-smoothstep(75.,83.2,p.x);
    float spot=.063*(shopNoise(p.xy*193.)-.5);
    float haze=.048*(shopNoise(p.xy*1.92)-.5);
    float outer=1.-smoothstep(76.36,79.01,p.x);
    vec3 q=base.rgb*vec3(.779,.759,.698)+vec3(.343,.309,.21)*rim*(1.-outer);
    q+=vec3(.043,.032,-.024)*smoothstep(78.8,83.024,p.x);
    q+=vec3(.132,.142,.179)*axial*day;
    q+=vec3(.193,.177,.158)*u_night.x*(.53+.694*rim);
    q+=spot+haze;
    q*=.814+.186*abs(n.z);
    if(abs(n.z)<.32){
      float ends=smoothstep(93.7,97.36,p.x)*day;
      float cut=smoothstep(.01,.573,p.z-2.631);
      q=mix(q,base.rgb*vec3(.76,.718,.682)*(.743+.16*cut),ends*.817);
    }
    if(p.z>3.1)q*=.89-.59*u_night.x;
    return vec4(q,base.a);
  }
  if(id==114.){
    // A single diffusion film reads differently from inside and out.
    // Two-sided planes share the same ink on the waist band.
    if(dot(v,n)<0.)discard;
    vec2 q=p.xz+v.xz*(.16-.44*p.z);
    float haze=shopNoise(q*vec2(1.92,.83))*.6+shopNoise(q*vec2(3.2,1.55))*.4;
    float rim=smoothstep(.05,.87,p.z);
    float outdoor=step(0.,v.y);
    vec3 reflection=mix(vec3(.348,.311,.436),vec3(.684,.544,.463),haze);
    reflection+=vec3(.084,.105,.142)*(1.-outdoor);
    float glare=smoothstep(.116,.877,p.z)*.13;
    vec3 c=reflection*(.88+.23*rim)+vec3(.162,.119,.077)*glare;
    c+=vec3(.074,.045,.014)*u_night.x;
    return vec4(c*.984,.984);
  }
  if(id==108.) {
    // A single sheet with Schlick falloff. Reflect the bright eaves and
    // avenue canopy at grazing incidence, keeping the interior readable.
    vec3 r=reflect(-v,n);
    float front=step(0.,dot(n,v));
    float glare=pow(1.-min(1.,abs(dot(v,n))),4.);
    float sky=smoothstep(-.06,.38,r.z);
    if(p.z>4.){
      if(p.x<77.95){
        // Reflect the neighbouring building across the narrow gap,
        // not the tree canopy on the opposite side of the store.
        vec2 hit=p.yz+r.yz*(p.x-72.93)/max(.07,-r.x);
        vec2 cell=abs(fract((hit-vec2(.46,.722))/vec2(3.36,3.95))-.5);
        float pane=1.-smoothstep(.261,.291,max(cell.x,1.16*cell.y));
        float up=smoothstep(-.25,.61,r.z);
        float side=abs(fract((p.y+163.998)/3.25)-.5);
        float edge=smoothstep(.262,.339,side);
        float height=mod(p.z-4.43,4.);
        float haze=step(-151.,p.y);
        vec3 room=mix(vec3(.263,.338,.321),vec3(.564,.598,.622),haze);
        room*=.935+.061*shopNoise(p.yz*4.)-.141*edge;
        vec3 across=mix(vec3(.621,.68,.755),vec3(.136,.166,.212),pane);
        vec3 col=mix(room,across,.167+.232*glare+.08*up);
        col*=1.-.206*edge-.115*smoothstep(1.73,2.338,height);
        float light=shopBand(p.y+146.47,.021,.404)*shopBand(height-1.711,.033,.228);
        light*=1.-smoothstep(6.38,7.56,p.z);
        col+=vec3(.316,.289,.197)*light;
        vec3 after=mix(vec3(.114,.154,.195),vec3(.774,.73,.526),haze*.58+light*.391);
        return vec4(mix(after,col,day),base.a);
      }
      // Upper rooms have closed backs. The bright patch moves over the
      // four lights as the viewer walks under the crowns on the avenue.
      vec2 q=p.yz+r.yz*(106.15-p.x)/max(.094,r.x);
      float leaf=shopNoise(q*1.83)*.41+shopNoise(q*7.97)*.23+shopNoise(q*.48)*.36;
      float branch=abs(mod(q.x+158.46,8.09)-4.);
      float crown=length(vec2(branch*.228,(q.y-9.)*.183));
      float green=1.-smoothstep(.55,1.065,crown+.91*(leaf-.5));
      vec3 hue=mix(vec3(.517,.577,.623),vec3(.641,.73,.833),sky);
      hue=mix(hue,vec3(.224,.3,.171)+leaf*vec3(.88,.796,.564),green);
      float floorZ=mod(p.z-4.4,4.025);
      vec2 grid=floor(vec2((p.y+163.905)/3.25,(p.z-4.)/4.025));
      float curtain=smoothstep(.25,.72,stipple(grid));
      float edge=abs(fract((p.y+163.905)/3.25)-.5);
      float side=smoothstep(.25,.338,edge);
      float slat=sin(floorZ*196.35)*(1.-smoothstep(2.,13.,length(cam-p)));
      vec3 room=base.rgb*(.849+.24*curtain+.048*slat-.137*side);
      vec3 glass=mix(room,hue,.68-.49*curtain+.21*glare);
      glass*=1.-.11*smoothstep(1.71,2.238,floorZ)-.10*side;
      float lit=smoothstep(.755,.808,stipple(grid+vec2(3.,8.)));
      vec3 lamp=vec3(.863,.826,.682)*(.78+.09*slat-.195*side);
      return vec4(mix(mix(glass*vec3(.191,.212,.28),lamp,lit),glass,day),base.a);
    }
    if(u_storeRect.z>0. && abs(n.x)>.72 && p.x>98.03 && cam.x<98.09){
      vec2 q=(gl_FragCoord.xy-u_storeRect.xy)*u_storeRect.zw;
      vec4 reflectedRoom=texture2D(u_storeScene,vec2(q.x,min(.998,.5+.5*q.y)));
      float intensity=.124+.241*u_night.x+.148*glare;
      float luminous=shopWindowLight(p,r);
      vec3 colour=reflectedRoom.rgb*vec3(.91,.954,1.);
      colour=mix(colour,vec3(.989,.988,1.),luminous);
      float amount=mix(intensity,.953,luminous);
      return vec4(colour*amount,amount);
    }
    vec3 hue=mix(vec3(.56,.52,.46),vec3(.83,.892,.946),sky);
    if(front>.5 && abs(n.x)>.6){
      vec2 q=p.yz+r.yz*(106.25-p.x)/max(.08,r.x);
      float leaf=shopNoise(q*2.65)*.48+shopNoise(q*9.)*.20+shopNoise(q*.76)*.32;
      float green=smoothstep(.375,.61,leaf)*smoothstep(1.3,4.,q.y);
      hue=mix(hue,vec3(.303,.415,.215)+.248*leaf,green);
      float tree=1.-smoothstep(.12,.39,abs(mod(q.x+158.46,8.09)-4.));
      hue=mix(hue,vec3(.238,.207,.162),tree*(1.-green));
    }
    float amount=(.026+.11*sky+.28*glare)*(.28+.72*front);
    amount*=.54+.46*day;
    hue*=.32+.68*day;
    return vec4(hue*amount,amount);
  }
  if(id==112.) {
    float dirt=shopNoise(p.xy*2.8)*.54+shopNoise(p.xy*28.)*.46;
    float ledge=1.-smoothstep(.018,.235,abs(fract((p.y+163.905)/.8125+.5)-.5));
    float corner=shopBand(p.x-98.35,.03,.39);
    float w=clamp(.55+.43*dirt+.205*ledge+.1*corner,0.,.991);
    float stain=smoothstep(.435,.902,dirt+.23*ledge+.125*corner);
    vec3 q=mix(vec3(.795,.806,.775),vec3(.353,.329,.266),stain);
    q*=1.-.174*ledge-.13*corner;
    q+=vec3(-.059,-.029,-.067)*shopNoise(p.xy*.71);
    return vec4(q*w*(.19+.81*day),w);
  }
  vec3 col=base.rgb;
  bool inner=(n.x<-.6&&p.x>97.03)||(n.y<-.6&&p.y>-151.);
  bool returnWall=p.x>97.02 && p.x<98.193 && p.y< -150.816;
  if(returnWall)inner=true;
  float porch=1.-smoothstep(98.22,98.55,p.x);
  float lit=inner?1.:.38+.62*day;
  if(id==109.) {
    if(p.x>75.264&&p.x<76.034&&p.y> -139.105&&p.y< -137.792&&p.z<2.689){
      float raised=smoothstep(.104,.298,p.z);
      float seam=shopBand(p.z-.531,.009,.033);
      float shade=.881+.107*n.z-.093*n.x+.055*raised-.134*seam;
      shade+=.072*shopBand(reflect(-v,n).z-.297,.023,.249);
      if(p.x>75.838)shade*=.793;
      return vec4(col*mix(vec3(.354,.34,.361),vec3(.978,1.,1.058)*shade,day),base.a);
    }
    if(p.x>77.544&&p.x<77.718&&p.y< -151.641&&p.y> -163.205&&p.z<2.78){
      // Smoked, translucent panels are backed by the blind stockroom.
      // Reflections fade into the shade beneath the projection.
      float back=1.-smoothstep(-156.81,-156.02,p.y);
      float side=p.y< -158.01?smoothstep(-158.964,-158.014,p.y):back;
      float crown=smoothstep(1.478,2.866,p.z);
      float shadow=(1.-.637*crown)*(1.-.498*side);
      if(p.x<77.67||p.x>77.678||abs(n.x)<.86||p.z>2.635)
        return vec4(col*mix(.38,1.,day)*(.173+.704*shadow),base.a);
      vec2 pat=vec2(p.y,p.z);
      float mist=shopNoise(pat*1.38)*.63+shopNoise(pat*3.52)*.37;
      float core=shopBand(p.y+155.125,.053,1.55)*shopBand(p.z-1.26,.18,1.338);
      vec3 film=mix(vec3(.278,.259,.281),vec3(.44,.36,.333),mist);
      film+=vec3(.238,.117,.043)*core;
      film*=.574+.436*smoothstep(.372,1.242,p.z);
      film*=.574+.404*shadow;
      film+=.106*vec3(.922,.817,.602)*core*shadow;
      film=mix(film,vec3(.134,.127,.148),.498*crown+.274*side);
      film+=vec3(.048,.067,.091)*(1.-abs(v.x));
      return vec4(film*mix(vec3(.48,.451,.457),vec3(1.),day),base.a);
    }
    vec3 r=reflect(-v,n);
    float shine=.15*shopBand(r.z-.116,0.,.26)+.09*pow(abs(r.z),4.);
    col=col*(.749+.146*abs(n.x)+.074*n.z)+vec3(shine)*.677;
    lit=mix(.715+.285*day,1.,float(inner));
    if(p.x>92.1&&p.x<97.53&&p.y> -145.64&&p.y< -144.879&&p.z<3.14){
      float spread=.878+.211*smoothstep(0.,2.,p.z);
      col=col*vec3(1.121,1.061,.852)+vec3(.187,.173,.043)*spread;
      lit=.91+.09*day;
    }
    if(p.z>4.18){
      col=base.rgb*(.835+.139*abs(n.x)+.073*n.z)+.513*shine;
      lit=.268+.732*day;
    }else if(p.z>3.5){
      float wick=shopNoise(p.xy*41.);
      float seat=smoothstep(98.55,99.,p.x);
      col=col*(.765+.247*seat+.134*(wick-.5))+vec3(.029,.039,.047)*seat;
      lit=.31+.69*day;
    }
  }
  if(id==110.)col=firedClay(p,n,col);
  if(id==111.)col=lintel(p,col);
  if(p.y< -164.423&&n.y<-.74&&p.x>77.15&&p.x<98.36){
    // Spill across the lane. The upper part sees the lamp beyond the
    // handrail. The two outlet elbows throw short shadows on the brick.
    float source=(.173+stepLamp(p)*1.372)*smoothstep(90.44,95.53,p.x);
    float foot=1.-smoothstep(.08,3.15,p.z);
    float elbow=shopBand(p.x-95.626,.062,.066)*(1.-smoothstep(.47,.735,p.z));
    elbow+=shopBand(p.x-93.215,.048,.064)*(1.-smoothstep(.553,.781,p.z));
    float shade=1.-elbow*.631;
    vec3 after=col*(vec3(.221,.261,.264)+vec3(2.75,2.38,1.944)*source);
    after+=vec3(.825,.783,.539)*source*(.216+.872*foot);
    return vec4(mix(after,col*1.048,day)*shade,base.a);
  }
  if(id==110.||id==111.){
    col*=.98+.082*abs(n.x)+.09*n.z;
    col*=1.-.18*(1.-porch)*smoothstep(3.,3.75,p.z);
    if(inner)col*=vec3(1.15,1.14,1.076);
    if(returnWall)col=mix(col,vec3(.66,.54,.46),.147)*(.86+.117*abs(n.x));
    if(abs(n.x)<.56&&p.y> -150.803&&p.y< -144.59){
      float wash=1.-smoothstep(.035,2.03,abs(p.z-2.703));
      lit=.843+.112*day;
      float lamp=1.-smoothstep(95.92,97.02,p.x);
      float doorway=smoothstep(-146.,-145.41,p.y);
      float warm=max(lamp,doorway);
      float shade=(1.-warm)*day;
      col=col*mix(vec3(.794,.745,.843),vec3(1.016,.999,.869),warm);
      col+=vec3(.214,.178,.085)*(.24+.76*wash)*warm;
      col*=1.-.116*shade;
      col+=vec3(.041,.024,.068)*shade;
      col+=vec3(.285,.259,.134)*doorway*smoothstep(89.7,97.26,p.x)*(.376+.624*wash);
    }
    if(id==110.&&p.x<82.6&&p.y> -164.423){
      float end=1.-smoothstep(76.,77.96,p.x);
      float direct=max(.0,-n.x);
      float high=1.-smoothstep(.09,1.1,2.736-p.z);
      float mouth=1.-smoothstep(.0,1.82,p.x-76.2);
      col*=.68+.32*smoothstep(77.5,82.39,p.x);
      col*=1.-.285*high;
      col+=vec3(.276,.292,.321)*end*direct*day*(.85-.427*high);
      col+=vec3(.096,.068,.057)*mouth*day;
      if(p.x<77.74 && p.y< -151.631){
        // Light reaches the western reveal but falls off across the
        // recessed side next to the mullions.
        float wash=1.-smoothstep(76.036,77.337,p.x);
        float foot=.736+.264*smoothstep(.084,1.12,p.z);
        col*=mix(.443,1.24,wash)*foot*(1.-.215*high);
        col+=vec3(.076,.062,.035)*wash*day*(1.-high);
        col*=1.-.263*direct;
      }
    }
  }
  return vec4(col*lit,base.a);
#else
  return base;
#endif
}
`;
