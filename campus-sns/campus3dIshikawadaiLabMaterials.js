// DSCN1780, the studded rubber surface leading to the west lab corridor.
// Metre axes are the same as those of the connector and its walk ramp.
// Only the two material bytes below need this secondary coordinate frame.
export const LAB_RUBBER=174/255, LAB_TERRAZZO=175/255;
export const LAB_VERTEX=`
  if(material>.6808 && material<.6877){
    vec2 north=vec2(.120066,.992765);
    vec2 east=vec2(north.y,-north.x);
    vec2 q=p*vec2(1.,-.9966762)-vec2(81.716,-350.469);
    vec2 ray=eye.xy*vec2(-1.,.9966762);
    v_uv=vec4(dot(q,north),dot(q,east),dot(ray,north),dot(ray,east));
    v_finish.z=eye.z;
    v_finish.w=abs(n.z)<.12?-a_pos.z:0.;
  }
`;
export const LAB_FRAGMENT=`
  if(mat>.6808 && mat<.6877){
    vec2 q=v_uv.xy;
    float grain=swell(q*118.)-.5;
    float rough=swell(q*7.17)-.5;
    float reach=smoothstep(-4.2,.1,q.y);
    float border=smoothstep(.33,.88,abs(q.x));
    float day=1.-.258*u_night.x;
    if(v_finish.w< -1.){
      // Reflection from the I2 lobby into the relieved glass. Metal wire
      // is resolved by physical pitch and fades below the pixel footprint.
      float z=-v_finish.w-31.05;
      vec2 st=vec2(q.x+.479,z);
      vec3 ray=vec3(v_uv.zw,-v_finish.z);
      ray.y=abs(ray.y);
      vec2 mirror=st+ray.xz*1.46/max(.36,ray.y);
      float joint=abs(fract(st.x/.043)-.5);
      float w=.048;
#ifdef DERIVATIVES
      w=clamp(fwidth(st.x)*13.,.013,.462);
#endif
      float wire=1.-smoothstep(.01-w,.014+w,joint);
      float wall=1.-smoothstep(.08,.122,abs(mirror.x+.241));
      float sky=smoothstep(.537,.863,mirror.y+.182*mirror.x);
      float rim=1.-smoothstep(.042,.073,abs(mirror.x+.35));
      float low=1.-smoothstep(-.58,.13,mirror.y);
      float floorMix=1.-smoothstep(-.064,.02,mirror.y);
      float skyTexture=swell(mirror*46.)*.32+swell(mirror*23.)*.28+swell(mirror*8.)*.4;
      vec3 lobby=mix(vec3(.23,.21,.194),vec3(.318,.339,.295),smoothstep(-.24,.15,z));
      lobby*=.72+.317*wall+.19*smoothstep(.142,.848,z)-.141*smoothstep(.12,.301,abs(mirror.x+.17));
      lobby=mix(lobby,vec3(.321,.303,.287),.79*floorMix);
      lobby+=vec3(.116,.097,.084)*rim;
      lobby+=vec3(.203,.196,.193)*low*(1.-smoothstep(.114,.424,abs(mirror.x+.474)));
      lobby*=.506+.494*smoothstep(.004,.592,length(ray.xz)/max(.314,ray.y));
      lobby+=vec3(.591,.654,.767)*sky*smoothstep(.36,.756,skyTexture)*(1.-smoothstep(.86,2.7,ray.y));
      col=opacity*day*(lobby*(1.-.271*wire*(1.-smoothstep(.068,.31,w))+.073*grain)
           +vec3(.077,.054,.04)*(1.-smoothstep(.04,.514,z)));
    }else if(mat<.684){
      float pitch=.0181;
      vec2 tile=q/pitch;
      float w=.088;
#ifdef DERIVATIVES
      w=clamp(length(fwidth(tile))*.207,.024,.58);
#endif
      vec2 d=fract(tile)-.5;
      float r=length(d);
      float face=1.-smoothstep(.33-w,.378+w,r);
      float rim=smoothstep(.153-w,.282+w,r)*(1.-smoothstep(.299-w,.392+w,r));
      float light=(.1+d.x*1.257-d.y*.981)*rim*(1.-smoothstep(.124,.444,w));
      vec3 rubber=mix(vec3(.408,.347,.323),vec3(.661,.511,.434),.36+.536*reach+.193*rough);
      vec2 tiles=abs(fract(q/.4525+.07)-.5);
      float seam=smoothstep(.496,.5,max(tiles.x,tiles.y));
      float flash=1.-smoothstep(.0,.721,length((q-vec2(-.232,-1.12))*vec2(1.,1.46)));
      float ao=1.-.32*border-.22*smoothstep(-.14,-.037,q.y);
      col=opacity*day*ao*(rubber*(.91+.087*face+.129*light+.088*grain-.112*seam)+
        vec3(.132,.127,.167)*flash);
    }else if(q.y>.17){
      // Same physical lamp spacing as the 4 x 3 strips of i2-1f.
      // The foreground is a warm vitrified tile lit by the east door.
      vec2 tile=(q-vec2(.027,.211))/vec2(.443,.437);
      vec2 joints=abs(fract(tile)-.5);
      float w=.003;
#ifdef DERIVATIVES
      w=clamp(.236*length(fwidth(q)),.001,.042);
#endif
      float grout=(1.-smoothstep(.001,.003+w,.44*(.5-max(joints.x,joints.y))))*.004/(.003+w);
      float enamel=swell(floor(tile)*1.592);
      float facing=1.-min(1.,abs(v_finish.z)/max(.21,v_finish.y));
      vec2 light=q+v_uv.zw*2.967/max(.23,abs(v_finish.z));
      vec2 lane=vec2(clamp(2.8*floor(.5+light.x/2.8),-5.6,2.8),
        light.y<3.876?2.376:light.y<6.796?5.376:8.176);
      vec2 strip=max(vec2(0.),abs(light-lane)-vec2(.084,.604));
      float lamp=1.-smoothstep(.02,.387,length(strip));
      float rim=length(q-vec2(-2.793,5.175));
      float ring=1.-smoothstep(1.271,1.73,rim);
      vec2 plank=abs(q-vec2(-2.441,.446))-vec2(1.091,.213);
      float bench=1.-smoothstep(.0,.261,length(max(vec2(0.),plank)));
      float shade=(1.-.527*ring)*(1.-.527*bench)*(.632+.368*smoothstep(.28,1.332,q.y));
      float sun=smoothstep(2.51,11.7,q.y);
      vec3 tileTint=mix(vec3(.342,.251,.161),vec3(.465,.357,.253),enamel);
      tileTint*=.804+.176*sun+.127*grain+.103*rough-.248*grout;
      tileTint+=vec3(.928,.854,.723)*facing*(.054+.171*lamp+.114*sun);
      col=opacity*day*tileTint*shade;
    }else{
      float facing=abs(v_finish.z)/max(.18,v_finish.y);
      vec2 proj=q+v_uv.zw*2.906/max(.45,abs(v_finish.z));
      float spot=1.-smoothstep(.037,.295,length(vec2(proj.x,mod(proj.y+2.172,3.)-1.5)));
      float streak=1.-smoothstep(.22,.92,abs(proj.x-.184*sin(proj.y*2.23)));
      vec2 t=abs(fract(q/.45+.013)-.5);
      float joint=smoothstep(.491,.5,max(t.x,t.y));
      float end=smoothstep(9.57,14.08,-q.y);
      vec3 body=vec3(.333,.311,.278)*(.874+.274*grain+.113*rough-.175*joint);
      float lamp=(.141*streak+spot*.08+.238*end)*(.18+.82*(1.-facing));
      vec2 box=abs(q-vec2(.475,-3.061))-vec2(.169,.232);
      float occl=1.-.411*(1.-smoothstep(.002,.284,length(max(vec2(0.),box))));
      col=opacity*day*(body+vec3(.942,.954,1.)*lamp)*(1.-.43*border)*occl;
    }
  }
`;
