// S__47112218, 19, 23, 26. About fifty courses at the 4.57 m
// corner. The joints fan out over the concave apron, but advance
// a quarter of a stretcher per course along the vertical return.
export const CERAMIC_SURFACE=`
vec3 libCeramic(vec3 rgb,vec3 q,vec3 n,vec3 r,float day) {
  bool bent=rgb.b>.81;
  bool inset=!bent && rgb.r<.75;
  mat2 a=mat2(.90254775,-.43058978,.43058978,.90254775);
  vec2 p=a*q.xy;
  float h=q.z-.25;
  float t=dot(rgb.rg,vec2(256.,1.))*(255./1024.);
  float v=length(q-vec3(31.269,41.738,.25));
  vec2 uv=vec2(abs((a*n.xy).x)>.6?24.206-p.y:46.194-p.x,h);
  vec2 pitch=vec2(.292,.0914);
  if(bent)uv=vec2(t,v);
  // The adjoining pavers stop at a straight joint. Sight lines to
  // this joint in 14, 15, 21 and 22 converge at about t = 47.6 m.
  bool straight=bent && n.z>.71 && p.x>47.613;
  if(straight)uv=vec2(p.x-47.613,p.y);
  vec2 cell=uv/pitch;
  float row=floor(cell.y);
  if(bent && !straight)cell.x*=((row+.5)*pitch.y)/max(.0457,v);
  cell.x+=.25*mod(row,4.);
  vec2 phase=fract(cell)-.5;
  vec2 edge=(.5-abs(phase))*pitch;
  vec2 filt=vec2(.002);
#ifdef DERIVATIVES
  // At a row boundary (or the seam where two triangles meet) use
  // continuous, unshifted coordinates for the pixel footprint.
  filt=max(vec2(.00067),.496*fwidth(uv));
  if(bent && !straight)filt.x=max(.0007,.497*v*fwidth(t/max(v,.0457)));
#endif
  float apron=smoothstep(.32,.986,n.z);
  float close=1.-smoothstep(.009,.046,filt.y);
  float grain=libGreen3(q*44.1)*.068+libGreen3(q*177.)*.061;
  float stain=libGreen3(q*1.56)+.66*libGreen3(q*6.82);
  float dark=smoothstep(.086,.447,stain);
  float rim=1.-smoothstep(.0,.296,h);
  float sand=clamp(.267*rim+.42*apron+.093*dark,.0,1.);
  float width=.00337+.0029*sand+.0009*apron;
  vec2 joint=(1.-smoothstep(width-filt,width+filt,edge));
  joint*=min(vec2(1.),1.23*width/filt);
  joint=mix(joint,vec2(2.*width)/pitch,smoothstep(.153,.481,filt/pitch));
  vec2 bevel=smoothstep(width-filt,width+.001+filt,edge)*
    (1.-smoothstep(width+.002-filt,width+.0037+filt,edge));
  float shine=(.13*sign(phase.x)*bevel.x+.157*sign(phase.y)*bevel.y)*close;
  float k=castNoise(floor(cell)+.043);
  float rare=smoothstep(.317,.414,k);
  float spread=1.-smoothstep(.041,.116,filt.y);
  float tinge=spread*(.101*k-rare*(bent?.198+.131*apron:.102));
  vec3 tone=vec3(.855,.837,.803)+tinge+.066*stain+.044*libGreen3(q*.661);
  tone+=vec3(.021,.014,-.007)*k+shine+grain*close;
  tone-=vec3(.252,.239,.212)*sand*(.31+dark);
  tone-=.077*rim;
  float seam=joint.x+joint.y-joint.x*joint.y;
  vec3 mortar=mix(vec3(.328,.314,.295),vec3(.168,.147,.134),sand);
  vec3 base=mix(tone,mortar,clamp(seam,0.,1.));
  // The tree shades the upper outside corner. The stone at the
  // toe sees more sky and catches a broken highlight on its glaze.
  float rise=smoothstep(3.831,4.71,h);
  float hood=1.-smoothstep(1.57,9.271,distance(q.xy,vec2(35.1,38.52)));
  float occlusion=inset?.871-.26*clamp((46.197-p.x)/1.6,.0,1.)-.167*smoothstep(1.44,2.614,h):1.;
  float shade=.868+.092*n.z-.063*n.x-.153*hood*rise;
  if(bent) {
    float toward=1.-smoothstep(.6,3.482,v-t*.191);
    shade-=.055+.176*(1.-apron)*smoothstep(27.88,31.63,q.x)+.094*toward;
  }
  shade+=.124*smoothstep(.397,1.,-n.y)+.092*(1.-hood)-.092*rim;
  float cloud=smoothstep(.22,.835,r.z)*(.098+.062*libGreen3(r*5.24));
  float sparkle=(cloud+.056*apron+.077*max(.0,-n.y))*occlusion*(1.-seam);
  vec3 tile=occlusion*(base*shade+vec3(.902,.943,1.)*sparkle);
  if(bent){
    // Broken lines of cedar needles collect on the nearly flat
    // courses. Use a metre-scale field so the pattern stays on the
    // stone as one walks around it. Debris collects at the joint.
    float scatter=castNoise(p*4.69)+.614*castNoise(p*15.26);
    float loose=smoothstep(.354,.559,scatter);
    float join=1.-smoothstep(.023,.073,abs(p.x-47.613)+.059*scatter);
    float grain=castNoise(p*mat2(191.,-64.,-47.,9.));
    float litter=smoothstep(.029,.361,grain+.311*scatter)*apron*close;
    float dirt=apron*clamp(.102+join*.83+loose*.711,.0,1.);
    float wear=(straight?.879:1.)-.232*loose*apron;
    vec3 fawn=vec3(.333,.192,.121)+.175*grain;
    tile=mix(tile*wear,fawn,dirt*(.331+.735*litter));
    // Soft contact around the shrub at the transition to the soil.
    float bush=1.-smoothstep(.264,1.036,distance(q.xy,vec2(37.8,35.42)));
    float post=1.-smoothstep(.012,.335,distance(q.xy,vec2(39.038,35.424)));
    post+=1.-smoothstep(.012,.391,distance(q.xy,vec2(40.159,33.78)));
    tile*=1.-.442*max(bush,post);
  }
  return tile*mix(vec3(.199,.24,.327),vec3(1.),day);
}

// Narrow sawn stone outside the recessed door. The hand-set tiles
// of the apron stop here. Dark organic mulch under the cedar.
vec3 libLane(vec3 q,vec3 r,float day,bool mulch){
  mat2 m=mat2(.90254775,-.43058978,.43058978,.90254775);
  vec2 p=m*q.xy;
  float w=.002;
#ifdef DERIVATIVES
  w=max(.00069,.378*length(fwidth(p)));
#endif
  float close=1.-smoothstep(.009,.047,w);
  float a=castNoise(p*6.81);
  float b=castNoise(p*146.)+.613*castNoise(p*52.67);
  float c=castNoise(p*1.43);
  vec3 light=mix(vec3(.26,.27,.4),vec3(1.),day);
  if(mulch){
    float u=smoothstep(.17,.53,c+.726*a);
    float k=castNoise(p*.756);
    vec3 cocoa=mix(vec3(.223,.161,.142),vec3(.31,.202,.164),.591+k);
    vec3 grass=mix(vec3(.252,.282,.13),vec3(.337,.316,.183),.416+k);
    vec2 stripe=p*mat2(13.,-238.,-42.,-61.);
    float blade=castNoise(stripe);
    float needle=castNoise(vec2(stripe.y,stripe.x)*.303);
    vec3 base=mix(cocoa,grass,u);
    base+=.124*(.661*a+b*close)+close*(.119*blade+.091*needle);
    return max(vec3(.04),base)*light;
  }
  vec2 pitch=vec2(.293,.592);
  vec2 tile=p/pitch;
  tile.y+=mod(floor(tile.x),2.)*.5;
  float h=castNoise(floor(tile)+.173);
  float trim=.69+.31*smoothstep(-.1,.64,p.x-46.2);
  float f=1.-abs(p.y-35.298)/1.098;
  float gate=1.-.414*smoothstep(.009,.313,f)*(1.-smoothstep(44.574,46.836,p.x));
  vec2 edge=pitch*(.5-abs(fract(tile)-.5));
  float d=min(edge.x,edge.y);
  float mortar=1.-smoothstep(.002-w,.002+w,d);
  float relief=(1.-smoothstep(.001,.003+w,abs(d-.004)))*.054;
  vec3 body=vec3(.379,.359,.342)+h*.091+.033*c+.026*a;
  body+=close*(b*.113-.158*mortar+relief);
  float glint=smoothstep(-.15,.611,r.z)*.066;
  float hedge=smoothstep(49.288,50.624,p.x)*(1.-smoothstep(54.112,54.85,p.x));
  float opening=smoothstep(26.041,27.27,p.y)*(1.-smoothstep(29.16,30.17,p.y));
  return (body+glint)*gate*trim*(1.-.27*hedge*(1.-opening))*light;
}
`;
