// Looking out of the two bronze entrance screens. The two rows of
// trees, the adjoining laboratory and the atrium are in different
// depth planes (09LD4676-lp, 09LD4666-lp). Use the reflected ray
// through the actual panel, including when the leaves slide apart.
export const NINE_WEST=161/255, HOUSE_SOUTH=191/255;

export const SOUTH_PANES=`
float southNoise(vec2 p){
  vec2 f=fract(p); f=f*f*(3.-2.*f);
  vec2 g=floor(p);
  return mix(mix(courtSeed(g),courtSeed(g+vec2(1.,0.)),f.x),
             mix(courtSeed(g+vec2(0.,1.)),courtSeed(g+vec2(1.)),f.x),f.y);
}
vec3 southTree(vec3 sky,vec2 b,vec2 radius,float blur){
  // b.x is centred on the crown, b.y is measured from the foot.
  float sway=b.x-.053*(b.y-4.);
  float limb=abs(abs(sway)-.54*(b.y-.323*radius.y));
  float trunk=(1.-smoothstep(.061,.169+blur,abs(sway)))
       *(1.-smoothstep(.34,.659,b.y/radius.y));
  float forks=(1.-smoothstep(.037,.106+blur,limb))
       *(1.-smoothstep(.694,.81,b.y/radius.y));
  float bark=max(trunk,forks)*step(0.,b.y);
  float shape=length(vec2(b.x/radius.x,(b.y/radius.y-.723)*3.47));
  float clump=southNoise(b*1.394);
  float leaf=southNoise(b*6.715);
  float green=courtSeed(floor(b*23.44));
  float edge=smoothstep(.762,1.148,1.538-shape+clump*.364+leaf*.245+green*.176);
  vec3 foliage=mix(vec3(.061,.114,.072),vec3(.628,.671,.262),leaf*clump);
  return mix(mix(sky,vec3(.12,.102,.069),bark),foliage,edge*(.882+.118*green));
}
vec4 southPane(vec4 uv,float depth,float day,bool house){
  if(depth<.018)return vec4(.017,.018,.022,.09);
  float dist=max(.01,length(vec3(uv.zw,depth)));
  float grazing=1.-clamp(depth/dist,0.,1.);
  vec2 slope=uv.zw/max(.062*dist,depth);
  float blur=.029+.073*grazing+.093*smoothstep(6.,27.,dist);
  bool door=house||(uv.y<3.572 && uv.x<6.351 && uv.x>3.31);
  float setback=house?.046:(door?-.238:-.904);
  vec2 q=uv.xy+slope*(setback+(house?18.44:12.36));
  float speckle=southNoise(q*1.349)+.191*(courtSeed(floor(q*28.18))-.5);
  float backdrop=smoothstep(.99,5.129,q.y+.84*speckle);
  vec3 env=mix(vec3(.177,.217,.108)*(.642+.568*speckle),vec3(1.05,1.19,1.278),backdrop);
  env=mix(env,vec3(.355,.645,.939),smoothstep(3.782,16.39,q.y));
  float windowGlow=0.;
  if(house){
    // South court. The hedge and trunk appear below the high crown.
    vec2 tree=uv.xy+slope*(10.19+setback);
    float bramble=courtSeed(floor(tree*14.));
    float hedge=courtBand(tree.y,.022,.992+.191*bramble,blur)*courtBand(tree.x,15.93,20.79,blur);
    env=mix(env,vec3(.092,.167,.041)*(.806+.648*bramble),hedge);
    env=southTree(env,q-vec2(22.072,0.),vec2(3.82,10.4),blur);
    env=southTree(env,uv.xy+slope*(11.04+setback)-vec2(17.48,0.),vec2(3.71,12.218),blur);
    env=southTree(env,uv.xy+slope*(7.13+setback)-vec2(13.,0.),vec2(3.967,12.404),blur);
    vec2 pad=uv.xy+slope*2.32;
    float pot=courtBand(pad.x,17.286,18.52,.051)*courtBand(pad.y,.115,1.07,.037);
    env=mix(env,vec3(.181,.205,.09)*(.761+.413*speckle),pot);
    // The loss of contrast with increasing distance softens the
    // tree line at roughly eye level, especially in a side light.
    env*=.943-.084*grazing;
    float fascia=smoothstep(3.432,3.579,uv.y+1.077*slope.y);
    env=mix(env,vec3(.649,.537,.405),fascia);
  }else{
    // The straight part of I5 is on the right of the curved drum.
    float wing=courtBand(q.x,10.1,25.74,blur)*courtBand(q.y,-.14,15.751,blur);
    vec2 drag=uv.xy+slope*(setback+22.73);
    float drum=courtBand(drag.x,1.67,10.31,blur)*courtBand(drag.y,-.3,15.748,blur);
    vec2 face=mix(drag,q,wing);
    float floorH=mod(face.y-.478,3.65);
    float sash=courtBand(floorH,.949,2.934,blur)*courtBand(mod(face.x+.1,3.256),.512,2.895,blur);
    float room=courtSeed(floor(face/vec2(2.434,3.65)));
    vec3 glass=mix(vec3(.143,.209,.27),vec3(.562,.614,.606),room);
    vec3 tile=vec3(.796,.663,.58)*(.847+.113*wing+.161*smoothstep(1.,14.,face.y));
    float building=max(drum,wing);
    windowGlow=building*sash*step(.896,room);
    env=mix(env,mix(tile,glass,sash),building);
    vec2 t=uv.xy+slope*(4.04+setback);
    env=southTree(env,t-vec2(14.387,0.),vec2(3.69,9.12),blur);
    env=southTree(env,uv.xy+slope*(10.394+setback)-vec2(-1.03,0.),vec2(2.446,5.813),blur);
    // The portal reveals and transom shade the entrance.
    vec2 reveal=uv.xy+slope*.747;
    if(door)env*=.225+.37*courtBand(reveal.x,3.49,6.112,.04)*(1.-smoothstep(3.18,3.434,reveal.y));
  }
  float road=1.-smoothstep(-.264,.157,q.y);
  env=mix(env,vec3(.221,.216,.204),road);
  vec3 night=env*vec3(.117,.129,.189)+vec3(.728,.54,.35)*windowGlow;
  vec3 rgb=mix(night,env,day)*vec3(.915,.948,.997);
  float a=.064+smoothstep(.35,2.21,depth)*((house?.368:.209)+.245*grazing*grazing);
  a*=.498+.502*day;
  if(!door){
    float arch=courtBand(uv.x,3.301,6.313,.008);
    float blind=1.-arch;
    float r=courtSeed(vec2(floor(uv.x/1.091),floor(uv.y/3.825)));
    float fabric=.932+.068*smoothstep(.014,.026,mod(uv.y,.038));
    vec3 shade=mix(vec3(.381,.483,.421),vec3(.635,.683,.622),r);
    float light=(1.-day)*step(.815,r);
    rgb=mix(rgb,mix(shade*day,vec3(.995,.818,.58),light)*fabric,blind*.49);
    rgb*=.591+.246*blind+.076*r+.189*grazing;
    a=.384+.314*blind+.133*grazing;
    rgb*=.804+.226*blind;
  }
  return vec4(rgb*a,a);
}
`;
