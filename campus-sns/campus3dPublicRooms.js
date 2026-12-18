// Shared material bytes in Mesh.col.w. Glazing and contact shadows keep
// the draw order of the transparent pass even when they share a shader.
import { PAN_MATERIAL } from "./campus3dSeatPan.js";
import { SCREEN_GLASS } from "./campus3dHonkanScreenGlass.js";
import { auditoriumLighting as hallGrid, stageReveal, stageReflector as reflector } from "./campus3dAuditoriumPlan.js";
export const FIRST_ROOM=70, LAST_ROOM=83;

// The material IDs also occur in the editable mesh and do not change.
// Keep the shared contact-shadow pass small. Loading one room need not
// compile the light and reflection equations for the other two rooms.
export const roomPrograms={shadow:5,hall:9,foyer:10,study:11};
export function roomProgram(id) {
  if(id===82)return roomPrograms.shadow;
  if(id<78 || id===83 || id===PAN_MATERIAL)return roomPrograms.hall;
  return id<80?roomPrograms.foyer:roomPrograms.study;
}
export function previewProgram(id) {
  switch(id){
    case "main":case "porch":case "foyer":case "westHall":case "eastHall":return roomPrograms.foyer;
    case "auditorium":case "lobby":case "stage":return roomPrograms.hall;
    case "lecture":case "mb101":case "mb104":case "dining":return roomPrograms.study;
    default:return null;
  }
}

// Contact beneath furniture. The four vertices encode the local unit box
// of the real footprint. One soft lobe per piece, in the blended pass.
// Never draw a shadow below an elevated stage or through an opening.
export function furnitureShade(mesh,r,z,kind,soles=null) {
  if(!mesh || r.length!==4)return;
  const desk=kind==="table", row=kind==="tseat";
  const w=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]);
  const d=Math.hypot(r[3][0]-r[0][0],r[3][1]-r[0][1]);
  const x=(r[0][0]+r[2][0])*.5,y=(r[0][1]+r[2][1])*.5;
  const sx=1+Math.min(.96,(row?.10:desk?.56:.42)/w);
  const sy=1+Math.min(.96,(row?.165:desk?.72:.45)/d);
  // Seat feet on the rake are at four different heights. Extend the
  // same plane to the soft outer edge. A flat patch would be hidden
  // under the uphill half and hang above the carpet at the front.
  const height=(i,j)=>{
    if(!soles)return z+.003;
    const a=.5+sx*(i-.5),b=.5+sy*(j-.5);
    const at=(u,v)=>soles[u]+a*(soles[v]-soles[u]);
    return z+.0042+(1-b)*at(0,1)+b*at(3,2);
  };
  const xy=(i,j)=>[[x+(r[1][0]-r[0][0])*sx*(i-.5)+(r[3][0]-r[0][0])*sy*(j-.5),
                     y+(r[1][1]-r[0][1])*sx*(i-.5)+(r[3][1]-r[0][1])*sy*(j-.5)],height(i,j)];
  const uv=(i,j)=>[i,j,desk?.48:row?.93:.69,82/255];
  mesh.quadColors([xy(0,0),xy(1,0),xy(1,1),xy(0,1)],[0,0,1],[uv(0,0),uv(1,0),uv(1,1),uv(0,1)]);
}

export function roomRange(id) {
  switch(id) {
    case "k70-int-hall": case "k70-int-hall-rear": return 70;
    case "k70-int-1f": return 83;
    case "hon-int-1f": case "hon-int-1f-ent": case "hon-int-2f": case "hon-int-3f": return 78;
    case "hon-lect-int": return 80;
    case "hon-int-b1": return 81;
    default: return 0;
  }
}

// Select complete triangles, not single vertices. Edges crossing a room
// boundary must never interpolate between two distinct shader programs.
export function tagRoom(mesh,first,material,scale,floor) {
  const {n,col,pos}=mesh.s;
  const unit=mesh.packed?1:255, value=material/unit;
  for(let i=first;i<n;i+=3) {
    const j=4*i+3;
    // Generic interior paint is 0.5, rounded to byte 128 on upload.
    if (Math.abs(col[j]*unit-127.5)>.51) continue;
    let code=value;
    if(material===78 || material===81) {
      const k=3*i;
      const x=(pos[k]+pos[k+3]+pos[k+6])/(3*scale);
      const y=-(pos[k+1]+pos[k+4]+pos[k+7])*.9966762/(3*scale);
      const s=.990976*x-.134036*y,t=.134036*x+.990976*y;
      const cross=Math.abs(s-37.876);
      const exit=floor?.foyerStairs?.length && floor.id!=="hon-int-1f" &&
        cross>9.65 && cross<16.47 && t>-.56 && t<13.81;
      if(material===78) {
        const stair=cross>11.25 && cross<16.34 && t>5.44 && t<13.63;
        const wing=floor?.honkanGallery && (s>54.63&&s<94.42 || s> -18.61&&s<21.14) && t>3.24&&t<6.39;
        if(!wing && !exit && (floor?.id==="hon-int-3f" || !stair && (cross>11.7 || Math.abs(t-11.5)>10.8)))continue;
      } else if(exit || floor?.honkanGallery?.level===-1 && (
          floor.honkanGallery.east && (s>54.63 && s<94.42 && t>3.21 && t<6.39 ||
            s>61 && s<63.462 && t> -1.7 && t<3.78 || s>91.88 && s<94.4 && t>.001 && t<3.8) ||
          floor.honkanGallery.west && (s> -15.94 && s<21.14 && t>3.21 && t<6.39 ||
            s>12.4 && s<14.774 && t> -3.58 && t<3.68))) {
        // Send the basement landings and wings to the foyer shader.
        code=78/unit;
      } else if(s< -31.35 || s> -18 || t< -50.4 || t> -8.45) continue;
    }
    col[j]=col[j+4]=col[j+8]=code;
  }
}

// Projection is south-positive. Transform both the sample and reflected
// viewing ray into the column grid in metres. The lectern and doorway ends
// of the auditorium are at s=-32.8 and s=1.4 respectively.
export const PUBLIC_VERTEX = `
  vec2 xy=p*vec2(1.,-.9966762);
  vec2 a=vec2(.99097644,-.13403617), b=vec2(-a.y,a.x);
  vec2 r=vec2(dot(a,xy),dot(b,xy));
  vec2 nn=vec2(dot(a,n.xy*vec2(1.,-1.)),dot(b,n.xy*vec2(1.,-1.)));
  v_uv=vec4(r,a_pos.z,n.z);
  v_finish.yzw=vec3(nn,dot(n,E));
`;

