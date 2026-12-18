import { outdoorChairs, outdoorTables, planterPose, standPose, storeAngle } from "./campus3dSouthStorePlan.js";
import { wallLight,boardX,boardY } from "./campus3dSouthApproachPlan.js";

const c=Math.cos(storeAngle),s=Math.sin(storeAngle);
const point=([x,y])=>"vec2("+x+","+y+")";
const rotate=angle=>"mat2("+[Math.cos(angle),-Math.sin(angle),Math.sin(angle),Math.cos(angle)].join(",")+")";

// Pavers share the terrain's herringbone stamp. The entry to the covered
// passage catches the sky at both ends. Light from the shop floor and the
// two coves falls off away from their respective sills. The low contact
// shadows are omitted for survey groups which have been edited.
export const STORE_PAVING=`
vec2 southPlanMetres(vec2 v){return mat2(${c},${-s},${s},${c})*v;}
// Speckled, buffed tile. The glaze has a narrow polished reflection and
// a wider diffuse lobe. Occlusion increases towards the wall kickboards.
// Keep it on the local cvs material while the store's light plan is active.
vec3 storeTile(vec3 tile,vec3 xyz,vec2 uv,float reflection,vec4 fittings) {
  vec2 p=southPlanMetres(xyz.xy*u_worldMetres);
  vec2 eye=southPlanMetres(u_eye.xy*u_worldMetres);
  float distanceToEye=length(eye-p);
  float grain=elsiWear(p*145.)-.5;
  float patchy=elsiWear(p*41.)*.56+elsiWear(p*12.)*.44-.5;
  float reflectance=1.-smoothstep(.6,8.,distanceToEye);
  float haze=elsiWear(p*2.1)*.44+elsiWear(p*5.75)*.56-.5;
  float stone=elsiWear(p*vec2(8.,13.)+vec2(1.1,2.3)*haze);
  float shade=1.;
  float wall=min(min(p.y+163.977,98.083-p.x),-150.472-p.y);
  if(p.x>89.716) {
    shade*=.65+.35*smoothstep(-.1,.35,wall);
    shade*=.73+.27*smoothstep(-163.644,-163.273,p.y);
    float carts=1.-smoothstep(.0,.33,length(max(vec2(97.416-p.x,abs(p.y+162.102)-.981),0.)));
    shade*=1.-.43*carts;
    shade*=.824+.176*smoothstep(.01,.467,abs(p.y+163.42));
    float wallSide=min(1.,smoothstep(89.196,90.104,p.x)+smoothstep(-162.33,-162.12,p.y));
    shade*=.73+.27*wallSide;
  }
  float tint=.895+.064*haze+.035*(stone-.5)+reflectance*(.042*grain+.034*patchy);
  vec3 base=tile*tint*vec3(.987,.999,.974)*shade;
  vec2 border=abs(fract(uv*2.)-.5);
  float smoothJoint=1.-.34*smoothstep(.48,.501,max(border.x,border.y));
  float white=reflection*(.16+.065*reflectance)*smoothJoint*(1.-.987*fittings.a);
  white*=.92+.047*grain+.114*patchy;
  vec3 cool=vec3(.957,.979,1.074)*(.036+.141*(1.-reflectance));
  vec3 slate=mix(base,fittings.rgb,(.073+.072*(1.-reflectance))*fittings.a);
  return slate+vec3(.937,.97,1.04)*white+cool*smoothstep(1.,5.,distanceToEye)*.24;
}
float southBlur(vec2 p,float core,float radius){
  return 1.-smoothstep(core,radius,length(p));
}
float southSeatShade(vec2 p){
  vec2 legs=abs(p)-vec2(.222,.244);
  return .23*southBlur(legs,.012,.081)+.224*southBlur(p,.062,.519);
}
float southTableShade(vec2 p) {
  vec2 q=abs(p);
  return .375*southBlur(vec2(max(max(q.x,q.y)-.302,0.),min(q.x,q.y)),.008,.058)
    +.18*southBlur(p,.049,.556);
}
// Orthorectified joints in IMG_0728 (65.67, 66.90): the two frequency
// peaks are about (+7,+7) and (+7,-7) cycles/m. Alternating headers
// span a pair of 100 mm cells. Filter the bevel in the viewing direction.
vec3 southHerring(vec2 q, vec2 delta, float dz) {
  vec2 a=(q-vec2(97.36,-147.796))*mat2(1.,1.,1.,-1.)*7.071068;
  vec2 cell=floor(a);
  float lane=mod(cell.x+cell.y,4.);
  vec2 turn=lane<2.?vec2(1.,0.):vec2(0.,1.);
  cell-=mod(lane,2.)*turn;
  vec2 halfSpan=.5*(1.+turn);
  vec2 edge=halfSpan-abs(a-cell-halfSpan);
  float dist=length(delta);
  float coarse=dist*.0068;
  vec2 size=coarse*(1.+.52*abs(vec2(delta.y+delta.x,delta.y-delta.x))/max(.29,dz));
  size=clamp(size,vec2(.011),vec2(.48));
  vec2 mortar=1.-smoothstep(.021-size,.021+size,edge);
  mortar*=min(vec2(1.),vec2(.052)/size);
  float joint=max(mortar.x,mortar.y);
  float facet=elsiGrain(cell);
  float body=.955+.111*facet;
  float hue=elsiGrain(cell+57.)-.5;
  float shine=1.-smoothstep(.011,.064,min(edge.x,edge.y));
  float stepEdge=dot(sign(a-cell-halfSpan),vec2(.67,.31))*shine;
  return vec3(body+.063*hue-.584*joint+.115*stepEdge,1.-joint,facet);
}
bool southPavingAt(vec3 pt) {
  vec2 q=southPlanMetres(pt.xy*u_worldMetres);
  return (q.x>84.96 && q.x<98.357 && q.y> -137.511 && q.y< -130.784 && abs(pt.z-32.14)<.187) ||
    (q.x>98.309 && q.x<107.723 && q.y> -137.511 && q.y< -118.517 && abs(pt.z-32.168)<.222) ||
    (q.x>73.04 && q.x<103.22 && q.y> -164.49 && q.y< -137.47 && abs(pt.z-31.96)<.31) ||
    (q.x>71.50 && q.x<73.54 && q.y> -165.15 && q.y< -152.94 && abs(pt.z-32.08)<.15) ||
    (q.x>72.295 && q.x<78.16 && q.y> -192.93 && q.y<= -164.39 && abs(pt.z-31.706)<.333) ||
    (q.x>49.99 && q.x<54.52 && q.y> -190.55 && q.y< -155.16 && abs(pt.z-31.59)<.26);
}
// IMG_1392 12.467–13.200. The wide pool of light remains on the grey
// bricks out to the avenue. Fit a single diffuse falloff in plan metres
// across all six views. The light on the asphalt behind the steps is
// separately occluded by the cheek wall.
vec3 avenueLight(vec2 p) {
  vec2 d=p-vec2(95.,-170.617);
  float pool=.16+.777/(1.+dot(d*d,vec2(.01055,.00877)));
  return vec3(1.041,1.027,.951)*pool+vec3(.0,.0,.039)*smoothstep(.67,.87,pool);
}
// The stagger is about half a brick. The visible long courses turn
// slightly away from the workshop wall. Fade the fine joint at grazing
// angles, while keeping the body variation anchored to each stretcher.
float avenueBond(vec2 p,vec3 pt) {
  vec2 axis=vec2(.995396,.095846);
  vec2 v=p-vec2(101.317,-166.751);
  vec2 uv=vec2(dot(v,axis),dot(v,vec2(-axis.y,axis.x)))/vec2(.214,.114);
  uv.x+=.5*mod(floor(uv.y),2.);
  vec2 edge=vec2(.214,.114)*(.5-abs(fract(uv)-.5));
  vec2 delta=(u_eye.xy-pt.xy)*u_worldMetres;
  float dist=length(delta);
  float width=clamp(.00077*dist*max(1.,dist/max(.3,abs(u_eye.z-pt.z))),.0011,.058);
  float gap=min(edge.x,edge.y);
  float mortar=(1.-smoothstep(.0026-width,.0026+width,gap))*min(1.,.0067/width);
  float bevel=1.-smoothstep(.0,.0046+width,gap);
  float facet=elsiGrain(floor(uv))-.5;
  return (.997+.067*facet)*(1.-.319*mortar+.036*bevel*sign(fract(uv.y)-.5));
}
// IMG_1392 15.94 / 17.80 / 18.88: the floodlight strikes the ground
// beyond the north cheek. Compare its height on that ray against the
// sloped edge. This also leaves the service passage in shadow.
vec3 stepPaving(vec3 base,vec3 pigment,vec3 pt,float ink,bool asphalt){
  vec2 p=southPlanMetres(pt.xy*u_worldMetres);
  vec2 d=p-${point(wallLight)};
  float u=clamp(3.574/max(.001,d.y),.0,1.);
  float dist=${wallLight[0]}+d.x*u-95.673;
  float top=max(.514,.204-.579*dist);
  float under=smoothstep(-.053,.049,top-3.622*(1.-u));
  float shadow=under*(1.-smoothstep(-.045,.046,dist));
  float inFlight=1.-smoothstep(95.671,95.975,p.x);
  float side=1.-smoothstep(1.677,2.266,abs(p.y+167.879));
  float lane=smoothstep(88.812,91.522,p.x);
  float occlusion=.577*inFlight*side*lane;
  float grit=elsiWear(p*55.52)-.5;
  float age=elsiWear(p*4.112)-.5;
  vec3 dark=vec3(.087,.095,.109);
  vec2 c=p-vec2(96.764,-166.927);
  float beam=1./(1.+.072*dot(c,c));
  float lamp=(1.-shadow*.959)*beam;
  vec3 daylight,night;
  if(asphalt){
    float film=.78+.334*grit+.171*age;
    float plant=smoothstep(-.19,.38,elsiWear(p*14.79)-.53);
    float moss=southBlur(p-vec2(94.2,-165.89),.083,.639)*plant;
    daylight=vec3(.421,.42,.442)*film*(.639+.405*lane-.366*side*lane);
    daylight=mix(daylight,vec3(.302,.317,.143),moss);
    night=(dark+vec3(.625,.594,.506)*lamp)*film;
  }else{
    float mortar=avenueBond(p,pt);
    float wear=mortar*(1.+grit*.089+age*.074);
    daylight=mix(base,pigment,.352)*vec3(1.164,1.201,1.296)*(1.+.118*grit+.094*age)*mortar;
    night=(dark+vec3(.996,.938,.792)*lamp*.718)*wear;
    float reaching=smoothstep(95.32,96.72,p.x)*(1.-shadow*.96);
    night=mix(night,avenueLight(p)*wear,reaching);
    // Out beyond the two stair cheeks return to the ordinary walkBond
    // finish on the avenue. Its outer edge meets the terrain paving.
    float rim=smoothstep(103.67,108.10,p.x);
    rim=max(rim,smoothstep(103.74,104.57,p.x)*(1.-smoothstep(.0,1.54,min(p.y+169.39,-164.41-p.y))));
    daylight=mix(daylight,base,smoothstep(102.11,104.16,p.x));
    night=mix(night,base,rim);
  }
  vec2 drink=vec2(max(.0,abs(p.x-98.232)-1.116),p.y+169.598);
  night+=vec3(.148,.167,.198)*southBlur(drink,.146,1.721)*mix(1.,.24,smoothstep(95.6,97.,p.x));
  float toe=southBlur(drink,.018,.31)*.426;
  float board=southBlur(vec2(max(.0,abs(p.x-${boardX})-.405),p.y+${-boardY+.076}),.079,.327);
  float fixtures=.562*board+toe+.47*southBlur(p-vec2(96.814,-169.917),.165,.52);
  fixtures+=.47*southBlur(p-vec2(95.651,-164.757),.054,.231);
  fixtures+=.423*southBlur(p-vec2(93.362,-164.693),.044,.227);
  return mix(daylight,night,u_night.x)*(1.-min(.813,fixtures+occlusion));
}
vec3 shopPaving(vec3 color,vec3 pigment,vec3 pt,float group) {
  vec2 q=southPlanMetres(pt.xy*u_worldMetres);
  // Only surveyed paving carries a contact group.
  vec2 eye=southPlanMetres(u_eye.xy*u_worldMetres);
  float view=clamp((u_eye.z-pt.z)/max(.14,length(eye-q)),.0,1.);
  float night=u_night.x,day=1.-night;
  float grain=elsiWear(q*39.)-.5;
  float age=elsiWear(q*2.81)*.64+elsiWear(q*8.6)*.36-.5;
  float back=smoothstep(-150.743,-149.823,q.y)*(1.-smoothstep(-145.934,-145.064,q.y));
  float wear=1.+.124*age+.172*grain;
  float shadow=0.;
  vec3 light=vec3(0.);
  // Preserve the original material variation even under the shadow
  // coverage map. A warm light in the soffit mixes with cool daylight.
  vec3 base=mix(color,pigment,.49*day);
  vec3 reflection=vec3(.117,.123,.143)*day*pow(1.-view,2.);
  vec2 delta=q-eye;
  float rise=max(.02,u_eye.z-pt.z);
  // Herringbone below the external staircase of Circle Building 1.
  // The outer edge sees the sky. Behind the stair the small downlights
  // have much less reach than the fluorescent strips in the store.
  if(group==7. && q.x>=98.309 && q.y> -137.511){
    // A soldier course meets a darker granite strip, then a running
    // bond on the avenue (IMG_0728 8.43 / 9.13 / 9.59).
    if(q.x>103.941){
      bool edge=q.x<104.059,dark=q.x<104.071;
      vec2 a=vec2((q.x-(dark?edge?103.941:104.059:104.071))/(dark?edge?.118:.012:.197),
        (q.y+130.39)/(dark?edge?.071:.197:.0985));
      if(!dark)a.x+=.5*mod(floor(a.y),2.);
      vec2 tile=abs(fract(a)-.5);
      vec2 aa=vec2(.047);
#ifdef DERIVATIVES
      aa=clamp(fwidth(q)*vec2(edge?4.3:2.49,edge?6.8:4.98),vec2(.009),vec2(.49));
#endif
      vec2 mortar=smoothstep(vec2(.485)-aa,vec2(.485)+aa,tile)*min(vec2(1.),.031/aa);
      float noise=elsiGrain(floor(a)+7.26)-.5;
      float fleck=elsiWear(q*133.)-.5;
      float facet=smoothstep(.07,.203,noise);
      float rough=.181*grain+.115*age+.224*fleck;
      float surface=1.+(edge?.133:.081)*noise+(edge?.393:.727)*rough;
      surface*=1.-max((edge?.56:.641)*mortar.x,(edge?.56:.332)*mortar.y);
      vec3 tint=edge?vec3(.82,.737,.754):dark?vec3(.352,.327,.354):vec3(.673,.65,.661);
      if(!dark)tint+=vec3(.018,.019,.02)*facet;
      if(q.x>107.573)tint=vec3(.748,.732,.736);
      return (tint*surface+.356*reflection)*mix(vec3(.244,.251,.29),vec3(1.,1.011,1.044),day);
    }
    vec3 cell=southHerring(q,delta,rise);
    float wall=1.-smoothstep(98.537,99.574,q.x);
    float eave=1.-smoothstep(99.37,102.361,q.x);
    float strip=1.-smoothstep(.021,.776,abs(q.x-98.576));
    float inner=smoothstep(-132.116,-130.83,q.y);
    float shade=(.128*wall+.263*strip+.09*eave)*inner;
    vec2 p=abs(q-vec2(99.063,-130.174));
    shade+=.395*southBlur(max(vec2(0.),p-vec2(.467,.619)),.013,.37);
    vec2 d=q-vec2(99.154,-123.403);
    shade+=.246*southBlur(d,.186,.391);
    shade+=.269*southBlur(vec2(max(.0,abs(d.x)-.153),abs(d.y)-.211),.019,.051);
    shade+=.195*southBlur(q-vec2(98.437,-134.28),.246,.479);
    float door=1.-smoothstep(.35,1.87,length(q-vec2(98.523,-124.705)));
    float glass=1.-smoothstep(.681,2.278,length(q-vec2(98.318,-121.445)));
    shade*=.974+.087*age;
    vec3 clay=mix(vec3(.514,.419,.413),vec3(.752,.617,.618),cell.z);
    vec3 albedo=.166*clay+.195*base+.635*vec3(.792,.731,.733);
    vec3 light=vec3(.225,.228,.261)+vec3(.46,.377,.282)*(door+.452*glass);
    light=mix(light,vec3(1.013,1.048,1.097),day);
    float dark=1.-smoothstep(-134.96,-131.1,q.y);
    albedo*=1.-.081*dark;
    // Shade near the inspection cabinet spills beyond the return of
    // the wall. Match the outer lip to the paving in the approach.
    float porch=smoothstep(-134.638,-133.713,q.y)*(1.-smoothstep(-131.296,-130.8,q.y));
    shade+=.227*porch*(1.-smoothstep(98.309,99.23,q.x));
    float facet=.993+.431*(cell.r-.986)+.017*(cell.z-.5);
    float surface=facet*(1.+.412*(wear-1.));
    return (light*albedo+.362*reflection)*(1.-min(.71,shade))*surface;
  }
  if(group==7. && q.y> -137.511 && q.x<98.357){
    vec3 cell=southHerring(q,delta,rise);
    float under=smoothstep(-135.446,-133.881,q.y);
    float outer=1.-smoothstep(93.031,96.047,q.x);
    float stair=southBlur(vec2(max(0.,abs(q.x-90.317)-2.88),q.y+133.8),.303,.52);
    float shadow=.15*stair+.137*outer*under;
    shadow+=.44*southBlur(q-vec2(90.571,-132.803),.134,.382);
    shadow+=.296*southBlur(q-vec2(93.883,-134.577),.223,.611);
    shadow+=.213*(1.-smoothstep(.02,.491,min(abs(q.x-85.07),abs(q.y+130.807))));
    float spot=southBlur(vec2(mod(q.x-84.791,2.66)-1.33,q.y+131.948),.052,1.341);
    float glow=1.-smoothstep(.12,1.662,length(q-vec2(85.362,-133.187)));
    vec3 roof=mix(vec3(.976,.916,.946),vec3(.621,.401,.296),under);
    vec3 pools=vec3(.831,.669,.532)*(.071+.143*spot+.197*glow);
    vec3 brick=mix(vec3(.285,.206,.197),vec3(.641,.39,.286),cell.z)*.423+.636*base;
    vec3 light=brick*roof*(.46+.54*day)+pools*(1.-.751*day);
    float rough=cell.r+.057*cell.z;
    vec3 lit=(light+.098*reflection)*(1.-shadow)*wear*rough;
    float gate=smoothstep(95.605,98.311,q.x);
    if(gate>0.){
      float porch=smoothstep(-134.638,-133.713,q.y)*(1.-smoothstep(-131.296,-130.8,q.y));
      float arch=1.-smoothstep(-134.96,-131.1,q.y);
      float wall=southBlur(vec2(max(.0,abs(q.x-96.385)-.841),q.y+133.85),.073,.286);
      float pier=southBlur(q-vec2(98.437,-134.28),.246,.479);
      vec3 pale=mix(vec3(.197,.171,.182),vec3(.768,.708,.759),day);
      pale*=1.-.081*arch-.227*porch-.297*wall-.195*pier;
      lit=mix(lit,(pale+.362*reflection)*(.992+.432*(cell.r-.986))*(1.+.415*(wear-1.)),gate);
    }
    return lit;
  }
  // Parking on the South 3 side stands a kerb above the alley.
  // No painted bicycles or silhouettes, just the concrete and contact
  // darkness at the wheels. Two large gaps remain under the windows.
  if(group==9. && q.x<73.54){
    float edge=73.528-q.x;
    float bed=abs(q.x-72.602);
    float row=min(max(abs(q.y+154.026)-.934,0.),
      min(max(abs(q.y+159.393)-.782,0.),max(abs(q.y+163.002)-1.406,0.)));
    float wheel=1.-smoothstep(.01,.32,abs(bed-.53));
    float joints=1.-smoothstep(.002,.014,abs(mod(q.y+153.109,2.057)-.162));
    float parking=(.134+.209*wheel)*(1.-smoothstep(.0,.541,row))*(1.-smoothstep(.64,1.021,bed));
    float rim=1.-smoothstep(.084,.101,edge);
    float wall=1.-smoothstep(71.52,72.243,q.x);
    float glow=southBlur(q-vec2(75.96,-165.885),.42,5.75);
    vec3 stone=base*(wear-.289*joints+.118*age+.208*rim);
    return (stone+glow*night*vec3(.119,.105,.081))*(1.-parking-.29*wall);
  }
  // South 3, east: asphalt comes right up to the pale kerbs. Distinct
  // coarse and fine aggregate, a dark strip of runoff and isolated moss.
  if(q.x>72.295 && q.y<= -164.414){
    float toward=smoothstep(-181.677,-170.313,q.y);
    float edge=q.x-(q.y> -176.643?74.387:q.y< -182.59?74.303:74.781);
    float kerb=(1.-smoothstep(.012,.178,abs(edge))) * (1.-smoothstep(-169.38,-169.16,q.y));
    float shadow=smoothstep(75.467,76.41,q.x);
    float aggregate=elsiWear(q*167.)*.612+elsiWear(q*83.)*.388-.5;
    float grains=elsiGrain(floor(q*169.))-.5;
    float dust=1.+.24*grain+.23*age+.733*aggregate+.507*grains;
    float wet=elsiWear(q*vec2(14.,36.))+.24*age;
    float dirt=kerb*smoothstep(.579,.785,wet);
    float tuft=smoothstep(.752,.842,wet+.42*aggregate)*kerb*kerb;
    vec3 light=vec3(.397,.393,.412)-.064*toward+.041*pow(1.-view,2.);
    vec3 warm=vec3(.145,.154,.185)+vec3(.101,.087,.056)*southBlur(q-vec2(74.701,-178.847),.525,4.008);
    vec3 road=mix(warm,light,day)*dust*(1.-.151*shadow-.128*kerb-.274*dirt);
    road+=vec3(.282,.331,.095)*tuft*(.46+.54*day);
    float blend=smoothstep(76.747,78.077,q.x)*smoothstep(-170.326,-169.821,q.y);
    vec3 service=mix(vec3(.104,.114,.121),vec3(.269,.268,.275),day)*wear;
    road=mix(road,service,blend);
    float end=smoothstep(-167.761,-164.505,q.y)*(1.-smoothstep(75.934,78.143,q.x));
    return mix(road,vec3(.436,.436,.443)*wear*(.288+.712*day),end);
  }
  if(group==8. && q.x<54.52){
    // The west lane of South 3 has running bond at right angles to
    // this wall, with darker joints catching rain near the concrete.
    float a=q.x-53.155;
    float diffuse=.432+.36*day;
    vec3 albedo=mix(color,pigment,diffuse);
    float edge=1.-smoothstep(.012,.315,abs(a));
    float moss=.693*edge*edge*smoothstep(.453,.896,elsiWear(q*26.1)+.192*grain);
    float foot=southBlur(q-vec2(53.205,-177.756),.14,.49);
    float pool=southBlur(q-vec2(54.277,-176.745),.261,3.921);
    float verge=smoothstep(53.12,54.485,q.x);
    if(a<0.){
      vec2 p=(q-vec2(53.155,-180.113))/vec2(.201,.101);
      p.x+=.5*mod(floor(p.y),2.);
      vec2 cell=floor(p);
      vec2 seam=abs(fract(p+.5)-.5);
      vec2 feather=min(vec2(.47),max(vec2(.004),
        (.0018*length(delta))*(vec2(1.)+.74*abs(delta)/rise)/vec2(.201,.101)));
      vec2 joints=1.-smoothstep(vec2(.012,.022)-feather,vec2(.012,.022)+feather,seam);
      joints*=min(vec2(1.),vec2(.026,.044)/feather);
      float joint=max(joints.x,joints.y);
      float firing=elsiGrain(cell)-.5;
      float tint=elsiGrain(cell+23.7)-.5;
      vec3 clay=vec3(.929+.08*tint,.98,1.062-.087*tint);
      float patina=.966+.252*firing+.164*age+.216*grain-.474*joint;
      albedo*=clay*patina;
      albedo+=vec3(.428,.441,.422)*day*pow(1.-view,7.5);
    }else albedo*=.996+.154*grain+.167*age-.256*verge;
    albedo=mix(albedo,albedo*vec3(.565,.711,.392),moss);
    return (albedo+vec3(.144,.119,.078)*pool*night)*(1.-.194*foot-.127*edge);
  }
  // On the far side the pavers end at the column line. A single
  // straight row of headers edges the asphalt alongside both bays.
  if(q.x<76.025){
    float roof=smoothstep(74.856,76.238,q.x);
    float spill=southBlur(q-vec2(75.96,-165.885),.318,3.115);
    float grit=elsiWear(q*93.7)-.5;
    vec3 sun=vec3(.443,.446,.443)*(.99+.229*grit+.264*grain+.21*age);
    vec3 lamps=vec3(.132,.142,.173)+vec3(.173,.152,.092)*spill;
    float edge=1.-smoothstep(.015,.24,max(.0,q.x-73.528));
    float curb=edge*smoothstep(-165.24,-165.04,q.y)*(1.-smoothstep(-153.05,-152.817,q.y));
    return mix(lamps*wear,sun,day)*(1.-.238*roof-.23*curb);
  }
  vec3 clay=southHerring(q,delta,rise);
  if(q.x<78.02 && (q.y< -151.64||q.y> -144.015)){
    float edge=q.x-76.025;
    float border=1.-smoothstep(.096,.101,edge);
    float joint=.204*abs(fract(q.y/.204+.5)-.5);
    float jointMask=smoothstep(.001,.006,min(min(edge,.1-edge),joint));
    float row=.957+.12*elsiWear(vec2(3.,floor(q.y/.204)));
    float body=mix(clay.x,row*mix(1.27,1.,jointMask),border);
    float racks=(smoothstep(-156.757,-156.26,q.y)*(1.-smoothstep(-152.71,-152.41,q.y))+
       smoothstep(-162.552,-161.92,q.y)*(1.-smoothstep(-158.568,-158.112,q.y))+
       smoothstep(-144.057,-143.531,q.y)*(1.-smoothstep(-139.77,-139.086,q.y)));
    float wheels=max(southBlur(vec2(edge-.148,.0),.079,.526),southBlur(vec2(edge-1.15,.0),.041,.528));
    float dim=1.-.345*smoothstep(.036,1.19,edge)-racks*(.071+.182*wheels);
    return (base*dim+.051*border*day)*wear*body;
  }
  if(group==5.){
    float sky=smoothstep(90.75,98.2,q.x)+1.-smoothstep(75.5,81.4,q.x);
    float edge=max(.0,min(q.y+150.39,-145.28-q.y));
    float spill=1.-smoothstep(.23,3.96,q.y+150.453);
    float pool=1.-smoothstep(.0,1.84,abs(edge-.66));
    float door=1.-smoothstep(3.14,5.1,abs(q.x-86.117));
    shadow=.324*(1.-smoothstep(0.,.294,edge));
    shadow+=.116*(1.-smoothstep(.02,1.32,edge));
    shadow+=.361*southBlur(q-vec2(93.754,-150.093),.164,.432);
    shadow+=.329*southBlur(q-vec2(84.971,-145.854),.166,.46);
    shadow+=.373*southBlur(q-vec2(80.346,-145.857),.345,.625);
    shadow+=.39*southBlur(q-vec2(77.503,-145.24),.174,.338);
    shadow+=.28*southBlur(q-vec2(92.297,-150.195),.12,.366);
    shadow+=.36*southBlur(q-vec2(96.857,-150.286),.114,.389);
    shadow+=.32*southBlur(q-vec2(88.811,-150.),.247,.642);
    shadow+=.29*southBlur(q-vec2(83.802,-149.984),.154,.377);
    vec2 stand=abs(q-vec2(83.393,-150.036))/.96;
    shadow+=.677*(1.-smoothstep(.227,.392,max(stand.x,stand.y)));
    light=vec3(1.,.828,.552)*(.091+.096*spill+.082*pool+.047*door)*(.82+.676*night);
    float northWall=smoothstep(-149.92,-145.848,q.y);
    float northLamp=smoothstep(90.25,93.37,q.x)*(1.-smoothstep(96.36,99.28,q.x));
    light+=vec3(.33,.253,.044)*northLamp*northWall;
    light+=day*sky*vec3(.069,.085,.106);
    base=mix(base,color,.57)*mix(vec3(.718,.721,.653),vec3(.639,.662,.635),sky);
    // Rough reflections from the two open ends move with the eye.
    float rim=delta.x>0.?98.286:76.031;
    float extend=abs(rim-q.x)/max(.12,abs(delta.x));
    float reflectedY=q.y+extend*delta.y;
    float bold=1.-smoothstep(.23,4.86,abs(reflectedY+147.877));
    float openEnd=1.-smoothstep(1.642,5.83,rise*extend);
    float stripe=1.-smoothstep(.1,.66,abs(q.y+145.68+delta.y*1.69));
    float glare=bold*openEnd*day;
    reflection=day*(1.-view)*vec3(.043,.05,.094)+
      vec3(.208,.235,.386)*glare*(.719+.349*clay.z+.223*grain)+vec3(.028,.026,.018)*stripe;
    reflection*=.39+.61*clay.y;
    reflection+=day*sky*vec3(.012,.016,.021);
    // The last row of rectangular bricks follows the outside edge.
    if(q.x<76.232){
      float joint=min(76.232-q.x,.104*abs(fract(q.y/.104+.5)-.5));
      float edge=smoothstep(.001,.006,joint);
      clay.x=(.925+.124*elsiWear(vec2(2.,floor(q.y/.104))))*(.618+.382*edge);
      base+=vec3(.101,.043,.013)*day;
    }
  }else{
    float offset=max(.0,q.x-98.24);
    float sills=1.-smoothstep(2.42,2.862,abs(abs(q.y+157.381)-3.239));
    float lightwell=1.-smoothstep(.1,4.71,offset);
    shadow=(.48-.28*sills)*(1.-smoothstep(.012,.35,offset))*(1.-back);
    shadow+=.087*(1.-smoothstep(.22,2.,offset));
    light+=vec3(1.,.823,.58)*lightwell*(.014+.043*sills+.056*back)*(1.+night*2.65);
    light+=vec3(.076,.088,.103)*smoothstep(100.65,104.01,q.x)*day;
    bool parked=group>5.;
    if(parked)group-=5.;
    if(parked && q.y> -150.04){
      // A narrow, mostly shaded passage between the two bicycle rows.
      // Offset the contact patches below each hub from the central aisle.
      float left=abs(q.x-99.633);
      float right=abs(q.x-102.57);
      float lx=1.-smoothstep(.051,.461,abs(left-.537));
      float rx=1.-smoothstep(.051,.477,abs(right-.534));
      float ly=smoothstep(-146.03,-145.49,q.y);
      float ry=smoothstep(-146.66,-146.06,q.y);
      float wait=ly*(.165*(1.-smoothstep(.53,1.267,left))+.183*lx);
      wait+=ry*(.206*(1.-smoothstep(.473,1.28,right))+.177*rx);
      shadow+=wait+.266*southBlur(q-vec2(99.755,-137.82),.24,.395);
      shadow+=.31*southBlur(vec2(abs(q.x-101.463),max(.0,abs(q.y+147.729)-.373)),.081,.32);
      float joint=smoothstep(-146.3,-144.694,q.y);
      base*=mix(vec3(1.),vec3(.906,.809,.798),joint);
      reflection*=1.-.66*joint;
    }
    if(group==2.||group==4.){
      shadow+=${outdoorChairs.map(p=>"southSeatShade("+rotate(p[2])+"*(q-"+point(p)+"))").join("+")};
      shadow+=${outdoorTables.map(p=>"southTableShade("+rotate(p[2])+"*(q-"+point(p)+"))").join("+")};
    }
    if(group>2.){
      vec2 bed=q-${point(planterPose)};
      shadow+=.41*southBlur(bed,.797,1.021)+.18*southBlur(bed,.782,1.689);
      vec2 stand=q-${point(standPose)};
      shadow+=.37*southBlur(stand,.25,.495);
      light+=vec3(.896,.764,.441)*southBlur(stand,.192,1.57)*(.032+.21*night);
    }
  }
  // Reflected light continues a few courses past the joint between
  // the grey walk and the red clay. Keep the foreground furniture shadows.
  if(night>.001 && q.y< -160.94 && q.x>98.19){
    float reach=1.-smoothstep(-164.44,-160.94,q.y);
    light+=vec3(.237,.226,.202)*night*reach;
  }
  return ((base+light)*wear*clay.x+reflection*(.72+.47*age))*(1.-min(.777,shadow));
}`;
