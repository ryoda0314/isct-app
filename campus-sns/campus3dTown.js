// Lightweight neighbourhood relief. The survey pipeline is in scripts/ookayama/.
// All dimensions in the data file are decimetres in the local east/north frame.
import { romanceTrees } from "./campus3dRomancePlan.js";
import { greenwayCrowns } from "./campus3dNomiPlan.js";
import { pondCrowns, pondShoots } from "./campus3dPondPlan.js";
import { clayCrownPlane } from "./campus3dWestBridgePlan.js";
import source from "../public/map-3d/ookayama-context.json" with { type: "json" };
import { toLngLat } from "./campus3dFeatures.js";
import { ringDirection, tintBy, up, wallFrame } from "./campus3dEnvelope.js";
import { ROOF } from "./campus3dSunMaterials.js";

let blocks, trees;
const mix=(a,b,k)=>[a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])];
const finite=(v,def)=>Number.isFinite(v)?v:def;
const rnd=s=>{const f=Math.sin(s*54.733+7.13)*6717.32; return f-Math.floor(f);};
const average=p=>p.reduce((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length],[0,0]);

export function townBlocks() {
  return blocks ||= source.blocks.map(([h,ground,pitch,detail,...v])=>{
    const xy=[];
    for(let i=0;i<v.length;i+=2) xy.push([v[i]*.1,v[i+1]*.1]);
    if(pitch<0) xy.push(xy.shift());
    const ridged=Math.abs(pitch)*.1;
    const center=average(xy);
    const seed=1+Math.abs(Math.round(17*center[0]-671*center[1]));
    const height=h*.1, base=0;
    let ridge=null;
    if(ridged && xy.length===4) {
      const [a,b,c,d]=xy;
      const inset=Math.min(.39,.39*Math.hypot(c[0]-b[0],c[1]-b[1])/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])));
      const u=mix(a,d,.5), v=mix(b,c,.5);
      ridge=[mix(u,v,inset),mix(u,v,1-inset)];
    }
    return {xy,center,base,seed,height,heights:xy.map(()=>height-.42*ridged),
      eave:height-ridged,ridge,near:Math.abs(detail)>1,ground:ground*.1};
  });
}

