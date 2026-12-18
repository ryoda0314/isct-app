// Reflect the actual opposite wings and the break between them. Coordinates
// here are metres, not UVs from a photo. The moving and fixed sheets share
// the same rays. Codes are the fourth byte in a packed surface vertex.
import { SOUTH_PANES } from "./campus3dIshikawadaiSouthGlass.js";
import { EIGHT_LANE } from "./campus3dIshikawadaiEightReflections.js";

export const TWO_EAST=149/255, SIX_NORTH=148/255, EIGHT_NORTH=151/255;
export const SIX_FLANK=155/255;
export const SIX_BAY=152/255, SIX_STRIP=153/255, EIGHT_STRIP=154/255;

export const COURT_RAY=`
vec4 courtRay(float id,vec3 p,vec3 eye,vec3 n,out float depth){
  // Coordinates at the glass, followed by the reflected direction.
  // Keep its length: normalising at corners bends long, flat transoms.
  vec2 pos=p.xy*vec2(1.,-.9966762);
  vec2 a=vec2(.993964,.109706),b=vec2(.109706,-.993964);
  vec2 o=vec2(41.1092,-422.4421);
  float z=p.z-27.7;
  if(id==149.){
    a=vec2(.120075,-.992765);
    b=vec2(.992765,.120075);
    o=vec2(88.7074,-376.997);
    z-=2.25;
  }else if(id==151.||id==154.){
    a=vec2(.993572,.113203);
    b=vec2(.113203,-.993572);
    o=vec2(88.79,-425.6);
  }else if(id==161.){
    a=vec2(-.117774,.993040);
    b=vec2(-.993040,-.117774);
    o=vec2(128.703723,-451.1227);
    z-=.028;
  }else if(id==191.){
    a=vec2(.993254,.115960);
    b=vec2(-.115960,.993254);
    o=vec2(58.619203,-509.81219);
    z+=2.8;
  }
  if(id==155.){
    vec2 q=(pos-o)*vec2(1.,-1.);
    float side=dot(q,a)>18.?1.:-1.;
    vec3 ray=reflect(-eye,vec3(side*a,0.));
    depth=dot(ray.xy,a)*side;
    return vec4(-dot(q,b)+(side>0.?60.:0.),z,-dot(ray.xy,b),ray.z);
  }
  // The two side returns of the tower have their own incident normals.
  // Use the survey axes elsewhere to avoid quantised-normal seams.
  // The front and the short returns surround the upstairs seating.
  // Mark a viewer on the room side using the actual normal of each.
  if(id==152. && dot(eye,n)<0.){
    depth=-.01;
    return vec4(0.);
  }
  vec3 R=reflect(-eye,id==152.?normalize(n):vec3(b,0.));
  vec2 q=(pos-o)*vec2(1.,-1.);
  vec2 dir=vec2(dot(R.xy,a),R.z);
  depth=dot(R.xy,b);
  vec2 base=vec2(dot(q,a),z);
  if(id==152. && depth>.0)base-=dot(q,b)*dir/max(.35,depth);
  return vec4(base,dir);
}
`;

