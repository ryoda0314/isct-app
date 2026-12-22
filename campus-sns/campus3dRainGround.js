import { linkProgram } from "./campus3dPrograms.js";
import { toXY } from "./campus3dFeatures.js";
import { reflectorSet, REFLECTORS_GLSL } from "./campus3dWetReflections.js";
import { rainScene, WET_SCENE_GLSL } from "./campus3dWetScene.js";

// Near the pedestrian, resolve eaves at one metre and sample the actual walking surface.
// An eight-metre move reuses the overlapping tiles. The paving mask follows the same
// polygons, ordering and tree wells as the dry map, at eight texels per metre.
const TILE = 8,
  SIDE = 64,
  STEP = 2,
  ROW = SIDE / STEP + 1;
const MATERIAL = {
  asphalt: 1,
  campusAsphalt: 1,
  road: 1,
  zebra: 1,
  blueTile: 0.94,
  blue: 0.94,
  granite: 0.88,
  tile: 0.88,
  stoneCourse: 0.86,
  paleCourse: 0.83,
  plazaField: 0.74,
  slab: 0.83,
  herring: 0.72,
  avenueHerring: 0.72,
  clayHerring: 0.72,
  walkBond: 0.72,
  lawnBrick: 0.72,
  memorialBrick: 0.72,
  running: 0.72,
  basketweave: 0.72,
  brick: 0.72,
  redbrick: 0.72,
  darkbrick: 0.72,
  plazaBlock: 0.75,
  stationSetts: 0.76,
  stationBorder: 0.82,
  stationPorch: 0.88,
  gateAshlar: 0.75,
  takiSetts: .51,
  takiHerring: .57,
  plaza: 0.75,
  walk: 0.67,
  apronConcrete: 0.67,
  roughStone: 0.56,
  roseFlags: 0.83,
  exposedFlags: 0.60,
  arcadeBrick: 0.74,
  lightDeck: 0.46,
  aggregate: 0.52,
  red: 0.65,
  deckComposite: 0.47,
  deckTimber: 0.36,
  deck: 0.47,
  wood: 0.36,
};
// "aggregate" is also a visual grain on loose gravel. That surface
// drains, unlike the same aggregate bound into a concrete pavement.
// IMG_0406 58.47–66 s. The small staggered stones on the forecourt
// retain their individual tones even under the tree in the rain.
export const rainMaterial = ({ paving, kind, id }) => kind==="gravel" ? 0 :
  paving==="gateAshlar" && id==="ent-plaza" ? .29 : MATERIAL[paving || kind] || 0;

// R holds the response of the substrate. G:B store the pitch
// in centimetres and direction in tenths of a degree. Coarser angles
// give visibly different seams on the wet and dry boards 100 m north.
export function wetPavingColor(p) {
  const m=Math.round(255*rainMaterial(p));
  const width=p.pavingBoardWidth || 0, yaw=((p.pavingBearing||0)%180+180)%180;
  const angle=width ? Math.round(yaw*10)%1800 : 0;
  const pitch=width ? Math.min(15,Math.max(1,Math.round(100*width)-5)) : 0;
  return "rgb("+m+","+(pitch*8+(angle>>8))+","+(angle&255)+")";
}

// The metre-scale terrain grid below a deck crosses a vertical drop.
// A separate thin sheet follows the very same outline as the boards.
const STRIDE=9;
export function wetPlate(data) {
  // Exactly the positions and UVs produced by buildFloorFinishes. Preserve
  // the normal on the two sloping branches and ignore zero-area slivers.
  if (!data?.length || data.length%21 || data.length/7+ROW*ROW>65535) return null;
  const box=[Infinity,Infinity,-Infinity,-Infinity], vertices=[];
  for(let i=0;i<data.length;i+=21){
    const x=data[i],y=data[i+1],z=data[i+2];
    const a=data[i+7]-x,b=data[i+8]-y,c=data[i+9]-z;
    const d=data[i+14]-x,e=data[i+15]-y,f=data[i+16]-z;
    const det=a*e-b*d;
    if(Math.abs(det)<1e-7)continue;
    const dx=(e*c-b*f)/det,dy=(a*f-d*c)/det;
    for(let k=i;k<i+21;k+=7){
      const u=data[k],v=data[k+1],timber=data[k+6];
      box[0]=Math.min(box[0],u); box[1]=Math.min(box[1],v);
      box[2]=Math.max(box[2],u); box[3]=Math.max(box[3],v);
      const kind=data[k+5]; // -1 stone lip, -2 damp hollow, positive board width
      if(kind<0){
        vertices.push(u,v,data[k+2],dx,dy,data[k+3],data[k+4],kind,kind===-2 ? 1 : MATERIAL.roughStone);
        continue;
      }
      vertices.push(u,v,data[k+2],dx,dy,data[k+3]*(timber?3.12:2.88),
        data[k+4]*12,data[k+5],timber===2 ? .32 : timber ? MATERIAL.deckTimber : MATERIAL.deckComposite);
    }
  }
  return vertices.length ? {box,vertices:new Float32Array(vertices)} : null;
}