// Survey crown centres overhanging a path, in decimetres -> nearest
// planting strip with 1 m pavement clearance, in the local metre frame.
// Keep the measured crown centres in the source file for comparison.
const verge=new Map([
  ["-1607,2469",[-158.9,246.9]],["-1888,3083",[-189.2,307]],
  ["-2116,2268",[-212,225.5]],["-2216,2268",[-222,225.5]],
  ["-2076,1833",[-208.2,181.4]],["-2800,1847",[-280.6,183.5]],
  ["-1966,1828",[-197.3,180.7]],["-2186,1838",[-219.2,182.1]],
  ["-2510,1847",[-251.7,182.4]],["-2620,1847",[-262.6,183.5]],
  ["-2233,3193",[-224.1,317.7]],["-4537,4189",[-455.4,419.5]],
  ["-2547,3027",[-254,304.1]],["-4131,3375",[-413.4,335.7]],
  ["-3096,2896",[-311.1,290.1]],["-3776,3025",[-377.1,303.6]],
  ["-3846,3040",[-384.3,306]],["-4317,4189",[-430.86,396.36]],
  // The 2023 survey precedes demolition at Midorigaoka. Keep the
  // remaining canopy at the lawn edge, clear of the new wings and yard.
  ["-3812,3910",[-389.13,391.62]],["-3852,4160",[-392.41,413.06]],
  ["-3812,4050",[-391.26,404.79]],["-3903,4565",[-389.95,452.16]],
  ["-4483,4674",[-449.13,471.69]],["-4343,4544",[-434.3,450.58]],
  ["-4258,4725",[-425.87,473.16]],["-3568,4291",[-353.42,430.89]],
  ["-3558,4206",[-352.64,418.48]],["-4377,4029",[-440.49,404.45]],
  ["-927,2130",[-92.7,215.6]],["-1018,2534",[-104.2,253]]
]);
export function townTrees() {
  return trees ||= source.trees.map(([px,py,h,r,z],i)=>{
    // IMG_0406 154–160 s, S__47112195–196: stacked returns from the
    // beam, glass and B2 deck, not trees. Filter the two decimetre keys
    // at source for shadow, walking and rendering consumers alike.
    if((px===852 && py===1657) || (px===896 && py===1807))return null;
    // One trunk between the fence, canopy and court (47054851,
    // 47054854/55, 47112203/04, IMG_1549 199.923–202.860 s).
    // The 16.1 m return is the canopy already represented by
    // ent-evergreen2. Its centroid is not a second tree by the path.
    if(px===1330 && py===2253)return null;
    // 09LD4676, west of the I7 service gate. The high return follows
    // the overhead wire. The shaft at street level is a utility pole.
    if(px===599 && py===-2969)return null;
    // The broad return at the car park covers two very different
    // silhouettes. S__47104039/41/42 and the two 09LD4656 peaks.
    if(px===1135 && py===2688)return null;
    const seed=Math.abs(px+py*391);
    let [x,y]=verge.get(px+","+py)||[px*.1,py*.1];
    // These are crown centroids. On the greenway broad crowns can be
    // overhead, but the actual trunks stand on the verges.
    if(y>152 && y<458 && x>-381 && x<-272) {
      const axis=-325.24-(y-335.7)*.158, d=x-axis;
      if(Math.abs(d)<4.26)x=axis+Math.sign(d||1)*(4.26+rnd(seed)*1.28);
      // Keep the two approaches and the parapet clear.
      if(y>331.6 && Math.abs(y-(335.07+(x+340.31)*.184))<2.44 && x>-349 && x<-299)return null;
    }
    // Cherry avenue along the greenway; the evergreen/deciduous mix away
    // from the avenue is an approximation. LiDAR does not identify species.
    const greenway=x>-357 && x<-294 && y>174 && y<371;
    const pond=x>-206 && x<-144 && y>194 && y<320;
    const kind=greenway?"cherry":rnd(seed)>(pond?.23:.52)?"round":"broad";
    // Crowns over the I9 and International House entrances in
    // 09LD4676. Start with the surveyed crown centres and promote
    // only these trees to the branch, wind and leaf pass.
    const court=px===1226&&py===-4653 || px===707&&py===-5184 ||
      px===1001&&py===-4868 || px===926&&py===-4828;
    const full=court||greenway||pond&&i%3===0||x<-363&&x>-504&&y>344&&i%6===1;
    const spread=r*.1;
    // A single 9 m canopy and peak over the south court. Two coarse
    // samples placed stems on opposite verges. Leave one branching
    // tree at the middle of the canopy, clear of the pedestrian path.
    if(px===747&&py===-5228)return null;
    if(px===707&&py===-5184)
      return {x:71.623,y:-521.375,seed,ground:24.87,h:12.894,r:4.75,kind,full,court,courtForm:"house"};
    if(px===1226&&py===-4653)
      // This point is a crown centre. Below 2.1 m the returns lie
      // farther inboard: place the bole inside the kerb, off the road.
      return {x:123.346,y:-464.683,seed,ground:z*.1,h:9.716,r:3.626,kind,full,court,courtForm:"south"};
    const crownEdge=px===-903 && py===-381 ? clayCrownPlane() : frontPlane(px,py);
    if(crownEdge)return {x,y,seed,ground:z*.1,h:h*.1,r:spread,kind,full:false,crownEdge};
    return {x,y,seed,ground:z*.1,h:h*.1,r:spread,kind,full,court};
  }).filter(Boolean).concat(pondCrowns,[
    {x:113.55,y:268.40,seed:1052143,ground:33.4,h:6.91,r:1.705,kind:"conifer",full:true,storeCrown:"open"},
    {x:114.08,y:270.26,seed:1057206,ground:33.4,h:6.27,r:1.034,kind:"round",full:true,storeCrown:"clipped"},
    // A second, smaller crown between the ramp and I8. It is absent
    // from the sparse context layer. Its trunk position is inferred
    // from the 3-D points at 2.3–5.8m and the left of i9.jpg.
    {x:118.528,y:-448.586,seed:2391,ground:27.73,h:5.79,r:2.617,kind:"broad",full:true,court:true,courtForm:"ramp"},
    // Low crown at s~19.7 behind the main one, rooted inside the bed.
    {x:122.952,y:-469.684,seed:9328,ground:27.75,h:4.26,r:2.257,kind:"round",full:true,court:true,courtForm:"low"}
  ],greenwayCrowns,romanceTrees());
}

