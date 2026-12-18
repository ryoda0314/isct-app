// The southern room stays in use after the serving area goes dark
// (IMG_1078 108.26 / 161.20 / 174.97). Keep daylight independent of the
// fittings. The fields contain only visibility and intensity from the mesh.
import { lightAtlas, unpackLightPages } from "./campus3dLightAtlas.js";
import { UPPER, LEVEL } from "./campus3dTsubameDatum.js";
import { south } from "./campus3dTsubameSash.js";
import { angle,local } from "./campus3dTsubameGrid.js";
import { diningMirror } from "./campus3dTsubameReflection.js";
import { deckSun } from "./campus3dTsubameSun.js";
import { apronLightShader } from "./campus3dTsubameBalcony.js";

const layout=[[2016,1998,2],[1920,768,2]];
export const decodeDining=(bytes,lite)=>unpackLightPages(bytes,layout,lite);

// Tokyo wall time. The filming starts at 17:47:43. At 13.500 s the
// shop lights are on, by 233.200 s they are off. Interpolate between
// those observations on that date only. Elsewhere leave the shop neutral.
export function shopLight(minute,supper){
  if(!supper || !Number.isFinite(minute))return .64;
  const tokyo=((minute+540)%1440+1440)%1440;
  return tokyo<600?0:Math.min(1,Math.max(0,(1071-tokyo)/3));
}

export function diningLighting(gl,perM,lite,repaint,bindAttr) {
  // Share 14/15 with the library mirrors, which are active only for the
  // current reading floor. There is no extra sampler on the campus shader.
  const pages=lightAtlas(gl,{unit:14,name:"w5-dining",lite,pages:layout,repaint});
  const params=new Float32Array([0,lite?2:1,1/perM.e[0],0]);
  const eye=new Float32Array(3);
  const glass=diningMirror(gl,perM,bindAttr);
  const shade=deckSun(gl,perM,lite);
  let bound=false,shop=.64;
  return {
    update(cam,enabled,reading,M,planes,mesh,interior,supper,sun,minute) {
      params[0]=0;
      params[3]=supper?1:0;
      shop=shopLight(minute,supper);
      bound=false;
      if(cam)eye.set([...local([cam[0]/perM.e[0],cam[1]/perM.n[1]]),cam[2]-LEVEL]);
      glass.update(M,planes,cam && enabled && !reading?eye:null,[mesh,interior]);
      shade.update(cam && enabled && !reading?eye:null,sun,mesh,interior);
      if(!cam || !enabled || reading || !gl.RG8) {
        pages.remove();
        return;
      }
      const [s,t,h]=eye;
      const d=Math.hypot(Math.max(0,-20-s,s-56),Math.max(0,Math.abs(t)-12),2.1*Math.max(0,-h,h-4));
      bound=pages.update(d<35,d<52);
      if(bound)params[0]=Math.min(1,Math.max(0,(35-d)/11));
    },
    bind({loc},floor=false) {
      gl.uniform4fv(loc("u_dining"),params);
      gl.uniform3fv(loc("u_diningEye"),eye);
      if(!floor)gl.uniform1f(loc("u_w5Shop"),shop);
      if(gl.RG8) {
        shade.bind({loc});
        gl.uniform1i(loc(floor?"u_diningPlan":"u_diningLight"),bound?(floor?14:15):0);
        if(!floor)glass.bind({loc});
      }
    },
    unbind(){glass.unbind();shade.unbind();if(bound)pages.unbind();},
    remove(){glass.release();shade.release();pages.remove();},
  };
}

