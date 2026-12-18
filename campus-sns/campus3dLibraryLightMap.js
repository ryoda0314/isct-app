// The atrium connects three different lighting volumes. Load those near
// the eye, plus a short overlap at each stair, and release them on exit.
// Units 0–7 are shared by the rest of the campus. WebGL 1 keeps the
// analytic fallback. The larger layouts require WebGL 2 (16 units).
import { lightAtlas, unpackLightPages } from "./campus3dLightAtlas.js";
import { stacks, learning } from "./campus3dLibraryGrid.js";

const layouts={
  wing:[[1792,768,2],[1120,1440,2]],
  b1:[[1920,1500,2],[1344,1680,2]],
  b2:[[1920,600,2],[1344,1680,2]],
};
export function decodeLibrary(bytes,name,lite=false) {
  return unpackLightPages(bytes,layouts[name],lite);
}

const names=Object.keys(layouts);
export function libraryLighting(gl,perM,lite,repaint) {
  const maps=names.map((name,i)=>lightAtlas(gl,{
    name:"library-"+name,unit:8+2*i,pages:layouts[name],lite,repaint,
  }));
  const weight=[0,0,0,lite?2:1];
  const supported=!!gl.RG8;
  return {
    update(cam,available){
      if(!supported)return;
      if(!available || !cam) {
        maps.forEach(a=>a.remove());
        weight.fill(0,0,3);
        return;
      }
      const xy=[cam[0]/perM.e[0],cam[1]/perM.n[1]];
      const [u,v]=learning.local(xy),[x,y]=stacks.local(xy),h=cam[2]-33.9;
      const r=Math.hypot(u-23,2*(v-5),3.1*Math.max(0,-h,h-11.5));
      const side=Math.max(0,Math.abs(x)-30,Math.abs(y-23)-41);
      const distances=[r,Math.max(1.94*side,11.8*Math.max(0,h-1)),Math.max(2.3*side,14.6*Math.max(0,h+3))];
      for(let i=0;i<3;i++){
        const d=distances[i];
        const active=maps[i].update(d<48,d<69);
        weight[i]=active?Math.min(1,Math.max(0,(48-d)/14)):0;
      }
    },
    bind(prog,floor=false,plan=null){
      if(!supported)return;
      const {loc}=prog;
      gl.uniform4fv(loc("u_library"),weight);
      if(!floor){
        const on=plan?.reading;
        gl.uniform1i(loc("u_lensPage"),on?1:0);
        if(on) {
          gl.uniform4f(loc("u_lensUV"),-plan.x/plan.span,-plan.y/plan.span,perM.e[0]/plan.span,perM.n[1]/plan.span);
          gl.uniform2f(loc("u_lensHeight"),plan.z-33.9,plan.heights[0]);
        }else gl.uniform2f(loc("u_lensHeight"),0,0);
      }
      for(let i=0;i<3;i++) {
        gl.uniform1i(loc("u_volume"+i),weight[i]?8+2*i:0);
        if(floor)gl.uniform1i(loc("u_mat"+i),weight[i]?9+2*i:0);
      }
    },
    unbind(){maps.forEach(a=>a.unbind());},
    remove(){maps.forEach(a=>a.remove());},
  };
}