// Use the existing wind, petal and autumn-leaf renderer on the promenade.
export function avenueTrees() {
  // Do not renumber the promenade. Its IDs seed growth and flowering.
  let i=0;
  return townTrees().filter(t=>t.full).map(({x,y,h,r,kind,court,courtForm,storeCrown})=>({
    id:storeCrown?"oky-store-"+storeCrown:court?"oky-court-"+Math.round(x*10)+"-"+Math.round(-y*10):"oky-avenue-"+i++,
    ...(storeCrown?{storeCrown,trunkDiameter:storeCrown==="open"?.19:.252}:{}),
    type:"tree",coords:[toLngLat([x,y])],kind,height:h,crown:r*1.95,...(courtForm?{courtForm}:{})
  }));
}

export function townShadeTrees() {
  return townTrees().filter(t=>!t.full).map(({x,y,h,r,kind})=>({
    x,y,h,base:0,radius:.18,spread:r*1.5,species:kind==="broad"?"zelkova":"evergreen",
    limbs:[],crowns:[[x,y,h*.72,r],[x+r*.31,y-r*.24,h*.61,r*.73]]
  }));
}

// Ground and ridge sampled by both the geometry pass and walking collision.
export function blockRoof(b,ground) {
  const g=finite(ground(...b.center),b.ground);
  const z=g+b.height, e=g+b.eave;
  if(!b.ridge) return {g,e,z,at:()=>z};
  const at=(x,y)=>{
    const [a,b1,c,d]=b.xy;
    const side=(p,q,r)=>((x-p[0])*(q[1]-p[1])-(y-p[1])*(q[0]-p[0]))/
      ((r[0]-p[0])*(q[1]-p[1])-(r[1]-p[1])*(q[0]-p[0]));
    const [u,v]=b.ridge;
    const t=Math.min(1,side(a,b1,u),side(b1,c,v),side(c,d,v),side(d,a,u));
    return e+(z-e)*Math.max(0,t);
  };
  return {g,e,z,at};
}

const tiles=[
  [.35,.385,.425,1],[.44,.49,.51,1],[.365,.42,.455,1],[.48,.45,.41,1],[.43,.48,.465,1],
  [.32,.395,.475,1],[.52,.35,.30,1],[.28,.32,.355,1],[.53,.515,.48,1],[.38,.405,.41,1],
];

function addHouse(mesh,b,ground,night) {
  const {xy,seed,ridge,near}=b;
  const {g,e,z}=blockRoof(b,ground);
  const direction=ringDirection(xy);
  const floors=Math.max(1,Math.round(b.eave/3.17));
  const bottom=g-Math.max(2.9,b.eave/floors);
  const shade=rnd(seed);
  // UV in the packed colour channels: at most 32 bays and 16 storeys.
  // No windows, balcony rails or bits of trim are instantiated per house.
  const mat=.77+.052*night;
  for(let i=0;i<xy.length;i++) {
    const a=xy[i], c=xy[(i+1)%xy.length], dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy);
    if(l<.01) continue;
    const n=[direction*dy/l,-direction*dx/l,0];
    const bays=l<2.56||rnd(seed+5*i)<.1?0:Math.min(32,Math.max(1,Math.round(l/(2.83+shade*1.67))));
    const t=Math.min(1,(floors+1)/16);
    mesh.quadColors([[a,bottom],[c,bottom],[c,e],[a,e]],n,[[0,0,shade,mat],[bays/32,0,shade,mat],[bays/32,t,shade,mat],[0,t,shade,mat]]);
  }
  const sun=1-.6*night;
  if(!ridge) {
    // Low rise flat roofs vary between zinc, bituminous felt and concrete.
    const tone=(.368+.28*rnd(seed+23))*sun;
    const clay=rnd(seed+26)<.15;
    const color=[tone*(clay?1.07:.967),tone*1.011,tone*(clay?.89:1.045),ROOF];
    mesh.polygon([xy],z,up,color);
    if(near&&xy.length<=9) {
      const cap=tintBy(color,1.18);
      const rim=xy.map(p=>mix(b.center,p,.952));
      for(let i=0;i<xy.length;i++){
        const j=(i+1)%xy.length;
        mesh.quad([[xy[i],z+.12],[xy[j],z+.12],[rim[j],z+.12],[rim[i],z+.12]],up,cap);
      }
      const u=xy[0],v=xy[1],l=Math.hypot(v[0]-u[0],v[1]-u[1]);
      if(l>4.3 && rnd(seed-1)>.47) {
        const a=mix(u,b.center,.69),f=wallFrame(mesh,a,[a[0]+v[0]-u[0],a[1]+v[1]-u[1]],-direction,z);
        const s=Math.min(2.14,l*.16),h=b.height>10?1.41:.76;
        f.band(0,s,0,h,0,s*.86,tintBy(cap,.843));
        f.face(s*.08,s*.92,h*.27,h*.79,s*.86+.042,tintBy(color,.44));
        f.band(-.06,s+.06,h,h+.11,-.05,s*.86+.05,cap,false);
      }
    }
    return;
  }
  const top=tintBy(tiles[Math.floor(rnd(seed+1)*tiles.length)],sun);
  const [a,c,d,f]=xy.map(p=>mix(b.center,p,near?1.044:1.017));
  const [u,v]=ridge;
  for(const [p,q,r,s] of [[a,c,v,u],[d,f,u,v]])mesh.quad([[p,e],[q,e],[r,z],[s,z]],null,top);
  for(const [p,q,r] of [[c,d,v],[f,a,u]]) {
    const dx=q[0]-p[0],dy=q[1]-p[1], l=Math.hypot(dx,dy)||1;
    const k=(z-e)*l/Math.max(.01,Math.abs(dx*(r[1]-p[1])-dy*(r[0]-p[0]))), t=1/Math.hypot(1,k);
    const n=[direction*dy*k*t/l,-direction*dx*k*t/l,t];
    mesh.vert(p,e,n,top);mesh.vert(q,e,n,top);mesh.vert(r,z,n,top);
  }
}

