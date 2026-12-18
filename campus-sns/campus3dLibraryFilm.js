import { FIVE_GLASS } from "./campus3dSouthLectureMaterials.js";
import { ONE_ENV } from "./campus3dIshikawadaiOneMaterials.js";
import { SCREEN_GLASS } from "./campus3dHonkanScreenGlass.js";
import { CIRCLE_PANE_LIGHT } from "./campus3dSouthCircleGlass.js";
import { COURT_PANES } from "./campus3dIshikawadaiGlazing.js";
import { THREE_REFLECTION } from "./campus3dIshikawadaiThreeMaterials.js";

// Screen-printed film measured on the main leaves at 604.77 s. The
// horizontal repeat is about 125 mm. In the lower rows the transparent
// diamonds narrow to diagonal slots, but the fine print continues.
export const ENTRY_FILM=`
vec4 entryFilm(float u,float h,float fres){
  vec2 p=vec2(u/.126,(h-.044)/.163);
  vec2 cell=vec2(p.x+p.y,p.x-p.y);
  vec2 fw=vec2(.058);
#ifdef DERIVATIVES
  fw=clamp(fwidth(cell)*.54,.0007,1.45);
#endif
  // Only every other diagonal crossing is an unprinted lozenge.
  vec2 offset=fract(p)-.5;
  vec2 a=abs(vec2(offset.x+offset.y,offset.x-offset.y));
  float k=smoothstep(1.09,1.692,h);
  float end=1.-smoothstep(1.87,2.24,h);
  vec2 reach=mix(vec2(.073,.33),vec2(.497,.494),k);
  vec2 cut=1.-smoothstep(reach-fw,reach+fw,a);
  float spread=max(fw.x,fw.y);
  float hole=mix(cut.x*cut.y,2.*reach.x*reach.y,smoothstep(.28,.85,spread));
  float wt=fw.x*9.;
  float rib=1.-smoothstep(.245-wt,.245+wt,abs(fract(cell.x*9.)-.5));
  rib=mix(rib,.49,smoothstep(.18,.69,wt));
  float screen=(1.-hole)*end*(.475+.513*rib);
  float alpha=.099+.247*fres;
  vec3 glint=vec3(.749,.788,.767)+fres*.106;
  vec3 ink=mix(vec3(.829,.858,.823),vec3(.951,.95,.913),smoothstep(.36,1.45,h));
  return vec4(mix(glint*alpha,ink,screen),mix(alpha,1.,screen));
}
`;

// A common reflection for the transom, fixed returns and moving leaf.
// Its colour is premultiplied in both rendering passes.
export const LOBBY_PANE=`
// Ground-floor returns only. From the plaza the deep canopy reads
// across all the panes. As the eye crosses the glass, the outside
// field brightens and the signs inside the vestibule come into view.
vec4 lobbyPane(vec3 q,vec3 eye,vec3 N,float day) {
  vec3 E=normalize(eye-q+vec3(.00001));
  vec3 R=reflect(-E,N);
  float fres=pow(1.-clamp(abs(dot(E,N)),0.,1.),3.);
  mat2 rot=mat2(.90254775,-.43058978,.43058978,.90254775);
  vec2 a=rot*eye.xy;
  float east=eye.x+6.225;
  float west=-11.376-a.x;
  float front=13.355-a.y-.351*max(-.13,a.x+4.845)-.14*max(0.,-7.82-a.x);
  float setback=max(max(east,west),front);
  float dist=length(q.xy-eye.xy);
  float horizon=smoothstep(-.022,.242,R.z);
  float canopy=smoothstep(-.08,1.54,setback)*smoothstep(.27,6.32,dist);
  float sky=(.83+.17*horizon)*day;
  float strip=dot(q.xy+R.xy*(8.41+q.z),vec2(N.y,-N.x));
  float crown=smoothstep(.03,.24,R.z+.062*sin(strip*2.68)+.044*sin(strip*7.51));
  float trees=crown*(1.-smoothstep(.41,.56,R.z));
  float foil=.5+.5*cos(5.48*strip+.12*sin(2.77*strip));
  vec3 shade=mix(vec3(.112,.137,.146),vec3(.026,.049,.063),horizon);
  shade+=vec3(.052,.075,.031)*trees*(.42+.58*foil);
  shade+=vec3(.183,.206,.212)*fres+.034*foil;
  vec3 clear=mix(vec3(.458,.498,.503),vec3(.701,.773,.773),sky);
  vec3 surface=mix(clear,shade,canopy);
  float a0=.065+.228*fres;
  float alpha=mix(a0,.288+sky*.554+.071*fres,canopy);
  return vec4(surface*alpha,alpha);
}
`;

