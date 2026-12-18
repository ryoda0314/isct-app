// Local light on the exterior and a simplified projection of the two
// overhead doors. References: IMG_1392 1.72, 4.82, 7.53 and 11.94.
import { posts,gates,shopfront,clearRows } from "./campus3dSouthWorkshopPlan.js";
const mid=posts[2],centres=gates.map(([a,b])=>(a+b)*.5);
export const SOUTH_WORKSHOP=`
// Looking from the opposite lobby. Local height in this lane is
// roughly 1.2 m above the east shop floor. Sheltered, with little sky.
vec4 serviceSideLight(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  p.z+=1.3875;
  vec3 c=base.rgb;
  float lit=shopBand(p.y+178.687,1.36,4.327);
  float sky=smoothstep(1.73,4.923,p.z);
  float rim=pow(max(.0,1.-abs(dot(v,n))),3.);
  vec3 dayTint=vec3(.773,.805,.852)*(.839+.245*sky+.106*n.z+.062*abs(n.x));
  vec3 nightTint=vec3(.139,.16,.226)+vec3(.184,.163,.121)*lit;
  if(id==108.){
    vec3 d=reflect(-v,n);
    vec2 q=p.yz+d.yz*(p.x-71.35)/max(.047,abs(d.x));
    float entry=shopBand(q.x+178.688,3.062,3.123)*shopBand(q.y-2.95,1.436,1.502);
    float mullion=shopBand(fract((q.x+178.688)/1.03+.5)-.5,.016,.063);
    float blind=shopBand(fract((p.z-.07)*23.)-.49,.12,.315);
    c*=.863+.138*blind;
    vec3 other=mix(vec3(.777,.798,.831),vec3(.431,.351,.226),entry*(1.-mullion));
    c=mix(c,other,.181+.365*rim);
    c+=vec3(.073,.061,.046)*(1.-day)*entry;
    return vec4(c*mix(nightTint*1.18,dayTint,day),1.);
  }
  if(id==123.){
    vec2 uv=abs(n.z)>.77?p.xy:p.yz;
    float grains=shopNoise(uv*98.)-.5;
    float stain=shopNoise(uv*vec2(5.3,1.531));
    float age=1.-smoothstep(1.32,2.158,p.z);
    c*=.966+.145*grains-(.057+.376*age)*stain;
    c*=1.-.216*shopBand(p.z-2.544,.023,.196)*step(77.065,p.x);
    c*=1.-.276*shopBand(p.z-1.283,.073,.218);
  }
  if(id==125.)c+=vec3(.133)*rim+.069*max(0.,n.z);
  if(p.x>77.015) c*=1.-.41*(1.-smoothstep(1.761,2.368,p.z));
  return vec4(c*mix(nightTint,dayTint,day),base.a);
}
float workshopProjection(vec3 p){
  if(p.x<=${shopfront}||p.x>102.7||p.y< -183.8||p.y> -174.218)return 0.;
  float centre=p.y<${mid}?${centres[1]}:${centres[0]};
  float f=(${shopfront}-98.46)/(p.x-98.46);
  vec2 q=vec2((p.y-centre)*f,mix(4.161,p.z,f));
  float u=abs(q.x);
  float fall=1.-smoothstep(1.646,1.75,u);
  float spread=.014+.039*(p.x-${shopfront});
  float mullion=shopBand(u-.566,.006,.039+spread);
  float z=abs(fract((q.y-.075)*(${clearRows}./4.112)+.5)-.5);
  float hbar=1.-smoothstep(.049,.117+spread*2.,z);
  return (1.-.352*mullion)*(1.-.668*hbar)*fall;
}
vec4 workshopMaterial(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  p.z+=1.3875;
  vec3 col=base.rgb;
  float h=p.z;
  float up=max(0.,n.z);
  float top=smoothstep(3.386,4.963,h);
  float inside=smoothstep(-184.65,-181.859,p.y);
  float along=p.y<${mid}?${centres[1]}:${centres[0]};
  float nearer=1.-smoothstep(1.585,2.227,abs(p.y-along));
  float coverage=nearer*(1.-smoothstep(-175.086,-174.536,p.y));
  float glassLeft=p.x-${shopfront};
  float glow=coverage*(1.-smoothstep(.142,2.86,glassLeft));
  float lamp=shopBand(p.y+173.55,.593,2.476);
  float fres=1.-clamp(abs(dot(v,n)),0.,1.);
  float glare=fres*fres*fres;
  vec3 warm=vec3(1.,.97,.856);
  vec3 dusk=vec3(.169,.187,.258);
  vec3 exposure=mix(vec3(.971,.964,.939),vec3(1.03,1.01,.947),inside);
  if(id==108. || (id==125.&&col.b-col.r>.114)){
    vec3 r=reflect(-v,n);
    vec2 q=p.yz+r.yz*((106.42-p.x)/max(.09,r.x));
    float leaf=shopNoise(q*1.2)*.49+shopNoise(q*4.3)*.286+shopNoise(q*16.2)*.224;
    float sky=smoothstep(-.11,.67,r.z);
    float canopy=smoothstep(.312,.727,leaf)*smoothstep(2.883,5.486,q.y);
    float tree=shopBand(mod(q.x+158.46,8.09)-4.,.094,.329);
    vec3 colour=mix(vec3(.564,.576,.557),vec3(.92,.957,.998),sky);
    colour=mix(colour,vec3(.165,.211,.127)+.24*leaf,canopy);
    colour=mix(colour,vec3(.282,.241,.174),tree*(1.-canopy));
    if(id==108.){
      float upper=smoothstep(2.1,3.434,h);
      float a=(.074+.172*sky+.152*upper+.459*glare)*(.49+.51*day);
      vec3 tint=mix(vec3(.531,.489,.394),colour,.814);
      return vec4(tint*(.572+.428*day)*a,a);
    }
    float obscure=step(.48,col.r);
    vec3 backing=mix(vec3(.162,.17,.152),vec3(.307,.294,.263),obscure);
    float side=shopNoise(vec2(floor((p.y+170.8)*1.06),floor(h*.5)));
    float edge=smoothstep(.12,.315,abs(fract(p.y*1.061)-.5));
    vec3 film=mix(backing,colour,.389+.135*glare+.145*side-.076*edge);
    film+=obscure*vec3(.183,.177,.171)*(.39+.61*shopNoise(vec2(p.y*1.236,h*.78)));
    return vec4(film*mix(dusk,exposure,day),base.a);
  }
  if(id==123.){
    float closeUp=smoothstep(90.5,96.,p.x);
    float hood=1.-.09*smoothstep(3.84,4.45,h);
    float bay=smoothstep(-187.334,-180.653,p.y);
    float ao=.791+.209*smoothstep(.096,.442,h);
    if(n.z>.7 && h<.081){
      vec2 uv=abs(fract(p.xy/1.8+.5)-.5);
      float line=1.-smoothstep(.001,.004,min(uv.x,uv.y));
      float d=shopNoise(p.xy*.981);
      ao=.933+.056*d-.041*line;
      ao-=.172*shopBand(p.y+176.696,.201,.484)*shopBand(p.x-94.526,.583,1.138);
      ao-=.167*shopBand(p.y+175.304,.201,.484)*shopBand(p.x-94.569,.62,1.071);
      ao-=.183*shopBand(p.y+180.17,.623,1.074)*shopBand(p.x-96.394,.531,1.04);
    }
    if(col.r>.991&&col.g>.991)return vec4(1.29,1.26,1.173,base.a);
    float under=.856+.111*up+.087*max(0.,n.x)+.043*max(0.,n.y);
    vec3 after=mix(vec3(.516,.521,.549),vec3(1.19,1.154,1.071),bay*(.891+.109*closeUp));
    vec3 noon=vec3(1.007,.972,.873)*(.784+.191*bay);
    return vec4(col*ao*hood*under*mix(after,noon,day),base.a);
  }
  // A projecting pier cannot receive light through the adjacent sash.
  // The sloping lines stop at the arris, as in the clips at 1.72–7.53.
  bool reveal=id==124. && p.x<100.802 && (up>.53||abs(n.y)>.64) && h<4.223 && col.r>.669;
  float shadow=reveal?workshopProjection(p):0.;
  float jamb=1.-smoothstep(.047,.834,glassLeft);
  float eave=1.-smoothstep(4.45,4.674,h);
  float recess=1.-smoothstep(100.352,100.831,p.x);
  float ao=.881+.119*smoothstep(.04,.662,h);
  float shade=.809+.162*up+.113*max(n.x,0.)+.077*max(n.y,0.);
  shade*=1.-eave*(.098*recess+.236*smoothstep(3.098,4.603,h));
  vec3 lamps=dusk+.176*inside+.362*lamp+vec3(.56,.526,.452)*glow*(.571+.429*jamb);
  if(id==124.){
    vec2 uv=abs(n.x)>.683?p.yz:(abs(n.y)>.701?p.xz:p.xy);
    float coarse=shopNoise(uv*vec2(4.384,1.164))-.5;
    float grain=shopNoise(uv*91.)-.5;
    float narrow=shopNoise(uv*vec2(33.3,3.81))-.5;
    float stain=.68*coarse+.32*narrow;
    if(col.r<.69){
      // Bolt holes and water marks on the fair-faced piers.
      vec2 form=vec2(mod(uv.x+.108,.472)-.236,mod(h-.077,.756)-.378);
      float nick=1.-smoothstep(.009,.026,length(form));
      float wash=1.-smoothstep(.007,.537,h);
      shade*=.851+.196*stain+.072*grain-.245*wash-.126*nick;
      lamps=mix(lamps,vec3(.45,.455,.526),inside*.875);
    }else{
      shade*=1.012+.07*stain+.039*grain;
      if(top>.671&&n.x>.78)shade+=.031;
      if(p.y> -172.656&&p.x<100.59)lamps+=vec3(.283,.279,.316);
    }
    if(reveal){
      shade+=.204*shadow-.132*glow*(1.-shadow)*recess;
      lamps+=warm*(.418*shadow-.099*glow);
    }
  }
  if(id==125.){
    float spec=pow(max(.001,dot(normalize(vec3(.57,-.14,.797)),reflect(-v,n))),16.);
    shade+=.13*glare+.196*spec;
    shade*=.975+.05*shopNoise(vec2(p.y*3.6,h*63.1));
    if(p.x>101.)shade*=.883+.231*max(.0,dot(n,vec3(.52,.37,.76)));
    lamps*=1.-.309*coverage;
    if(p.y> -172.651)lamps+=vec3(.164,.171,.201);
  }
  if(id==126.&&length(p.yz-vec2(-172.518,1.197))<.076&&col.g>.7)
    return vec4(mix(vec3(.996,.187,.093),vec3(.732,1.049,.711),day),base.a);
  if(id==126.&&p.y> -172.605)lamps+=vec3(.244,.239,.284);
  if(id==126.&&p.x<100.05&&abs(n.y)>.81&&h>2.336&&h<2.99&&col.r>.88)
    lamps+=vec3(.347,.327,.277);
  return vec4(col*ao*shade*mix(lamps,exposure,day),base.a);
}
`;