export const COURT_PANES=`
float courtBand(float x,float a,float b,float e){
  return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));
}
float courtSeed(vec2 x){
  vec3 p=fract(x.xyx*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
${EIGHT_LANE}
${SOUTH_PANES}
vec3 courtOpposite(vec2 q,float day,bool east,bool elsi,float blur){
  // South wall of building 1 seen in 6 (i6ent22/33). The west reveal
  // lets in sky beyond s=11.71. Reuse the same wall beyond 8, offset
  // to its own survey origin. Building 2 instead sees the west of 3.
  if(elsi) q.x+=47.78;
  float start=east?1.49:11.71,end=east?46.3:76.41;
  float top=east?22.19:(q.x<40.?22.6:30.2);
  float wall=courtBand(q.x,start,end,blur)*courtBand(q.y,-.05,top,blur);
  float h=q.y-(east?.19:1.7);
  float period=east?6.40:6.47;
  float u=q.x-(east?8.79:13.11);
  bool upper=q.y>(east?4.48:3.88);
  if(!east&&upper)u+=.95;
  float run=mod(u,period);
  float z=upper?mod(q.y-(east?5.31:4.60)+.82,east?4.7:3.78)-.82:h;
  float w=east?4.6:(upper?5.57:3.67),height=east?(upper?2.4:3.05):(upper?1.8:1.4);
  float x=(!east && upper)?mod(run,2.93):run;
  float panel=courtBand(run,.0,w,blur)*courtBand(z,.0,height,blur);
  if(!east&&upper)panel*=courtBand(x,.0,2.64,blur);
  float pitch=east?.767:(upper?1.32:1.223);
  float cap=1.-smoothstep(.015,.049+blur,abs(mod(x+pitch*.5,pitch)-pitch*.5));
  float r=courtSeed(vec2(floor(u/period)*7.+floor(run/pitch),floor(q.y/3.78)));
  vec3 masonry=mix(vec3(.331,.308,.286),vec3(.976,.891,.791),smoothstep(1.3,7.85,q.y));
  float course=mod(q.y+.09,3.78);
  masonry*=.95+.049*smoothstep(.028,.145,course);
  vec3 pane=mix(vec3(.105,.129,.147),vec3(.525,.559,.541),r*.66+min(.32,q.y*.021));
  pane*=1.-.64*cap-.39*(1.-smoothstep(.015,.135,height-z));
  pane=mix(pane,vec3(.954,.774,.468),(1.-day)*step(.792,r));
  vec3 building=mix(masonry*(.149+.851*day),pane*(.45+.55*day),panel);
  float bright=smoothstep(-1.,2.1,q.y);
  vec3 sky=mix(vec3(.42,.47,.38),vec3(1.18,1.23,1.24),bright);
  sky=mix(sky,vec3(.487,.709,.916),smoothstep(6.,33.,q.y));
  return mix(sky*(.066+.934*day),building,wall);
}
// Flank of 6. The west windows look over open ground. Across the east
// lane the wing of 5 is nearly 11 m away, then its barrel comes closer.
vec4 flankPane(vec4 uv,float depth,float day){
  if(depth<=.01) return vec4(vec3(.019,.025,.027),.088);
  float dist=length(vec3(depth,uv.zw));
  float grazing=1.-depth/max(dist,.012);
  bool east=uv.x>56.;
  float s=uv.x-(east?60.:0.);
  vec2 slope=uv.zw/max(.093*dist,depth);
  vec2 q=vec2(s,uv.y)+slope*10.62;
  float height=uv.w/max(.012,dist);
  vec3 sky=mix(vec3(.59,.645,.683),vec3(.288,.557,.827),smoothstep(.0,.86,height));
  vec3 env=mix(vec3(.218,.246,.223),sky,smoothstep(-.22,.073,height));
  if(east){
    // Intersect the reflected line with the rounded facade in plan.
    vec2 v=normalize(vec2(depth,uv.z));
    vec2 c=vec2(19.96,33.76-s);
    float d=dot(v,c);
    float det=14.12*14.12-dot(c,c)+d*d;
    float hit=d-sqrt(max(det,0.));
    bool drum=det>0. && hit>.0 && (q.x>21.01 || hit*v.x<10.64);
    if(drum)q=vec2(s,uv.y)+vec2(v.y,uv.w/max(.05,length(vec2(depth,uv.z))))*hit;
    float roof=drum?15.75:(q.x<3.6?13.30:12.2);
    float body=courtBand(q.y,0.,roof,.163)*(drum?1.:courtBand(q.x,-2.55,21.12,.174));
    float band=courtBand(mod(q.y+.021,3.662),.74,3.156,.172);
    float bay=smoothstep(.0,.19,mod(q.x+.018,1.385));
    vec3 wall=mix(vec3(.792,.745,.695),vec3(.153,.198,.236),.795*bay*band);
    env=mix(env,wall,body);
  }
  float floorZ=floor((uv.y-2.279)*.25);
  float zone=fract((uv.y-2.279)*.25);
  float room=courtSeed(vec2(floor((s+.81)/3.2),floorZ+(east?7.:0.)));
  float blind=smoothstep(.614,.72,room)*smoothstep(.174,.389,zone);
  vec3 rgb=mix(vec3(.038,.067,.092),env,.41+.413*grazing*grazing);
  rgb=mix(rgb,vec3(.527,.526,.465),blind*.477);
  float lamp=smoothstep(.577,.824,room)*(.205+.795*smoothstep(.17,.628,zone));
  vec3 evening=.15*rgb+vec3(.025,.028,.045)+vec3(.711,.604,.482)*lamp;
  float alpha=mix(.943-.112*lamp,.756+.092*blind+.097*grazing,day);
  return vec4(mix(evening,rgb,day)*alpha,alpha);
}
vec4 courtyardPane(vec4 uv,float depth,float day,float id){
  if(id==161. || id==191.)return southPane(uv,depth,day,id==191.);
  if(id==155.)return flankPane(uv,depth,day);
  bool east=id==149.,elsi=id==151.||id==154.,bay=id==152.;
  // I2 uses the same glass on all storeys. The entrance sits between
  // the two lower rows. This avoids taking the bronze material (159).
  bool sash=east && (uv.x<21.31 || uv.x>30.31 || uv.y>4.18);
  bool upstairs=bay||sash||id>=153.;
  vec3 dir=vec3(uv.zw,depth);
  float dist=max(.001,length(dir)),cosine=clamp(depth/dist,0.,1.);
  // From the inside retain a clear view of the street, also when the
  // sliding sheets overlap the fixed panes. No image across the opening.
  if(bay && dot(uv.zw,uv.zw)<.000001 && depth<0.)
    return vec4(vec3(.017,.022,.025),.135);
  if(depth<=.01 && !bay) return vec4(vec3(.030,.033,.034),.105);
  float grazing=1.-cosine;
  bool tower=elsi && upstairs && uv.x>28.34 && uv.x<36.16;
  float fromD=tower?.997:(upstairs?.353:-4.009);
  float path=east?(upstairs?19.67:20.86):(elsi?11.19-fromD:13.49);
  vec2 slope=uv.zw/max(.055*dist,depth);
  vec2 q=uv.xy+slope*path;
  float blur=.044+.126*grazing+.042*smoothstep(8.,31.,dist);
  vec3 env=courtOpposite(q,day,east,elsi,blur);
  if(elsi)env=eightLane(uv.xy,slope,fromD,env,day,blur);
  if(east){
    // IMG_0729 122.36. Two of the nearest cherries in the entrance
    // reflection. The trunk foot and the glass are about 5.7 m apart.
    vec2 b=uv.xy+(upstairs?5.86:7.044)*slope;
    float s=b.x-(b.x<25.25?18.95:31.56)-.091*b.y;
    float trunk=1.-smoothstep(.143,.318,abs(s));
    float branch=1.-smoothstep(.081,.202,abs(abs(s)-.524*(b.y-1.57)));
    float leaves=smoothstep(2.65,5.23,b.y-.19*abs(s)+courtSeed(floor(b*5.9))*.72);
    env=mix(env,vec3(.164,.226,.169)*day,leaves*.68);
    env=mix(env,vec3(.108,.092,.083)*day,.804*max(branch,trunk)*step(.0,b.y));
  }
  if(!east && !elsi && !upstairs){
    // Boxes and capped walls outside I1 are closer than its facade.
    // Use their actual widths in the south lane. The individual seams
    // are estimates. Align reflected heads and dark gap above the feet.
    vec2 p=uv.xy+slope*11.24;
    float edge=.018+.54*blur;
    float first=courtBand(p.x,10.15,12.71,edge);
    float last=courtBand(p.x,15.15,17.49,edge);
    float row=first+courtBand(p.x,12.81,15.036,edge)+last;
    float high=1.835-.222*first+.101*last;
    float joint=abs(fract((p.x-10.141)/(p.x>15.13?.779:1.263)+.5)-.5);
    float seam=smoothstep(.005,.018+edge,joint);
    float cap=courtBand(p.y,high-.127,high-.078,edge);
    float mark=courtBand(p.y,.808,1.035,edge)*courtBand(joint,.073,.112,edge*.47);
    float hood=courtBand(p.x,18.5,32.9,blur)*courtBand(p.y,.045,1.318,blur);
    vec3 steel=vec3(.573,.609,.643)*(.602+.39*seam-.227*cap-.396*mark);
    steel*=.706+.294*smoothstep(.23,high,p.y);
    vec3 block=mix(vec3(.439,.464,.476),steel,clamp(row,0.,1.));
    float guard=max(hood,row*courtBand(p.y,.26,high,edge));
    env=mix(env,block*(.263+.737*day),guard);
    // At the west end the lane continues in open sky beyond the wall.
    // Shadow from the canopy attenuates light near the low windows.
    env*=mix(vec3(.828,.881,.917),vec3(1.02,1.,.975),smoothstep(1.01,5.37,q.y));
  }
  float road=1.-smoothstep(-.412,.055,q.y);
  vec2 pavement=uv.xy+min(path,uv.y/max(.02,-slope.y))*slope;
  float stripe=1.-smoothstep(.037,.105,abs(abs(pavement.x-22.93)-3.44));
  vec3 ground=(vec3(.124,.135,.151)+vec3(.273,.189,.083)*stripe)*(.318+.682*day);
  env=mix(env,ground,road);
  if(bay && depth<.2*dist){
    // The return looking down the lane sees the horizon and sky.
    vec3 sky=mix(vec3(.113,.138,.155),vec3(.492,.727,.876),smoothstep(-.06,.58,uv.w/dist));
    env=mix(sky*(.118+.882*day),env,smoothstep(.0,.2,cosine));
  }
  float reach=smoothstep(.31,2.46,depth);
  float alpha=mix(.115,.34+.341*grazing*grazing,reach);
  alpha*=.56+.44*day;
  vec3 rgb=env*vec3(.816,.864,.924)+vec3(.044,.058,.073);
  if(sash){
    // I2 has a pale mesh blind in several bays. Below the transom
    // the cloth presents a larger area at low incidence. The northern
    // section reflects the planting on the edge of the parking court.
    float room=courtSeed(vec2(floor((uv.x-.33)*.246),floor(uv.y*.251)));
    float shade=courtSeed(vec2(floor(uv.x*.892),floor(uv.y*.251)));
    float head=fract((uv.y-1.53)*.25);
    float cover=smoothstep(.132,.322,head)*smoothstep(.411,.676,shade);
    vec3 shadeCol=mix(vec3(.216,.328,.274),vec3(.67,.668,.603),room);
    float next=courtBand(uv.x,38.22,40.718,.06)*step(uv.y,3.103);
    float top=courtBand(head,.38,.531,.021);
    float screen=(.12+.12*shade+.23*grazing+.196*cover)*(1.-.68*top);
    vec3 fabric=mix(shadeCol,vec3(.173,.342,.293),next);
    float slat=cos(uv.y*76.91)*.025*(1.-smoothstep(3.58,14.7,dist));
    screen=max(screen,next*.717);
    rgb=mix(min(vec3(.645,.691,.714),rgb*vec3(.675,.722,.763)),fabric,screen);
    rgb+=vec3(slat*screen);
    rgb*=1.-.248*step(uv.y,4.32)*step(29.1,uv.x)*step(uv.x,33.5);
    float lamp=smoothstep(.635,.791,room);
    vec3 dark=vec3(.039,.059,.084)+rgb*.051+vec3(.661,.528,.394)*lamp*(.466+.501*head);
    rgb=mix(dark,rgb,day);
    alpha=mix(.965-.067*lamp,.902+.067*cover,day);
  }else if(upstairs){
    float seed=courtSeed(vec2(floor(uv.x*1.07),floor(uv.y/4.)));
    float sheen=.852+.13*seed;
    alpha=bay?.815:(elsi?.56:.789);
    alpha*=elsi?(.448+.552*day):1.;
    if(elsi){
      float upperSky=smoothstep(4.65,24.48,q.y);
      vec3 cool=mix(vec3(.536,.579,.608),vec3(.692,.751,.829),upperSky);
      rgb*=cool*sheen;
      if(tower){
        float pane=courtSeed(vec2(floor((uv.x-28.452)*.788),floor((uv.y-.143)*.248)));
        float office=courtBand(uv.y,10.087,12.232,.042);
        vec3 rooms=vec3(.024,.046,.079)+vec3(.732,.607,.406)*office*(.675+.273*pane);
        vec3 blue=rgb*vec3(.791,.892,1.087)+vec3(.018,.036,.049);
        rgb=mix(rooms,blue,day);
        alpha=.871+.082*grazing;
      }else{
        // At low angles the outer glass remains visible in front of
        // the pleats. Preserve the light coming from the three rooms.
        float street=1.-smoothstep(2.88,4.94,uv.y);
        float block=mix(.707,.531,street);
        float facing=.096*grazing*grazing;
        alpha=mix(.224+facing,block+facing,day);
        rgb+=vec3(.006,.013,.024);
        rgb*=.752+.227*upperSky;
      }
    }else {
      // The deep western ribbons are heavily shaded by the labs. The
      // gable has a warmer face and a dark reveal down the short side.
      float low=smoothstep(4.61,10.7,uv.y);
      float warm=low*day*(1.-smoothstep(.27,.52,grazing));
      float front=bay?smoothstep(.0,.186,cosine):1.;
      float shade=bay?mix(.643,.893,low):(.431+.145*low);
      rgb*=sheen*shade*mix(.55,1.,front);
      rgb+=vec3(.115,.087,.052)*warm;
      if(bay)rgb+=vec3(.021,.03,.034)*day;
      // The bright backing plane must not turn whole rows into lamps.
      // Keep room-scale groups and a gradual pool near the head.
      float floorZ=floor((uv.y-2.36)*.25);
      float room=courtSeed(vec2(floor((uv.x-2.231)*.308),floorZ));
      float head=smoothstep(.13,.613,fract((uv.y-2.36)*.25));
      float light=bay?.365+.201*seed:smoothstep(.48,.797,room);
      rgb+=vec3(.43,.329,.217)*light*(.27+.73*head)*(1.-day);
      alpha=mix(.941-.134*light,alpha,day);
    }
  }else if(elsi){
    // Intersection with the granite arch and the round shaft under it.
    vec2 arch=uv.xy+4.668*slope;
    float high=3.582-.033*(arch.x-32.45)*(arch.x-32.45);
    float clear=courtBand(arch.x,28.64,36.47,.121)*courtBand(arch.y,.146,high,.122);
    float shaft=1.-smoothstep(.403,.473,abs(uv.x+4.249*slope.x-29.214));
    vec3 soffit=vec3(.093,.076,.065);
    vec3 granite=vec3(.386,.354,.303)*(.46+.54*day);
    float sun=smoothstep(.21,.78,env.r);
    vec3 lane=rgb*vec3(.633,.611,.554)+vec3(.057,.038,.024);
    rgb=mix(soffit,mix(lane,granite,shaft),clear);
    alpha=mix(.139+.123*clear,.311+.133*sun+.224*grazing*grazing,day)*mix(.48,1.,reach);
    if(uv.y>2.81)alpha+=.14*(1.-grazing);
  }else if(!east){
    // In the day the dark hall behind this face transmits much less
    // light than the sunlit court. At night see into the lit lobby.
    float flash=smoothstep(.779,1.107,env.g);
    float low=smoothstep(.26,.91,uv.y);
    float face=mix(.315,.532,low)+.379*flash;
    float covered=smoothstep(2.82,3.72,uv.y);
    alpha=mix(alpha,face+.062*covered,day*smoothstep(.16,1.64,depth));
    rgb=rgb*vec3(.743,.778,.819)+vec3(.009,.015,.018)*day;
    rgb+=vec3(.274,.201,.163)*flash;
  }else{
    alpha=mix(.173,.619+.147*grazing,day);
    vec2 lip=uv.xy+slope*5.746;
    float near=courtBand(lip.x,20.10,31.15,.111)*courtBand(lip.y,3.94,7.93,.142);
    float post=1.-smoothstep(.18,.378,abs(mod(uv.x+slope.x*4.29-20.798,2.441)-1.221));
    post*=courtBand(uv.x+slope.x*4.29,21.39,29.995,.14);
    float sunlit=smoothstep(.336,.78,env.g);
    rgb=rgb*vec3(.863,.899,.89)+vec3(.051,.054,.057);
    rgb+=vec3(.327,.306,.288)*sunlit*day;
    rgb=mix(rgb,vec3(.116,.103,.095)*(.29+.71*day),.74*max(post,near));
  }
  return vec4(rgb*alpha,alpha);
}
`;
