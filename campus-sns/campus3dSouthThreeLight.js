// Aggregate at the end walls, stainless steel, entrance tiles and
// protected windows of South 3. No photography is used as a material.
export const THREE_LIGHT=`
vec4 southThreeFinish(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  p.z+=.1875;
  vec3 col=base.rgb;
  float h=p.z;
  float upper=smoothstep(3.81,9.18,h);
  float face=abs(n.x);
  float fall=1.-clamp(abs(dot(n,v)),0.,1.);
  float rim=fall*fall*fall;
  float apron=shopBand(p.y+178.68,2.938,4.746);
  float inside=smoothstep(54.47,54.692,p.x)*(1.-smoothstep(71.29,71.57,p.x))*apron*(1.-smoothstep(3.21,3.58,h));
  float port=apron*shopBand(p.x-71.512,.19,2.61)*(1.-smoothstep(3.63,4.39,h));
  float shade=smoothstep(71.557,73.342,p.x);
  float night=1.-day;
  vec3 exposure=mix(vec3(.193,.215,.285),vec3(.998,1.,1.019),day);
  exposure*=.811+.129*shade+.132*upper+.066*n.z;
  float light=smoothstep(65.882,71.486,p.x);
  float crown=1.-smoothstep(.38,1.127,abs(abs(p.y+178.688)-2.11));
  float row=1.-smoothstep(.143,1.951,min(abs(p.x-66.785),abs(p.x-69.62)));
  float lampShade=.107*row*(.789+.24*crown);
  vec3 warm=vec3(1.,.983,.926);
  float space=.526+.201*light*day+.128*smoothstep(.03,.634,h)+lampShade;
  float cornice=smoothstep(1.737,2.971,h);
  float corner=shopBand(abs(p.y+178.688)-3.118,.002,.862);
  float ambient=space-.226*cornice*corner-.147*smoothstep(2.973,3.153,h);
  if(abs(n.z)>.7)ambient-=.146*corner+.108;
  float bank=shopBand(p.x-60.029,2.037,3.517);
  float core=1.-smoothstep(62.914,64.959,p.x);
  float liftLight=bank*shopBand(p.y+180.77,.494,2.986);
  float sideLamp=1.-smoothstep(.19,1.439,min(abs(p.x-58.748),abs(p.x-61.71)));
  float room=.684+.074*sideLamp+.079*liftLight;
  room-=.182*smoothstep(2.482,3.16,h)+.139*(1.-smoothstep(.23,.868,h));
  room-=.12*shopBand(p.x-57.196,.013,.533)*shopBand(p.y+180.765,.021,1.091);
  if(abs(n.z)>.729)room-=.098-.062*sideLamp;
  ambient=mix(ambient,room,core);
  if(abs(n.z)>.71&&p.x<65.124&&h>3.105)ambient+=.178;
  exposure=mix(exposure,warm*ambient,inside);
  exposure+=port*(1.-inside)*vec3(.86,.733,.535)*(.109+.427*night);
  if(p.x>64.731&&p.x<73.838&&p.y< -174.421&&p.y> -182.951&&h<4.228){
    float strip=smoothstep(64.944,66.108,p.x)*(1.-smoothstep(70.996,71.38,p.x));
    float wall=shopBand(abs(p.y+178.688)-3.18,.012,.755);
    float entry=smoothstep(70.867,71.675,p.x);
    float side=shopBand(abs(p.y+178.688)-3.517,.18,.637)*entry;
    float soffit=smoothstep(2.991,3.67,h);
    float spot=shopBand(p.x-72.764,.139,1.077)*shopBand(mod(p.y+180.008,2.64)-1.32,.17,.84);
    float extension=shopBand(p.x-71.374,.04,1.276);
    if(n.z<-.54&&h>3.54){
      exposure*=.665+.279*spot;
      exposure+=vec3(.379,.313,.217)*spot*(.263+.65*night);
    }
    if(h>.541&&id!=108.){
      exposure*=1.-.374*side-.352*extension*soffit;
      if(p.x<71.224)exposure+=vec3(.153,.119,.07)*wall*strip*row;
    }
    if(n.z>.58&&h<.367){
      float pool=strip*shopBand(p.y+178.688,1.434,1.532);
      exposure+=vec3(.176,.141,.084)*pool*(.759+.24*day);
    }
  }
  if(p.x<54.415&&p.x>52.985 && p.y< -174.5&&p.y> -181.166&&h<3.29){
    float bounce=shopBand(p.y+177.683,2.35,4.336);
    exposure+=bounce*(vec3(.127,.126,.14)*day+vec3(.185,.154,.11)*night);
    if(id==126.&&p.x<54.23&&p.y> -175.85&&p.y< -175.42&&h>1.174&&h<1.908){
      float u=p.y+175.63;
      float wet=shopNoise(vec2(u*35.,p.z*4.9));
      float dirt=shopNoise(p.yz*112.)+.65*shopNoise(p.yz*32.);
      float spot=shopBand(u,.039,.122)*shopBand(h-1.713,.012,.089);
      float band=1.-smoothstep(1.18,1.752,h);
      float trace=.855*wet+.457*dirt+.304*band+.521*spot;
      col=mix(col,mix(vec3(.722,.474,.234),vec3(.468,.242,.134),wet),smoothstep(1.167,1.577,trace));
    }
    if(id==125.&&p.x>53.391&&p.y< -177.49&&h<.318&&n.z>.861){
      vec2 m=vec2(p.x+p.y,p.x-p.y);
      float checker=shopBand(fract(m.x*43.)-.5,.011,.162)*shopBand(fract(m.y*43.)-.5,.078,.405);
      float shade=.87+.129*smoothstep(53.475,54.003,p.x);
      col=mix(col,vec3(.209,.272,.367),.357)*shade;
      col*=.917+.285*checker+.193*(shopNoise(p.xy*85.)-.5);
    }
  }
  vec2 plane=abs(n.z)>.6?p.xy:vec2(face>.52?p.y:p.x,h);
  if(id==108.){
    vec3 d=reflect(-v,n);
    vec2 q=p.yz+d.yz*(76.035-p.x)/max(.086,abs(d.x));
    float window=1.-smoothstep(.201,.333,max(abs(fract((q.x+163.998)/3.25)-.5),abs(fract((q.y-4.194)/4.011)-.41)));
    float sky=smoothstep(-.08,.55,d.z);
    vec3 other=mix(vec3(.78,.798,.832),vec3(.249,.32,.362),window);
    other=mix(vec3(.449,.439,.411),other,.35+.65*sky);
    if(p.x<54.649&&p.x>54.423&&p.y> -184.55&&p.y< -175.947&&h<3.061){
      float opacity=(.265+.311*rim+.257*sky)*(.77+.23*day);
      if(h<1.63&&p.y< -177.507)opacity*=.685;
      return vec4(opacity*mix(vec3(.144,.157,.184),other,day*.813),opacity);
    }
    if(p.y> -181.84&&p.y< -175.54&&p.x>71.19&&p.x<71.44&&h<3.349){
      float a=(.157+.248*sky+.47*rim)*(.61+.39*day);
      float top=shopBand(q.y-2.81,.093,.267);
      float bench=smoothstep(.621,1.49,h);
      vec3 tint=mix(vec3(.722,.612,.433),other,bench*.68);
      tint+=top*vec3(.276,.233,.167);
      return vec4(a*tint*(.485+.472*day),a);
    }
    float blind=step(.325,col.r)*step(1.38,h);
    float slat=shopBand(fract((h+.697)*28.)-.5,.044,.31);
    col=mix(col,vec3(.543,.528,.467)*(.94+.086*slat),blind*.97);
    col=mix(col,other,.117+.285*rim+.104*sky);
    col*=1.-.184*shopBand(fract((p.y+.18)/1.31)-.507,.006,.081);
    if(p.x>71.28&&p.x<71.84&&h>.861&&h<3.133&&p.y> -186.714&&p.y< -169.951){
      float slats=shopBand(fract((h-.314)*34.)-.5,.031,.378);
      float blade=shopBand(abs(p.y+178.771)-6.111,1.617,1.289);
      float steel=shopBand(abs(p.y+178.766)-3.968,.04,.664);
      vec3 inside=mix(vec3(.22,.251,.27),vec3(.192,.196,.163)*(.871+.263*slats),smoothstep(1.498,1.545,h));
      col=mix(col,inside,.379+.482*blade);
      col*=1.-.484*steel-.18*smoothstep(1.795,3.13,h);
    }
    col*=exposure;
    return vec4(col,1.);
  }
  if(id==123.){
    float grains=shopNoise(plane*181.)-.5;
    float age=shopNoise(plane*vec2(4.1,.638))*.64+shopNoise(plane*vec2(19.03,1.11))*.36;
    float lap=abs(fract((h-.13)/3.277)-.5);
    float joint=shopBand(lap-.472,.001,.007);
    float line=shopBand(fract(plane.x/1.234)-.5,.001,.007);
    col*=.912+.22*grains+.115*age-.217*joint-.142*line;
    col*=.775+.225*smoothstep(.14,.716,h);
    if(p.x>71.42&&p.x<71.56)col*=.842+.146*smoothstep(.747,2.591,mod(h,3.277));
    if(p.x<54.526&&p.x>53.122&&p.y< -170.383&&p.y> -187.221&&h<3.719){
      float chip=shopNoise(plane*102.)-.5;
      float salt=shopNoise(plane*vec2(182.,261.))-.5;
      float damp=1.-smoothstep(-.107,.37,h);
      float granite=.973+.313*chip+.187*salt-.037*grains;
      if(p.x>54.42&&face>.69){
        float expansion=shopBand(h-.33,.003,.009);
        col*=vec3(.99,1.006,1.081)*granite*(1.-.612*expansion-.314*damp);
        col*=1.-.272*shopBand(h-1.122,.012,.085);
      }else{
        float under=smoothstep(53.236,53.494,p.x)*shopBand(p.y+178.754,.895,.447);
        float black=shopNoise(p.yz*vec2(22.03,2.247));
        float lay=smoothstep(53.324,53.477,p.x)*shopBand(p.y+178.785,1.13,.455);
        col*=granite*(1.049-.366*lay-.293*under);
        if(h<.286&&p.y> -177.56&&p.y< -175.417&&p.x<53.267)
          col*=.812+.211*black-.033*damp;
      }
    }
    if(p.x>71.415&&p.x<72.447&&h<3.31&&p.y> -185.944&&p.y< -168.349){
      float gap=shopBand(p.y+178.654,3.424,.491);
      float stain=shopNoise(plane*vec2(11.,1.53));
      col*=1.-.217*gap-.217*stain*smoothstep(2.347,3.114,h);
      if(h<.5&&p.x>72.204){
        col*=vec3(1.528,1.608,1.72)*(.985+.068*grains);
        col*=1.-.272*shopBand(h-.456,.008,.135);
      }
    }
  }else if(id==124.){
    bool wall=abs(n.z)<.51&&p.x<71.44;
    vec2 scale=wall?vec2(.267,.127):vec2(.097,.097);
    vec2 grid=plane/scale;
    if(wall)grid.x+=.5*floor(grid.y);
    vec2 seam=abs(fract(grid+.5)-.5);
    float pot=shopNoise(floor(grid))-.5;
    float uv=min(seam.x,seam.y);
    col*=.908+.089*pot+.051*max(n.z,0.);
    col*=1.-.186*port*(1.-inside);
    if(wall)col*=1.-.13*shopBand(abs(p.x-70.87),.027,.461);
    if(n.z>.7 && p.x<71.3){
      float strip=shopBand(p.y+178.688,1.869,3.163);
      col+=day*strip*.153*smoothstep(68.04,71.379,p.x);
    }
    col*=1.-(wall ? .488 : .205)*shopBand(uv,.011,.028);
    col+=.052*shopBand(uv-.039,.001,.009);
    if(n.z>.62&&p.x>71.29){
      float ramp=smoothstep(-176.241,-175.347,p.y);
      float joint=shopBand(uv,.014,.034);
      vec3 sky=mix(vec3(1.037,1.093,1.16),vec3(.923,.985,1.071),ramp);
      float corner=.134*shopBand(abs(p.y+178.708)-3.808,.048,.722);
      col*=mix(vec3(.842,.874,.929),sky,smoothstep(71.391,72.343,p.x));
      col*=1.-corner-.182*joint*ramp+.077*pot*ramp;
      col+=vec3(.058,.055,.051)*day*(1.-ramp)*rim;
    }
    if(n.z>.59&&p.x>65.05&&p.x<71.29){
      float strip=smoothstep(65.839,69.35,p.x);
      col*=vec3(1.224,1.218,1.145);
      col+=vec3(.086,.072,.062)*strip*day;
    }
  }else if(id==125.){
    vec3 r=reflect(-v,n);
    float band=shopBand(r.z-.039,.011,.163);
    col*=.784+.224*rim+.177*max(r.z,0.)+.158*band+.086*n.z;
    col+=vec3(.18,.19,.206)*pow(min(1.,abs(r.z)),17.);
    if(p.x>71.514&&p.x<72.456&&h<4.093&&p.y> -186.91&&p.y< -167.412){
      float edge=shopBand(abs(p.y+178.699)-4.021,.17,.536);
      float flange=shopBand(p.x-72.381,.016,.16);
      float foot=1.-smoothstep(-.067,.903,h);
      float weather=shopNoise(vec2(p.y*46.,h*4.1))-.5;
      float plate=shopNoise(plane*163.)-.5;
      col*=1.-.152*edge-.126*foot+.135*weather+.121*plate;
      col+=vec3(.055,.087,.114)*flange;
    }
    // Rolled stainless tubes reflect the sky on one edge, the shaded
    // alley on the other. Uprights see the two walls across the lane.
    bool westTube=abs(p.x-53.333)<.036&&p.y> -180.21&&p.y< -175.332;
    bool eastTube=(abs(p.x-74.334)<.039||abs(p.x-72.942)<.039)&&p.y> -176.671&&p.y< -169.268;
    if((westTube||eastTube)&&h<1.413){
      float glassWall=abs(r.x);
      float wall=shopBand(r.x-.363,.05,.412);
      float sky=smoothstep(-.24,.489,r.z);
      float pole=shopBand(r.y+.423,.048,.234);
      float beam=shopBand(r.z-.412,.114,.284);
      float glint=sky*(.218+.23*beam)+.323*wall*sky+.187*pole+.154*glassWall;
      vec3 steel=vec3(.436,.394,.354)+vec3(.588,.65,.718)*glint;
      steel+=vec3(.338,.351,.381)*smoothstep(.23,.742,n.z);
      float dirt=.243*(1.-smoothstep(-.13,.498,h))+.057*shopNoise(p.yz*103.);
      col=mix(col,steel-dirt,.841);
    }
  }else if(id==126.&&col.r>.991&&col.g>.954)return vec4(col,base.a);
  if(port>.2 && p.x>=71.335&&h<.355){
    float x=smoothstep(71.4,74.35,p.x);
    col*=.834+.161*x;
  }
  return vec4(col*exposure,base.a);
}
`;
