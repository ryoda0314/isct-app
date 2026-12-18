// Small cream tiles and weathering at the sills on building 6.
// The long vertical marks below both ends of the bands are visible in
// i6.jpg. Depth, colour variation and downlight falloff are estimates.
export const SIX_TILE=156/255;
export const SIX_VERTEX=`
  if(abs(material*255.-156.)<.48){
    vec2 q=p*vec2(1.,-.996676)-vec2(41.1092,-422.4421);
    float s=dot(q,vec2(.993964,-.109706)),d=dot(q,vec2(.109706,.993964));
    v_uv=vec4(s,d,abs(n.x)>.83?d:s,a_pos.z-27.7);
    v_finish.w=1.;
    vec3 dayLit=(a_color.rgb+.012)*(ambient+direct);
    v_color.rgb=clamp(mix(dayLit,a_color.rgb,.302),0.,1.)*u_alpha;
  }
`;
export const SIX_FRAGMENT=`
  if(abs(mat*255.-156.)<.48 && v_finish.z<-.62){
    // In shade, the bounce from open sky reaches the outer edge more
    // strongly than the narrow junction at the wall.
    float u=max(-v_uv.x,v_uv.x-36.1);
    float y=-v_uv.y;
    float outer=mix(1.464,1.551,step(23.,y));
    float x=length(vec2(max(0.,u-outer+1.),max(0.,abs(y-(y<23.?9.56:40.864))-2.37)));
    float drip=1.-smoothstep(.006,.037,abs(x-.933));
    float grain=swell(v_uv.xy*9.275);
    float rim=smoothstep(.02,1.45,u);
    float contact=smoothstep(.0,.24,u);
    col*=.819+.413*rim+.118*contact-.163*drip+.059*(grain-.48);
  }
  if(abs(mat*255.-156.)<.48 && abs(v_finish.z)<.62){
    vec2 st=v_uv.zw,course=st/vec2(.097,.053);
    float h=st.y,s=v_uv.x;
    float grain=swell(st*vec2(1.85,.713));
    float blot=swell(st*vec2(7.2,3.64));
    col*=1.+.062*(grain-.451)+.048*(blot-.47);
#ifdef DERIVATIVES
    vec2 span=fwidth(course);
    vec2 gap=joints(course,span,.084);
    float mortar=gap.x+gap.y-gap.x*gap.y;
    float fade=1.-smoothstep(.92,2.42,max(span.x,span.y));
    col*=1.-.221*mortar+.099*(stipple(floor(course))-.471)*fade;
#endif
    if(v_uv.y>-.071 && s>-.015 && s<36.135){
      float base=smoothstep(.074,6.71,h);
      float back=1.-smoothstep(.37,5.483,min(abs(s-14.69),abs(s-21.62)));
      float cut=1.-smoothstep(.012,.314,abs(s-19.694)-6.09);
      float porch=cut*(1.-smoothstep(3.747,4.25,h));
      // Soft marks below the ends of the western strips, on the wall only.
      vec4 run=abs(s-vec4(5.506,6.979,10.22,13.392));
      vec4 edge=1.-smoothstep(vec4(.011),vec4(.174,.164,.224,.311),run);
      vec4 stain=1.-smoothstep(vec4(.024),vec4(.062,.057,.098,.086),run);
      float amount=dot(.731*edge+.269*stain,vec4(.103,.119,.138,.17));
      amount*=.362+.673*swell(st*vec2(11.461,.853));
      float rain=amount*(1.-smoothstep(15.53,15.73,h))*smoothstep(1.479,5.14,h);
      float level=.794+.246*base-.194*back-.153*porch-.139*(1.-smoothstep(0.,.5,h));
      col*=level-rain;
      col+=opacity*u_night.x*porch*vec3(.035,.029,.019);
    }else {
      float chain=1.-smoothstep(3.15,4.443,min(abs(-v_uv.y-9.512),abs(-v_uv.y-40.82)));
      float corner=chain*smoothstep(4.86,6.153,h)*(1.-smoothstep(16.04,17.94,h));
      col*=.775+.225*smoothstep(.148,3.461,h)-.211*corner;
    }
  }
`;
