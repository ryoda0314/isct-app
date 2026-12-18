// Eye and normal in the library stack grid. Use the real survey transform,
// including the small difference in the East and North Mercator scales.
import { stacks,learning } from "./campus3dLibraryGrid.js";
import { southBrick } from "./campus3dLibraryLightSlotPlan.js";
import { CERAMIC_SURFACE } from "./campus3dLibraryCeramicSurface.js";
import { LIBRARY_MASONRY } from "./campus3dLibraryMasonry.js";
import { ENTRY_FILM, LOBBY_PANE } from "./campus3dLibraryFilm.js";
import { STAIR_PANES, STAIR_LIGHT } from "./campus3dLibraryStairLight.js";
import { READING_FIELD } from "./campus3dLibraryLightMap.js";

const north=stacks.local(learning.origin);
const sin=Math.sin(learning.angle-stacks.angle),cos=Math.cos(learning.angle-stacks.angle);
export const LIBRARY_GRID=`
vec3 libStack(vec3 p) {
  vec2 v=p.xy-vec2(${stacks.origin[0]},${stacks.origin[1]});
  return vec3(mat2(${stacks.c},${-stacks.s},${stacks.s},${stacks.c})*v,p.z-33.9);
}
vec2 libUpperAxis(vec2 v) {
  return mat2(${cos},${-sin},${sin},${cos})*v;
}
vec3 libLearn(vec3 q) {
  return vec3(libUpperAxis(q.xy-vec2(${north[0]},${north[1]})),q.z);
}`;

export const LIBRARY_VERTEX=`
  vec3 ln=vec3(mat2(${stacks.c},${-stacks.s},${stacks.s},${stacks.c})*vec2(n.x,-n.y),n.z);
  v_uv=vec4(libStack(vec3(p.x,-p.y*.9966762,a_pos.z)),ln.z);
  v_finish.yzw=vec3(ln.xy,0.);
`;