const cs=Math.cos(angle),sn=Math.sin(angle);
const axes=`
vec2 w5Rotate(vec2 xy) {
  return mat2(${cs},${-sn},${sn},${cs})*xy;
}
vec3 w5Grid(vec3 p) {
  vec2 q=p.xy*vec2(1.,-.9966762)+vec2(75.,-160.);
  return vec3(w5Rotate(q),p.z-${LEVEL});
}
`;
export const DINING_GRID=axes;
export const DINING_VERTEX=`
  v_uv=vec4(w5Grid(vec3(p,a_pos.z)),n.z);
  v_finish.yzw=vec3(w5Rotate(n.xy*vec2(1.,-1.)),dot(n,E));
`;
const field=`
uniform vec4 u_dining;
uniform vec3 u_diningEye;
uniform float u_w5SunTexel;
uniform highp sampler2D u_w5Shade;
vec2 w5Sunward(){
  return mat2(${cs},${-sn},${sn},${cs})*u_paverSun.xy;
}
float w5Shadow(vec3 q,vec2 direction) {
  vec2 uv=(q.xy-direction*q.z-vec2(31.,-13.))/32.;
  float depth=.875-.125*q.z-.0017;
  float h=u_w5SunTexel;
  if(h==0. || min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y))<.001)return 0.;
  vec2 f=fract(uv/h-.5);
  vec2 a=uv-f*h;
  vec4 shade=step(vec4(depth),vec4(
    texture2D(u_w5Shade,a).r,texture2D(u_w5Shade,a+vec2(h,0.)).r,
    texture2D(u_w5Shade,a+vec2(0.,h)).r,texture2D(u_w5Shade,a+h).r));
  return 1.-mix(mix(shade.x,shade.y,f.x),mix(shade.z,shade.w,f.x),f.y);
}
// Illuminance below the 2F stairs. The lights over the access path
// are a separate row from the pool along the running-bond tile.
${apronLightShader()}
float w5Pin(vec3 q){
  vec2 d=w5Cells(q.x);
  vec2 across=q.y-w5LampLine;
  float a=1./(1.+d.y*d.y*.319+across.y*across.y*.36);
  float b=smoothstep(32.45,34.2,q.x)/(1.+d.x*d.x*.226+across.x*across.x*.51);
  return .84*a+.762*b;
}
float w5Contact(vec2 p,vec2 box){
  vec2 d=max(abs(p)-box,vec2(0.));
  return 1./(1.+dot(d,d)*17.);
}
float w5Pillar(vec2 p){
  vec2 d=vec2(min(min(abs(p.x-34.807),abs(p.x-42.867)),abs(p.x-50.927)),p.y+8.965);
  return max(w5Contact(d,vec2(.453)),w5Contact(p-vec2(26.525,-8.891),vec2(.492)));
}
float w5Speckle(vec2 p){
  vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
// Below the east deck the road sees a thin strip of sky at the gate.
// Downlights are on the brick side of the channel, behind the steel beam.
float w5BayCover(vec2 p){
  float side=smoothstep(46.3,47.17,p.x)*(1.-smoothstep(60.16,61.49,p.x));
  float rim=1.514+.216*max(0.,p.x-56.21);
  float deck=smoothstep(-4.58,-.861,p.y+rim-1.513);
  return side*deck*(1.-smoothstep(12.41,17.36,p.y));
}
float w5DriveLight(vec2 p){
  float s=p.x-52.502-.0334*p.y;
  float d=p.y<-.91?mod(p.y+6.11,1.61)-.805:mod(p.y+.861,2.872)-1.436;
  return 1./(1.+.247*s*s+.127*d*d);
}
vec3 w5Asphalt(vec3 color,vec3 q){
  if(q.x<48.34||q.x>62.74||q.y< -17.78||q.y>17.31||q.z> -3.4||q.z< -6.94)return color;
  float deck=w5BayCover(q.xy);
  float gate=smoothstep(9.27,15.94,q.y);
  float apron=smoothstep(-17.63,-10.17,q.y);
  float wall=1.-smoothstep(.02,.726,abs(q.x-60.01));
  float pool=w5DriveLight(q.xy);
  float ground=w5Speckle(floor(q.xy*193.))-.5;
  float grain=ground*(1.-smoothstep(4.6,18.,length(q-u_diningEye)));
  float stripe=1.-smoothstep(.172,.218,abs(q.x-53.25));
  float bounce=.231*pool+.368/(1.+.124*pow(abs(q.x-53.84),2.));
  vec3 night=color*vec3(.817,.805,.779)+vec3(1.,.947,.862)*(bounce+.016*stripe);
  vec3 noon=color*vec3(1.061,1.07,1.157)*(.979-.698*deck+.143*gate);
  vec3 mat=mix(color,mix(night,noon,1.-u_night.x),apron);
  return (mat+(grain*.128+(w5Speckle(floor(q.xy*22.784))-.5)*.027)*apron)*(1.-.368*wall*deck);
}
// The thresholds, brick courses and fitted bench footprints were
// traced together in the lower gallery survey. Use its local texture
// coordinates for the courses and contact terms on both sides.
vec2 w5Course(vec2 p){return (p+vec2(.686))/1.026;}
vec3 w5ApronFloor(vec3 pigment,vec3 q) {
  float day=1.-u_night.x;
  float ground=w5Pin(q);
  float wall=mix(-7.123,-5.5,smoothstep(36.42,36.51,q.x)*(1.-smoothstep(39.06,39.13,q.x)));
  float recess=1.-smoothstep(0.,1.88,abs(q.x-37.82));
  float pier=w5Pillar(q.xy);
  float wing=w5Contact(q.xy-vec2(27.862,-10.783),vec2(3.957,1.046));
  float casing=w5Contact(q.xy-vec2(24.217,-10.783),vec2(5.45,.936));
  float stair=wing*.57+casing*.399;
  float clear=1.-smoothstep(-12.58,-10.12,q.y);
  float edge=smoothstep(-14.4,-10.65,q.y);
  float light=.421+.536*ground+.256*edge+.198*recess;
  vec2 feet=vec2(q.x-26.871,min(abs(q.y+10.273),abs(q.y+11.286)));
  float shadow=1.-.491*pier-.355*stair-.235*(1.-smoothstep(.0,.29,abs(wall-q.y)));
  shadow*=1.-.443*w5Contact(feet,vec2(.11));
  float fold=min(abs(q.x-43.93),abs(q.x-44.78));
  shadow*=1.-.423*w5Contact(vec2(fold,q.y+8.849),vec2(.272,.183));
  shadow*=1.-.57*w5Contact(q.xy-vec2(47.91,-9.424),vec2(.319,.188));
  float cloud=smoothstep(27.5,31.82,q.x)*(1.-smoothstep(33.2,36.3,q.x));
  float rake=.177*smoothstep(26.8,33.,q.x)*smoothstep(-14.74,-11.43,q.y)*(1.-smoothstep(-11.29,-9.8,q.y));
  float lamp=.464*cloud/(1.+.145*(q.y+10.723)*(q.y+10.723));
  light+=rake+lamp;
  float west=1.-smoothstep(25.2,33.18,q.x);
  light*=.985+.04*smoothstep(19.,34.33,q.x);
  float flank=(1.-smoothstep(-12.47,-12.14,q.y))*smoothstep(-13.63,-12.27,q.y);
  light+=.415*west*flank;
  vec3 halo=vec3(1.197,1.189,1.152)*light;
  float openCourt=max(smoothstep(50.58,53.51,q.x),clear);
  float canopy=1.-smoothstep(-12.08,-11.27,q.y);
  float bay=smoothstep(51.5,52.6,q.x)*(1.-smoothstep(58.37,59.41,q.x));
  float covered=1.-.203*bay*(1.-canopy);
  float skylight=1.144+.201*openCourt+.148*smoothstep(-10.88,-8.91,q.y);
  vec3 sky=vec3(.988,1.042,1.074)*skylight*covered;
  // Long axis normal to the threshold. Offsets at the passage and
  // alternating half bricks can be seen looking out at 263.000 s.
  float row=(q.x-41.031)*10.;
  float end=(q.y+7.221)/.27+.5*mod(floor(row),2.);
  vec2 cell=vec2(row,end);
  vec2 d=abs(fract(cell)-.5)*vec2(.10,.27);
  float dist=length(q-u_diningEye);
  float blur=smoothstep(.86,4.85,dist);
  float gap=max(d.x-.05,d.y-.135);
  float width=min(.023,.0007+.0018*dist*dist/max(.53,abs(u_diningEye.z-q.z)));
  float joint=smoothstep(-.0028-width,width-.001,gap);
  float edgeLight=smoothstep(-.0059,-.0035,gap)*(1.-joint);
  float grout=1.+(.048*edgeLight-.47*joint)*(1.-.963*blur);
  float noise=w5Speckle(floor(cell));
  float gravel=w5Speckle(floor(q.xy*214.));
  float grain=.871+.252*noise+(.142-.13*blur)*(gravel-.5);
  vec3 brick=mix(pigment,vec3(.553,.526,.506),.716)*grain;
  if(q.x<26.6){
    vec2 p=w5Course(q.xy);
    // The last strip is covered by the first floor gallery. In the
    // other direction sunlit steps continue almost to the threshold.
    float arcade=1.-smoothstep(18.989,20.847,p.x);
    float ledge=smoothstep(9.963,12.732,-p.y);
    float shield=1.-smoothstep(6.98,8.517,p.x);
    float gutter=(1.-smoothstep(.04,.241,abs(p.y+10.249)))*shield;
    shadow*=1.-.299*gutter;
    shadow*=1.-.225*arcade*(1.-smoothstep(.02,.366,abs(p.y+8.493)));
    shadow*=1.-.25*w5Contact(p-vec2(7.41,-10.693),vec2(.211,.184));
    float window=1.-smoothstep(.922,2.198,abs(p.y+8.604));
    float door=smoothstep(.059,.68,abs(p.y+8.529));
    float wash=mix(1.,1.105,door);
    float dx=mod(p.x-12.873,7.826);
    float near=min(min(dx,7.826-dx),abs(dx-4.881));
    float lamp=1./(1.+near*near*.291+pow(abs(p.y+9.753),2.)*.389);
    float group=1.-smoothstep(1.91,3.356,min(abs(p.x-7.268),abs(p.x-15.088)));
    float washOut=smoothstep(-11.97,-9.758,p.y);
    float lit=.589+.661*lamp+group*(.245*window+.308*washOut);
    float pipe=mod(p.x-3.19+3.91,7.82)-3.91;
    shadow*=1.-.487*arcade*w5Contact(vec2(pipe,p.y+8.706),vec2(.118));
    vec3 cool=vec3(1.022,1.037,1.041)*lit*wash;
    halo=mix(halo,cool,arcade);
    float spill=light+.337*(1.-smoothstep(.0,2.617,abs(p.y+7.24)));
    halo=mix(halo,vec3(1.218,1.183,1.122)*spill,(1.-arcade)*(1.-smoothstep(24.1,26.59,p.x)));
    sky*=mix(vec3(.957,.957,.959),vec3(1.075,1.051,1.018),ledge);
    float grey=.626+grain*.414;
    brick=mix(brick,vec3(.605,.581,.555)*grey,.34);
    float rail=1.-.378*shield*(1.-smoothstep(.0,1.216,abs(p.y+10.406)));
    sky*=mix(vec3(1.),vec3(.868,.899,.943),shield);
    sky*=rail*(1.+.105*smoothstep(13.86,19.579,p.x));
  }
  if(q.x>18.24 && q.x<33.4 && q.y< -8.48){
    // Two sources on the entrance side cast separate shadows of
    // the stair and web. Follow their bearings on the brick course
    // in IMG_1078 42.467, 42.767, 42.900 and 43.167.
    float dx=31.819-q.x;
    float u=q.y+11.968+.1*dx+.139*smoothstep(7.09,10.52,dx);
    float v=q.y+9.813+.304*(30.405-q.x);
    float w=q.y+11.373+.344*(26.56-q.x);
    float pen=.018+.003*max(dx,0.);
    float rim=smoothstep(-pen,pen,u);
    float slot=smoothstep(-.046,.046,v);
    float post=smoothstep(-.051,.069,w);
    float end=smoothstep(-.169,.247,dx);
    float rise=smoothstep(18.84,21.444,q.x);
    float open=1.-smoothstep(-9.856,-9.301,q.y);
    float over=rise*open*end;
    float spill=.391+.285*post+.507*slot;
    spill-=.186*(1.-smoothstep(.053,.124,abs(v)));
    float beam=mix(1.14,spill,rim);
    beam+=.157*(1.-smoothstep(.113,.848,abs(u)))*(1.-rim);
    beam*=.797+.28*smoothstep(20.78,24.775,q.x);
    halo=mix(halo,vec3(1.154,1.123,1.097)*beam,over);
    brick*=1.+over*(1.-day)*(.269+.276*rim)*(noise-.412);
    shadow=mix(shadow,(1.-.491*w5Contact(feet,vec2(.128)))*
      (1.-.385*pier)*(1.-.257*stair*(1.-slot)),over*(1.-day));
  }
  if(q.x>46.79 && q.x<61.689 && q.y> -11.628){
    float bay=smoothstep(50.587,51.731,q.x);
    float side=1.-smoothstep(52.227,53.33,q.x);
    float blend=max(bay,smoothstep(-.12,.511,q.y))*smoothstep(-11.628,-8.238,q.y);
    float aisle=smoothstep(51.28,52.1,q.x)*(1.-smoothstep(53.1,53.39,q.x));
    float room=(1.-smoothstep(51.71,51.884,q.x))*step(.481,q.y);
    float slot=1.-smoothstep(.018,.22,abs(q.x-51.562-.037*(q.y+4.1)));
    float last=1.-smoothstep(.04,.329,abs(q.y-14.789));
    float grate=1.-smoothstep(.126,.231,abs(q.x-53.307-.0195*q.y));
    float cover=w5BayCover(q.xy);
    float pool=w5DriveLight(q.xy);
    vec3 daylight=vec3(.925,.952,1.047)*(.998-.657*cover-.074*side+.06*pool+.145*room);
    vec3 night=vec3(.99,.946,.862)*(.752+.524*pool+.131*room);
    sky=mix(sky,daylight,blend);
    halo=mix(halo,night,blend);
    shadow=mix(shadow,1.-.386*slot-.25*last-.217*grate,blend);
    float speckle=w5Speckle(floor(cell)*2.81);
    vec3 walk=vec3(.641,.622,.617)*(.829+.243*noise+.198*speckle+.07*(gravel-.5));
    vec3 slab=vec3(.789,.763,.732)*(.944+.066*gravel);
    brick=mix(brick,mix(walk,slab,room),blend);
    grout=mix(grout,1.-.31*joint*(.918-.779*blur),blend*aisle);
    grout=mix(grout,1.,room);
  }
  return brick*max(.158,shadow)*mix(halo,sky,day)*grout;
}
float w5Outside(vec3 q) {
  return max(step(43.33,q.x),max(step(11.5,q.y),step(q.y,${south+.004})));
}
float w5Sunlight(vec3 q) {
  if(u_paverSun.z<=.001)return 0.;
  vec2 dir=w5Sunward();
  vec2 rim=q.xy+max(0.,3.-q.z)*dir;
  // Effective edge from the shadow at 46.500 s (floor) and 51.767 s
  // (top). Keep the surveyed outline of the metal fascia separate.
  float canopy=smoothstep(45.23,45.37,rim.x);
  canopy=max(canopy,max(smoothstep(2.03,2.15,rim.y),smoothstep(11.49,11.61,-rim.y)));
  // The afternoon ray may enter the *side* of W5 and leave through
  // the south wall well below the roof. Intersect the whole elevation,
  // including the corner casting the diagonal shadow across the ramp.
  vec2 slope=mix(vec2(-.0001),vec2(.0001),step(vec2(0.),dir))+dir;
  vec2 end0=(vec2(-22.95,-9.12)-q.xy)/slope;
  vec2 end1=(vec2(43.302,11.60)-q.xy)/slope;
  vec2 low=min(end0,end1),high=max(end0,end1);
  float enter=max(max(low.x,low.y),.041);
  float leave=min(min(high.x,high.y),15.38-q.z);
  float support=canopy*(1.-smoothstep(-.114,.112,leave-enter));
  return u_paverSun.z*support*(1.-w5Shadow(q,dir));
}
float w5Eaves(vec3 q){
  vec2 p=vec2(q.x-44.616,mod(q.y+.045+1.297,2.594)-1.297);
  return (1.-smoothstep(10.68,12.3,abs(q.y)))*(1.-smoothstep(.53,2.97,q.y))/(1.+.72*dot(p,p));
}
float w5Post(vec2 d){
  return 1./(1.+dot(d,d)*3.62);
}
float w5PathLight(vec2 p){
  vec2 rail=vec2(p.x-47.773,min(abs(p.y-12.293),abs(p.y-8.752)));
  vec2 turn=vec2(p.x-49.638,min(abs(p.y-1.664),abs(p.y+1.879)));
  return w5Post(rail)+w5Post(turn)+w5Post(p-vec2(49.026,5.742));
}
// Recessed pools of light in the covered southern passage. The two
// fittings by each pier are closer to one another than to the next pair.
float w5Gallery(vec3 q) {
  float bay=abs(mod(q.x-2.62+4.03,8.06)-4.03);
  float dx=abs(bay-1.51);
  float dy=q.y+10.70;
  float r=dx*dx+dy*dy;
  float spread=1.+.847*max(0.,-q.z);
  return 1./(1.+r*(.55+.126*r)/spread);
}
// Analytic fallback for streamed-out volumes and WebGL 1.
vec2 w5Approx(vec3 p) {
  float day=smoothstep(.8,11.,abs(p.y-.6));
  float south=1.-smoothstep(-3.1,.5,p.y);
  float hall=smoothstep(-13.,-8.,p.x)*(1.-smoothstep(42.5,43.6,p.x));
  float lobby=smoothstep(23.2,29.,p.x)*(1.-smoothstep(2.,5.,abs(p.y)));
  float lit=mix(.59,.98,max(south,lobby));
  float spill=mix(.82,lit,hall);
  return vec2(spill,.44+.64*day);
}
vec3 w5Lux(vec2 lamp,float day) {
  vec3 e=vec3(1.019,1.002,.964)*lamp.x;
  return mix(e,.562*e+vec3(.938,.988,1.055)*lamp.y,day);
}
// Looking north from the service aisle, the lit side of the room
// leaves the field of view. Adapt smoothly as it comes back into view.
float w5Adapt(vec3 q,vec3 E,float day) {
  float north=smoothstep(-.38,.32,-E.y);
  float onFloor=smoothstep(-2.6,-.3,u_diningEye.y)*(1.-smoothstep(3.2,5.2,u_diningEye.z));
  float facing=mix(.24,1.,north)*onFloor;
  float zone=smoothstep(-1.1,2.,q.y)*(1.-smoothstep(26.6,28.,q.x));
  float rear=mix(facing,1.,smoothstep(2.,6.,u_diningEye.y));
  float fromLow=1.-smoothstep(-3.2,-1.7,u_diningEye.y);
  float dark=smoothstep(-2.92,-1.39,q.y)*fromLow;
  float through=1.-smoothstep(-10.13,-9.28,u_diningEye.y);
  float interior=1.+.47*zone*rear-dark*mix(.238,.43,zone);
  // Looking in from the dimmer passage the same room reads
  // brighter. Reduce the attenuation of the distant dining row.
  float exposed=mix(interior,1.173+.074*zone,through);
  return mix(exposed,1.,day);
}
float w5Bloom(vec2 p) {
  // Radius grows towards grazing angles, as on the polished resin floor.
  float l=dot(p,p);
  return 1./(1.+l*(1.+.46*l));
}
float w5Reflection(vec3 p,vec3 E,float roughness) {
  if(E.z<=.028 || p.y>3.8 || p.x< -6.)return 0.;
  vec2 hit=p.xy-E.xy*(1.51-p.z)/max(.028,E.z);
  float inRoom=smoothstep(5.8,6.7,hit.x)*(1.-smoothstep(41.,42.,hit.x));
  float x=hit.x<34.2?mod(hit.x-7.21+1.075,2.15)-1.075:mod(hit.x-35.32+1.3,2.60)-1.3;
  vec2 d=vec2(x,abs(hit.y+5.155)-.965);
  return inRoom*w5Bloom(d*roughness)*smoothstep(.02,.20,E.z);
}
`;

