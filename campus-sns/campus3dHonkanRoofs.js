// Point cloud heights of the flat decks (T.P., metres). The input feature
// heights include the masonry parapets. Keep the original polygons, including
// the five courtyards. Only the outside edges get a parapet.
import { toXY } from "./campus3dFeatures.js";
import { wallFrame, ringDirection, serviceBox, tintBy } from "./campus3dEnvelope.js";
import { ROOF, SOLAR } from "./campus3dSunMaterials.js";

function inset(f) {
  if(!f.id?.startsWith("hon-") || f.type!=="building" || f.material!=="tile" ||
    f.coords?.length!==4 || f.roof || f.cuts?.length) return 0;
  if(f.height===14.42 && f.id.startsWith("hon-wing-"))
    return /-(03|04|42|47)$/.test(f.id) ? 0 : 1.2; // 48.30 / 47.10
  if(f.height===19.42 && f.id.startsWith("hon-block-"))return 1.85; // 51.45
  if(f.height===19.52 && f.id==="hon-back-20")return 1.5; // 51.90
  if(f.height===16.72 && f.id.startsWith("hon-stair-"))return .15; // 50.45
  if(f.height===39.42 && f.id==="hon-tower-top")return 1.5; // 71.80
  return 0;
}

export function prepareHonkanRoofs(features) {
  const parts=features.filter(f=>f.id?.startsWith("hon-") && f.type==="building" && f.material==="tile" && f.height>=13);
  const adapted=new Map();
  const group=parts.map(f=>({f,drop:inset(f),ring:f.coords.map(toXY)}));
  for(const {f,drop,ring} of group) {
    if(!drop) continue;
    const rims=[];
    const h=f.height-drop;
    const dir=ringDirection(ring);
    for(let i=0;i<ring.length;i++) {
      const a=ring[i], b=ring[(i+1)%ring.length], e=wallFrame(null,a,b,dir,0);
      const spans=[];
      // The plan is split into many touching rectangles and narrow slivers.
      // Trace occupied intervals just outside the measured edge, allowing
      // for ~1 cm of lat/lng quantisation. Partial neighbours split the rim.
      const other=group.filter(part=>part.f!==f && part.f.height-part.drop>h-.02 && (part.f.base||0)<=h+.01);
      for(const part of other) {
        const projected=part.ring.map(([x,y])=>[(x-a[0])*(b[0]-a[0])/e.length+(y-a[1])*(b[1]-a[1])/e.length,
          (x-a[0])*e.n[0]+(y-a[1])*e.n[1]]);
        if(Math.max(...projected.map(p=>p[1]))<.023 || Math.min(...projected.map(p=>p[1]))>.023) continue;
        const s=Math.max(0,Math.min(...projected.map(p=>p[0])));
        const t=Math.min(e.length,Math.max(...projected.map(p=>p[0])));
        if(t-s>.008)spans.push([s,t]);
      }
      let at=0;
      for(const [l,r] of spans.sort((a,b)=>a[0]-b[0])) {
        if(l-at>.04) rims.push([i,at,l]);
        at=Math.max(at,r);
      }
      if(e.length-at>.04)rims.push([i,at,e.length]);
    }
    adapted.set(f.id,{...f,height:h,eave:0,roof:"deck",honRims:rims,honTop:f.height,
      honEquipment:f.id==="hon-block-24" && group.length>=43});
  }
  return f=>adapted.get(f.id)||f;
}

export function deckMembrane(f,night) {
  return tintBy(f.id==="hon-tower-top" || f.id.startsWith("hon-block-") ?
    [.795,.798,.787,ROOF] : [.565,.56,.541,ROOF],1-.705*night);
}

