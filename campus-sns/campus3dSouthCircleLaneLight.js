// Rear wall of Circle 1. Sky between the blocks, shadow of the
// canopy and the light leaves of the South 4 entrance on the right.
export const LANE_LIGHT=`
vec4 shelterFinish(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  float sky=smoothstep(-.326,.855,reflect(-v,n).z);
  vec3 tint=vec3(.937,.972,1.052);
  if(id==124.){
    float plate=shopNoise(vec2(p.x*2.921,p.y*.714));
    float rain=shopNoise(vec2(p.x*51.6,p.y*2.37));
    float fold=shopBand(mod(p.x-57.731,.148)-.074,.005,.014);
    float rim=smoothstep(2.516,2.616,p.z);
    float clear=.683+.064*plate+.041*rain+.118*rim-.061*fold+.087*sky;
    tint*=clear*(.838+.184*n.z);
  }else{
    float shadow=1.-smoothstep(.038,.295,p.z);
    float edge=shopBand(abs(p.y+129.926)-2.53,.213,1.726);
    tint*=.686+.159*n.z+.199*sky-.167*shadow-.062*edge;
  }
  return vec4(base.rgb*mix(vec3(.128,.159,.203),tint,day),base.a);
}
vec4 collectionFinish(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  bool west=p.x<65.;
  float s=abs(west?p.x-63.341:p.y+133.058);
  float z=p.z-(west?.128:.138);
  float gloss=smoothstep(-.391,.607,reflect(-v,n).z);
  float streak=shopNoise(vec2(11.81*s,1.075*z));
  float shade=smoothstep(.02,.263,z);
  float brushed=shopNoise(vec2(s*17.4,z*147.3));
  float lit=.614+.133*gloss+.048*brushed+.167*shade+.084*n.z+.046*(streak-.5);
  if(id==123.){
    float group=shopBand(s-.218,.062,.012)+shopBand(s-.37,.061,.011)+shopBand(s-.581,.098,.009);
    float mask=shopBand(z-1.247,.219,.011)+shopBand(z-.668,.116,.009);
    float line=shopBand(mod(z+.011,.032)-.016,.003,.005);
    float hole=shopBand(mod(s,.027)-.0135,.005,.004);
    float distanceFade=1.-smoothstep(.003,.018,fwidth(s));
    lit*=1.-group*mask*mix(.127,.628*line*hole,distanceFade);
  }
  vec3 sun=west?vec3(.858,.835,.821):vec3(1.008,1.,1.021);
  if(west){
    // The two surfaces see different parts of the sky. The cabinet
    // front faces into the shadow of the staircase.
    float panel=1.-smoothstep(.006,.138,-122.441-p.y);
    float beam=shopBand(z-.883,.034,.146);
    lit*=1.-.321*panel-.169*beam*panel;
    sun+=vec3(.008,.045,.081)*(1.-panel);
  }
  vec3 night=west?vec3(.23,.204,.198):vec3(.318,.284,.277);
  return vec4(base.rgb*lit*mix(night,sun,day),base.a);
}
vec4 laneFinish(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  float h=p.z-.311;
  float x=p.x;
  vec3 col=base.rgb;
  if(id==124. && h<.009 && abs(n.z)>.69){
    float grit=shopNoise(p.xy*44.3),stone=shopNoise(p.xy*103.71);
    float spot=shopNoise(p.xy*vec2(1.24,1.76));
    float asphalt=smoothstep(.427,.544,spot);
    float lip=shopBand(p.y+134.537,.214,.054);
    float fleck=.713+.087*asphalt+.343*grit+.298*stone+.138*lip;
    float cover=shopBand(p.y+131.6,.268,2.298)*smoothstep(73.22,74.58,x);
    float occlusion=shopBand(p.y+130.806,.006,.784);
    float light=2.397+.151*(1.-cover)-.621*occlusion;
    float stripe=shopBand(mod(x-73.453+.261,.522)-.261,.049,.012)*shopBand(p.y+132.104,.648,.041);
    stripe*=shopBand(x-72.409,1.685,.076);
    col=mix(col,vec3(.278,.292,.272),stripe*(.776+.188*stone));
    return vec4(col*fleck*mix(vec3(.822,.751,.733),vec3(.91,1.044,1.097)*light,day),base.a);
  }
  float sky=smoothstep(.04,15.,h);
  if(id==108.){
    vec3 d=reflect(-v,n);
    float frost=1.-smoothstep(72.98,73.82,x);
    float l=1.-smoothstep(7.61,8.,h);
    float side=smoothstep(75.905,75.977,x);
    float streak=shopNoise(vec2(x*18.23,h*.294));
    float high=smoothstep(10.2,13.22,h);
    float turn=smoothstep(.061,.255,abs(v.x));
    vec3 tint=mix(vec3(.581,.613,.647),vec3(.446,.481,.56),side);
    tint=mix(tint,mix(vec3(.695,.71,.687),vec3(.691,.714,.691),side),high);
    tint=mix(tint,vec3(.643,.681,.673),l);
    tint+=vec3(.062,.077,.127)*(1.-smoothstep(75.325,75.523,x))*(1.-.342*l);
    tint+=(.078*(streak-.5))*(1.-side);
    tint=mix(tint,mix(vec3(.563,.584,.509),vec3(.479,.532,.543),sky),frost);
    tint+=vec3(.053,.069,.094)*smoothstep(.243,.816,d.z);
    tint-=vec3(.052,.056,.009)*turn;
    float a=mix(.852+.061*side,.921,frost);
    if(v.y>0.)a=.16+.341*frost;
    a*=.456+.544*day;
    tint*=.19+.83*day;
    if(high>.9&&v.y<0.&&v.z<-.012&&x<77.4){
      // Trace through the glazing to the physical lamp, below the ceiling.
      vec2 at=p.xy-v.xy*(14.757-h)/max(.012,-v.z);
      float radius=distance(at,vec2(75.948,-129.265));
      float light=1.-smoothstep(.207,.279,radius);
      a*=1.-.95*light;
      tint+=vec3(.368,.302,.227)*(1.-smoothstep(.218,.467,radius));
    }
    if(base.r>.83)return vec4(tint,1.);
    return vec4(tint*a,a);
  }
  if(col.r>.991&&col.g>.984)return vec4(col,1.);
  vec2 q=abs(n.z)>.72?p.xy:p.xz;
  float paint=shopNoise(q*39.128)-.5;
  float broad=shopNoise(q*vec2(1.7,.63))-.5;
  float fall=1.-smoothstep(3.52,3.574,h);
  float soffit=fall*smoothstep(73.617,74.507,x);
  float depth=smoothstep(80.714,82.22,x);
  float dust=.014*paint+.013*broad;
  float fade=1.-smoothstep(.0,1.206,3.526-h);
  float corner=1.-smoothstep(.013,.972,abs(x-81.473));
  vec3 light=mix(vec3(1.002,1.052,1.056),vec3(.979,1.003,1.019),sky);
  if(id==124.){
    float line=shopBand(h-4.188,.003,.019)+shopBand(h-8.16,.003,.018)
     +shopBand(h-12.174,.004,.016)+shopBand(h-16.568,.004,.017);
    float joint=shopBand(x-70.423,.005,.013)+shopBand(x-73.347,.005,.013)
     +shopBand(x-74.211,.005,.014)+shopBand(x-77.835,.005,.011);
    float mottled=shopNoise(vec2(p.x*52.121,h*1.89));
    float drip=smoothstep(.537,.881,mottled)*(1.-smoothstep(.0,.53,mod(.181-h,4.)));
    float eave=shopBand(h-3.658,.078,.063)*(1.-smoothstep(.023,.12,abs(p.y+132.792)));
    float marks=smoothstep(.56,.951,mottled);
    float gain=.886+.103*sky+dust-.064*line-.069*joint-.019*drip;
    gain-=.146*corner+.105*(1.-smoothstep(.015,.093,h));
    gain-=soffit*(.016+.269*fade)+.081*marks*eave;
    light*=gain;
    if(n.z<-.73)light*=.821;
  }else if(id==125.){
    float shine=smoothstep(-.316,.559,reflect(-v,n).z);
    light*=.654+.189*sky+.213*shine+.066*n.z+dust-.167*soffit;
  }else{
    light*=.903+.131*sky+dust-.066*soffit;
  }
  light*=1.-.17*depth*fall;
  float door=shopBand(min(abs(x-75.91),abs(x-79.835)),.023,1.224);
  float spot=door*shopBand(h-2.061,.023,1.78)*soffit;
  vec3 night=vec3(.113,.14,.217)+vec3(.689,.534,.354)*spot;
  return vec4(col*mix(night,light,day),base.a);
}
`;