export const PUBLIC_LIGHT = `
uniform vec4 u_metalEye;
float roomSpot(vec3 q) {
  return 1./(1.+dot(q,q));
}
float lampGlow(vec3 d) {
  float peak=roomSpot(d*vec3(3.6,2.8,2.75));
  return peak+.42*roomSpot(d*vec3(1.92,1.85,1.16));
}
vec3 roomEye() {
  vec2 p=u_metalEye.xy*u_metalEye.w*vec2(1.,-.9966762);
  return vec3(dot(p,vec2(.99097644,-.13403617)),dot(p,vec2(.13403617,.99097644)),u_metalEye.z);
}
// Comb filter with an analytic pixel footprint. Fine seams fade to an
// average at the far end of the hall instead of flashing when walking.
float roomJoint(vec2 st,float width) {
#ifdef DERIVATIVES
  vec2 g=joints(st,fwidth(st),width);
  return max(g.x,g.y);
#else
  return 0.;
#endif
}
#ifdef HALL_LIGHT
vec3 hallLight(vec3 c,vec3 p,vec3 n,float id) {
  float y=abs(p.y-120.5), z=p.z-29.8;
  if(id==75.)return vec3(1.,.992,.957);
  // White diffuser and bent aluminium trim. Dissolve the trim into
  // the emitter as the apparent gap between the cells becomes subpixel.
  if(id==72. && c.b>c.r){
    float lens=smoothstep(4.8,17.8,distance(roomEye(),p));
    return mix(c,vec3(.977,.98,1.),.126+.804*lens);
  }
  float aft=smoothstep(-12.1,-2.,p.x);
  // Same arched row boundaries as the walk surface. The aft chairs
  // stand on eleven platforms instead of a single light gradient.
  float row=clamp((p.x+22.47+.010*(p.y-120.35)*(p.y-120.35))/9.78,0.,1.);
  float base=.006+1.094*row+.126*sin(3.14159*row);
  if(p.x>=-11.)base=1.10+.2875*min(12.,1.+floor((p.x+11.)*1.0714286));
  float h=max(.0,z-base);
  float side=smoothstep(6.8,10.,y);
  float up=smoothstep(5.4,10.72,z);
  float wash=exp(-.75*max(0.,9.12-y))*up;
  float stage=1.-smoothstep(-24.,-19.8,p.x);
  float low=1.-smoothstep(.95,7.6,z);
  float foot=1.-smoothstep(-.02,.37,h);
  float ao=(1.-.19*side)*(1.-.19*foot);
  float k=.92+.095*n.z+.058*n.y-.062*n.x;
  k*=1.-.23*up-.085*aft;
  vec3 light=vec3(1.064,.971,.878)*k*ao;
  light+=vec3(.355,.345,.286)*wash;
  // Grazing light from the reflector slots and warm stage battens.
  float bounce=.54+.46*cos(2.87*(p.y-120.53));
  light+=vec3(.246,.142,.047)*stage*(.69+.31*bounce)*low;
  light*=1.-.34*stage*(.43+.57*up);
  // The rear wall and the timber strips at the sides of the stage sit
  // outside the cone of the projectors. Recesses keep a warm dark core.
  light*=1.-.19*smoothstep(-1.3,1.27,p.x)*smoothstep(4.,6.37,z);
  light*=1.-.21*side*(1.-up);
  // Unstepped band between the apron and the first row. Same carpet
  // as on the risers, with a contact shadow along the bowed stage.
  bool level=id==70. && z<.03 && z>-.014 && n.z>.8 && p.x< -21.4;
  if(level || (id==76. && n.z>.8 && z<1.13 && p.x< -11.)) {
    float apron=p.x+23.581+.0081*y*y;
    float recess=smoothstep(5.73,6.15,y);
    float edge=(1.-smoothstep(0.,.42,apron))*(1.-recess);
    vec3 pile=vec3(.659,.174,.256);
    float diffuse=.97+.09*smoothstep(-23.58,-21.4,p.x)+.047*stipple(floor(172.*p.xy));
    return pile*(diffuse-.31*edge-.12*side-.051*aft)*(1.-.1*u_night.x);
  }
  // Stage wash on the five curved stone bays and the apron.
  // Keep the dark walnut above the crowns outside the beams.
  if(p.x < -23.04) {
    float arc=smoothstep(-30.92,-30.56,p.x);
    float back=1.-smoothstep(-30.3,-29.7,p.x);
    float soft=1.-smoothstep(2.19,6.75,z+.028*y*y);
    float spot=roomSpot(vec3((p.y-120.46)*.217,(z-3.05)*.429,0.));
    float slab=1.-smoothstep(1.02,1.42,z);
    float farSide=1.-smoothstep(4.56,5.83,y);
    float crown=back*(1.-smoothstep(7.29,7.91,z))*farSide;
    light*=.61+.143*arc+.28*slab;
    light+=vec3(.157,.137,.111)*soft;
    light+=vec3(.417,.386,.345)*spot*crown;
    light+=vec3(.117,.122,.097)*slab*(.7+.3*bounce);
    light*=1.-slab*(.116+.27*(1.-farSide));
    // The returning stone walls are outside the wash on the five
    // reflectors. Keep the downstage edge and door frames brighter.
    float wing=(1.-smoothstep(-24.86,-23.66,p.x))*smoothstep(5.13,5.87,y);
    float penumbra=smoothstep(1.96,5.61,z+.083*(p.x+29.));
    light*=1.-.483*wing*(.15+.85*penumbra)*(1.-slab);
    light*=1.-.31*back*(1.-smoothstep(.95,1.35,z))*smoothstep(.76,.98,z);
    light*=1.-.13*back*smoothstep(2.4,6.,z);
    light+=vec3(.102,.143,.154)*back*farSide*roomSpot(vec3((z-1.86)*.7,y*.11,.28));
    light*=1.-.128*(1.-slab)*back*smoothstep(5.88,7.69,z);
    if(back>.82 && c.r<.32)light*=.51;
    if(id==70.){
      // Scattered light on the curved blocks. The returning stone
      // picks up a stronger grazing reflection by the upper corners.
      float top=smoothstep(4.1,7.38,z);
      // The light skims the lining in a short wedge parallel to the
      // inner reflector. It misses the masonry below the front corner.
      float s=p.x+28.87;
      float high=roomSpot(vec3((s-.814)*2.37,(z-8.71-.174*s)*1.786,.08));
      float under=exp(-10.1*abs(z-.88));
      float returnWall=smoothstep(5.07,5.72,y)*wing;
      light*=mix(vec3(1.),vec3(1.017,.911,.767),top*wing);
      light*=1.-.285*top*returnWall;
      light+=vec3(.906,.91,.842)*high*returnWall;
      light*=1.-.189*returnWall*smoothstep(2.12,3.65,z)*(1.-smoothstep(6.81,8.43,z));
      float cone=1.-smoothstep(3.69,5.18,z+.096*y*y);
      float wall=back*farSide;
      light*=1.-.189*wall*smoothstep(3.172,4.91,z);
      light+=vec3(.078,.117,.166)*wall*cone;
      light+=vec3(.037,.054,.072)*soft*farSide*crown;
      float joint=back*smoothstep(6.81,7.86,z)*farSide;
      light*=1.-.196*joint;
      // Vertical spill from the foot of the stone. The rear wall
      // above the curved reflectors is a band of dark walnut.
      light+=vec3(.202,.184,.167)*wall*smoothstep(5.21,7.26,z);
      float skirt=(1.-smoothstep(.91,.953,z))*smoothstep(-24.16,-23.74,p.x);
      light*=1.-(.133+.463*under)*skirt;
      float rough=swell(vec2(p.y+p.x,z)*138.);
      c*=1.+.14*(rough-.5)*smoothstep(.18,.7,c.r);
    }
  }
  if(side>.01 && id!=72.) {
    // A thin shadow at each of the five concrete pilasters. The narrow
    // vertical bands in DSC06057 are strongest next to the downlights.
    float bay=p.x< -15.61?abs(p.x+17.45):abs(mod(p.x+2.39+1.895,3.79)-1.895);
    float col=min(1.895,bay);
    float run=smoothstep(-18.41,-17.69,p.x)*(1.-smoothstep(-.83,.18,p.x));
    float relief=exp(-7.7*abs(col-.241));
    float facing=run*side*smoothstep(.14,.27,col);
    light*=1.-.41*relief*facing;
    float flood=side*roomSpot(vec3((1.895-col)*1.03,(z-10.47)*.73,0.));
    light+=vec3(.272,.272,.267)*flood;
    float cap=smoothstep(9.52,10.88,z)*run*side;
    light*=1.-.39*cap;
    if(id==70. && col<.272) {
      float fill=smoothstep(1.46,6.75,z);
      float marble=swell(vec2(p.x*49.+p.y*32.,z*7.13));
      light+=vec3(.119,.184,.224)*run*(.76+.37*fill);
      c*=.953+.106*marble;
    }
    light+=vec3(.212,.205,.149)*side*roomSpot(vec3(p.x+21.64,z-4.37,y-8.64)*.68);
    // Wash on the splayed timber to the sides of the apron.
    float wing=smoothstep(-23.37,-22.1,p.x)*(1.-smoothstep(-20.51,-18.94,p.x));
    float spill=roomSpot(vec3((p.x+21.97)*.948,(z-4.74)*.401,0.));
    light+=vec3(.172,.141,.125)*wing*spill;
    // The two cantilevered shelves and their speakers interrupt the
    // wash on the splayed side lining, including the gusset beneath.
    float mount=p.x+21.22;
    float bracket=length(max(abs(vec2(mount-.068,z-5.04))-vec2(.586,.21),0.));
    float cab=length(max(abs(vec2(mount+.145,z-6.33))-vec2(.427,.924),0.));
    float blind=max(exp(-3.92*bracket),.834*exp(-3.58*cab));
    light*=1.-.60*blind;
    light*=mix(vec3(1.),vec3(1.045,1.225,1.275),side*(1.-smoothstep(-20.91,-17.45,p.x)));
    float edge=smoothstep(9.51,11.36,z)*(1.-smoothstep(-22.5,-19.02,p.x));
    light+=vec3(.397,.387,.309)*edge;
    float wall=smoothstep(-24.65,-23.5,p.x)*(1.-smoothstep(-20.45,-17.27,p.x));
    // Speaker return and forward pool on both splayed timber walls.
    float lining=smoothstep(6.82,7.55,y)*(1.-smoothstep(-20.12,-17.95,p.x));
    float beam=roomSpot(vec3((p.x+22.647)*1.9,(z-4.61)*.405,0.));
    light*=mix(vec3(1.),vec3(.767,.623,.56),wall*side);
    light*=1.-.179*lining*smoothstep(-24.37,-23.11,p.x);
    light+=vec3(.564,.563,.51)*beam*lining;
    light*=1.-.165*side*(1.-smoothstep(.74,2.14,h));
  }
  if(p.x>.98 && z>4.51 && id!=72.) {
    float portal=abs(mod(p.y-120.34+2.234,4.468)-2.234);
    float strip=roomSpot(vec3(portal*.94,(z-7.66)*1.22,0.));
    light+=vec3(.474,.512,.528)*strip*step(y,6.61);
    light+=vec3(.086,.09,.114)*smoothstep(7.15,8.66,z);
    light*=1.-.45*smoothstep(9.03,11.56,z);
    if(id==70. && portal<.94)light*=1.-.43*(1.-smoothstep(6.53,6.74,z));
  }
  if(id==71. || id==72. || id==74. || id==77.) {
    float s=abs(n.x)>.66?p.y:p.x;
    vec2 grain=id==72.?p.yx: id==77.&&abs(n.z)>.8?p.yx:vec2(s,p.z);
    vec2 pl=grain*vec2(id==71.?12.:7.,.568);
    float seam=roomJoint(pl,.018);
    float band=stipple(floor(pl));
    float striation=sin(grain.x*80.+3.*sin(grain.y*2.4+grain.x));
    vec2 control=p.xy-vec2(${stageReveal.s},${stageReveal.t});
    bool post=id==71. && control.x<.194 && control.x>-.056 && control.y>-.042 && control.y<.211;
    bool panel=id==71. && control.x<.018 && control.x>-.119 && control.y>.164 && control.y<.55;
    if(!post && !panel && id!=77. && (id!=74. || c.r-c.b>.09))
      c*=(id==72.)?1.+.046*(band-.5)+.012*striation-.054*seam
                  :1.+.090*(band-.5)+.023*striation-.127*seam;
    if(id==77.) {
      // Oak boards around the recessed stair. Low, broad specular
      // response under the stage lights falls away behind the return.
      vec3 ray=normalize(roomEye()-p);
      vec2 reflected=p.xy-ray.xy*(5.9/max(.24,ray.z));
      float hot=roomSpot(vec3((reflected.x+20.1)*.11,(reflected.y-120.48)*.08,0.));
      float spill=smoothstep(-25.72,-24.68,p.x)*smoothstep(4.37,5.9,y);
      float shade=1.-.51*(1.-smoothstep(-26.32,-25.61,p.x))*smoothstep(4.85,5.91,y);
      shade*=1.-.29*(1.-smoothstep(-30.73,-29.47,p.x))-.132*smoothstep(-24.96,-23.47,p.x);
      vec2 corner=control-vec2(.026,.014);
      vec2 reach=vec2(-.689,.252);
      float stripe=length(corner-reach*clamp(dot(corner,reach)/dot(reach,reach),0.,1.));
      float postShade=(1.-smoothstep(-.026,.224,control.x))*smoothstep(-.063,.055,control.y);
      float pool=exp(-7.1*stripe);
      shade*=1.-.60*postShade-.34*pool;
      shade*=1.-.43*(1.-smoothstep(-26.47,-25.72,p.x))*smoothstep(5.16,5.86,y);
      float grainR=swell(grain*vec2(65.,6.7));
      float luster=(.278*hot+.369*spill)*max(n.z,0.)*(.696+.42*grainR);
      float grainNoise=swell(grain*vec2(141.,4.67))-.5;
      light=(light+vec3(1.,.955,.87)*luster)*shade;
      vec2 board=grain*vec2(7.75,.54);
      board.y+=stipple(vec2(floor(board.x),2.));
      float joint=roomJoint(board,.007);
      float grainV=swell(grain*vec2(366.,19.7))-.5;
      c=c*(1.+.172*grainNoise+.143*grainV+.084*(stipple(floor(board))-.5))+vec3(.1,.087,.079)*luster;
      c*=1.-.115*joint;
      // The doorway interrupts the stage wash. The light on the boards
      // immediately downstage of the post has a soft diagonal edge.
      float occlusion=smoothstep(5.32,6.07,y-.086*control.x)*(1.-smoothstep(-.16,.29,control.x));
      float nearPost=length(max(abs(control-vec2(.046,.064))-vec2(.091,.123),0.));
      light*=1.-.42*occlusion;
      light*=1.-.29*exp(-12.*nearPost);
      c+=vec3(.099,.076,.045)*spill*max(.0,n.z);
      float chalk=stipple(floor(grain*342.))-.5;
      c+=vec3(.094,.079,.058)*chalk*(.25+spill);
      c*=mix(vec3(.957,.981,1.038),vec3(1.),spill);
      light*=1.-.067*spill;
    }
    if(id==72.){
      if(p.x<=${reflector.start}){
        // Two inclined planes, a walnut lip, then the inner reflector.
        // Five patches of grazing light on the oak in 2018-01_clip_image003.
        // Keep the shadow of the lip continuous between patches.
        float span=abs(p.y-${reflector.middle});
        float inset=1.-smoothstep(5.16,5.48,span);
        float dr=p.x-(${reflector.front});
        float hood=1.-smoothstep(-.018,.01,dr);
        float rim=1.-smoothstep(.0,.105,abs(dr));
        float fillet=1.-smoothstep(.0,.074,abs(p.x-(${reflector.end})));
        float arc=1.-smoothstep(.0,1.15,dr);
        float backing=1.-smoothstep(.045,.51,abs(n.z));
        float above=1.-smoothstep(.0,.321,abs(p.x-(${reflector.knee})));
        vec3 oak=vec3(.806,.753,.697)*(.956-.154*side-.144*arc);
        light=mix(oak,vec3(.787,.792,.773),hood);
        light*=1.-.084*above-.458*backing-.227*fillet-.231*rim;
        float along=p.x-(${reflector.wash});
        float dist=span-${reflector.pitch}*min(2.,floor(span/${reflector.pitch}+.5));
        vec2 separation=vec2(along*6.02,dist*1.28);
        float spill=1./(1.+dot(separation,separation));
        float hot=exp(-dot(separation,separation));
        float cutoff=(1.-smoothstep(4.38,5.4,span))*hood;
        float grad=1.-smoothstep(.03,.58,max(0.,along));
        float wash=exp(-.763*max(0.,-along))*(.594+.406*exp(-1.44*dist*dist))*grad;
        light+=(vec3(.946,1.117,1.094)*spill+vec3(.183,.199,.193)*wash)*cutoff;
        c+=vec3(.179,.228,.245)*hot*cutoff;
        float fibre=swell(vec2(p.y*17.7,p.x*.59));
        c*=1.+.149*(fibre-.5)*hood;
        c*=1.-.192*hood*(1.-inset)-.203*smoothstep(5.62,7.99,span);
      }else {
        // The spill here falls on the wooden lining outside the recess.
        // The six luminous cells and the sloped frame are actual faces.
        const float stepS=${hallGrid.pitch}, stepT=${hallGrid.across};
        float dx=abs(mod(p.x- (${hallGrid.rear})+.5*stepS,stepS)-.5*stepS);
        float dy=abs(mod(p.y-${hallGrid.middle},stepT)-.5*stepT);
        float zone=max(step(-20.1,p.x),step(y,6.4))*(1.-step(.41,p.x));
        vec2 v=vec2(dx,dy)*vec2(1.05,1.46);
        float d2=dot(v,v);
        float falloff=zone/(1.+d2*6.2);
        light*=vec3(.747,.635,.579)*(.858+.196*abs(n.z))*(1.-.31*side);
        light+=vec3(.575,.685,.812)*falloff;
        c+=vec3(.368,.585,.748)*falloff*falloff;
        float lens=smoothstep(5.,19.,distance(roomEye(),p));
        float glow=zone*exp(-d2*10.8)*lens;
        c+=vec3(.472,.739,.955)*glow;
      }
    }
    if(id==71.){
      float rear=exp(-.58*abs(p.x-1.27))*smoothstep(4.8,7.05,z);
      light*=mix(vec3(.992,.964,.906),vec3(1.09,1.231,1.263),rear);
      light*=.778+.23*smoothstep(.49,1.82,h);
      light*=1.-.171*side*smoothstep(-19.02,-17.49,p.x);
      vec2 fast=abs(fract(vec2(s*10.99,p.z*.97))-.5);
      float screw=1.-smoothstep(.70,1.29,length(fast*vec2(12.2,102.)));
      if(panel){
        vec2 toPlate=abs(vec2(control.y-.336,z-2.414))-vec2(.127,.309);
        float outside=length(max(toPlate,0.));
        float trimShadow=exp(-13.*max(.0,control.y-.171));
        float under=step(-.063,control.x)*exp(-36.*outside);
        float offset=length(max(abs(vec2(control.y-.3,z-1.822))-vec2(.069,.114),0.));
        float outlet=step(-.04,control.x)*exp(-43.*offset);
        c*=.962+.068*stipple(floor(vec2(427.*control.y,371.*z)));
        light=vec3(.807,.714,.58)*(.59+.41*smoothstep(.94,1.40,z));
        light*=1.-.31*trimShadow-.34*under-.31*outlet;
        light*=.71+.29*(.6*abs(n.x)+.4*max(.0,n.z))+.11;
        light*=1.-.32*smoothstep(.418,.531,control.y);
      }else if(post) {
        float fibre=swell(vec2(142.*s+sin(9.*z)*.53,12.*z));
        float tick=stipple(floor(vec2(s*518.,z*338.)));
        float scuff=smoothstep(.774,.958,fibre*.42+.58*swell(vec2(51.*s,z*29.)));
        light*=.621+.371*smoothstep(.947,1.464,z);
        c=c*(.856+.303*fibre+.227*(tick-.48))+vec3(.205,.159,.083)*scuff;
        c*=1.-.51*exp(-5.2*abs(z-.997));
      }else c*=1.-.39*screw;
    }
    if(id==74.) {
      float cap=smoothstep(.89,.982,c.r);
      light*=.593+.413*smoothstep(.3,.842,h);
      light*=.884+.144*smoothstep(-11.48,-10.41,p.x);
      light+=vec3(.211,.208,.192)*max(0.,n.z);
      light+=vec3(.061,.058,.042)*(1.-smoothstep(.07,.98,abs(v_finish.w)));
      light+=vec3(.033,.034,.027)*cap;
      // Metal arm ends and the low rail have a cold highlight. The
      // continuous arch at the top of the backrest remains warm.
      float metal=1.-smoothstep(.052,.092,abs(c.r-c.b));
      light+=metal*vec3(.556,.604,.691)*(.5+.53*max(0.,n.z));
      light+=(1.-metal)*vec3(.063,.065,.051)*smoothstep(.39,.71,h);
      // A warm pencil of light on the crown, softer below the handrail.
      float crown=smoothstep(.77,.916,h);
      light+=vec3(.283,.284,.24)*(1.-metal)*crown*(.267+.733*max(0.,n.z));
      // The oak shell faces the rear openings. Light from that wall
      // reaches the rear face of a chair above the storage rail.
      float oak=(1.-metal)*smoothstep(.28,.74,h)*smoothstep(.29,.83,n.x);
      light+=vec3(.167,.154,.101)*oak;
      light*=1.-smoothstep(-11.,-8.,p.x)*.12;
      light*=1.-(1.-metal)*(.16-.121*crown);
      float upper=smoothstep(-13.23,-10.86,p.x);
      float narrow=.763+.244*smoothstep(.869,.924,h);
      light*=mix(vec3(1.),mix(vec3(.849,.683,.654),vec3(.973,.857,.827),upper),
                 1.-metal)*mix(1.,narrow,(1.-metal)*(.84-.52*upper));
      light+=vec3(.399,.322,.201)*crown*upper*max(.0,n.z);
      float patina=swell(vec2(s*92.,h*9.5))-.5;
      c*=1.+.143*patina*(1.-metal);
      c=mix(c,vec3(.982,.793,.469),.154*oak*upper);
      c+=vec3(.058,.047,.034)*oak;
    }
  }
  if(id==73.) {
    float rim=pow(1.-abs(v_finish.w),3.);
    float weave=stipple(floor(p.yz*276.));
    float span=1.-smoothstep(.22,.91,abs(n.y));
    light+=vec3(.066,.048,.029)*span*smoothstep(.53,.91,h);
    c*=.96+.08*weave;
    c+=vec3(.107,.077,.061)*rim;
    float gallery=smoothstep(-11.,-10.8,p.x);
    float margin=smoothstep(2.1,6.1,y)*(1.-gallery);
    light*=mix(vec3(.879,.846,.922),vec3(1.031,1.076,1.129),gallery)*(.76+.28*smoothstep(.34,.88,h));
    light*=1.-.12*margin*smoothstep(.56,.81,h);
    light*=1.-.131*step(n.z,.39)*(1.-smoothstep(.26,.59,h));
    light+=vec3(.136,.1,.087)*max(0.,n.z);
    c*=mix(vec3(.98,.916,.913),vec3(1.03,1.03,1.01),smoothstep(.48,.91,h));
    // Narrow bright edge from the cloth rolled over the back.
    float roll=smoothstep(.737,.872,h);
    float lightEdge=smoothstep(.37,.83,n.z);
    c+=vec3(.073,.069,.057)*roll;
    light+=vec3(.111,.147,.168)*(.61+.39*span)*smoothstep(.57,.84,h);
    light+=vec3(.101,.095,.087)*lightEdge*roll;
    float amber=gallery*smoothstep(.32,.74,h);
    light+=vec3(.054,.192,.132)*amber;
    c+=vec3(.009,.054,.014)*amber;
    c+=vec3(.04,.024,.021)*(1.-gallery)*(1.-smoothstep(.29,.81,h));
    light*=1.-.103*smoothstep(.59,.746,h)*margin;
    light*=mix(vec3(.954,.943,.921),vec3(.907,.834,.709),gallery);
    float pad=(1.-smoothstep(.49,.72,h))*(1.-gallery);
    light+=vec3(.168,.121,.087)*pad;
    light+=vec3(.047,.106,.094)*(1.-gallery)*smoothstep(.4,.81,h)*(1.-margin);
    // Cloth visible below the rolling lip of the wood. Retain the
    // narrow bright edge, including along both sides of a folded pan.
    float rise=smoothstep(.87,.92,h);
    light+=vec3(.041,.05,.043)*rise;
    light*=mix(vec3(.905,.961,1.017),vec3(1.022,.997,.964),gallery);
  }
  if(id==76.){
    float speckle=stipple(floor(p.xy*176.));
    c*=.968+.054*speckle;
    light*=1.08+.14*n.z;
  }
  return c*light*(1.-.107*u_night.x);
}

#endif
#ifdef FOYER_LIGHT
// The three plates are holographic glass. Use a continuous field of
// thin tapered facets, with different parallax in each layer. Reference
// observations at 61.50 s and 68.90 s constrain the two colour ranges.
float glints(vec2 uv,float seed) {
  vec2 k=floor(uv);
  float r=stipple(k+seed);
  vec2 q=fract(uv)-.5;
  float d=q.y+(r-.5)*q.x*1.66;
  float w=.39-(.39+.14*r)*abs(q.x+.08);
  return (1.-smoothstep(.017,.066,abs(d)-w))*(.3+.7*r)*(.45+.55*smoothstep(-.06,.04,d));
}
// The rays for the direct and reflected views share the same physical
// glass, facet field and spectral response. delta goes from the display
// to the eye (or its mirror image in a door pane).
vec4 plateLight(vec3 world,vec3 field,vec3 delta) {
  vec3 ray=normalize(delta);
  vec2 a=2.*field.xy-1.;
  float center=step(.25,field.z)*step(field.z,.75);
  float facing=smoothstep(.12,.54,ray.y);
  float close=1.-smoothstep(2.,5.8,length(delta));
  float side=smoothstep(.31,.683,abs(ray.x)*.51+.608*close);
  float day=1.-u_night.x;
  vec2 uv=field.xy+vec2(ray.x*.096,ray.z*.031);
  uv.y+=.014*sin(uv.x*5.8+2.*field.z)+.011*sin(uv.x*9.+uv.y*14.);
  float east=smoothstep(.65,.82,field.z);
  // Thin horizontal facets on the east disc, smaller prisms and a
  // more diffuse bright patch on the other two sheets (1380 61.50).
  vec2 f=uv*mix(vec2(10.61,34.3),vec2(5.8,22.4),east+.36*side*(1.-east));
  f.x+=mix(-.14,.31,east)*f.y;
  float fleck=glints(f,31.+field.z*43.)+.73*glints(f*vec2(.74,1.47)-2.1*ray.xz,15.+field.z*59.);
  float shape=length(a*vec2(.914,1.306)+vec2(.153*ray.x,-.116-.064*center));
  float disc=1.-smoothstep(.69,1.12,shape-.121*fleck);
  float hot=1.-smoothstep(.08,1.04,shape+.144*ray.z);
  float spectrum=mix(.539-.394*a.y,.411+.786*a.y,side);
  spectrum+=.136*(fleck-.5)+.041*sin(f.x*1.96+f.y*.32)-.174*ray.z;
  vec3 tint=mix(vec3(.201,.056,.845),vec3(.018,.785,.985),smoothstep(.02,.237,spectrum));
  tint=mix(tint,vec3(.432,.893,.047),smoothstep(.18,.277,spectrum));
  tint=mix(tint,vec3(.987,.927,.027),smoothstep(.354,.498,spectrum));
  tint=mix(tint,vec3(1.,.407,.017),smoothstep(.528,.766,spectrum));
  tint=mix(tint,vec3(.982,.075,.096),smoothstep(.656,.867,spectrum));
  float inner=1.-center*(.147+.361*smoothstep(.20,.86,abs(a.y)));
  float diffract=facing*disc*inner;
  float white=mix(.061,.473,east)+.279*side;
  float spark=hot*(white+.398*fleck)+.068*fleck;
  tint=mix(tint,vec3(1.,.995,.938),clamp(spark,0.,.975));
  tint*=.908+.118*smoothstep(.0,.64,fleck);
  // Virtual image of the three real arches. At a glancing angle the
  // unlit glass still shows the moving reflection of the entry plane.
  vec2 hit=world.xz-vec2(37.876,34.30)-ray.xz*(7.62/max(.01,ray.y));
  float x=abs(mod(hit.x+1.76,3.52)-1.76);
  float arch=(1.-smoothstep(.865,1.12,x))*(1.-smoothstep(4.54,4.72,abs(hit.x)))*
    (1.-smoothstep(4.49,4.79,hit.y+x*x*.52))*smoothstep(.22,.37,hit.y)*
    (.58+.42*smoothstep(.045,.15,x))*facing*day;
  float edge=pow(1.-abs(ray.y),3.);
  float alpha=.135+.22*edge+(.35+.29*center)*arch;
  vec3 glass=mix(vec3(.303,.447,.45),vec3(.989,.989,.965),.23+.74*arch+.15*edge);
  float k=diffract*(.879+.117*smoothstep(.0,.45,fleck));
  tint+=vec3(.137,.117,.051)*disc*(.32+.68*hot);
  vec3 result=mix(glass*alpha,tint,k);
  float sheen=arch*(.23+.47*center);
  // White core and blue fringe visible at 68.9 seconds. Add outgoing
  // radiance before blending so a clear area still transmits the room.
  result+=vec3(.156,.204,.301)*hot*disc*side*facing;
  result+=vec3(.072,.095,.017)*disc*facing*(1.-side);
  return vec4(mix(result,vec3(.978,.989,1.),.28*sheen),mix(mix(alpha,1.,k),1.,.28*sheen));
}
vec4 foyerGlass(vec3 world,vec3 field) {
  // Sealed upper glass and acid-etched lower panels at the basement
  // court. They have no spectral film or design from the foyer display.
  if(world.z<33.28 && world.y< -4.64 && world.y> -5.83 && abs(world.x-37.917)<1.066){
    vec3 V=normalize(roomEye()-world);
    bool held=world.y< -4.796;
    float day=1.-u_night.x;
    float edge=pow(max(0.,1.-abs(held?V.x:V.y)),3.);
    float h=world.z-30.60;
    float sill=smoothstep(.095,.813,h);
    float halo=roomSpot(vec3((world.x-37.884-1.89*V.x)*2.77,(h-2.44-1.84*V.z)*3.961,0.));
    if(h<.94){
      float grain=stipple(floor(vec2(held?world.y:world.x,h)*346.));
      vec3 pale=vec3(.796,.793,.748)+.087*sill+.042*grain;
      float opacity=.883+.086*edge;
      return vec4(pale*(.746+.254*day+.072*halo)*opacity,opacity);
    }
    float opacity=.124+.35*edge+.205*halo+.069*smoothstep(1.9,2.34,h);
    vec3 tint=vec3(.738,.785,.791)*(.673+.326*day)+.337*halo;
    return vec4(tint*opacity,opacity);
  }
  // Four sides of the 1F vitrine. This display contains real objects,
  // unlike the three artwork panes whose pigments are encoded in field.
  vec3 eye=roomEye()-world;
  if(abs(world.x-37.674)<.695 && abs(world.y-2.515)<.438 && world.z<36.57){
    vec3 ray=normalize(eye);
    bool end=abs(world.x-37.674)>.669;
    float view=abs(end?ray.x:ray.y);
    float graze=pow(max(0.,1.-view),3.);
    float z=world.z-34.6;
    float strip=.19*exp(-29.*abs(z-1.82+.121*ray.z));
    float u=end?world.y:world.x;
    float gap=abs(mod(u+.474*(end?ray.y:ray.x),.436)-.218);
    float mullion=.071*exp(-51.*gap);
    float light=.164*roomSpot(vec3(6.*(z-1.731+.41*ray.z),3.9*gap,0.));
    float ahead=end?world.x-37.674:world.y-2.515;
    vec3 bounce=end?vec3(ray.x,-ray.y,-ray.z):vec3(-ray.x,ray.y,-ray.z);
    float vertical=0.;
    if(bounce.y>.126){
      vec2 halo=world.xz-vec2(37.107,37.304)+bounce.xz*(4.716-world.y)/bounce.y;
      halo.x=mod(halo.x+1.232,2.464)-1.232;
      vertical=.36*roomSpot(vec3(halo*vec2(4.2,5.21),.31));
    }
    float opacity=.16+.30*graze+strip+mullion+light+vertical;
    opacity*=ahead>0.?1.:.68;
    return vec4((vec3(.811,.901,.909)*(.93-.34*u_night.x)+vec3(.36*(light+strip+vertical)))*opacity,opacity);
  }
  return plateLight(world,field,roomEye()-world);
}
// Reflection of the three arched doors on each turn of the glass
// vestibule. Both the transmitted scene and the highlight move with the
// observer, including the return trip from the stair, IMG_1381 884.70.
${SCREEN_GLASS}
vec4 vestibuleGlass(vec3 world,vec3 n){
  vec3 p=world-vec3(37.876,11.505,34.30);
  if(abs(p.y+2.8)<.089 && abs(n.y)>.96 && abs(p.x)>4.87 && abs(p.x)<9.46 && p.z<3.16)
    return honkanScreenGlass(world,roomEye(),1.-u_night.x);
  vec3 ray=normalize(roomEye()-world);
  if(p.z>5.39){
    // In the upper gallery the same panes read as warm dark glass
    // from the hall, with a moving highlight from the upper windows.
    vec3 r=reflect(-ray,n);
    float edge=pow(clamp(1.-abs(dot(ray,n)),0.,1.),3.);
    float d=(5.42-p.y)/max(.06,r.y);
    vec2 hit=p.xz+r.xz*d;
    float slot=abs(abs(mod(hit.x+1.7575,3.515)-1.7575)-.676);
    float shine=(1.-smoothstep(.28,.49,slot))*(1.-smoothstep(.19,.45,abs(hit.y-7.22)))*
      step(.0,r.y)*(1.-smoothstep(4.56,5.14,abs(hit.x)));
    float a=.379+.214*edge;
    float shade=smoothstep(4.02,7.43,roomEye().y-11.505);
    vec3 tint=mix(vec3(.588,.488,.333),vec3(.399,.314,.187),shade)*(.47+.53*(1.-u_night.x))+.145*edge;
    tint+=vec3(.33,.34,.35)*shine*(1.-u_night.x);
    return vec4(tint*a,a);
  }
  if(p.y>4.39 && p.z<2.85 && abs(p.x)<4.48){
    float facing=clamp(abs(dot(ray,n)),0.,1.);
    float glare=(1.-u_night.x)*smoothstep(.54,4.39,world.y-roomEye().y);
    float edge=pow(1.-facing,3.);
    float a=mix(.139+.174*edge,.79,glare);
    vec3 light=mix(vec3(.42,.424,.415),vec3(.988,.992,1.),glare);
    vec4 color=vec4(light*a,a);
    vec3 bounce=reflect(-ray,n);
    if(bounce.y<-.45 && abs(p.x)<1.21 && p.z<2.724){
      float t=(-2.10-p.y)/bounce.y;
      vec2 at=p.xz+t*bounce.xz;
      if(abs(at.x)<1.56 && at.y>.55 && at.y<2.61){
        // 14 mm joint on each edge, matching honkanDisplay.
        float i=floor((at.x+1.56)/1.04);
        vec2 uv=vec2((at.x-(i-1.)*1.04)/1.012+.5,(at.y-.55)/2.06);
        vec3 v=-bounce*(t+distance(roomEye(),world));
        vec4 glass=plateLight(world+t*bounce,vec3(uv,i*.5),v);
        float weight=(.50+.49*smoothstep(.41,.92,1.-facing))*
          smoothstep(.0,.02,min(uv.x,1.-uv.x));
        color=color*(1.-weight*glass.a)+weight*glass;
      }
    }
    return color;
  }
  vec3 r=reflect(-ray,n);
  float t=(5.48-p.y)/max(.007,r.y);
  vec2 hit=p.xz+t*r.xz;
  float x=abs(mod(hit.x+1.76,3.52)-1.76);
  float fw=.018+.003*t;
  float portal=(1.-smoothstep(.89-fw,.89+fw,x))*smoothstep(.075,.113,x)
    *(1.-smoothstep(4.42,4.48,abs(hit.x)))*smoothstep(.14,.31,hit.y)
    *(1.-smoothstep(4.347,4.739,hit.y+x*x*.72))*step(.01,r.y);
  float face=abs(dot(n,ray));
  float rim=pow(clamp(1.-face,0.,1.),3.);
  float sun=portal*(1.-u_night.x);
  float upper=smoothstep(5.28,5.58,p.z);
  float warm=1.-.76*upper;
  vec3 tint=mix(vec3(.417,.371,.19),vec3(.618,.571,.405),rim)*warm;
  tint=mix(tint,vec3(.913,.961,1.),sun*.88);
  float a=.201+.297*rim+.312*sun+.223*upper;
  return vec4(tint*a,a);
}

// Behind the windows, IMG_1381 650.57, 720.42 and 733.77.
// The lightwell is open to the sky, the gallery has its own light.
vec3 lightwellSurface(vec3 c,vec3 p,vec3 n){
  float h=p.z-30.6;
  float s=abs(n.y)>.48?p.x:p.y;
  vec2 uv=vec2(s,h);
  float rain=swell(uv*vec2(4.37,.774))*.54+swell(uv*vec2(17.7,1.854))*.31+
    swell(uv*vec2(45.,2.86))*.15;
  float age=swell(uv*3.697);
  float grain=stipple(floor(uv*96.1));
  float lit=smoothstep(-.51,3.68,h);
  float sky=1.-u_night.x;
  if(h>.007 && h<.887 && p.y>9.11 && c.r>.74){
    vec2 cell=uv*vec2(4.71,17.12);
    cell.x+=mod(floor(cell.y),2.)*.5;
    c=vec3(.872,.871,.861)*(.996+.062*rain-.173*roomJoint(cell,.056));
  }else if(c.r<.712){
    c*=.752+.243*rain+.167*age+.066*(grain-.5);
    if(h>2.62 && p.y>9.08)c*=1.-.131*roomJoint(uv*vec2(1.015,2.962),.012);
    c*=1.-.084*(1.-smoothstep(.01,.087,abs(h-2.64)));
  }else{
    c*=1.061+.046*grain+.068*age;
  }
  vec3 sunlight=mix(vec3(.821,.873,.984),vec3(1.04,1.08,1.159),lit);
  return c*mix(vec3(.194,.202,.231),sunlight,sky);
}
vec4 lightwellPane(vec3 p){
  vec3 v=p-roomEye();
  float h=p.z-30.6,day=1.-u_night.x;
  bool east=p.x>54.;
  float edge=1.-smoothstep(.09,.87,abs(v.y)/max(.01,length(v)));
  float tint=east?.096+.091*edge+.073*smoothstep(1.03,2.52,h):.239+.055*edge;
  if(east && p.x<57.595)tint+=.35;
  // Reflection of ceiling strips in vertical glass. Reflect the ray,
  // find its ceiling intercept, soften and fade at grazing incidence.
  float k=((east?2.568:2.536)-h)/max(.02,v.z);
  vec2 hit=p.xy+vec2(v.x,-v.y)*k;
  vec2 r=hit-vec2(59.964,4.827);
  r.x=mod(r.x+3.0415,6.083)-3.0415;
  vec2 d=east?abs(r)-vec2(.6,.09):abs(hit-vec2(13.541,2.536))-vec2(.082,.633);
  float g=step(.055,v.z)*step(.0,v.y)*step(.0,k)*roomSpot(vec3(max(d,.0)*11.,0.));
  float gleam=g*(.78+.22*day);
  vec3 sky=mix(vec3(.19,.20,.238),vec3(.948,.961,1.),day);
  vec3 tone=sky+vec3(.27,.238,.15)*gleam;
  tint=mix(tint,.987,gleam);
  return vec4(tone*tint,tint);
}

// IMG_1380 153–173 and IMG_1381 841–864. Two wings share the
// 3 m fluorescent pitch but have different window axes.
vec3 galleryLight(vec3 c,vec3 p,vec3 n) {
  float h=mod(p.z-34.53,4.)-.07;
  float day=1.-u_night.x;
  bool lower=p.z<34.37;
  bool lowerEast=lower && p.x>54.57;
  float row=p.y-(lowerEast?4.827:4.811);
  float top=lower?(lowerEast?2.612:2.582):p.z<38.3?2.805:3.395;
  float north=6.156-p.y;
  float axis=p.x>40.?57.538:18.249;
  float bay=abs(mod(p.x-axis+2.011,4.022)-2.011);
  float panel=1.-smoothstep(.895,1.204,bay);
  float sideLight=day*(.43+.49*panel)*exp(-.685*abs(north));
  float interval=lowerEast?6.083:3.;
  float origin=lowerEast?59.964:1.47;
  float dx=abs(mod(p.x-origin+interval*.5,interval)-interval*.5);
  float lamp=roomSpot(vec3(dx*.93,row*.81,(h-top+.117)*.671));
  float height=smoothstep(-.13,.84,h);
  vec3 illum=vec3(1.,.958,.853)*(.791+.052*n.y+.044*n.z+.046*height);
  illum+=vec3(.151,.184,.248)*day*(.376+sideLight);
  illum+=vec3(.195,.218,.255)*lamp;
  if(abs(h)<.016 && n.z>.82){
    // A broad, mottled reflection on waxed linoleum. Reflect the
    // viewing ray against the actual sill plane and long ceiling lights.
    vec3 eye=roomEye()-p;
    vec2 uv=p.xy*2.216;
    float grain=swell(uv*3.11)*.51+swell(uv*16.93)*.32+swell(uv*42.97)*.17-.5;
    float line=roomJoint(uv,.005);
    float edge=smoothstep(.0,.514,1.375-abs(row));
    float shade=(1.-smoothstep(.16,.65,abs(bay-1.969)))*(1.-smoothstep(.0,1.07,north));
    float k=(top-.093)/max(.32,eye.z);
    vec2 r=p.xy-eye.xy*k+vec2(.28*grain,.19*grain);
    float ds=abs(mod(r.x-origin+interval*.5,interval)-interval*.5);
    vec2 diff=vec2(max(.0,ds-.495),r.y-4.811);
    if(lower && !lowerEast && p.x>11.93)
      diff=vec2(r.x-13.544,max(.0,abs(r.y-2.536)-.589));
    float spread=min(1.,length(eye.xy)*.105);
    float glow=roomSpot(vec3(diff*vec2(2.1,3.7),0.));
    float strip=roomSpot(vec3(diff*vec2(7.16,11.37)*(1.26-.58*spread),0.));
    float t=north/max(.08,-eye.y);
    float wallX=p.x-eye.x*t+grain*.271;
    float reflected=abs(mod(wallX-axis+2.011,4.022)-2.011);
    float window=(1.-smoothstep(.851,1.34,reflected))*smoothstep(.42,1.32,eye.z*t)
      *(1.-smoothstep(2.86,3.72,eye.z*t))*step(eye.y,-.05);
    float sheen=(.47+.86*grain)*(1.-.59*line);
    c=vec3(.806,.767,.658)*(.85+.141*edge+grain*.092-line*.059-.134*shade);
    illum=vec3(.955,.942,.912)*(.717+.207*day+.052*edge)
      +vec3(.134,.17,.227)*day*(panel*.353+sideLight*.534);
    illum+=sheen*(vec3(.293,.333,.398)*day*window+vec3(.217,.259,.293)*glow
      +vec3(.578,.704,.81)*strip);
  } else if(h>top-.127 && h<top+.088 && n.z<-.75){
    bool tube=lower ? h<top-.034 && h>top-.052 && c.r>.971 :
      h<top-.076 && dx<.68 && abs(row)<.51;
    if(tube)return vec3(1.,.998,.949);
    vec2 holes=fract(p.xy*46.)-.5;
    float dotGrid=1.-smoothstep(.09,.25,length(holes));
    float closeUp=1.-smoothstep(2.6,6.,length(roomEye().xy-p.xy));
    c*=.928+.05*stipple(floor(p.xy*51.))-.051*roomJoint(p.xy*vec2(1.657,3.319),.006)
        -.086*closeUp*dotGrid;
    illum+=vec3(.109,.116,.126)*lamp;
  } else {
    float base=(1.-smoothstep(.114,.363,h))*.115;
    float shade=exp(-6.25*abs(h-top))*.229;
    float wall=1.-.138*smoothstep(1.01,1.32,abs(row))*exp(-2.35*abs(bay-1.742));
    c*=wall*(1.-base-shade+.021*(swell(p.xy*51.+vec2(h*52.,h*27.))-.5));
    if(c.r<.553 && h<.19){
      float joint=roomJoint(vec2(p.x*3.2+step(.082,h)*.5,h*12.31),.027);
      c*=1.13+.087*sin(p.x*4.83+h*167.)-.114*joint;
    }
  }
  // The lift alcove falls in shade beyond the narrow last window.
  float recess=1.-smoothstep(-18.1,-10.7,p.x);
  float entry=1.-smoothstep(.0,15.8,abs(p.x-55.));
  illum*=vec3(1.,.97,.89)*(.952-.162*recess-.102*entry)
      +vec3(0.,.034,.088)*smoothstep(.36,.94,day);
  if(lower){
    // Recessed strips, cool daylight from the lightwell, subdued
    // reflection on the polished basement floor (720.42 / 650.06 s).
    float approach=lowerEast?0.:1.-smoothstep(1.61,4.116,p.y);
    float well=1.-smoothstep(.18,2.39,abs(north));
    float polished=step(.82,n.z)*(1.-smoothstep(.011,.044,abs(h)));
    float cover=(1.-smoothstep(.02,.372,abs(h-top)))*step(.62,-n.z);
    float tubeLight=lowerEast ? lamp :
      roomSpot(vec3((p.x-13.528)*.74,(p.y-2.536)*.82,(h-top+.07)*.694));
    float power=lowerEast?.906:mix(.706,1.128,approach);
    float lastTurn=lowerEast?smoothstep(87.66,92.31,p.x):0.;
    if(lowerEast){
      power+=.179*(1.-smoothstep(.12,6.822,abs(p.x-56.21)))+.135*lastTurn;
      power-=.062*smoothstep(1.2,2.967,dx);
    }
    power*=1.-.055*well-.091*cover;
    illum*=power*vec3(.992,1.004,1.043);
    illum+=vec3(.028,.039,.072)*approach;
    if(p.y>5.83 && !lowerEast && h<1.16)illum+=vec3(.087,.081,.062);
    if(p.y<3.73 && p.y>2.971 && lowerEast && p.x>61.03 && p.x<63.49)illum+=vec3(.317,.316,.354);
    illum+=vec3(.037,.042,.061)*day*well;
    illum+=vec3(.078,.081,.087)*tubeLight;
    if(polished>.01){
      c=mix(c,vec3(.793,.786,.728),.352);
      illum+=vec3(.128,.135,.167)*(.622+.378*day);
      float ledge=smoothstep(5.058,5.844,p.y);
      illum*=mix(.987,1.-.284*ledge,1.-approach);
      illum+=vec3(.044,.058,.092)*approach*well;
      float occlusion=(1.-smoothstep(.08,.517,1.169-abs(row)))*step(3.705,p.y);
      illum*=1.-.104*occlusion;
    }
    if(cover>.05){
      illum*=vec3(1.016,.993,.949);
      vec2 grid=fract(p.xy*vec2(37.4,38.1))-.5;
      float holes=1.-smoothstep(.155,.325,length(grid*vec2(.73,1.)));
      float focus=1.-smoothstep(2.43,6.68,length(roomEye().xy-p.xy));
      c*=1.-.178*holes*focus;
    }
  }
  vec3 col=c*illum;
  return min(col,vec3(.797))+.201*(1.-exp(-4.97*max(col-vec3(.797),vec3(0.))));
}

// Side corridors just past the main stair. Do not carry 1F daylight
// down to B1. The two exit lamps and the tread elevations use the floor
// plan; repeat the grain and reflectance of the hall where unphotographed.
vec3 stairExitLight(vec3 c,vec3 p,vec3 n,float day) {
  float x=abs(p.x),y=p.y;
  float h=mod(p.z-.226,4.)-.074;
  float lightX=p.x<0.?13.399:13.595;
  float level=step(0.,p.z);
  float wing=day*level*smoothstep(13.38,16.94,x);
  float rear=1.-smoothstep(-10.41,-6.34,y);
  float lamp=roomSpot(vec3(max(.0,abs(x-lightX)-.413)*1.21,(y+6.27)*1.169,(h-3.289)*1.06));
  float hall=roomSpot(vec3((x-10.46)*.88,(y+6.41)*.75,(h-3.25)*.72));
  float w=min(abs(y+7.78),min(abs(x-11.32),abs(x-15.91)));
  float ao=1.-.244*exp(-5.68*w)*(1.-smoothstep(.06,.64,h));
  vec3 li=vec3(.775,.741,.683)*(.98+.083*n.z+.055*n.y+.048*n.x);
  li+=vec3(.315,.333,.386)*lamp+vec3(.214,.222,.248)*hall;
  li+=vec3(.137,.176,.219)*(wing+day*level*.47);
  li+=vec3(.092,.091,.093)*rear;
  li*=.91+.097*smoothstep(-.04,.67,h);
  if(abs(h)<.026 && n.z>.8){
    vec2 uv=vec2(x-11.35,y+4.16);
    float grain=swell(uv*3.31)*.49+swell(uv*18.9)*.32+swell(uv*46.7)*.19-.5;
    float seam=roomJoint(uv*vec2(1.719,1.722),.007);
    c*=.977+.155*grain-.202*seam;
    vec3 eye=roomEye()-vec3(37.876+p.x,11.505+y,p.z+34.30);
    vec2 refl=p.xy-eye.xy*(3.303/max(.23,eye.z));
    vec2 dist=vec2(max(0.,abs(abs(refl.x)-lightX)-.536),refl.y+6.264);
    float flicker=roomSpot(vec3(dist*vec2(3.6,6.58),0.));
    li+=vec3(.374,.446,.571)*flicker*(.64+.52*grain)*(1.-.34*seam);
  }else if(h>3.269 && h<3.34 && c.r>.966){
    return vec3(1.,.996,.973);
  }else if(n.z<-.91 && h>3.307){
    c*=.923+.086*stipple(floor(p.xy*129.))-.052*roomJoint(p.xy/vec2(1.82,.908),.006);
  }else{
    float grain=stipple(floor(vec2(p.x+p.y,p.z)*218.));
    c*=.973+.059*grain;
    li*=.855+.149*smoothstep(.0,.27,h);
  }
  return c*li*ao;
}

// Both ends share a stone ring. At the far end of the walk the eye is
// adapted to open sky. The underside, windows and inner plaster read much
// darker than they do beneath the fixtures themselves (IMG_1380 51.900).
float porchExposure() {
  vec2 eye=roomEye().xy-vec2(37.876,11.505);
  float remote=smoothstep(12.4,39.,length(eye-vec2(0.,8.53)));
  return 1.-.565*remote*(1.-u_night.x);
}
vec3 carriageLight(vec3 c,vec3 p,vec3 n) {
  vec3 q=vec3(abs(p.x),p.yz);
  float day=1.-u_night.x;
  float adapt=porchExposure();
  float xx=abs(mod(p.x+1.76,3.52)-1.76);
  float bulb=roomSpot(vec3(xx,q.y-8.53,q.z-4.218)*vec3(.88,.82,.69));
  vec3 pool=vec3(1.,.768,.465)*(.44*bulb+.061);
  // Diffuser and pierced bronze enclosure. The cage casts the
  // silhouette. Use the globe normal for opal highlights and the
  // actual depth of each strap to catch light from the glass.
  if(q.z>3.97 && q.z<4.51 && abs(q.y-8.534)<.405 && xx<.406) {
    vec3 d=vec3(mod(p.x+1.759,3.518)-1.759,p.y-8.534,p.z-4.218);
    vec3 eye=roomEye()-p-vec3(37.876,11.505,34.30);
    vec3 v=normalize(eye);
    float nearView=1.-smoothstep(9.,38.,length(eye));
    if(c.b>c.r+.019){
      // The horizontal return behind the openwork picks up the lamp
      // at a grazing angle, and looks pale when viewed from beneath.
      vec3 underside=c*mix(vec3(1.02,.896,.69),vec3(.886,.864,.801),day);
      return mix(vec3(.879,.711,.415),underside,smoothstep(.115,.479,-v.z));
    }
    float up=smoothstep(.63,.92,-v.z);
    if(c.r>.62) {
      vec3 normal=normalize(d*vec3(1.,1.,1.135));
      float lit=clamp(dot(normal,v),0.,1.);
      vec3 r=reflect(-v,normal);
      float sky=pow(max(0.,abs(r.x)-.023*abs(r.y)),15.);
      float edge=pow(1.-lit,3.);
      // The open ends reflect in the glass. The central ray looking
      // up instead sees the warmer underside (IMG_1380 22.4/24.78).
      float bright=nearView*(.46+.54*day)*(1.-.898*up);
      vec3 opal=c*(1.-.069*edge);
      float gold=smoothstep(.32,.69,-v.z);
      opal+=day*nearView*(vec3(-.009,-.015,.046)-gold*vec3(.001,.003,.052)-up*vec3(.0,.0,.05));
      opal*=1.-nearView*day*(vec3(.044,.029,.063)+up*vec3(.054,.053,.104));
      float glint=pow(max(0.,abs(r.y)),43.)*exp(-36.*r.z*r.z);
      return opal+vec3(.148,.125,.174)*day*nearView*glint
             +vec3(.034,.093,.154)*bright*(.27+.73*lit)
             +vec3(.176,.164,.232)*bright*sky;
    }
    float radial=length(d.xy);
    float patina=swell((d.xy+vec2(d.z,-d.z)) * 43.)-.47;
    float edge=1.-clamp(abs(dot(v,n)),0.,1.);
    float rim=exp(-71.*abs(radial-.36));
    float lid=smoothstep(.153,.201,d.z);
    float warm=(1.-lid)*(.013+.078*edge+.126*max(0.,.4-d.z));
    vec3 bounced=vec3(1.,.756,.386)*warm*(.48+.52*day);
    vec3 metal=c*(.9+.13*nearView+.075*edge+.214*patina);
    metal*=1.-.20*up-.28*up*lid;
    // Light scattered back from the opal catches the thin metal
    // at the edge of the glass, strongest on the underside of a rib.
    float returnLight=exp(-34.*abs(length(d)-.215))*(1.-smoothstep(.031,.15,d.z));
    metal+=vec3(.052,.036,.013)*returnLight*(.46+.54*day);
    float openSide=smoothstep(.17,.201,d.z);
    float joint=exp(-37.*abs(radial-.228));
    float sheen=.068*pow(max(0.,abs(reflect(-v,n).x)),19.);
    // Warm light reaches the underside of the shallow collar. From
    // below, the return must remain visible between the braided ribs.
    metal*=1.-.259*joint*openSide;
    metal+=vec3(.072,.052,.031)*joint*openSide*(1.-.37*up);
    metal+=vec3(.89,.835,.734)*nearView*day*(.033*rim+sheen);
    return metal+nearView*(bounced*(1.-.58*up)+vec3(.053,.062,.069)*openSide*(1.-rim)*day);
  }
  if(q.z>=4.51 && q.z<5.94 && xx<.124 && abs(q.y-8.534)<.124 && c.r<.3){
    // Blackened brass against the lighter ceiling. The downward face
    // catches the same low light as the chains, recessed at the stem.
    float rose=smoothstep(5.882,5.9,q.z);
    vec3 warm=vec3(1.,.817,.602)*(.042+.046*rose);
    float side=.034+.049*abs(n.y);
    return c*(.80+.19*day)+mix(warm,vec3(.74,.832,1.)*side,day)*adapt;
  }
  if(n.z>.99 && q.z<.02 && q.y>5.61) {
    vec2 units=(p.xy-vec2(-3.19,9.78))/vec2(.577,.466);
    float line=roomJoint(units,.0094);
    float coarse=swell(p.xy*vec2(4.25,6.7));
    float grain=stipple(floor(p.xy*146.));
    float grad=1.-smoothstep(8.,28.,length(roomEye()-vec3(37.876+p.x,11.505+q.y,34.3)));
    float worn=exp(-9.*abs(q.y-9.78))+.91*exp(-8.5*abs(p.x+3.19));
    float slab=stipple(floor(units)+71.)-.49;
    vec3 base=c*(.977+.061*slab+.092*(coarse-.47)+.071*grad*(grain-.5)-.29*line-.117*worn);
    float end=length(max(vec2(abs(q.x-8.947)-.57,1.96-abs(q.y-9.194)),0.));
    float pier=length(max(vec2(1.16-xx,abs(q.y-12.035)-.5),0.));
    float signFoot=length(vec2(q.x-9.844,(p.x<0.?abs(q.y-9.138):q.y-9.138)-2.348))-.196;
    float board=length(max(abs(p.xy-vec2(-8.693,12.94))-vec2(.286,.182),0.));
    float baseOfPost=length(max(abs(p.xy-vec2(-9.902,12.027))-vec2(.247,.153),0.));
    float d=min(min(min(signFoot,baseOfPost),board),min(min(end,pier),q.y-5.78));
    float shade=1.-.225*exp(-4.3*max(0.,d))-.149*exp(-21.*max(0.,d));
    float openSide=smoothstep(5.6,10.1,q.x);
    float sky=smoothstep(7.8,13.,q.y)*(.4+.6*smoothstep(.14,1.22,pier));
    float gleam=roomSpot(vec3((p.x-(roomEye().x-37.876))*.32,(q.y-10.77)*.51,0.));
    vec3 sun=vec3(.863,.858,.854)+.232*sky+.18*openSide+.077*gleam;
    return base*shade*mix(vec3(.178,.176,.219)+pool+vec3(.317,.227,.114)*roomSpot(vec3(.754*xx,.762*(p.y-8.53),.16)),sun*adapt,day);
  }
  // West porch. The joints here are the bevelled edges of the actual
  // courses and radial blocks, so the rectangular bond below must not
  // be projected over the keystone. Project the grain across the faces.
  if(p.x< -9.581 && p.x> -9.597 && q.y>5.624 && q.y<12.647 &&
     q.z>-.068 && q.z<6.391){
    vec2 st=q.yz;
    float high=1.-smoothstep(8.,41.,length(roomEye()-vec3(37.876+p.x,11.505+p.y,34.30+p.z)));
    float grain=stipple(floor(st*293.+.31));
    float pit=swell(st*97.)*.54+swell(st*41.)*.46;
    float veining=swell(st*vec2(7.2,12.62))* .51+swell(st*23.26)*.27+swell(st*3.1)*.22;
    float joint=step(.846,c.r);
    float rust=smoothstep(.005,.047,c.r-c.b);
    float base=1.-smoothstep(-.027,.347,q.z+.244*(veining-.552)+.093*(pit-.5));
    // The still shows vertical runoff below the cornice and a fine
    // chisel grain. Fade the pale pits before they alias in distant views.
    float rain=swell(st*vec2(10.7,1.58))*.58+swell(st*vec2(31.2,3.07))*.42;
    float water=smoothstep(.306,.824,.707*rain+.293*veining)*(.061+.054*smoothstep(4.97,6.12,q.z));
    vec3 stone=c*vec3(.984,1.004,1.011);
    stone*=1.013+.126*(veining-.488)+(.078+.078*high)*(pit-.5)+(.112+.067*high)*(grain-.5);
    stone+=vec3(.032,.03,.027)*smoothstep(.645,.831,pit)*smoothstep(.494,.713,veining);
    stone*=1.-water*(1.-.61*rust);
    stone*=1.-.062*rust*(1.-smoothstep(.323,.435,pit));
    stone*=1.-.289*base;
    stone=mix(stone,vec3(.297,.337,.239),.305*base*veining);
    float arris=clamp(.922-.165*n.z+.079*n.y+.087*grain,.679,1.13);
    stone=mix(stone,vec3(.953,.961,.949)*arris,joint);
    float eave=1.-.321*exp(-4.63*max(0.,6.378-q.z));
    eave*=1.-.156*smoothstep(5.907,6.346,q.z)*water;
    // Uneven shade below the branches. The exact leaf coverage is
    // seasonal, and the lamps and jambs remain separate surfaces.
    eave*=1.-day*(.09+.147*rain)*smoothstep(3.912,6.102,q.z)*smoothstep(-.17,2.438,9.194-q.y);
    float arch=length(vec2(q.y-9.194,max(q.z-2.79,0.)))-1.96;
    float ao=1.-.143*exp(-17.*max(0.,arch));
    return stone*eave*ao*mix(vec3(.177,.202,.259)+pool*.49,vec3(.991,.997,1.012)*(1.+.05*high),day);
  }
  if(c.r<.541) return c*mix(vec3(.282,.267,.252)+pool,vec3(.885*adapt),day);
  float wall=min(8.38-q.x,min(q.y-5.80,11.54-q.y));
  bool plaster=q.x<8.395 && q.y<11.53 && q.z>4.97;
  bool inner=(abs(q.x-8.379)<.016 && abs(n.x)>.92) || (abs(q.y-11.534)<.014 && abs(n.y)>.92);
  if(plaster || (inner && q.z>1.931)) {
    // Painted returns and the two narrow purlins. Occlusion follows
    // the upwards break in each of the four transverse concrete beams.
    float cross=abs(xx-1.76);
    float run=abs(abs(q.y-8.53)-1.21);
    float seam=min(abs(cross-.166),abs(run-.103));
    float shade=1.-.148*exp(-6.5*max(0.,wall));
    if(inner)shade=1.-.167*exp(-3.6*min(abs(q.z-5.94),abs(q.y-5.805)));
    else shade*=1.-.18*exp(-10.*seam)*smoothstep(5.645,5.925,q.z);
    shade*=.852+.111*smoothstep(5.91,10.3,q.y);
    if(!inner){
      float closeup=1.-smoothstep(3.,9.,length(roomEye()-vec3(37.876+p.x,11.505+q.y,40.)));
      shade*=.879+.08*smoothstep(5.592,5.938,q.z)-.069*closeup;
      if(n.z<-.922 && q.z<5.69)shade*=.973+.081*(1.-closeup);
      shade*=1.-.048*closeup;
    }
    vec3 base=inner?vec3(.872,.85,.808):c;
    vec3 light=mix(vec3(.172,.179,.217)+pool,vec3(1.017,1.03,1.055)*adapt+.044*pool,day);
    return base*light*shade;
  }
  // IMG_1380.MOV 17.330, 18.500, 19.400. The radial joints on the
  // west face turn under the arch, with a dark damp band to the north.
  // Dimensions and inferred angular pitch in estimate-west-arch.py.
  bool side=q.x>8.32 && (q.y<12.485 || (q.x>9.497 && abs(n.x)>.874));
  float lip=side?9.515-q.x:12.538-q.y;
  float u=side?q.y-9.194:mod(p.x+1.759,3.518)-1.759;
  float h=q.z-(side?2.79:3.8);
  float r=side?1.96:1.16;
  float curve=length(vec2(u,max(h,0.)));
  bool reveal=lip>.039 || (curve<r+.026 && h>-.016);
  bool west=side && p.x<0.;
  float tangent=side?q.y:p.x;
  if(side && abs(n.y)>.8)tangent=p.x;
  if(!side && abs(n.x)>.8)tangent=q.y;
  float row=(q.z-.022)/.525;
  float course=stipple(vec2(floor(row),3.7));
  vec2 uv=vec2(tangent/(.972+.278*course),row);
  uv.x+=mod(floor(row),2.)*.47+.32*course;
  float bond=roomJoint(uv,.009);
  float phi=atan(u,max(.005,h));
  float index=side?(phi+(west?.048:0.))/.2539+.5:phi*2.22817+.5;
  float ringJoint=roomJoint(vec2(index,.41),.011);
  float cell=stipple(floor(uv)+31.71);
  float num=abs(floor(index));
  // One tall central keystone and lower shoulders, bonded into
  // successive courses instead of a smooth, circular outer edge.
  float height=side?5.797-.525*min(num,2.):5.273;
  bool header=h>0. && (reveal || (q.z<height && curve<r+(side?1.19:.664)));
  if(header){
    float seam=roomJoint(vec2(row,.38),.009);
    float stoneDepth=curve-r;
    if(!reveal && (num>=3. || !side) && stoneDepth>.569){
      ringJoint=max(ringJoint,seam);
      if(stoneDepth>.735)ringJoint=bond;
    }
    bond=ringJoint;
    cell=stipple(vec2(floor(index)+8.,side?7.85:3.8));
  }
  // Continuous coordinates for scale and grain. A diagonal projection
  // on a vaulted soffit can collapse a whole row of stone to a streak.
  vec2 st=vec2(tangent,q.z);
  if(reveal)st=vec2(h>0.?phi*r:sign(u)*(1.5708*r-h),lip);
  float fine=stipple(floor(st*207.));
  float wash=swell(st*vec2(3.7,6.3))*.52+swell(st*13.6)*.32+swell(st*62.)*.16;
  float tone=smoothstep(-.021,.558,cell);
  float dim=1.-smoothstep(16.,48.,distance(roomEye(),vec3(37.876+p.x,11.505+p.y,34.30+p.z)));
  vec3 stone=mix(vec3(.55,.52,.517),vec3(.739,.754,.761),tone);
  if(header)stone=mix(stone,vec3(.714,.724,.736),.61);
  if(q.z>6.39)stone=vec3(.642,.659,.684)*(.89+.19*abs(n.z));
  // The east end has very pale, slightly chalky blocks (48.500 s).
  if(reveal || !west)stone=mix(stone,vec3(.751,.746,.736),.693);
  stone*=.996+.117*(wash-.49)+(.075+.051*dim)*(fine-.5);
  stone*=1.-.062*(1.-smoothstep(.36,.55,wash))*(.17+.83*(1.-tone));
  if(west && reveal){
    // Damp return wall below the crown, much lighter on the south.
    // Mineral deposits stop on the edges of the two dark voussoirs.
    float north=smoothstep(-1.22,.13,u);
    float dark=exp(-5.92*abs(phi-.709));
    float run=swell(vec2(30.*phi,2.4*lip));
    float bloom=smoothstep(.542,.832,phi)*(1.-smoothstep(.93,1.37,phi));
    float rim=exp(-14.*abs(lip-.165));
    float crust=smoothstep(.548,.764,wash+.157*run-.093*lip);
    float soot=.172*exp(-1.26*abs(u+.423))+.179*north+.232*dark;
    float wet=smoothstep(1.631,3.204,q.z);
    float stain=1.-wet*(soot+.122*exp(-4.12*abs(lip-.198))+.037*(.52-cell));
    stain+=wet*north*(.181*(run-.46)+.233*(wash-.481));
    vec3 warm=vec3(.735,.72,.642)+.064*(wash-.5);
    float lime=exp(-1.76*abs(u+1.21))*smoothstep(2.31,3.57,q.z);
    float sky=smoothstep(.983,1.901,-u);
    stain+=sky*.13+.021*north;
    // At the crown, the three blocks in 17.33, 18.5 and 19.4 s
    // are a little paler than the mineral streak at the left.
    stain+=.085*exp(-8.06*phi*phi)*(.754+.46*run);
    // The exposed edge sees skylight, even when the far end is dark.
    stain+=.093*(1.-dim)*smoothstep(9.08,9.499,q.x);
    stone=mix(stone,warm,lime)*stain*mix(vec3(1.),vec3(.979,.991,1.016),north);
    stone+=vec3(.224,.213,.187)*wet*(1.134*bloom*crust+.161*rim*north);
  }
  vec3 mortar=mix(vec3(.366,.355,.337),vec3(.916,.923,.931),
                   reveal?smoothstep(.16,.76,phi):.968);
  stone=mix(stone,mortar,bond*(reveal?.545:.711));
  float damp=1.-smoothstep(.19,.538,q.z+.631*(wash-.47)+.119*(fine-.5));
  float cap=1.-smoothstep(6.1,6.475,q.z);
  stone*=.83+.17*cap-.387*damp;
  stone=mix(stone,vec3(.296,.336,.211),.155*damp*wash);
  if(q.z>6.267 && q.z<6.768){
    float ridge=smoothstep(6.284,6.496,q.z);
    float pocket=1.-smoothstep(side?9.54:12.592,side?9.608:12.704,side?q.x:q.y);
    stone=mix(stone,vec3(.79,.791,.775),.319);
    return stone*mix(vec3(.16,.171,.201),vec3(.938,.948,.965),day)*(1.-.481*ridge*pocket);
  }
  if(!reveal) {
    float bounce=1.-.08*exp(-27.*abs(curve-r))-.211*exp(-5.56*abs(6.41-q.z));
    return stone*bounce*mix(vec3(.187,.204,.248)+pool*.465,vec3(.978,.988,1.002)*(1.+.087*dim),day);
  }
  float depth=side?smoothstep(8.34,9.52,q.x):smoothstep(11.51,12.54,q.y);
  float shade=.888+.062*depth-.083*smoothstep(.02,.74,abs(n.z));
  if(!side && q.z>.42 && q.z<1.938)shade*=.648+.112*cell;
  if(h>0.){
    shade*=1.-.249*exp(-55.*abs(lip-.186))+.146*exp(-48.*abs(lip-.142));
    if(!side)shade*=.675+.231*depth;
  }
  return stone*shade*mix(vec3(.232,.224,.234)+pool,vec3(1.117,1.105,1.128)*adapt,day);
}

// Lights on the 1F cross passage, and the two pools of light in
// IMG_1381. The surfaces are the actual door, its relief and the floor.
// Work in survey coordinates. z is measured up from the 1F tile face.
vec3 passageLight(vec3 c, vec3 w, vec3 n, float day) {
  float x=w.x, y=w.y, h=w.z-34.60;
  vec3 p=vec3(x,y,h),eye=roomEye()-w;
  bool lobby=y<3.749 && x>47.375 && x<51.252;
  bool lift=lobby && x<49.69;
  float delta=mod(x-21.805+1.232,2.464)-1.232;
  vec3 d=vec3(delta,y-4.716,2.69-h);
  if(lobby)d=lift ? vec3(x-48.392,y-2.691,2.324-h)
                   : vec3(x-50.393,mod(y+1.145,2.354)-1.177,2.382-h);
  float point=roomSpot(d*vec3(1.021,1.023,.876));
  float glow=lampGlow(d*vec3(1.136,1.136,1.3));
  vec3 tint=lift?vec3(1.014,1.008,.996):lobby?vec3(1.084,1.043,.823):vec3(1.036,1.003,.926);
  float wall=lobby ? min(abs(x-(lift?48.493:50.43)),1.09) : min(abs(y-4.568),1.);
  float ao=1.-.173*exp(-6.*abs(h-.056))-.068*smoothstep(.65,1.09,wall);
  if(lift)ao*=1.-.134*exp(-6.9*max(0.,min(min(x-47.47,49.52-x),y-1.47)));
  vec3 light=(tint*(.759+.361*point+.101*glow)+day*vec3(.094,.112,.157))*ao;
  float edge=length(d.xy);
  if(abs(d.z)<.039 && edge<.105 && h>2.28){
    float opal=smoothstep(.067,.101,edge);
    return mix(vec3(1.43,1.49,1.47),c*light*.49+vec3(.617,.636,.648),opal);
  }
  if(h>(lobby?2.294:2.56) && n.z<-.75) {
    light*=(lobby?.661:.743)+.009*point-.168*glow;
    return c*light+vec3(.723,.749,.786)*exp(-10.84*edge);
  }
  vec2 uv=abs(n.x)>.72 ? p.yz : p.xz;
  if(lobby && !lift && abs(n.z)<.64) {
    float near=exp(-4.18*max(0.,2.391-h));
    light*=vec3(.912,.935,.978)*(.968-.193*near);
    light+=vec3(.039,.034,.026)*smoothstep(.13,1.66,h);
    if(x<49.825)light*=.845;
  }
  if(lift && x>49.433 && h>.11){
    float area=roomSpot(vec3(1.78*(y-2.609),1.81*(h-1.394),.13));
    light+=vec3(.043,.048,.049)+area*vec3(.093,.116,.132);
  }
  if(x>46.431 && x<47.426 && y<3.89 && h>.108) {
    float drop=exp(-3.51*max(0.,2.441-h));
    light*=vec3(.874,.871,.882)*(1.-.147*drop);
  }
  if(y>3.714 && y<3.886 && x>47.34 && x<51.23 && h>2.378)
    light*=vec3(.744,.727,.718);
  if(x>51.264 && x<54.797 && y<3.879 && h<2.441) {
    float wallPool=roomSpot(vec3((x-52.106)*1.12,1.351*(h-1.249),.26));
    float edgeFade=exp(-4.*(2.441-h));
    light*=.878-.186*edgeFade+.056*wallPool;
    light.b*=1.041;
  }
  if(n.z>.71 && h<.051) {
    vec2 a=p.xy-vec2(48.714,3.821);
    float grain=stipple(floor(a*246.));
    bool carpet=h>.011 && h<.017 && y>3.73 && y<4.212 && x<46.484 && x>29.349;
    float rough=carpet?.958+.084*stipple(floor(a*vec2(15.,431.))):lobby?.953+.17*grain:.973+.092*grain;
    float stud=smoothstep(.017,.020,h);
    float lines=lobby||carpet?0.:roomJoint(a/.582,.0055);
    vec2 reflection=p.xy+eye.xy*2.68/max(.1,eye.z+2.68);
    vec2 hit=lobby?reflection-vec2(lift?48.392:50.393,lift?2.691:2.386)
      :vec2(mod(reflection.x-21.805+1.232,2.464)-1.232,reflection.y-4.716);
    float shine=roomSpot(vec3(hit*vec2(3.5,4.1),.2));
    if(!lobby) {
      float runner=1.-smoothstep(.01,.18,abs(y-3.986));
      if(x>29.38 && x<46.45)light*=.964-.034*runner;
      if(x>47.46 || x<28.344)light*=1.057;
    }
    float gloss=carpet?.039:.199;
    return c*light*rough*(1.-.26*lines)+tint*((gloss+.49*stud)*shine+.088*stud);
  }
  if(lobby && !lift && h>1.12 && h<1.976 && c.b>.9 &&
    ((y< -1.515 && x>50.239 && x<50.449) || (x>50.727 && y<-.641 && y>-.872)))
    return vec3(.967,.99,1.028)*(.87+.17*day);
  float speckle=stipple(floor(uv*212.));
  if(lift && x>47.936 && x<48.95 && y<1.602 && h<2.352 && h>.021 && abs(n.z)<.61) {
    // Brushed stainless. Long low-contrast streaks stay fixed, the
    // downlight reflections change as the viewer crosses the return.
    float brush=stipple(vec2(floor(x*719.),floor(h*6.4)))-.5;
    float sheen=roomSpot(vec3((x-48.442+.117*eye.x)*4.23,(h-1.675)*2.09,.24));
    float inset=abs(x-48.442);
    float base=1.-smoothstep(.015,.84,h);
    float frame=1.-.328*exp(-15.*abs(inset-.449));
    float band=exp(-106.*abs(h-2.135-.011*eye.z+.031*eye.x));
    float t=smoothstep(.36,.66,c.g);
    if(h>2.049 && y>1.55)
      return c*light*(.894+.03*brush)+t*vec3(.649,.728,.846)*
        (band+.47*exp(-23.*abs(h-2.141)));
    vec3 metal=c*light*vec3(.863,.871,.802)*frame*(.989+.021*brush+.15*base);
    float taper=exp(-17.*abs(inset-.342+.016*eye.x));
    return metal+t*vec3(.135,.136,.143)*(sheen+.10*point-.177*taper);
  }
  if(x>29.389 && x<29.452 && y>5.396 && h<2.353 && n.x>.75){
    float relief=sin(12.44*y+1.76*eye.y+1.131*h);
    float glaze=1.-smoothstep(.62,.89,abs(h-.812+.403*eye.z-1.07*(y-6.)));
    return c*light*(.911+.061*relief)+vec3(.097,.136,.139)*(.38+.72*glaze);
  }
  return c*light*(.979+.036*speckle+.021*n.z);
}


// South room doors and the display bay are below a white light trough.
// Separate the opal cylinder, cast metal, stone and fabric from the
// polished terrazzo so the camera can move past the side of the case.
vec3 southLight(vec3 c, vec3 world, vec3 n, float day) {
  vec3 p=world-vec3(0.,0.,34.60);
  float x=p.x, y=p.y, h=p.z;
  float post=clamp(floor((x-32.606)/3.516+.5),0.,2.);
  float u=x-(32.606+post*3.516);
  vec3 d=vec3(u,y-1.378,h-2.51);
  float lamp=lampGlow(d*vec3(1.49,1.61,1.87));
  float cap=smoothstep(1.786,2.52,h);
  float trough=exp(-2.39*abs(y-1.49));
  float cove=roomSpot(vec3(1.106*(y-1.321),1.917*(h-2.748),0.));
  float pool=roomSpot(vec3((y-2.825)*.86,(h-1.2)*.592,0.));
  float distanceToEnd=min(abs(x-46.374),abs(x-29.385));
  float edge=1.-.186*exp(-4.4*distanceToEnd);
  vec3 light=vec3(.746,.711,.644)+vec3(.114,.142,.169)*day;
  light+=vec3(.238,.265,.326)*cove+vec3(.147,.142,.118)*pool;
  light+=vec3(.188,.161,.082)*lamp;
  light*=.936+.064*edge;
  // The curved white screen in its bronze bracket is luminous on the
  // front only. Bands at top and bottom keep their metal silhouette.
  if(abs(u)<.163 && y<1.554 && y>1.255 && h>2.26 && h<2.751){
    if(c.g>.79) {
      float side=abs(n.x);
      float k=1.-.163*smoothstep(.36,.959,side)-.257*smoothstep(.064,.222,abs(d.z));
      return k*vec3(1.114,1.098,1.012);
    }
    return c*(.624+.26*day+.184*lamp);
  }
  vec2 region=p.xy-vec2(37.674,2.515);
  bool show=abs(region.x)<.693 && abs(region.y)<.43;
  if(h>2.648 && n.z<-.68){
    float troughShade=1.-.055*exp(-9.*abs(x-39.64));
    return c*light*(.781+.068*trough)*troughShade;
  }
  if(h<.037 && n.z>.56) {
    float runner=step(3.193,y);
    vec2 uv=p.xy-vec2(29.41,.95);
    float grain=stipple(floor(uv*267.));
    float joint=roomJoint(uv/.577,.0068);
    vec2 dist=max(abs(region)-vec2(.63,.378),vec2(0.));
    float contact=.456*exp(-7.986*length(dist));
    vec2 footprint=abs(p.xy-vec2(41.368,2.454));
    contact+=.291*exp(-10.*length(max(footprint-vec2(.585,.049),vec2(0.))));
    contact+=.202*exp(-6.7*length(p.xy-vec2(36.548,2.694)));
    float wall=max(0.,min(distanceToEnd,y-1.223));
    float AO=edge*(1.-contact-.237*exp(-8.5*wall));
    float rough=mix(.86+.078*grain-.155*joint,.952+.041*grain,runner);
    float shine=.057*roomSpot(vec3(u*1.06,(y-2.34)*1.06,0.));
    return c*light*AO*rough+vec3(shine);
  }
  if(show && h<2.102) {
    if(h>.096 && h<.793 && c.r>c.b+.195) {
      float a=abs(n.x)>.64?y:x;
      float wood=.788+.042*swell(vec2(a*28.,h*.526))+.027*sin(a*89.+h*.76);
      return c*light*wood*vec3(.984,.977,.89);
    }
    float spread=.976-.272*exp(-10.6*abs(h-.843));
    return c*light*(spread+.116*smoothstep(.831,1.414,h));
  }
  if(x>40.731 && x<42.012 && y>2.157 && y<2.775)
    return c*light*(.91+.16*smoothstep(.16,1.67,h));
  float trim=1.-.19*exp(-15.*abs(h-2.14));
  float ao=(1.-.303*exp(-6.28*h))*trim;
  float fleck=stipple(floor(vec2(abs(n.y)>.49?x:y,h)*173.));
  light+=vec3(-.041,-.008,.048)*cap*trough;
  float polish=.845+.056*smoothstep(1.934,2.6,h);
  light*=vec3(.99,1.,1.049)*polish;
  return c*light*ao*(.971+.044*fleck-.101*abs(n.x));
}

// White acoustic soffit by the two automatic pairs. Window spill
// comes through the high slit windows. The polished stone is mottled
// across the joints, with darker contact at the steel kick strip.
vec3 screenLight(vec3 c,vec3 p,vec3 n,float day,float id) {
  vec3 q=vec3(abs(p.x),p.yz);
  float s=p.x>0.?7.032:6.851;
  vec2 L=vec2(min(abs(q.x-s),abs(q.x-9.79)),0.);
  L.y=min(abs(q.y+1.56),abs(q.y+4.20));
  float side=1.-smoothstep(8.11,10.41,q.x);
  float room=day*(.28+.72*side)*smoothstep(-5.08,-.52,q.y);
  float nearRail=abs(q.y+2.805);
  float g=stipple(floor((p.xy+vec2(p.z*.61,p.z*1.17))*187.));
  if(n.z>.9 && q.z<.324){
    vec2 cell=p.xy/.6;
    vec3 surface=vec3(.765,.721,.65)*(1.-.133*roomJoint(cell,.011));
    surface*=.921+.106*g+.049*stipple(floor(cell));
    surface*=id==79.?min(1.,1.34*c.r):1.;
    float vein=swell(3.9*p.xy);
    surface*=.936+.091*vein;
    vec3 l=vec3(.856,.779,.652)+vec3(.221,.292,.338)*room;
    l+=.161/(1.+dot(L,L));
    float dist=min(nearRail,abs(q.x-9.37)+max(.0,abs(q.y+2.73)-.24));
    l*=1.-.56*exp(-14.*dist)-.091*exp(-2.*dist);
    vec3 eye=roomEye()-vec3(37.876,11.505,34.30)-p;
    vec2 high=p.xy-eye.xy*(2.80/max(.08,eye.z));
    vec2 d=vec2(min(abs(abs(high.x)-s),abs(abs(high.x)-9.79)),
                min(abs(high.y+1.56),abs(high.y+4.2)));
    vec3 sheen=vec3(.275,.265,.216)*exp(-2.97*dot(d,d));
    return surface*l+sheen;
  }
  if(q.z>3.087 && n.z<-.85){
    float decay=1./(1.+3.5*dot(L,L));
    if(c.r>.93 && c.b>.912)return vec3(1.28,1.229,1.074);
    float edge=min(abs(q.x-5.282),abs(q.x-11.14));
    c*=1.-.232*exp(-6.*edge)-.167*exp(-12.*nearRail);
    return c*(vec3(.822,.776,.696)+.138*room+vec3(.332,.279,.177)*decay);
  }
  if(q.x>9.34 && abs(n.z)<.6 && c.r>.70 && c.g>.671 && c.b>.63 && q.z>.407){
    // Keep the white returns distinct from the grey rail.
    float up=1.-smoothstep(.28,1.37,abs(q.z-2.22));
    float edge=exp(-4.6*abs(q.x-11.032));
    vec3 paint=vec3(.941,.91,.829)+.031*g+.042*up+.074*room;
    return paint*(.978-.172*edge-.118*exp(-6.*abs(q.z-.31))-.097*exp(-8.*abs(q.z-3.11)));
  }
  if(nearRail<.174 || abs(q.x-(p.x>0.?5.261:5.105))<.054){
    vec3 v=normalize(roomEye()-vec3(37.876,11.505,34.30)-p);
    float glint=pow(abs(dot(n,v)),7.);
    vec3 l=vec3(.688,.632,.551)+vec3(.27,.314,.367)*day;
    if(q.z<.384)l*=.762;
    if(c.b>.58 && c.r>.8 && q.z<2.50 && q.z>.804)l*=1.029;
    return c*l*(.976+.034*g)+.097*glint;
  }
  return c*(vec3(.805,.764,.696)+.233*room);
}
// IMG_1381 670.72, 675.51, 694.3 and 700.24. Nearest actual fitting,
// not a screen-space highlight. The seventh fitting turns into the court.
vec2 lowerHallSource(vec2 p){
  if(p.y<-.183 && abs(p.x-37.892)<1.5)return vec2(37.891,-2.157);
  if(p.x<29.103)return vec2(25.461,4.563);
  if(p.x>46.814)return vec2(49.735,4.534);
  float x=p.x<34.845?31.768:p.x<40.92?37.839:43.909;
  return vec2(x,p.y<3.197?1.844:4.556);
}
vec3 lowerHallLight(vec3 c,vec3 world,vec3 n){
  float day=1.-u_night.x;
  vec3 p=world-vec3(0.,0.,30.60);
  float h=p.z,x=p.x,y=p.y;
  if(c.r>.992 && c.g<.012 && c.b>.992)return vec3(1.18,1.186,1.19);
  if(c.r<.012 && c.g>.992 && c.b<.012)return vec3(.22,.789,.56);
  if(x>47.315 && x<49.491 && y>1.192 && y<3.582){
    // The lift light is warmer than the strip in the adjacent gallery.
    // Use its position from the two camera solves, including the shadow
    // at the jambs, the reveal and the two sides of the skirting.
    vec3 offset=vec3(p.xy-vec2(48.268,2.611),h-2.418);
    float lamp=roomSpot(offset*vec3(.72,.66,.44));
    float grit=stipple(floor(vec2(x+y,h+y)*296.));
    float edge=min(1.062-abs(x-48.406),y-1.349);
    float patina=swell(vec2(x*1.4+y,h*2.37+y*.71));
    float jamb=1.-.112*exp(-max(y-1.477,0.)*7.63)*abs(n.x);
    vec3 k=vec3(.923,.901,.766)+vec3(.115,.118,.111)*lamp;
    k*=(1.-.167*exp(-max(edge,0.)*6.11)*(.21+.79*abs(n.z)))*jamb;
    k*=.941+.073*patina+.024*grit+.041*smoothstep(0.,.963,h);
    k*=1.-.156*exp(-abs(2.427-h)*9.41)*(.18+.82*abs(n.y));
    if(h<.023 && n.z>.8){
      float j=roomJoint((p.xy-vec2(48.405,1.353))/vec2(.527,1.099),.008);
      return c*k*(.928+.073*grit+.046*lamp-.142*j+.052*patina);
    }
    if(y<1.36 && abs(x-48.406)<.459){
      float shade=.924+.096*smoothstep(.0,.204,.454-abs(x-48.406));
      float seam=1.-smoothstep(.0,.011,abs(x-48.406));
      k*=shade-.185*seam-.156*exp(-abs(h-2.092)*4.52);
    }
    if(n.z<-.57)k*=.948+.228*roomSpot(offset*4.);
    if(x<47.418 && abs(n.x)>.82 && h<2.033){
      float seam=min(abs(y-2.15),abs(abs(y-2.15)-.531));
      k*=1.-.382*exp(-seam*73.)-.209*exp(-max(1.991-h,0.)*9.7);
    }
    return c*k*(.935+.022*grit+.047*day-.132*exp(-abs(h)*7.92));
  }
  if(y>5.385 && ((x>46.67 && x<51.601) || (x>24.164 && x<26.891))){
    bool east=x>46.67;
    float wall=east?min(x-46.676,51.54-x):min(x-24.147,26.707-x);
    float hWall=min(10.619-y,wall);
    float floorAo=1.-.298*exp(-max(hWall,0.)*7.1);
    float pool=roomSpot(vec3((x-50.062)*.486,max(0.,abs(y-7.89)-.478)*.718,(h-2.071)*.628));
    float strip=roomSpot(vec3((x-50.062)*4.8,max(0.,abs(y-7.89)-.523)*5.,(h-2.514)*4.98));
    float entry=1.-smoothstep(5.385,6.711,y);
    float grit=stipple(floor(vec2(x+y,h+y)*113.));
    vec3 k=mix(east?vec3(.713,.697,.661):vec3(.546,.534,.498),
      vec3(.781,.776,.765),entry)+day*.043;
    if(!east && x<24.28 && y>5.411 && n.x<-.35){
      float setback=smoothstep(7.177,8.984,y);
      float beamShade=.223*exp(-3.129*abs(2.966-h))*smoothstep(6.417,7.233,y);
      k+=vec3(.254,.261,.278)*smoothstep(.371,2.444,h);
      k*=1.-.253*setback-beamShade;
    }
    if(!east && x>26.634 && y>6.063 && abs(n.x)>.7)
      k+=vec3(.203,.185,.161)*smoothstep(6.057,6.907,y);
    if(!east && y>6.101 && h<2.177 && (y>10.46 || (x>26.644 && y>7.547 && y<9.101)))k*=.788;
    if(!east && abs(n.x)>.74 && x>26.632 && y>6.188 && y<7.538 && h<2.48){
      float shade=smoothstep(6.169,7.551,y)*.205+.159*smoothstep(1.289,2.478,h);
      k*=1.-shade;
    }
    if(!east && n.z<-.47 && h>2.413)k*=.722;
    if(east){
      k+=vec3(.284,.285,.296)*pool+strip*.085;
      if(x>51.284 && abs(n.x)>.81){
        float stair=x>51.397?smoothstep(.55,.96,n.x):0.;
        k*=.939-.294*stair;
      }
      if(x>51.422 && x<51.603 && y<6.257 && n.y<-.78)k*=.624;
      if(n.z>.8 && h<.031)k*=vec3(1.114,1.119,1.137);
    }
    float rough=swell(vec2(x+y,h+y)*2.51);
    if(east && h>3.04)k*=.823+.216*rough;
    if(h<.026 && n.z>.57){
      float joint=roomJoint((p.xy-vec2(48.409,6.149))/.778,.008);
      float wear=roomSpot(vec3((x-48.464)*2.58,(y-9.904)*3.59,.19));
      if(east){
        float cart=length(max(abs(p.xy-vec2(47.003,7.966))-vec2(.27,1.268),vec2(0.)));
        float rack=length(max(abs(p.xy-vec2(51.235,9.766))-vec2(.276,.367),vec2(0.)));
        floorAo*=1.-.542*exp(-min(cart,rack)*6.12);
      }
      return c*k*floorAo*(.912+.067*rough+.055*grit-.189*joint-.262*wear*rough);
    }
    if(h<.196 && n.z<.32)k*=.923+.064*grit;
    if(abs(n.z)<.3)k*=1.-.306*exp(-h*6.2);
    if(east){
      if(x>51.21 && h>2.11)k*=1.-.106*smoothstep(2.14,3.54,h);
      if(x<47.321 && y<8.114)k*=1.128;
      if(y>10.465 && x<48.247 && x>47.187 && h<2.16)k*=.754;
      if(x>48.86 && y>9.68 && h>1.86)k*=.978-.311*smoothstep(1.97,2.568,h);
      if(y>10.41 && x>50.42 && h<1.86)k*=1.22;
    }
    return c*k*(.936+.069*rough+.017*grit-.067*abs(n.y)+.064*abs(n.x));
  }
  vec2 bulb=lowerHallSource(p.xy);
  bool south=bulb.y<0.;
  vec2 d=abs(p.xy-bulb);
  if(south)d=d.yx;
  vec2 bar=max(d-vec2(.5,.038),vec2(0.));
  float halo=roomSpot(vec3(bar*vec2(2.05,2.94),(h-2.443)*4.79));
  float wash=roomSpot(vec3(d*vec2(.53,.673),(h-1.795)*.582));
  float end=max(smoothstep(44.544,47.432,x),1.-smoothstep(27.238,31.822,x));
  float portal=roomSpot(vec3((x-37.914)*.735,(y+4.83)*.717,(h-1.37)*.361));
  vec3 light=vec3(.815,.818,.813)+.028*day;
  light+=vec3(.231,.242,.247)*wash+vec3(.043,.047,.054)*halo;
  light+=vec3(.067,.064,.043)*day*portal;
  light*=1.-end*.094;
  if(x<29.192)light*=vec3(1.082,1.051,.99);
  float u=x-32.6-3.517*clamp(floor((x-32.6)/3.517+.5),0.,3.);
  float between=abs(y-3.312);
  float recess=max(abs(u)-.514,0.);
  float foot=length(vec2(recess,max(2.114-between,0.)));
  float court=abs(x-37.898);
  float wall=y<1.16 && court<1.296?min(1.18-court,y+4.742):
    end>.7?min(6.08-y,y-3.55):min(5.722-y,y-.918);
  if(court<1.171 && y> -.466 && y<2.)wall=min(length(vec2(1.183-court,max(y-1.189,0.))),1.373);
  float ao=1.-.208*exp(-max(wall,0.)*9.46)-.142*exp(-foot*10.6);
  if(y< -4.79){
    float warm=swell(vec2(y+x,h)*5.37);
    float fleck=stipple(floor(vec2(y+x,h)*192.));
    float shadow=1.-.191*exp(-max(1.004-court,0.)*7.32);
    float entry=smoothstep(-6.237,-5.39,y);
    if(h<.117 && n.z>.82){
      if(court<.711)return vec3(.364,.317,.267)*(.73+.25*day+.125*warm+.124*fleck);
      return c*.657*shadow;
    }
    float lintel=h>2.435?.831:1.;
    float seam=roomJoint(vec2(y/.73,h/.425),.015);
    return c*(.304+.237*day+.091*warm+.085*fleck+.101*seam)*shadow*lintel*(.94+.06*entry);
  }
  if(h<.029 && n.z>.57){
    // Slab joints, discontinuous mineral veins and light scattering on
    // the ground. The rubber strip and the service cover remain matte.
    if(c.r<.735 || c.b>.78)return c*light*(.77+.18*ao);
    vec2 uv=(p.xy-vec2(37.897,3.696))/.778;
    float grit=stipple(floor(uv*268.))-.5;
    float fleck=stipple(floor(uv))-.5;
    float joint=roomJoint(uv,.009);
    float cloud=swell(uv*1.374+fleck*2.);
    vec2 r=vec2(uv.x+.111*uv.y,uv.y-.322*uv.x);
    r+=.183*swell(uv*3.3)+.081*swell(uv*10.33)+grit*.006;
    float vein=roomJoint(r*vec2(1.187,.81)+.17*fleck,.017);
    vein+=.4*roomJoint(r.yx*vec2(1.642,1.482)-.13*cloud,.011);
    float mark=1.-smoothstep(.18,1.85,length(p.xy-vec2(44.1,2.15)));
    float shade=1.059+.022*grit+.054*fleck-.225*joint-.086*vein-.087*cloud;
    shade-=mark*(.022+.063*vein+.056*cloud);
    // Access panels at the manhole, IMG_1381 699.37. The inlay stops
    // at the east pier. No change of elevation at the seams.
    if(x>40.598 && x<44.67 && y<3.667 && y>.934){
      float seam=min(abs(x-43.035),abs(y-2.466));
      float other=abs(y-3.529);
      if(x>43.04)seam=min(seam,other);
      shade*=.667+.333*smoothstep(.008,.027,seam);
    }
    float cabinet=length(max(abs(p.xy-vec2(46.30,3.052))-vec2(.166,.392),vec2(0.)));
    float shadow=ao-.307*exp(-cabinet*5.)-.224*exp(-length(p.xy-vec2(39.02,1.384))*7.);
    vec3 E=roomEye()-world;
    vec2 ray=p.xy-E.xy*(2.481/max(E.z,.47));
    vec2 source=lowerHallSource(ray);
    vec2 span=abs(ray-source);
    if(source.y<0.)span=span.yx;
    float spread=.38+.48*cloud;
    vec2 beam=max(span-vec2(.341,.037),vec2(0.))*vec2(1.33,2.1);
    float sheen=.139*roomSpot(vec3(beam*spread,.32*grit))+.028*wash;
    return c*light*shade*shadow*vec3(.976,.993,1.023)+vec3(.977,.996,1.)*sheen;
  }
  if(n.z<-.65 && h>2.217){
    float edge=min(foot,max(0.,wall));
    if(south)edge=.886;
    float v=.752+.131*smoothstep(.012,.571,edge)+.064*halo+.026*day;
    if(south)v-=.061;
    if(y<.682 && court>.721 && court<1.195)v*=.566;
    return c*vec3(.935,.925,.918)*v*(.884+.116*wash);
  }
  float wallU=abs(n.x)>.64?y:x;
  float grain=stipple(floor(vec2(wallU,h)*247.));
  float patina=swell(vec2(wallU*1.25,h*1.743));
  float streak=1.-.094*exp(-abs(h-1.746)*17.26);
  float rim=1.-.257*exp(-max(2.50-h,0.)*6.7);
  if(y<1.1 && court<1.217)rim=1.-.493*exp(-max(2.49-h,0.)*2.684);
  float skirting=1.-.279*exp(-max(h,0.)*6.54);
  if(h<.217 && c.r>.54){
    float mottled=swell(vec2(wallU*4.36,h*13.22));
    skirting*=.689+.267*mottled+.213*grain;
  }
  float join=1.-.114*exp(-recess*9.)*step(.53,abs(u))*smoothstep(1.98,2.399,between);
  float diffuse=.942+.021*grain+.083*patina-.054*abs(n.x);
  if(h>1.989 && abs(u)<.816 && between<2.783){
    float edge=abs(abs(u)-.415);
    float fan=1.-smoothstep(.0,.21+.341*max(h-2.133,0.),edge);
    float rise=smoothstep(2.07,2.496,h);
    diffuse*=1.-.211*rise*(1.-fan)-.193*rise*abs(n.x);
  }
  if(h<2.177 && abs(n.y)>.61 && y>5.51){
    float recessX=min(abs(x-30.654)-.753,abs(x-45.086)-.786);
    if(recessX<.226){
      float contact=exp(-7.64*max(.177-recessX,0.));
      diffuse*=1.-.354*contact-.22*exp(-max(2.103-h,0.)*5.28);
      diffuse*=.939+.061*smoothstep(5.767,5.854,y);
    }
  }
  if(y<1.152 && court<1.259){
    float panel=1.-smoothstep(.171,1.17,abs(h-1.314));
    diffuse*=1.+.051*panel-.132*exp(-max(4.718+y,0.)*2.68);
  }
  if(y<1.021 && y> -4.727 && court<1.222 && h>.238)
    diffuse*=1.036+.076*exp(-abs(1.237-h)*1.43);
  if(c.r<.48)diffuse*=.883;
  if(abs(y+4.742)<.158 || y< -4.496) {
    vec3 ray=normalize(roomEye()-world);
    float gleam=.268*roomSpot(vec3((abs(ray.x)-.146)*10.62,ray.z*1.936,0.));
    light+=gleam-.268-.09*abs(n.x);
  }
  return c*light*join*streak*rim*skirting*diffuse*vec3(.979,.991,1.009);
}
// Courtyard of Entrance 8. Use the same local axes as the geometry.
// Isolate this low court from the portico, exhibition and lecture floors.
vec3 courtLight(vec3 c,vec3 world,vec3 n){
  vec3 p=world-vec3(37.891,-10.323,29.75);
  vec2 a=abs(p.xy);
  float x=a.x,y=p.y,h=p.z,d=length(p.xy),day=1.-u_night.x;
  float bay=smoothstep(2.57,3.86,y);
  float portal=(1.-smoothstep(.82,2.38,x))*smoothstep(1.925,4.185,y);
  float access=1.-smoothstep(2.,3.12,x);
  float lit=smoothstep(1.8,5.47,x)*(1.-smoothstep(.17,2.62,y));
  float sky=.927+.083*lit-.406*bay-.094*access*smoothstep(1.,2.9,y);
  float slot=abs(x-2.579);
  float bounce=.275*(1.-smoothstep(.008,.927,slot))*smoothstep(-.846,1.19,y)*(1.-smoothstep(2.37,3.284,y));
  sky+=bounce+.088*smoothstep(4.397,7.363,x);
  float nearPost=length(max(vec2(min(abs(x-2.992),abs(x-5.177))-.377,abs(y+4.125)-.198),0.));
  float shade=1.-.29*(1.-smoothstep(0.,.29,nearPost));
  vec2 coord=abs(n.z)>.62?p.xy:vec2(abs(n.y)>abs(n.x)?p.x:p.y,h);
  float grain=stipple(floor(coord*242.))-.5;
  float stain=swell(coord*vec2(2.7,2.9))-.5;
  float fleck=swell(coord*vec2(26.,8.))-.5;
  vec3 k=c;
  bool pier=y< -3.685 && y> -4.592 && x>2.437 && x<5.782 && abs(n.z)<.4;
  if(c.g>c.r+.021 && h<.07){
    vec2 st=p.xy*vec2(4.2,2.3);
    float tuft=swell(st)+.486*swell(st*9.);
    k=mix(vec3(.492,.456,.371),vec3(.597,.632,.403),smoothstep(.19,1.18,tuft));
    k+=(.165*grain+.119*fleck+.064*stain);
    sky+=.073*day;
  }else if(h<.815 && n.z>.72){
    bool upper=h>.75,radial=y<.03 && d<3.51 && x<3.298 && y<-.015;
    bool tile=abs(c.b-.616)<.011 && c.r<.658;
    float g=atan(p.x,max(.001,-y));
    if(tile){
      vec2 st=radial && y<0.?vec2(g*1.96,d):p.xy;
      float dotR=length(fract(st/.055)-.5);
      float studs=1.-smoothstep(.171,.298,dotR);
      k+=vec3(.005,.014,.043)+.11*studs+.064*grain-.137*roomJoint(st/.3,.017);
    }else if(c.r>.844 && c.b<.54){
      k=mix(k,vec3(.675,.631,.402),.21)*(.966-.167*roomJoint(p.xy/.30,.015)+.126*grain+.19*stain+.082*fleck);
    }else if(c.r>.593){
      if(h>.112){
        float i=clamp(floor(5.-h/.155+.5),0.,4.);
        float edge=2.283+.279*i;
        float cut=sqrt(edge*edge-.271*.271*i*i);
        bool circle=radial && x<cut;
        float seam=circle?g*10./3.141593:(x-cut)/.781;
        float gap=circle?edge-d:y+.271*i;
        float joins=roomJoint(vec2(seam,.5),.007);
        if(upper && (y>0. || d<1.77))joins=roomJoint(p.xy/.591,.007);
        k*=1.+.087*grain+.177*stain+.081*fleck-.297*joins;
        if(!upper)k*=1.-.267*smoothstep(.204,.281,gap);
        k+=.096*(1.-smoothstep(.002,.022,abs(gap)));
        if(upper){
          float collar=1.-smoothstep(.681,.723,d);
          k*=vec3(.927,.956,.988);
          k*=1.-.195*bay;
          k*=1.-.169*(1.-smoothstep(.0,.521,abs(abs(p.x)-2.706)))*smoothstep(.287,1.425,y);
          float wet=1.-smoothstep(.749,.829,d+.191*stain+.133*fleck+.258*p.x-.039*y);
          k*=1.-.219*collar-.191*wet;
          k*=1.-.19*(1.-smoothstep(0.,.314,abs(y-1.239)))*smoothstep(2.54,3.411,x);
        }
      }else{
        k*=.971+.067*grain+.078*stain+.034*fleck-.086*roomJoint(p.xy/1.844,.003);
        float gap=min(max(d-3.399,0.)+max(0.,x-3.251),max(-y-1.084,0.)+max(0.,3.215-x));
        k*=.753+.247*smoothstep(0.,.458,gap);
      }
    }
    k*=shade;
  }else if(d<.697 && h<1.159 && h>.776){
    // Dark polished vertical face, eight weathered cap stones.
    vec3 v=normalize(roomEye()-world);
    float grazing=pow(1.-clamp(abs(dot(n,v)),0.,1.),3.);
    float polish=stipple(vec2(floor(atan(p.x,p.y)*16.),3.));
    k*=.94+.128*grain+.13*fleck;
    if(n.z>.84 && h>.992 && d>.392)k+=.201*day+.067*polish;
    else if(d>.601)k+=.083*polish+.154*grazing+.124*pow(swell(vec2(atan(p.x,p.y)*66.,h*1.1)),6.);
    else k*=.96+.345*grain+.358*fleck;
  }else if(h<.79 && y<.008 && y> -3.508 && x<7.364 && !pier){
    float i=clamp(4.-floor(h/.155),0.,4.);
    float v=fract(h/.155);
    float seam=d<3.52 && x<3.305?atan(p.x,-y)*10./3.141593:(x-2.283-.252*i)/.781;
    k*=1.+.123*grain+.333*stain+.247*fleck-.279*roomJoint(vec2(seam,.5),.01);
    k*=.576+.352*smoothstep(0.,.377,v)+.142*smoothstep(.861,.984,v);
    if(x>2.373)k*=.818+.161*swell(vec2(5.*x,h*3.));
    else k*=1.19;
    k*=1.-.21*pow(swell(vec2(coord.x*17.,h*2.3)),3.);
  }else if((y<.018 && h>.082) || (n.z<-.71 && h>3.725 && x<2.564)){
    // Form-tie holes and sheet joints, on both the slab and its piers.
    bool wall=y< -8.676 && x<6.159;
    bool vertical=abs(n.z)<.25;
    vec2 grid=coord/vec2(.914,1.821);
    vec2 tap=coord;
    if(pier){
      tap.x=abs(n.x)>.74?y+4.125:abs(x-2.992)<1.?x-2.992:x-5.177;
      grid.x=(tap.x+.39)/.787;
      tap.x=abs(tap.x)-.222;
    }
    vec2 holes=fract(tap/.455+vec2(pier?.5:0.,.0))-.5;
    if(pier && abs(n.x)>.74)holes.x=(y+4.125)*2.365;
    float hole=length(holes);
    float joint=roomJoint(grid,.006);
    float marks=stipple(floor(grid));
    float rough=.953+.051*grain+.092*stain+.073*fleck+.045*marks-.156*joint;
    rough*=.599+.401*smoothstep(.021,.049,hole);
    if(wall){
      k=vec3(.736,.716,.689)*(.962+.53*(rough-.958)+.047*stain+.038*fleck);
      k*=.799+.201*smoothstep(.0,1.056,h+.416*fleck);
    }else if(!vertical){
      k*=rough*(.95+.123*lit+.067*stain);
      k+=.117*roomSpot(vec3((x-4.173)*.842,y*.276,0.));
    }else{
      k*=rough*(.802+.194*smoothstep(0.,.369,h));
      k*=abs(n.x)>.67?(p.x*n.x>0.?1.126:.919):1.;
      if(pier)k*=vec3(1.093,1.068,1.027)*.936;
    }
  }else if(c.r>.532 && c.r<.879 && c.r>c.b+.043 && abs(n.z)<.073){
    // Vary each block independently. White mineral traces follow
    // rough cut joints while the lower course darkens towards grade.
    vec2 row=vec2(.824,.439);
    vec2 uv=(coord-vec2(.034,.775))/row;
    uv.x+=.477*mod(floor(uv.y),2.);
    float seam=roomJoint(uv,.014);
    float block=stipple(floor(uv))-.5;
    float run=swell(vec2(coord.x*48.,h*1.384));
    k+=vec3(.101,.098,.092)*block+.129*grain+.093*stain+.069*fleck;
    k+=.163*seam+.066*pow(run,11.);
    k-=.101*pow(swell(coord*vec2(14.,3.1)),6.);
    k*=1.-.245*smoothstep(2.43,3.16,y)*(1.-smoothstep(1.197,1.769,x));
    if(x>3.884 && y<1.965)k+=.059;
    k*=1.-.209*smoothstep(.15,1.334,y)*(1.-smoothstep(2.125,2.833,x));
    if(x<3.062 && h<3.99){
      float backLight=1.-smoothstep(.0,1.619,abs(y-2.874));
      float edgeLight=smoothstep(1.204,1.789,x);
      sky+=.38*backLight*edgeLight;
      k+=vec3(.057,.043,.019)*backLight;
      k*=1.-.29*smoothstep(3.132,3.89,y);
    }
    k*=.736+.264*smoothstep(.753,1.255,h+.143*fleck);
    k*=1.-.152*(1.-smoothstep(.0,.231,abs(y-2.881)))*(1.-smoothstep(1.647,3.235,x));
    if(p.x>3.61 && y<1.27 && h>4.283 && h<4.878)
      k*=1.-.219*roomJoint(vec2(.5,p.x/.106),.077);
  }else{
    k*=1.+.11*grain+.151*stain+.101*fleck;
    if(n.z>.9 && x<.825 && y>2.78 && h<.874){
      k=vec3(.462,.399,.342)*(.987+.28*grain+.176*fleck-.152*roomJoint(vec2(p.x+y,p.x-y)/.026,.092));
      sky+=.098;
    }
    if(c.r>.851 && y>3.031 && h>3.083)sky+=.504;
    if(x>3.28 && y>2.86 && c.r>.784)sky+=.193;
  }
  float slotSide=abs(x-2.811);
  if(y>1.047 && x>2.304)sky*=1.-.337*smoothstep(1.39,2.178,y)*(1.-smoothstep(.064,.766,slotSide));
  float warm=roomSpot(vec3(x*.594,(y-4.028)*.759,(h-1.86)*.513));
  vec3 daylight=sky*vec3(1.019,1.013,.997)*(1.-.044*abs(n.x)-.053*bay);
  vec3 night=vec3(.245,.246,.289)+vec3(.314,.304,.256)*warm;
  vec3 light=mix(night,daylight,day);
  return max(vec3(.005),k*light*(1.-.087*portal));
}
vec3 foyerLight(vec3 c,vec3 world,vec3 n,float id) {
  if(id==79. && world.y< -6.125 && world.y> -19.18 &&
     world.x>21.89 && world.x<53.874 && world.z<35.579)
    return courtLight(c,world,n);
  // Stop the service bay light at the wall between the bay and the
  // stairs. Neither casing should split the polished stone cap.
  if(id==78. && world.z>=30.58 && world.y> -6.5 &&
    ((world.z<33.39 && world.x>20.901 && world.x<54.14 && world.y<6.13) ||
     (world.z<34.061 && world.y>=5.347 && world.y<10.784 &&
       ((world.x>46.67 && world.x<51.601) || (world.x>24.164 && world.x<26.891)))))
    return lowerHallLight(c,world,n);
  vec3 p=world-vec3(37.876,11.505,34.30);
  vec3 q=vec3(abs(p.x),p.yz);
  float day=1.-u_night.x;
  if(id==78. && q.z>.362 && q.z<2.875 && c.r>.515 && c.g>.467 &&
     ((q.x>8.495 && q.x<9.68 && q.y>-.858 && q.y<-.686 && abs(n.y)>.854) ||
      (q.x>8.494 && q.x<8.555 && q.y>-.819 && q.y<1.069 && abs(n.x)>.854))) {
    float line=roomJoint(vec2(.5,(q.z-.32)/.436),.013);
    float grain=stipple(floor(vec2(q.x+q.y,q.z)*177.));
    float cloud=swell(vec2(.97*(q.x+q.y),q.z*3.46));
    return (vec3(.892,.834,.735)+.048*grain+.046*cloud)*(1.-.123*line)*(.819+.181*day);
  }
  if(id==78. && q.x>(p.x>0.?5.195:5.041) && q.x<11.22 && p.y<-.802 && p.y> -5.408 &&
     q.z>.294 && q.z<3.225 && (q.x<8.459 || q.y< -1.177 || q.x>9.47))
    return screenLight(c,p,n,day,id);
  if(id==78. && world.x>29.278 && world.x<46.512 && world.y>.418 &&
     world.y<=3.747 && q.z>.298 && q.z<3.587)return southLight(c,world,n,day);
  if(id==78. && q.z>.292 && q.z<3.273 && world.x>20.696 && world.x<55.074 &&
     ((world.y>3.747 && world.y<5.442) ||
      (world.x>47.374 && world.x<51.261 && world.y> -1.664 && world.y<=3.747) ||
      (world.y>=5.442 && world.y<6.408 &&
       ((world.x>28.305 && world.x<29.459) || (world.x>46.413 && world.x<47.492)))))
    return passageLight(c,world,n,day);
  // Entry reveal in open shade. The three axes, portico beams and lamp
  // spacing match the inner lining. Geometry stops at the porch threshold.
  if(id==79. && q.y>5.601 && q.x<11.49 && q.y<14.34)
    return carriageLight(c,p,n);
  if(q.x<9.505 && q.y>5.663 && q.y<11.406 && q.z<5.241 && id==78.){
    float x=abs(mod(p.x+1.7575,3.515)-1.7575);
    float lamp=lampGlow(vec3(x,p.y-8.53,p.z-4.22));
    float close=1.-smoothstep(5.786,5.836,p.y);
    float fleck=stipple(floor(vec2(p.x+p.y,p.z+p.y)*137.));
    vec3 light=mix(vec3(.218,.21,.211),vec3(1.01,1.038,1.073),day);
    light+=vec3(.846,.74,.442)*lamp*(1.4-day);
    light*=.96+.046*fleck;
    if(q.z>4.8 && q.y>5.83){
      light*=.85+.102*smoothstep(5.79,9.3,p.y);
      light*=1.-.184*exp(-6.33*abs(x-1.58));
    }
    float border=1.-smoothstep(1.021,1.197,x);
    if(q.z<1.847 && q.y>5.80 && q.y<5.82 && q.z>.027){
      vec2 uv=vec2((p.x+.426)*.811,q.z*2.167);
      float courses=roomJoint(uv,.009);
      float courseShade=stipple(floor(uv));
      float stone=swell(uv*2.624+.09*fleck);
      c*=vec3(.973,1.,1.092)*(.926+.12*stone+.151*courseShade-.156*courses);
      light*=1.-.219*exp(-4.*q.z);
    }
    if(abs(q.y-5.689)<.006 && q.z>3.232 && q.z<4.61 && q.x<4.52){
      float bay=abs(mod(p.x+1.7575,3.515)-1.7575);
      float fall=smoothstep(.63,.944,length(vec2(bay,max(0.,q.z-3.70))));
      vec3 pane=vec3(.232,.205,.172)+vec3(.062,.053,.051)*smoothstep(3.47,4.35,q.z);
      pane*=1.-.33*fall;
      float sheen=1.-abs(normalize(roomEye()-world).x);
      return pane*(.48+.39*day+.218*sheen);
    }
    if(q.y<5.82){
      float surround=1.-smoothstep(.976,1.202,length(vec2(x,max(p.z-3.70,0.))));
      if(q.x<5.127)light*=1.-.193*surround*border;
      // Six by eighteen round cells. The two clear grids on opposite
      // sides at 19.400 and 53.250 agree (53 mm pitch estimated).
      if(abs(q.y-5.776)<.0011 && q.x>5.948 && q.z>1.938 && q.z<2.895) {
        float mx=mod(q.x-6.32+.375,.75)-.375;
        vec2 grid=vec2(mx+.159,p.z-1.94)/.053;
        vec2 uv=fract(grid)-.5;
        float rad=length(uv);
        float soft=.41*smoothstep(6.,18.,distance(roomEye(),world))+.068;
        float ring=abs(rad-.376);
        float metal=1.-smoothstep(.048,.065+soft,ring);
        float bead=exp(-136.*(rad-.438)*(rad-.438))*max(0.,.33-uv.y+uv.x*.36);
        float j=stipple(floor(grid)+floor(q.x)*5.);
        vec3 eye=normalize(roomEye()-world);
        // Direct transmission through the inner reveal falls rapidly
        // at grazing angles. Highlights move behind the fixed pattern.
        float u=sign(p.x)*eye.x/max(.27,abs(eye.y));
        float view=1.-smoothstep(.42,1.32,abs(u));
        float low=2.858-(eye.z+.257)*.86-abs(u)*.33;
        float field=low-p.z-.57*(mx-.031*u);
        float edge=smoothstep(-.06,.09,field+.083*j);
        float pane=1.-smoothstep(.122,.191,abs(mx+.143*u));
        float backlight=(.38*edge+.62*pane*edge)*view;
        float glow=roomSpot(vec3((mx+.26*u)*21.,(field-.287)*12.,0.));
        vec3 glass=mix(vec3(.137,.135,.126),vec3(.864,.852,.826),backlight*(.72+.32*j));
        glass+=vec3(.236,.155,.074)*glow;
        vec3 frame=vec3(.132,.133,.143)+vec3(.391,.394,.412)*bead;
        float far=mix(.0,.77,smoothstep(7.,17.,distance(roomEye(),world)));
        vec3 relief=mix(glass,frame,metal);
        c=mix(relief,mix(vec3(.204),glass,.49),far);
      }
      light*=1.-.226*close;
      light*=1.-.154*smoothstep(4.38,5.23,q.z);
    }
    return c*light*porchExposure();
  }
  if(q.x>9.49 && q.x<16.58 && q.y> -12.19 && q.y<2.32 &&
     (q.z>8.268 || (q.z>4.266 && q.y< -4.158) || (q.z< -1.12 && q.y< -5.26)))
    return stairExitLight(c,p,n,day);
  if(q.x>9.50 && q.x<16.05 && q.y>-8.002 && q.y<-2.65 && q.z>.298 && q.z<.317 && n.z>.92){
    vec2 uv=vec2(q.x-11.35,q.y+4.134);
    float grain=stipple(floor(uv*313.));
    bool corridor=q.y<-6.20 && q.y>-7.63;
    float seam=corridor?0.:roomJoint(uv*vec2(1.72,1.724),.009);
    float nearWall=min(abs(q.x-15.75),abs(q.y+7.887));
    float seamWall=1.-.39*exp(-8.*nearWall);
    float newel=length(max(abs(q.xy-vec2(13.637,-3.55))-vec2(.326,.73),vec2(0.)));
    float ao=seamWall*(1.-.396*exp(-5.*newel));
    float glare=.18*roomSpot((q-vec3(14.8,-5.23,.3))*vec3(.67,1.58,1.));
    float runner=stipple(floor(uv*vec2(21.,390.)));
    return c*vec3(1.,.996,.984)*(.874+glare+.08*day)*ao*
      (corridor?.95+.065*runner+.034*grain:.937+.097*grain-.214*seam);
  }
  if(p.x<-11.2 && q.x<16.17 && q.y> -7.922 && q.y< -5.75 && q.z>.32 && q.z<3.78){
    float lamp=roomSpot((q-vec3(14.894,-7.517,2.426))*vec3(1.18,2.15,2.68));
    float lamp2=roomSpot((q-vec3(12.3,-5.98,3.113))*vec3(1.11,2.17,1.868));
    float grain=stipple(floor(q.xz*201.));
    vec3 lit=vec3(.914,.906,.883)+vec3(.39,.406,.376)*lamp+vec3(.387,.43,.57)*lamp2;
    float cork=1.-smoothstep(.001,.012,abs(q.y+7.808));
    return c*lit*(.965+.069*grain+cork*.181*(grain-.5));
  }
  if(q.x>10.21 && q.y> -6.24 && q.y<2.19) {
    float glass=roomSpot((q-vec3(15.99,.924,3.81))*vec3(.83,.98,.69));
    glass+=roomSpot((q-vec3(15.94,-2.15,3.52))*vec3(1.01,1.14,.97));
    float lamp=roomSpot((q-vec3(13.67,1.76,4.63))*vec3(.98,1.87,2.31));
    lamp+=.79*roomSpot((q-vec3(13.61,-4.27,3.41))*vec3(.88,1.4,1.18));
    lamp+=.66*roomSpot((q-vec3(13.64,1.69,.892))*vec3(.61,1.48,1.17));
    float jamb=min(abs(q.x-13.96),abs(q.x-15.72));
    jamb=min(jamb,min(abs(q.x-13.35),abs(q.x-11.38)));
    float ao=1.-.204*exp(-6.5*jamb)*(1.-smoothstep(-.58,.12,q.y));
    float grain=stipple(floor(vec2(p.x+p.y,p.z+p.y)*163.));
    float lower=1.-smoothstep(-.81,.63,q.z);
    float wall=smoothstep(.746,.934,c.r);
    vec3 direct=vec3(.896,.874,.806)*(.941+.084*n.z)*ao;
    direct+=vec3(.252,.286,.338)*day*glass+vec3(.333,.327,.279)*lamp;
    direct*=1.-.286*lower;
    if(q.z<1.631 && q.x>11.127 && q.x<16.227 && q.y<2.116){
      // A single plaster face crosses the two half-flights. Avoid
      // cutting it at the edge of the landing, or at a storey limit.
      vec3 atLanding=direct;
      float coverage=(1.-smoothstep(.981,1.631,q.z))*smoothstep(11.127,11.48,q.x)*
                     (1.-smoothstep(15.998,16.227,q.x))*(1.-smoothstep(1.924,2.116,q.y));
      float window=roomSpot((q-vec3(15.87,-1.963,.107))*vec3(.706,.804,1.045));
      if(q.x>15.864 && q.y> -2.756 && q.y< -1.47 &&
         q.z>-.537 && q.z<.482 && c.b>c.r+.069)
        return mix(vec3(.184,.205,.251),vec3(.866,.913,.997),day)*(p.x>0.?1.:.618);
      float upper=roomSpot((q-vec3(13.692,1.584,1.598))*vec3(.442,.597,.835));
      float halo=1.-smoothstep(.103,.766,abs(p.z-1.185));
      float entrance=1.-smoothstep(-4.84,-3.62,q.y);
      float side=smoothstep(13.484,14.082,q.x);
      float level=q.z+3.706-(q.y+5.27)*.585;
      float fill=smoothstep(.493,1.17,level);
      direct+=vec3(.136,.151,.211)*window*day;
      direct+=vec3(.223,.214,.216)*upper;
      float bounce=smoothstep(11.721,15.462,q.x)*smoothstep(-.99,1.39,q.y);
      if(p.x>0.)direct+=vec3(.13,.171,.211)*abs(n.y)*(.14+.86*day)*bounce;
      if(q.y>1.228 && abs(n.y)>.84){
        float falloff=roomSpot((q-vec3(13.689,1.826,.612))*vec3(.47,1.26,.94));
        direct+=(p.x>0.?vec3(.102,.102,.117):vec3(-.051,-.041,-.029))*falloff;
      }
      // Daylight falls from the high east window across the sloping
      // wall. The deep return across from it sits in reflected light.
      if(q.x>15.55 && abs(n.x)>.67 && q.y> -5.379){
        direct+=vec3(.042,.04,.033)*day*(1.-smoothstep(.21,1.119,q.z));
        if(c.r<.755)direct*=1.+(.089+.109*grain)*(1.-smoothstep(-.36,.126,q.z));
      }
      if(n.z<-.85 && q.z>-.99 && q.y> -5.439 && q.y< -3.527)
        direct*=.855+.14*day*smoothstep(-4.99,-3.512,q.y);
      if(q.x<13.967 && abs(n.x)>.72){
        float shade=smoothstep(-4.52,-3.73,q.y)*(1.-smoothstep(-1.361,-.574,q.y));
        direct*=1.-shade*(.29-.117*window-.065*day);
      }
      if(q.x>15.47 && q.y<-.47 && q.y> -5.4 && p.x>0.)
        direct+=vec3(.092,.097,.101)*abs(n.x)*fill*smoothstep(-5.4,-4.53,q.y)*(1.-smoothstep(-1.67,-.47,q.y));
      if(q.x>13.544 && q.y<-.409 && q.y> -5.376){
        float rim=smoothstep(.45,1.037,q.z+3.706-(q.y+5.27)*.585);
        if(abs(n.x)>.87 && q.x>13.61 && q.x<13.93 && q.z<.74)
          direct+=vec3(.283,.264,.241)*(.511+.489*rim);
        if(n.z>.79 && q.z<-.816 && side>.62)
          direct*=vec3(.72,.709,.654)*(.929+.147*grain+.517*entrance);
        if(abs(n.x)>.69 && q.x<13.998 && q.y> -5.38)
          direct+=vec3(.173,.154,.133)*(.68+.32*grain);
        if(abs(n.x)>.61 && q.x>15.38){
          float exposed=rim*smoothstep(-5.376,-4.693,q.y)*(1.-smoothstep(-1.475,-.409,q.y));
          direct+=vec3(.182,.196,.218)*exposed;
        }
        if(abs(n.y)>.82 && q.z<-.887 && q.x>13.941)
          direct*=vec3(.639,.631,.566)*(.913+.136*grain+.569*entrance);
        if(n.z>.93 && q.x>13.978 && q.x<15.68 && q.z<-.86 && c.r>.745)
          direct*=.667+.368*entrance;
      }
      // IMG_1381 659.48 / 660.65 vs 709.13 / 710.18. Polished,
      // mottled stone. The reflected slot light on the west return
      // breaks up towards the turn, the east is shaded by a pier.
      float capX=abs(q.x-(p.x>0.?13.858:13.818));
      if(capX<.11 && q.y<-.689 && q.y> -5.378 && q.z<.102 && n.z>.57){
        float vein=swell(q.xy*vec2(13.54,4.52)+grain*.074);
        float fleck=swell(q.xy*34.1+vein*1.152);
        float mica=swell(q.xy*83.27+fleck*1.421);
        float sheen=1.-smoothstep(.057,.654,abs(v_finish.w));
        float border=1.-smoothstep(.002,.017,abs(capX-.094));
        float tint=.454*vein+.38*fleck+.166*mica;
        vec3 surface=mix(vec3(.446,.389,.289),vec3(.865,.832,.732),smoothstep(.211,.783,tint));
        float joint=roomJoint(vec2(q.y/1.16,.47),.008);
        float worn=1.-.113*joint-.13*border-.08*fleck+.055*grain;
        float rear=smoothstep(-3.614,-.95,q.y);
        vec3 glow=vec3(.16,.168,.186)*sheen*(.632+.81*rear);
        if(p.x>0.){
          float reflected=smoothstep(-2.531,-.864,q.y)*day;
          return (surface*worn+glow)*(.472+.443*reflected+.153*entrance)+vec3(.126,.149,.194)*reflected;
        }
        // Diffuse bands of light on the near half of the west cap.
        // Keep the dark flecks visible under the reflection.
        float skyBand=.782*entrance+.218*(1.-rear);
        vec3 polish=vec3(.015,.023,.018)+skyBand*vec3(.174,.203,.226);
        return (surface*worn+.75*glow)*(.91+.088*entrance+.133*day)+polish*(.19+.81*day);
      }
      direct+=.047*halo;
      if(p.x<0. && q.y<-.73 && q.x>13.555 && abs(n.x)>.77){
        float fromStair=smoothstep(-5.477,-4.359,q.y)*(1.-smoothstep(-1.877,-.73,q.y));
        direct+=vec3(.062,.083,.102)*fromStair*(.33+.67*day);
      }
      // Diffuse return of the corridor strips across the west stair.
      // The light falls off along the rail, as seen at 659.48 / 660.65.
      float lobby=1.-smoothstep(-5.337,-3.064,q.y);
      if(p.x<0. && q.x>13.568 && q.x<15.999 && q.y> -5.381){
        float weight=smoothstep(-5.381,-5.152,q.y)*lobby;
        if(q.x>13.929 && q.x<15.892 && q.z< -2.237){
          vec3 factor=vec3(.526,.482,.419)*(.751+.422*grain);
          direct+=factor*weight*(1.-smoothstep(-2.694,-2.237,q.z));
        }else if(abs(n.x)>.78){
          direct+=vec3(.118,.123,.128)*lobby*smoothstep(-5.39,-4.943,q.y);
        }
      }
      direct=mix(atLanding,direct,coverage);
    }
    direct+=vec3(.037,.05,.084)*wall;
    if(q.z<1.823){
      float pool=roomSpot((q-vec3(12.58,1.81,.713))*vec3(1.29,1.10,3.13));
      direct+=vec3(.361,.387,.438)*pool*(1.-smoothstep(1.08,1.823,q.z));
    }
    if(q.z>2.1 && c.r>.997 && c.g>.953) return c*1.198;
    if(q.x>15.66 && c.b>c.r+.044 && q.z>2.46){
      float haze=stipple(floor(q.yz*39.));
      vec3 sky=p.x<0.?vec3(1.24,1.22,1.18):vec3(.67,.71,.79);
      return mix(c*vec3(.17,.19,.23),c*sky*(.968+.052*haze),day);
    }
    // Smoothed brown stone coping catches the strip lights. Veins and
    // joints are stable in the building frame while the glint moves.
    if(q.x>13.24 && q.x<14.037 && q.y<-.418 && c.r>c.b+.131 && n.z>.89){
      float wave=sin(18.*(p.x+p.y)+.42*sin(q.y*59.)+.458*sin(q.x*57.));
      float vein=smoothstep(.49,.986,wave+.46*(grain-.5));
      float sky=1.-smoothstep(.04,.67,abs(v_finish.w));
      c*=.993+.125*vein+.092*grain;
      c+=vec3(.462,.448,.425)*sky*(.79+.22*vein);
    }
    if(abs(n.x)>.91 && q.z<3.37 && c.r>.57 && c.g<c.r-.025)
      c*=1.-.103*roomJoint(vec2(q.y*1.55,q.z*.4),.009);
    if(abs(n.z)<.1 && q.z<3.45 && q.y> -5.72) {
      float row=exp(-6.*max(0.,q.z-.3));
      float occlusion=exp(-4.4*min(abs(q.y-1.895),abs(q.y+.615)));
      direct*=1.-.12*occlusion-.114*row;
    }
    if(q.x>13.96 && q.x<15.638 && q.y<-.52 && q.y> -4.15 && q.z>.28 && q.z<2.32 &&
       (n.z>.92 || abs(v_finish.z)>.96)){
      // A dark reveal just under the nosing, and a restrained reflection
      // on the tread, broken across the stone joints.
      float along=p.x>0.?mod((q.y+4.12)/.30083,1.):mod((q.y+4.15)/.30167,1.);
      float height=mod((q.z-.3)/.153846,1.);
      float lift=smoothstep(.74,.98,height);
      if(n.z>.92)direct*=.918+.112*exp(-4.*along);
      else direct*=.904+.118*height-.149*lift;
    }
    return c*direct*(.982+.034*grain);
  }
  float s=abs(mod(p.x+1.76,3.52)-1.76);
  float window=1.-smoothstep(.72,1.46,s);
  float edge=smoothstep(4.9,8.55,q.x);
  float door=smoothstep(-4.6,5.9,q.y)*(1.-edge);
  float halo=lampGlow(q-vec3(1.76,-4.97,5.12))+lampGlow(q-vec3(1.76,5.20,4.89))
            +lampGlow(q-vec3(4.79,-.37,4.86));
  float z=q.z-.3*step(q.y,.04);
  float foot=1.-smoothstep(-.09,.39,z);
  vec2 back=abs(q.xy-vec2(1.76,-5.56));
  vec2 col=min(back,abs(q.xy-vec2(5.28,-.4)));
  col=min(col,abs(q.xy-vec2(5.28,-5.56)));
  float pier=length(max(col-vec2(.44,.45),0.));
  float spill=roomSpot(vec3(q.x*.584,(q.y+2.45)*1.33,(z-.44)*.834));
  float recess=smoothstep(5.65,8.53,q.x)+smoothstep(4.7,7.1,-q.y);
  vec3 light=mix(vec3(.536,.502,.455),vec3(.852,.839,.813),day);
  light+=vec3(.056,.056,.049)*n.z+vec3(.074,.075,.085)*n.y;
  light*=1.-.219*recess-.177*foot;
  light+=vec3(.188,.193,.271)*door*day*(.47+.53*window);
  light+=vec3(1.,.865,.496)*(halo*.462+.17*spill+.044*edge);
  // Narrow windows light the side vestibules. The splayed pockets
  // between levels stay in shadow, even with the gallery lamps on.
  float lower=(1.-smoothstep(3.81,4.17,p.z));
  float bay=smoothstep(4.14,5.35,q.x)*(1.-smoothstep(8.21,10.11,q.x));
  float spots=lampGlow(vec3(q.x-6.88,mod(q.y-.097,1.846)-.923,p.z-(p.y>0.?3.102:3.565)));
  float baffle=smoothstep(3.106,3.634,p.z)*(1.-smoothstep(3.73,4.02,p.z))*
    (1.-smoothstep(2.56,3.1,abs(p.y+2.517)));
  light+=vec3(.23,.183,.061)*bay*lower*(.39+.61*smoothstep(-.6,.42,-p.y));
  light+=vec3(.639,.523,.278)*spots*bay;
  light*=1.-.463*bay*baffle;
  // End bays at the two short granite stairs (1380 90.955 / 114.260).
  // Use the screen, glass recess and soffit themselves as area emitters.
  if(q.x>4.375 && q.x<8.592 && q.y>-.812 && q.y<5.57 && z<3.97){
    bool east=p.x>0.;
    vec3 view=normalize(roomEye()-world);
    float glass=abs(mod(q.x-6.86,.801)-.4005);
    float diffuser=1.-smoothstep(.20,.252,glass);
    if(q.y>5.459 && q.y<5.50 && q.z>1.842 && q.z<2.965 &&
       q.x>6.20 && q.x<8.291 && c.b>c.r+.023){
      // Translucent fabric lets in the sky without losing the slats.
      float shade=smoothstep(.72,.84,c.r);
      return mix(c*vec3(.133,.165,.229),vec3(.681,.742,.863)+
        vec3(.269,.236,.192)*shade,day)*(.96+.063*diffuser);
    }
    if(p.x>8.307 && p.x<8.332 && q.y>1.785 && q.y<4.061 &&
       q.z>1.234 && q.z<2.545){
      float glint=roomSpot((q-vec3(8.326,3.91,2.45))*vec3(1.,2.6,3.7));
      float hill=clamp(1.-abs(view.x),0.,1.);
      return c*vec3(1.08,1.091,1.159)+vec3(.058,.078,.136)*(.36+hill+glint);
    }
    float warm=lampGlow(q-vec3(8.293,east?.24:.425,2.67));
    float rim=1.-smoothstep(.01,.077,abs(q.z-3.09));
    if(q.z>2.421 && q.z<3.102 && c.r>.986 && c.g>.899 && (warm>.58 || rim>.35))
      return vec3(1.2,1.131,.862);
    float falloff=roomSpot((q-vec3(7.276,5.408,2.31))*vec3(.84,1.382,1.88));
    float windowPool=roomSpot((q-vec3(7.279,5.408,1.14))*vec3(.7,.648,.744));
    float screenPool=roomSpot((q-vec3(8.29,2.885,1.876))*vec3(1.18,.84,.782));
    float side=smoothstep(4.51,5.74,q.x);
    float floorLight=side*(.841+.159*day);
    light+=vec3(.698,.589,.252)*warm;
    light+=vec3(.092,.115,.173)*day*(windowPool+1.44*falloff);
    if(q.y>4.652 && q.z<3.08)light*=.92-.127*smoothstep(4.672,5.21,q.y);
    light+=vec3(.066,.096,.17)*screenPool*(east?1.:.5*day);
    light+=vec3(.097,.092,.070)*floorLight;
    // Overcast white reflections on the display surround and counter.
    if(q.x>8.30 && q.x<8.481 && q.z>1.035 && q.z<(east?2.77:2.805) &&
       q.y>(east?1.575:1.605) && q.y<(east?4.274:4.415)){
      float reflectance=.13+.57*pow(max(0.,1.-abs(view.x)),3.);
      vec2 hit=vec2(q.x,q.z)-vec2(abs(view.x),view.z)*(5.453-q.y)/max(.02,-view.y);
      float strip=1.-smoothstep(.187,.314,abs(mod(hit.x-6.855,.801)-.4005));
      strip*=1.-smoothstep(.445,.66,abs(hit.y-2.32));
      strip*=1.-smoothstep(.91,1.13,abs(hit.x-7.26));
      float spec=day*(strip*.34+.16)*reflectance;
      if(east && c.r<.266){
        float shine=roomSpot((q-vec3(8.33,3.623,2.66))*vec3(1.,3.,6.));
        return c*vec3(.734,.765,1.01)+vec3(.668,.819,1.)*spec+.083*shine;
      }
      if(!east && q.x>8.441)
        return c*mix(vec3(.44,.416,.372),vec3(.936,.957,.972),day)+vec3(.683,.806,1.)*spec;
    }
    // Tumbled limestone joints, recesses and contact shadows. Keep these
    // off the glazing and the faces of the two white storage cabinets.
    if((q.y>5.409 && q.z<3.10 && q.x>4.48 && c.r>.58 && abs(n.y)>.822) ||
       (q.x>8.458 && abs(n.x)>.842 && c.r>.613 && abs(n.z)<.15)){
      vec2 uv=vec2(abs(n.y)>.82?q.x:q.y,q.z);
      float joint=roomJoint((uv-vec2(.24,.054))*vec2(1.12,2.2727),.012);
      float patches=stipple(floor(uv*vec2(1.12,2.2727)));
      light*=vec3(.923,.915,.869)*(.981+.071*patches-.085*joint);
      light*=1.-.237*exp(-7.8*max(q.z-.033,0.));
    }
    if(q.x>8.38 && q.z<1.01){
      float reach=1.-smoothstep(1.41,1.65,abs(q.y-2.945));
      light*=1.-.532*reach*exp(-5.62*abs(q.z-.907));
    }
    if(q.z<.329 && n.z>.78){
      float cx=east?6.53:7.99;
      float base=length(max(abs(q.xy-vec2(cx,5.241))-vec2(.442,.18),0.));
      float shoe=length(max(abs(q.xy-vec2(8.21,1.26))-vec2(.186,.175),0.));
      float wall=min(abs(8.468-q.x),abs(5.44-q.y));
      float rail=length(vec2(q.x-8.126,min(abs(q.y-(east?3.74:1.973)),abs(q.y-(east?1.83:.17)))));
      float shadow=.43*exp(-6.61*wall)+.62*exp(-11.3*base)+.532*exp(-8.36*rail);
      light*=1.-min(.78,shadow+(east?.39*exp(-8.*shoe):0.));
      light*=vec3(.942,.926,.88);
      float high=roomSpot(vec3((q.x-6.88)*1.436,mod(q.y+.08,1.866)-.932,0.));
      light+=vec3(.149,.104,.038)*high*side;
    }
    if(q.z>3.239 && q.z<3.72)light*=1.-.443*side;
  }
  // Marble nosings and the two different curbs around the granite ramp.
  if(p.y>.38 && p.y<3.03 && p.z<.73 && p.z>.013){
    bool high=p.x>1.659 && p.x<5.91 && p.y>.75 && p.y<1.088;
    bool low=p.x>2.013 && p.x<6.565 && p.y>2.7 && p.y<2.93;
    bool stepEdge=p.x<1.666 && p.y<1.095 && p.y>.742 && p.z<=.31 && abs(n.y)>.74;
    bool incline=p.x>1.66 && p.x<6.561 && p.y>1.076 && p.y<2.71 && n.z>.91;
    if(high || low || stepEdge || incline){
      vec2 stone=vec2(p.x+abs(n.x)*p.y,p.z+(n.z>.6?p.y:0.));
      float chip=stipple(floor(stone*159.));
      float grain=.868+.172*chip-.159*(1.-smoothstep(.012,.15,chip));
      grain*=.944+.117*stipple(floor((stone+.02)*354.));
      float line=abs(fract((p.x-1.665)/1.047+.5)-.5);
      vec3 polish=vec3(.853,.808,.756);
      float sun=.652+.361*day;
      if(incline){
        float shade=exp(-8.5*min(p.y-1.077,2.71-p.y));
        float sunbeam=exp(-1.13*abs(p.x-3.52));
        polish=vec3(.512,.464,.377)*(.777+.217*grain)*(1.-.278*shade);
        polish+=vec3(.207,.179,.149)*sunbeam*(.71+.29*chip);
        line=min(abs(fract((p.y-1.077)*1.84+.5)-.5),abs(fract((p.x-1.665)*1.84+.5)-.5));
      }else{
        float cap=n.z>.67?1.:0.;
        float rise=high?.0:.30*clamp((p.x-1.665)/4.894,0.,1.);
        polish*=grain*(1.-.283*exp(-14.*max(0.,p.z-rise))-.167*cap);
        if(stepEdge)polish*=.907;
      }
      vec3 v=normalize(roomEye()-world);
      float spec=pow(1.-clamp(abs(dot(n,v)),0.,1.),5.);
      return sun*(polish*(1.-.146*(1.-smoothstep(.001,.004,line)))+vec3(.182,.194,.245)*spec);
    }
  }
  if(p.z>5.42 && p.y< -5.01){
    float gallery=roomSpot(vec3(s*2.24,(p.y+6.1)*2.12,(p.z-7.5)*3.31));
    light*=vec3(.794,.669,.496)+.081*smoothstep(6.81,7.43,p.z);
    light+=vec3(.97,.815,.497)*gallery;
  }
  light*=1.-.16*smoothstep(5.,7.32,p.z)*smoothstep(3.9,5.44,abs(q.y));
  if(q.y>5.28 && q.z>5.02) {
    float pane=abs(s-.676);
    float sky=roomSpot(vec3(pane,0.,q.z-7.21)*2.42);
    light+=vec3(.39,.46,.66)*day*sky;
    if(abs(q.y-5.431)<.015 && q.z>6.16 && c.b>.75)
      return mix(vec3(.10,.13,.19),vec3(.96,.98,1.),day);
  }
  if(p.y>5.303 && p.y<5.43 && q.x<5.11 && q.z<6.9 && id==78. && c.r>.57){
    // Broad warm courses, cooler indirect light at the arched openings.
    float wall=1.-smoothstep(.002,.014,abs(p.y-5.397));
    float joints=roomJoint(vec2(p.x*.82,q.z*1.861),.009);
    float fade=roomSpot(vec3(s,p.y-5.12,q.z-2.572));
    float upper=smoothstep(4.37,5.16,q.z);
    float ceiling=1.-smoothstep(6.27,6.92,q.z);
    vec3 stoneLight=mix(vec3(.717,.641,.481),vec3(.882,.874,.781),day);
    stoneLight+=vec3(.433,.394,.27)*halo+vec3(.11,.115,.123)*day*fade;
    stoneLight*=1.-.113*smoothstep(3.89,5.037,q.z)*(1.-upper);
    light=mix(light,stoneLight,wall*(.91+.09*ceiling));
    c*=1.-.094*joints*wall;
    light*=1.-.231*wall*exp(-6.01*q.z);
  }
  if(abs(q.y-5.447)<.007 && q.z>3.215 && q.z<4.613 && c.b>.83 && s<.90 && q.x<4.5){
    float stripe=smoothstep(3.28,4.52,q.z);
    float glare=day*(.922-.177*stripe);
    return mix(vec3(.121,.141,.188),vec3(1.,1.036,1.064),glare);
  }
  if(q.y>5.301 && q.y<5.321 && q.z>3.035 && q.z<3.203 && s<.089 && c.g>.55)
    return c*1.45;
  // Reflectors and the three elliptical light pools seen from the side
  // at IMG_1380 72.80 s. No gain on the foil or on the glass clamps.
  if(abs(q.y+3.01)<1.06 && q.x<2.24 && z>.002 && z<2.38) {
    vec3 ray=normalize(roomEye()-world);
    float x=abs(mod(p.x+.52,1.04)-.52);
    if(abs(z-.095)<.003 && n.z>.98) {
      vec2 uv=vec2(2.58*x,(q.y+2.793)*2.76);
      float area=1.-smoothstep(.374,1.46,dot(uv,uv));
      float shade=smoothstep(-3.84,-2.46,q.y+.43*ray.y);
      float reflection=roomSpot(vec3(x-.31*abs(ray.x),q.y+3.63-.67*ray.y,0.)*5.5);
      vec2 mirror=p.xy+ray.xy*(z-.991)/max(.07,ray.z);
      float image=1.-smoothstep(2.11,2.23,abs(mirror.x));
      float stripe=image*(1.-smoothstep(.13,.17,abs(mirror.y+3.49)));
      float rail=1.-smoothstep(.03,.098,abs(mirror.y+2.13));
      float foil=image*smoothstep(3.48,3.56,-mirror.y);
      // The lateral face of the vestibule and the two dark end frames
      // are reflected at x = +/-4.78. At the other end of the tray the
      // folded hood obscures the upper part of the virtual image.
      float disp=(4.78+sign(ray.x)*p.x)/max(.025,abs(ray.x));
      vec2 pane=p.yz+disp*vec2(-ray.y,ray.z);
      float frame=1.-smoothstep(.0,.084,min(abs(pane.y-3.06),min(abs(pane.x+2.8),abs(pane.x+5.06))));
      float door=smoothstep(2.76,2.91,-pane.x)*(1.-smoothstep(5.03,5.21,-pane.x))*
        (1.-smoothstep(3.15,3.34,pane.y));
      float sill=1.-smoothstep(.045,.123,abs(pane.y-2.81));
      vec3 mirrorTint=vec3(.265,.249,.231)+vec3(.211,.204,.167)*shade+.22*reflection;
      mirrorTint+=vec3(.104,.103,.085)*day*(.64+.87*door);
      mirrorTint*=1.-.45*frame-.28*sill;
      mirrorTint=mix(mirrorTint,vec3(.17,.159,.146)+.05*sin(mirror.x*8.9),.84*foil);
      mirrorTint*=1.-.60*stripe-.351*rail;
      float edge=1.-smoothstep(.018,.10,abs(q.y+3.97));
      float glint=roomSpot(vec3((x-.27)*14.,(p.y+3.22)*9.,.13));
      return mix(mirrorTint*(1.-.58*edge),vec3(1.,.976,.824),.849*area)+.219*glint;
    }
    float foil=smoothstep(.98,1.05,z)*step(.68,c.r+c.g);
    c*=1.+foil*.077*sin(31.*p.x+1.41*ray.x);
    light*=vec3(.988,1.051,1.13)*(.93+.22*abs(ray.y));
    if(z<.258 && c.r>.167)light+=vec3(.166,.182,.203)*abs(ray.y);
  }
  if(id==78. && p.y>4.382 && p.y<5.405 && p.z>.027 && p.z<2.99 && q.x<4.498){
    // Satin bronze stiles catch a wider and softer reflection than
    // their glazing. Keep it on the two actual moving highlights.
    vec3 view=normalize(roomEye()-world);
    vec3 r=reflect(-view,n);
    float edge=pow(clamp(1.-abs(dot(n,view)),0.,1.),4.);
    float sky=smoothstep(.42,.97,r.y);
    vec3 sheen=vec3(.148,.165,.196)*(.24+.62*edge+.64*sky)*(.44+.56*day);
    if(r.y<-.51 && q.x<1.24){
      vec2 at=p.xz+r.xz*((-2.1-p.y)/r.y);
      float disc=roomSpot(vec3((at.x-floor(at.x/1.04+.5)*1.04)*1.96,(at.y-1.55)*2.1,0.));
      float power=disc*(1.-smoothstep(1.28,2.24,abs(at.x)))*(.265+.766*edge);
      vec3 hue=mix(vec3(.98,.18,.134),vec3(1.,.965,.106),smoothstep(.94,1.61,at.y));
      hue=mix(hue,vec3(.42,1.,.052),smoothstep(1.595,2.08,at.y));
      sheen+=hue*power;
    }
    return c*light+sheen;
  }
  if(q.x<5.68 && p.y<5.28){
    float cavity=smoothstep(3.16,5.47,p.z);
    float deep=smoothstep(1.272,5.23,-p.y);
    light*=1.-vec3(.162,.207,.254)*day*(.37+.63*deep)*(.63+.37*cavity);
    if(p.y< -5.387 && p.z<3.71 && q.x<4.81)light*=vec3(.852,.798,.731);
    float enter=smoothstep(4.08,7.38,roomEye().y-11.505);
    if(n.z<-.67 && p.z>6.82)light*=mix(vec3(1.02,.991,.939),vec3(.737,.665,.552),enter);
    light*=1.-vec3(.087,.104,.134)*day*enter;
    // Two lamps flank the clock. Keep the central
    // opening bright but darken the two ends of the stone band.
    if(abs(p.y+5.15)<.017 && p.z>3.72 && p.z<5.52){
      float seams=roomJoint(vec2((p.x+.62)/1.24,(p.z-3.781)/.829),.009);
      c*=1.-.119*seams;
      light+=vec3(.079,.074,.059)*day*exp(-2.21*s);
    }
  }
  float fleck=stipple(floor(vec2(p.x+p.y,p.z+p.y)*173.));
  c*=1.+.061*(fleck-.5);
  if(id==78. && c.r>.65 && c.b<.94 && abs(n.z)<.32){
    float veins=swell(vec2(p.x+p.y,.12*(p.x-p.y)+p.z*2.3));
    c*=.956+.079*veins;
    c*=vec3(.976,.989,1.054);
    light+=vec3(.106,.119,.147)*day*exp(-1.86*pier);
    light*=1.-.31*exp(-4.43*abs(p.z-3.9))*(1.-step(.3,p.y));
    if(abs(p.x-2.27)<.21 && p.y< -1.57 && p.y> -2.07)light=vec3(.898,.928,.987);
  }
  if(id==79.) {
    vec2 tile=p.xy/.60;
    c*=1.-.154*roomJoint(tile,.011)+.043*(stipple(floor(tile))-.5);
    c*=1.-.32*exp(-4.42*pier);
    c*=vec3(.86,.855,.877);
    c*=1.-.23*exp(-3.1*max(0.,abs(q.y+3.01)-1.04))*step(q.x,1.66);
    vec3 eye=roomEye()-world;
    // Reflected gate openings on the polished floor. Project to the real
    // entry plane and broaden the image with distance from the sill.
    float d=(5.62-p.y)/max(.01,-eye.y);
    vec2 at=vec2(p.x,p.z)+d*vec2(-eye.x,eye.z);
    float blur=.34+.31*d;
    float arch=abs(mod(at.x+1.76,3.52)-1.76);
    float w=(1.-smoothstep(.68,1.+blur,arch))*(1.-smoothstep(4.58,5.38+blur,abs(at.x)))
            *(1.-smoothstep(3.43,4.79+blur,at.y))*step(.02,-eye.y)*step(0.,d);
    float unlit=exp(-6.83*max(0.,p.y-2.91))*(1.-smoothstep(6.48,6.73,p.x))*smoothstep(1.97,2.08,p.x)*
      smoothstep(2.77,2.919,p.y);
    light*=1.-.374*unlit;
    light+=vec3(.294,.34,.386)*day*w;
    light+=vec3(.354,.342,.321)*spill;
    float fr=(-2.10-p.y)/min(-.03,-eye.y);
    vec2 footprint=p.xz+fr*vec2(-eye.x,eye.z);
    float reach=1.-smoothstep(1.21,2.05,abs(footprint.x));
    float reflection=step(0.,fr)*step(.02,eye.y)*reach*(1.-smoothstep(1.87,3.39,footprint.y));
    float band=1.-smoothstep(.12,.677,abs(fract(footprint.x+.5)-.5));
    light+=vec3(.443,.504,.64)*reflection*(.54+.46*band);
    light+=vec3(.245,.201,.092)*bay*exp(-.375*abs(p.y+3.11));
    float leg=min(abs(q.x-2.96),abs(q.x-.987));
    float shoe=length(vec2(leg,p.y+1.12));
    light*=1.-.49*exp(-8.23*shoe);
    float label=length(max(abs(p.xy-vec2(2.27,-1.846))-vec2(.188,.136),0.));
    light*=1.-.5*exp(-8.74*label);
  }
  vec3 finish=c*light+vec3(.081,.053,.021)*halo;
  if(id==79. && n.z>.9 && q.z>.297 && q.z<.317 && q.x>4.64 &&
     q.x<11.165 && p.y<.985 && p.y> -5.408){
    float height=smoothstep(-5.411,-4.754,q.y)*(1.-smoothstep(-1.277,.978,q.y));
    float lateral=smoothstep(4.64,5.85,q.x)*(1.-smoothstep(11.039,11.165,q.x));
    vec3 stone=screenLight(c,p,n,day,id);
    return mix(finish,stone,height*lateral);
  }
  return finish;
}
#endif
#ifdef HALL_LIGHT
// The foyer opens along the zigzag south gallery. In 0668, daylight
// scatters through the pressed glass, with low green silhouettes on the
// outside and a narrow reflected strip on the polished stone below.
vec3 lobbyLight(vec3 c,vec3 p,vec3 n) {
  float day=1.-u_night.x;
  float z=p.z-34.35;
  float x=p.x,y=p.y;
  bool north=x<1.46 && y>130.;
  vec3 eye=roomEye()-p;
  vec3 ray=normalize(eye);
  bool pane=c.b>.99 && c.r<.01;
  float scr=abs(mod(x+25.60+.37614,.75227)-.37614);
  float east=exp(-max(0.,7.15-x)*.43)*smoothstep(120.65,123.76,y)*(1.-smoothstep(129.42,133.,y));
  float sun=exp(-.45*max(0.,y-109.05));
  float south=sun*(1.-smoothstep(110.62,111.51,y)*(1.-smoothstep(.43,1.76,x)));
  if(pane){
    if(x>7.62 && y>122.){
      // View from the entrance deck. The last bays are in front of the
      // cloakroom. The eave and the opposite tree line darken the glass.
      float bay=floor((y-123.10)*1.72828);
      vec2 uv=vec2(y,z)-ray.yz*1.36;
      float canopy=swell(uv*vec2(.63,1.08))+.24*swell(uv*2.49);
      float cloud=smoothstep(.47,.90,canopy+.08*ray.z);
      float veil=1.-smoothstep(129.80,130.23,y);
      float cap=.72+.28*(1.-smoothstep(5.12,5.73,z));
      float band=smoothstep(2.67,2.87,z)*(1.-smoothstep(3.27,3.65,z));
      float sheen=.88+.125*stipple(vec2(bay,1.))+.022*stipple(floor(uv*87.));
      vec3 sky=mix(vec3(.603,.664,.747),vec3(.34,.391,.45),cloud);
      vec3 glass=mix(sky,vec3(.66,.72,.777),.24*veil+.55*band*veil);
      glass*=.704+.296*veil;
      vec3 evening=mix(vec3(.103,.139,.183),vec3(.57,.465,.318),.76*veil);
      return mix(evening,glass,day)*cap*sheen;
    }
    if(x>7. && y>122.){
      float diffuse=.88+.08*swell(vec2(y,z)*2.)+.05*stipple(floor(vec2(y,z)*108.));
      return mix(vec3(.124,.164,.189),vec3(.931,.987,1.03),day)*diffuse;
    }
    float tree=x-.57*ray.x;
    vec2 uv=vec2(tree,z-.42*ray.z);
    float coarse=swell(uv*vec2(.791,1.17));
    float leaf=swell(uv*vec2(5.03,4.15));
    float etch=stipple(floor(vec2(x,z)*231.));
    float grove=1.-smoothstep(1.58,3.65,z-.50*ray.z+.64*(coarse-.44)+.091*(leaf-.5));
    float shade=1.-.24*smoothstep(5.,5.91,z)-.25*(1.-smoothstep(0.,.137,scr));
    float rough=.953+.087*etch;
    float crown=smoothstep(.61,1.51,z-.34*ray.z+.487*(leaf-.5)-.269*cos(tree*4.6));
    vec3 trees=mix(vec3(.171,.192,.141),vec3(.419,.505,.287),.847*coarse+.153*leaf);
    float shrub=1.-smoothstep(.08,1.37,abs(tree-2.37)+.28*leaf);
    trees*=(.95+.107*leaf)*(.818+.196*crown-.6*shrub*(1.-crown));
    float weave=.021*(1.-smoothstep(1.19,1.22,z))*sin(346.*x+162.*z)*sin(192.*x-332.*z);
    vec3 sky=mix(vec3(.926,.949,.934),vec3(1.048,1.059,1.08),smoothstep(1.,4.23,z));
    vec3 daylight=mix(sky,trees,grove);
    vec3 night=mix(vec3(.132,.156,.179),vec3(.058,.079,.094),grove);
    return (mix(night,daylight,day)*(rough+weave))*shade+.043*(1.-abs(ray.y));
  }
  float edge=1.-smoothstep(.018,.37,z);
  float foot=abs(x-5.);
  float pier=min(abs(y-110.67),min(abs(y-118.56),abs(y-122.64)));
  float occl=length(max(vec2(foot,pier)-vec2(.21,.359),vec2(0.)));
  float turn=abs(mod((north?x+.8:y-113.90)+1.9,3.8)-1.9);
  float lane=north?y-132.44:x-3.46;
  float lh=north?2.956:3.986;
  float uplight=lampGlow(vec3(turn,lane,z-lh));
  float down=roomSpot(vec3(turn,lane,z-lh+.44)*vec3(.815,.824,.344));
  float bulbs=north?1.:smoothstep(110.8,113.85,y);
  vec3 direct=vec3(.591,.556,.517)*(.817+.183*day);
  direct+=vec3(.327,.389,.458)*day*(.332+south*(1.-.47*n.y)+east*(1.+.55*n.x));
  // Backlit surfaces facing the lobby are much darker than the reveal.
  // The daylight on the narrow return faces remains visible from outside.
  float backlight=smoothstep(.57,.93,ray.y)*(1.-smoothstep(111.34,115.15,y));
  direct*=1.-day*(.34+.42*max(0.,n.y))*backlight;
  direct*=1.-.20*exp(-1.7*abs(y-110.44))*(1.-smoothstep(1.3,1.94,x));
  direct+=vec3(.54,.444,.308)*bulbs*(.83*uplight+.366*down);
  if(north)direct+=vec3(.245,.296,.347)*day*exp(-.78*max(0.,133.8-y));
  float polar=1.+n.z*.143-.074*n.x+.028*n.y;
  direct*=polar*(1.-.241*edge);
  if(z>lh-.077 && z<lh+.11 && abs(lane)<.142 && turn<.125 && c.r>.76)return vec3(.998,.972,.853);
  if(abs(z)<.008 && n.z>.8){
    float gain=stipple(floor(p.xy*225.));
    float joint=roomJoint(p.xy/.91,.007);
    c*=.898+.145*gain-.153*joint+.043*(stipple(floor(p.xy/.91))-.5);
    float a=(y-108.811)/max(.01,eye.y);
    float u=x-eye.x*a+.068*(swell(p.xy*2.84)-.5)+.032*(gain-.5);
    float dist=a*eye.z;
    float slat=abs(mod(u+25.60+.37614,.75227)-.37614);
    float blur=.067+.044*max(0.,dist);
    float frame=smoothstep(.025,.15+blur,slat);
    float reflected=(1.-smoothstep(4.44,6.02,dist))*step(.01,eye.y)*step(.0,a)
      *smoothstep(-25.57,-25.,u)*(1.-smoothstep(7.11,7.37,u));
    reflected*=1.-(1.-smoothstep(1.16,1.73,x))*smoothstep(110.23,110.73,y);
    float axis=(7.13-x)/max(.01,-eye.x);
    float t=y-eye.y*axis;
    float band=smoothstep(124.08,124.73,t)*(1.-smoothstep(130.08,131.,t))*
      (1.-smoothstep(2.17,3.07,axis*eye.z))*step(.0,axis)*step(.04,-eye.x);
    float postCross=(y-110.67)/max(.01,eye.y);
    float post=1.-smoothstep(.096,.453,abs(x-eye.x*postCross-5.));
    reflected*=1.-.93*post*step(0.,postCross);
    float scatter=.37+.63*smoothstep(.044,.385,ray.z);
    float frostLight=.146+.96*smoothstep(.012,1.4,dist)*(.49+.7*smoothstep(-.55,1.78,3.18-u));
    float wear=.78+.32*swell(vec2(x*4.,y*11.))+.113*(gain-.5);
    direct+=day*vec3(.802,.941,1.05)*(.68*band+
      scatter*reflected*(.13+1.164*frame)*frostLight*wear);
    direct*=1.-.53*exp(-4.43*occl);
    float wall=min(abs(x-1.62),abs(x-7.17));
    direct*=1.-.286*exp(-6.87*wall)*smoothstep(110.38,110.78,y);
    direct*=1.-.284*exp(-8.02*abs(y-110.35))*(1.-step(1.65,x));
  } else if(c.r>.38 && c.r<.426 && c.g>.30 && c.g<.35 && c.b<.29) {
    vec2 tile=vec2((abs(n.x)>.62?y:x)/.226,z/.121);
    tile.x+=.5*mod(floor(tile.y),2.);
    float brick=stipple(floor(tile));
    c=mix(vec3(.288,.188,.133),vec3(.505,.348,.237),brick);
    c=mix(c,vec3(.168,.154,.135),roomJoint(tile,.043));
  } else if(abs(x-1.617)<.007 && y>110.7 && y<112.597 && z>2.78 && z<4.57) {
    float natural=swell(vec2(y*3.+z,z*9.43));
    float cut=stipple(floor(vec2(y,z)*91.));
    c+=vec3(.15,.164,.13)*natural*(.82+.38*cut)+vec3(.136,.159,.159)*max(0.,ray.y);
  } else if(z>.15 && c.r>.60){
    c*=.967+.057*stipple(floor(vec2(x+y,z+x)*179.));
    if(abs(x-7.2)<.05 && y<122.92){
      vec2 lines=vec2(y/2.4,z/.16);
      c*=.93+.066*stipple(floor(lines))-.135*roomJoint(lines,.011);
    }
  }
  if(x>4.39 && y>130.085 && z>.04){
    float inside=smoothstep(130.22,130.62,y)*smoothstep(4.614,4.665,x);
    float timber=(1.-smoothstep(.84,.913,z))*(1.-step(130.221,y));
    float boxLight=roomSpot(vec3((x-5.80)*.65,(y-132.)*.65,(z-2.51)*1.33));
    direct+=vec3(.324,.331,.327)*inside*(.50+.596*boxLight);
    direct*=1.-.18*inside*exp(-11.4*abs(x-6.714));
    if(y>132.723 && z<2.49 && x<6.752){
      float edge=min(abs(x-4.672),min(abs(x-5.644),abs(x-6.714)));
      float horiz=abs(mod(z-.907+.2405,.481)-.2405);
      float recess=smoothstep(132.754,132.964,y);
      float shelf=smoothstep(.77,.94,z)*(1.-smoothstep(2.342,2.47,z));
      direct*=1.-.19*recess*exp(-12.*edge)-.174*recess*exp(-10.*horiz)*shelf;
      float back=1.-smoothstep(1.77,2.11,z);
      direct*=1.-.076*recess*back;
      if(y>132.987){
        vec2 tile=vec2((x-4.63)/.243,(z-.899)/.135);
        direct*=1.-.026*roomJoint(tile,.014)-.035*exp(-2.2*abs(z-1.411));
      }
      if(c.r>c.g+.08){
        float grain=swell(vec2(z*113.+67.*x,y*7.))-.4;
        c*=mix(vec3(.946,1.013,1.098),vec3(1.131,1.179,1.288),step(.66,abs(n.x)))*(1.+.167*grain);
      }
    }
    if(x>6.818 && y>130.302 && y<132.36 && z>.956 && z<2.726){
      // Enamel and the recessed monitor in the two views on p.31.
      float end=min(abs(y-130.605),min(abs(y-131.119),
                min(abs(y-131.702),abs(y-132.23))));
      float face=smoothstep(.45,.971,abs(n.x));
      float plane=min(abs(x-7.031),min(abs(x-7.049),abs(x-7.039)));
      float frame=1.-smoothstep(.006,.021,plane);
      float spill=roomSpot(vec3((y-130.708)*3.15,(z-1.703)*3.93,.26));
      float wear=stipple(floor(vec2(x+y,z)*381.));
      float centre=(1.-smoothstep(131.12,131.53,y));
      float wash=smoothstep(1.418,1.87,z);
      float shade=(.582+.072*face+.125*spill+.012*wear)*(.789+.088*wash);
      shade*=.91+.095*centre+.048*exp(-5.*abs(y-130.788));
      float falloff=smoothstep(.96,1.175,z)*(1.-smoothstep(132.18,132.36,y));
      // The controls face the hatch. Keep the wall and its contact
      // shadows separate from the much warmer enamel of the cases.
      float surface=1.-smoothstep(7.101,7.114,x);
      float amber=roomSpot(vec3((y-130.677)*3.12,(z-1.856)*3.83,.18));
      float pipes=smoothstep(1.894,1.934,z)*smoothstep(131.108,131.172,y);
      float low=1.-smoothstep(1.40,1.628,z);
      float wire=surface*max(pipes,step(2.124,z));
      float stock=surface*(1.-wire);
      float warm=.988+surface*.047+stock*(.147*amber+.214*low)
                  +stock*.111*smoothstep(131.43,131.74,y);
      warm-=stock*.164*low*(1.-smoothstep(131.01,131.26,y));
      vec3 tone=vec3(.993,.988,.981)+vec3(.022,.007,.014)*stock;
      tone*=mix(vec3(1.),vec3(.91,.86,.834),wire);
      direct*=mix(vec3(1.),tone*shade*warm,falloff);
      direct*=1.-.238*frame*exp(-85.*end);
      if(x>7.108){
        float edge=min(abs(z-2.138),abs(z-1.428));
        float wall=1.-smoothstep(130.53,130.69,y);
        float paper=wall*(1.-smoothstep(7.119,7.124,x));
        direct*=1.-.24*exp(-19.*edge)*(1.-smoothstep(131.06,131.27,y))*(1.-wall);
        direct*=1.+falloff*(.203+.293*wall+.057*wash);
        if(z>1.871 && y<131.437 && y>131.084){
          float jump=.047*smoothstep(1.925,2.133,z);
          float conduit=abs(mod(y+jump-131.145+.032,.0657)-.032);
          direct*=1.-.292*exp(-65.*conduit);
        }
        vec2 uv=vec2(y-130.426,z-1.674);
        float sheen=roomSpot(vec3((uv+.14*ray.yz)*vec2(17.,28.),.07));
        c+=paper*(.025+.274*sheen)*vec3(.94,.968,.992);
      }
      if(x<7.036 && x>7.022 && abs(y-130.85)<.105 && abs(z-1.925)<.085){
        vec2 uv=vec2(y-130.85,z-1.925)*vec2(11.24,14.8);
        float lens=1.-smoothstep(.76,.92,length(uv*vec2(.81,.92)));
        float lensLight=roomSpot(vec3(uv+.56*ray.yz,.062));
        float black=1.-.369*lens;
        return c*direct*black*(1.13+.139*lensLight)+vec3(.015,.008,.002)*day*lens*lensLight;
      }
      float metal=clamp(dot(reflect(-ray,n),normalize(vec3(-1.,-.25,.73))),0.,1.);
      c+=vec3(.049,.048,.046)*pow(metal,14.)+.003*wear;
    }
    if(y<130.25 && y>130.159 && x<7.151 && (z>2.14 || x>6.952)){
      vec2 brick=vec2((x-4.51)/.224,(z-2.14)/.098);
      brick.x+=.5*mod(floor(brick.y),2.);
      vec3 clay=vec3(.727,.45,.269)*(.88+.17*stipple(floor(brick)));
      c=mix(clay,vec3(.701,.677,.63),roomJoint(brick,.028));
    }
    if(y<130.58 && z>.937 && z<2.143){
      float mote=stipple(floor(vec2(x+y,z)*276.))-.5;
      if(z>2.089 && y<130.49 && x<6.949){
        float grain=swell(vec2(x*16.,z*5.))-.5;
        c*=vec3(1.149,1.176,1.187)*(1.+.297*mote+grain*.363);
      }else if((x>6.847 && y<130.324 || x<4.673) && c.g<.32)
        c*=vec3(.784,.755,.812)+.147*mote;
    }
    if(timber>0.) {
      float wood=swell(vec2(x*39.,z*2.31))-.5;
      float grain=swell(vec2(x*185.,z*2.98))-.43;
      c*=vec3(1.235,1.209,1.062)*(1.+.213*wood+.146*grain);
      c=mix(c,vec3(.774,.525,.202)+wood*.17,.42*step(130.176,y));
    }
    if(y<130.585 && z>.878 && z<.945 && c.r<.38){
      c*=.588+.159*stipple(floor(p.xy*170.));
      direct*=1.-.671*exp(-12.13*length(p.xy-vec2(6.655,130.435)));
      c+=vec3(.15,.126,.121)*max(0.,n.z)*pow(clamp(1.-ray.z,0.,1.),3.);
    }
  }
  vec3 rgb=c*direct;
  return min(rgb,vec3(.79))+.207*(1.-exp(-4.75*max(rgb-vec3(.79),vec3(0.))));
}

#endif
#ifdef STUDY_LIGHT
// B66. Preserve the scene behind the glass. The white sky is much
// brighter than the north gallery when seen from the return desk.
vec4 diningGlass(vec3 p){
  vec3 eye=roomEye();
  float facing=abs(normalize(eye-p).x);
  float sky=smoothstep(30.89,33.56,p.z);
  float indoors=smoothstep(-30.928,-30.711,eye.x);
  float day=1.-u_night.x;
  float grazing=(1.-facing)*(1.-facing);
  float opacity=mix(.25+.184*grazing,.237+.146*sky+.127*grazing,indoors)*(.29+.71*day);
  vec3 tone=mix(vec3(.393,.419,.435),vec3(1.,.987,.963),day);
  tone=mix(tone,vec3(.167,.189,.21),.959*(1.-indoors));
  return vec4(tone*opacity,opacity);
}

// Suspended fixtures on the M-B101 / M-B104 / M-B107 grid. Re-use
// their actual positions for the ceiling wash, glare and floor highlight.
vec2 lectureCell(vec2 q,bool largeRoom,bool endRoom){
  float dx=(q.x-37.93)*(endRoom?-1.:1.)-(largeRoom?.158:.067);
  float dy=largeRoom?q.y+39.916:(endRoom?-q.y-20.349:q.y+50.816);
  return vec2(dx/(largeRoom?1.054:1.066),dy/(largeRoom?1.281:1.102));
}
float lectureBulb(vec2 cell,bool largeRoom,vec2 taper){
  if(!largeRoom && cell.y<.5 && abs(cell.x)<3.)return 0.;
  vec2 delta=fract(cell+vec2(0.,.5))-.5;
  float ends=1.-smoothstep(3.72,4.34,abs(cell.x));
  float stop=largeRoom?7.:5.;
  float row=smoothstep(-.57,-.18,cell.y)*(1.-smoothstep(stop+.2,stop+.62,cell.y));
  return roomSpot(vec3(delta*taper,0.))*ends*row;
}

vec3 studyLight(vec3 c,vec3 p,vec3 n,float id) {
  bool meal=id==81.;
  vec3 scatter=vec3(0.);
  float h=p.z-(meal?30.60:29.75);
  float day=1.-u_night.x;
  float side=meal?smoothstep(25.,30.84,-p.x):smoothstep(3.1,6.2,abs(p.x-37.9));
  float lit=.713+.135*n.z+.078*n.y-.086*n.x;
  lit*=.755+.245*smoothstep(.0,.735,h);
  vec3 light=vec3(1.,.945,.876)*lit*(.84+.16*day);
  light+=vec3(.213,.251,.287)*day*(.45+side);
  if(!meal){
    // Use the board, lamp and desk planes of the three lecture rooms.
    float d=min(abs(p.y+51.925),min(abs(p.y+41.077),abs(p.y+19.24)));
    float beam=exp(-d*1.17)*smoothstep(.72,2.94,h);
    float front=1.-smoothstep(2.21,4.51,abs(p.x-37.93));
    light+=vec3(.285,.319,.326)*beam*front;
    bool largeRoom=p.y< -29.93 && p.y> -41.077;
    bool endRoom=p.y> -28.;
    light*=vec3(.921,.958,1.053);
    float wallGain=largeRoom?.924:endRoom?1.056:1.041;
    float edge=abs(p.x-37.93);
    if(largeRoom)light*=.905;
    if(h<1.29){
      float foot=1.-smoothstep(.04,.677,h);
      float apron=(1.-smoothstep(.194,.763,h))*(1.-smoothstep(.74,1.91,d));
      light*=1.-.221*foot-.147*apron;
    }
    if(h>2.11 && edge>4.9){
      float darkBay=smoothstep(4.90,5.94,edge)*smoothstep(2.1,3.8,h);
      light*=1.-.297*darkBay;
    }
    if(d<.34 && abs(n.y)>.8 && h<3.83){
      light*=wallGain;
      float wall=1.-smoothstep(.137,.178,d);
      float panel=smoothstep(.041,.123,c.g-c.r);
      float chalk=panel*(1.-smoothstep(.325,.495,c.g));
      // Broad grazing spill under the suspended battens. Exclude
      // the silver channels from the green and chalk variation.
      vec2 face=vec2(p.x,h);
      float grain=swell(face*vec2(3.4,5.6))-.5;
      float broad=swell(face*vec2(1.62,1.98))-.5;
      float shade=smoothstep(.019,.311,abs(h-.747));
      float axis=(p.x-37.93)*(endRoom?-1.:1.);
      float screenShadow=roomSpot(vec3((axis-1.927)*.816,(h-2.615-.066*axis)*5.4,0.));
      float box=roomSpot(vec3((abs(axis)-2.823)*5.42,(h-2.608)*6.1,0.));
      float corners=smoothstep(2.07,5.401,edge);
      float topShade=smoothstep(3.02,4.20,h);
      light*=(1.-.26*wall*front*(1.-shade))*(1.-.425*screenShadow-.181*box);
      light*=1.-.17*corners-.26*topShade;
      if(wall>.5){
        c*=.979+.057*broad;
        light*=.943;
      }
      if(edge>5.307)c*=.983+grain*.14+.082*swell(face*46.1);
      light+=vec3(.15,.17,.185)*front*roomSpot(vec3((h-2.863)*2.58,0.,0.));
      float cone=roomSpot(vec3((h-2.114)*1.315,(p.x-38.2)*.392,0.));
      c*=1.+panel*grain*.026+chalk*(broad*.116+grain*.092-.15);
      light+=chalk*vec3(.15,.163,.179)*cone;
      if(endRoom) {
        // A wiped board in the 101 sheet; leave the other rooms clear.
        float chalkHaze=swell(face*vec2(4.86,9.39))-.5;
        c+=vec3(.076,.074,.084)*chalk*(1.06+broad*.441+grain*.21+chalkHaze*.246);
      }
      if(largeRoom)c*=1.-chalk*.209;
      if(!largeRoom)light+=vec3(.095,.11,.12)*chalk*cone*day;
    }
    if(h>.32 && h<.82 && abs(n.z)<.65){
      float stripe=smoothstep(.46,.791,h);
      light*=.739+.249*stripe;
    }
    if(h>.682 && h<.744 && n.z>.81){
      float vein=sin(166.*p.y+.87*sin(3.8*p.x)+.28*sin(39.*p.y));
      c*=.967+.009*vein+.052*swell(p.xy*vec2(.56,23.6));
      light+=day*vec3(.048,.063,.079)*side;
    }
    if(h>4.138 && n.z<-.8){
      vec2 form=p.xy/vec2(1.856,.914);
      float grain=stipple(floor(p.xy*62.));
      float pores=swell(p.xy*8.55)*.4+swell(p.xy*1.913)*.6;
      c=vec3(.654,.663,.698)*(.871+.086*grain+.14*pores-.12*roomJoint(form,.006));
      vec2 track=lectureCell(p.xy,largeRoom,endRoom);
      float bulb=lectureBulb(track,largeRoom,vec2(4.));
      light+=vec3(.033,.038,.053)+bulb*vec3(.274,.302,.39);
      if(largeRoom)light*=.714;
    }
    if(h>3.269 && c.g>.882 && h<3.573 && c.b>.79)light+=vec3(.202,.229,.255);
    if(h>3.38){
      // The ray reaches the emitter only if the visible surface is
      // beyond it. This keeps desks and projecting beams in silhouette.
      vec3 eye=roomEye();
      float plane=29.75+(largeRoom?3.462:3.411);
      if(eye.z<plane-.11 && p.z>plane){
        vec2 spot=mix(eye.xy,p.xy,(plane-eye.z)/(p.z-eye.z));
        vec2 cell=lectureCell(spot,largeRoom,endRoom);
        float core=lectureBulb(cell,largeRoom,vec2(18.));
        float halo=lectureBulb(cell,largeRoom,vec2(6.9));
        scatter=vec3(.81,.867,1.)*(.616*core+.138*halo);
      }
    }
    if(abs(h)<.011 && n.z>.82){
      // Blue-grey vinyl in the sheets. Restrict the highlight to the
      // glass on the long walls and the reflected pendant grid.
      vec3 eye=roomEye()-p;
      float wall=(eye.x>0.?31.966:43.9);
      float hit=(p.x-wall)/(abs(eye.x)>.001?eye.x:.001);
      float z=hit*eye.z,t=p.y-hit*eye.y;
      float pane=smoothstep(.18,.64,z)*(1.-smoothstep(2.17,3.3,z))*
        smoothstep(-52.04,-51.47,t)*(1.-smoothstep(-20.,-19.12,t));
      vec2 r=p.xy-eye.xy*3.45/max(.39,eye.z);
      vec2 cell=lectureCell(r,largeRoom,endRoom);
      float lamp=lectureBulb(cell,largeRoom,vec2(6.32,3.6));
      float grain=.647+.44*swell(p.xy*19.3);
      c=vec3(.216,.231,.306)*(.976+.051*grain-.136*roomJoint(p.xy/.451,.006));
      scatter=grain*(vec3(.039,.051,.078)+lamp*vec3(.107,.126,.154));
      light+=grain*(lamp*vec3(.827,.886,1.091)+day*pane*vec3(.262,.332,.466));
    }
  } else {
    float bay=abs(mod(p.y+31.51,4.02)-2.01);
    float pane=(1.-smoothstep(1.31,1.887,bay))*smoothstep(-35.3,-33.65,p.y);
    float band=exp(-.81*bay*bay);
    float inner=1.-smoothstep(25.39,25.89,-p.x);
    float ridge=roomSpot(vec3(p.x+21.81,bay*.62,(h-2.38)*.68));
    float south=1.-smoothstep(-34.39,-31.31,p.y);
    light+=vec3(.055,.078,.091)*day*pane*side;
    light+=vec3(.136,.124,.106)*(inner+south*.45)*(.75+.71*ridge);
    float front=1.-smoothstep(1.47,3.86,abs(p.y+29.50));
    light+=vec3(.145,.152,.159)*inner*front;
    light*=vec3(.921,.933,.934)*(.94+.087*band);
    if(h>.27 && h<1.08)light*=.827+.184*smoothstep(.36,.782,h);
    // Reflect the long window on the pale worktops and steel edges.
    vec3 eye=roomEye()-p;
    if(h>.085 && h<2.15){
      float metal=(1.-smoothstep(.039,.093,abs(c.b-c.r)))*smoothstep(.345,.724,c.g);
      vec3 ref=reflect(normalize(-eye),n);
      float sheen=smoothstep(.667,.998,abs(ref.x))+.64*pow(max(ref.z,0.),11.);
      light+=vec3(.262,.268,.249)*metal*sheen*(.44+day*.56)*(.37+.63*band);
      float steel=metal*(1.-smoothstep(.03,.088,abs(c.b-.669)))*(1.-smoothstep(.02,.16,abs(n.z)));
      light+=steel*vec3(.346,.384,.413)*smoothstep(.74,.945,abs(ref.y));
      if(p.x< -29.84 && p.y> -32.01 && p.y< -30.81 && h>.837 && h<1.834)
        light+=vec3(.254,.286,.331)*smoothstep(.29,.64,n.x);
    }
    if(abs(h)<.008 && n.z>.8){
      vec2 tiles=(p.xy+vec2(30.68,29.50))/.456;
      float joint=roomJoint(tiles,.008);
      float tone=stipple(floor(tiles));
      float grain=swell(tiles*3.87)*.352+swell(tiles*17.64)*.41+swell(tiles*44.1)*.238;
      c=vec3(.758,.633,.482)*(.887+.064*tone+.158*grain-.236*joint);
      light*=1.027+.127*inner;
      // Intersect the reflected ray with the real west wall. Respect
      // the fanlights, the wall between bays and the two fixed leaves.
      float hit=(p.x+30.68)/max(.08,eye.x);
      float t=p.y-eye.y*hit,z=hit*eye.z;
      float x=abs(mod(t+31.51,4.02)-2.01);
      float crown=length(vec2(x,max(0.,z-2.17)));
      float portal=(1.-smoothstep(1.019,1.872,crown))*smoothstep(.24,.87,z)
        *smoothstep(-35.61,-33.87,t)*(1.-smoothstep(-11.89,-10.53,t));
      float screen=1.-.36*smoothstep(.1,.48,abs(mod(t+29.50+.2517,.5033)-.2517));
      float shine=(.56+.37*grain+.18*tone)*(1.-.57*joint);
      light+=vec3(.39,.525,.657)*day*portal*screen*shine*step(.09,eye.x)*(.91-inner*.518);
      // Broken window spill and paired fluorescent strips on polished tiles.
      vec2 lamp=p.xy-eye.xy*mix(3.54,2.98,inner)/max(.32,eye.z);
      float dx=mix(abs(abs(lamp.x+28.06)-1.51),abs(lamp.x+21.81),inner);
      float dt=abs(mod(lamp.y+31.51,4.02)-2.01);
      float halo=roomSpot(vec3(dx*2.48,dt*1.32,0.));
      light+=vec3(.236,.248,.255)*shine*halo;
      float streak=roomSpot(vec3(dx*11.39,dt*2.9,0.));
      light+=vec3(.534,.649,.793)*shine*streak;
      float lane=roomSpot(vec3((p.y+29.5)*1.483,0.,0.));
      light+=vec3(.205,.259,.291)*shine*lane*front*day;
      light+=vec3(.155,.169,.177)*day*side*pane*(.76+grain*.55);
    }
  }
  if(c.b>.688 && c.g>.775 && h>2.71)light+=vec3(.19);
  vec3 litColor=c*light+scatter;
  // Roll off window highlights; retain the arch and chrome silhouettes.
  return min(litColor,vec3(.78))+.214*(1.-exp(-4.67*max(litColor-vec3(.78),vec3(0.))));
}
#endif
`;
