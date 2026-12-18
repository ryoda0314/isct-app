// Light raked across coarse painted stucco, sash reveals and the
// tiled apron. Only the two south-route buildings set these tags.
// East face is d = .183. Heights are relative to TP31.05.
export const LECTURE_RENDER=131/255,LECTURE_PANE=132/255;
// The fixed sidelights and moving leaves at South 5 entrance 2 use the
// same sight line. q.xy are station and height above TP 31.05 and q.zw
// is the tangent of the incident ray before dividing by normal distance.
// The rail, trunk and opposite lab are separate reflection depths.
export const FIVE_GLASS=`
float fiveNoise(vec2 p) {
  vec2 u=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec4 k=u.x+u.y*83.17+vec4(0.,1.,83.17,84.17);
  vec4 v=fract(k*.1031);
  v=fract((v+23.33)*v*(v+4.151));
  vec2 r=mix(v.xz,v.yw,f.x);
  return mix(r.x,r.y,f.y);
}
vec4 fiveGlass(vec4 q,float depth,float sun) {
  float g=max(.081,abs(depth));
  vec2 slope=q.zw/g;
  float grazing=1.-g*inversesqrt(g*g+dot(q.zw,q.zw));
  vec2 kerb=q.xy+3.62*slope;
  vec2 across=q.xy+12.27*slope;
  vec2 farSide=q.xy+22.17*slope;
  float above=smoothstep(2.53,4.34,farSide.y);
  vec2 windows=fract((farSide-vec2(.18,-.134))/vec2(4.04,3.47));
  float sash=step(.17,windows.x)*step(.455,windows.y);
  float mullion=smoothstep(.012,.019,abs(windows.x-.586));
  float sill=smoothstep(.013,.021,abs(windows.y-.435));
  vec3 block=mix(vec3(.62,.641,.613),vec3(.33,.372,.37),sash*mullion);
  block*=.796+.204*sill;
  vec3 c=mix(vec3(.259,.275,.253),block,smoothstep(-.83,.28,farSide.y));
  float bend=across.x+.056*across.y;
  float edge=min(abs(bend-17.38),abs(bend-24.02));
  float fork=min(edge,abs(edge-.432*max(.0,across.y-2.59)));
  float wood=(1.-smoothstep(.227,.35,fork))*smoothstep(-.36,.36,across.y);
  float clump=fiveNoise(across*1.448);
  float sprigs=fiveNoise(across*vec2(8.34,12.6));
  float fleck=fiveNoise(across*vec2(27.51,34.93));
  float glint=.447*clump+.319*sprigs+.234*fleck;
  float cover=smoothstep(2.84,5.38,across.y+2.06*(sprigs-.5));
  float leaf=above*cover*smoothstep(.114,.614,glint+.73-.263*edge);
  vec3 crown=mix(vec3(.089,.111,.071),vec3(.436,.491,.312),glint);
  crown+=vec3(.641,.583,.447)*smoothstep(.591,.774,glint);
  c=mix(c,crown+.091*fleck,leaf);
  c=mix(c,vec3(.092,.095,.079)+.115*sprigs,wood);
  float post=1.-smoothstep(.013,.038,abs(mod(kerb.x-20.981,2.327)-1.1635));
  float bar=1.-smoothstep(.011,.029,abs(mod(kerb.y-.696,.249)-.1245));
  float span=smoothstep(.537,.629,kerb.y)*(1.-smoothstep(1.589,1.624,kerb.y));
  c=mix(c,vec3(.873,.859,.743),span*max(post,bar));
  // Exterior daylight falls off as the camera crosses the leaf.
  float outwards=smoothstep(-.19,.18,depth);
  float film=(.339+.24*grazing)*(.44+.56*sun)*(.394+.606*outwards);
  vec3 dusk=vec3(.117,.107,.081)+.34*c*(.211+span*bar);
  vec3 color=mix(dusk,c*vec3(.984,.976,.883),sun);
  return vec4(color*film,film);
}
`;