export const LIBRARY_LIGHT=`
uniform vec4 u_metalEye;
${LIBRARY_GRID}
${READING_FIELD}
// The same plan positions the lamps, their halo on the soffit and their
// highlights in the wooden desks. Never leak light from another storey.
uniform highp sampler2D u_lensPage;
#ifdef DERIVATIVES
uniform highp sampler2D u_wash;
uniform vec4 u_washRect;
#endif
uniform vec4 u_lensUV;
uniform vec2 u_lensHeight;
float libLamp(vec2 xy) {
  vec2 w=mat2(${stacks.c},${stacks.s},${-stacks.s},${stacks.c})*xy+vec2(${stacks.origin[0]},${stacks.origin[1]});
  vec2 uv=u_lensUV.xy+w*u_lensUV.zw;
  if(any(lessThan(uv,vec2(0.))) || any(greaterThan(uv,vec2(1.))))return 0.;
  return texture2D(u_lensPage,uv).r;
}
float libGrain(vec2 p) {
  float t=p.y+.006*sin(6.1*p.x+sin(p.y*30.))+.002*sin(19.*p.x);
  float a=sin(t*207.+.5*sin(t*82.)),b=cos(t*466.+cos(t*33.));
#ifdef DERIVATIVES
  float sampleWidth=fwidth(t);
  a*=1.-smoothstep(.0025,.014,sampleWidth);
  b*=1.-smoothstep(.0015,.006,sampleWidth);
#endif
  return .014*a+.009*b+.013*cos(t*61.);
}
// The strip over the common tables is reflected on their lacquered tops.
// Window highlights turn with the actual two sides of the triangular floor.
vec3 libSpec(vec3 q,vec3 n,vec3 r,float day) {
  vec3 p=libLearn(q);
  vec2 d=libUpperAxis(r.xy);
  float strip=0.,win=0.;
  if(q.z>4.42) {
    vec2 u=p.xy+d*(q.z<8.67?7.344-q.z:11.374-q.z)/max(.06,r.z);
    float v=dot(u,vec2(-.22077,.97532));
    float t0=dot(u,vec2(.90256,.43056));
    strip=(1.-smoothstep(.012,.187,abs(v)))*smoothstep(.12,.47,r.z);
    strip*=smoothstep(9.95,10.15,t0)*(1.-smoothstep(28.32,28.58,t0))*smoothstep(.32,.55,abs(t0-25.475));
    float h=-d.y;
    float dist=p.y/max(h,.01);
    float slope=dot(p.xy,vec2(.43056,-.90256));
    float opposite=dot(d,vec2(-.43056,.90256));
    float t=slope/max(opposite,.01);
    bool east=dist<t;
    float depth=east?dist:t;
    float z=q.z+depth*r.z-(q.z<8.67?4.8:8.88);
    vec2 wall=p.xy+depth*d;
    float along=east?wall.x:dot(wall,vec2(.90256,.43056));
    float pane=smoothstep(0.,.2,abs(fract(along/1.17)-.5));
    win=smoothstep(.2,.72,z)*(1.-smoothstep(2.22,2.58,z))*(.48+.52*pane);
    win*=1.-smoothstep(35.,42.,along);
  }
  float lamp=0.,z=q.z-u_lensHeight.x;
  if(z>0. && z<u_lensHeight.y && r.z>.154){
    vec2 at=q.xy+r.xy*((u_lensHeight.y-z)/r.z);
    lamp=libLamp(at)*smoothstep(.154,.34,r.z);
  }
  return vec3(1.,.992,.933)*(.237*strip+.824*lamp)+win*vec3(.16,.195,.224)*(.24+day*.76);
}
// The partition film is a diagonal screen. Near the bottom its gaps
// are pinstripes. At eye level the stripes break into isolated diamonds.
// Evaluate it once through the glass. At distance integrate the motif
// and its fine lines separately instead of drawing thousands of quads.
${ENTRY_FILM}
${LOBBY_PANE}
${STAIR_PANES}
vec4 libraryPane(vec3 q,vec3 n,float id) {
  vec3 eye=libStack(vec3(u_metalEye.x*u_metalEye.w,-u_metalEye.y*u_metalEye.w*.9966762,u_metalEye.z));
  vec3 E=normalize(eye-q+vec3(.00001));
  vec3 N=normalize(n+vec3(.00001));
  vec3 R=reflect(-E,N);
  vec3 p=libLearn(q);
  float z=q.z-(q.z>8.78?8.88:4.8);
  float u=dot(q.xy,vec2(N.y,-N.x));
  float fres=pow(1.-clamp(abs(dot(E,N)),0.,1.),3.);
  if(id==96. && q.z>0. && q.z<10.1){
    mat2 turn=mat2(.90254775,-.43058978,.43058978,.90254775);
    vec2 local=turn*q.xy;
    if(local.x> -9.59 && local.x<1.565 && local.y>22.24 && local.y<23.906)
      return stairGlass(vec3(local,q.z),vec3(turn*R.xy,R.z),fres);
  }
  if(id==95. && q.z>.0 && q.z<3.14 && q.x< -6.062)
    return lobbyPane(q,eye,N,1.-u_night.x);
  // Clear acrylic in the stacks. Only fittings in the current basement
  // can flash in its edges, with no virtual window through the slab.
  if(id==97. && q.z< -4.45 && abs(N.z)>.89) {
    // Pressed glass lights of the open stair. Two rectangular lights
    // in each going with flutes meeting in a different direction on
    // either side of each diagonal. Filter the ridges at a distance.
    vec2 t=q.xy-vec2(20.678,8.945);
    t=vec2(t.x+.000494*t.y,t.y-.000494*t.x);
    float run=fract(t.y/.276)*.276;
    vec2 st=vec2(t.x/.199667,(run-.03)/.114);
    vec2 d=abs(fract(st)-.5);
    float w=abs(d.x-d.y);
    float f=(d.x+d.y)*13.27;
    float scale=1.;
#ifdef DERIVATIVES
    scale=1.-smoothstep(.24,1.3,fwidth(f));
#endif
    float rib=.5+.5*scale*cos(6.283185*f);
    float rim=smoothstep(.357,.495,max(d.x,d.y));
    float seam=1.-smoothstep(.006,.028,w);
    float gleam=pow(max(.0,dot(R,normalize(vec3(-.1,.29,1.)))),12.);
    float glow=clamp(.377+rib*.12+.21*fres+.26*gleam-.144*rim+.082*seam*scale,.18,.956);
    float a=.878+.086*fres;
    return vec4(glow*vec3(.966,1.,1.014)*a,a);
  }
  // Steel-framed vestibule and the side screen alongside the counter.
  if(id==97. && q.z<0. && abs(N.z)<.25)
    return entryFilm(u-18.5,q.z+4.5,fres);
  if(id==95. && q.z< -1.7) {
    if(q.z< -6.12 && q.x>18.782 && q.x<25.881 && q.y>16.576 && q.y<26.255) {
      // 484.88 and 489.17 s. Slits open into lozenges above the
      // plywood. Keep the fine diagonal hatching between the holes.
      float u=abs(N.x)>.61?-q.y:-q.x;
      float v=q.z+7.098;
      vec2 p=vec2(u/.128,(v+.023)/.139);
      vec2 diag=vec2(p.x-p.y,p.x+p.y);
      vec2 w=vec2(.042);
#ifdef DERIVATIVES
      w=clamp(.54*fwidth(diag),.0007,1.9);
#endif
      vec2 d=fract(p)-.5;
      float opening=smoothstep(.034,.808,v);
      vec2 r=mix(vec2(.076,.389),vec2(.396,.404),opening);
      vec2 slot=1.-smoothstep(r-w,r+w,abs(vec2(d.x-d.y,d.x+d.y)));
      float hole=mix(slot.x*slot.y,2.*r.x*r.y,smoothstep(.25,.691,max(w.x,w.y)));
      float f=9.*w.x;
      float stripe=1.-smoothstep(.238-f,.238+f,abs(fract(diag.x*9.)-.5));
      stripe=mix(stripe,.476,smoothstep(.177,.71,f));
      float cover=(1.-hole)*(.267+.612*stripe)*(1.-.29*opening);
      vec3 dye=mix(vec3(.859,.867,.823),vec3(.744,.817,.778),smoothstep(.06,.47,v));
      float a=.081+.219*fres;
      vec3 light=vec3(.674,.779,.759)+fres*.198;
      return vec4(mix(a*light,dye,cover),mix(a,1.,cover));
    }
    if(q.z< -6.62 && q.x>15.284 && q.x<18.029 && q.y>14.036 && q.y<18.773){
      // The bottom of each frosted panel picks up the honey colour
      // of the desktop. The continuous turn reads against a second bay.
      float v=q.z+7.28;
      float warm=1.-smoothstep(.008,.194,v);
      float a=.784+.141*fres+.053*warm;
      vec3 dye=mix(vec3(.846,.839,.804),vec3(.967,.859,.666),.81*warm);
      return vec4((dye+.043*fres)*a,a);
    }
    // Sanded acrylic at the listening stations. Unlike the large
    // learning-wing panes, these baffles have no printed pattern.
    float a=.797+.152*fres;
    vec3 ivory=mix(vec3(.78,.799,.787),vec3(.944,.941,.912),smoothstep(-3.8,-3.22,q.z));
    return vec4((ivory+.036*fres)*a,a);
  }
  if(id==96. && q.z<0.) {
    // Bank of three clear panes. Let the actual compact shelving show
    // through, overlaid by the reflected lights, readers' desks and ribs.
    if(q.z> -7.311 && q.z< -5.358){
      vec2 t=mat2(.90254775,-.43058978,.43058978,.90254775)*q.xy;
      if(t.x>29.161 && t.x<38.087 && abs(t.y-24.748)<.023){
        vec3 room=vec3(.541,.549,.531);
#ifdef DERIVATIVES
        vec2 st=(vec2(t.x,q.z)-u_washRect.xy)*u_washRect.zw;
        if(u_washRect.x>28. && u_washRect.z>0. && all(lessThan(abs(st-.5),vec2(.504))))
        {
          vec2 du=vec2(.0018,.00044),dv=vec2(-du.x,du.y);
          room=.25*(texture2D(u_wash,st.yx+du).rgb+texture2D(u_wash,st.yx-du).rgb+
              texture2D(u_wash,st.yx+dv).rgb+texture2D(u_wash,st.yx-dv).rgb);
        }
#endif
        float hot=smoothstep(.892,1.,min(room.r,min(room.g,room.b)));
        float absorb=.182+.205*fres;
        float spec=.081+.172*fres+.196*hot;
        return vec4(vec3(.047,.079,.082)*absorb+room*vec3(.961,.989,.979)*spec,absorb+spec);
      }
    }
    float dz=u_lensHeight.y+u_lensHeight.x-q.z;
    float spec=0.;
    if(dz>.01 && R.z>.05 && q.z>u_lensHeight.x){
      vec2 xy=q.xy+R.xy*dz/R.z;
      spec=libLamp(xy)*smoothstep(.05,.25,R.z);
    }
    float rim=smoothstep(.22,.96,fres);
    float a=min(.73,.039+.214*fres+.086*rim+.467*spec);
    return vec4(mix(vec3(.675,.726,.736),vec3(1.,.992,.941),min(1.,.324*rim+.825*spec))*a,a);
  }
  vec2 uv=vec2(u+z,z-u)/.217;
  vec2 phase=abs(fract(uv)-.5);
  float w=.012;
#ifdef DERIVATIVES
  w=max(.0005,.58*max(fwidth(uv.x),fwidth(uv.y)));
#endif
  bool outer=id==97.;
  float stripe=1.-smoothstep(.29-w*5.,.29+w*5.,abs(fract(uv.x*5.)-.5));
  stripe=mix(stripe,.58,smoothstep(.064,.175,w));
  float coverage=mix(.99,.09,smoothstep(.15,1.635,z));
  float faded=1.-smoothstep(1.38,1.805,z);
  float mask=1.-smoothstep(coverage*.5-w,coverage*.5+w,max(phase.x,phase.y));
  mask=mix(mask,coverage*coverage,smoothstep(.21,.56,w));
  float printWeight=id==96.?0.:mask*faded*(.23+stripe*.72);
  if(outer)printWeight=wingPrint(u,z)*.944*(1.-smoothstep(-.042,.01,dot(E,N)));
  vec2 d=libUpperAxis(R.xy);
  vec2 t=vec2(.90256,.43056);
  vec2 b=vec2(-t.y,t.x);
  vec2 ceiling=p.xy+d*((q.z>8.78?2.50:2.55)-z)/max(.031,R.z);
  float v=dot(ceiling,b);
  float along=dot(ceiling,t);
  float streak=1.-smoothstep(.013,.042+w*.36,abs(v+.2264*along));
  float off=length((fract(vec2(along/2.4,(v+1.56)/2.96)+.5)-.5)*vec2(2.4,2.96));
  float point=1.-smoothstep(.022,.095+w*.43,off);
  float frame=smoothstep(.048,.139,abs(fract((u+2.3*dot(d,b))/1.22)-.5));
  float sky=(1.-u_night.x)*(.091+.135*frame);
  vec3 reflection=vec3(.596,.627,.636)+vec3(.77,.917,1.)*sky;
  reflection+=vec3(.16,.121,.084)*smoothstep(-.11,.77,R.z);
  float spec=(.54*streak+.27*point)*smoothstep(.055,.32,R.z)*smoothstep(9.91,10.2,along)*(1.-smoothstep(28.39,28.64,along));
  float a=outer?.058+.299*fres:.076+.316*fres;
  a+=spec*(1.-a);
  reflection=mix(reflection,vec3(1.,.99,.913),min(1.,spec*3.));
  vec3 whiteFilm=vec3(.947,.955,.942)*(.975+.024*sky);
  if(outer && dot(E,N)<.01) {
    // Trace the return over the opposite desk. At grazing angles the
    // ceiling and light slot dominate, especially at the narrow end.
    bool east=p.y<dot(p.xy,vec2(.43059,-.90255));
    float dist=east?dot(p.xy,-b):p.y;
    float range=max(.023,dist-.22)/max(.036,east?dot(d,b):-d.y);
    float back=z+range*R.z;
    float station=east?dot(p.xy+range*d,t):p.x+range*d.x;
    float pitch=east?1.1545:1.1752;
    float post=1.-smoothstep(.038,.112+w*.53,abs(fract((station-4.48)/pitch+.5)-.5));
    float opposite=1.-smoothstep(2.28,2.49,back);
    float top=1.-opposite;
    float base=1.-smoothstep(.3,.67,back);
    float inside=smoothstep(2.5,3.9,station)*(1.-smoothstep(35.4,39.,station));
    float band=1.-smoothstep(.02,.061,abs(back-.702));
    vec3 dim=vec3(.249,.237,.185)+post*vec3(.417,.406,.384);
    vec3 wood=vec3(.79,.613,.261);
    vec3 glass=mix(dim,wood,band*.73)*(1.-.317*base);
    float third=step(8.78,q.z);
    float height=mix(2.55,2.50,third);
    float rz=max(.042,R.z);
    float cs=(height-z)/rz;
    vec3 soffit=vec3(.872,.811,.703);
    float light=0.;
    if(R.z>.048 && abs(u_lensHeight.x-(q.z-z))<.148)
      light=libLamp(q.xy+cs*R.xy);
    float night=u_night.x;
    float pool=clamp(.43*light+spec,0.,1.)*smoothstep(.055,.19,R.z);
    vec3 reflected=mix(glass,soffit,top);
    reflected=mix(vec3(.589,.578,.546),reflected,.49+.51*max(top,inside));
    float nearTip=1.-smoothstep(9.05,13.34,p.x);
    float sideView=1.-smoothstep(.16,.57,abs(dot(E,N)));
    float warm=night*nearTip*sideView;
    reflected=mix(reflected,vec3(.698,.672,.612)+post*.084,warm*.687);
    float tilt=.135*top+.069*max(0.,R.z)+.217*warm;
    float refl=clamp((.173+.44*fres+tilt)*(.51+.49*night),.10,.819);
    vec3 pane=mix(vec3(.382,.435,.445),vec3(.113,.092,.077),night);
    float under=1.-smoothstep(.59,.734,z);
    float shade=.154+.168*night+.138*under;
    float local=a*.38+refl+shade*(1.-refl);
    vec3 source=mix(pane,reflected,refl/max(.02,local));
    a=clamp(local,.059,.933);
    reflection=mix(source,vec3(1.,.981,.876),pool);
    a+=pool*(1.-a);
    printWeight*=mix(.899,.704,night)*(1.-under*.68)*(1.-.398*top)*(1.-.32*fres)*(1.-.785*warm);
    whiteFilm=mix(whiteFilm,vec3(.923,.88,.774),.512+.45*night);
  }
  return vec4(mix(reflection*a,whiteFilm,printWeight),mix(a,1.,printWeight));
}
float castNoise(vec2 p) {
  vec2 base=floor(p);
  vec2 f=fract(p);
  f=f*f*(3.-2.*f);
  vec4 h=dot(base,vec2(41.,137.))+vec4(0.,41.,137.,178.);
  vec4 v=fract(sin(h)*15897.4321);
  return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y)-.5;
}
// The bond on the existing white block wall advances a quarter of a
// block in each course. Filter both axes in physical units so the joints
// survive grazing views without forming dark bands from a distance.
vec3 libBlock(vec3 rgb,vec3 p,vec3 light) {
  bool south=p.y< -15.8;
  vec2 uv=vec2(south?p.x:p.y,p.z+(p.z< -4.65?8.:4.5));
  vec2 dim=vec2(.310,.098);
  vec2 cells=uv/dim;
  cells.x+=.25*floor(cells.y);
  vec2 edge=(.5-abs(fract(cells)-.5))*dim;
  vec2 filt=vec2(.0015);
#ifdef DERIVATIVES
  filt=max(.55*fwidth(uv),vec2(.00057));
#endif
  vec2 line=1.-smoothstep(.0027-filt,.0027+filt,edge);
  line*=min(vec2(1.),.0041/filt);
  line=mix(line,.0054/dim,smoothstep(.18,.42,filt/dim));
  vec2 bevel=smoothstep(.002-filt,.004+filt,edge)*(1.-smoothstep(.005-filt,.007+filt,edge));
  float relief=bevel.y*sign(fract(cells.y)-.5)*.067*clamp(.004/filt.y,0.,1.);
  float grit=castNoise(uv*98.)*clamp(.006/filt.y,0.,1.);
  float tone=.037*castNoise(floor(cells))+.082*grit;
  float joint=.161*line.x+.142*line.y;
  vec3 paper=rgb*(1.+relief+tone-joint);
  vec3 ambient=light*vec3(.58,.603,.606)+vec3(.436,.425,.421);
  if(south) {
    float wash=p.z< -4.65?.122*smoothstep(.043,2.43,uv.y):.204*(1.-smoothstep(.09,2.24,uv.y));
    float top=smoothstep(1.47,2.91,uv.y);
    vec3 diffuse=ambient*.59+vec3(.334,.341,.349)-.048*top;
    return paper*min(vec3(1.047,1.055,1.066),diffuse+vec3(.941,.998,1.029)*wash);
  }
  float wash=0.;
  for(int i=0;i<4;i++){
    vec2 spot=vec2(28.337,3.03)+float(i)*vec2(1.223,.321);
    vec2 d=uv-spot;
    float fall=clamp(-d.y,0.,3.33);
    d.x/=.367+.309*fall;
    d.y=(d.y+1.14)/1.162;
    wash+=exp(-dot(d,d));
  }
  return paper*(ambient+vec3(.227,.201,.154)*wash);
}

vec3 libCastDetail(vec3 rgb,vec3 q,vec3 n) {
  // A recessed tie with a shadow at the top of the hole. Use the same
  // pitch across the whole casting, even when a doorway splits the face.
  vec2 p=vec2(dot(q.xy,vec2(n.y,-n.x)),q.z+4.5);
  vec2 d=mod(p+vec2(.047,.302),vec2(.9,.6))-vec2(.45,.30);
  float w=.0013;
#ifdef DERIVATIVES
  w=max(.00075,.43*length(fwidth(p)));
#endif
  float r=length(d);
  float mouth=(1.-smoothstep(.017-w,.017+w,r))*clamp(.019/w,0.,1.);
  float rim=(1.-smoothstep(.0014-w,.003+w,abs(r-.018)))*clamp(.007/w,0.,1.);
  vec2 joint=abs(mod(p+vec2(.495,.307),vec2(1.8,.9))-vec2(.9,.45));
  float line=1.-smoothstep(.0004-w,.0011+w,min(joint.x,joint.y));
  return rgb*(1.-mouth*(.356+.17*clamp(d.y/.016,-1.,1.))+.056*rim-.169*line*min(1.,.003/w));
}

vec3 vaultLight(vec3 rgb,vec3 q,vec3 n,vec3 lit,float id) {
  float h=q.z+4.5;
  float inward=16.64-length(q.xy-vec2(3.08,30.29));
  if(q.x>14.25)inward=mix(inward,q.y-23.47-(q.x-20.181)*.646,smoothstep(14.25,20.2,q.x));
  float arch=1.-smoothstep(.74,6.8,inward);
  float well=dot(q.xy,vec2(.90256,.43056));
  float side=dot(q.xy,vec2(-.43056,.90256));
  float wash=0.;
  if(abs(well-32.21)<.58 && side>14.69 && side<20.61){
    float dh=3.76-h;
    float r=mod(side-15.825+.54,1.076)-.538;
    float width=.064+.204*clamp(dh,0.,1.41);
    wash=exp(-r*r/(width*width))*(1.-smoothstep(.41,1.62,dh))*smoothstep(-.07,.193,dh);
  }
  vec3 pale=vec3(1.,.997,.968);
  float down=smoothstep(.35,.94,-n.z);
  if(id==89.) {
    // Rib soffits are darker than their flanks. Light comes across
    // from the concealed uplights and strikes the adjacent vertical face.
    float bounce=(.105+.224*arch)*smoothstep(2.97,3.73,h);
    vec3 light=mix(lit,vec3(.775,.784,.776),.67);
    light=mix(light+bounce*pale,vec3(.604,.61,.618),down*.841);
    if(abs(well-32.21)<.6 && side>14.775 && side<20.74)light*=.872;
    return rgb*(light+wash*vec3(.708,.652,.514));
  }
  // Plaster, including the aprons above both the gallery and the lobby.
  vec3 bounce=lit*.414+.407*pale;
  return rgb*mix(bounce,vec3(1.021,1.016,1.01)+pale*(.34*arch),down);
}
${LIBRARY_MASONRY}
${CERAMIC_SURFACE}
${STAIR_LIGHT}
vec3 librarySurface(vec3 rgb,vec3 q,vec3 n,float id) {
  float daylight=1.-u_night.x;
  vec3 eye=libStack(vec3(u_metalEye.x*u_metalEye.w,-u_metalEye.y*u_metalEye.w*.9966762,u_metalEye.z));
  vec3 E=normalize(eye-q+vec3(.00001));
  vec3 N=normalize(n+vec3(.000001));
  vec3 R=reflect(-E,N);
#ifndef LIBRARY_REST
  if(id==88. && q.z>-.57 && q.z<5.12 && q.x>20.28 && q.y>28.29 && q.x<43.53 &&
      (abs(rgb.b-201./255.)<.0021 || abs(rgb.b-211./255.)<.0021))
    return libCeramic(rgb,q,N,R,daylight);
  if(id==88. && q.z>4.82 && q.z<8.91 && q.y>23.42 && q.y<30.12 && q.x< -5.25 &&
      N.z>.99 && all(lessThan(abs(rgb-vec3(118.,124.,132.)/255.),vec3(.0021)))){
    vec2 a=mat2(.90254775,-.43058978,.43058978,.90254775)*q.xy;
    return libSpiralPlate(a,q.z,R,daylight);
  }
  if(id==88. && q.z>-.21 && q.z<1.32 && q.x>20.08 && q.y>28.24 && q.x<46.33 &&
      (abs(rgb.b-111./255.)<.0021 || abs(rgb.b-117./255.)<.0021))
    return libLane(q,R,daylight,rgb.b>.445);
  if(id==88. && q.z>-.21 && q.y>11.51 && q.x> -5.24 && q.x<46.76 && rgb.b<.377)
    return libSprigs(rgb,q,N,R,daylight);
  if(id==94. && q.x>20.04 && q.x<23.03 && q.y>26.36 && q.y<33.45 && q.z>1.41 &&
     q.z<4.44 && rgb.g>rgb.r+.092 && N.z>.881)
    return libSlopeGlass(rgb,q,N,R,daylight);
  // Keep the upper steps out of the flat roof-court material.
  if(id==94. && q.z>-.15 && q.z<5.562 && q.x>.24 && q.x<6.68 && q.y>12.09 && q.y<30.98)
    return libHillStone(rgb,q,N,R,daylight);
  if(id==94. && q.z>3.666 && rgb.b>rgb.r+.057){
    float sky=smoothstep(-.037,.64,R.z);
    float gloss=pow(1.-clamp(abs(dot(E,N)),0.,1.),3.);
    float local=q.z-(q.z>8.654?8.88:4.8);
    float seat=1.-smoothstep(.0,.413,abs(local));
    float spill=smoothstep(2.466,2.657,local)*(1.-smoothstep(2.641,3.217,local));
    vec3 sheet=rgb*(.759+.228*sky+.14*gloss-.131*seat);
    return mix(vec3(.104,.142,.165)+vec3(.183,.147,.075)*spill,sheet,daylight);
  }
  if(id==94. && q.z>4.124 && q.z<6.118){
    mat2 od=mat2(.90254775,-.43058978,.43058978,.90254775);
    vec2 a=od*q.xy;
    if(a.y>24.478 || (a.y>23.119 && a.x< -12.088))
      return libRoofCourt(rgb,vec3(a,q.z),vec3(od*N.xy,N.z),vec3(od*R.xy,R.z),daylight);
  }
  if(id==94. && q.z>4.8 && q.z<4.812 && N.z>.96){
    vec2 a=mat2(.90254775,-.43058978,.43058978,.90254775)*q.xy;
    if(a.x< -9.64 && a.x> -11.15 && a.y>22.26 && a.y<24.32){
      float thread=.54*castNoise(a*237.)+.46*castNoise(a*93.);
      float shade=1.-.213*smoothstep(23.82,24.28,a.y);
      return (rgb+vec3(thread*.295))*(shade+.042*daylight);
    }
  }
  if(id==94. && q.z>-.023 && q.z<3.722){
    vec3 p=libLearn(q);
    float side=dot(p.xy,vec2(.43059,-.90255));
    if(q.z>2.975 && N.z<-.94 && rgb.b<.76 && p.x<42.19 && min(side,p.y)>-.024)
      return libSoffit(p,R,daylight);
    if(rgb.b>.784 && ((p.x>15.97 && p.x<31.1 && p.y>.234 && p.y<.794) ||
       (side>-.044 && side<.437 && p.x>10. && p.x<26.1)))
      return libWeb(rgb,p,N,R,daylight);
  }
  if(id==94. && q.z<1.38) {
    mat2 od=mat2(.90254775,-.43058978,.43058978,.90254775);
    vec2 a=od*q.xy;
    if(q.z>-.107 && q.z<.359 && N.z>.927 && a.y<13.57 && a.y> -22.19 && a.x> -13.65) {
      bool paving=all(lessThan(abs(rgb-vec3(136.,121.,105.)/255.),vec3(.0021)));
      bool landing=all(lessThan(abs(rgb-vec3(144.,135.,129.)/255.),vec3(.0021)));
      bool tactile=rgb.r>rgb.g+.176 && rgb.g>rgb.b+.235 && rgb.r>.741;
      if(paving || tactile || landing)return libField(rgb,a,vec3(od*R.xy,R.z),daylight,tactile);
    }
    if(q.z>-.018 && a.x< -11.62 && a.y> -9.83 && a.y<23.14) {
      if(a.x< -13.617 && rgb.r>.724)return libGardenWall(vec3(a,q.z),N,daylight);
      if(abs(rgb.r-.4745)<.0021 && abs(rgb.g-.4353)<.0021 && N.z>.97)
        return libSlot(a,vec3(od*R.xy,R.z),daylight);
    }
    if(a.x < -4.17 && a.x > -12.35 && a.y > -6.03 && a.y < 12.01 && q.z > -4.56)
      return libEntrance(rgb,vec3(a,q.z+4.5),vec3(od*N.xy,N.z),vec3(od*R.xy,R.z),daylight);
  }
#endif
  if(id==90. || id==91.)return rgb*vec3(1.07,1.048,1.007);
  if(id==92.)return rgb;
  float fres=pow(max(0.,1.-abs(dot(N,E))),3.);
  // West B2. The long, tinted panes share the same live reflection
  // as the counter in front. A bright basin mirror occupies the other
  // end of the aisle. Select by surface as both can be in the far view.
  if(id==93. && q.z< -5.91 && q.z> -7.305 && abs(q.x+5.42)<.051){
    bool bay=q.y>8.09 && q.y<14.04;
    bool basin=abs(q.y+13.49)<.237;
    if(bay || basin){
      vec3 room=vec3(.667,.672,.653);
#ifdef DERIVATIVES
      vec2 st=(vec2(q.y,q.z)-u_washRect.xy)*u_washRect.zw;
      if(u_washRect.z>0. && all(lessThan(abs(st-.5),vec2(.507)))){
        if(bay){
          // Soften the tinted glazing over a few millimetres of
          // its surface. Retain the sharp edge of the basin mirror.
          vec2 uv=st.yx;
          vec2 a=vec2(.0037,.0006),b=vec2(-.0016,.0012);
          room=.25*(texture2D(u_wash,uv+a).rgb+texture2D(u_wash,uv-a).rgb+
                    texture2D(u_wash,uv+b).rgb+texture2D(u_wash,uv-b).rgb);
        }else room=texture2D(u_wash,clamp(st,0.,1.)).rgb;
      }
#endif
      if(bay){
        float shade=smoothstep(-7.29,-6.13,q.z);
        vec3 tint=mix(vec3(.094,.092,.094),vec3(.162,.165,.173),shade);
        return mix(tint,room*vec3(.922,.889,.823),.244+.53*fres);
      }
      return mix(room,vec3(.85,.865,.84),.115+.143*fres);
    }
  }
  // The pale silver screen inside the wash recess has a narrow, vertical
  // field of view. Render the same bookcases and books into its aperture.
  if(id==93. && rgb.r>.87 && rgb.g>.89 && q.z< -2.51 && q.z> -3.68){
    vec2 nPlan=mat2(0.9025477482985096,-0.4305897839490507,0.4305897839490507,0.9025477482985096)*q.xy;
    if(abs(nPlan.y-34.019)<.027){
      vec3 room=vec3(.704,.718,.701);
#ifdef DERIVATIVES
      vec2 st=(vec2(nPlan.x,q.z)-u_washRect.xy)*u_washRect.zw;
      if(u_washRect.z>0. && all(lessThan(abs(st-.5),vec2(.534))))
        room=texture2D(u_wash,clamp(st,0.,1.)).rgb;
#endif
      return mix(room,vec3(.816,.87,.854),.111+.178*fres);
    }
  }
  vec3 b=rgb;
  bool timber=id==85. || id==87.;
  vec2 uv=abs(N.z)>.68?q.xy:vec2(dot(q.xy,vec2(N.y,-N.x)),q.z);
  if(timber)b*=1.+libGrain(uv);
  if(id==89.) {
    // A fixed diagonal projection nearly collapses one of the stair
    // cheeks to a line. Keep pore scale constant along the wall instead.
    vec2 face=uv;
    float mark=.054*castNoise(face*3.81)+.049*castNoise(face*14.72);
    float grain=castNoise(face*63.57);
#ifdef DERIVATIVES
    grain*=1.-smoothstep(.004,.029,length(fwidth(face)));
#endif
    b*=1.+.738*mark+.058*grain;
    if(rgb.r>.944 && abs(N.z)<.17)b=libCastDetail(b,q,N);
    b+=vec3(.052,.047,.039)*pow(max(0.,R.z),2.)+.042*fres;
  }
  float up=clamp(.5+.5*N.z,0.,1.);
  float side=.036*N.x-.023*N.y;
  vec3 illumination=vec3(1.022,.996,.951)*(.836+.182*up+side);
  if(q.z>4.53) {
    vec3 p=libLearn(q);
    float width=min(p.y,dot(p.xy,vec2(.43056,-.90256)));
    illumination+=daylight*.15*vec3(.74,.89,1.)*(1.-smoothstep(.22,5.4,width));
  }
#ifdef DERIVATIVES
  illumination=libDiffuse(illumination,q,N,daylight);
#endif
  // The B1 gallery vault ends at the side of the lobby. Crossing
  // the line q.x=-9 inside the room used to flip the exposure abruptly.
  vec2 lobby=mat2(.90254775,-.43058978,.43058978,.90254775)*q.xy;
  bool insideHall=q.z>-.025 && q.z<3.299 && lobby.y>11.97 && lobby.y<24.52 &&
    lobby.x> -11.606 && lobby.x< -1.028+.48*(lobby.y-12.);
  // 282.83 s. The flat ceiling of the north stacks crosses q.y=39.51
  // diagonally. Stop the bounce at the gallery wall on its own grid.
  bool highRoof=!insideHall && lobby.y<24.42 && q.x> -9. && q.x<26.1 && q.y>12.97 && q.y<39.51 && q.z> -1.516 && q.z<3.78;
  bool eastBlocks=q.x>25.56 && q.x<25.99 && q.y>14.37 && q.y<39.57;
  bool southBlocks=q.x> -5.58 && q.x<(q.z< -4.495?23.2:19.2) &&
    q.y> ${(southBrick-.108).toFixed(3)} && q.y< ${(southBrick+.014).toFixed(3)};
  bool wellBlocks=q.x>22.96 && q.x<25.951 && q.y>13.989 && q.y<15.713 &&
    abs(dot(q.xy-vec2(24.474,14.839),vec2(-.4659,.8848)))<.041;
  if(id==94. && (eastBlocks || southBlocks || wellBlocks) && q.z> -8.01 && q.z<3.42) {
    vec3 p=q;
    if(wellBlocks)p.y=dot(q.xy-vec2(24.474,14.839),vec2(.8848,.4659))+14.839;
    b=libBlock(b,p,illumination);
  }
  else if(highRoof && (id==89. || id==84.))b=vaultLight(b,q,N,illumination,id);
  else if(id==84. && N.z<-.98 && abs(q.z+1.124)<.014 && lobby.y>24.38)
    b*=.58*illumination+vec3(.434,.444,.461);
  else b*=illumination;
  if(id==94. && q.x>23.69 && q.x<23.81 && q.y> -4.74 && q.y<13.28 && q.z< -1.16) {
    // Diffuse light comes through the cloth, strongest towards the
    // centre of the well. Keep the guides and the counter in silhouette.
    float axis=(q.y+4.709)/1.052;
    float side=abs(fract(axis)-.5);
    float edge=smoothstep(.293,.425,side);
    float hem=1.-smoothstep(.674,1.402,q.z+8.);
    float upper=smoothstep(2.2,5.476,q.z+8.);
    float bay=1.-smoothstep(3.7,9.25,abs(q.y-5.89));
    float weave=castNoise(q.yz*vec2(148.,321.));
#ifdef DERIVATIVES
    weave*=1.-smoothstep(.003,.017,length(fwidth(q.yz)));
#endif
    float daylightField=.97+.181*bay+.079*upper-.139*edge-.128*hem;
    float textureBand=.018*cos(floor(axis)*7.611)+.014*castNoise(q.yz*vec2(8.18,2.7));
    float transfer=mix(.432+.117*(1.-upper),daylightField,daylight);
    vec3 film=rgb*(transfer+textureBand+.026*weave);
    film*=mix(vec3(.964,.945,.91),vec3(.982,.997,1.053),daylight);
    b=mix(b,film,.741+.163*daylight);
  }
  if(id==89. && q.z< -.04) {
    // Include the cast walls in diffuse bounce, including a grazing
    // wash just below the cabinet head and inside each ceiling trough.
    float z=q.z+4.5;
    if(q.x>2.639 && q.x<7.64 && q.y>15.479 && q.y<22.48){
      vec2 a=q.xy-vec2(5.457,17.427);
      float u=dot(a,vec2(-.56711,.82364)),v=dot(a,vec2(-.82364,-.56711));
      float d=-.3+.648*(q.y-16.827)-z;
      float fall=smoothstep(-.02,.178,d)*(1.-smoothstep(.36,2.264,d));
      float strip=smoothstep(-.411,.061,u)*(1.-smoothstep(2.901,3.371,u));
      float side=(1.-smoothstep(.671,.919,abs(v)));
      float ceiling=1.-smoothstep(.09,.295,abs(d));
      float c=fall*(.334+.523*exp(-abs(v+.51)*3.63));
      c+=ceiling*(.159+.816*exp(-abs(v+.539)*7.96));
      float angle=1.-smoothstep(.18,1.226,length(vec2(v+.514,d-.062)));
      float edge=strip*side*(c+.457*angle);
      float halo=1.-smoothstep(.192,2.135,length(vec2(q.x-5.21,q.y-16.87))+.536*abs(z+.422));
      b+=vec3(1.,.958,.838)*(.554*edge+.452*halo);
    }
    if(q.x< -4.57 && q.x> -5.633 && q.y> -14.23 && q.y<7.849 && z>.03 && z<2.03){
      float cove=smoothstep(.84,2.021,z)*smoothstep(4.81,5.38,-q.x);
      cove*=1.-smoothstep(1.08,1.41,abs(mod(q.y+1.566,3.156)-1.578));
      cove*=smoothstep(.68,1.38,abs(q.y+3.15));
      b+=vec3(1.,.969,.889)*(.045+.535*cove);
    }
    if(q.x<13.53 && q.x> -5.51 && q.y<14.63 && z>2.91) {
      float wash=smoothstep(3.183,3.761,z);
      b=mix(b,vec3(1.009,1.,.953),.733*wash);
      b*=.928+.106*wash;
    }
  }
  if(q.z> -4.51 && q.z<10.016 && q.x< -8.2 && q.y>15.215){
    mat2 turn=mat2(.90254775,-.43058978,.43058978,.90254775);
    vec2 at=turn*q.xy;
    if(at.x> -9.777 && at.x<1.512 && at.y>22.296 && at.y<23.989)
      b=coreLighting(b,rgb,vec3(at,q.z),vec3(turn*N.xy,N.z),vec3(turn*R.xy,R.z),fres,id,daylight);
  }
  float level=q.z-u_lensHeight.x;
  if(level>1.8 && abs(level-u_lensHeight.y)<.086 && N.z<-.5) {
    float lamp=libLamp(q.xy);
    b+=vec3(1.,.97,.935)*min(.268,.259*lamp+2.264*lamp*lamp*lamp);
  }
  if(id==86.) {
    float horizon=smoothstep(-.42,.12,R.z);
    float rail=pow(max(0.,cos(15.*R.x+19.*R.y)),7.);
    b=b*(.65+.26*horizon)+vec3(.44,.47,.48)*(.37*fres+.58*rail);
  } else if(timber) {
    vec3 glint=libSpec(q,N,R,daylight);
    b+=glint*(id==87.?1.12:.314)+.065*fres;
  } else if(id==93.) {
    b+=.23*libSpec(q,N,R,daylight)+.085*fres;
  }
  if(q.z>4.781 && q.z<11.42){
    float height=q.z-(q.z>8.76?8.88:4.8);
    float n=1.-daylight;
    float under=1.-smoothstep(.09,.734,height);
    b*=vec3(1.+n*.027,1.-n*.006,1.-n*.055);
    if(timber){
      float front=1.-abs(N.z);
      float shell=front*smoothstep(.355,.477,height)*(1.-smoothstep(.821,.897,height));
      b*=vec3(.967,.925,.834)-vec3(.069,.094,.068)*shell;
    }
    b*=1.-n*.126*under;
  }
  float top=max(max(b.r,b.g),b.b);
  float k=max(top-.863,0.);
  return b*(1.-k*k/((k+.137)*max(.05,top)));
}
`;