// South-facing panel tables. Positions follow roof outlines and groupings
// in the aerial survey. Individual module spacing and plant are estimates.
// s goes east along the façade, t towards the rear of the building.
const arrays=[
  [-62.6,-56.5,29,43],[-52,-40,45.7,50.3],[-35,-18,45.3,49.6],
  [-23.4,-17.9,61.3,73.4],[-24.1,-20.5,78,87],[-41.6,-34.5,86,90],
  [19.4,24.2,62,74],[26,36.8,45,49.1],[32,36.8,41.4,45],
  [58,62,36,54],[17.8,22.7,15.2,26],[20,24,29.2,36],
  [-2,12.9,83,87.3,18.02],[-2,13.9,88.7,93.1,18.02],[-2,14,94.2,98.8,18.02]
];
const banks=[
  // x, y, outer width, count, optional deck height
  [-50,12.8,15,6],[-50,17.1,12.9,6],[-36.1,16,6.7,3],[-24.6,16.3,4,2],
  [-24.6,27,4.8,2],[-24.6,37.5,4.8,2],[-62,68.7,5.6,2],
  [-63.4,87,5.4,2],[-50.6,77.3,7.5,3],[-33.9,77.1,3.7,2],
  [26.9,12.4,19.9,8],[40,16.8,11.8,5],[54,11.2,2.3,1],
  [38.7,45.8,12.7,5],[38.7,48.9,7.2,3],[56.5,62.5,3.8,2],
  [22.3,79.1,18.2,7],[43,82.6,7.9,3],[53.2,76.7,2.2,1],
  [58.1,86,4.9,2],[57.3,91.2,5.3,2],[-7,90.5,3.4,1,18.02],
  [-12.1,7.8,3.7,2,17.57],[7.1,7.3,2.75,1,17.57]
];
// Vertical stands, horizontal cable trays and folded ducts at the edges of banks.
const ducts=[
  [-51,-27,15.2,15.85],[-49,-30.5,19.62,20.24],[-34,-33.4,13.4,19.7],
  [-54.32,-53.67,14.2,36.9],[-55.14,-54.8,20,40],[-23.2,-22.62,26.4,42.8],
  [-24,-19.23,42.3,43.08],[-54.26,-53.47,54,74],
  [26.88,53.4,15,15.87],[32.2,32.8,14.4,18.65],[32.4,45.2,18.33,18.98],
  [51.25,56.3,16.16,16.78],[55.23,55.7,21,41],[54.56,54.95,32.56,37.92],
  [37.23,50.6,44.54,45.22],[37.23,38,45.2,50.11],[51.9,52.25,42.4,49.16],
  [21.8,41.1,82.26,82.94],[21.7,22.4,80.4,82.94],[40.45,41.09,79.2,82.6]
];
function pv(m,e,x,y,t,u,z,night) {
  const silver=tintBy([.775,.787,.77,1],1-.65*night);
  const panel=tintBy([.141,.184,.248,SOLAR],1-.62*night);
  const posts=tintBy([.386,.409,.413,1],1-.68*night);
  const cols=Math.max(1,Math.round((y-x)/1.056));
  const rows=Math.max(1,Math.round((u-t)/2.015));
  const w=(y-x)/cols, d=(u-t)/rows;
  for(let row=0;row<rows;row++){
    const t0=t+d*row,t1=t0+d-.109;
    const upper=z+.65, lower=z+.257;
    e.band(x+.15,y-.15,z,upper-.028,t0+.043,t0+.135,posts);
    e.band(x+.15,y-.15,z,lower-.013,t1-.11,t1-.04,posts);
    e.lip(x,y,lower,upper,t1,t0,silver);
    for(let col=0;col<cols;col++){
      const s=x+col*w;
      e.lip(s+.019,s+w-.019,lower+.019,upper+.006,t1-.031,t0+.021,panel);
    }
  }
}

export function honkanRooftop(m,f,ring,g0,c,night=0,collider=null) {
  if(!f.honRims)return;
  const cap=tintBy([.68,.672,.632,1],1-.65*night);
  const ledge=tintBy([.328,.318,.303,1],1-.65*night);
  const top=f.honTop;
  const solid=(e,x,y,t,u,lo,hi)=>collider?.([e.at(x,t),e.at(y,t),e.at(y,u),e.at(x,u)],g0+lo,g0+hi);
  for(const [i,a,b] of f.honRims) {
    const e=wallFrame(m,ring[i],ring[(i+1)%ring.length],ringDirection(ring),g0);
    solid(e,a,b,-.215,.01,f.height,top);
    if(!m)continue;
    e.band(a-.018,b+.018,f.height-.031,top-.051,-.215,.003,c);
    e.band(a-.051,b+.051,top-.058,top,-.25,.129,cap);
    e.band(a,b,top-.156,top-.073,.005,.071,ledge,false);
  }
  if(f.id==="hon-tower-top"){
    const e=wallFrame(m,ring[3],ring[2],1,g0);
    const x=e.length*.5;
    solid(e,x-1.25,x+1.25,4,6.5,f.height,39.46);
    if(m){
      e.band(x-1.25,x+1.25,f.height,39.26,4,6.5,cap);
      e.band(x-1.31,x+1.31,39.26,39.46,3.94,6.56,ledge);
      for(let i=0;i<8;i++)e.band(1.1,2.51,f.height,f.height+.13,1+i,1.55+i,cap);
    }
  }
  if(!f.honEquipment)return;
  const a=ring[3].map((v,k)=>(v+ring[2][k])/2);
  const e=wallFrame(m,a,ring[2],1,g0);
  const body=tintBy([.729,.72,.683,1],1-.645*night);
  const grate=tintBy([.246,.266,.277,1],1-.573*night);
  const lid=tintBy([.838,.833,.811,ROOF],1-.712*night);
  // The four projecting corner bays have a higher roof. Keep equipment
  // seated on the correct plane, clear of the stair penthouses.
  const level=(s,t)=>Math.abs(s)>56.6 && (t<20.01||t>82.84) ? 14.42:13.22;
  for(const [x,y,t,u,z=13.22] of arrays){
    solid(e,x,y,t,u,z,z+.62);
    if(m)pv(m,e,x,y,t,u,z,night);
  }
  for(const [x,t,width,cols,z=level(x,t)] of banks){
    const gap=width/cols, d=1.93;
    for(let j=0;j<cols;j++){
      const s=x+j*gap,w=gap-.29,height=1.36+.13*((j+cols)%3);
      solid(e,s,s+w,t,t+d,z,z+height+.135);
      if(m)serviceBox(m,wallFrame(m,e.at(s,t),e.at(s+w,t),1,g0+z),w,d,height,body,grate,lid);
    }
    if(m)e.band(x-.1,x+width,z,z+.17,t-.08,t+d+.08,ledge);
  }
  for(const [x,y,t,u] of ducts) {
    solid(e,x,y,t,u,13.22,14.18);
    if(m) {
      e.band(x,y,13.52,14.18,t,u,body);
      for(let i=0,n=Math.ceil(Math.max(y-x,u-t)/2.35);i<n;i++){
        const s=(i+.5)/n;
        const a=x+(y-x)*s,b=t+(u-t)*s;
        if(y-x>u-t)e.band(a-.035,a+.035,13.22,14.236,t-.046,u+.046,cap);
        else e.band(x-.046,y+.046,13.22,14.236,b-.035,b+.035,cap);
      }
    }
  }
}