export const LECTURE_VERTEX=`
  if(abs(material*255.-131.5)<.707){
    vec2 north=vec2(.133506,.991048),east=vec2(north.y,-north.x);
    vec2 delta=p*vec2(1.,-.9966762)-vec2(64.188946,-266.402045);
    vec2 q=vec2(dot(delta,north),dot(delta,east));
    float h=a_pos.z-31.05;
    if(material*255.<131.5){
      v_color.rgb=(.461*(ambient+direct)+vec3(.566,.566,.565))*a_color.rgb*u_alpha;
      v_uv=vec4(q,h,dot(p,vec2(n.y,-n.x)));
    }else{
      vec2 ray=eye.xy*vec2(-1.,.996676);
      v_uv=vec4(q.x,h,dot(ray,north),-eye.z);
      v_finish.z=dot(eye,n);
    }
    v_finish.w=1.;
  }
`;
export const LECTURE_FRAGMENT=`
  if(abs(mat*255.-131.)<.25){
    vec2 q=v_uv.xy;
    float h=v_uv.z;
    bool floorFace=abs(v_finish.z)>.62;
    vec2 st=floorFace?q:v_uv.wz;
    float fade=1.-smoothstep(14.,38.,v_finish.y);
    float chalk=swell(st*33.1)-.47;
    float rough=swell(st*13.9)-.514;
    float wide=swell(st*vec2(.915,1.71));
    float run=swell(st*vec2(11.16,.96));
    float drip=mix(run,wide,.338);
    float foot=1.-smoothstep(.134,.554,h+drip*.158);
    float stain=foot*(.279-.186*run)+.061*smoothstep(.691,.917,drip);
    float surface=.981+(.057*chalk+.042*rough)*fade+.031*(wide-.503);
    vec3 glow=vec3(0.);
    if(q.x<13.6){
      float under=(1.-smoothstep(1.55,2.29,abs(q.x-4.012)))*
                  (1.-smoothstep(1.64,2.141,q.y))*(1.-smoothstep(2.383,2.524,h));
      float reveal=length(max(abs(vec2(q.x-4.16,h-1.207))-vec2(.896,1.048),vec2(0.)));
      float level=1.-smoothstep(.012,.214,reveal);
      float light=1.-smoothstep(.432,2.87,length(vec3(q-vec2(4.02,1.06),h-2.33)));
      float lamps=1.-smoothstep(.19,1.956,min(length(vec2(q.x-3.03,h-3.49)),length(vec2(q.x-9.75,h-3.75))));
      glow=vec3(.436,.349,.254)*(light*(.86+.267*under)+.411*lamps);
      surface*=1.-under*(.026+.249*smoothstep(1.76,2.625,h))-.181*level;
      if(floorFace && h<.25){
        float margin=min(q.y-.183,1.99-q.y);
        stain=.021+.101*drip+.178*(1.-smoothstep(.01,.224,margin));
        glow+=vec3(.169,.137,.085)*(1.-smoothstep(.145,3.62,length(q-vec2(4.,.81))));
      }
      if(!floorFace && h<.396 && q.y>1.78)stain+=.131*(1.-run);
    }else{
      // The eastern entrance of South 5 is recessed under the first
      // balcony. Its soffit, reveals and masonry share a warm bounce.
      float localEast=smoothstep(1.86,3.2,q.y);
      float inner=1.-smoothstep(3.88,4.51,q.y);
      float door=1.-smoothstep(1.02,1.65,abs(q.x-22.272));
      float below=1.-smoothstep(3.77,4.022,h);
      float bay=(1.-smoothstep(1.357,2.089,abs(q.x-22.285)))*below;
      float high=smoothstep(1.68,3.992,h);
      float occlusion=localEast*max(inner*door,high*bay);
      float moss=1.-smoothstep(.614,.885,h+.135*drip);
      float along=1.-smoothstep(18.02,22.71,q.x);
      float slope=1.-smoothstep(.0,.175,abs(h-.815));
      float footway=floorFace ? localEast*slope : 0.;
      float wet=localEast*(1.-slope*.7)*moss;
      stain+=wet*(.388-.275*run);
      surface*=1.-.516*occlusion-.119*bay*localEast+.061*footway;
      vec3 gain=vec3(1.01,.998,.969)+vec3(.089,.072,-.031)*occlusion;
      gain+=vec3(.132,.106,-.024)*along*localEast*(1.-smoothstep(3.056,6.877,h));
      col*=mix(gain,vec3(1.),u_night.x);
      float bulb=1.-smoothstep(.102,3.846,length(vec3(q-vec2(22.39,5.1),h-3.742)));
      glow=vec3(.463,.376,.267)*(bulb+.271*footway);
      // North overhangs shade the steel beams and the turn into
      // entrance 3 as a person walks around the north-east pier.
      float lab=smoothstep(29.334,30.032,q.x)*(1.-smoothstep(3.93,4.337,q.y));
      float vestibule=(1.-smoothstep(1.589,2.036,abs(q.y+47.568)))*
          (1.-smoothstep(26.462,30.061,q.x))*smoothstep(23.98,24.685,q.x)*below;
      float phase=mod(4.036-h,3.223);
      float shadow=(1.-smoothstep(.05,1.03,phase))*smoothstep(.819,3.507,h);
      surface+=lab*(.036-.422*shadow)-vestibule*.349;
      // Skylight reflected up by the masonry. Shade the upper reveal and
      // keep the plaster under the first three sills almost white.
      float fill=lab*(1.-smoothstep(2.171,3.62,h))*(1.-u_night.x);
      col+=vec3(.088,.094,.111)*fill;
      glow+=vec3(.244,.205,.148)*vestibule;
      if(q.y<0.){
        float west=1.-smoothstep(1.241,2.889,abs(q.x-22.201));
        surface*=1.-.19*west*(1.-smoothstep(-76.77,-75.91,q.y));
      }
    }
    col=col*max(.28,surface-stain)+glow*u_night.x;
  }
  if(abs(mat*255.-132.)<.25){
    if(v_uv.x>13.6 && opacity<.98){
      vec4 pane=fiveGlass(v_uv,v_finish.z,1.-u_night.x);
      col=pane.rgb;
      opacity=pane.a;
    }else{
      // Reflect a view ray in a manually operated door. Tree crowns and
      // the rails across the path have depth as the eye moves past them.
      float g=max(.098,abs(v_finish.z));
      vec2 ray=v_uv.zw/g;
      vec2 opposite=v_uv.xy+ray*5.963;
      vec2 behind=v_uv.xy+ray*11.638;
      float haze=swell(behind*.638);
      float sky=smoothstep(3.17,5.06,behind.y+haze);
      vec3 reflection=mix(vec3(.223,.242,.176),vec3(.561,.739,.913),sky);
      float twigs=swell(opposite*2.46);
      float leaf=smoothstep(.166,.797,twigs);
      float crown=smoothstep(2.14,3.385,opposite.y+haze);
      reflection=mix(reflection,mix(vec3(.119,.189,.143),vec3(.482,.594,.267),leaf),crown);
      float rail=1.-smoothstep(.013,.048,abs(mod(opposite.y-.061,.259)-.1295));
      float post=1.-smoothstep(.018,.05,abs(mod(opposite.x-.39,1.113)-.556));
      float edge=smoothstep(-.07,.125,opposite.y)*(1.-smoothstep(1.012,1.054,opposite.y));
      reflection=mix(reflection,vec3(.779,.761,.664),edge*max(rail,post));
      float ground=1.-smoothstep(-.896,.19,opposite.y);
      reflection=mix(reflection,vec3(.194,.199,.196),ground);
      float glancing=1.-clamp(g/max(.06,v_finish.y),0.,1.);
      float film=.345+.263*glancing;
      float shade=1.-.477*smoothstep(1.467,2.1,v_uv.y);
      float glass=1.-smoothstep(1.37,2.11,abs(v_uv.x-4.16));
      vec3 dark=vec3(.128,.134,.129)*(.812+.532*haze);
      vec3 back=mix(vec3(.249,.227,.181),vec3(.096,.105,.117),smoothstep(.49,1.832,v_uv.y));
      col=mix(mix(dark,reflection*shade,film),back*.834,u_night.x)+vec3(.052,.041,.038)*glass;
    }
  }
`;