export const DINING_FLOOR=`
${axes}
${field}
uniform highp sampler2D u_diningPlan;
uniform float u_cafeFinish;
vec3 w5Floor(vec3 col,vec3 p,vec3 pigment) {
  vec3 q=w5Grid(vec3(p.xy*u_dining.z,p.z));
  if(u_cafeFinish>3.5)return w5Asphalt(col,q);
  if(u_cafeFinish>2.5){
    if(q.x>46.79 && q.x<61.689 && q.y>=-.841 && q.y<16.69 && q.z< -3.41 && q.z> -6.1)
      return w5ApronFloor(pigment,q);
    if(q.x> -21.96 && q.x<68.42 && q.y> -23.8 && q.y<-.83 && q.z> -6.27 && q.z< -3.46)
      return w5ApronFloor(pigment,q);
    return col;
  }
  if(q.x< -23.97 || q.x>62.68 || q.y< -11.99 || q.y>17.96 || q.z< -.59 || q.z>.5)return col;
  vec2 texel=(q.xy+vec2(24.,12.))*24.;
  // The close-up portion uses twice the density. Its bounds lie across
  // walls or well clear of the associated rows of chair and table legs.
  if(q.x>43.295){
    float side=step(3.,q.y);
    texel=(q.xy-vec2(41.75,-12.))*48.+vec2(1008.*side,1128.-720.*side);
    texel.y=clamp(texel.y,1128.+u_dining.y*.5,1848.-u_dining.y*.5);
  }else if(q.x>1.8 && q.x<43.70 && q.y> -9.45 && q.y< -1.05){
    texel=(q.xy-vec2(1.75,-9.5))*48.+vec2(0.,720.);
  }else if(u_dining.w>.5 && q.x> -4.91 && q.x<36.9 && q.y> -1.14 && q.y<11.16){
    float side=step(5.,q.y);
    texel=(q.xy+vec2(5.,1.25))*24.+vec2(1008.*side,1848.-150.*side);
    texel.y=clamp(texel.y,1848.+u_dining.y*.5,1998.-u_dining.y*.5);
  }
  vec2 uv=texel/vec2(2016.,1998.);
  vec2 light=w5Approx(q);
  if(u_dining.x>0.)light=mix(light,texture2D(u_diningPlan,uv).rg*1.5,u_dining.x);
  float day=1.-u_night.x;
  if(w5Outside(q)>.5) {
    if(q.x<32.62 && q.y< -9.) {
      float pool=w5Gallery(q);
      float edge=1.-smoothstep(.775,1.141,abs(q.y+10.70));
      float moon=.282+.107*edge+.787*pool;
      return col*mix(vec3(1.063,1.054,1.047)*moon,vec3(.952,1.004,1.078)*(1.04+.12*edge),day);
    }
    float direct=w5Sunlight(q);
    vec3 fill=vec3(.953,1.014,1.201)*light.y;
    vec3 sun=vec3(.518,.423,.239)*direct;
    float post=w5PathLight(q.xy);
    float under=(1.-smoothstep(42.87,44.21,q.x))*(1.-smoothstep(-9.72,-9.49,q.y));
    float bounce=(.142+.203*w5Gallery(q))*under;
    float east=smoothstep(42.9,43.68,q.x)*(1.-smoothstep(45.01,48.64,q.x));
    float spot=.21*east*(1.-smoothstep(-.64,1.12,q.y));
    float rake=1.-.62*smoothstep(44.65,48.97,q.x);
    vec3 night=vec3(1.177,1.118,1.034)*(light.x*(rake+bounce+spot)+.595*post);
    vec3 eye=normalize(u_diningEye-q);
    float scrape=.5+.5*sin(7.43*q.x+2.7*sin(.93*q.y))*sin(4.7*q.y-.79*q.x);
    float streak=.5+.5*sin(q.x*44.88+1.219);
    float wear=.935+.135*scrape-.076*streak;
    float sheen=day*(.126-.089*direct)*pow(1.-abs(eye.z),4.)*light.y;
    float going=step(47.49,q.x)*step(q.x,48.77)*step(1.58,q.y)*step(q.y,7.26);
    // Deck surfaces supply a night tint intended for an unlit roof.
    // The raised landings supply raw albedo. Use the same albedo on
    // both sides of the return, keeping the selection tint untouched.
    if(u_cafeFinish>1.5 && v_highlight.r<.001)
      col/=max(.25,1.-v_highlight.a);
    vec3 finish=mix(col,vec3(.632,.615,.588),.416*direct+.248*going);
    vec3 deck=finish*wear*mix(night,fill+sun,day)+vec3(.84,.889,1.)*sheen;
    return deck-.295*max(vec3(0.),deck-.806);
  }
  vec3 gain=w5Lux(light,day);
  vec3 E=normalize(u_diningEye-q);
  float resin=1.-step(1.5,u_cafeFinish);
  vec3 base=col*mix(vec3(1.),vec3(1.075,1.088,1.132),resin);
  vec3 lit=base*gain*w5Adapt(q,E,day);
  float upstairs=smoothstep(-.35,-.04,q.z);
  float shadow=smoothstep(-1.,3.7,q.y)*(1.-smoothstep(24.,27.,q.x));
  lit*=mix(mix(.946,.858,upstairs),1.,shadow*(1.-day));
  lit*=mix(vec3(1.),vec3(1.046,1.004,.916),shadow*(1.-day));
  float shine=w5Reflection(q,E,2.55);
  if(resin>.5 && E.z>.042) {
    vec2 hit=q.xy-E.xy*(3.016-q.z)/E.z;
    float dx=mod(hit.x-.795+1.0075,2.015)-1.0075;
    float y=abs(hit.y+.17);
    float can=w5Bloom(vec2(dx,y)*3.7)*step(-5.4,hit.x)*step(hit.x,36.1);
    vec2 aisle=q.xy-E.xy*(3.33-q.z)/E.z;
    vec2 d=vec2(mod(aisle.x+5.62+2.015,4.03)-2.015,aisle.y+.893);
    shine+=.78*can+.64*w5Bloom(d*3.8)*step(-6.,aisle.x)*step(aisle.x,39.);
  }
  lit+=resin*vec3(1.,.97,.916)*shine*(.035+.088*light.x);
  float wash=day*smoothstep(4.,10.,abs(q.y))*pow(1.-abs(E.z),3.);
  return lit+resin*vec3(.92,.97,1.)*.136*wash;
}
`;
export const DINING_LIGHT=`
${field}
uniform float u_w5Shop;
#ifdef DERIVATIVES
uniform highp sampler2D u_diningLight;
uniform highp sampler2D u_diningMirror;
uniform highp vec4 u_pane;
uniform vec3 u_w5Rows;
vec2 w5Read(float i,vec2 uv) {
  vec2 page=vec2(mod(i,6.),floor(i/6.));
  return texture2D(u_diningLight,(page+uv)/vec2(6.,6.4)).rg*1.5;
}
#endif
// Trace the oblique face of W9 across the gallery. The pitch, sill and
// glazed spans come from the existing w9-w6 outline and window records.
// In IMG_1375 322.800 and 323.933 the bands slide over the real blinds.
vec4 w5LecturePane(vec3 q,vec3 R,float fresnel,float night) {
  vec2 u=vec2(-.904879,.425669);
  vec2 v=vec2(.425669,.904879);
  vec2 delta=vec2(-9.878,-26.141)-q.xy;
  float distance=dot(delta,v)/min(-.001,dot(R.xy,v));
  float x=dot(distance*R.xy-delta,u);
  float z=q.z+distance*R.z+10.4;
  float span=smoothstep(.001,.1,distance)*smoothstep(-.61,.07,x)*
    (1.-smoothstep(43.7,44.28,x))*smoothstep(3.45,5.21,z)*(1.-smoothstep(23.9,24.3,z));
  float course=mod(z-9.13,3.85);
  float bay=x<7.932?x-.355:mod(x-8.185,7.123);
  float edge=min(bay,(x<7.932?7.349:6.642)-bay);
  float strip=smoothstep(-.026,.082,min(edge,min(course,2.2-course)));
  float sash=1.-smoothstep(.017,.054,abs(fract(bay*.918+.5)-.5));
  float pier=1.-smoothstep(.02,.069,abs(course-1.786));
  float line=max(sash,pier);
  float opaque=.781+.116*smoothstep(6.,16.,z);
  float band=mix(opaque,.489-.124*line+.056*floor(z/4.)*.24,strip);
  vec3 sky=mix(vec3(.383,.455,.463),vec3(.937,.963,1.),smoothstep(-.38,.21,R.z));
  float contact=1.-smoothstep(.08,.24,abs(R.z+.28));
  vec3 bounce=mix(sky,vec3(.984,1.,1.012)*band,span);
  bounce*=1.-contact*.129;
  float opacity=mix(.313+.518*fresnel,.038+.097*fresnel,night);
  vec3 image=mix(bounce,vec3(.142,.152,.175)+vec3(.101,.099,.096)*strip,night);
  return vec4(image*opacity,opacity);
}
vec4 w5Pane(vec3 q,vec3 n){
  vec3 E=normalize(u_diningEye-q+vec3(.00001));
  float f=abs(dot(n,E));
  float fresnel=pow(1.-min(f,1.),3.);
  float night=u_night.x;
  if(q.z< -2.251 && q.x<19.19 && abs(q.y+9.398)<.052)
    return w5LecturePane(q,reflect(-E,n),fresnel,night);
  bool end=abs(q.x-43.3)<.031 && abs(n.x)>.95;
  bool north=abs(q.y-10.947)<.029 && abs(n.y)>.95;
  bool front=abs(q.y-(${south}))<.023 && abs(n.y)>.95;
  bool inside=end?u_diningEye.x<43.3:(q.y<0.?u_diningEye.y> ${south}:u_diningEye.y<10.95);
  bool shop=q.z< -2.04 && q.x>40.84 && q.y> -7.09 && q.y< -6.68;
  if(shop)inside=u_diningEye.y> -7.;
  float shade=inside?night:0.;
  float opacity=mix(.065,.69,shade)+fresnel*mix(.30,.15,shade);
  float sky=smoothstep(-.16,.53,reflect(-E,n).z);
  vec3 hue=mix(vec3(.56,.634,.67),vec3(.40,.577,.748),sky);
  vec3 rgb=mix(hue,vec3(.043,.045,.051),night)*opacity;
  if(!inside)rgb+=vec3(.05,.048,.041)*fresnel;
  if(front && !inside){
    // Warm reflected ceiling light on the outside of the glass.
    float edge=1.-smoothstep(.025,.184,min(q.z-.738,3.01-q.z));
    float glare=.041+.043*fresnel+.059*edge;
    rgb+=night*glare*vec3(1.,.974,.836);
  }
  if(shop){
    // The especially bright sky and pavement show through the left
    // pane. The three blinds are a separate surface behind the glass.
    float overcast=.408+.132*smoothstep(.03,.55,reflect(-E,n).z);
    opacity=mix(overcast+.19*fresnel,inside?.61:.082,night);
    rgb=mix(inside?vec3(.836,.873,.972):vec3(.383,.440,.493),vec3(.034,.039,.048),night)*opacity;
  }
#ifdef DERIVATIVES
  bool ground=u_diningEye.z< -1.6;
  if(u_pane.z>0. && (ground ? shop && u_w5Rows.x>.5 :
    ((front && u_w5Rows.x>.5) || (north && u_w5Rows.y>.5) || (end && u_w5Rows.z>.5)))) {
    vec2 uv=(gl_FragCoord.xy-u_pane.xy)*u_pane.zw;
    uv.y=(clamp(uv.y,.002,.998)+(end?2.:north?1.:0.))/3.;
    vec4 room=texture2D(u_diningMirror,uv);
    float gain=inside?mix(.093,north?.68:.57,night)*(.78+.29*fresnel):
      mix(.117+.43*fresnel,.079+.143*fresnel,night);
    if(shop)gain=inside?mix(.094,.453,night):mix(.369+.44*fresnel,.116,night);
    rgb+=room.rgb*gain*mix(vec3(1.),vec3(1.036,.986,.863),night);
    float glow=room.a*(.104+.836*night);
    rgb=mix(rgb,vec3(1.,.98,.882),glow);
    opacity+=glow*(1.-opacity);
  }
#endif
  return vec4(rgb,opacity);
}
vec2 w5Volume(vec3 p) {
  vec2 approx=w5Approx(p);
#ifdef DERIVATIVES
  if(u_dining.x>0.) {
    vec2 pad=vec2(.5*u_dining.y);
    vec2 dims=vec2(320.,120.);
    vec2 uv=clamp((p.xy+vec2(20.,12.))*5.,pad,dims-pad)/dims;
    float layer=clamp((p.z+.6)*5.-.5,0.,22.999);
    float a=floor(layer);
    vec2 lux=mix(w5Read(a,uv),w5Read(a+1.,uv),layer-a);
    float w=smoothstep(-20.,-18.,p.x)*(1.-smoothstep(43.,44.,p.x));
    return mix(approx,lux,w*u_dining.x);
  }
#endif
  return approx;
}
vec3 w5Lecture(vec3 base,vec3 p,vec3 n,float id,vec3 E,float day) {
  vec3 q=vec3(w5Course(p.xy),p.z);
  float h=q.z+${UPPER};
  float overhang=1.-smoothstep(3.65,4.43,h);
  float top=1.-smoothstep(1.35,3.66,h);
  float toe=smoothstep(.009,.28,h);
  vec3 R=reflect(-E,n);
  float dim=.241+.759*smoothstep(3.31,4.69,q.x);
  if(id==138.){
    float edge=smoothstep(2.642,2.927,h)+1.-smoothstep(1.121,1.52,h);
    float proximity=1.-smoothstep(1.3,8.65,length(p-u_diningEye));
    float shade=smoothstep(-8.496,-8.403,q.y);
    float ribs=fract(h/.0285);
    float slat=.973+proximity*(.286*smoothstep(.72,.91,ribs)-.142*smoothstep(.23,.38,ribs));
    float glow=dim*(.757+.235*edge+.577*(1.-shade));
    vec3 interior=vec3(1.,.997,.944)*glow;
    vec3 light=mix(interior,vec3(.794,.817,.793)*(.981+.023*edge),day);
    return light*mix(1.,slat,shade);
  }
  float dx=mod(q.x-12.873,7.826);
  float centre=min(min(dx,7.826-dx),abs(dx-4.881));
  float pin=1./(1.+centre*centre*.347);
  float sky=.648+.354*top+.076*overhang-.091*n.y+.142*n.z;
  float lit=.42+.153*pin+.269*dim+.17*top-.061*n.y;
  if(id==145.){
    vec2 cell=vec2((abs(n.x)>.67?q.y:q.x)/.38,(h-.013)/.099);
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 edge=abs(fract(cell)-.5);
    float fade=smoothstep(1.505,14.,length(p-u_diningEye));
    float cut=max(smoothstep(.485,.499,edge.x),smoothstep(.446,.497,edge.y));
    float speck=w5Speckle(floor(cell*vec2(69.,19.)));
    float stone=.916+.078*w5Speckle(floor(cell))+.029*speck;
    base*=stone*(1.-cut*(.148-.102*fade))*(.90+.10*toe);
    float core=min(abs(q.x-7.268),abs(q.x-15.088));
    float splash=dim*(1.-smoothstep(.22,2.138,core));
    lit=(.348+.145*pin+.082*dim+.353*top)*(.346+.654*overhang);
    lit-=.206*splash*top*(.89+.11*toe);
    lit+=.173*(1.-smoothstep(.097,1.029,abs(core-2.408)))*top;
    lit+=.054*dim*(1.-smoothstep(0.,.945,abs(h-2.91)));
    float cove=1.-smoothstep(2.93,4.382,h);
    sky=(sky-.065)*(.739+.261*cove);
    float side=smoothstep(18.89,19.369,q.x)*smoothstep(.45,.91,n.x);
    sky*=1.-.214*side-.16*side*smoothstep(-8.55,-7.02,q.y);
    lit+=side*.29;
  }else if(id==146.){
    float shine=.27*pow(max(0.,R.z),5.)+.18*pow(1.-min(1.,abs(dot(n,E))),3.);
    lit=.464+.212*pin+.112*dim-.053*n.y+shine-.114*n.x;
    sky=.891-.152*n.y+shine-.134*n.x;
    float pipe=1.-smoothstep(-8.679,-8.59,q.y);
    float bore=smoothstep(.2,.94,abs(n.x));
    lit*=1.-pipe*(.106+.326*bore);
    sky*=1.-pipe*(.067+.212*bore);
  }else if(id==141.) {
    lit=.562+.162*pin+.309*dim;
    sky=1.032-.157*smoothstep(1.5,2.25,h);
  }else if(q.y> -8.29){
    sky=.872+.115*n.z-.098*n.y;
    lit=.244-.105*n.y;
  }
  if(q.y> -8.321 && q.x> -7.66 && q.x<2.5){
    float litCeiling=.63+.46*smoothstep(.73,3.1,h)+.133*n.z;
    float cone=1.-smoothstep(.48,2.94,abs(q.y+4.66));
    vec3 lectureLight=vec3(1.073,1.026,.959)*(litCeiling+.058*cone);
    return base*mix(vec3(.134,.143,.176),lectureLight,day);
  }
  float ceiling=step(4.223,h);
  sky=mix(sky,.523+.173*smoothstep(8.48,11.,-q.y),ceiling);
  lit=mix(lit,.333+.196*pin+.063*dim,ceiling);
  return base*mix(vec3(1.019,1.017,1.005)*lit,vec3(.979,1.002,1.047)*sky,day);
}
vec3 w5Apron(vec3 base,vec3 q,vec3 n,float id,vec3 E,float day){
  float pin=w5Pin(q);
  float height=q.z+${UPPER};
  float along=abs(n.x)>.65?q.y:q.x;
  float side=abs(n.z)>.8?1.:0.;
  vec2 st=side>.5?q.xy:vec2(along,height);
  float grain=swell(st*66.);
  float angular=abs(dot(E,n));
  vec3 R=reflect(-E,n);
  float gloss=pow(max(1.-angular,0.),3.);
  float sky=.694+.131*n.z-.123*n.y;
  float diffuse=.561+.461*pin+.084*n.z-.119*n.y;
  float high=smoothstep(.31,3.3,height);
  if(id==145.){
    // Three-quarter and whole tiles, with an offset every second row.
    float y=height/.096;
    vec2 uv=vec2((along-.027)/.377+mod(floor(y),2.)*.5,y);
    vec2 cell=floor(uv);
    vec2 d=abs(fract(uv)-.5);
    float fade=smoothstep(2.5,19.,length(q-u_diningEye));
    float seam=smoothstep(.485-.018*fade,.5,d.x)+smoothstep(.448-.048*fade,.5,d.y);
    float body=.86+.184*swell(cell*4.915)+.048*grain;
    body*=1.-min(1.,seam)*(.16-.112*fade);
    float dx=w5Cells(q.x).y;
    float pool=1./(1.+dx*dx*(.29+1.684*high));
    float vert=.57+.502*high-.327*smoothstep(3.556,4.265,height);
    float cone=.719+.538*pool*vert;
    float aisle=1.-smoothstep(.58,2.285,abs(q.x-39.));
    float toe=smoothstep(0.,.331,height);
    float joint=1.-smoothstep(0.,.163,abs(q.x-40.05));
    diffuse=(cone+.121*aisle)*(.924+.092*toe-.077*joint);
    base*=body;
    sky=.491+.047*pool+.555*(1.-smoothstep(.76,3.57,height))-.064*n.y;
  }else if(id==141.){
    vec2 pier=st*vec2(2.7,2.96);
    float pore=1.-smoothstep(.014,.039,length(fract(pier)-.5));
    float slab=.929+.061*swell(st*5.5)+.044*grain-.14*pore;
    diffuse=.816+.204*pin-.124*n.y+.111*n.x;
    // West face catches light through the stair opening. The next
    // pier, seen at 236.833 s, stands under the continuous soffit.
    float sideLight=1.-smoothstep(35.84,38.74,q.x);
    float upper=1.-smoothstep(.564,2.72,height);
    sky=mix(.377+.501*sideLight,1.186,upper)-.069*n.y+.023*n.x;
    float opening=smoothstep(33.36,34.04,q.x)*(1.-smoothstep(35.32,36.,q.x));
    float lip=smoothstep(3.362,4.165,height+.648*(q.y+9.29));
    sky*=1.-opening*(.56*lip+.183*max(0.,-n.y));
    diffuse*=1.-smoothstep(3.575,4.164,height)*.253;
    base*=slab*(.971+.029*smoothstep(.106,.48,height));
  }else if(id==138.){
    float full=step(1.127,height);
    float blind=1.-smoothstep(.52,.617,abs(height-1.663));
    float u=fract((q.x-42.912)*.997);
    float rim=1.-smoothstep(.378,.50,abs(u-.5));
    float frost=.745+.059*swell(st*4.)+.044*grain+.064*rim;
    float seam=1.-smoothstep(.009,.033,abs(height-.889));
    float wash=.084*max(0.,R.z)+.057*gloss;
    // Reflection of the strip of sky over the low wall and the column
    // opposite. The lights behind the frosted panes fade independently.
    float apron=1.-smoothstep(-.123,.047,R.z);
    float column=1.-smoothstep(.23,.47,abs(q.x-42.82+R.x*2.06/max(.12,-R.y)));
    vec3 shade=vec3(.83,.884,.893)*(.24+.084*rim+.028*grain+.218*apron+.068*column);
    vec3 lit=vec3(1.09,1.082,1.008)*(frost+.113*full+.081*blind-.073*seam);
    vec3 noon=vec3(.971,.993,1.02)*(.519+.102*rim+.065*grain+.129*apron);
    return mix(mix(shade,lit,u_w5Shop),noon,day)+wash;
  }else if(id==139.){
    if(height>4.14 && q.y< -6.18 && n.z<-.86){
      float dist=length(q-u_diningEye);
      vec2 delta=w5Cells(q.x),t=q.y-w5LampLine;
      vec2 d=delta*delta+t*t;
      float radius=min(d.x,d.y);
      float centre=1.-smoothstep(.002,.027,radius);
      float rim=1./(1.+radius*6.82);
      // Filter each direction of the mesh independently. The two
      // projected spacings differ greatly from the bottom stair.
      vec2 cell=(q.xy+vec2(.028,0.))*vec2(45.,14.);
      vec2 width=vec2(.089,.041)*dist;
#ifdef DERIVATIVES
      width=fwidth(cell);
#endif
      vec2 period=abs(fract(cell)-.5);
      vec2 edge=smoothstep(vec2(.011,.318),vec2(.143,.449),period);
      vec2 filtered=mix(edge,vec2(.846,.233),smoothstep(.095,.598,width));
      float sheet=.596+.269*filtered.x+.082*grain-.084*filtered.y;
      float downlight=(1.18*centre+.765*rim+.14*pin)*(.28+.736*filtered.x);
      vec3 dusk=base*vec3(1.028,1.,.954)*sheet*.642+vec3(1.,.975,.899)*downlight;
      vec3 noon=base*vec3(.989,.985,.979)*sheet*(.674+.166*(1.-pin));
      return mix(dusk,noon,day);
    }
    base*=.85+.053*grain;
    diffuse=.553+.435*pin*pin;
  }else if(id==146.){
    float strip=.195*pow(abs(R.z),9.)+.12*gloss;
    base*=.943+.103*grain;
    diffuse=.437+.383*pin-.147*n.y+strip;
    sky+=strip;
    if(height>4.1 && height<4.154 && q.y< -6.18){
      diffuse=.755+.251*pin+.155*gloss;
      sky=.463+.142*gloss;
    }
  }
  float inside=step(-5.59,q.y)*(1.-step(39.566,q.x))*step(36.42,q.x);
  if(id==142. && inside>.5){
    float x=(q.x-38.28)/.104;
    vec2 cell=vec2(x,(q.y+5.44)/.31+.5*mod(floor(x),2.));
    float grain=.788+.343*w5Speckle(floor(cell));
    float seam=smoothstep(.469,.5,abs(fract(cell.x)-.5))+
               smoothstep(.49,.5,abs(fract(cell.y)-.5));
    float sheen=pow(1.-max(.03,E.z),2.);
    return base*grain*(.953-.12*seam)+vec3(.31,.316,.314)*sheen;
  }
  float line=id==136. && height<.514 && base.r>.82?1.:0.;
  diffuse=mix(diffuse,1.117+.069*n.z-.038*n.y+.049*pin,inside);
  diffuse=mix(diffuse,1.065,line);
  sky=mix(sky,.979,max(line,inside));
  if(q.x<25.82 && q.x>19.209 && q.y> -9.472 && q.y< -7.141){
    float slot=1.-smoothstep(.31,1.823,abs(q.x-19.85));
    float bounce=.767+.229*slot+.09*pin-.078*smoothstep(2.883,4.33,height);
    diffuse=mix(diffuse,bounce,.882);
    float shaded=1.-smoothstep(.18,3.78,abs(q.x-20.806));
    sky=.783-.254*shaded+.18*(1.-smoothstep(.16,1.013,height))-.041*n.x;
    diffuse*=id==136.?.893:1.;
    return base*mix(vec3(1.045,1.03,.964)*diffuse,vec3(.993,1.006,1.049)*sky,day);
  }
  return base*mix(vec3(.962,.974,.953)*diffuse,vec3(.991,1.009,1.023)*sky,day);
}
// The rear part of the room receives direct light from the strip
// fittings and coolers. Store both their visibility and the sky term.
#ifdef DERIVATIVES
vec2 w5StoreSlice(float i,vec2 p) {
  vec2 page=vec2(mod(i,16.)*120.,480.+floor(i/16.)*96.);
  return texture2D(u_diningLight,(page+p)/vec2(1920.,768.)).rg*1.5;
}
#endif
vec2 w5StoreLight(vec3 q,vec3 n,bool floorTile) {
  vec2 fallback=vec2(floorTile?.835:.78,.241);
#ifdef DERIVATIVES
  if(u_dining.x>0.){
    vec2 pad=vec2(.5*u_dining.y);
    vec2 pos=q.xy-vec2(39.,-7.60);
    vec2 value;
    if(floorTile){
      float j=clamp(floor(.5*pos.y),0.,3.);
      vec2 p=clamp((pos-vec2(0.,j*2.))*48.,pad,vec2(480.,96.)-pad);
      value=texture2D(u_diningLight,(p+vec2(j*480.,672.))/vec2(1920.,768.)).rg*1.5;
    }else{
      vec2 p=clamp((pos+.071*n.xy)*12.,pad,vec2(120.,96.)-pad);
      float slice=clamp((q.z+${UPPER}+.076*n.z)*10.-.5,0.,30.999);
      float j=floor(slice);
      value=mix(w5StoreSlice(j,p),w5StoreSlice(j+1.,p),slice-j);
    }
    return mix(fallback,value,u_dining.x);
  }
#endif
  return fallback;
}
vec3 w5Store(vec3 base,vec3 q,vec3 n,float id,vec3 E,float day) {
  float h=q.z+${UPPER};
  float lamp=max(day,u_w5Shop);
  float pane=1.-smoothstep(-6.99,-3.21,q.y);
  if(id==140.)return mix(vec3(.225,.224,.212),vec3(1.26,1.23,1.18),lamp);
  vec2 lux=w5StoreLight(q,n,id==139.);
  vec3 sky=vec3(.551,.691,.848)*lux.y;
  vec3 off=vec3(.097,.113,.146)+vec3(.52,.472,.453)*lux.y*(.67+.49*pane);
  vec3 on=vec3(1.083,1.071,1.051);
  vec3 tint=mix(on,vec3(1.10,1.068,1.028),1.-day);
  vec3 R=reflect(-E,n);
  if(id==139.){
    vec2 p=q.xy;
    float grout=min(abs(fract((p.x-40.)/1.814)-.5)*1.814,abs(fract((p.y+3.91)/1.812)-.5)*1.812);
    float seam=1.-smoothstep(.001,.006,grout);
    float tone=.984+.016*swell(p*19.)+.011*swell(p*183.)-.058*seam;
    float glint=E.z>.07?abs(mod(q.y+3.744+1.095-E.y*3.155/max(.07,E.z),2.19)-1.095):2.;
    float spot=1./(1.+21.*glint*glint);
    float sheen=(.073+.129*pane)*pow(max(0.,1.-E.z),1.34);
    vec3 colour=mix(off,tint*(.202+.773*lux.x)+day*.31*sky,lamp);
    float reflection=1.-smoothstep(.18,.692,abs(q.x-46.46-E.x*1.3));
    vec3 glow=vec3(.794,.888,1.)*reflection*pane*day*.134;
    return colour*base*tone+vec3(.939,.956,1.)*(spot*.041+sheen)*lamp+glow;
  }
  float grain=swell(q.xy*44.15+q.z*59.);
  float cosR=abs(R.z);
  float gloss=pow(cosR,16.)*.167+pow(1.-clamp(abs(dot(E,n)),0.,1.),4.)*.079;
  float horizon=.921+.101*n.z-.033*n.x+.049*n.y;
  float ceiling=step(3.082,h)*step(n.z,-.5);
  float backWall=smoothstep(1.48,1.91,h)*smoothstep(-3.62,-1.879,q.y)*(1.-abs(n.z));
  float ao=1.-.216*(1.-smoothstep(.002,.15,h))-.117*backWall;
  float diff=(horizon+.035*grain+.117*ceiling)*ao;
  vec3 energy=tint*(.443+.627*lux.x)+day*.231*sky;
  return base*mix(off,energy,lamp)*diff+lamp*(gloss*.63+day*.029*pane);
}
float w5BenchFoot(vec2 q,vec2 p,float len) {
  vec2 v=max(abs(q-p)-vec2(len,.31),vec2(0.));
  return 1./(1.+dot(v,v)*117.);
}
float w5BenchShade(vec2 p,vec2 diagonal){
  // Contact under the steel cage, with open sky beyond the toe.
  if(p.x>16.4){
    vec2 centre=p.x>28.6?vec2(31.665,-13.367):
      (p.x>22.55?vec2(25.762,-14.246):vec2(19.319,-13.63));
    return w5BenchFoot(p,centre,1.482);
  }
  if(p.x>5.49){
    vec2 east=p.y> -13.?vec2(11.891,-11.718):
      (p.x>10.?vec2(14.608,-16.007):(p.y< -17.?vec2(8.185,-19.313):vec2(7.895,-14.687)));
    return w5BenchFoot(p,east,1.504);
  }
  vec2 d=diagonal.y> -10.46?(diagonal.x>10.55?vec2(12.833,-8.42):vec2(8.256,-9.42)):
    (diagonal.x<7.28?vec2(5.197,-12.522):(diagonal.x>12.55?vec2(15.472,-12.554):vec2(9.376,-11.48)));
  return w5BenchFoot(diagonal,d,1.501);
}
// W5 forecourt. A header goes across the whole tread. The stretcher
// bond resumes on the two landings and on the street side of the steps.
vec3 w5Square(vec3 base,vec3 sampleAt,vec3 n,float id,float day){
  vec3 q=vec3(w5Course(sampleAt.xy),sampleAt.z);
  float up=max(0.,n.z);
  vec2 uv45=vec2(q.x-q.y,q.x+q.y)*.70710678;
  float dist=length(sampleAt-u_diningEye);
  float sky=1.017+.084*up-.069*n.y;
  float under=smoothstep(-13.81,-10.488,q.y);
  float lamp=.312+.151*under+.15*w5Pin(sampleAt);
  // Light spilling over the first treads, near the lamps on the
  // approach to the canteen. Keep the drops between treads dark.
  float apron=smoothstep(16.673,27.066,q.x);
  float edgeLight=smoothstep(-16.723,-12.67,q.y);
  lamp+=.544*apron*edgeLight+.203*(1.-smoothstep(0.,2.88,abs(q.x-25.081)))*edgeLight;
  lamp+=.202*(1.-smoothstep(.26,3.28,abs(q.x-11.62)));
  lamp+=.274*under*(1.-smoothstep(18.552,21.34,q.x))*smoothstep(-1.5,9.7,q.x);
  float ground=q.z+${UPPER};
  float exposure=smoothstep(-3.662,.004,ground);
  vec3 skyTint=mix(vec3(.823,.858,.911),vec3(.992,1.003,1.013),exposure);
  vec3 light=mix(vec3(1.034,1.008,.99)*lamp,skyTint*sky,day);
  if(id==147.){
    bool turn=(base.r>.516 && base.r<.606)||base.r>.695;
    bool pad=base.r>.606;
    bool edge=up<.6;
    vec2 floorPt=turn?uv45:q.xy;
    float h=(.014-ground)/1.026;
    float pitch=h<1.93?.145:.147;
    float level=h<1.93?h/.145:(h<2.93?13.+(h-1.947)/pitch:19.+(h-2.932)/pitch);
    float along=edge && max(abs(n.x),abs(n.y))>.96?(abs(n.x)>.75?q.y:q.x):floorPt.x;
    float width=turn?.345:.297;
    float course=along/.1;
    float v=floorPt.y;
    if(pad){
      width=.272;
      v+=.136*mod(floor(course),2.);
    }else{
      float i=floor(level+.49);
      float corner=(i<5.?3.087:.837)-.34435*i;
      if(i<12.5){
        if(turn)v-=uv45.y>corner-.4?corner:-2.721-.34435*i;
        else v+=.297*i+(uv45.y>corner?12.763:11.42);
      }else if(i<18.5){
        v+=turn?8.043+.34532*(i-13.):18.11+.296*(i-13.);
      }else v+=turn?11.114+.35405*(i-19.):20.643+.25*(i-19.);
    }
    if(edge){
      width=.073;
      v=level*.146;
    }
    vec2 unit=vec2(.1,width);
    vec2 st=vec2(course,v/width);
    vec2 border=abs(fract(st+.5)-.5)*unit;
    float cell=w5Speckle(floor(st));
    float fine=w5Speckle(floor(st*unit*156.));
    float fade=smoothstep(1.35,8.81,dist);
    float px=min(.021,.0008+dist*.0013);
    float gap=min(border.x,border.y);
    float seam=1.-smoothstep(.001-px,.002+px,gap);
    float rim=(1.-smoothstep(.004,.008+px,gap))*(1.-seam);
    float detail=(.061*rim-.448*seam)*(1.-.738*fade)+(.053-.05*fade)*(fine-.5);
    float even=(pad?.904:.955)+(pad?.188:.087)*cell;
    float occlusion=edge?.744+.088*fract(level):1.;
    if(!edge && !pad)occlusion*=1.-.138*smoothstep(width-.083,width,mod(v+.001,width));
    occlusion*=1.-.296*w5BenchShade(q.xy,uv45);
    vec3 pigment=pad?vec3(.698,.698,.687):vec3(.714,.706,.694);
    float turnShade=turn?.944:.996;
    float counter=1.-smoothstep(.02,.66,abs(q.y+10.48));
    return pigment*(even+detail)*occlusion*light*(1.-.311*counter)*turnShade;
  }
  if(id==137.){
    vec2 p=q.x<4.?uv45:q.xy;
    float grain=swell(p*vec2(6.32,279.));
    float age=swell(p*vec2(1.46,4.93));
    float wear=.947+.12*grain-.263*smoothstep(.582,.953,age);
    base=mix(base,vec3(.738,.733,.724),.69*age)*wear*vec3(1.021,1.042,1.085);
  }else if(id==146.){
    if(q.y> -11.001 && q.x<7.716){
      // Worn edge of the rail and darker steel webs on the street side.
      float rim=smoothstep(1.123,1.19,ground);
      base*=vec3(.849,.895,.955)*(.519+.322*rim+.195*up);
    }else base+=vec3(.15,.18,.19)*pow(1.-abs(n.z),2.);
  }else if(id==139.){
    if(q.y> -11.001 && q.x<7.716){
      float runoff=swell(vec2(q.x*21.,q.z*1.24));
      float oxide=.704+.308*runoff+.111*swell(q.xz*67.);
      float toe=smoothstep(-.067,.514,ground);
      float nick=smoothstep(1.13,1.164,ground);
      vec3 steel=mix(vec3(.224,.263,.314),vec3(.289,.316,.354),toe);
      base=mix(steel*oxide,vec3(.668,.696,.741),nick+.22*up);
    }else light*=.526+.168*smoothstep(-3.45,.35,ground);
  }else base*=.864+.236*up;
  return base*light;
}
vec3 w5Service(vec3 base,vec3 q,vec3 n,float id,vec3 E,float day){
  float h=q.z+${UPPER};
  vec3 R=reflect(-E,n);
  float f=pow(1.-min(abs(dot(n,E)),1.),3.);
  float s=abs(n.x)>.51?q.y:q.x;
  vec2 p=abs(n.z)>.8?q.xy:vec2(s,h);
  float grit=swell(p*137.);
  float rough=swell(p*3.1);
  float pool=w5DriveLight(q.xy);
  float deck=w5BayCover(q.xy);
  float sky=(1.-.698*deck)*(.932+.26*n.z-.097*n.y);
  float wash=.301+.726*pool;
  float gate=smoothstep(12.522,14.21,q.y);
  float inset=1.-smoothstep(51.105,52.4,q.x);
  if(id==147.){
    // The removable gratings have a close pitch. Fade out the fine
    // ribs at grazing angles, keeping the actual edge and lifting eyes.
    float slot=step(.584,base.r);
    float across=step(-11.814,q.y)*step(q.y,-11.361)*step(53.291,q.x);
    float phase=mix(q.x-.0195*q.y,q.y+.012*q.x,across);
    float bridge=mix(q.y,q.x,across);
    float blur=smoothstep(1.9,7.61,length(q-u_diningEye)/max(.57,E.z));
    float groove=abs(fract(phase*71.3)-.5);
    float rib=mix(.617,smoothstep(.045,.152,groove),1.-blur);
    float tie=1.-smoothstep(.014,.074,abs(fract(bridge*4.911)-.5));
    base*=.923+(.189*rib-.096*tie-.033)*slot+.057*grit;
    sky=1.-.713*deck+.117*f;
    wash=.51+.594*pool+.188*f;
  }else if(id==141.){
    float runoff=swell(p*vec2(25.91,1.438));
    float joint=1.-smoothstep(.0006,.005,abs(fract(p.y*.55556-.162)-.5));
    float coarse=.929+.077*rough+.029*grit+.043*runoff-.078*joint;
    float soil=1.-smoothstep(.45,.846,h);
    float streak=smoothstep(60.38,61.29,q.x)*smoothstep(1.53,4.816,h);
    float eaves=smoothstep(-3.276,.467,q.y+1.013*(h-2.322));
    float column=1.-smoothstep(59.56,59.87,q.x);
    float dawn=.982-.756*eaves;
    sky=mix(dawn,sky,column);
    float face=step(5.322,h)*step(q.y,-2.093)*step(52.711,q.x);
    float beam=step(4.707,h);
    float lip=step(4.309,h)*step(52.691,q.x)*step(q.y,-2.107);
    float old=smoothstep(60.228,60.962,q.x);
    float film=smoothstep(3.981,4.952,h)*(.418+.79*runoff);
    float splash=(1.-smoothstep(.52,1.204,h))*(.18+.53*rough);
    float beamEnd=step(-2.131,q.y)*step(h,6.029);
    float porch=step(q.y,-2.092)*step(52.66,q.x);
    sky*=1.-.223*beam;
    sky=mix(sky,(.914+.052*face+.023*grit)*(.977+.038*rough),lip);
    if(n.z<-.51)sky*=.637;
    if(n.y<-.68)sky*=1.-.14*old;
    base*=coarse*(1.-.094*soil-.22*streak*runoff-old*(.337*film+.302*splash));
    wash=.11+.724*pool+.49*inset-.089*gate+.139*(1.-gate)*deck;
    float reflected=.235+.223*pool+.114*deck+.136*max(0.,n.y)+.119*beamEnd;
    wash=mix(wash,reflected,max(beam,lip));
    wash+=.081*porch*(1.-face);
  }else if(id==145.){
    float row=h/.096;
    vec2 uv=vec2((s-.027)/.377+mod(floor(row),2.)*.5,row);
    vec2 d=abs(fract(uv)-.5);
    float seam=max(smoothstep(.483,.5,d.x),smoothstep(.457,.496,d.y));
    float tone=.921+.081*swell(floor(uv)*4.911)+.025*grit;
    float rim=1.-smoothstep(3.68,4.47,h);
    float window=smoothstep(-5.73,-5.54,q.y)*(1.-smoothstep(-2.92,-2.728,q.y));
    float sill=step(h,1.515)*smoothstep(.376,1.48,h);
    float shade=window*(.504*sill+.171*smoothstep(2.811,3.047,h));
    float ripple=mod(q.y+6.641,1.703)-.851;
    float lift=smoothstep(.92,4.527,h);
    float light=1./(1.+ripple*ripple*(.151+1.367*lift));
    float cheek=1.-smoothstep(-7.136,-6.748,q.y);
    float blur=smoothstep(4.,14.,length(q-u_diningEye));
    base*=tone*(1.-(.214-.174*blur)*seam);
    sky=(1.079-.581*deck-.257*smoothstep(2.169,4.679,h))*(1.-shade);
    wash=(.871+.144*lift+.192*light-.071*rim-.104*cheek)*(1.-shade);
  }else if(id==136. && q.x<51.94 && q.y< -2.613 && h<3.069){
    // The glass is translucent. The return wall and a strip of pale
    // sky over it reflect differently as the viewer passes the jambs.
    float bar=1.-smoothstep(.296,.338,abs(mod(q.y+5.535,.6725)-.336));
    float lip=smoothstep(2.322,2.759,h+.147*n.z);
    float skyLine=smoothstep(-.15,.025,R.z);
    float roof=smoothstep(.025,.156,R.z);
    float high=1.-smoothstep(-.041,.092,R.z+.061+.067*R.y);
    float top=1.-smoothstep(.851,1.,abs(R.y));
    vec3 late=vec3(.739,.724,.646)*(.802+.202*bar-.431*lip+.181*f);
    vec3 lit=vec3(.607,.641,.663)*(.672+.152*bar+.274*f+.219*skyLine-.316*roof+.175*high-.232*lip);
    return mix(late,lit,day)*(1.+.062*top+.032*(grit-.5));
  }else if(id==146.){
    float shine=pow(max(0.,R.z),4.)+.688*f;
    float joinery=1.-smoothstep(.12,.316,abs(q.x-51.723));
    float pipe=step(4.461,h);
    float slit=gate*(1.-smoothstep(1.227,1.697,abs(h-2.031)));
    float sill=joinery*smoothstep(-5.773,-5.508,q.y)*(1.-smoothstep(-2.874,-2.554,q.y));
    float metal=step(60.35,q.x)*step(q.y,-5.506);
    sky=(.848-.586*deck-.161*pipe+.103*shine+.011*joinery)*(1.-.599*slit);
    sky*=1.-.464*pipe*(1.-smoothstep(-2.023,-.616,q.y));
    sky=mix(sky,.921+.068*shine,metal);
    wash=(.334+.483*pool+.332*inset+.061*joinery+.419*slit)*(1.-.223*pipe)+.136*shine;
    wash*=1.-.237*sill;
    float pipeRow=pipe*step(5.017,h);
    float polished=pow(max(.001,1.-abs(R.z-.325)),5.);
    float transverse=step(.65,abs(n.y));
    sky+=pipeRow*(.125+.194*polished);
    wash+=pipeRow*(.153+.455*polished+.171*transverse+.126*pool);
    base*=.917+.108*grit;
  }else{
    float stain=.831+.112*rough+.047*grit;
    base*=stain;
    wash=.264+.324*pool;
  }
  vec3 noon=vec3(1.,1.006,1.023)*max(.054,sky);
  vec3 late=vec3(1.04,1.022,.955)*max(.059,wash);
  return base*mix(late,noon,day);
}
vec3 w5Surface(vec3 base,vec3 q,vec3 n,float id) {
  vec3 E=normalize(u_diningEye-q+vec3(.00001));
  float f=abs(dot(n,E));
  float day=1.-u_night.x;
  if(q.x>39.123 && q.x<48.5 && q.y> -7.015 && q.y<-.44 && q.z< -2.07 &&
    (id==137. || id==139. || id==140.))return w5Store(base,q,n,id,E,day);
  if(id==140.) {
    float edge=smoothstep(0.,.53,f);
    return mix(vec3(.972,.931,.852),vec3(1.08,1.054,1.018),edge);
  }
  if(id==144.)return vec3(1.,.988,.926);
  if(id==147. && q.x>51.91 && q.y> -12.132 && q.y<15.07 && q.z< -4.12)
    return w5Service(base,q,n,id,E,day);
  if(q.x>52.722 && q.x<52.932 && q.y> -11.985 && q.y<= -7.136 &&
     q.z> -1.597 && q.z<-.328 && (id==141. || id==136. || id==146.))
    return w5Service(base,q,n,id,E,day);
  bool edgeBeam=q.x>52.701 && q.x<60.902 && q.y> -2.232 && q.y< -2.092 && q.z<1.811;
  if((q.z<-.028 || edgeBeam) && q.z> -6.287 && ((q.x>51.415 && q.y> -7.136 && q.y<17.1) ||
      (q.x>46.691 && q.y>.402 && q.y<16.89) || (q.x>59.001 && q.y> -10.011 && q.y<16.67)))
    return w5Service(base,q,n,id,E,day);
  if(q.x> -22.325 && q.x<19.208 && q.z< -1.507 && q.z> -6.20 &&
      q.y> -11.766 && (q.y> -9.942 || q.z> -1.74))
    return w5Lecture(base,q,n,id,E,day);
  // End wall and return of the balcony. One surface both above and
  // below the low deck. The edge rail is backlit by the soffit.
  if(q.x>33.795 && q.x<41.784 && q.y< -9.49 && q.y> -11.99 &&
      q.z> -1.593 && q.z<.84){
    if(id==141. && (q.x<33.977 || q.y< -11.856) && q.z< -.29){
      float face=smoothstep(.84,.998,abs(n.x));
      vec2 p=vec2(mix(q.x,q.y,face),q.z);
      float fleck=swell(p*167.);
      float grain=.907+.071*swell(p*2.86)+.058*swell(p*vec2(21.4,4.3))+.032*fleck;
      float under=smoothstep(-.12,.192,n.z);
      float noon=.731+.247*face+.063*under;
      float late=.281+.683*face+.106*under+.064*smoothstep(-1.27,-.28,q.z);
      return base*grain*mix(vec3(1.016,1.004,.986)*late,vec3(1.024,1.006,.986)*noon,day);
    }
    if(id==146. && (q.x<33.957 || q.y< -11.813 || q.x<34.92 && q.y> -9.752)){
      float edge=.356*pow(1.-f,3.);
      float gain=.531+.205*n.z+.128*smoothstep(-1.,-.27,q.z)+edge;
      return base*mix(vec3(.999,.984,.962)*gain,vec3(.83,.877,.953)*(.716+edge),day);
    }
  }
  // The sill lining continues down over the soffit in front of
  // the flights, and the downpipes rise outside the lining.
  if(q.x>18.32 && q.x<34.91 && q.y< -9.069 && q.y> -9.781 &&
     q.z> -1.599 && q.z<2.954){
    if(q.z<.704 && id==141. && q.y> -9.566){
      float joint=smoothstep(.494,.5,abs(fract((q.x-2.44)/1.009)-.5));
      float streak=.954+.055*swell(q.xz*vec2(41.,3.74))+.041*swell(q.xz*4.7);
      float foot=1.-smoothstep(-1.27,-1.15,q.z);
      float top=1.-smoothstep(.007,.46,.701-q.z);
      float side=smoothstep(22.,28.,q.x);
      float lit=.809+.117*side+.048*smoothstep(30.9,33.9,q.x);
      return base*streak*(1.-.11*joint-.189*foot-.182*top)*
        mix(vec3(1.034,1.016,.993)*lit,vec3(1.054,1.084,1.144),day);
    }
    if(id==146. && (abs(q.x-34.753)<.096 || abs(q.x-26.659)<.095)){
      float rim=.714+.281*pow(abs(n.y),1.28)+.121*max(n.x,0.);
      return base*rim*mix(vec3(1.014,.996,.964),vec3(.917,.971,1.024),day);
    }
  }
  if(q.x> -21.013 && q.x<32.01 && q.y< -11.701 && q.z<.72 && id==141.){
    // Outside face of the south stair. Small pinholes and a single
    // form joint are visible obliquely at 29.567 and 30.600 seconds.
    float dist=length(q-u_diningEye);
    float near=1.-smoothstep(1.7,8.,dist);
    float cloud=swell(q.xz*4.41);
    float pores=w5Speckle(floor(q.xz*168.));
    float grit=1.+(.5+.56*near-.168*day)*(.051*(cloud-.5)+
      .086*near*(pores-.5)+.039*(swell(q.xz*36.)-.5));
    float gap=1.-smoothstep(.006,.019,abs(q.x-26.62));
    float bounce=.93+.137*n.z+.077*smoothstep(22.,27.,q.x);
    float close=1.-smoothstep(-.001,.149,q.z+${UPPER});
    float incline=smoothstep(23.,31.83,q.x);
    float glint=pow(1.-min(1.,f),5.);
    vec3 dusk=vec3(.397,.391,.385)*bounce+vec3(.055,.061,.069)*incline+
      vec3(.312,.323,.361)*glint;
    if(q.x<18.37)dusk*=1.173;
    vec3 noon=vec3(.899,.897,.915)*(.995+.113*n.z);
    return mix(dusk,noon,day)*grit*(1.-(.181-.113*day)*gap-.173*close);
  }
  // The bottom nosing and warning pads extend into the plan of the
  // plaza. Keep the full width of the stair in one lighting space.
  bool foot=q.y> -12.01 && q.x>18.217 && q.x<32.612;
  if(!foot && q.y< -10.017 && q.x<44. && ((id==147. && q.z< -6.04) ||
     (q.z< -4.89 && (id==136. || id==137. || id==139. || id==146.))))
    return w5Square(base,q,n,id,day);
  if(q.x>43.3 && q.x<43.39 && q.y> -9.91 && q.z>-.015 && q.z<15.41 && id==145.){
    // Formwork lines continue above the thin canopy. The wall is
    // primarily sky-lit at noon, with a falloff beneath the canopy.
    float uv=(q.y-1.504)/1.266;
    float seam=1.-smoothstep(.0008,.0039,abs(fract(uv+.5)-.5));
    float joint=1.-smoothstep(.001,.004,abs(fract((q.z-4.29)/3.21+.5)-.5));
    float vein=swell(vec2(q.y*7.,q.z*.48));
    float fiber=swell(vec2(q.y*77.,q.z*3.2));
    float fleck=swell(q.yz*133.);
    float plaster=.891+.117*vein+.065*fiber+.038*fleck-.126*seam-.091*joint;
    float cover=(1.-smoothstep(1.86,2.97,q.y))*(1.-smoothstep(2.95,3.32,q.z));
    vec3 sky=vec3(.914,.951,1.066)*(1.-cover*(.088+.184*smoothstep(.7,3.,q.z)));
    vec3 late=vec3(.204,.221,.267)+vec3(.938,.929,.906)*(.111*cover+1.9*w5Eaves(q));
    return base*plaster*mix(late,sky,day);
  }
  if(q.z< -1.461 && (q.x>32.621 || q.y> -9.725)){
    return w5Apron(base,q,n,id,E,day);
  }
  if((q.x<33.071 || (q.x<43.32 && q.z>2.788)) && q.y< -9.072 && q.z> -6.133) {
    float pool=w5Gallery(q);
    float side=abs(q.y+(foot?10.783:10.70));
    float occl=smoothstep(.622,.964,side);
    float down=smoothstep(1.15,2.94,q.z);
    vec3 r=reflect(-E,n);
    if(q.z>2.88 && n.z<-.7) {
      float rim=1.-smoothstep(1.022,1.315,side);
      float fall=.897+.06*rim+.117*pool;
      return base*mix(vec3(1.,.982,.94)*fall,vec3(.775,.801,.852)*(.89+.21*rim),day);
    }
    if(q.x>18.37 && q.x<31.82 && n.z<-.68 && q.z<-.91 && q.z> -6.072){
      float rim=smoothstep(.596,.913,side);
      float plate=.092+.088*rim+.049*(1.-smoothstep(20.,25.,q.x));
      return base*mix(vec3(plate),vec3(.341,.368,.416)+rim*.097,day);
    }
    if(id==146.){
      if(q.y> -9.581 && q.y< -9.302 && q.z>.668 && q.z<3.062){
        float reflected=pow(1.-min(1.,f),2.);
        float grille=.66+.165*pool+.134*n.z+.08*abs(n.y);
        vec3 warm=vec3(1.069,1.046,.982)*grille;
        return base*mix(warm,vec3(.933,.954,.999),day)+.135*reflected;
      }
      float ceiling=smoothstep(-.42,.54,r.z);
      float gleam=.093*pow(1.-min(1.,f),2.)+.066*pow(abs(r.z),7.);
      float plate=smoothstep(.968,.999,abs(n.x))*(1.-smoothstep(.55,.73,base.r));
      float inside=smoothstep(-11.68,-11.26,q.y);
      float sky=mix(.244,.352,inside);
      float flow=sin(.99*q.x+1.936*q.z);
      float line=pow(max(0.,1.-abs(r.z-.079-.053*flow)),6.);
      float under=1.-smoothstep(.1,.69,abs(n.z));
      float shine=.156*pow(max(0.,dot(r,normalize(vec3(.68,-.03,.7)))),5.);
      float spill=.543+.189*pool+.152*ceiling+.182*n.z;
      float stair=smoothstep(18.49,22.46,q.x);
      float reflectance=mix(.296,sky+.067,stair)+.149*ceiling+.127*pool;
      float view=abs(E.x);
      float strip=1.-.117*under+.12*view;
      float lit=mix(spill,reflectance,plate)*strip;
      vec3 metal=base*mix(vec3(.992,.989,.962)*lit,vec3(.929,.966,1.007)*(.96+.126*ceiling),day);
      float rim=pow(max(0.,r.z),2.)*day*.117;
      float mirror=plate*((.129+.171*pool)*line+shine+rim+.054*day);
      return metal+(gleam+mirror)*vec3(.984,.98,.969);
    }
    float high=1.-smoothstep(.67,2.13,abs(q.z));
    float gain=.661+.212*pool+.16*n.z+.165*down-.043*occl;
    float along=smoothstep(.29,.93,pool);
    if(id==141.){
      float joint=smoothstep(.488,.498,abs(fract((q.x-2.44)/1.009)-.5));
      float board=.947+.056*swell(vec2(q.x*46.,q.z*4.28))-.081*joint;
      float cm=1.-smoothstep(0.,.34,abs(q.z));
      gain=board*(.815+.278*pool+.112*down+.109*n.z-.101*cm);
      if(q.y< -10.7)gain*=.831-.131*(1.-along);
      if(q.x>20.28 && q.z< -.20 && q.y< -11.208)gain*=.739;
    }
    if(id==147.){
      // The angled view sees both the downlight on the tread and
      // the softer bounce on the face. Contact is at the lower edge.
      float contact=smoothstep(.075,.153,mod(-q.z+.003,.1525));
      float upper=1.-smoothstep(20.14,24.81,q.x);
      float end=smoothstep(26.01,27.39,q.x);
      float gradient=.298*upper+.119*end;
      float under=1.068+.071*pool-gradient;
      gain=under*(n.z>.85?1.043-.253*occl:.976-.258*contact-.078*end);
      vec2 p=abs(n.z)>.7?q.xy:vec2(q.z,q.y);
      gain*=.924+.079*swell(p*131.)+.075*swell(p*4.5);
    }
    if(id==136. && base.r>.88)gain=.997;
    if(q.y> -9.54 && q.z> -.018 && q.z<.757 && id==141.){
      float corner=smoothstep(.048,.619,q.z)*smoothstep(.0,.223,.702-q.z);
      float side=.726+.117*corner+.145*pool;
      gain=mix(side,1.046,smoothstep(-9.379,-9.20,q.y));
    }
    if(q.y> -9.29 && q.z>=2.92 && id==141.)gain=1.023;
    vec3 hue=mix(vec3(1.041,1.033,1.019)*gain,vec3(.958,1.004,1.063)*
                   (.894+.16*n.z-.093*occl+.077*high),day);
    if(id==147.)hue=mix(hue,vec3(.949,.959,.974)*(.968-.21*occl),day);
    return base*hue;
  }
  if(w5Outside(q)>.5 && q.z> -.63) {
    // The covered end is illuminated by the last two pairs of
    // gallery cans, then the five cans above the east return.
    float covered=(1.-smoothstep(-9.68,-9.46,q.y))*(1.-smoothstep(42.83,44.09,q.x));
    float lamp=w5Eaves(q)+.269*w5PathLight(q.xy)+covered*(.196+.89*w5Gallery(q));
    vec3 light=normalize(vec3(w5Sunward(),1.));
    float direct=w5Sunlight(q+n*.018)*max(0.,dot(n,light));
    float edge=pow(max(0.,1.-f),3.);
    vec3 r=reflect(-E,n);
    float gloss=pow(max(0.,dot(r,light)),21.);
    float steel=id==146.?1.:.27;
    float sky=smoothstep(-.42,.62,r.z);
    vec3 daylight=base*(vec3(.588,.635,.75)*(.919+.231*n.z)+vec3(.997,.89,.643)*direct);
    float up=smoothstep(.83,.989,n.z);
    float aboveSeat=smoothstep(.50,.59,q.z+.45*step(q.y,-2.925)-.35*step(49.31,q.x)*step(-2.114,q.y));
    float lacquer=up*(.093+.51*edge)*(.175+.825*aboveSeat)*(.85+.15*sky);
    daylight+=vec3(.793,.876,1.)*steel*(.058*sky+.129*edge+lacquer+.411*direct*gloss);
    if(id==146.)daylight*=mix(.827,1.,max(aboveSeat,direct));
    if(id==141. && q.x>51.36 && q.y< -1.86 && q.z>.34){
      vec2 slab=q.xz;
      float grain=.92+.057*swell(slab*91.)+.05*swell(slab*vec2(24.,3.));
      float rim=smoothstep(1.01,1.41,q.z);
      float splash=(1.-smoothstep(.34,.575,q.z))*.21;
      float runoff=rim*pow(swell(slab*vec2(78.,2.4)),3.)*.34;
      float directWall=w5Sunlight(q+n*.019);
      daylight=base*vec3(.984,.976,.969)*(grain-runoff-splash)*
          (.762+.147*n.z+directWall*(.356-.145*n.y));
    }
    if(id==146. && abs(q.x-60.521)<.118 && n.z>.98 && q.y<.424 && q.y> -2.03){
      vec2 r0=fract(q.xy*30.)-.5;
      float flip=mod(dot(floor(q.xy*30.),vec2(1.)),2.)*2.-1.;
      float rib=1.-smoothstep(.04,.22,abs(r0.x-flip*r0.y)+.46*length(r0));
      daylight*=.809+rib*.381;
    }
    if(id==147.){
      vec2 grain=abs(n.y)>.54?q.xz:q.yz;
      float stain=.923+.105*swell(grain*vec2(4.,33.))+.068*swell(grain*212.);
      float facing=.61+.12*n.z-.068*n.x;
      daylight=base*stain*(vec3(.736,.748,.864)*(.924+.084*n.z)+vec3(.729,.592,.299)*w5Sunlight(q)*facing);
    }
    float lampSide=1.+.29*n.z-.32*n.x;
    vec3 late=base*(vec3(.133,.154,.187)+vec3(.921,.874,.836)*lamp*lampSide);
    if(id==147.)late+=base*(.081+.176*w5PathLight(q.xy));
    late+=steel*(lamp*.133+.019)*edge;
    if(id==146.) {
      float green=1.-smoothstep(.50,.62,base.g);
      float pool=lamp*min(1.,2.6*lamp);
      // Foreshortened slats reflect the soffit at grazing angles.
      float grazed=smoothstep(.41,.86,1.-abs(E.z));
      late+=green*vec3(.673,.836,.76)*pool*up*(.335*grazed+.412*edge);
      late*=1.-.23*green*(1.-grazed)*up;
      late+=base*(1.-green)*(.134+.136*covered);
    }
    if(q.z>2.7)late+=base*vec3(.54,.51,.47);
    return mix(late,daylight,day);
  }
  if(id==147.) {
    float z=fract((q.z+.451)/.15);
    float shadow=smoothstep(0.,.25,z)*(1.-.28*smoothstep(.78,1.,z));
    return base*(.864+.099*shadow+.045*day);
  }
  // The stair underside belongs to the forecourt, outside this volume.
  if(q.z< -.64 || q.x< -22.9 || q.x>43.41 || q.y< -11.55)return base;
  vec2 light=w5Volume(q+n*.105);
  float rim=pow(max(0.,1.-f),3.);
  float turn=.985+.025*n.x+.036*n.z-.018*n.y;
  vec3 color=base*turn*w5Lux(light,day);
  if(id==141.) {
    float wall=1.-smoothstep(.5,3.6,q.y);
    color+=vec3(.024,.022,.019)*wall*(1.-.53*day);
    color*=.945+.045*day;
    if(q.y< -1.12)color*=mix(q.y< -7.8?1.161:.863,.968,day);
  }
  if(id==145.) {
    vec2 uv=vec2(abs(n.x)>.6?q.y:q.x,q.z);
    float veneer=.979+.032*swell(vec2(uv.x*88.,q.z*3.))+.02*swell(uv*8.);
    float warm=.57+.43*(1.-smoothstep(.14,3.68,q.y));
    vec3 lift=mix(vec3(.844,.829,.79)*warm,vec3(.935,.952,.939),day);
    color=base*turn*veneer*mix(lift,w5Lux(light,day),.27);
    color+=.054*rim;
  }
  if(id==137. || id==142.) {
    vec2 p=abs(n.z)>.65?q.xy:vec2(abs(n.x)>.65?q.y:q.x,q.z);
    if(id==142.)p=p.yx;
    float knot=swell(p*vec2(3.,12.));
    float figure=swell(vec2(p.x*6.,p.y*212.+2.*knot));
    float grade=.957+.077*figure+.09*(knot-.5);
#ifdef DERIVATIVES
    grade=mix(grade,1.,smoothstep(.012,.036,fwidth(p.y)));
#endif
    color*=grade*vec3(1.,1.019,1.01);
    if(q.z<.428 && q.y< -3.23 && q.x<41.){
      float underside=1.-smoothstep(-.122,.343,q.z);
      float grazing=pow(1.-abs(n.z),2.);
      color*=1.-.18*underside-.198*grazing;
    }
    color+=.043*rim;
  }
  if(id==138. && n.z>.85) {
    color*=vec3(.995,.994,.994);
    color+=vec3(.078,.075,.073)*w5Reflection(q,E,2.95)+.024*rim;
  }
  if(id==139. || id==146.) {
    vec3 r=reflect(-E,n);
    float glint=pow(max(0.,dot(r,normalize(vec3(.24,.67,-.68)))),12.);
    float band=pow(abs(r.z),6.);
    float rough=1.;
    if(id==139.) {
      vec2 a=vec2(q.x+q.y,.51*q.y+q.z);
      float crease=swell(vec2(54.,23.)*a);
      rough=.927+.179*crease+.028*cos(29.*q.x+2.*crease);
    }
    color=color*rough*(.889+.27*band)+vec3(.19,.18,.165)*(glint+.4*rim);
    if(id==139.)color+=vec3(.078,.076,.075)*(1.-.58*day);
  }
  // Skylight and reflected light from the opposite dining area reach
  // the sill and the high wall at the east end of the dark seating.
  float band=smoothstep(-.32,2.65,q.y)*(1.-smoothstep(27.22,27.5,q.x));
  if(band>0.){
    float sill=smoothstep(9.75,10.87,q.y)*smoothstep(.58,.89,q.z)*(1.-smoothstep(2.84,3.02,q.z));
    float wall=smoothstep(26.,27.06,q.x)*abs(n.x);
    float upper=smoothstep(.35,2.98,q.z);
    float facing=smoothstep(-2.9,-.21,u_diningEye.y);
    vec3 ambient=vec3(1.024,.99,.903)*(1.-day)*band*facing;
    color+=ambient*base*(.051*upper+.246*wall+.314*sill);
    if(id==146.)color+=ambient*vec3(.103,.106,.142)*sill;
    if(id==138. && n.z>.85)color+=ambient*base*.166;
    if(id==136. || id==141.)color-=ambient*base*max(0.,light.x-.38)*.40*max(wall,upper);
    color*=mix(vec3(1.),vec3(1.025,1.,.922),(1.-day)*band);
  }
  return color*w5Adapt(q,E,day);
}
`;
