// North elevation, Ishikawadai 1. No photographic textures or cube maps.
// The same metric ray is used for the fixed panels and both moving leaves.
export const I1_BLUE=167/255,I1_PANE=168/255,I1_INOX=169/255,I1_STONE=170/255;
export const ONE_RAY=`
vec3 oneFrame(vec3 p){
  vec2 q=p.xy*vec2(1.,-.9966762)-vec2(53.,-410.5);
  return vec3(dot(q,vec2(.993373,-.114937)),dot(q,vec2(.114937,.993373))-22.3,p.z-27.7);
}
vec4 oneRay(vec3 q,vec3 eye,vec3 n,out float depth){
  vec3 E=vec3(.993373,.114937,0.),N=vec3(.114937,-.993373,0.);
  vec2 r=q.xy-vec2(33.55,.764);
  if(q.z<6.282 && q.y>.736 && abs(length(r)-1.495)<.069){
    // Normals at the ends of each segment preserve highlights over seams.
    n=normalize(E*r.x+N*r.y);
  }
  vec3 ray=reflect(-eye,n);
  depth=dot(ray,N);
  return vec4(q.x,q.z,dot(ray,E),ray.z);
}
`;
export const ONE_VERTEX=`
  if(material>.65345 && material<.66832){
    vec3 one=oneFrame(vec3(p,a_pos.z));
    if(material>.6647){
      v_uv=vec4(one,dot(n.xy,vec2(.114937,-.993373)));
      v_finish.w=1.;
    }else{
      float depth;
      v_uv=oneRay(one,eye,n,depth);
      v_finish.z=depth;
      v_finish.w=0.;
      if(material<.6569){
        // The assembly above the doors is in front of real trusses.
        if(abs(n.z)>.25)v_finish.w=-3.;
        else if(abs(one.x-33.55)<3.96 && one.z>5.54)v_finish.w=-2.;
        else v_finish.w=-1.;
      }
    }
  }
`;
export const ONE_ENV=`
// Coarse opposite elevations projected into the reflected ray. The wing
// of I2 and west end of I3 bound an open, tree-lined gap to the north.
vec3 oneCourt(vec4 uv,float depth,float sun){
  vec3 ray=normalize(vec3(uv.z,depth,uv.w)+.00001);
  vec2 p=uv.xy+ray.xz*(13.66/max(.278,ray.y));
  vec2 ab=vec2(p.x,p.y-2.25);
  float up=smoothstep(-.09,.72,ray.z);
  vec3 sky=mix(vec3(.976,.929,.822),vec3(.386,.655,.872),up);
  float forward=smoothstep(.11,.38,ray.y);
  float wing=step(p.x,31.74)+step(50.9,p.x);
  float roof=mix(25.73,18.27,step(50.9,p.x));
  float occlusion=wing*(1.-smoothstep(roof-.07,roof+.07,ab.y))*forward;
  vec2 panel=fract((ab-vec2(1.5,.68))/vec2(3.63,3.91));
  float windows=smoothstep(.12,.16,panel.x)*(1.-smoothstep(.82,.866,panel.x))*
                smoothstep(.086,.112,panel.y)*(1.-smoothstep(.57,.597,panel.y));
  vec3 wall=mix(vec3(.855,.773,.678),vec3(.267,.346,.416),windows);
  wall*=.75+.25*smoothstep(0.,5.,ab.y);
  vec3 farWall=mix(vec3(.141,.151,.162),vec3(.647,.568,.442),smoothstep(.024,.13,ray.z));
  vec3 light=mix(farWall,sky,smoothstep(.14,.18,ray.z));
  light=mix(light,wall,occlusion);
  float d=min(abs(ab.x-33.26),min(abs(ab.x-37.2),min(abs(ab.x-46.55),abs(ab.x-24.5))));
  float n=.54*threeNoise(ab*1.4)+.29*threeNoise(ab*5.82)+.17*threeNoise(ab*18.32);
  float foliage=length(vec2(d,(ab.y-6.32)*.832));
  float crown=(1.-smoothstep(2.3,3.43,foliage+(n-.54)*3.7))*smoothstep(.19,.356,n);
  float bole=min(abs(d-.106*ab.y),abs(d-.41*(ab.y-2.73)));
  float branch=(1.-smoothstep(.088,.162,bole))*(1.-smoothstep(3.47,6.88,ab.y));
  vec3 tree=mix(vec3(.048,.062,.061),vec3(.364,.406,.183),n*n);
  light=mix(light,tree,max(crown,branch)*forward);
  vec3 road=mix(vec3(.616,.579,.529),vec3(.234,.262,.29),smoothstep(-.53,-.08,ray.z));
  light=mix(road,light,smoothstep(-.082,.017,ray.z));
  vec3 night=vec3(.049,.073,.103)+vec3(.364,.269,.132)*windows*occlusion*step(.49,panel.x);
  return mix(night,light,sun);
}
vec3 oneMetal(vec4 uv,float depth,float day){
  vec3 ray=normalize(vec3(uv.z,depth,uv.w)+.00001);
  vec3 reflected=oneCourt(uv,depth,day);
  float grain=threeNoise(uv.xy*vec2(92.,2.88))-.5;
  float frame=pow(abs(cos(ray.x*16.53+.84)),23.);
  vec3 metal=mix(vec3(.145,.157,.166),vec3(.955,.963,.964),reflected.b);
  metal=.247*metal+.603*reflected+vec3(.263,.235,.201)*frame+.081*grain;
  float ridge=pow(abs(sin(ray.x*5.679)),7.);
  metal*=1.-.295*ridge;
  metal+=vec3(.789,.727,.552)*pow(max(0.,dot(ray,vec3(.829,.469,.301))),39.);
  if(uv.x<28.6)metal=mix(metal,vec3(.641,.633,.608)*(.26+.74*day),.549);
  return metal;
}
vec4 oneDoor(vec4 uv,float depth,float day){
  vec3 ray=normalize(vec3(uv.z,depth,uv.w)+.00001);
  float edge=1.-abs(ray.y);
  vec3 sky=oneCourt(uv,depth,day);
  sky*=.74+.26*smoothstep(3.33,4.1,uv.y);
  float g=.388+.238*edge;
  float fleck=threeNoise(uv.xy*vec2(92.,4.71));
  vec3 glass=vec3(.031,.049,.045)+sky*vec3(.842,.893,.892)+.057*(fleck-.5);
  glass=mix(glass,vec3(.094,.082,.068),.12*(1.-day));
  // Thin, raking reflections on curved glazing under the steel canopy.
  float strip=pow(abs(cos(ray.x*10.94+ray.z*2.32)),39.);
  glass+=vec3(.228,.213,.181)*strip*day;
  float lamps=abs(uv.x-33.55);
  lamps=min(lamps,abs(lamps-1.148));
  vec2 d=vec2(lamps*2.76,(uv.y-6.17)*.827);
  glass+=vec3(.438,.349,.225)*(1.-day)/(1.+dot(d,d));
  float spec=pow(max(0.,dot(ray,vec3(.695,.69,.199))),56.);
  glass+=vec3(1.,.897,.655)*spec*(.84*day+.1);
  return vec4(glass*g,g);
}
`;
export const ONE_FRAGMENT=`
  if(mat>.65345 && mat<.66832){
    float day=1.-u_night.x;
    if(mat>.6647){
      // Fine aggregate, sawn joints and a darker run below each nosing.
      vec2 q=v_uv.xy;
      float z=v_uv.z-2.25;
      bool tread=abs(v_finish.z)>.51;
      vec2 cut=vec2(q.x,tread?q.y:v_uv.z);
      float wet=threeNoise(cut*vec2(6.62,2.1));
      float grain=threeNoise(cut*142.32)-.5;
      float close=1.-smoothstep(16.,52.,v_finish.y);
      float riser=fract(z*6./.98-.046);
      float seam=abs(fract((q.x-33.70)/1.425+.5)-.5);
      float stain=(1.-smoothstep(.001,.013+.031*wet,seam))*(tread?.205:.372);
      float rim=tread?0.:.134*(1.-smoothstep(.006,.14,riser))+.099*smoothstep(.886,.997,riser);
      float soot=1.-stain-rim-.177*(1.-smoothstep(.01,.164,z));
      float tint=.767+.091*wet+grain*.169*close;
      float grit=threeNoise(cut*vec2(41.6,44.3));
      tint+=.073*close*(grit-.5);
      vec3 stone=vec3(.768,.747,.721)*tint*soot;
      stone*=tread?1.182:.879;
      if(!tread){
        float lip=smoothstep(.887,.942,riser);
        stone*=1.-.228*lip;
        stone+=.105*smoothstep(.972,.989,riser);
      }
      float foot=abs(q.x-33.55);
      float post=min(abs(foot-3.28),abs(foot-5.55));
      stone*=.686+.314*smoothstep(.041,.764,length(vec2(post,max(0.,q.y-1.27))));
      stone*=.687+.313*smoothstep(.124,1.34,q.y-.949);
      float drum=abs(length(q-vec2(33.55,.764))-1.495);
      float sign=min(length(q-vec2(31.51,1.098)),length(q-vec2(35.69,1.29)));
      stone*=.69+.31*smoothstep(.018,.328,min(drum,sign));
      float lamp=abs(q.x-33.55);
      lamp=min(lamp,abs(lamp-1.148));
      float glow=1.-smoothstep(.076,3.416,length(vec2(lamp,(q.y-2.016)*.883)));
      stone*=mix(vec3(.215,.227,.28)+vec3(.46,.335,.178)*glow,vec3(.963,.985,1.022),day);
      col=stone*opacity;
    }else if(mat>.66078){
      col=oneMetal(v_uv,v_finish.z,day)*opacity;
    }else if(mat>.6569){
      vec4 door=oneDoor(v_uv,v_finish.z,day);
      opacity=door.a;
      col=door.rgb;
    }else{
      vec3 ray=normalize(vec3(v_uv.z,v_finish.z,v_uv.w)+.00001);
      vec3 refl=oneCourt(v_uv,v_finish.z,day);
      float f=1.-abs(ray.y);
      float w=threeNoise(v_uv.xy*vec2(3.12,.913));
      if(v_finish.w< -2.5){
        opacity=.564+.194*f;
        vec3 glass=mix(vec3(.046,.133,.247),vec3(.411,.688,.899),day);
        col=mix(glass,refl*vec3(.912,1.069,1.127),.534)*opacity;
        col+=(w-.5)*.026;
      }else if(v_finish.w< -1.5){
        if(v_uv.y<10.31)opacity=.256;
        vec3 blue=mix(vec3(.052,.115,.194),vec3(.24,.581,.846),day);
        float top=smoothstep(9.8,29.5,v_uv.y);
        col=opacity*(mix(blue,refl*vec3(.631,.792,1.091),.548+.179*f)+.046*w-.037*top);
      }else{
        float lower=1.-smoothstep(6.28,8.31,v_uv.y);
        float blinds=.94+.06*cos(174.*v_uv.y)*(1.-smoothstep(8.,24.,v_finish.y));
        vec3 pane=mix(col*blinds,refl*vec3(.807,.844,.863),.281+.266*f);
        float drape=.036*(threeNoise(v_uv.xy*vec2(24.,.7))-.5);
        pane+=(drape+.056*w)*day;
        pane*=1.-.389*lower;
        col=pane*opacity;
      }
    }
  }
`;
