// Surveyed slabs and decks sit above the terrain raster. Reuse its exact
// projectors on the sparse subset of the campus covered by these meshes.
// The first tile holds a 64x64 page table, the other 255 store coverage.
// Each 16 m tile includes a two-texel gutter to filter across seams.
import { LECTURE_STREET } from "./campus3dSouthLectureMaterials.js";
import { GATE_PAVING } from "./campus3dIshikawadaiSevenPaving.js";
import { RESIDENCE_STREET } from "./campus3dIshikawadaiResidenceMaterials.js";
import { toXY } from "./campusCoordinates.js";
import { PATIO_LIGHT } from "./campus3dTakiPatioFinish.js";

const SIDE=16, HALF=32, EDGE=2;

// Clip the footprint to a horizontal atlas row. A long driveway can
// occupy a dozen rows but only one or two cells on each of them.
// Keep the entire interval between the outer edges, including holes
// and the interior of large slabs. Bridge centre lines need their width.
function rowExtent(points,low,high,margin) {
  low-=margin;
  high+=margin;
  let left=Infinity,right=-Infinity;
  function keep(x) {
    left=Math.min(left,x);
    right=Math.max(right,x);
  }
  let [a,b]=points[points.length-1];
  for(const [x,y] of points) {
    if(y>=low && y<=high)keep(x);
    if((b<low && y>low) || (y<low && b>low)) keep(a+(x-a)*(low-b)/(y-b));
    if((b<high && y>high) || (y<high && b>high)) keep(a+(x-a)*(high-b)/(y-b));
    a=x;b=y;
  }
  return [left-margin,right+margin];
}

export function pavingCoverage(features) {
  const boxes=[];
  for (const f of features) {
    if(!f.paving || f.terrainOnly || !(f.grade || f.stoneLip || f.pavingHost || f.boards || f.type==="bridge"))continue;
    if (!f.coords?.length) continue;
    const margin=f.type==="bridge" ? (f.width||1)*.5 : 0;
    let l=Infinity,b=Infinity,r=-Infinity,t=-Infinity;
    const points=f.coords.map(toXY);
    for(const [x,y] of points) {
      l=Math.min(l,x-margin); b=Math.min(b,y-margin);
      r=Math.max(r,x+margin); t=Math.max(t,y+margin);
    }
    if(Number.isFinite(l+b+r+t))boxes.push([l,b,r,t,points,margin]);
  }
  // The Ishikawadai approach reaches past -512 m. Slide the page table
  // before reducing resolution everywhere, including the wood deck.
  let left=0,bottom=0,right=0,top=0;
  for(const [l,b,r,t] of boxes) {
    left=Math.min(left,l);bottom=Math.min(bottom,b);
    right=Math.max(right,r);top=Math.max(top,t);
  }
  const width=HALF*2;
  const start=Math.max(16,Math.ceil(Math.max(right-left,top-bottom)/width));
  for(let span=start;;span++) {
    const offset=(low,high)=>Math.max(-Math.floor(low/span),
      Math.min(HALF,width-1-Math.floor(high/span)));
    const x0=offset(left,right), y0=offset(bottom,top);
    if(Math.floor(right/span)+x0>=width || Math.floor(top/span)+y0>=width)continue;
    const pages=new Map();
    for(const [l,b,r,t,points,margin] of boxes) {
      const first=Math.floor(b/span),last=Math.floor(t/span);
      const narrow=first===last || Math.floor(l/span)===Math.floor(r/span);
      for(let j=first;j<=last;j++){
        const [from,to]=narrow?[l,r]:rowExtent(points,j*span,(j+1)*span,margin);
        for(let i=Math.floor(from/span);i<=Math.floor(to/span);i++)
          pages.set(i+x0+width*(j+y0),[i,j]);
      }
      if(pages.size>=SIDE*SIDE)break;
    }
    if(pages.size<SIDE*SIDE)return {span,x0,y0,cells:[...pages.values()]};
  }
}