// The fine map includes the terrain. Outside it the campus-wide roof map still clips rain.
export const RAIN_COVER = `
uniform sampler2D u_cover, u_near;
uniform vec4 u_coverRect;
uniform vec2 u_coverBase;
uniform vec3 u_patch;
float readHeight(vec4 c, float base) {
  return c.a > 0.5 ? base + 0.05 * dot(floor(c.rg * 255.0 + 0.5), vec2(256.0,1.0)) : -10000.0;
}
float rainTop(vec2 p) {
  vec2 uv = (p - u_patch.xy) / ${SIDE}.0;
  if (u_patch.z > 0.5 && all(greaterThanEqual(uv,vec2(0.0))) && all(lessThan(uv,vec2(1.0))))
    return readHeight(texture2D(u_near,uv),-256.0);
  uv = (p - u_coverRect.xy) / u_coverRect.zw;
  if (u_coverBase.y > 0.5 && all(greaterThanEqual(uv,vec2(0.0))) && all(lessThan(uv,vec2(1.0))))
    return readHeight(texture2D(u_cover,uv),u_coverBase.x);
  return -10000.0;
}`;

function pathsFor(collection) {
  const paths = [];
  for (const { geometry, properties } of collection?.features || []) {
    for (const polygon of geometry.type === "MultiPolygon" ? geometry.coordinates : [geometry.coordinates]) {
      const bounds = [Infinity, Infinity, -Infinity, -Infinity];
      function path(rings) {
        const result = new Path2D();
        for (const ring of rings) {
          for (const [i, ll] of ring.entries()) {
            const [x, y] = toXY(ll);
            if (i) result.lineTo(x, y);
            else result.moveTo(x, y);
            bounds[0] = Math.min(bounds[0], x);
            bounds[1] = Math.min(bounds[1], y);
            bounds[2] = Math.max(bounds[2], x);
            bounds[3] = Math.max(bounds[3], y);
          }
          result.closePath();
        }
        return result;
      }
      paths.push({
        shape: path(polygon),
        holes: properties.pavingHoles?.length ? path(properties.pavingHoles) : null,
        bounds,
        value: wetPavingColor(properties),
      });
    }
  }
  return paths;
}

// The same heights stop airborne drops and keep the ripple film below an awning dry.
export function rainTile(x0, y0, groundAt, roofAt) {
  const row = TILE / STEP + 1,
    ground = new Float32Array(row * row);
  for (let y = 0; y < row; y++)
    for (let x = 0; x < row; x++) ground[y * row + x] = groundAt(x0 + x * STEP, y0 + y * STEP);
  const heights = new Uint8Array(TILE * TILE * 4);
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const i = Math.floor(y / STEP) * row + Math.floor(x / STEP);
      const u = ((x % STEP) + 0.5) / STEP,
        v = ((y % STEP) + 0.5) / STEP;
      const g =
        (1 - v) * ((1 - u) * ground[i] + u * ground[i + 1]) +
        v * ((1 - u) * ground[i + row] + u * ground[i + row + 1]);
      const roof = roofAt(x0 + x + 0.5, y0 + y + 0.5);
      const h = Math.max(Number.isFinite(g) ? g : -Infinity, roof);
      if (!Number.isFinite(h)) continue;
      const z = Math.max(0, Math.min(65535, Math.round((h + 256) / 0.05))),
        o = 4 * (y * TILE + x);
      heights[o] = z >> 8;
      heights[o + 1] = z & 255;
      heights[o + 3] = 255;
    }
  return { ground, heights };
}