// The sliding panes have no material buffer. Encode distance on the
// leaf (centimetres in RG) in the door mesh and decode only these vertices.
export const FS_ENTRY_DOOR=`
precision highp float;
varying vec4 v_color;
varying vec4 v_entrance;
${THREE_REFLECTION}
${ONE_ENV}
${COURT_PANES}
${ENTRY_FILM}
${LOBBY_PANE}
${SCREEN_GLASS}
${CIRCLE_PANE_LIGHT}
${FIVE_GLASS}
void main() {
  if(v_color.a< -8.5)gl_FragColor=fiveGlass(v_entrance,v_color.r,v_color.g);
  else if(v_color.a< -7.5)gl_FragColor=circlePane(v_entrance.xyz,v_color.xyz,v_entrance.w);
  else if(v_color.a< -6.5)gl_FragColor=honkanScreenGlass(v_entrance.xyz,v_color.xyz,v_entrance.w);
  else if(v_color.a< -5.5)gl_FragColor=lobbyPane(v_entrance.xyz,v_color.xyz,
    vec3(0.10803030749026624,-0.9941476010450151,0.),v_entrance.w);
  else if(v_color.a< -4.5) gl_FragColor=courtyardPane(v_entrance,v_color.r,v_color.g,floor(v_color.b+.5));
  else if(v_color.a< -3.5) gl_FragColor=vec4(oneMetal(v_entrance,v_color.r,v_color.g),1.);
  else if(v_color.a< -2.5) gl_FragColor=oneDoor(v_entrance,v_color.r,v_color.g);
  else if(v_color.a< -1.5) gl_FragColor=threePane(v_entrance,v_color.r,v_color.g);
  else gl_FragColor=v_color.a<0.?entryFilm(v_color.r,v_color.g,.0):v_color;
}`;

// Upper study windows, AXS 06 and IMG_1077 at 838.87 and 840.63.
// Repeat a rhombus of fine strokes. Near seated eye level just the
// centre stroke remains, while the spandrel glass is nearly covered.
// Filter the large cell and the narrow stroke independently.
export const WING_INK=`
float wingPrint(float s,float z) {
  vec2 a=vec2(s/.127,(z+.021)/.128);
  vec2 d=fract(a)-.5;
  vec2 c=vec2(d.x+d.y,d.x-d.y);
  float crossline=(a.x+a.y)*9.;
  float smoothWidth=.047,barWidth=.222;
#ifdef DERIVATIVES
  smoothWidth=max(.0005,.528*max(fwidth(a.x+a.y),fwidth(a.x-a.y)));
  barWidth=max(.005,.51*fwidth(crossline));
#endif
  float edge=max(1.-smoothstep(.117,.754,z),smoothstep(2.088,2.477,z));
  float thin=smoothstep(.777,1.31,z)*(1.-smoothstep(1.56,2.067,z));
  float width=mix(.493,.105,thin);
  float w=max(smoothWidth,.002);
  float line=abs(fract(crossline)-.5);
  float ink=1.-smoothstep(.319-barWidth,.319+barWidth,line);
  ink=mix(ink,.638,smoothstep(.196,.562,barWidth));
  // In the dense part, expand towards the next lozenge on either
  // side until only a diagonal slit remains in the clear cell.
  vec2 cut=1.-smoothstep(vec2(width,.5)-w,vec2(width,.5)+w,abs(c));
  vec2 o=fract(a+.5)-.5;
  vec2 clearCell=abs(vec2(o.x+o.y,o.x-o.y));
  vec2 slit=vec2(.5-.391*edge,.5-.143*edge);
  vec2 clearInk=1.-smoothstep(slit-w,slit+w,clearCell);
  float marks=edge>.0?1.-clearInk.x*clearInk.y:cut.x*cut.y;
  float mean=edge>.0?1.-2.*slit.x*slit.y:width;
  marks=mix(marks,mean,smoothstep(.173,.483,w));
  return marks*ink;
}
`;