// Two staggered rings, each with its own asymmetry. Shade the underside
// and avoid aligning branch tips with one another across adjacent trees.
function cluster(m,x,y,z,r,h,col,seed) {
  const pole=(dz,tone)=>[[x+.103*r*dz,y+.08*r],z+h*dz,[0,0,dz],tintBy(col,tone)];
  const apex=pole(1,1.14),low=pole(-1,.48);
  function ring(j,high) {
    const a=seed+(j+(high?.49:.01))*Math.PI*.4;
    const c=Math.cos(a),s=Math.sin(a),key=seed*3+j+(high?5:0);
    const k=.79+.28*rnd(key),dz=(rnd(key+.721)-.52)*.35+(high?.444:-.341);
    const norm=Math.hypot(c,s,dz);
    const tone=(high?.94:.68)*(.93+.21*rnd(key-9.1));
    return [[x+r*k*c,y+r*k*s],z+h*dz,[c/norm,s/norm,dz/norm],tintBy(col,tone)];
  }
  const A=[],B=[];
  for(let j=0;j<5;j++){A.push(ring(j,true));B.push(ring(j,false));}
  for(let j=0;j<5;j++){
    const i=(j+1)%5;
    m.vert(...A[j]);m.vert(...A[i]);m.vert(...apex);
    m.vert(...B[j]);m.vert(...B[i]);m.vert(...A[j]);
    m.vert(...B[i]);m.vert(...A[i]);m.vert(...A[j]);
    m.vert(...B[i]);m.vert(...B[j]);m.vert(...low);
  }
}
function woody(m,a,b,r0,r1,col) {
  const tri=[[1,0],[-.5,.866],[-.5,-.866]];
  const p=(q,j,w)=>[[q[0]+tri[j][0]*w,q[1]+tri[j][1]*w],q[2]];
  for(let i=0;i<3;i++) {
    const j=(i+1)%3,k=(i+2)%3;
    m.quad([p(a,i,r0),p(a,j,r0),p(b,j,r1),p(b,i,r1)],[-tri[k][0],-tri[k][1],0],col);
  }
}
// The two trees against the north wall and one beside the diagonal
// walkway keep their measured trunk centres and their outer crowns.
// Store an inward clipping plane for the coarse and near leaf passes.
const nx=-.317304656,ny=.948323655;
function frontPlane(px,py){
  const wall=(x,y,p)=>[x,y,p+79.1*x+284.4*y];
  if((px===665 && py===3022)||(px===835 && py===3072))return wall(nx,ny,19.39);
  if(px===840 && py===2732){
    const len=Math.hypot(1,.528);
    return wall((ny-.528*nx)/len,(-nx-.528*ny)/len,(9.8-.528*15.35)/len+2.016);
  }
}
function prune(m,[a,b,c,soffit=-Infinity]){
  const outside=([x,y],z)=>{
    // Let the crown widen below a raised walkway. Its trunk still
    // coincides with the survey and the street-level collision body.
    const d=Math.max(0,c-a*x-b*y-1.68*Math.max(0,soffit-z));
    return [x+a*d,y+b*d];
  };
  return {
    vert:(p,z,...attrs)=>m.vert(outside(p,z),z,...attrs),
    quad:(q,...attrs)=>m.quad(q.map(([p,z])=>[outside(p,z),z]),...attrs)
  };
}
export function addTownTree(m,tree,ground,night) {
  if(tree.crownEdge)m=prune(m,tree.crownEdge);
  const {x,y,seed,h,r,kind}=tree;
  const z=finite(ground(x,y),tree.ground);
  const k=(.88+.315*rnd(seed))*(1-night*.69),dense=kind==="round";
  const leaves=dense?[(.215+.11*rnd(seed-8))*k,.401*k,.192*k,.984]:[.387*k,.509*k,.204*k,.836];
  const bark=[.304*k,.247*k,.202*k,1];
  const trunk=Math.min(.37,h*.022);
  const limb=[x+r*.074,y-r*.065,z+h*.62];
  woody(m,[x,y,z-.51],limb,trunk,.30*trunk,bark);
  const w=dense?.334:.289;
  cluster(m,x,y,z+h*(1-w),r*.76,h*w,leaves,seed);
  if(h>4.2)for(let j=0;j<(h>9?5:3);j++) {
    const a=seed+j*2.39996,c=Math.cos(a),s=Math.sin(a);
    const k0=.452+.198*rnd(seed+j), q=Math.min(.759,Math.max(.48+.23*rnd(seed-j),2.25/h+.212));
    const X=x+r*.55*c,Y=y+r*.55*s,Z=z+h*q;
    woody(m,[x,y,z+h*(q*.64)],[X,Y,Z],trunk*.59,.036,bark);
    if(!dense) {
      woody(m,[X,Y,Z],[X+.39*c*r,Y+.265*s*r,Z+.19*h],.064,.014,bark);
      woody(m,[X,Y,Z],[X-.24*s*r,Y+.286*c*r,Z+.209*h],.042,.012,bark);
    }
    cluster(m,X,Y,Z,r*k0,h*(.174+.052*rnd(seed+14*j)),tintBy(leaves,.86+.23*rnd(seed-j*3)),seed+j*3);
  }
}