export function pavePages({span,cells,x0=HALF,y0=HALF}, lite) {
  const pitch=lite?64:128, size=SIDE*pitch;
  const data=new Uint8Array(size*size);
  for(let i=0;i<cells.length;i++) {
    const [x,y]=cells[i];
    data[x+x0+(y+y0)*size]=i+1;
  }
  return {span,x0,y0,pitch,size,data};
}

// A lightweight cancellable job. Do not tie up a paint for an entire
// campus or mix the new solar position with any unfinished old tiles.
export function renderPaving(coverage, lite, draw, ready) {
  if(!coverage?.cells.length) { ready(null); return; }
  const atlas=pavePages(coverage,lite);
  const {span,pitch,size,data}=atlas, stride=pitch-EDGE*2;
  const scale=stride/span, pad=EDGE/scale;
  const canvas=typeof OffscreenCanvas==="function"?new OffscreenCanvas(pitch,pitch):document.createElement("canvas");
  canvas.width=canvas.height=pitch;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  let i=0, id;
  function run() {
    const end=performance.now()+5;
    do {
      const [x,y]=coverage.cells[i++];
      const l=x*span,t=(y+1)*span;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,pitch,pitch);
      ctx.setTransform(scale,0,0,-scale,EDGE-l*scale,EDGE+t*scale);
      if(draw(ctx,l-pad,t-span-pad,l+span+pad,t+pad)) {
        const rgba=ctx.getImageData(0,0,pitch,pitch).data;
        const offset=((i%SIDE)+Math.floor(i/SIDE)*size)*pitch;
        for(let j=0,q=3;j<pitch;j++) {
          const row=offset+j*size;
          for(let col=0;col<pitch;col++,q+=4)data[row+col]=rgba[q];
        }
      }
      if(i===coverage.cells.length){ready(atlas);return;}
    } while(performance.now()<end);
    id=setTimeout(run,0);
  }
  id=setTimeout(run,0);
  return ()=>clearTimeout(id);
}

const field=`
uniform vec2 u_worldMetres;
uniform float u_patioWet;
uniform vec3 u_paverSun;
uniform float u_courtAutumn;
uniform vec4 u_pages;
uniform vec2 u_pageOffset;
uniform sampler2D u_paverShade;
uniform vec2 u_night;
uniform vec3 u_lampRegion;
uniform sampler2D u_lampMap;
float coverage(vec2 p) {
  vec2 tile=p/u_pages.z, cell=floor(tile)+u_pageOffset;
  if (u_pages.w<=0. || min(cell.x,cell.y)<0. || max(cell.x,cell.y)>=64.) return 0.;
  float index=floor(.5+255.*texture2D(u_paverShade,(cell+.5)*u_pages.x).r);
  if(index<.5)return 0.;
  vec2 origin=vec2(mod(index,16.),floor(index*.0625))*u_pages.y;
  vec2 st=fract(tile);
  vec2 uv=(origin+2.+vec2(st.x,1.-st.y)*(u_pages.y-4.))*u_pages.x;
  return texture2D(u_paverShade,uv).r*u_pages.w;
}
float elsiGrain(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1041,.1067));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float elsiWear(vec2 p){
  vec2 a=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(elsiGrain(a),elsiGrain(a+vec2(1,0)),u.x),
             mix(elsiGrain(a+vec2(0,1)),elsiGrain(a+vec2(1)),u.x),u.y);
}
`;

// Linking the full set of room materials can take tens of seconds on
// a fresh driver cache. Use the same shadow atlas and light sources for
// the west forecourt while that program is still being compiled.
export const PATIO_PREVIEW=`${field}
vec3 patioPreview(vec3 color,vec3 point,float painted,float group) {
  vec2 p=point.xy*u_worldMetres;
  float shadow=coverage(p);
  color=mix(color,color*.29+vec3(.067,.096,.144),shadow);
  color*=mix(vec3(1.),vec3(.28,.33,.44),painted*u_night.x);
  ${PATIO_LIGHT}
  return color;
}`;

