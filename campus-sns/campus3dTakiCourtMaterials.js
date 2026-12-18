// Sunken courtyard finishes. Local distances, including the origin shift
// to plazaPoint, are in metres. No cubemap, camera frames or baked image.
export const COURT_VERTEX=`
  if(material>.2295 && material<.249) {
    vec3 q=plazaPoint(vec3(p.x,-p.y*.9966762,a_pos.z));
    v_uv=vec4(q,dot(eye,n));
    v_finish.w=1.;
    if(material>.233 && material<.237) {
      vec3 view=plazaPoint(vec3(u_metalEye.x*u_metalEye.w,-u_metalEye.y*u_metalEye.w*.9966762,u_metalEye.z));
      vec2 toEye=view.xy-q.xy;
      v_uv.w=toEye.x/min(-.08,toEye.y-.5014*toEye.x);
    }
    if(material>.237 && material<.241 || material>.245) {
      v_uv.w=dot(n,vec3(.303,-.562,.77));
    }
    if(material<.233) {
      vec3 view=plazaPoint(vec3(u_metalEye.x*u_metalEye.w,-u_metalEye.y*u_metalEye.w*.9966762,u_metalEye.z));
      v_finish.yz=view.xy-q.xy;
      v_uv.w=view.z-q.z;
      v_finish.w=0.;
    }
  }
`;