export const READING_FIELD=`
#if defined(DERIVATIVES) || defined(LIBRARY_FLOOR) || defined(LIBRARY_BOOK)
uniform vec4 u_library;
uniform highp sampler2D u_volume0, u_volume1, u_volume2;
vec2 libDecode(vec2 rg) {
  return rg*vec2(255./144.,255./92.)+vec2(.26,0.);
}
vec2 libVoxel(highp sampler2D page,vec3 t,vec2 dimensions,vec2 grid) {
  vec2 h=vec2(.5*u_library.w);
  vec2 uv=clamp(t.xy,h,dimensions-h)/dimensions;
  float z=clamp(t.z-.5,0.,grid.x*grid.y-1.001);
  float ia=floor(z);
  vec2 a=(vec2(mod(ia,grid.x),floor(ia/grid.x))+uv)/grid;
  vec2 b=(vec2(mod(ia+1.,grid.x),floor((ia+1.)/grid.x))+uv)/grid;
  return libDecode(mix(texture2D(page,a).rg,texture2D(page,b).rg,z-ia));
}
vec2 libWing(vec3 p) {
  return libVoxel(u_volume0,(p+vec3(1.,1.,.2))*5.,vec2(224.,96.),vec2(8.,8.));
}
vec2 libStackLight(vec3 q,bool deep) {
  vec3 t=vec3((q.xy+vec2(33.6,18.))/.28,(q.z+(deep?8.25:4.75))*4.);
  if(deep)return libVoxel(u_volume2,t,vec2(240.,300.),vec2(8.,2.));
  return libVoxel(u_volume1,t,vec2(240.,300.),vec2(8.,5.));
}
vec3 libIrradiance(vec2 light,float day) {
  return vec3(.971,.979,1.)*light.x+vec3(.248,.31,.395)*day*light.y;
}
vec3 libDiffuse(vec3 old,vec3 q,vec3 n,float day) {
  bool deep=q.z< -4.61;
  vec3 p=libLearn(q);
  bool upper=q.z>4.34 || (q.z>-.04 && p.x>23.4 && p.x<42.37 && p.y>1. && p.y<16.);
  float weight=upper?u_library.x:deep?u_library.z:u_library.y;
  if(weight<=0.)return old;
  vec3 nearPoint=q+n*(upper?.138:.178);
  vec2 field=upper?libWing(libLearn(nearPoint)):libStackLight(nearPoint,deep);
  // At the open well the same concrete piers and fabric cross the split
  // between the two probe volumes. Interpolate only in the opening.
  bool well=q.x>19.51 && q.x<24.32 && q.y> -8.13 && q.y<14.1;
  if(well && q.z> -5.19 && q.z< -4.05 && u_library.y>.95 && u_library.z>.95) {
    vec2 second=libStackLight(nearPoint,!deep);
    float a=smoothstep(-5.19,-4.05,q.z);
    field=mix(field,second,deep?a:1.-a);
  }
  float edge=1.-.097*(1.-abs(n.z));
  float shape=.978+.06*n.z+.036*n.x-.028*n.y;
  vec3 lit=libIrradiance(field,day)*shape;
  lit*=mix(edge,1.,smoothstep(.68,1.07,field.x));
  if(upper && q.z>4.6) {
    float h=q.z-(q.z>8.75?8.88:4.8);
    float indirect=smoothstep(1.94,2.442,h);
    vec3 white=vec3(1.08,1.047,.963);
    // Bright shallow soffit with reflected light from both glass walls.
    lit=mix(lit,lit*.56+.509*white,indirect*max(0.,-n.z));
    lit*=mix(vec3(1.),vec3(1.033,1.019,.973),smoothstep(.11,1.83,h));
    lit=mix(lit,white,.22*(1.-abs(n.z)));
  }
  if(!upper){
    float h=q.z+(deep?8.:4.5);
    float indirect=smoothstep(1.82,deep?2.89:2.78,h);
    lit=mix(lit,lit*.57+vec3(.587,.575,.533),indirect*max(0.,-n.z));
    float warmth=well?smoothstep(.11,1.83,q.z+8.):smoothstep(.11,1.83,h);
    lit*=mix(vec3(1.),vec3(1.04,1.016,.969),warmth);
    lit=mix(lit,vec3(1.051,1.029,.982),.147*(1.-abs(n.z)));
  }
  return mix(old,lit,weight);
}
#endif
`;

