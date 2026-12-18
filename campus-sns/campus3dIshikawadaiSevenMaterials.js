// Reflect a world-space ray on each clear lobby panel, including the
// sliding leaves. The opposite tree row and pale south blocks are a
// procedural approximation. No sampled reflection or photographic layer.
export const SEVEN_CLEAR=181/255,SEVEN_CAST=182/255,SEVEN_PANE=183/255;
export const SEVEN_FLOOR=184/255;

export const SEVEN_VERTEX=`
  if(material>.7205 && material<.7232) {
    vec2 north=vec2(.117069,.993124);
    vec2 east=vec2(north.y,-north.x);
    vec2 q=p*vec2(1.,-.996676)-vec2(62.41497,-319.93542);
    vec2 ray=eye.xy*vec2(-1.,.996676);
    v_uv=vec4(dot(q,east),dot(q,north),dot(ray,east),dot(ray,north));
    v_finish.z=eye.z;
    v_finish.w=0.;
  }
  if(material>.7081 && material<.7193) {
    vec2 north=vec2(.117069,.993124);
    vec2 east=vec2(north.y,-north.x);
    vec2 normal=n.xy*vec2(1.,-1.);
    bool side=abs(dot(normal,east))>.68;
    vec2 u=side?north:east;
    vec2 q=p*vec2(1.,-.996676)-vec2(62.41497,-319.93542);
    float h=a_pos.z-30.41;
    if(material>.712 && material<.7155) {
      v_uv=vec4(dot(q,u),abs(n.z)>.65?dot(q,north):h,h,dot(q,north));
    } else {
      vec2 ray=eye.xy*vec2(-1.,.996676);
      v_uv=vec4(dot(q,u),h,dot(ray,u),-eye.z);
      v_finish.z=dot(eye,n);
      v_finish.w=side?(dot(normal,east)<0.?.37:.44):0.;
    }
  }
`;

