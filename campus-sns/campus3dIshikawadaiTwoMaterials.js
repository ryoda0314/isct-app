// The frame is shared by the portico shadow, the smaller facing tiles
// on each column and the courses on the floor. The grime, porosity and
// the amount of lamplight on the tiles are estimates.
export const TWO_STONE=157/255, TWO_TERRACE=158/255;
export const TWO_VERTEX=`
  if(material>.6138 && material<.6213){
    vec2 q=p*vec2(1.,-.996676)-vec2(88.7074,-376.997);
    float s=dot(q,vec2(.120075,.992765)),d=dot(q,vec2(.992765,-.120075));
    v_uv=vec4(s,d,abs(n.x)>.72?s:d,a_pos.z-30.);
    v_finish.w=1.;
    v_color.rgb=clamp((a_color.rgb+.009)*(.825*(ambient+direct)+vec3(.177,.154,.139)),0.,1.)*u_alpha;
  }
`;
export const TWO_FRAGMENT=`
  if(mat>.6138 && mat<.6213){
    float h=v_uv.w;
    vec2 p=v_uv.xy;
    bool floorTile=mat>.6179;
    bool under=v_finish.z<-.254;
    float offset=min(min(abs(p.x-22.019),abs(p.x-24.465)),min(abs(p.x-26.909),abs(p.x-29.343)));
    bool post=!floorTile && p.y>2.551 && p.y<3.284 && h<3.982 && offset<.321 && !under;
    float relief=1.-smoothstep(38.,82.,v_finish.y);
    float rim=min(p.x-20.112,31.143-p.x);
    float porch=smoothstep(-.67,1.57,rim)*(1.-smoothstep(2.45,5.336,p.y));
    porch*=1.-smoothstep(3.974,4.264,h);
    float lamp=0.;
    if(porch>.001){
      float x=abs(mod(p.x-23.578,1.764)-.882);
      float z=p.y-.021;
      lamp=1.-smoothstep(.074,1.866,length(vec2(x,z)));
      lamp*=1.-smoothstep(2.244,3.274,abs(p.x-26.21));
    }
    if(floorTile||post){
      vec2 st=floorTile && v_finish.z>.81?p:v_uv.zw;
      vec2 grid=post?vec2(.052,.049):
        (p.y>3.512?vec2(.568,.251):vec2(.213,.211));
      if(floorTile && v_finish.z<.65 && p.y<.25)grid=vec2(.129,.136);
      vec2 uv=st/grid;
      float fade=relief,gap=.0;
#ifdef DERIVATIVES
      vec2 span=fwidth(uv);
      vec2 joint=joints(uv,span,post?.102:.023);
      fade*=1.-smoothstep(.69,2.15,max(span.x,span.y));
      gap=joint.x+joint.y-joint.x*joint.y;
#endif
      float shade=stipple(floor(uv));
      float age=swell(st*vec2(2.72,2.416));
      col*=1.+(age-.483)*.119+fade*(shade-.483)*.093-.331*gap;
      if(post){
        float edge=smoothstep(.756,1.063,h)*(1.-smoothstep(3.55,4.01,h));
        col*=.658+.332*edge;
      }else{
        float foot=max(offset,abs(p.y-2.933));
        float dirt=.438*(1.-smoothstep(.23,.68,foot));
        dirt+=.108*(1.-smoothstep(.082,.836,p.y));
        if(p.y>3.521)dirt+=.247*(1.-smoothstep(.104,.773,min(p.x-21.233,30.641-p.x)));
        float base=1.-smoothstep(.012,.19,min(abs(h-.75),abs(h-1.05)));
        if(p.y<.111 && v_finish.z<.65)col*=vec3(1.107,.961,.89);
        if(p.y>3.49){
          float edge=abs(fract((h+.002)/.15)-.5);
          // Slightly scuffed noses and finer vertical streaks below
          // the overflow path. Do not hard-code these to a camera view.
          float streak=swell(vec2(st.x*10.8+.791*h,h*4.597+p.y*4.886));
          float pits=stipple(floor(vec2(st.x+.212*h,st.y)*128.));
          col*=.883+.14*streak+.083*smoothstep(.26,.5,edge)+.114*(pits-.5)*relief;
          dirt+=.076*smoothstep(.634,.941,shade);
        }
        col*=1.-dirt-.039*base;
        col+=vec3(.204,.146,.092)*lamp*u_night.x*opacity;
      }
    }else{
      vec2 wall=under?p:v_uv.zw;
      float grain=.649*swell(wall*3.287)+.351*swell(wall*16.984);
      float stain=swell(wall*vec2(1.28,.41));
      col*=1.+(grain-.505)*.205*relief+(stain-.474)*.072;
      // The beam is deeper and receives less bounce than the front.
      float weather=smoothstep(.1,.72,h)*(1.-smoothstep(3.412,4.015,h));
      if(!under && p.y<.05)col*=.817+.183*smoothstep(-.981,.007,p.y);
      if(!under)col*=1.-.128*porch*(1.-weather);
    }
    float cover=post?.192:(under?.286:.174);
    col*=1.-cover*porch-.21*(1.-smoothstep(.01,.637,h));
    // Pale bounce from the paving and diffuse daylight under the canopy.
    float open=smoothstep(-1.177,4.782,p.y);
    vec3 bounce=mix(vec3(.115,.104,.081),vec3(.191,.164,.121),open);
    float light=1.-u_night.x;
    if(floorTile){
      col+=bounce*(.962+.308*open)*light;
      if(p.y>3.51)col+=vec3(.051,.059,.047)*light;
      if(p.y<1.07 && h<1.057 && v_finish.z<.57)col=mix(col,vec3(.756,.604,.472)*opacity,.217*light);
    }
    if(under||post)col+=bounce*(under?.364:.382)*light;
    if(porch>.001 && !post){
      float nook=(1.-smoothstep(1.216,3.56,p.y))*porch;
      float stone=1.-.213*(1.-smoothstep(.34,1.73,min(abs(p.x-23.093),abs(p.x-28.86))));
      float lampArea=1.-smoothstep(3.65,3.742,h);
      if(under)col+=vec3(.284,.282,.264)*light*lampArea*nook*(.711+.289*lamp)*stone;
      if(!floorTile && !under && p.y<.041)col+=vec3(.161,.15,.144)*light*lamp*stone;
      if(floorTile)col+=vec3(.128,.116,.098)*light*lamp*nook;
      if(floorTile && h<1.08 && p.y<.361){
        float nose=smoothstep(.005,.071,abs(mod(h-.002,.15)-.075));
        col*=.918+.076*nose;
      }
      if(!floorTile && p.y>1.54)col*=1.-.236*nook;
      col*=1.-.127*nook*smoothstep(3.74,3.98,h);
    }
    if(floorTile && v_finish.z>.784){
      // Fine aggregate on the two narrow auxiliary plates. Restrict
      // the treatment to the plane of the plate above the treads.
      bool outer=p.x>22.309 && p.x<23.407 && p.y>3.777 && p.y<5.551;
      bool inner=p.x>23.776 && p.x<24.846 && p.y>.024 && p.y<.823;
      float height=outer?.781-.4354*(p.y-3.78):1.077-.39464*(p.y-.033);
      if((outer||inner) && abs(h-height)<.03){
        float grit=stipple(floor(p*109.5));
        float fleck=swell(p*21.83);
        float rust=swell(p*4.761);
        float wear=1.-smoothstep(6.3,16.72,v_finish.y);
        col*=vec3(.772,.741,.728)*(.88+.242*rust+.292*wear*(grit+fleck-1.));
      }
    }
    col+=vec3(.029,.025,.019)*(1.-open)*lamp;
    if(under)col+=vec3(.236,.204,.163)*lamp*opacity*u_night.x;
    if(u_night.x>.015 && p.y>1.16 && p.y<6.77 && h<4.16){
      float dx=min(abs(p.x-22.019),abs(p.x-29.343));
      vec3 fromLamp=vec3(dx,p.y-3.4,h-3.34);
      float falloff=1./(1.+dot(fromLamp,fromLamp)*1.85);
      float forward=smoothstep(-1.46,.297,fromLamp.y);
      float pool=1.-smoothstep(1.,3.16,length(fromLamp.xy));
      float cone=forward*pool*(falloff+.119);
      col+=vec3(.735,.522,.348)*cone*u_night.x*opacity;
    }
  }
`;
