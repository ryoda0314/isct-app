// Tile faces and real nosings are geometry. These vary the wear on
// each tread, the indirect light under the eaves, the contact with
// the planter and the moving light from the southern court trees.
export const SOUTH_PAVING=192/255, SOUTH_BOND=135/255;
export const SOUTH_VERTEX=`
  if(abs(material*255.-135.)<.25){
    vec2 q=p*vec2(1.,-.9966762);
    bool hall=q.x<95.;
    q-=hall?vec2(58.619203,-509.81219):vec2(128.703723,-451.1227);
    vec2 u=hall?vec2(.993254,-.115960):vec2(-.117774,-.993040);
    // Keep both horizontal components so tree shadows turn the corners.
    float axis=abs(dot(n.xy*vec2(1.,-1.),u))>.67?2.:1.;
    v_uv=vec4(dot(q,u),dot(q,vec2(u.y,-u.x)),a_pos.z-(hall?24.9:27.728),hall?axis:-axis);
    v_color.rgb=(.771*(ambient+direct)+vec3(.209,.202,.187))*a_color.rgb*u_alpha;
    v_finish.w=1.;
  }
  if(abs(material*255.-192.)<.25){
    vec2 q=p*vec2(1.,-.9966762);
    bool hall=q.x<95.;
    q-=hall?vec2(58.619203,-509.81219):vec2(128.703723,-451.1227);
    vec2 u=hall?vec2(.993254,-.115960):vec2(-.117774,-.993040);
    v_uv=vec4(dot(q,u),dot(q,vec2(u.y,-u.x)),a_pos.z-(hall?24.9:27.728),hall?1.:0.);
    v_color.rgb=a_color.rgb*(.61*(ambient+direct)+.364*vec3(1.,.984,.96))*u_alpha;
  }
`;
export const SOUTH_FRAGMENT=`
  if(abs(mat*255.-135.)<.25){
    bool hall=v_uv.w>0.;
    vec2 q=v_uv.xy;
    float h=v_uv.z;
    bool side=abs(v_uv.w)>1.5;
    vec2 m=vec2(side?q.y:q.x,h)/(hall?vec2(.154,.0735):vec2(.123,.0615));
    bool cap=abs(v_finish.z)>.62;
    if(cap)m=q/vec2(.217,.121);
#ifdef DERIVATIVES
    vec2 aa=max(fwidth(m),vec2(.001));
#else
    vec2 aa=max(vec2(.013),vec2(.007,.014)*v_finish.y);
#endif
    m.x+=mod(floor(m.y),2.)*.5;
    vec2 cell=abs(fract(m)-.5);
    vec2 joint=smoothstep(vec2(.5)-aa-vec2(.042,.071),vec2(.5)+aa,cell)
      *(1.-smoothstep(vec2(.246),vec2(.785),aa));
    float tile=stipple(floor(m));
    float wear=swell(vec2(.762*m.x,.173*m.y));
    float weight=1.-smoothstep(.27,.74,max(aa.x,aa.y));
    col*=1.-.493*max(joint.x,joint.y)+weight*(tile-.5)*.093+.067*(wear-.51);
    col-=col*vec3(.096,.118,.143)*(1.-smoothstep(.261,.814,h));
    vec2 u=hall?vec2(.993254,-.115960):vec2(-.117774,-.993040);
    vec2 sun=vec2(dot(u,u_paverSun.xy),dot(vec2(u.y,-u.x),u_paverSun.xy));
    float slope=(side?sun.x:sun.y);
    float day=u_paverSun.z;
    float shade=1.-smoothstep(.051,hall?1.52:.43,(hall?7.52:12.27)-h);
    float reveal=0.;
    float lamp=0.;
    if(hall){
      vec2 door=(q-vec2(21.713,-9.257))*vec2(.681,1.);
      float alcove=1.-smoothstep(.23,2.263,length(door));
      float soffit=1.-smoothstep(.06,1.072,3.564-h);
      float overhang=1.-smoothstep(22.48,24.95,q.x);
      float underside=(1.-smoothstep(3.535,3.625,h))*soffit*smoothstep(-1.571,.017,q.y);
      reveal=alcove*.204+.295*underside+.426*overhang*step(-1.989,q.y)*step(4.,h);
      lamp=alcove*(1.-smoothstep(.2,3.41,abs(6.722-h)));
      lamp+=.75*(1.-smoothstep(.05,2.335,length(q-vec2(15.598,.092))))*
             (1.-smoothstep(.18,2.614,abs(h-3.48)));
      // Diffuse bounce into the east landing and under the overhang.
      col+=day*(.196+.169*alcove)*vec3(.823,.727,.623)*(side?.94:.453);
    }else{
      float foot=1.-smoothstep(-.32,1.165,q.y);
      reveal=.281*foot*(1.-smoothstep(.995,1.721,abs(q.x-4.815)));
      lamp=(1.-smoothstep(.186,2.673,abs(q.x-4.88)))*(1.-smoothstep(2.64,4.921,h));
    }
    vec2 sampleAt=q+sun*max(0.,(hall?8.64:6.731)-h);
    vec2 crown=hall?vec2(13.002,7.18):vec2(14.36,4.237);
    float tree=length((sampleAt-crown)*vec2(.978,1.082));
    vec2 second=hall?vec2(17.472,11.12):vec2(-1.07,10.385);
    float mask=1.-smoothstep(1.927,hall?5.74:4.78,min(tree,length(sampleAt-second)));
    mask*=1.-smoothstep(hall?7.17:6.817,hall?12.302:9.147,h);
    float mottling=swell(sampleAt*2.739)+.462*swell(sampleAt*6.801)+.295*swell(sampleAt*15.31);
    float shadeLeaf=mask*(.21+.737*smoothstep(.529,1.168,mottling));
    col*=1.-.19*shade-.793*reveal-.394*day*shadeLeaf;
    col+=day*vec3(.189,.162,.128)*smoothstep(.013,.57,slope)*
        (1.-shadeLeaf)*(1.-clamp(reveal*1.76,0.,1.))*(1.-shade);
    col+=u_night.x*lamp*vec3(.345,.239,.129);
  }
  if(abs(mat*255.-192.)<.25){
    bool hall=v_uv.w>.5;
    vec2 q=v_uv.xy;
    float h=v_uv.z;
    float near=1.-smoothstep(21.,53.,v_finish.y);
    bool upper=hall && q.y< -5.47;
    float s=hall?15.617:4.914;
    float w=hall?1.272:1.049;
    float inset=hall?.071:-.24;
    float shade=smoothstep(-.11,2.525,q.y+(hall?.233:-.684));
    float side=abs(q.x-s);
    float portal=(1.-smoothstep(w,w+1.113,side))*(1.-smoothstep(1.04,2.42,q.y));
    float wall=1.-smoothstep(-.069,.542,q.y-(hall?0.:1.055));
    float riser=abs(v_finish.z)<.35?1.:0.;
    float edge=hall?min(abs(q.x-11.794),abs(q.x-17.264)):min(abs(q.x-3.366),abs(q.x-6.529));
    float end=hall?3.054:4.021;
    float width=hall?.38475:.3250;
    bool steps=(hall?q.x>=11.721 && q.x<=17.281:side<1.725) && q.y>end-4.*width-.013 && q.y<end+.025;
    float joint=steps?mod(end+.003-q.y,width):.13;
    float weather=swell(q*vec2(4.326,3.67)+h);
    float dirt=(1.-smoothstep(.007,.079,width-joint))*(.791+.201*weather)*(1.-riser);
    dirt+=.649*(1.-smoothstep(.035,.491,edge))*(1.-smoothstep(end,end+.15,q.y));
    dirt+=.751*(1.-smoothstep(.055,.168,abs(h)));
    float wear=stipple(floor((q+vec2(.061,.027))*122.47)+floor(h*8.));
    float paint=1.+.153*(weather-.55)+near*.117*(wear-.493);
    paint*=1.032-.143*dirt-.118*wall-.079*riser;
    float reflection=1.-smoothstep(.113,1.253,abs(q.y+inset));
    vec2 tangent=hall?vec2(.993254,-.115960):vec2(-.117774,-.993040);
    vec2 sun=vec2(dot(tangent,u_paverSun.xy),dot(vec2(tangent.y,-tangent.x),u_paverSun.xy));
    vec2 leaf=q+sun*(hall?7.4:5.8);
    float tree=hall?length(leaf-vec2(14.057,9.752)):length(leaf-vec2(14.395,4.09));
    float root=hall?length(leaf-vec2(13.,7.13)):length(leaf-vec2(-1.01,10.4));
    float under=1.-smoothstep(2.73,5.73,min(tree,root));
    float fleck=swell(leaf*2.421)+.624*swell(leaf*6.128)+.476*swell(leaf*11.29);
    float dapple=smoothstep(.91,1.257,fleck);
    float light=u_paverSun.z*(.216+.784*smoothstep(-.04,.617,sun.y));
    float area=shade*(1.-under*(.94-.827*dapple));
    col*=paint*(.902-.229*(1.-shade)-.172*portal-.089*reflection-.087*under);
    col+=light*area*vec3(.24,.193,.155)*(1.-riser*.416);
    if(upper){
      // The top landing sits under the much deeper east eave.
      float cover=1.-smoothstep(-12.79,-10.243,q.y);
      float reveal=(1.-smoothstep(.036,.279,abs(q.x-23.454)));
      float lit=1.-smoothstep(.017,2.649,length(q-vec2(22.492,-9.202)));
      col*=1.197+.09*cover-.192*reveal;
      col+=(.071+.119*light)*(1.-.35*riser)*vec3(1.,.836,.579);
      col+=u_night.x*lit*vec3(.29,.222,.169);
    }
    float lamp=(1.-smoothstep(.141,2.299,distance(q,vec2(s,hall?.614:1.476))))*u_night.x;
    float outside=1.-smoothstep(.136,4.97,length((q-vec2(s,end-.887))*vec2(.777,1.)));
    col+=lamp*vec3(.326,.241,.154)*(1.-.493*riser);
    col+=u_night.x*outside*vec3(.175,.129,.083)*(1.-riser*.43);
  }
`;