export const PAVER_GLSL=`${field}
${GATE_PAVING}
${LECTURE_STREET}
${RESIDENCE_STREET}
vec3 shadePavers(vec3 color,vec3 point,float painted,float group) {
  vec2 p=point.xy*u_worldMetres;
  float shadow=coverage(p);
  // Keep joints visible in shade, as on the adjacent draped terrain.
  color=mix(color,color*.29+vec3(.067,.096,.144),shadow);
  // IMG_1138 29.13–30.43. At the open end daylight falls across the
  // concrete ramp. The lower walk continues in the shade of the shop.
  if(u_paverSun.z>.001 && abs(p.x-75.)<6.4 && abs(p.y+213.)<11.3 && abs(point.z-31.05)<.635) {
    vec2 n=vec2(.133986,.990983), offset=p-vec2(80.01,-184.37);
    vec2 lane=vec2(dot(offset,n),dot(offset,vec2(n.y,-n.x)));
    float openSide=smoothstep(.1,1.,-dot(u_paverSun.xy,n));
    float grade=30.55+.988*clamp((-23.32-lane.x)/9.66,0.,1.);
    float inWalk=min(min(lane.y+3.516,-.044-lane.y),min(lane.x+33.18,-20.42-lane.x));
    float edge=smoothstep(.0,.103,inWalk)*(1.-smoothstep(.05,.129,abs(grade-point.z)));
    float exposure=smoothstep(21.72,29.92,-lane.x+.53*lane.y);
    float bounce=.106*smoothstep(21.75,23.83,-lane.x)+.283*exposure;
    float grit=elsiWear(lane*31.)-.5;
    float tone=.91+.127*elsiWear(lane*1.38)+.098*grit;
    float atFoot=.051*(1.-smoothstep(21.35,23.19,-lane.x));
    color+=edge*(tone*bounce*(.28+.72*openSide)-atFoot)*u_paverSun.z*vec3(.996,.973,.93);
    // The pale return meets the bicycle stands in the open, south of
    // the last post. Fade back to the street instead of a dark seam.
    float mouth=smoothstep(32.89,33.18,-lane.x)*(1.-smoothstep(38.34,39.75,-lane.x));
    // At the last window a narrow concrete strip returns behind the
    // cycle hoop. Its edge crosses the paving at a slight angle.
    float returnLight=smoothstep(-5.8,-5.38,lane.y);
    mouth*=1.-.16*smoothstep(35.23,36.83,-lane.x);
    mouth*=max(returnLight,smoothstep(-4.1,-3.21,lane.y))*(1.-smoothstep(.96,1.82,lane.y));
    mouth*=1.-smoothstep(.078,.207,abs(31.52-point.z));
    color+=.318*mouth*(.37+.63*openSide)*tone*u_paverSun.z*vec3(1.,.99,.966);
  }
  // IMG_1138 15.75 / 16.74 / 19.54. Pale worn brick on the high
  // walk, under the four ginkgos. The moving shadow atlas, not the
  // survey positions, determines which bricks receive direct light.
  if(u_paverSun.z>.001 && abs(p.x-80.)<6. && abs(p.y+200.)<19. && abs(point.z-31.67)<.169) {
    vec2 n=vec2(.133986,.990983),offset=p-vec2(80.01,-184.37);
    vec2 lane=vec2(dot(offset,n),dot(offset,vec2(n.y,-n.x)));
    float edge=min(min(lane.x+33.38,2.63-lane.x),min(lane.y+.05,4.10-lane.y));
    float railSide=smoothstep(21.5,26.,-lane.x)*(1.-smoothstep(.64,1.52,lane.y))*(1.-smoothstep(32.4,33.34,-lane.x));
    float light=smoothstep(.0,.69-.553*railSide,edge)*u_paverSun.z;
    float wear=elsiWear(lane*.747);
    float direct=1.-smoothstep(.014,.614,shadow);
    // Deepest occlusion is at the fluted base, with a softer band
    // under the low limbs. Keep the open strip beside the rail.
    float along=min(min(abs(lane.x+27.15),abs(lane.x+17.75)),min(abs(lane.x+6.55),abs(lane.x+1.25)));
    float skirt=1.-smoothstep(.92,4.7,length(vec2(along,lane.y-2.55)));
    float verge=smoothstep(1.22,2.32,lane.y);
    vec3 bounce=color*vec3(.406,.368,.309)+vec3(.047,.041,.034);
    color+=light*(bounce+direct*vec3(.266,.257,.208)+railSide*vec3(.161,.159,.148))*(.957+.085*wear)*(1.-.306*skirt*verge);
  }
  // Opposite I3, the asphalt reaches the stone drain and cherry bed
  // under I2. Vary contact and leaf litter in metres, independent of
  // the screen scale. Keep a clear border where the road stamp ends.
  if(abs(p.x-99.)<5.74 && abs(p.y+349.)<12.67 && abs(point.z-30.)<.24){
    vec2 axis=vec2(.120075,.992765);
    vec2 q=p-vec2(88.7074,-376.997);
    q=vec2(dot(q,axis),dot(q,vec2(axis.y,-axis.x)));
    float edge=smoothstep(.005,.513,min(min(8.021-q.y,q.y-5.243),
                   min(q.x-17.72,39.873-q.x)));
    if(edge>.001){
      vec2 tree=q-vec2(31.56,5.76);
      float crown=1.-smoothstep(1.5,8.42,length(tree));
      float canopy=elsiWear(q*1.172)+.536*elsiWear(q*4.951);
      float root=1.-smoothstep(.721,1.357,length(tree));
      float grit=elsiGrain(floor(q*121.));
      float stain=elsiWear(q*4.366);
      float patch=elsiWear(q*vec2(.99,2.716))+.242*elsiWear(q*8.12);
      float wear=smoothstep(.617,.818,patch);
      color*=1.+edge*(.177*(grit-.5)+.21*(stain-.5)-.41*root-.262*wear);
      color*=mix(vec3(1.),vec3(.871,.892,.825),edge);
      color+=edge*vec3(.176,.16,.139)*u_paverSun.z*(.36+.64*canopy)*(1.-.643*crown);
      float fall=clamp(u_courtAutumn,0.,1.);
      vec2 cell=q*5.22;
      vec2 key=floor(cell);
      float toss=elsiGrain(key);
      if(toss<fall*(.218+.556*crown)){
        vec2 v=fract(cell)-.5;
        v-=vec2(elsiGrain(key+15.),elsiGrain(key+37.))*.466-.233;
        vec2 u=normalize(vec2(elsiGrain(key+5.),elsiGrain(key+7.))-.49967);
        float along=dot(v,u),across=dot(v,vec2(u.y,-u.x));
        float outline=abs(across+.026*sin(19.*along))*1.509+abs(along)*.678;
        float leaf=1.-smoothstep(.095,.217,outline);
        vec3 tone=mix(vec3(.41,.269,.127),vec3(.98,.871,.514),elsiGrain(key+2.46));
        color=mix(color,tone,leaf*edge*(.76-.455*u_night.x));
      }
      float glow=1.-smoothstep(.14,3.98,length((q-vec2(26.17,4.814))*vec2(.643,1.)));
      color+=vec3(.154,.127,.088)*u_night.x*glow*edge;
    }
  }
  // I3 west approach: hard canopy shadow, pierced by the light between
  // the two trees. The existing draped stamp carries the path marks.
  if(abs(p.x-108.28)<10.86 && abs(p.y+343.68)<15.25 && abs(point.z-30.17)<.453){
    vec2 along=vec2(-.119992,-.992775);
    vec2 outW=vec2(along.y,-along.x);
    vec2 rel=p-vec2(113.688289,-333.38256);
    vec2 q=vec2(dot(rel,along),dot(rel,outW));
    if(q.x> -1.06 && q.x<19.95 && q.y>.05 && q.y<11.54){
      float edge=smoothstep(.055,1.44,min(q.x+1.,19.92-q.x))*
                 smoothstep(.07,1.93,min((q.y-.08)*2.06,11.52-q.y));
      float wear=elsiWear(q*vec2(1.241,1.027));
      float grit=elsiWear(q*58.531);
      float spot=elsiWear(q*5.75);
      float contact=min(length(q-vec2(1.833,1.167)),length(q-vec2(5.413,1.167)));
      float shade=1.-smoothstep(.025,.266,contact);
      color*=1.+(.35*(grit-.5)+.189*(spot-.5)-.267*shade)*edge;
      if(u_paverSun.z>.001){
        vec2 light=vec2(dot(u_paverSun.xy,along),dot(u_paverSun.xy,outW));
        vec2 ray=q+light*(33.109-point.z);
        float roof=smoothstep(.776,.987,ray.x)*(1.-smoothstep(6.38,6.56,ray.x))*
                   (1.-smoothstep(2.93,3.118,ray.y));
        float exposed=smoothstep(-.13,.526,light.y)*u_paverSun.z*(1.-.952*roof);
        vec2 flow=q+3.716*light;
        float bush=.398*elsiWear(flow*1.515)+.327*elsiWear(flow*5.991)+.275*spot;
        float leaves=smoothstep(.379,.633,bush);
        float twig=1.-smoothstep(.032,.197,abs(flow.x-.539*flow.y-.271*wear-4.281));
        float trunk=1.-smoothstep(.092,.342,abs(flow.x-.716*flow.y+.09*wear-1.117));
        float gap=mix(.085,.953,leaves)*(1.-.863*max(trunk,twig));
        float dapple=smoothstep(1.47,4.761,q.y+.28*q.x);
        gap=mix(gap,mix(.037,.936,leaves*leaves),dapple*.614);
        float clear=1.-smoothstep(1.998,5.491,q.x+.32*q.y);
        gap=mix(gap,.855+.129*leaves,clear*.823);
        vec3 bounce=vec3(.114,.106,.087)*(.597+.653*wear);
        vec3 beam=vec3(.461,.429,.376)*exposed*gap*(.702+.298*wear);
        float apron=1.-smoothstep(4.32,8.57,q.x);
        color*=1.-edge*u_paverSun.z*(.18+.42*max(trunk,twig)+.079*shadow+.158*dapple);
        // Light reaches the entry diagonally past the northern cheek.
        // Preserve the dark contact patches directly beneath the supports.
        float slot=(1.-smoothstep(3.692,5.916,q.x+q.y*.341))*
                   (1.-smoothstep(2.872,5.417,q.y));
        vec3 spill=vec3(.298,.269,.228)*slot*(.723+.277*wear)*u_paverSun.z;
        color+=edge*(1.-shade*.812)*(beam*(.466+.586*apron)+bounce*.69*u_paverSun.z+spill);
      }
      float entrance=1.-smoothstep(.21,3.64,length((q-vec2(3.61,.214))*vec2(.998,1.239)));
      color+=vec3(.33,.244,.166)*entrance*edge*u_night.x;
    }
  }
  // Blend across the sloping public lane. Keep the lower tunnel
  // deck outside the service gate lighting, even at its upper end.
  if(abs(p.x-72.)<18. && abs(p.y+295.)<18. && abs(point.z-30.41)<1.78)
    color=gatePaving(color,p,point.z);
  if(abs(p.x-69.)<11. && abs(p.y+256.)<23.4 && abs(point.z-31.1)<.741)
    color=lectureStreet(color,p);
  if(abs(p.x-69.)<11.6 && abs(p.y+231.)<10.4 && abs(point.z-31.41)<.475)
    color=fiveCorner(color,p);
  // I7. The same traffic wears the two strips of asphalt between
  // the sliding screens. Break up the shoulders with irregular grains
  // and give the north threshold a softer sky reflection.
  if(abs(p.x-105.)<12. && abs(p.y+318.)<16. && abs(point.z-30.37)<.31) {
    vec2 d=p-vec2(62.41497,-319.93542);
    vec2 q=vec2(dot(d,vec2(.993124,-.117069)),dot(d,vec2(.117069,.993124)));
    if(q.x>33. && q.x<52. && q.y<19.42 && q.y> -5.1){
      float dapple=elsiWear(q*vec2(1.84,1.11));
      float grit=elsiWear(q*18.134);
      float coarse=elsiWear(q*vec2(6.45,3.24));
      float field=dapple*.324+grit*.284+coarse*.392;
      float lane=abs(abs(q.x-42.49)-3.046);
      float track=abs(lane-1.025);
      float worn=smoothstep(.391,.64,field)*(1.-smoothstep(.3,1.321,track));
      float edge=smoothstep(7.32,16.4,q.y)+1.-smoothstep(-2.85,5.165,q.y);
      float sky=.43+.77*(1.-u_night.x);
      float blend=smoothstep(0.,3.75,min(19.37-q.y,q.y+5.06))*
                  smoothstep(0.,3.24,min(q.x-33.1,51.89-q.x));
      color*=1.+blend*(.32*(grit-.5)+.188*(dapple-.5)-.209*worn);
      color+=vec3(.095,.083,.093)*sky*(edge*.789+.297+field*.382-.727*worn)*blend;
      // At the south opening the canopy on the DEM shades the whole
      // footprint. Test the ray against the actual elevated soffit,
      // both glass edges and the exposed pier at X07. Sun direction
      // and cloud cover follow the same clock as the main shadow pass.
      if(q.y<8.45 && u_paverSun.z>.001){
        vec2 sun=vec2(dot(u_paverSun.xy,vec2(.993124,-.117069)),
                      dot(u_paverSun.xy,vec2(.117069,.993124)));
        float run=max(0.,q.y)/max(.05,-sun.y);
        float exitX=q.x+run*sun.x;
        // The edge through the west-facing screen in 120.25 lands at
        // t=6.42–6.46. At 13:11 the true solar slope there is 1.47.
        float lit=1.-smoothstep(4.329,4.424,run);
        float left=min(q.x,exitX)-35.04;
        float right=49.93-max(q.x,exitX);
        lit*=mix(1.,smoothstep(-.11,.117,min(left,right)),smoothstep(-.48,.02,q.y));
        vec2 delta=vec2(42.5,2.6)-q;
        float k=clamp(dot(delta,sun)/max(.001,dot(sun,sun)),0.,4.01);
        vec2 dim=abs(delta-k*sun)/vec2(.39,.52);
        float pier=smoothstep(.736,1.232,max(dim.x,dim.y));
        vec2 crown=q+sun*5.67;
        float shade=elsiWear(crown*2.995)*.42+elsiWear(crown*7.185)*.36+grit*.22;
        float leaves=smoothstep(.262,.564,shade);
        float gap=1.-smoothstep(7.69,8.42,q.y);
        float direct=lit*pier*mix(.131,.945,leaves);
        float trees=mix(.568,1.,smoothstep(.2,4.5,q.y));
        vec3 diffuse=(vec3(.52,.459,.356)+color*vec3(.305,.241,.169))*trees;
        color+=diffuse*u_paverSun.z*blend*gap*(.072+direct);
      }
      if(u_night.x>.01){
        float west=length((q-vec2(35.38,8.44))*vec2(1.,.51));
        float east=length((q-vec2(49.44,8.79))*vec2(.927,.66));
        float passage=length((q-vec2(42.51,7.276))*vec2(1.34,.526));
        float spill=(1.-smoothstep(.24,7.516,min(east,west)))+.541*(1.-smoothstep(.3,6.41,passage));
        color+=u_night.x*vec3(.184,.142,.111)*spill*blend;
      }
    }
  }
  if(abs(p.x-77.)<12. && abs(p.y+291.)<11. && point.z<28.88) {
    vec2 d=p-vec2(62.41497,-319.93542);
    vec2 q=vec2(dot(d,vec2(.993124,-.117069)),dot(d,vec2(.117069,.993124)));
    if(q.y>24.1 && q.y<35.36 && q.x<18.92){
      float over=smoothstep(25.5,30.61,q.y)*(1.-smoothstep(33.,35.3,q.y));
      color*=1.-.731*over*(1.-smoothstep(27.41,28.85,point.z));
    }
  }
  if(abs(group-248./255.)<.004)color=residenceRoad(color,p,point.z,shadow);
  // The hexagonal benches sit just above the paving. The central pits
  // are darkest at the roots. Soften the shadow outside the seat.
  if(abs(group-242./255.)<.003){
    vec2 a=abs(p-vec2(166.518,274.546)), b=abs(p-vec2(172.483,269.009));
    vec2 d=dot(a,a)<dot(b,b)?a:b;
    float edge=max(d.x,dot(d,vec2(.5,.8660254)));
    color*=.53+.47*smoothstep(.85,1.62,edge);
  }
  if (u_night.x>.001) {
    // Base colour already follows the map palette. Only the physical
    // pigment of the premultiplied stamp needs a day/night response.
    color*=mix(vec3(1.),vec3(.28,.33,.44),painted*u_night.x);
    vec2 uv=(vec2(p.x,-p.y)+u_lampRegion.xy)*u_lampRegion.z;
    vec4 glow=texture2D(u_lampMap,uv);
    float dz=glow.a*64.-point.z;
    float factor=u_night.x*(1.-smoothstep(1.,5.,-dz))/(1.+dz*dz*.067);
    color+=glow.rgb*factor*(.32+.87*color);
    // IMG_1391 at 74.27 and 76.72. Spread the white streetlight and
    // lower stair light across the paved strip between 4 and 8. The
    // coarse fixture atlas alone drops off under the tall globe.
    if(abs(p.x-130.)<24. && abs(p.y+425.)<14. && abs(point.z-27.7)<1.72){
      vec2 q=p-vec2(142.951,-424.957);
      float lamp=1.-smoothstep(.52,10.51,length(q));
      vec2 r=(p-vec2(133.755,-426.697))*vec2(.68,1.38);
      float stair=1.-smoothstep(.66,7.716,length(r));
      vec2 foot=p-vec2(117.796,-421.246);
      float west=1.-smoothstep(.48,9.9,length(foot));
      float shine=1.-smoothstep(.28,3.44,length(foot*vec2(1.4,.57)+vec2(-1.54,1.12)));
      float power=(lamp*.271+stair*.161+west*.325+.181*shine)*u_night.x;
      color+=power*(vec3(.509,.472,.377)+color*1.264);
    }
  }
  ${PATIO_LIGHT}
  return color;
}`;

export function pavingSampler(gl) {
  const tex=gl.createTexture(), target=gl.TEXTURE_2D;
  let last;
  return {
    bind(program,atlas,alpha,sx,sy) {
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(target,tex);
      if(last!==atlas) {
        const {data,size}=atlas || {data:new Uint8Array(4),size:1};
        gl.texImage2D(target,0,gl.R8||gl.LUMINANCE,size,size,0,gl.RED||gl.LUMINANCE,gl.UNSIGNED_BYTE,data);
        gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        last=atlas;
      }
      gl.uniform1i(program.loc("u_paverShade"),4);
      gl.uniform2f(program.loc("u_worldMetres"),sx,sy);
      gl.uniform2f(program.loc("u_pageOffset"),atlas?.x0??HALF,atlas?.y0??HALF);
      if(atlas)gl.uniform4f(program.loc("u_pages"),1/atlas.size,atlas.pitch,atlas.span,alpha);
      else gl.uniform4f(program.loc("u_pages"),1,1,1,0);
      gl.activeTexture(gl.TEXTURE0);
    },
    unbind() {
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(target,null);
      gl.activeTexture(gl.TEXTURE0);
    },
    remove(){gl.deleteTexture(tex);last=null;},
  };
}