// Sample at most a few milliseconds per render. Terrain queries may walk
// the whole visible tile hierarchy, particularly after changing zoom.
// Retain the common 7×8 tiles when moving one cell and bound the memory
// even when the camera jumps again before finishing the previous field.
export function rainHeights() {
  const tiles = new Map();
  let x0=null, y0=null;
  const key=(x,y)=>x+","+y;
  return {
    clear(){ tiles.clear(); },
    get(x,y){ return tiles.get(key(x,y)); },
    fill(left,bottom,groundAt,roofAt,end) {
      if (left!==x0 || bottom!==y0) {
        x0=left;
        y0=bottom;
        for(const [k,{x,y}] of tiles) {
          if(x<left || x>=left+SIDE || y<bottom || y>=bottom+SIDE)tiles.delete(k);
        }
      }
      let sampled=false;
      for(let y=bottom;y<bottom+SIDE;y+=TILE) {
        for(let x=left;x<left+SIDE;x+=TILE) {
          const k=key(x,y);
          if(tiles.has(k))continue;
          if(sampled && performance.now()>=end)return false;
          tiles.set(k,{x,y,...rainTile(x,y,groundAt,roofAt)});
          sampled=true;
        }
      }
      return true;
    }
  };
}

const VS = `#version 300 es
in vec3 a_pos;
in vec2 a_slope;
in vec4 a_board;
out vec4 v_board;
uniform mat4 u_matrix;
uniform vec2 u_perM;
out vec3 v_m, v_n;
void main() {
  v_m = a_pos; v_n = vec3(-a_slope,1.0);
  v_board=a_board;
  // A two-metre rain cell can straddle a flat landing and a sloping
  // board. Compensate for the chord falling below the crest. Retain the
  // position on the real material for lighting and cover tests.
  float bias=a_board.w>.0 ? (a_board.w<.34 || a_board.z<0. ? .003 : .012) : .015+min(.038,.85*length(a_slope));
  if(a_board.z< -1.5)bias=.024;
  gl_Position = u_matrix * vec4(a_pos.x*u_perM.x,-a_pos.y*u_perM.y,a_pos.z+bias,1.0);
}`;
const FS = `#version 300 es
#define texture2D texture
precision highp float;
out vec4 rainColor;
${RAIN_COVER}
${REFLECTORS_GLSL}
${WET_SCENE_GLSL}
uniform sampler2D u_material;
in vec4 v_board;
uniform vec3 u_eye, u_sky;
uniform vec4 u_water; // wetness, rain rate response, time, inverse focal length
uniform float u_settled;
in vec3 v_m, v_n;
float hash(vec2 p) {
  vec3 a=fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973)); a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p) {
  vec2 i=floor(p), t=fract(p); t=t*t*(3.0-2.0*t);
  return mix(mix(hash(i),hash(i+vec2(1,0)),t.x),mix(hash(i+vec2(0,1)),hash(i+1.0),t.x),t.y);
}
// Each impact has its own position and clock. Two travelling crests disturb only the surface film.
float ripple(vec2 p, float pixel) {
  vec2 cell=floor(p), uv=fract(p);
  float rate=(0.43+1.9*u_water.y)*(0.8+0.4*hash(cell));
  float t=u_water.z*rate+hash(cell+3.71), event=floor(t), age=fract(t)/rate;
  vec2 seed=cell+vec2(event*0.71,event*0.43);
  vec2 center=0.24+0.52*vec2(hash(seed+4.7),hash(seed-15.1));
  vec2 delta=uv-center;
  float d=length(delta)*0.49, r=0.010+age*0.22, w=0.006+min(0.014,pixel*0.6);
  float crest=1.0-smoothstep(w*0.25,w*1.65,abs(d-r));
  float trough=1.0-smoothstep(w*0.25,w*1.5,abs(d-r+0.014));
  return (crest-0.68*trough)*(0.58+0.42*dot(delta/max(length(delta),0.001),vec2(-0.6,0.8)))*
    smoothstep(0.0,0.045,age)*(1.0-smoothstep(0.12,0.43,age))*(1.0-smoothstep(0.008,0.034,pixel));
}
void main() {
  vec2 uv=(v_m.xy-u_patch.xy)/${SIDE}.0;
  vec3 material=texture2D(u_material,uv).rgb;
  bool raised=v_board.w>.0;
  float mat=raised ? v_board.w : material.r;
  vec2 fromEye=abs(v_m.xy-u_eye.xy);
  float edge=1.0-smoothstep(19.0,27.5,max(fromEye.x,fromEye.y));
  if(raised && u_settled>.01 && u_settled>=u_water.x)
    edge=1.-smoothstep(96.,148.,length(fromEye));
  if(mat<0.04 || edge<0.01 || rainTop(v_m.xy)>v_m.z+0.22) discard;
  vec3 n=normalize(v_n), eye=normalize(u_eye-v_m);
  float facing=clamp(dot(n,eye),0.0,1.0), wet=u_water.x*edge;
  float basin=0.60*noise(v_m.xy*0.44)+0.27*noise(v_m.xy*1.12+4.9)+0.13*noise(v_m.xy*3.6);
  float pooled=smoothstep(0.75-0.30*wet,0.97-0.29*wet,basin)*smoothstep(0.965,0.999,n.z)*mat;
  bool hollow=raised && v_board.z< -1.5;
  if(hollow){
    float shore=length(v_board.xy)+.087*(noise(v_m.xy*34.)-.5)+.13*(noise(v_m.xy*12.)-.5);
    float level=smoothstep(.36,.83,wet);
    pooled=level*(1.-smoothstep(.73,.99,shore+.51*(1.-level)));
    n=normalize(mix(n,vec3(0.,0.,1.),pooled));
  }
  float pixel=length(u_eye-v_m)*u_water.w/max(0.18,facing);
  float impact=u_water.y>0.001 ? ripple(v_m.xy/0.49,pixel)*sqrt(u_water.y) : 0.0;
  float code=floor(255.*material.g+.5);
  float board=raised ? step(.01,v_board.z) : step(8.,code);
  float timber=board*(1.-smoothstep(.385,.44,mat));
  float pitch=raised && board>.5 ? v_board.z : (5.+floor(code/8.))*.01;
  float bearing=(mod(code,8.)*256.+floor(255.*material.b+.5))*.001745329252;
  vec2 along=vec2(sin(bearing),cos(bearing));
  // Local tangent coordinates in the same projected metres as pavingUV.
  vec2 metres=v_m.xy*vec2(.99998043,1.00331520+5.65e-8*v_m.y);
  vec2 plank=vec2(dot(metres,along),dot(metres,vec2(along.y,-along.x)));
  if(raised && board>.5)plank=vec2(v_board.x,v_board.y*pitch);
  float course=plank.y/pitch;
  float joint=(.5-abs(fract(course)-.5))*pitch;
  // Integrate a narrow slot across the pixel instead of widening it at
  // grazing angles. The specular streak stops at the bevel of each board.
  float aa=clamp(.51*fwidth(plank.y),.0008,.061);
  float halfGap=mix(.0017,.0029,timber);
  float seam=board*clamp(min(2.*halfGap,aa+halfGap-joint)/(2.*aa),0.,1.);
  float bevel=board*(1.-smoothstep(.0003,.0018+aa,abs(joint-halfGap-.0015)))*
    (.002/(.002+aa))*(1.-seam);
  float spacing=mix(.72,.78,timber);
  float fixing=length(vec2((fract(plank.x/spacing+.5)-.5)*spacing,(fract(course*2.)-.5)*.5*pitch));
  float rim=board*(1.-smoothstep(.009,.031,pixel))*(1.-smoothstep(.0008,.0029+.6*pixel,abs(fixing-.008)));
  if(raised && mat<.34 && pitch<.09)rim=0.; // Narrow seat slats are fastened from below.
  float tooth=noise(plank*vec2(3.1,56.2));
  float grain=noise(v_m.xy*12.7);
  if(u_settled>.01 && u_settled>=u_water.x) {
    // A patchy dusting. The boards, their gaps and the curb remain
    // legible. Use the physical sky and actual lamp positions at night.
    vec2 q=mat2(.811,-.585,.585,.811)*v_m.xy;
    float fine=mix(.5,noise(q*4.8+5.12),1.-smoothstep(.06,.21,pixel));
    float crystals=mix(.5,grain,1.-smoothstep(.025,.1,pixel));
    float drift=noise(q*vec2(.125,.37)+.22*basin);
    float screen=0.;
    for(int i=0;i<6;i++){
      vec4 cap=u_tops[i];
      float r=length(v_m.xy-u_stems[i].xy);
      screen=max(screen,cap.w*(.22+.78*cap.z)*(1.-smoothstep(.36,max(.61,cap.y),r)));
    }
    float cover=clamp(u_settled+.135*(drift-.5)+.043*(basin-.5)+.046*(fine-.5)
      +.036*(crystals-.5)-.17*screen-.022*board-.059*seam,0.,1.);
    float a=(.76*cover+.18*smoothstep(.24,.84,cover))*edge*smoothstep(.67,.91,n.z);
    vec3 daylight=vec3(.887,.915,.952)*(.987+.036*fine+.076*(crystals-.5)-.067*screen);
    vec3 light=vec3(.122,.146,.175);
    if(u_lamp>.01)for(int i=6;i<10;i++){
      vec3 delta=u_stems[i].xyz+vec3(0,0,u_tops[i].x)-v_m;
      light+=u_tops[i].yzw*(4.75/(2.5+dot(delta,delta)));
    }
    vec3 white=mix(daylight,light,clamp(u_lamp,0.,1.));
    rainColor=vec4(white*a*(1.-.21*seam),a);
    return;
  }
  float slope=(hollow?.003:mix(.025,.009,board))*(.69+grain);
  vec2 tilt=vec2(grain-.5,tooth-.5)*slope+impact*.056;
  // Small variations of the crossfall between adjacent planks break the
  // outline of a reflected building into individual streaks (69, 71, 78).
  vec2 gx=dFdx(v_m.xy),gy=dFdy(v_m.xy);
  vec2 across=dFdx(course)*gy-dFdy(course)*gx;
  if(board>.5){
    vec2 slopeAxis=vec2(across.y,-across.x)*sign(gx.x*gy.y-gx.y*gy.x);
    float warp=(hash(vec2(floor(course),floor(plank.x*.32)))-.5)*.012;
    tilt+=timber*warp*slopeAxis/max(.00001,length(slopeAxis));
  }
  vec3 reflected=reflect(-eye,normalize(n+vec3(tilt,0.)));
  float roughness=mix(.117,.062,mat)*(1.-.48*board-.17*timber)*(1.-.54*pooled);
  vec4 image=silhouettes(v_m,reflected,roughness,grain);
  float sky=1.0;
  for(int i=1;i<=4;i++) {
    float t=float(i*i)*1.9; vec3 ray=v_m+t*reflected;
    sky-=0.19*smoothstep(0.18,2.3,rainTop(ray.xy)-ray.z);
  }
  float fresnel=0.083+0.78*pow(1.0-facing,2.65);
  fresnel=mix(fresnel,.117+.84*pow(1.-facing,1.82),timber);
  float wetGrain=mix(1.,.81+.38*tooth,board*(1.-smoothstep(.022,.076,pixel)));
  wetGrain*=(1.-.91*seam)*(1.+.93*bevel+.91*rim);
  float sheen=wet*(.32*mat+.151*board+.90*timber+.9*pooled)*fresnel*wetGrain;
  if(hollow)sheen=mix(.026*wet,.685*wet+.12*fresnel,pooled);
  float absorb=min(.94,wet*(.108+.108*mat-.06*board+.304*timber+.17*pooled+.79*seam));
  // The light, low-absorption stone at the entrance (response .29)
  // remains legible below the film. Keep its angle-dependent sheen.
  if(!raised)absorb*=mix(.24,1.,smoothstep(.292,.353,mat));
  // Blend a darkened substrate with reflected sky. The paving grain and the markings remain visible.
  float glint=wet*max(0.0,impact)*(0.14+0.45*pooled);
  float reflectedLight=min(.82-.16*timber,sheen+glint);
  if(hollow)absorb=mix(.17*wet,.62,pooled);
  float substrate=absorb*(1.0-reflectedLight), alpha=substrate+reflectedLight;
  vec3 reflection=min(vec3(.974),u_sky*(1.17+.10*board))*mix(0.20,1.0,sky);
  reflection*=1.-.37*timber*(1.-smoothstep(.095,.395,facing));
  if(sheen>.052)reflection=mix(reflection,wetScene(v_m,reflected,roughness,reflection),smoothstep(.052,.134,sheen));
  if(hollow){
    // At the low oblique angle in 62 the lawn trees occlude most
    // of the sky. A steeper look over the seat in 64 catches a gap.
    // Approximate the off-screen canopy horizon.
    vec2 skyUV=reflected.xy/max(.18,reflected.z);
    float twigs=.036*(noise(skyUV*3.8)-.5)+.016*(noise(skyUV*18.)-.5);
    float opening=smoothstep(.321,.511,reflected.z+twigs);
    vec3 bank=vec3(.288,.213,.099)*(.89+.18*grain)*(1.-.88*u_lamp);
    reflection=mix(bank,reflection*vec3(.964,.974,.998),opening);
  }
  reflection*=1.-.86*image.a;
  vec3 rgb=vec3(0.043,0.053,0.059)*substrate+reflection*reflectedLight;
  rgb+=image.rgb*wet*(.15+.53*pooled+.29*board)*wetGrain;
  rgb+=wet*(.078*bevel+.12*rim)*u_sky;
  rainColor=vec4(rgb*max(0.75,1.0+min(0.0,impact)*0.23),alpha);
}`;

