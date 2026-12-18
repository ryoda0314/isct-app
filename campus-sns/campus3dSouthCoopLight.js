// The 70.7 mm course repeats on both sides of the entrance. The
// soldier courses use narrow end faces and have their own bed joint.
export const COOP_LIGHT=`
vec3 coopBrick(vec3 p,vec3 n,float soldier){
  float h=p.z-.311;
  float u=abs(n.y)>.55?p.x-98.544:p.y+130.953;
  vec2 b=vec2(u/.205,(h-.006)/.0707);
  float row=mod(floor(b.y),2.);
  b.x=b.x*(1.+row)+.5*row;
  if(soldier>.5)b=vec2(u/.068,h>.988?(h-2.528)/.113:(h-.885)/.071);
  vec2 aa=vec2(.045,.104);
#ifdef DERIVATIVES
  aa=clamp(.44*fwidth(vec2(u,h))*vec2(soldier>.5?14.7:4.88+row*4.88,14.15),.006,1.5);
#endif
  vec2 q=fract(b);
  vec2 edge=min(q,1.-q);
  vec2 gap=vec2(soldier>.5?.052:.019+.017*row,.051);
  vec2 joint=(1.-smoothstep(gap-aa,gap+aa,edge))*min(vec2(1.),2.*gap/aa);
  float grout=max(joint.x,joint.y);
  float bevel=(1.-smoothstep(.033,.12,edge.y))*(1.-smoothstep(.025,.331,aa.y));
  float block=stipple(floor(b)+.723);
  float firedPatch=shopNoise(vec2(u*3.26,h*2.63))-.5;
  float grit=shopNoise(vec2(u*81.,h*143.))-.5;
  vec3 brick=mix(vec3(.428,.285,.245),vec3(.559,.374,.315),block);
  brick+=vec3(.039,-.008,-.028)*(stipple(floor(b)+31.)-.5);
  brick+=.056*firedPatch+.045*grit+.029*bevel*sign(.5-q.y);
  float chalk=1.-smoothstep(.134,2.73,h);
  vec3 jointColor=mix(vec3(.188,.13,.115),vec3(.662,.591,.571),chalk);
  brick=mix(brick,jointColor,grout*(.813-.109*chalk));
  float u0=p.y+124.705;
  float gap1=shopBand(u0-1.225,.002,.015)+shopBand(u0+1.879,.002,.016);
  float gap2=shopBand(u0+5.403,.002,.014)+shopBand(u0-5.10,.002,.014);
  float sill=shopBand(abs(u0)-3.26,.903,.066)*shopBand(h-.896,.003,.082);
  float edgeLight=1.-smoothstep(.009,.151,abs(abs(u0)-.878));
  float wash=shopNoise(vec2(u*39.,h*2.885));
  brick*=1.-.21*sill-.124*edgeLight-.36*(gap1+gap2)-.088*smoothstep(2.192,2.81,h);
  brick*=1.-.16*(1.-smoothstep(.008,.233,h))*(.645+.71*wash);
  return brick;
}

// Glazing looks through to the modelled office. Thin privacy stripes
// begin above the sill of the northern sash. Reflect the avenue, with
// different rays at the two planes of the sliding window.
vec4 coopGlass(vec3 p,vec3 n,vec3 v,vec4 base,float day){
  vec3 d=reflect(-v,n);
  float graz=pow(1.-clamp(abs(dot(n,v)),.0,1.),3.);
  float left=step(p.y,-126.514),north=step(-122.777,p.y);
  float h=p.z-.311;
  vec2 env=p.yz+d.yz*(107.69-p.x)/max(.135,abs(d.x));
  float sky=smoothstep(.05,.72,d.z);
  float tree=shopNoise(env*vec2(.72,.55)+4.1);
  float leaf=shopNoise(env*9.2);
  float sun=smoothstep(.32,.753,tree+.383*(leaf-.5));
  vec3 air=mix(vec3(.328,.336,.294),vec3(.88,.862,.745),sky+.243);
  air+=vec3(.714,.715,.627)*sun*smoothstep(-.072,.351,d.z);
  float rim=shopBand(h-2.42,.01,.099);
  vec3 tint=mix(vec3(.192,.186,.176),air,.65*north+.089);
  float opacity=.153+.338*graz+.105*sky+.498*left+.19*step(2.121,h);
  if(left>.5){
    float screen=step(p.y,-127.965);
    tint=mix(vec3(.093,.102,.114),vec3(.287,.272,.244),screen);
    tint+=.06*sun+.036*leaf-.058*rim+.117*(1.-smoothstep(1.013,1.188,h));
    opacity+=.056*screen;
  }
  float stripe=0.;
  if(north>.5){
    float aa=.073;
#ifdef DERIVATIVES
    aa=clamp(fwidth(h)*32.,.021,.48);
#endif
    stripe=1.-smoothstep(.265-aa,.265+aa,abs(fract((h-.937)*61.7)-.5));
    stripe*=smoothstep(1.086,1.119,h)*(1.-smoothstep(2.147,2.166,h))*smoothstep(-122.143,-122.128,p.y);
    // A band of foliage lies in front of the light building across the
    // avenue. Its angular position changes as the viewer walks past.
    float limb=abs(env.y-2.07-(env.x+127.43)*.891);
    float leaves=shopNoise(env*vec2(34.,21.));
    float crown=tree+.34*(leaf-.5)+.23*(leaves-.5);
    float twig=1.-smoothstep(.02,.069,limb);
    float lit=smoothstep(.362,.592,crown-.182*twig);
    float aperture=smoothstep(-.093,.133,d.z)*smoothstep(-122.218,-121.431,p.y+.733*d.y);
    vec3 reflection=mix(vec3(.347,.326,.227),vec3(1.17,1.112,.996),lit);
    tint=mix(vec3(.418,.369,.286),reflection,aperture);
    tint=mix(tint,vec3(.781,.713,.593),(.86-.48*aperture)*stripe);
    opacity+=.101+.368*stripe+.172*aperture;
    opacity=min(.862,opacity);
  }
  tint*=mix(vec3(.326,.346,.418),vec3(1.),day);
  opacity*=.721+.279*day;
  if(v.x<0.){
    tint=mix(vec3(.508,.472,.421),tint,.214);
    opacity=.135+.407*stripe+.113*left+.257*graz;
  }
  if(base.r>.896){
    vec3 back=mix(vec3(.748,.657,.511),vec3(.114,.099,.088),left);
    return vec4(mix(back,tint,min(.96,opacity)),1.);
  }
  return vec4(tint*opacity,opacity);
}

vec4 coopFinish(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  if(id==108.)return coopGlass(p,n,v,base,day);
  float h=p.z-.311;
  float bay=abs(p.y+124.705);
  float lamp=shopBand(bay-.378,.164,1.754)*shopBand(p.x-98.544,.082,1.385);
  float fromDoor=shopBand(bay,.923,1.663);
  float side=shopBand(p.y+121.445,.86,1.242);
  float low=1.-smoothstep(.06,.309,abs(h));
  vec3 col=base.rgb;
  if(id==123.){
    col=coopBrick(p,n,step(.662,col.r));
    float edge=smoothstep(98.317,98.548,p.x);
    vec3 baked=mix(vec3(.615,.566,.529),vec3(1.,.995,1.031),edge);
    vec3 spot=vec3(.267,.221,.217)+vec3(.667,.54,.342)*lamp*smoothstep(.021,2.799,h);
    spot+=vec3(.173,.157,.127)*(fromDoor+side);
    return vec4(col*mix(spot,baked,day),1.);
  }
  if(col.r>.99&&col.g>.985)return vec4(col,1.);
  vec3 l=vec3(.863,.86,.86);
  float grit=shopNoise((abs(n.z)>.68?p.xy:p.yz)*111.);
  if(p.x>98.561&&p.y> -130.913&&p.y< -129.411&&h<2.351){
    float exterior=smoothstep(98.924,99.331,p.x);
    float curtain=shopBand(p.y+130.046,.214,.06);
    float foot=curtain*(1.-smoothstep(.551,.634,h));
    vec3 light=mix(vec3(.62,.613,.664),vec3(1.012,1.007,1.064),exterior);
    if(n.y>.64)light=vec3(.956,.943,.987);
    float shadow=.593*foot*(1.-smoothstep(98.897,99.35,p.x));
    shadow+=.152*(1.-smoothstep(.0,.12,h))+.126*shopBand(h-1.874,.025,.079);
    float lit=smoothstep(1.871,1.939,h);
    vec3 dim=vec3(.284,.289,.356)+.516*lit+.31*curtain*smoothstep(.218,1.214,h);
    return vec4(col*mix(dim,light,day)*(1.-shadow+.025*(grit-.5)),1.);
  }
  if(p.x<98.317&&h>2.371&&n.z<-.61){
    vec2 grid=abs(fract((p.xy-vec2(96.285,-123.086))/vec2(2.283,2.199))-.5);
    float edge=shopBand(max(grid.x,grid.y)-.5,.001,.003);
    float lamp=shopBand(.5-grid.y,.022,.297)*shopBand(.5-grid.x,.182,.321);
    l=vec3(.799,.752,.697)*(.894-.115*edge+.428*lamp);
  }else if(h>3.658){
    float lip=smoothstep(100.367,100.411,p.x);
    if(n.z<-.6)l=vec3(.789,.719,.713)*(.886+.153*lip+.026*n.x);
    else{
      l=vec3(.974,.956,.978);
      float streak=shopNoise(vec2(p.y*75.,h*4.));
      streak=.61*streak+.39*shopNoise(vec2(p.y*11.5,h*3.));
      float dark=smoothstep(.56,.81,streak)*smoothstep(3.719,3.857,h);
      l*=1.-.498*dark-.144*smoothstep(3.806,3.856,h);
    }
  }else if(h>2.773){
    l=mix(vec3(.934,.901,.864),vec3(.717,.659,.616),smoothstep(2.826,3.683,h));
    l*=h<2.901?1.013:.903;
    l*=1.-.19*lamp*shopBand(h-2.911,.015,.125);
  }else if(p.x<98.3){
    if(id==125.)l=vec3(.889,.864,.761);
    else l=vec3(.871,.806,.659);
    l*=.971+.103*smoothstep(.132,1.85,h)+.045*side;
  }else if(id==125.){
    vec3 d=reflect(-v,n);
    l=vec3(.878,.869,.863)*(.938+.185*d.z+.243*shopBand(d.z-.119,.021,.132));
    l*=1.-.25*shopBand(h-2.515,.007,.081);
  }else if(p.x>98.818){
    l=vec3(.997,.987,1.074);
  }
  vec3 night=vec3(.234,.231,.267)+vec3(.47,.414,.337)*lamp;
  if(p.x<98.477&&h<2.757)night+=vec3(.379,.325,.234);
  col*=.996+.033*(grit-.5)-.078*low;
  if(p.x>98.833&&p.x<99.438&&abs(p.y+123.403)<.34&&h<1.16&&n.z>.295&&n.z<.571){
    vec3 d=reflect(-v,n);
    float bright=shopBand(d.y+.508,.005,.067);
    float sun=(.113+.797*bright)*smoothstep(.203,.491,d.z);
    col=mix(col,vec3(.911,.92,1.032),sun*day);
  }
  return vec4(col*mix(night,l,day),base.a);
}
`;
