// Axis-aligned units from the stair survey. Mortar and the soft shadow
// from the stainless handrail are evaluated in physical coordinates,
// including on the vertical riser. No colour or relief maps from images.
export const LIBRARY_MASONRY=`
// Trilinear noise in site metres. A single planar mapping stretches
// when a hedge turns onto its flank or meets the rounded canopy.
float libGreen3(vec3 p){
  vec3 f=fract(p),v=f*f*(3.-2.*f);
  vec4 d=dot(floor(p),vec3(41.,137.,87.))+vec4(0.,41.,137.,178.);
  vec4 a=fract(sin(d)*15897.4321),b=fract(sin(d+87.)*15897.4321);
  vec4 n=mix(a,b,v.z);
  return mix(mix(n.x,n.y,v.x),mix(n.z,n.w,v.x),v.y)-.5;
}
vec3 libSprigs(vec3 rgb,vec3 q,vec3 n,vec3 r,float day) {
  float w=.002;
#ifdef DERIVATIVES
  w=max(.00083,.45*length(fwidth(q)));
#endif
  float close=1.-smoothstep(.012,.053,w);
  vec3 p=q*vec3(1.,1.041,1.113);
  float coarse=libGreen3(p*2.7);
  float group=libGreen3(p*4.62)+coarse;
  float olive=libGreen3(p*1.34)+libGreen3(p*1.976)*.81;
  float frost=smoothstep(.145,.524,olive-.38*group);
  float rust=smoothstep(.245,.53,-olive+.16*coarse);
  float spray=libGreen3(p*9.77)+libGreen3(p*14.33)*.753;
  float shade=libGreen3(p*39.)+libGreen3(p*26.81);
  float points=libGreen3(p*83.)+castNoise((p.xy+p.yz*.585)*87.);
  float leaf=shade+.52*points;
  float value=.806+.191*max(.0,n.z)+.077*dot(n,vec3(.47,-.721,.341));
  float fine=.189*spray+(.524*leaf+.118*points)*close;
  float pale=smoothstep(.087,.353,.13*group+.23*spray+leaf*.81)*close;
  float back=.726+.274*smoothstep(.07,.62,q.z);
  vec3 base=mix(rgb,rgb*vec3(1.091,.608,.809),.846*rust);
  base*=value+.296*coarse+fine;
  base+=vec3(1.,.973,.704)*(.019+.437*frost)*(.26+pale);
  base+=vec3(.037,.063,.013)*pale;
  return base*back*mix(vec3(.224,.27,.339),vec3(.974,.977,1.),day);
}
// Blue-green laminated roof light. The long direction is uphill in
// the court grid. The fine lines run with the fall of the glass.
vec3 libSlopeGlass(vec3 rgb,vec3 q,vec3 n,vec3 r,float day) {
  mat2 od=mat2(.90254775,-.43058978,.43058978,.90254775);
  vec2 a=od*q.xy;
  float drop=castNoise(a*vec2(93.,.656));
  float rain=smoothstep(.134,.391,drop+castNoise(a*vec2(161.,.33))*.34);
  float streak=rain*(.24+.131*castNoise(a*vec2(13.6,1.8)));
  float sky=smoothstep(.028,.72,r.z+.293);
  float occlusion=1.-smoothstep(.11,1.06,q.x-20.04);
  float leaf=castNoise(r.xy*19.+a*vec2(.86,.737));
  float tree=smoothstep(.075,.44,leaf+.16*occlusion);
  vec3 reflection=mix(vec3(.614,.701,.735),vec3(.951,.963,.968),sky);
  float gleam=pow(max(0.,dot(r,normalize(vec3(.312,-.526,.893)))),39.);
  vec3 film=mix(rgb,reflection,.406+.137*occlusion)+.124*gleam;
  film*=1.-.16*occlusion-.24*tree-.327*streak;
  return mix(vec3(.646,.653,.531)*(1.-.368*streak),film,day);
}
// Heel joints and wear run down the flights. Using positions in the
// stack grid keeps a mark on the riser aligned with the stone above it.
vec3 libHillStone(vec3 rgb,vec3 q,vec3 n,vec3 r,float day){
  float along=q.y;
  bool upper=along>23.982;
  float start=upper?23.988:13.078;
  float span=upper?.41011765:.40936364;
  float off=along-start;
  float index=floor((off+.006)/span);
  if(along>22.084 && !upper)index=22.;
  float up=smoothstep(.1,.963,n.z);
  float x=q.x;
  float width=1.047;
  float u=(x-.319)/width+.5*mod(index,2.);
  float v=q.z*2.82+along*.7;
  float y=off-index*span;
  bool landing=along>=22.083 && along<23.98;
  bool apron=along<13.058;
  vec2 p=vec2(x,v);
  float w=.0013;
#ifdef DERIVATIVES
  w=max(.00042,.33*length(fwidth(p)));
#endif
  float close=1.-smoothstep(.012,.072,w);
  float seam=width*(.5-abs(fract(u)-.5));
  if(landing||apron){
    float len=apron?.3:.476;
    float joint=fract((along-(apron?12.175:22.084))/len);
    seam=min(seam,len*(.5-abs(joint-.5)));
    y=joint*len;
  }
  float line=(1.-smoothstep(.0017-w,.0028+w,seam))*min(1.,.006/w);
  float edge=(1.-smoothstep(.0007,.0015+w,abs(seam-.006)))*min(1.,.004/w);
  float slab=castNoise(vec2(floor(u),index)+.164);
  float grain=(castNoise(p*161.)*.153+castNoise(p*69.)*.086)*close;
  float coarse=castNoise(p*12.84)*.063;
  float rise=1.-up;
  float wear=castNoise(vec2(x*4.39,v*.66))+.28*castNoise(vec2(x*2.81,along*.2));
  float wet=smoothstep(.167,.502,wear+castNoise(p*21.44)*.26);
  float face=fract((q.z-.023)/.137625+.033);
  float stain=wet*(rise*(.36+.43*smoothstep(.3,.91,face))+.28*up);
  float run=1.-smoothstep(.0,.081,abs(span-y));
  float base=1.-smoothstep(.11,.394,face);
  float trim=1.-smoothstep(.003,.039,abs(y-.012));
  float tone=.851+.106*up-.062*rise-.225*stain-.163*run*up-.121*rise*base;
  tone+=.055*trim+.146*slab+grain+coarse+.107*edge;
  float rail=min(abs(x-2.468),min(abs(x-.31),abs(x-6.61)));
  float shade=exp(-rail*3.1);
  float glint=.116*pow(1.-abs(r.z),4.)*(1.-stain);
  float sky=smoothstep(0.,1.,day)*.72+.28;
  float lamp=exp(-.29*length(q.xy-vec2(.038,12.314)));
  vec3 lit=rgb*vec3(.986,1.,1.021)*tone*(1.-.224*shade-.404*line)+glint;
  return lit*sky+vec3(.483,.451,.319)*lamp*(1.-day);
}

// Anti-slip steel of the outdoor landing and fan treads. Turn the
// fine ribs with each sector. Dissolve them once they are subpixel.
vec3 libSpiralPlate(vec2 uv,float z,vec3 r,float day) {
  vec2 p=uv-vec2(4.547,28.094);
  float stepIndex=clamp(floor((z-4.8)*5.14706+.5)-1.,0.,19.);
  float tilt=(stepIndex+.5)*.314159265;
  vec2 st=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*p;
  bool fan=z>4.88 && z<8.8;
  vec2 tile=(fan?st:uv)*39.91;
  vec2 grid=fract(tile)-.5;
  float flip=mod(floor(tile.x)+floor(tile.y),2.)*2.-1.;
  vec2 uvw=vec2(grid.x+flip*grid.y,grid.x-flip*grid.y);
  vec2 edge=abs(uvw);
  float bead=1.-smoothstep(.068,.162,edge.x);
  float rib=bead*(1.-smoothstep(.298,.429,edge.y));
  float shine=(.448-r.z*.11)*clamp(uvw.x*8.,-.926,1.)*rib;
  float detail=1.;
#ifdef DERIVATIVES
  detail=1.-smoothstep(.076,.787,length(fwidth(tile)));
#endif
  float radial=length(p);
  float cover=1.-smoothstep(1.,1.73,radial);
  float shadow=1.-(1.-smoothstep(.146,.631,radial))*.442;
  shadow*=1.-.181*cover*(1.-smoothstep(4.96,7.69,z));
  if(z>8.8)shadow*=.581+.419*smoothstep(24.479,25.218,uv.y);
  float rim=pow(max(.0,1.-abs(r.z)),2.);
  float grain=.114*castNoise(uv*6.44)+detail*(.115*castNoise(tile*1.788)+shine);
  vec3 metal=vec3(.481,.495,.516)*(.914+grain+.188*rim);
  float sky=smoothstep(.06,.63,r.z);
  return shadow*(metal+.091*sky*rim)*mix(vec3(.377,.394,.422),vec3(.995,.995,.986),day);
}

// Folded silver skin of the pilotis. The two grids meet at the
// central recessed strip, at half the angle between the long sides.
vec3 libSoffit(vec3 p,vec3 r,float day) {
  float side=dot(p.xy,vec2(.43059,-.90255));
  float across=min(side,p.y);
  float axis=dot(p.xy,vec2(-.22075,.97534));
  vec2 uv=vec2(p.y<side?p.x:dot(p.xy,vec2(.90255,.43059)),across);
  vec2 pitch=vec2(1.172,1.103);
  vec2 ln=abs(fract(uv/pitch+vec2(.58,.446))-.5)*pitch;
  float ds=min(ln.x,ln.y);
  float w=.0009;
#ifdef DERIVATIVES
  w=max(.0004,.306*length(fwidth(uv)));
#endif
  float cut=1.-smoothstep(.0027-w,.0032+w,ds);
  float lip=1.-smoothstep(.0011,.0012+w,abs(ds-.006));
  float ridge=1.-smoothstep(.049-w,.05+w,abs(axis));
  float edge=1.-smoothstep(.0,2.55,across);
  float bounce=pow(max(.0,1.-abs(r.z)),2.)*.049;
  float end=1.-smoothstep(3.61,21.48,p.x);
  float lift=exp(-abs(axis)*1.57)*.064;
  float sheen=.031*castNoise(floor(uv/pitch+.06)+.12);
  // A soft daylight return from the edges. The lights in the
  // diagonal recess take over when the paving is in shadow.
  float deep=smoothstep(.028,1.329,across);
  float sky=.164+.136*end+.119*edge+.048*day+.016*step(0.,axis);
  sky-=.106*deep+.055*smoothstep(20.45,31.58,p.x)*day;
  vec3 metal=vec3(.948,.935,.913)*(sky+sheen+.047*lip-lift)+bounce;
  metal*=1.-cut*.693*clamp(.009/w,0.,1.);
  float reveal=abs(fract(p.x/1.36)-.5);
  vec3 slot=mix(vec3(.171,.169,.153),vec3(.121,.122,.118),1.-smoothstep(.002,.008,reveal));
  return mix(metal,slot,ridge);
}

vec3 libWeb(vec3 rgb,vec3 q,vec3 n,vec3 r,float day) {
  float c=clamp(abs(r.z),0.,1.);
  float rim=.094*pow(1.-c,3.);
  float head=smoothstep(2.83,3.68,q.z);
  float base=1.-smoothstep(.09,.53,q.z);
  float normal=.046*n.x-.035*n.y+.072*n.z;
  float tone=.648+.183*day+normal-head*.212-base*.125;
  vec3 sky=vec3(.926,.961,1.)*day;
  vec3 wash=vec3(1.,.933,.812)*(1.-day);
  float hot=(.04+.073*pow(max(0.,-r.z),4.))*smoothstep(1.95,3.47,q.z);
  return rgb*vec3(.989,.995,.999)*tone+sky*(.731*rim+.026)+wash*(hot+.042);
}
// Narrow, staggered purple-grey pavers of the upper forecourt. The
// long axis follows the approach perpendicular to the threshold mat.
vec3 libPaver(vec2 uv) {
  vec2 pitch=vec2(.096,.292);
  vec2 cell=uv/pitch;
  cell.y+=.5*mod(floor(cell.x),2.);
  vec2 d=pitch*(.5-abs(fract(cell)-.5));
  float sd=min(d.x,d.y);
  float w=.0014;
#ifdef DERIVATIVES
  w=max(.0006,.424*length(fwidth(uv)));
#endif
  float resolved=1.-smoothstep(.006,.037,w);
  float joint=(1.-smoothstep(.002-w,.002+w,sd))*resolved;
  float edge=1.-smoothstep(.001,.001+w,abs(sd-.004));
  float shade=castNoise(floor(cell)+.047);
  vec3 brick=mix(vec3(.331,.301,.304),vec3(.565,.532,.503),.45+.918*shade);
  brick+=vec3(.054,.028,.011)*castNoise(floor(cell).yx*2.);
  brick+=.081*edge*resolved-.042*sqrt(resolved)*castNoise(uv*32.);
  return mix(brick,vec3(.272,.255,.244),joint*.516);
}
// The diagonal promenade has pale flags. In the darker field the
// stretcher bond continues across the covered approach. November 4
// frame 25.49 shows the flat stone nosings and longitudinal drain.
vec3 libPromenade(vec2 uv) {
  vec2 pitch=vec2(1.203,.395);
  vec2 cell=uv/pitch;
  cell.x+=.33333*mod(floor(cell.y),3.);
  vec2 d=pitch*(.5-abs(fract(cell)-.5));
  float sd=min(d.x,d.y);
  float w=.002;
#ifdef DERIVATIVES
  w=clamp(.35*length(fwidth(uv)),.00075,.086);
#endif
  float joint=1.-smoothstep(.003-w,.003+w,sd);
  float tone=castNoise(floor(cell)+.079);
  float grain=castNoise(uv*55.)+.62*castNoise(uv*9.713);
  vec3 face=vec3(.762,.745,.71)+tone*vec3(.166,.171,.184)+grain*.043;
  return mix(face,vec3(.305,.294,.274),joint*(1.-smoothstep(.012,.097,w)));
}

float libDisc(vec2 p) {
  return 1./(1.+.37*dot(p,p));
}
vec3 libField(vec3 rgb,vec2 a,vec3 r,float day,bool line) {
  vec2 uv=mat2(.94378,.33056,-.33056,.94378)*(a-vec2(-4.845,13.313));
  vec2 along=mat2(.9038,.428,-.428,.9038)*a;
  float d=a.y-.00220747*a.x-2.18327;
  vec3 face=rgb;
  if(!line) {
    bool stone=along.x>.405 && along.x<10.392 && d<-.236;
    if(stone)face=libPromenade(along);
    else face=libPaver(uv);
    if(abs(d)<.237 && a.x> -6.315 && a.x<25.516) {
      float aa=.0011;
#ifdef DERIVATIVES
      aa=clamp(.356*length(fwidth(a)),.0005,.047);
#endif
      float joint=abs(fract(a.x/.094)-.5)*.094;
      float groove=1.-smoothstep(.003-aa,.003+aa,joint);
      float strip=1.-smoothstep(.039-aa,.039+aa,abs(d-.121));
      float ridge=1.-smoothstep(.002-aa,.002+aa,abs(fract((d-.121)/.017)-.5)*.017);
      float m=.476-.263*groove+.091*castNoise(vec2(floor(a.x/.094),0.));
      m=mix(m,.142+.217*ridge,strip);
      m*=.63+.37*smoothstep(.001,.009,.237-abs(d));
      face=vec3(.971,.942,.907)*m;
    }
  }
  // The diagonal wing is open below the lower steel plate. Keep a
  // short contact shadow around the curb and both feet, independently
  // of building shadows on the terrain layer below the pilotis.
  vec2 ortho=mat2(.43,.903,-.903,.43)*(a-vec2(-2.117,8.733));
  float pier=length(max(abs(ortho)-vec2(.248,1.796),0.));
  float outside=dot(a-vec2(-12.111,-13.515),vec2(.903,-.43));
  float spot=1.-smoothstep(-.406,2.35,outside);
  float shade=spot*smoothstep(-13.2,-11.879,a.x);
  float threshold=1.-smoothstep(.026,.654,abs(uv.y));
  float edge=min(abs(a.x+7.25),abs(a.x+11.682));
  float curb=max(edge,max(-5.96-a.y,a.y-7.851));
  float lip=1.-smoothstep(.016,.353,curb);
  float foot=1.-smoothstep(.04,.489,pier);
  float west=1.-smoothstep(.006,.292,a.x+13.634);
  float oc=1.-.163*lip-.391*foot-.216*west-.178*threshold;
  float lamp=libDisc(a-vec2(-1.923,-2.65))+libDisc(a-vec2(8.532,-7.231))+
      libDisc(a-vec2(-8.411,-16.682))+libDisc(a-vec2(1.918,-21.067))+
      libDisc(a-vec2(5.337,11.098));
  float hall=libDisc((a-vec2(-5.104,11.852))*.483);
  vec3 evening=vec3(.275,.296,.361)+vec3(.749,.645,.486)*lamp+vec3(.501,.46,.447)*hall;
  float wing=max(1.-smoothstep(-.73,2.674,a.x-.477*(a.y-12.08)+1.183),
    1.-smoothstep(.01,2.26,length(a-vec2(-1.63,10.606))));
  vec3 daylight=vec3(1.014,1.006,.991)-vec3(.339,.302,.261)*max(shade,wing*.841);
  float shine=pow(1.-clamp(abs(r.z),0.,1.),4.);
  return oc*(face*mix(evening,daylight,day)+vec3(.023,.027,.032)*shine*(.41+.59*day));
}
// 2F terrace and NW ramp. Work in the same local coordinates on
// both sides of the curb. The long pavers continue down the slope.
vec3 libRoofCourt(vec3 rgb,vec3 a,vec3 n,vec3 r,float day) {
  float ramp=.62*clamp((a.y-28.935)/16.695,0.,1.);
  float z=a.z-4.8+ramp;
  float wash=1.-smoothstep(.25,3.9,distance(a.xy,vec2(-10.43,24.648)));
  vec3 night=vec3(.238,.287,.354);
  float glow=1.-smoothstep(.03,1.137,distance(a.xy,vec2(-9.894,29.095)));
  vec3 lamp=vec3(1.,.894,.678)*glow*glow;
  if(n.z>.92 && z<.12) {
    vec3 c=libPaver(a.xy-vec2(-10.937,24.587));
    float west=smoothstep(-13.802,-13.38,a.x);
    float end=length(max(abs(a.xy-vec2(-12.17,36.52))-vec2(.164,9.683),0.));
    float occlusion=.725+.275*min(west,smoothstep(.0,.36,end));
    float spot=pow(max(.0,dot(r,normalize(vec3(-.02,-.955,.302)))),9.);
    vec3 pool=night+wash*vec3(.542,.516,.472)+.119*spot+.876*lamp;
    float shade=.794+.146*smoothstep(25.18,26.28,a.y);
    return c*occlusion*mix(pool,vec3(shade+.047*spot),day);
  }
  float u=abs(n.y)>.65 ? a.x : a.y;
  float along=a.y-26.824;
  vec3 wall=rgb;
  if(a.x> -12.41 && a.y>26.77 && abs(n.z)<.24) {
    // From the end-on view at 846.93: twelve courses below the cap.
    float reach=(abs(n.y)>.65 ? -a.x-12.012 : along);
    vec2 cell=vec2(reach/.284,(1.24-z)/.103);
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 d=(.5-abs(fract(cell)-.5))*vec2(.284,.103);
    float w=.001;
#ifdef DERIVATIVES
    w=clamp(.46*length(fwidth(vec2(reach,z))),.0005,.046);
#endif
    float joint=1.-smoothstep(.005-w,.005+w,min(d.x,d.y));
    vec3 face=vec3(.819,.755,.675)+.161*castNoise(floor(cell)+.124);
    face+=.053*castNoise(vec2(u,z)*94.);
    wall=mix(face,vec3(.524,.504,.446),joint*(1.-smoothstep(.012,.044,w)));
  }else if(abs(n.z)<.56){
    vec2 uv=vec2(u,z);
    wall=vec3(.715,.693,.647)+.068*castNoise(uv*5.1)+.041*castNoise(uv*48.);
    vec2 d=abs(fract((uv+vec2(.074,.307))/vec2(1.376,1.29))-.5);
    wall*=.875+.125*smoothstep(.001,.004,min(d.x,d.y));
    wall*=.848+.152*smoothstep(.003,.012,abs(z-.966));
  }
  float oc=.71+.29*smoothstep(.006,.263,z);
  vec3 nightLight=night+.362*wash+vec3(.723,.649,.505)*exp(-abs(z-.194)*2.94)*wash;
  return wall*oc*mix(nightLight+.577*lamp,vec3(.905+.083*n.z),day);
}
// Galvanised panels over the west light slot. The finer bars resolve
// into a single soft reflection away from the edge of the pilotis.
vec3 libSlot(vec2 a,vec3 r,float day) {
  vec2 p=a-vec2(-13.609,-3.769);
  float w=.00082;
#ifdef DERIVATIVES
  w=clamp(.411*length(fwidth(a)),.0003,.047);
#endif
  float rail=abs(fract(p.y/.061)-.5)*.061;
  float web=abs(fract(p.x/.032)-.5)*.032;
  float tie=abs(fract(p.y/1.036+.5)-.5)*1.036;
  float slat=1.-smoothstep(.003-w,.003+w,rail);
  float brace=1.-smoothstep(.001-w,.001+w,web);
  float edge=1.-smoothstep(.013-w,.014+w,tie);
  float shade=.317+.318*slat+.083*brace;
  float metal=mix(shade,.425,smoothstep(.002,.0065,w));
  metal=mix(metal,.197,edge*(1.-smoothstep(.015,.044,w)));
  metal+=.217*(1.-smoothstep(.001,.002+w,abs(tie-.008)))*(1.-smoothstep(.006,.031,w));
  float collar=1.-smoothstep(.003,.011,w);
  float nut=length(vec2(min(abs(p.x-.092),abs(p.x-1.397)),tie-.069));
  metal+=collar*(.23*(1.-smoothstep(.01,.014,nut))-.4*(1.-smoothstep(.006,.01,nut)));
  float frame=min(p.x,1.49-p.x);
  metal=mix(.485,metal,smoothstep(.01,.024,frame));
  float crease=1.-smoothstep(.0,.4,abs(a.y+5.064));
  float shadeV=1.-smoothstep(.04,.575,length(max(abs(a-vec2(-11.94,8.19))-vec2(.183,1.659),0.)));
  float m=.725+.275*smoothstep(.0,.43,p.x)-.365*shadeV;
  float skim=pow(1.-clamp(abs(r.z),0.,1.),3.);
  vec3 sky=vec3(.836,.941,1.);
  vec3 lit=mix(vec3(.29,.304,.332),sky*1.127,day);
  return lit*(m*(metal+.088*skim)+.019*crease);
}
vec3 libGardenWall(vec3 a,vec3 n,float day) {
  vec2 uv=a.yz;
  float w=.0007;
#ifdef DERIVATIVES
  w=clamp(.41*length(fwidth(uv)),.0003,.047);
#endif
  vec2 hole=abs(fract((uv-vec2(.036,.262))/vec2(.612,.496)+.5)-.5)*vec2(.612,.496);
  float seam=abs(fract((uv.x+.28)/3.06+.5)-.5)*3.06;
  float grain=castNoise(uv*55.)+.571*castNoise(uv*5.67)+.671*castNoise(uv*.671);
  float edge=1.-smoothstep(.007-w,.007+w,seam);
  float dotMark=1.-smoothstep(.014-w,.014+w,length(hole));
  float ambient=.799+.184*smoothstep(.02,.33,a.z);
  if(n.z>.5)ambient=1.03;
  else ambient*=1.-.343*dotMark-.585*edge;
  float wash=smoothstep(2.84,8.12,a.y);
  vec3 lamp=vec3(.184,.204,.238)+vec3(.34,.299,.23)*wash;
  return (vec3(.818,.787,.742)+.087*grain)*ambient*mix(lamp,vec3(.87,.887,.91),day);
}
vec3 libEntrance(vec3 rgb,vec3 a,vec3 n,vec3 r,float day) {
  if(a.y>7.45 && n.z<-.91 && a.z<2.727 && a.z>2.63) {
    // The landing is in shade. Its pale jointed soffit catches light
    // from the open stair and the glazing on the two long faces.
    float entry=1.-smoothstep(7.561,9.62,a.y);
    float beam=castNoise(a.xy*83.)*.011;
    return rgb*(vec3(.851,.838,.802)+beam+.115*entry*day);
  }
  if(a.x< -11.85 && a.y>7.51 && rgb.r<.49 && n.x>.87) {
    // Reflect the three actual rows in the plane of the smoked glass.
    float dz=2.684-a.z;
    vec2 xy=a.xy+dz*r.xy/max(.019,r.z);
    vec2 v=(xy-vec2(-10.621,8.459))/vec2(1.585,1.447);
    vec2 lamp=clamp(floor(v+.5),vec2(0.),vec2(4.,2.));
    vec2 error=(v-lamp)*vec2(1.585,1.447);
    float d2=dot(error,error);
    float softness=.003+.004*dz;
    float hit=(1.-smoothstep(.69,1.65,d2/softness))+.37*exp(-d2/.078);
    hit*=smoothstep(.06,.22,r.z)*(1.-smoothstep(-.12,.04,xy.x+6.21-.4754*(xy.y-7.53)));
    float edge=smoothstep(.014,.948,a.z)*(1.-smoothstep(2.428,2.78,a.z));
    float bands=1.-smoothstep(.012,.047,abs(fract(a.z*10.)-.5));
    return rgb*(.577+.22*edge+.076*day+.056*castNoise(a.yz*26.)-.081*bands)
      +vec3(.891,.871,.824)*hit+.048*pow(1.-abs(r.x),4.);
  }
  bool header=a.y>7.48 && a.y<7.61 && a.z>2.694 && rgb.r<.74 && rgb.b>.557;
  bool wall=rgb.r>.89 || header;
  bool curb=rgb.r>.74 && !wall;
  bool paver=wall || curb;
  bool face=abs(n.z)<.24;
  bool platform=a.y< -2.264;
  vec2 uv;
  vec2 pitch;
  float off=0.;
  if(wall) {
    // White glazed running bond. The donor inscriptions are too
    // small to read. Only the darker lines in the joints are shown.
    uv=vec2(dot(a.xy,vec2(n.y,-n.x)),a.z);
    pitch=vec2(.235,.0796);
    off=.5*mod(floor(uv.y/pitch.y),2.);
  } else if(curb) {
    pitch=vec2(.393,.255);
    uv=face?vec2(dot(a.xy,vec2(n.y,-n.x)),a.z):a.xy;
  } else {
    float along=face?a.z:platform?a.y+2.264:a.y<2.753?a.y+2.264:a.y<4.234?a.y-2.753:a.y-4.234;
    float depth=face?.152258:platform?.31:a.y<2.753?.3135625:a.y<4.234?.2962:.3134615;
    pitch=vec2(.090476,depth);
    uv=vec2(a.x+11.368,along);
  }
  vec2 cell=uv/pitch+vec2(off,0.);
  vec2 part=abs(fract(cell)-.5);
  vec2 edge=(.5-part)*pitch;
  float d=min(edge.x,edge.y);
  float width=.0015;
#ifdef DERIVATIVES
  vec2 field=fwidth(uv);
  width=max(.00054,.417*length(field));
#endif
  float resolved=1.-smoothstep(.005,.034,width);
  float grout=paver?.0026:.0024;
  float joint=(1.-smoothstep(grout-width,grout+width,d))*resolved;
  float lip=(1.-smoothstep(.001,.001+width,abs(d-grout-.0016)))*resolved;
  float grain=castNoise(uv*153.)*clamp(.004/width,0.,1.);
  float tiny=castNoise(uv*46.);
  float tone=castNoise(floor(cell)+.06);
  vec3 albedo=rgb;
  if(header)albedo*=.742+.173*day;
  if(!paver)albedo*=mix(vec3(1.006,1.068,1.079),vec3(.962,1.108,1.175),1.-day);
  albedo*=1.+(wall?.064:.153)*tone+.081*grain+.048*tiny+.08*lip;
  vec3 mortar=paver?vec3(.548,.523,.478):vec3(.679,.64,.593);
  albedo=mix(albedo,mortar,joint*(paver?.504:.576));
  // Short tread shadows from the nosings in the direction of ascent.
  if(!paver&&!face&&!platform) {
    float back=mix(.77,1.,smoothstep(.0,.066,fract(cell.y)*pitch.y));
    albedo*=mix(1.,back,resolved);
  }
  float ambient=.657+.138*clamp(n.z,0.,1.)+.085*n.x;
  float mouth=smoothstep(-.12,4.8,a.y);
  float under=smoothstep(7.12,8.669,a.y);
  float bounced=.093+.132*mouth+.045*under;
  vec3 f=vec3(.991,.946,.922)*(ambient+.149*bounced);
  f+=vec3(.233,.263,.304)*day*(1.-.58*under);
  // The white recessed strip faces the steps from the western wall.
  // Its line source crosses the two grip bars before reaching the
  // broad lane, producing the short sawtooth in the shadow at night.
  vec2 point=vec2(-11.207,2.34);
  float dx=a.x-point.x;
  float hit=mix(2.34,a.z,clamp((-10.102-point.x)/max(.029,dx),0.,1.));
  float at=clamp(4.72-(a.y+2.264)*.516,2.132,4.72);
  if(a.y>4.234)at=clamp(2.132-(a.y-4.234)*.486,0.,2.132);
  float shade=1.;
  if(dx>1.105) {
    float rail=min(abs(hit-at-.779)-.089,abs(hit-at-.676)-.024);
    float posts=abs(fract((a.y-4.347)/.942)-.5);
    shade=.296+.704*smoothstep(-.032,.096,rail);
    shade*=.597+.403*smoothstep(.011,.109,posts);
  }
  float band=smoothstep(2.52,4.26,a.y)*(1.-smoothstep(7.44,9.076,a.y));
  vec2 dir=point-a.xz;
  float lambert=max(.085,dot(n.xz,dir)/max(.132,length(dir)));
  float glow=band*shade*(.158+.762*lambert)/(1.+dot(dir,dir)*.136);
  f=f*(.467+.533*day)+vec3(1.,.948,.858)*glow*(1.42-day);
  // The second run is washed from the same side (624.1 s). Its
  // moving shadow edge crosses each riser, then turns onto the tread.
  // Only the light is seen here. No conjectural second fitting.
  if(a.y<4.58 && a.y> -3.78) {
    float climb=clamp(4.72-(a.y+2.264)*.5158,2.132,4.72);
    float lift=climb+1.69;
    float yHit=mix(lift,a.z,clamp(1.105/max(.029,dx),0.,1.));
    float overlap=abs(yHit-climb-.774)-.119;
    float crossBar=dx<1.105?1.:.247+.753*smoothstep(-.014,.067,overlap);
    float foot=abs(fract((a.y+2.264)/.94069)-.5);
    float stem=dx<1.105?1.:.531+.469*smoothstep(.017,.137,foot);
    float fade=smoothstep(-3.78,-2.156,a.y)*(1.-smoothstep(2.629,4.58,a.y));
    float spread=.631/(1.+.232*dx*dx);
    float lamp=.213+.671*crossBar*stem;
    if(wall)lamp*=a.x< -10.11?.714:1.539;
    f+=fade*vec3(.982,.971,.914)*(1.-.913*day)*(.096+lamp*spread);
  }
  if(wall)f+=vec3(.204,.187,.165)*under;
  if(header)f+=vec3(.177,.168,.162)*(1.-smoothstep(2.66,3.41,a.z));
  float hallLight=smoothstep(7.37,9.85,a.y);
  f=mix(f,vec3(1.039,1.009,.947),.879*hallLight);
  float sheen=pow(max(0.,r.z),4.)*(.046+.061*day);
  if(wall)sheen+=.091*pow(max(0.,abs(r.y)),19.)*band;
  return albedo*(f+sheen)+.012;
}
`;