export const COURT_FUNCTIONS=`
float alongWell(vec3 p){
  return abs(fract((p.x+4.479)/1.538+.5)-.5)*1.719;
}
// Discontinuous clips at the end of each landing are projected into the
// glass, using the actual pitches. The post-and-beam frame stays separate.
float rampImage(vec3 p,vec3 ray,float lo,float hi,float base,float slope){
  float a=ray.z-slope*ray.x;
  if(a>=-.001)return 1000.;
  float t=(base+(p.x-lo)*slope-p.z)/a;
  float x=p.x+ray.x*t;
  return t>.001 && x>=lo && x<hi?t:1000.;
}
vec3 reflectedWell(vec3 q,vec3 r){
  vec3 sky=mix(vec3(.819,.839,.837),vec3(.386,.62,.83),smoothstep(.0,.63,r.z));
  float side=r.y-.5014*r.x;
  float wall=side>.005?(48.23+.5014*q.x-q.y)/side:1000.;
  float lib=r.x<-.001?(-7.86-q.x)/r.x:1000.;
  float d=min(rampImage(q,r,-7.86,5.156,-7.98,0.),rampImage(q,r,5.156,9.149,-7.99,.43828));
  d=min(d,rampImage(q,r,9.149,10.876,-6.25,0.));
  d=min(d,rampImage(q,r,10.876,14.857,-6.25,.43958));
  d=min(d,rampImage(q,r,14.857,20.281,-4.5,0.));
  d=min(d,rampImage(q,r,20.281,27.692,-4.5,.60045));
  vec3 hit=q+r*min(min(lib,wall),d);
  if(hit.z>0. || hit.x>27.7)return sky;
  if(d<min(wall,lib)){
    float tread=step(5.156,hit.x)*(1.-step(9.149,hit.x))+step(10.876,hit.x)*(1.-step(14.857,hit.x))+step(20.281,hit.x);
    float u=mix((hit.x-5.156)/.363,(hit.x-10.876)/.362,step(10.,hit.x));
    if(hit.x>20.281)u=(hit.x-20.281)/.2745;
    vec2 uv=vec2(hit.x/.14,u);
    vec2 pixel=vec2(.071,.018);
#ifdef DERIVATIVES
    // Reflected floor planks at the horizon cover fractions of a pixel.
    // Integrate their edges and risers so they do not alias into bands.
    pixel=clamp(fwidth(uv),vec2(.041),vec2(5.));
#endif
    float s=joints(uv+vec2(0.,.19),pixel,.39).y;
    float gap=joints(uv,pixel,.037).x;
    float grain=.071*(stipple(vec2(floor(uv.x),floor(hit.y*.43)))-.5);
    grain*=1.-smoothstep(.27,1.1,pixel.x);
    vec3 deck=vec3(.527,.464,.393)*(1.-.277*s*tread-.454*gap+grain);
    return deck;
  }
  if(lib<wall){
    float mull=1.-smoothstep(.008,.042,abs(fract((hit.y-27.83)/1.171)-.5));
    return vec3(.546,.572,.561)*(1.-.48*mull);
  }
  float h=-8.+.89+1.75*clamp((hit.x-5.156)/3.993,0.,1.)+
    1.75*clamp((hit.x-10.876)/3.981,0.,1.)+4.45*clamp((hit.x-20.281)/7.411,0.,1.);
  float rail=(1.-smoothstep(.011,.043,abs(h-hit.z)))*step(5.156,hit.x);
  float bridge=(1.-smoothstep(.19,.34,abs(hit.x-.11-q.x*.047)))*step(-1.28,hit.z);
  float mark=1.-smoothstep(.004,.025,abs(fract(.57*hit.x)-.5));
  return vec3(.793,.791,.766)*(.98-.041*mark-.32*bridge-.514*rail);
}
vec4 glassWell(vec3 p,vec3 delta,float night) {
  vec3 N=normalize(vec3(-.8405,1.,0.));
  vec3 view=normalize(delta+vec3(.00001)),r=reflect(-view,N);
  float front=dot(view,N);
  float glancing=pow(1.-abs(front),3.);
  if(front>0.) {
    vec3 mirror=reflectedWell(p,r);
    float high=smoothstep(-5.49,-5.29,p.z)+smoothstep(4.78,5.13,p.x);
    float a=mix(.221,.786,min(1.,high));
    a=mix(a,.123,night)+.223*glancing;
    return vec4(mix(mirror,vec3(.122,.135,.154),night),a);
  }
  // From the steps: subdued reflections of the parallel rows of lamps.
  vec3 at=p+r*(max(.0,-1.157-p.z)/max(.032,r.z));
  float s=(at.x+.8405*(at.y-35.19))*.76554;
  float t=(at.y-35.19-.8405*at.x)*.76554;
  float h=t< -2.8?4.498:1.258;
  vec2 offset=vec2((fract((s-.19+h*.8405)/2.081+.028)-.5)*2.081,t+h);
  float valid=smoothstep(.11,.26,r.z)*(1.-smoothstep(14.15,14.6,at.x))*step(0.,at.x);
  float glow=exp(-6.4*dot(offset,offset))*valid;
  float lens=exp(-138.*dot(offset,offset))*valid;
  // Opposite the stair is the light gallery: slab edge, silver balusters
  // and white columns reflected across the well.
  vec3 rear=p+r*min(16.,7.05/max(.045,-dot(r,N)));
  float y=rear.z+4.5;
  float rail=(1.-smoothstep(.98,1.04,abs(y)))*step(0.,y);
  float post=1.-smoothstep(.01,.034,abs(fract(rear.x*.851)-.5));
  float edge=(1.-smoothstep(.045,.113,abs(y-1.046)))+(1.-smoothstep(.085,.217,abs(y)));
  float spine=1.-smoothstep(.031,.055,abs(fract((rear.x+.023)/6.9+.5)-.5));
  float gallery=clamp(edge+rail*(.169+.66*post)+spine,0.,1.)*step(-4.5,y);
  float a=.034+.21*glancing+.071*night+.245*glow+.41*lens+(.064+.172*night)*gallery;
  float bar=1.-smoothstep(.016,.104,abs(t+h));
  vec3 lit=vec3(.57,.634,.643)+vec3(.389,.347,.305)*(glow+bar*valid+.39*lens+.592*gallery);
  return vec4(lit,min(.824,a));
}
vec3 wellBoards(vec3 p,float vertical,float range,float slope,float night) {
  float row=mix(p.x,p.z,vertical);
  float id=floor(row/.14);
  float phase=stipple(vec2(id,7.73));
  vec2 board=vec2(row/.14,p.y/2.172+phase);
  float seed=stipple(floor(board));
  float longGrain=p.y+phase*5.35;
  float warp=swell(vec2(2.47*row,.49*longGrain));
  float variation=swell(vec2(14.*row,1.28*longGrain));
  float pores=swell(vec2(102.*row+warp*3.61,longGrain*3.73));
  float weather=.12*(variation-.54)+.113*(pores-.52)+.138*(seed-.5);
  float depth=48.23+.5014*p.x-p.y;
  float edge=step(-4.12,p.x)*(1.-smoothstep(.02,.497,depth))+
    (1.-smoothstep(.03,.624,p.y-30.85-.57*(p.x+2.018)))*(1.-step(-.47,p.x));
  float soil=1.-smoothstep(.0,.264,variation-.04+warp*.25);
  vec3 col=mix(vec3(.603,.536,.459),vec3(.704,.683,.634),.18+.47*warp);
  col+=vec3(weather);
  col*=1.-.147*vertical-.079*soil-.181*clamp(edge,0.,1.);
#ifdef DERIVATIVES
  vec2 pix=fwidth(board);
  vec2 seams=joints(board,pix,.021);
  float ends=joints(board,pix,.0033).y;
  float lath=joints(board*13.,pix*13.,.149).x;
  float lip=joints(board*13.+.19,pix*13.,.103).x;
  col*=1.-.522*seams.x-.72*ends-.14*lath+.13*lip;
  float screw=1.-smoothstep(.007,.018,length(vec2((abs(fract(board.x)-.5)-.331)*.14,
    (abs(fract(board.y)-.5)-.478)*2.172)));
  col*=1.-.195*screw*(1.-smoothstep(2.,7.,range));
#endif
  float pool=exp(-3.*pow(alongWell(p),2.))*step(-5.09,p.x)*(1.-step(5.15,p.x));
  vec3 hit=vec3(p.x+slope*(depth-.368),0.,0.);
  float shine=exp(-11.*pow(alongWell(hit),2.))*step(-5.029,hit.x)*(1.-step(5.15,hit.x));
  float light=pool*exp(-2.3*abs(depth-.36))+.313*shine*exp(-.61*abs(depth-.368))*(.47+pores);
  float fade=1.-smoothstep(-5.14,-.56,p.z);
  vec3 evening=mix(vec3(.361,.339,.348),vec3(.254,.239,.252),fade);
  return mix(col,col*evening+vec3(.794,.706,.546)*light,night);
}
vec3 wellPlaster(vec3 q,float night) {
  float height=q.z+8.;
  float nearWall=1.-smoothstep(.079,.42,abs(48.23+.5014*q.x-q.y));
  vec2 uv=vec2(nearWall>.5?q.x:q.x+.762*q.y,q.z);
  float stains=swell(uv*vec2(2.12,.706))*.52+swell(uv*vec2(14.,1.64))*.48;
  float base=(1.-smoothstep(.014,.452,height))*(.058+stains*.108);
  float marks=1.-smoothstep(.0,.011,abs(fract((q.x+1.418)*.556)-.5));
  float dry=.042*(stains-.5)-.018*nearWall*marks;
  float leak=smoothstep(.62,.9,stains)*.257*exp(-2.69*abs(q.z));
  float edge=1.-smoothstep(.26,.29,abs(q.x-.109));
  float drips=swell(vec2(43.*uv.x,.765*uv.y))*.38+swell(vec2(13.*uv.x,.906*uv.y))*.62;
  float weather=smoothstep(.337,.928,drips);
  float web=edge*step(35.29,q.y)*step(q.y,48.47)*step(6.43,height)*step(height,7.325);
  leak+=web*(.163+.52*weather)*exp(-abs(7.304-height)*(10.6-6.4*weather));
  leak+=weather*(1.-nearWall)*.126*exp(-2.39*abs(7.988-height));
  leak+=.228*(1.-nearWall)*weather*exp(-5.7*abs(height-.04));
  vec3 wall=vec3(.909,.902,.89)*(1.+dry+(.036*height-.188)*nearWall-base-leak);
  float beam=exp(-pow(alongWell(q)/(clamp(height,0.,1.79)*.177+.114),2.));
  float light=nearWall*step(-5.13,q.x)*(1.-step(5.27,q.x))*beam*exp(-.394*height);
  float spill=1.-smoothstep(2.08,7.91,length((q.xy-vec2(1.164,35.658))*vec2(1.,.534)));
  vec3 dark=wall*(vec3(.172,.173,.178)+vec3(.179,.163,.142)*spill);
  return mix(wall,dark+vec3(1.392,1.364,1.187)*light,night);
}
`;