// The sloping brick pavement south of South 5. Branch gaps modulate
// direct sun, while the shadow boundary tracks the actual roof edge.
export const LECTURE_STREET=`

// The brick turn, cycle apron and narrow granite border use the same
// projected survey frame as the facade. The ground plane itself is graded.
vec3 fiveCorner(vec3 col,vec2 p) {
  vec2 n=vec2(.133506,.991048),e=vec2(n.y,-n.x);
  vec2 r=p-vec2(64.188946,-266.402045);
  vec2 q=vec2(dot(r,n),dot(r,e));
  float a=q.x,b=q.y;
  float edge=min(min(a-27.16,43.29-a),min(b+9.106,8.813-b));
  if(edge<=0.)return col;
  float run=1.-smoothstep(4.009,4.173,b);
  float apron=(1.-smoothstep(34.666,34.713,a))*run;
  float cull=smoothstep(29.267,31.728,a)*(1.-smoothstep(41.517,43.29,a));
  float open=smoothstep(27.16,32.685,a);
  float noon=u_paverSun.z;
  float grit=elsiGrain(floor(q*167.714));
  float stone=elsiWear(q*17.123);
  float shortWear=elsiWear(q*vec2(1.173,2.625));
  float grain=.116*(stone-.53)+.098*(grit-.47)+.069*(shortWear-.505);
  float dark=1.-smoothstep(32.014,32.553,a);
  float drain=1.-smoothstep(.137,.881,abs(a-32.1));
  float depth=run*(.167*dark+.14*drain);
  float hem=1.-smoothstep(32.51,35.411,a);
  float under=1.-smoothstep(29.09,31.77,a);
  float trunk=length((q-vec2(31.394,7.152))*vec2(1.,1.314));
  float post=.18*(1.-smoothstep(.167,.576,trunk));
  float bike=min(abs(b-2.086),min(abs(b-.542),abs(b+3.834)));
  float contact=(1.-smoothstep(.043,.41,bike))*(1.-smoothstep(.487,1.032,abs(a-33.114)));
  float solar=.72+.28*noon;
  float sheen=.198*open+.121*solar-.057*hem-.076*under;
  vec3 brick=col*vec3(1.06,1.03,1.019)+vec3(.953,.945,.942)*(sheen+grain);
  vec3 road=vec3(.245,.245,.249)+col*.529+grain*.917;
  float crossRoad=(1.-smoothstep(-1.319,-1.247,b))*step(34.697,a)*(1.-smoothstep(40.687,40.741,a));
  vec3 value=mix(brick,road,apron);
  value=mix(value,road+vec3(.068,.074,.082),crossRoad);
  float shadeIsland=smoothstep(38.37,41.41,a)*(1.-smoothstep(-.161,3.539,b));
  value*=1.-depth-.312*contact-post-.197*shadeIsland;
  // Course bends from a straight line into a quarter circle at the lamp.
  vec2 off=q-vec2(32.087,4.968);
  float dist=abs(length(max(off,vec2(0.)))-2.609);
  float arc=1.-smoothstep(.046,.068,dist);
  float bound=1.-smoothstep(.041,.068,abs(b-4.09));
  float crossLine=1.-smoothstep(.038,.061,abs(a-34.697));
  float datum=max(arc*(1.-run),max(crossLine*run,step(30.18,a)*(1.-step(34.734,a))*bound));
  // Mortar joints between the short cut kerbstones.
  float turn=2.603*atan(max(.002,off.x),max(.002,off.y));
  float seam=off.y<.0 ? b : off.x<0.? a : turn;
  if(bound>.54)seam=a;
  float tooth=1.-smoothstep(.003,.011,abs(mod(seam+.038,.287)-.1435));
  value=mix(value,vec3(.713,.702,.668)+grain-.065*tooth,.87*datum);
  vec2 cover=abs(q-vec2(33.236,5.525));
  float outline=abs(max(cover.x-.51,cover.y-.491));
  float lid=(1.-smoothstep(.01,.028,outline))*(1.-smoothstep(.381,.487,length(cover)*.462));
  float roundLid=length(q-vec2(35.341,5.147));
  float iron=max(1.-smoothstep(.134,.151,roundLid),1.-smoothstep(.022,.031,length(cover)));
  value=mix(value,vec3(.415,.405,.384)+grain,.62*iron);
  value*=1.-.261*lid-.316*(1.-smoothstep(.005,.014,abs(roundLid-.132)));
  // Drifting shade under the crown at the fork.
  vec2 hit=q+vec2(dot(n,u_paverSun.xy),dot(e,u_paverSun.xy))*5.94;
  float tree=1.-smoothstep(2.27,4.458,length(hit-vec2(35.887,12.416)));
  float leaf=elsiWear(hit*3.962)+.498*elsiWear(hit*.813);
  value+=noon*vec3(.078,.079,.056)*tree*(smoothstep(.553,.836,leaf)-.529);
  float lamp=1.-smoothstep(.794,4.193,length(q-vec2(31.394,7.152)));
  value=mix(value,col+lamp*vec3(.273,.237,.183),u_night.x);
  return mix(col,value,smoothstep(.01,1.222,edge)*max(cull,1.-run));
}

vec3 lectureStreet(vec3 color,vec2 p) {
  vec2 n=vec2(.133506,.991048),e=vec2(n.y,-n.x);
  vec2 q=vec2(dot(p-vec2(64.188946,-266.402045),n),dot(p-vec2(64.188946,-266.402045),e));
  float rail=mix(7.049,7.436,smoothstep(14.382,15.31,q.x));
  float width=1.-smoothstep(rail-.09,rail+.064,q.y);
  float rim=smoothstep(.072,.942,q.y)*width*smoothstep(-9.97,-5.51,q.x)*(1.-smoothstep(29.1,32.16,q.x));
  if(rim<=.0001)return color;
  float noon=clamp(u_paverSun.z,0.,1.);
  vec2 ray=vec2(dot(n,u_paverSun.xy),dot(e,u_paverSun.xy));
  float reach=max(.0,(q.y-.18)/max(.0005,-ray.y));
  float station=q.x+ray.x*reach;
  float hit=(1.-smoothstep(5.23,5.79,reach))*smoothstep(-.174,.16,station)*(1.-smoothstep(12.15,12.59,station));
  float big=elsiWear(q*2.842);
  float speck=elsiWear(q*15.3);
  float grit=elsiGrain(floor(q*147.86));
  float mixGrain=big*.279+speck*.269+.452*grit;
  vec2 crown=q+ray*6.973;
  float blot=elsiWear(crown*.868);
  float breakUp=elsiWear(crown*4.691)*.336+elsiWear(crown*9.03)*.246+.418*blot;
  float tree=min(length(crown-vec2(.796,6.47)),length(crown-vec2(9.22,6.917)));
  float east=1.-smoothstep(2.73,5.22,tree+1.12*blot);
  float south=1.-smoothstep(3.555,6.638,length(crown-vec2(-6.598,-2.107))+.921*blot);
  float cover=max(east,south);
  float shade=1.-cover*(1.-smoothstep(.427,.598,breakUp));
  float line=1.-smoothstep(-.42,.39,min(q.x-2.505,.154-q.y+1.891));
  float behind=1.-smoothstep(11.562,11.621,q.x);
  float beam=(1.-hit)*mix(.056,1.,shade)*noon;
  float alley=1.-smoothstep(1.38,3.122,q.y);
  float contrast=.769+.451*mixGrain;
  float side=1.-smoothstep(.045,.71,abs(q.y-1.912));
  float contact=side*smoothstep(2.186,2.627,q.x)*(1.-smoothstep(9.17,9.71,q.x));
  vec3 finish=color*(1.018+.141*(speck-.51)+.106*(grit-.5)-.353*contact);
  finish+=vec3(.064,.057,.054)*contrast*noon*(1.-.65*contact);
  finish+=vec3(.294,.268,.216)*beam*contrast*(.712+.304*line)*(.45+.55*behind);
  finish*=1.-.058*alley-.105*(1.-shade)*noon;
  float lamp=1.-smoothstep(.35,3.34,length(q-vec2(4.,1.241)));
  finish+=vec3(.246,.18,.115)*u_night.x*lamp;
  float s5=smoothstep(14.393,15.29,q.x);
  if(s5>.0){
    float covered=smoothstep(18.066,23.984,q.x);
    float root=length(q-vec2(16.97,7.108));
    float atEdge=1.-smoothstep(-.048,.421,q.y-4.406);
    float atStep=(1.-smoothstep(.482,.897,abs(q.y-4.41)))*(1.-smoothstep(1.046,1.619,abs(q.x-22.258)));
    float footprint=max(atEdge,atStep);
    vec2 treeHit=q+ray*3.91;
    float shadow=1.-smoothstep(2.2,4.16,length(treeHit-vec2(16.97,7.103))+.91*blot);
    float light=(1.-shadow*(1.-smoothstep(.386,.568,breakUp)))*(1.-covered);
    float hi=1.-smoothstep(1.63,2.976,abs(q.x-22.33));
    float edge=min(1.,footprint+.417*(1.-smoothstep(.38,.88,root)));
    vec3 brick=vec3(.402,.391,.405)*color*(1.559+.294*(speck-.46)+.226*(grit-.413));
    brick=brick*(1.-.356*edge)+noon*vec3(.328,.318,.248)*light*contrast;
    brick+=u_night.x*vec3(.28,.218,.151)*hi*(1.-.396*edge);
    finish=mix(finish,brick,s5);
  }
  return mix(color,finish,rim);
}
`;