function overhang(m,ground,night) {
  for(const [key,dx,dy,rise] of pondShoots){
    const {x,y,h,r,seed,ground:datum}=pondCrowns[key];
    const z=finite(ground(x,y),datum);
    const w=1-.67*night;
    const bark=[.225*w,.208*w,.147*w,1];
    const green=[.213*w,.339*w,.127*w,.984];
    const origin=[x+r*.074*2.68/(h*.62),y-r*.065*2.68/(h*.62),z+2.68];
    const at=(t,d,H)=>[x+dx*t-dy*d,y+dy*t+dx*d,z+H];
    const elbow=at(.45,.026,rise*.865);
    woody(m,origin,elbow,.173,.105,bark);
    for(let i=-1;i<=1;i++){
      const v=i*.31,H=rise+.39*i;
      const split=at(.74,.68*v,H-.268);
      const tip=at(i?.89:1.073,v,H);
      woody(m,elbow,split,.087,.045,bark);
      woody(m,split,tip,.051,.017,bark);
      for(let j=-1;j<=1;j++){
        const k=seed+i*7+j*23;
        const pos=at((i?.886:1.01)+.125*rnd(k),v+.106*j,H-.14+.516*rnd(k+1));
        const rad=.807+.84*rnd(k-1);
        cluster(m,...pos,rad,rad*.61,tintBy(green,.79+.436*rnd(k)),k);
      }
    }
  }
}

export function addTown(m,ground,night) {
  overhang(m,ground,night);
  for(const b of townBlocks()) addHouse(m,b,ground,night);
  for(const t of townTrees()) if(!t.full) addTownTree(m,t,ground,night);
}