export const COURT_FRAGMENT=`
  if(mat>.2295 && mat<.249) {
    vec3 pt=v_uv.xyz;
    float id=floor(mat*255.+.5);
    float night=smoothstep(.11,.963,u_night.x);
    if(id==59. && opacity<.96) {
      vec4 pane=glassWell(pt,vec3(v_finish.yz,v_uv.w),night);
      opacity=pane.a;
      col=pane.rgb*opacity;
    } else if(id==60.) {
      col=wellBoards(pt,1.-step(.622,abs(v_finish.z)),v_finish.y,v_uv.w,night)*opacity;
    } else if(id==61.) {
      col=wellPlaster(pt,night)*v_color.rgb*(.98+.172*v_uv.w+.063*v_finish.z);
      if(v_color.b<.71){
        // Thin light bricks with mottled joints along the library side.
        vec2 p=vec2(pt.x< -7.758?pt.y-27.83:pt.x*1.111,pt.z);
        vec2 uv=p/vec2(.293,.089);
        float row=floor(uv.y);
        vec2 coord=vec2(uv.x+.5*mod(row,2.),uv.y);
        float salt=swell(p*vec2(3.72,2.22));
        float patina=swell(p*vec2(1.824,.633));
        float stain=smoothstep(.464,.907,.426*salt+.574*patina);
        float course=stipple(floor(coord));
        float lip=1.-smoothstep(.0,.115,abs(pt.z+1.021));
        col=vec3(.83,.807,.746)*(1.+.19*(course-.56)-.079*lip-.279*stain-.158*(1.-patina));
#ifdef DERIVATIVES
        vec2 seam=joints(coord,max(vec2(.018),fwidth(uv)),.061);
        col*=1.-max(seam.x,seam.y)*(.405+.235*stain);
#endif
        col*=.82+.146*v_uv.w-.568*night;
      }
    } else if(id==62.) {
      float w=(pt.y-27.83)/1.171;
      float gap=abs(fract(w)-.5);
      float sill=1.-smoothstep(-7.26,-7.21,pt.z);
      float blind=(1.-smoothstep(.415,.484,gap))*(1.-sill);
      float roll=.041*swell(vec2(w*8.,pt.z*.416));
      vec3 tint=mix(vec3(.187,.204,.219),vec3(.817,.841,.836)-roll,blind);
      float fromCourt=smoothstep(-.279,.572,v_uv.w);
      float sheet=.196+.765*blind;
      opacity=opacity>.961?1.:mix(.096,sheet,fromCourt);
      col=tint*opacity*mix(vec3(1.),vec3(.49,.463,.396),night);
    } else if(id==63. && v_color.r>.309) {
      float spec=pow(abs(v_uv.w),9.);
      vec3 metal=(v_color.rgb+.146*spec)*(.876+.183*v_uv.w);
      float spill=1.-smoothstep(1.,8.94,length(pt.xy-vec2(1.157,36.212)));
      vec3 cool=metal*(vec3(.262,.264,.278)+.229*spill);
      if(v_color.r>.955)cool=vec3(1.,.986,.841);
      col=mix(metal,cool,night);
      if(pt.x>27.69 && pt.z>-.088 && abs(v_finish.z)>.8 && pt.y>58.11 && pt.y<62.141) {
        if(v_color.r-v_color.b>.268){
          vec2 pos=fract((pt.xy-vec2(27.918,58.717))/.0602)-.5;
          float d=length(pos);
          float r=.04+.018*v_finish.y;
          float cap=1.-smoothstep(.205-r,.205+r,d);
          float rim=smoothstep(.14-r,.207+r,d);
          col*=1.+cap*(.57*pos.y-.385*pos.x-.63*rim-.099);
        }else if(abs(v_color.r-.689)<.01){
          float id=floor(pt.x/.123);
          vec2 uv=vec2(pt.x/.123,pt.y/.375+mod(id,2.)*.5);
          float tone=stipple(floor(uv));
          float ash=swell(pt.xy*14.3);
          col*=1.+.137*(tone-.5)+.083*(ash-.512);
#ifdef DERIVATIVES
          vec2 gap=joints(uv,fwidth(uv),.019);
          col*=1.-.39*(gap.x+gap.y);
#endif
        }
      }
    } else if(id==63.) {
      vec2 n=pt.xy/.118;
      float tone=swell(n*1.78);
      float chip=stipple(floor(n+tone));
      col=(vec3(.106,.104,.101)+.192*chip+.157*(tone-.5))*(1.-.663*night)*opacity;
    }
  }
`;