// Keep the small bright spot reflections separate from indirect light.
// The stud pattern is in floor UVs (20 studs per half-metre tile).
export const READING_FLOOR=`
#ifdef LIBRARY_FLOOR
uniform highp sampler2D u_mat0, u_mat1, u_mat2;
uniform float u_readingFinish;
uniform highp sampler2D u_reflection;
uniform vec4 u_raster;
uniform float u_reflectBias;
// The 3:1 pavers continue across both sides of the threshold. The
// atlas repeats after twelve units. Recover the actual paver from its
// co-ordinates to vary the mineral grain and bevel over the whole hall.
float libGrain(vec2 p) {
  vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z)-.5;
}
vec3 libHerring(vec3 rgb,vec2 uv,vec3 eyeRay) {
  vec2 u=uv*12.;
  vec2 offset=floor(u);
  float part=mod(offset.x-offset.y,6.);
  bool across=part<3.;
  vec2 corner=offset-(across?vec2(part,0.):vec2(0.,5.-part));
  vec2 size=across?vec2(3.,1.):vec2(1.,3.);
  vec2 dist=min(u-corner,size+corner-u);
  float edge=min(dist.x,dist.y);
  float width=max(.0047,.0079*dot(eyeRay,eyeRay)/max(.21,abs(eyeRay.z)));
  float fade=1.-smoothstep(.055,.256,width);
  float joint=1.-smoothstep(.018-width,.018+width,edge);
  float lip=1.-smoothstep(.011,.017+width,abs(edge-.044));
  float mottled=libGrain(floor(u*11.))*.051+libGrain(floor(u*41.))*.064;
  float fleck=libGrain(corner)+.133*libGrain(corner.yx);
  rgb=rgb*vec3(1.013,1.004,.993)*(1.+.136*fleck+.012*mottled);
  return rgb*(1.+fade*(.091*lip-.331*joint+mottled));
}
vec3 readingFloor(vec3 rgb,vec3 world,vec2 uv,inout float gloss) {
  vec3 q=libStack(vec3(world.xy*vec2(31.07377,-30.97050),world.z));
  vec3 p=libLearn(q);
  bool upper=q.z>-.15 && u_readingFinish>1.5;
  bool studded=u_readingFinish>2.5;
  bool deep=q.z< -5.;
  float level=upper?(q.z<3.?0.:q.z<8.?4.8:8.88):(deep?-8.:-4.5);
  float weight=upper?u_library.x:deep?u_library.z:u_library.y;
  if(weight<=0.)return rgb;
  bool lobby=upper && level==0. && u_readingFinish==2. && q.z<.318;
  if(abs(q.z-level)>.032 && !lobby){
    if(!studded || q.z<=-7.99 || q.z>=-4.51 ||
       q.x<3.01 || q.x>7.58 || q.y<15.53 || q.y>20.83)return rgb;
    // Between the two horizontal probe planes the reflected image
    // comes from the sloping wall cove, not the next floor. Intersect
    // the reflected ray with its inclined plane and the short return.
    vec3 eye=libStack(vec3(u_eye.xy*vec2(31.07377,-30.97050),u_eye.z));
    vec2 rays=(q.xy-eye.xy)/max(.02,eye.z-q.z);
    vec2 u=vec2(-.56711,.82364),v=vec2(-.82364,-.56711);
    vec2 a=q.xy-vec2(5.457,17.427);
    float h=q.z+8.;
    float d=(3.69+.534*dot(a,u)-h)/max(.032,1.-.534*dot(rays,u));
    vec2 hit=a+d*rays;
    float t=dot(hit,u);
    float edge=abs(dot(hit,v)+.594);
    float k=exp(-edge*edge/(.011+.015*d*d));
    k*=smoothstep(-.12,.21,t)*(1.-smoothstep(3.04,3.61,t));
    vec2 p=q.xy+(3.081-h)*rays;
    float b=length(vec2(max(0.,abs(p.x-5.218)-1.14),p.y-16.743));
    float l=exp(-b*b/.076)*smoothstep(.0,.36,3.081-h);
    float glossiness=smoothstep(.04,.33,eye.z-q.z);
    float stud=1.-smoothstep(.24,.409,length(fract(uv*20.)-.5));
    vec3 paint=rgb*vec3(.843,.868,.915)+vec3(.054,.053,.05);
    paint+=vec3(1.,.977,.932)*(.247*k+.342*l)*glossiness*(.896+.198*stud);
    gloss*=.16;
    return mix(rgb,roomHighlight(paint),weight);
  }
  vec2 rg;
  if(upper){
    if(p.x<-.09 || p.x>42.41 || p.y<-.24 || p.y>16.63 || dot(p.xy,vec2(.43056,-.90256))<-.15)return rgb;
    if(level==0. && (p.x<23.77 || p.y<.81))return rgb;
    vec2 st=(p.xy+1.)*25.+vec2(0.,level==0.?0.:level<8.?480.:960.);
    rg=texture2D(u_mat0,st/vec2(1120.,1440.)).rg;
  }else{
    if(abs(q.x)>32.96 || abs(q.y-23.7)>41.5)return rgb;
    vec2 st=(q.xy+vec2(33.6,18.))/vec2(67.2,84.);
    rg=deep?texture2D(u_mat2,st).rg:texture2D(u_mat1,st).rg;
  }
  vec2 field=libDecode(rg);
  vec3 light=libIrradiance(field,u_room.y);
  vec3 eye=libStack(vec3(u_eye.xy*vec2(31.07377,-30.97050),u_eye.z));
  float dz=eye.z-q.z;
  vec2 entrance=mat2(.90255,-.43059,.43059,.90255)*q.xy;
  if(u_readingFinish==2.) {
    if(!upper && !deep) {
      // The roofed landing is outside the perimeter of the baked room.
      // Let its own recessed lights reach the edge of the open stair.
      float area=1.-smoothstep(11.69,12.354,entrance.y);
      float distanceToWall=min(entrance.x+11.935+(entrance.y-7.53)*.057,
                               -6.317+.4754*(entrance.y-7.53)-entrance.x);
      float side=smoothstep(.016,.557,distanceToWall);
      float stair=smoothstep(7.54,8.854,entrance.y);
      float bounce=(.676+.18*stair+.134*side+.072*u_room.y);
      vec3 floorLight=vec3(1.022,.997,.938)*bounce;
      light=mix(light,max(light,floorLight),area);
      field.x=max(field.x,bounce*area);
    }
    if(lobby){
      float end=1.-smoothstep(13.51,18.275,entrance.y);
      float returnWall=1.-smoothstep(-11.46,-9.33,entrance.x);
      float fill=.791+.059*end+.127*u_room.y*max(end,returnWall);
      light=max(light,vec3(1.032,1.013,.994)*fill);
      field.x=max(field.x,fill);
    }
    rgb=libHerring(rgb,uv,eye-q);
  }
  vec3 surface=rgb*light;
  // More polished rubber on the passage across the entry bank. In
  // the glazing behind the readers the low light is visibly warmer.
  float bank=deep || upper?0.:1.-smoothstep(3.07,5.075,length((entrance-vec2(3.55,18.934))*vec2(.837,1.033)));
  if(studded) {
    surface*=vec3(.811,.793,.778)+vec3(.071,.077,.081)*bank;
    if(!deep && q.x>20.23 && q.x<22.76 && q.y>26.38 && q.y<31.76) {
      // A dark inset in the rubber follows the tapered worktop.
      // Measured at floor level from opposite directions (252 and 366 s).
      vec2 v=q.xy-vec2(20.515,26.575);
      float side=min(v.x+.017*v.y,2.3481-dot(v,vec2(.9018,.4322)));
      float end=min(dot(v,vec2(-.4435,.8963)),5.062-v.y);
      float edge=min(side,end);
      surface*=1.-.55*smoothstep(-.028,-.015,edge)+.08*smoothstep(-.104,-.086,edge);
    }
  }
  else if(!upper)surface*=vec3(1.027,1.02,1.001)+vec3(.061,.037,.001)*bank;
  if(gloss>0. && dz>.07){
    vec2 slope=(q.xy-eye.xy)/dz;
    float c=inversesqrt(1.+dot(slope,slope));
    float spec=(1.-.57*c)*smoothstep(.228,.884,field.x);
    vec2 sampleXY=q.xy+slope*.943;
    vec3 samplePos=vec3(sampleXY,level+1.34);
    vec2 bounce=upper?libWing(libLearn(samplePos)):libStackLight(samplePos,deep);
    if(studded) {
      float distanceToStud=length(fract(uv*20.)-.5);
      float stud=1.-smoothstep(.27,.412,distanceToStud);
      float resolved=smoothstep(.29,.74,c);
      spec*=1.+.176*(stud-.38)*resolved;
      surface+=vec3(.09,.091,.098)*spec;
      surface+=spec*vec3(.7,.725,.736)*(.22*(bounce.x-.87)+.351*bounce.y*u_room.y);
    } else {
      surface+=spec*vec3(.155,.18,.224)*(max(0.,bounce.x-.86)+.78*bounce.y*u_room.y);
    }
    float visibility=1.;
    if(u_raster.z>0. && abs(world.z-u_floorZ)<.026){
      vec2 frag=(gl_FragCoord.xy-u_raster.xy)*u_raster.zw;
      // Alpha now spans four metres, so a high wall can still
      // occlude a strip on the far side. Keep the original blur curve.
      float reach=texture2D(u_reflection,frag,u_reflectBias+2.03).a*4.;
      float h=min(reach*.39,1.);
      // Continue hard, short reflections at a foot into soft, low
      // contrast shadows where they project out from the edge of a top.
      float blur=u_reflectBias+(studded?1.13:1.61)+2.585*sqrt(max(.002,h));
      vec4 nearSurface=texture2D(u_reflection,frag,blur);
      if(upper && studded){
        vec4 hazy=texture2D(u_reflection,frag,blur+1.388);
        nearSurface=mix(nearSurface,hazy,.554);
      }
      nearSurface.a=min(nearSurface.a*1.56,1.);
      visibility=smoothstep(.305,.959,.42*h+.58*nearSurface.a);
      float amount=(upper?(studded?.202:.243):studded?.356:.233)*spec*smoothstep(.028,.211,nearSurface.a);
      vec3 reflectedColor=nearSurface.rgb*mix(vec3(.85),light,.65);
      surface=mix(surface,reflectedColor,amount);
      if(studded && bank>.0){
        // Only the visible face of an illuminated reader makes a
        // saturated streak. Sample it from this frame's reflected
        // geometry, including occlusion by the posts and cabinets.
        vec4 lit=texture2D(u_reflection,frag,u_reflectBias+1.52);
        lit.a*=1.56;
        float red=lit.r-max(lit.g,lit.b);
        float blue=lit.b-max(lit.r,lit.g);
        float gate=smoothstep(.19,.286,lit.a)*(1.-smoothstep(.346,.407,lit.a));
        vec3 glow=vec3(1.,.069,.054)*max(0.,red-.057)+vec3(.01,.16,1.)*max(0.,blue-.054);
        surface+=glow*spec*(1.82*bank*gate);
        // At the clock the long gallery lamps are on the other
        // side of the concrete. Reject rays across the full-height
        // wall and those that terminate on the end of a cabinet.
        float depth=dot(slope,vec2(-.43059,.90255));
        float through=(24.281-entrance.y)/max(depth,.001);
        float at=entrance.x+through*dot(slope,vec2(.90255,.43059));
        float wall=smoothstep(-1.9,-1.65,at)*(1.-smoothstep(3.68,4.04,at));
        if(through>0.)visibility*=1.-wall*(1.-smoothstep(2.94,3.11,through));
        visibility*=mix(1.,smoothstep(2.079,2.728,reach),bank);
      }
    }
    float response=upper?(studded?3.69:5.85):studded?1.79:deep?1.15:q.x>13.45?.974:1.139;
    response*=1.+(studded?1.35:.58)*bank;
    gloss*=mix(1.,response*spec*(.092+.908*visibility)*(.625+.82*c),weight);
  }
  return mix(rgb,roomHighlight(surface),weight);
}
#endif
`;