export const SEVEN_FRAGMENT=`
  if(mat>.7205 && mat<.7232){
    vec2 q=v_uv.xy;
    vec2 ray=v_uv.zw;
    float d=abs(v_finish.z);
    float day=1.-u_night.x;
    float spec=1.-d/max(.05,v_finish.y);
    float rear=q.x<42.?1.247:1.68;
    vec2 edge=vec2(q.x<42.?35.02-q.x:q.x-49.99,min(q.y-rear,12.734-q.y));
    float sky=smoothstep(-.4,.9,min(edge.x,edge.y))*.33;
    vec2 tile=abs(fract(q/.61)-.5);
    float grout=smoothstep(.487,.499,max(tile.x,tile.y));
    float noise=swell(q*18.12);
    float door=mix(6.65,55.105,step(42.,q.x));
    float fin=smoothstep(.72,1.17,abs(sin((q.x+ray.x*.225-door)*1.976)));
    float through=(1.-smoothstep(1.12,6.14,abs(q.x-door)))*smoothstep(6.,12.39,q.y);
    vec3 floorColor=vec3(.14,.141,.134)*(.68+sky+.209*noise-.17*grout);
    vec3 sheen=vec3(.21,.232,.25)*(.28+fin*.84)*spec*spec*(.53+through*.76);
    if(q.x>49.99 && q.x<52.61 && q.y<8.53 && u_paverSun.z>.01){
      vec2 sun=vec2(dot(u_paverSun.xy,vec2(.993124,-.117069)),
                    dot(u_paverSun.xy,vec2(.117069,.993124)));
      float run=q.y/max(.05,-sun.y);
      float light=(1.-smoothstep(4.29,4.43,run))*(1.-smoothstep(49.71,50.,q.x+sun.x*run));
      float edgeLight=(1.-smoothstep(.01,.621,q.x-49.99));
      floorColor+=light*u_paverSun.z*edgeLight*vec3(.48,.411,.336);
    }
    if(day<.999){
      // Separable pools below the table lights. The thin reflected
      // streak is view-dependent, while the illuminated floor stays put.
      vec2 axis=vec2(.875,1.);
      float westPair=min(length((q-vec2(15.41,8.745))*axis),length((q-vec2(22.41,8.22))*axis));
      float eastPair=min(length((q-vec2(52.682,10.054))*axis),length((q-vec2(62.64,11.62))*axis));
      float pool=1.-smoothstep(.32,4.53,min(min(westPair,eastPair),length((q-vec2(31.832,11.556))*axis)));
      float rail=1.-smoothstep(.43,2.138,abs(q.x-door));
      float glow=.157+.81*pool+.25*rail;
      floorColor+=vec3(.219,.177,.124)*glow*(1.-day)*(.91+.135*noise-.13*grout);
      sheen*=.53+.47*day;
    }
    col=opacity*(floorColor+sheen)*(.777+.223*day);
  }
  if(mat>.7081 && mat<.7193) {
    vec2 uv=v_uv.xy;
    float range=v_finish.y;
    float day=1.-u_night.x;
    if(mat>.712 && mat<.7155) {
      // Sheet joints, pairs of recessed form ties and board streaks.
      // Filter the fine aggregate and the cups in distant views.
      float close=1.-smoothstep(15.,48.,range);
      float grain=swell(uv*19.)-.5;
      float wood=swell(uv*vec2(6.4,.86))-.5;
      float d=swell(uv*1.52)-.5;
      float face=step(abs(v_finish.z),.54);
      float aa=.006;
#ifdef DERIVATIVES
      aa=clamp(length(fwidth(uv))*.31,.002,.098);
#endif
      vec2 a=abs(fract((uv-vec2(.14,.039))/vec2(1.82,.91)+.5)-.5)*vec2(1.82,.91);
      float seam=1.-smoothstep(.002,.006+aa,min(a.x,a.y));
      vec2 delta=mod(uv-vec2(.14,.039),vec2(.91,.455))-vec2(.455,.2275);
      float cup=1.-smoothstep(.015-aa,.022+aa,length(delta));
      float lip=1.-smoothstep(.021-aa,.029+aa,length(delta-vec2(.001,-.004)));
      float form=face*close*(1.-smoothstep(.009,.035,aa))*(.071*lip-.313*cup-.082*seam);
      float wash=.042*wood+.049*d+.062*grain*close;
      float foot=1.-smoothstep(.02,.43,v_uv.z+wood*.15);
      float edge=smoothstep(3.44,4.72,v_uv.z);
      float under=smoothstep(.24,3.86,min(v_uv.w,14.56-v_uv.w));
      float ceiling=smoothstep(3.894,4.109,v_uv.z);
      float ao=(.053+.197*under)+ceiling*(.053+.039*under)+.161*edge;
      col*=(1.+wash+form-.139*foot)*(1.-ao);
      // Lower and upper faces of the cut belong to different mesh
      // generators. Tie them to the same world-stationed runoff.
      if(v_uv.w>25.4 && v_uv.w<32.9 && (uv.x<10.21 || abs(uv.x-v_uv.w)<.012) && v_uv.z>-.36){
        // The concrete of the service gate is above the road. Keep
        // the lower tunnel lining's dark runoff off these two piers.
        float marks=.59*swell(uv*vec2(6.18,1.13))+.41*swell(uv*vec2(16.6,2.16));
        float grime=smoothstep(.41,.794,marks);
        float edge=.85+.151*smoothstep(.06,.64,v_uv.z);
        col*=vec3(1.045,1.055,1.071)*edge*(1.019+.118*d+.079*grain-.296*grime);
      }else if(v_uv.w>18.2 && v_uv.z<1.35){
        float runoff=swell(uv*vec2(14.12,1.09))*.51+swell(uv*vec2(2.28,.62))*.49;
        float stain=smoothstep(.48,.792,runoff+.089*grain);
        float drip=face*stain*smoothstep(-.74,1.13,v_uv.z+.338*d);
        float broken=swell(uv*67.)-.5;
        float grains=.388*grain+.236*broken+.252*wood+.236*d;
        float tunnel=smoothstep(27.64,31.39,v_uv.w)*(1.-smoothstep(-.88,.28,v_uv.z));
        float sink=1.-smoothstep(-2.83,.421,v_uv.z);
        float fade=clamp(.019+face*.129*(1.-stain)-.336*drip,0.,.178);
        float fill=1.-.251*sink-.648*tunnel;
        col*=vec3(.824,.855,.944)*(1.+fade+close*grains-.417*drip-.285*(1.-face));
        col*=fill*(.56+.44*day);
      }
      // Painted room just south of the return. The eaves shade the
      // wall above the window. Leaves break up only the daylight.
      if(v_uv.w<-.18 && v_uv.z<3.24){
        vec2 wall=uv+vec2(.28*uv.y,0.);
        float leaf=.42*swell(2.79*wall)+.32*swell(6.7*wall)+.26*swell(18.21*wall);
        float sun=smoothstep(.51,.743,leaf+.079*sin(2.37*wall.x));
        float beam=.274+.726*smoothstep(.11,1.1,-u_paverSun.x);
        float light=(.867+.519*sun*beam)*(1.-.154*smoothstep(2.18,2.79,v_uv.z));
        if(v_uv.w< -4.18 && v_uv.w> -4.31 && uv.x>49.7 && uv.x<62.63){
          float gate=1.-smoothstep(53.47,53.647,uv.x+.218*v_uv.z);
          float shade=smoothstep(.267,.573,leaf+.091*sin(uv.y*3.4+uv.x));
          light=1.031+u_paverSun.z*gate*(.106+.454*shade);
        }
        col*=mix(.79,light,day)*(1.+close*.067*(swell(uv*53.)-.5));
      }
    } else {
      // Project onto a vertical plane, not the view rectangle. Glare
      // recedes as one approaches a door, and disappears from inside.
      float normal=max(.1,abs(v_finish.z));
      vec2 ray=v_uv.zw/normal;
      vec2 dir=v_uv.zw/max(.1,range);
      float oblique=1.-min(1.,normal/max(.1,range));
      float side=step(.2,v_finish.w);
      float crown=swell(dir*vec2(7.9,9.8)+uv*.204);
      if(mat<.712) {
        vec2 far=uv+ray*37.;
        vec2 nearPt=uv+ray*mix(15.9,9.,side);
        float nx=nearPt.x;
        float fine=swell(nearPt*vec2(7.87,8.13));
        float leaf=swell(nearPt*1.64)*.393+fine*.338+crown*.139+swell(nearPt*24.72)*.13;
        float line=6.94+.81*cos(nx*.627)+1.08*sin(nx*.335)+2.14*(crown-.5)+2.71*(leaf-.45);
        float a=1.-smoothstep(4.8,7.1,abs(nx-.72));
        float b=1.-smoothstep(10.4,14.63,abs(nx-24.86));
        float h=1.-smoothstep(7.84,15.24,abs(nx-81.52));
        float row=mix(max(max(a,b),h),.58,side);
        float canopy=row*(1.-smoothstep(line-.8,line+.7,nearPt.y))*
          smoothstep(.63,2.91,nearPt.y+.92*leaf)*smoothstep(.22,.486,leaf);
        float trunk=(1.-smoothstep(.064,.25,abs(mod(nx+.68,5.39)-2.695)))*
          smoothstep(-.5,.31,nearPt.y)*(1.-smoothstep(3.,6.1,nearPt.y))*row;
        float sky=smoothstep(.42,6.9,far.y);
        vec3 light=mix(vec3(.95,.94,.877),vec3(.662,.817,.967),smoothstep(.12,.68,dir.y));
        vec3 scene=mix(vec3(.287,.278,.258),light,sky);
        float block=1.-smoothstep(6.61,6.88,abs(far.x-19.51));
        block=max(block,1.-smoothstep(-1.35,-.97,far.x));
        block=max(block,1.-smoothstep(14.87,15.36,abs(far.x-105.113)));
        block*=smoothstep(-1.4,-.76,far.y)*(1.-smoothstep(12.53,12.86,far.y))*(1.-side);
        far+=.079*vec2(crown,leaf);
        vec2 w=abs(fract(far/vec2(3.38,3.59))-.5);
        float window=(1.-smoothstep(.279,.319,w.y))*(1.-smoothstep(.273,.39,w.x));
        float reflection=.45+.27*smoothstep(.81,2.55,uv.y);
        scene=mix(scene,mix(vec3(1.,.988,.945),vec3(.392,.442,.428),window),block*reflection);
        vec3 tree=mix(vec3(.194,.221,.089),vec3(.941,.918,.686),smoothstep(.327,.719,leaf));
        tree*=.72+.502*fine;
        scene=mix(scene,tree,max(canopy,trunk));
        float glare=smoothstep(-.094,.196,dir.y);
        float reach=smoothstep(.32,4.28,v_finish.z);
        float film=.174+.451*glare+.252*oblique*oblique+.148*block+.094*canopy;
        float shaded=1.-smoothstep(6.24,8.36,abs(uv.x-7.));
        float wedge=side*(1.-smoothstep(3.586,8.42,uv.x));
        film*=1.-.47*side*shaded;
        film+=wedge*(.096+.14*glare+.05*leaf);
        scene=mix(scene,vec3(.227,.259,.228),side*shaded*.26);
        float foliage=smoothstep(.32,.68,leaf);
        float concrete=smoothstep(-.83,.38,nearPt.y)*(1.-smoothstep(2.29,2.91,nearPt.y));
        vec3 opposite=mix(vec3(.443,.407,.35),vec3(.911,.895,.788),foliage);
        scene=mix(scene,opposite,wedge*(.241+.219*concrete+.097*glare));
        // The east stair looks across the open bay. The column line
        // and underside of the canopy are in front of the distant trees.
        vec2 pier=uv+ray*7.49;
        float pillar=1.-smoothstep(.445,.53,min(abs(pier.x-2.606),abs(pier.x-11.964)));
        float beam=smoothstep(3.97,4.08,pier.y);
        float rib=smoothstep(.19,.23,abs(fract(pier.x/.832)-.5));
        vec3 grey=vec3(.756,.729,.681)*(.945-beam*(.538-.156*rib));
        scene=mix(scene,grey,side*max(pillar,beam)*.858);
        film*=1.-.211*side*shaded;
        // Shaded reflection of the ribbed soffit in the upper transom.
        float soffit=smoothstep(3.131,4.244,uv.y)*(.437+.28*max(0.,dir.y));
        scene*=1.-soffit;
        // North glass at the west door. A shaded lower pane still
        // shows the sliding joint and the white band of the far wall.
        float west=(1.-side)*(1.-smoothstep(18.,25.,uv.x));
        float reflected=west*(1.-smoothstep(2.23,3.15,uv.y));
        float filteredLeaf=smoothstep(.21,.76,.651*leaf+.349*crown);
        scene=mix(scene,mix(vec3(.191,.221,.153),vec3(.738,.804,.731),filteredLeaf),
          west*canopy*.542);
        scene+=vec3(.126,.136,.132)*(1.-side)*(1.-soffit)*(1.-west*.742);
        film*=1.-.28*reflected-.116*west*canopy;
        // West-facing return. The boundary of the sun patch is continuous
        // across the floor, glazing and stringer. Seen from the south the
        // same sheet reflects the shaded opposite lobby instead.
        if(v_finish.w>.32 && v_finish.w<.4 && uv.y<3.38){
          vec2 sun=vec2(dot(u_paverSun.xy,vec2(.993124,-.117069)),
                        dot(u_paverSun.xy,vec2(.117069,.993124)));
          float reachEast=smoothstep(.02,.43,-sun.x);
          float lit=1.-smoothstep(4.22,4.55,uv.y+uv.x/max(.05,-sun.y));
          float sunPatch=lit*u_paverSun.z*reachEast;
          film+=.129*sunPatch;
          scene+=vec3(.46,.411,.29)*sunPatch;
          scene*=1.-.42*(1.-smoothstep(-.34,.07,dir.x))*(1.-sunPatch);
        }
        if(side>.5 && uv.x< -7.12){
          // The perpendicular west return of I3 looks onto the same
          // tree court. A deep canopy shades the entrance sidelights.
          vec2 treeRay=uv+ray*8.42;
          float bunch=swell(1.436*treeRay)*.42+swell(6.503*treeRay)*.32+swell(17.41*treeRay)*.26;
          float branch=abs(treeRay.x+8.85+treeRay.y*.63+.178*sin(1.33*treeRay.y));
          float mask=1.-smoothstep(.139,.32,min(branch,abs(treeRay.x+9.47-.415*treeRay.y)));
          float leaves=smoothstep(1.1,3.94,treeRay.y)*smoothstep(.361,.748,bunch);
          vec3 glassSky=mix(vec3(.46,.468,.431),vec3(.988,.969,.899),smoothstep(-.5,2.24,treeRay.y));
          glassSky=mix(glassSky,vec3(.181,.206,.128)+.342*bunch,leaves);
          glassSky=mix(glassSky,vec3(.229,.234,.188),mask);
          float porch=(1.-smoothstep(2.389,3.12,uv.y))*smoothstep(-14.6,-13.74,uv.x);
          scene=glassSky*(.923-.535*porch);
          film=.17+.132*glare+.167*oblique+.127*mask+.057*leaves-.064*porch;
          float upper=smoothstep(4.05,4.56,uv.y);
          scene=mix(scene,vec3(.687,.707,.752),upper*.378);
          film*=mix(.723,.873,upper);
        }
        opacity=.061+reach*min(.83,film)*(.095+.905*day);
        col=opacity*mix(vec3(.104,.132,.187),scene,day);
      } else {
        // Laboratory windows. The blind and its travelling edge are
        // located behind the projecting sash. Preserve the colour of
        // the room when the sky darkens.
        float y=dir.y;
        float canopy=1.-smoothstep(.008,.185,y+.162*(crown-.65));
        vec3 tint=mix(vec3(.82,.885,.972),vec3(.204,.346,.656),smoothstep(.02,.661,y));
        tint=mix(tint,vec3(.172,.235,.218)+.189*crown,canopy);
        vec3 base=col/max(.001,opacity);
        float reflected=(.216+.742*oblique)*day;
        reflected*=1.-.45*smoothstep(.54,.76,base.r);
        col=mix(base,tint,reflected)*opacity;
        col+=opacity*day*max(0.,.122*oblique+.024*crown);
      }
    }
  }
`;