export const prepareRainGround = gl => linkProgram(gl, VS, FS);

export function createRainGround(gl, reflectors=reflectorSet(), program=prepareRainGround(gl).finish()) {
  const scene = rainScene(gl),
    vao = gl.createVertexArray(),
    vertices = gl.createBuffer(),
    indices = gl.createBuffer();
  const p = program.p,
    u = Object.fromEntries(
      ["matrix", "perM", "eye", "sky", "water", "settled", "material", "cover", "near", "coverRect", "coverBase", "patch","stems","tops","lamp","scene","viewport"].map(
        (name) => [name, program.loc("u_" + name)],
      ),
    );
  const old = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  for (const [name, size, offset] of [
    ["a_pos", 3, 0],
    ["a_slope", 2, 12],
    ["a_board", 4, 20],
  ]) {
    const at = program.att(name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, STRIDE*4, offset);
  }
  gl.bindVertexArray(old);
  const nearTex = gl.createTexture(),
    materialTex = gl.createTexture(),
    cache = rainHeights();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIDE * 8;
  const ctx = canvas.getContext("2d");
  let lightVersion=-1;
  let x0 = null,
    y0 = null,
    dirty = true,
    count = 0,
    deckSource,
    plate,
    source,
    paths = [],
    groundFn,
    roofFn;
  function texture(unit, tex, filter, upload) {
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    upload();
  }
  return {
    refreshTerrain() {
      cache.clear();
      dirty = true;
    },
    covers(eye) {
      return x0!==null && Math.abs(eye[0]-x0-SIDE/2)<SIDE/3 && Math.abs(eye[1]-y0-SIDE/2)<SIDE/3;
    },
    update(eye, groundAt, roofAt, paving, deck) {
      if(deckSource!==deck){
        deckSource=deck;
        plate=wetPlate(deck);
        if(plate){
          plate.path=new Path2D();
          const v=plate.vertices;
          for(let i=0;i<v.length;i+=STRIDE*3) {
            if(v[i+8]<.34)continue; // seats are above the soil
            plate.path.moveTo(v[i],v[i+1]);
            plate.path.lineTo(v[i+STRIDE],v[i+STRIDE+1]);
            plate.path.lineTo(v[i+2*STRIDE],v[i+2*STRIDE+1]);
            plate.path.closePath();
          }
        }
        x0=null;
      }
      if (groundFn !== groundAt || roofFn !== roofAt) {
        cache.clear();
        x0 = null;
        groundFn = groundAt;
        roofFn = roofAt;
      }
      if (source !== paving) {
        paths = pathsFor(paving);
        source = paving;
        x0 = null;
      }
      const left = Math.round(eye[0] / TILE) * TILE - SIDE / 2,
        bottom = Math.round(eye[1] / TILE) * TILE - SIDE / 2;
      if (!dirty && x0 === left && y0 === bottom) return true;
      if (!cache.fill(left,bottom,groundAt,roofAt,performance.now()+5)) return false;
      dirty = false;
      x0 = left;
      y0 = bottom;
      const z = new Float32Array(ROW * ROW),
        heightBytes = new Uint8Array(SIDE * SIDE * 4);
      for (let j = 0; j < SIDE; j += TILE)
        for (let i = 0; i < SIDE; i += TILE) {
          const tile = cache.get(x0+i,y0+j);
          for (let a = 0; a < TILE; a++)
            heightBytes.set(tile.heights.subarray(4 * a * TILE, 4 * (a + 1) * TILE), 4 * ((j + a) * SIDE + i));
          const row = TILE / STEP + 1;
          for (let a = 0; a < row; a++)
            z.set(tile.ground.subarray(a * row, (a + 1) * row), (j / STEP + a) * ROW + i / STEP);
        }
      const nearPlate=plate && plate.box[0]<x0+SIDE && plate.box[2]>x0 && plate.box[1]<y0+SIDE && plate.box[3]>y0;
      const buf = new Float32Array(ROW * ROW * STRIDE+(nearPlate ? plate.vertices.length : 0)),
        faces = [];
      for (let j = 0; j < ROW; j++)
        for (let i = 0; i < ROW; i++) {
          const k = j * ROW + i,
            h = z[k],
            dx = (z[k + (i < ROW - 1 ? 1 : 0)] - z[k - (i ? 1 : 0)]) / (i && i < ROW - 1 ? 2 * STEP : STEP);
          const dy = (z[k + (j < ROW - 1 ? ROW : 0)] - z[k - (j ? ROW : 0)]) / (j && j < ROW - 1 ? 2 * STEP : STEP);
          buf.set([x0 + i * STEP, y0 + j * STEP, h || 0, dx || 0, dy || 0], k * STRIDE);
          if (i === ROW - 1 || j === ROW - 1) continue;
          const hh = [h, z[k + 1], z[k + ROW], z[k + ROW + 1]];
          if (Math.max(...hh) - Math.min(...hh) < 1.1) faces.push(k, k + 1, k + ROW, k + ROW, k + 1, k + ROW + 1);
        }
      if(nearPlate) {
        buf.set(plate.vertices,ROW*ROW*STRIDE);
        for(let i=ROW*ROW;i<buf.length/STRIDE;i++)faces.push(i);
      }
      count=faces.length;
      const prev = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
      gl.bufferData(gl.ARRAY_BUFFER, buf, gl.DYNAMIC_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.DYNAMIC_DRAW);
      gl.bindVertexArray(prev);
      ctx.setTransform(8, 0, 0, 8, -x0 * 8, -y0 * 8);
      ctx.fillStyle = "#000";
      ctx.fillRect(x0, y0, SIDE, SIDE);
      for (const { bounds: b, shape, holes, value } of paths) {
        if (b[0] > x0 + SIDE || b[2] < x0 || b[1] > y0 + SIDE || b[3] < y0) continue;
        ctx.fillStyle = value;
        ctx.fill(shape, "evenodd");
        if (holes) {
          ctx.save();
          ctx.clip(shape, "evenodd");
          ctx.fillStyle = "#000";
          ctx.fill(holes, "evenodd");
          ctx.restore();
        }
      }
      if(nearPlate){
        ctx.fillStyle="#000";
        ctx.fill(plate.path);
      }
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      texture(gl.TEXTURE1, nearTex, gl.NEAREST, () =>
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SIDE, SIDE, 0, gl.RGBA, gl.UNSIGNED_BYTE, heightBytes),
      );
      texture(gl.TEXTURE2, materialTex, gl.NEAREST, () =>
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas),
      );
      return true;
    },
    bindNear(loc) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, nearTex);
      gl.uniform3f(loc, x0, y0, 1);
    },
    draw(matrix, perM, eye, sky, wet, rate, time, lens, bindCover,doy,lamp,nearGround,settled=0) {
      if (!count || !paths.length) return;
      gl.useProgram(p);
      scene.capture(u,nearGround && wet>.18);
      gl.bindVertexArray(vao);
      bindCover(u);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, materialTex);
      gl.uniform1i(u.material, 2);
      gl.uniformMatrix4fv(u.matrix, false, matrix);
      gl.uniform2fv(u.perM, perM);
      gl.uniform3fv(u.eye, eye);
      gl.uniform3fv(u.sky, sky);
      gl.uniform4f(u.water, wet, rate, time, 1 / lens);
      gl.uniform1f(u.settled,settled);
      reflectors.update(eye,doy);
      if(lightVersion!==reflectors.version){
        gl.uniform4fv(u.stems,reflectors.stems);
        gl.uniform4fv(u.tops,reflectors.tops);
        lightVersion=reflectors.version;
      }
      gl.uniform1f(u.lamp,lamp || 0);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    },
    remove() {
      scene.remove();
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(indices);
      gl.deleteTexture(nearTex);
      gl.deleteTexture(materialTex);
      gl.deleteProgram(p);
    },
  };
}
