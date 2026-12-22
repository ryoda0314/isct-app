import earcut from "earcut";
import { wallPlanting, islandSaplings } from "./campus3dSouthFivePlants.js";
import { i1xy, northBed } from "./campus3dIshikawadaiPlan.js";
import { courtyardTree } from "./campus3dIshikawadaiCourtTrees.js";
import { courtCherry, approachCherry } from "./campus3dIshikawadaiCherry.js";
import { libraryCedar } from "./campus3dLibraryCedar.js";
import { noticeTree, promenadeCherry, youngCherry } from "./campus3dPromenadeTrees.js";
import { lawnGinkgo } from "./campus3dLawnGinkgo.js";
import { laneTree } from "./campus3dLaneTrees.js";
import { cafeBorder, roofMeadow } from "./campus3dGateGarden.js";
import { courtShoots } from "./campus3dSouthCourtShoots.js";
import { coopGinkgo } from "./campus3dSouthGinkgo.js";
import { lowerGinkgo } from "./campus3dSouthWalkTrees.js";
import { addLimb, hashStr, seeded } from "./campus3dMesh.js";
import {
  densify,
  distToRing,
  offsetLine,
  offsetRingBy,
  pointInRing,
  railGround,
  ringArea,
  roofBoards,
  toLngLat,
  toXY,
} from "./campus3dFeatures.js";
import { roofCeiling } from "./campus3dInterior.js";

// Site references in campus-reconstruction: wood-deck S__47104047–59 (forks/supports),
// library S__47112225–29 (clipped slope), and taki-plaza S__47112196 (roof planting).
export const PLANT_PART = { trunk: 0, branch: 1, leaf: 2, litter: 3, shrub: 4, herb: 5, panicle: 6, veined: 7, thicket: 8 };
const TAU = Math.PI * 2;
const BARK = [0.32, 0.285, 0.23, 1],
  CHERRY_BARK = [0.225, 0.215, 0.184, 1];
const mix = (a, b, t) => a.map((v, i) => v + t * (b[i] - v));
const radial = (p, az, r, dz) => [p[0] + r * Math.cos(az), p[1] + r * Math.sin(az), p[2] + dz];
const unit = (v) => {
  const n = Math.hypot(...v) || 1;
  return v.map((x) => x / n);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Consecutive segments share each ring. Old cherry scaffolds bend and taper continuously.
function bough(m, pts, radii, color, sides = 7) {
  if (m.shade && radii[0] >= (m.shade.promenade ? .039 : .065))
    m.shade.limbs.push(pts.map((p,i) => [p[0],p[1],p[2],radii[i]]));
  if (sides >= 8 && radii[0] > 0.12) {
    const path = [pts[0]],
      widths = [radii[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i],
        a = pts[i - 1],
        b = pts[i + 1];
      const near = (q) => Math.min(0.26, (1.6 * radii[i]) / (Math.hypot(...q.map((v, k) => v - p[k])) || 1));
      const incoming = near(a),
        outgoing = near(b);
      const left = mix(p, a, incoming),
        right = mix(p, b, outgoing);
      path.push(left, mix(p, mix(left, right, 0.5), 0.5), right);
      widths.push(
        radii[i] + (radii[i - 1] - radii[i]) * incoming,
        radii[i],
        radii[i] + (radii[i + 1] - radii[i]) * outgoing,
      );
    }
    pts = [...path, pts.at(-1)];
    radii = [...widths, radii.at(-1)];
  }
  const direction = unit(pts.at(-1).map((v, j) => v - pts[0][j]));
  const ref = Math.abs(direction[0]) < 0.72 ? [1, 0, 0] : [0, 1, 0];
  const rings = pts.map((p, i) => {
    const before = pts[Math.max(0, i - 1)],
      after = pts[Math.min(pts.length - 1, i + 1)];
    const axis = unit(after.map((v, j) => v - before[j])),
      u = unit(cross(axis, ref)),
      v = cross(axis, u);
    return Array.from({ length: sides }, (_, k) => {
      const a = (k * TAU) / sides,
        normal = u.map((x, j) => x * Math.cos(a) + v[j] * Math.sin(a));
      const radius = radii[i] * (1 + 0.075 * Math.sin(3 * a + i * 0.3) + 0.05 * Math.cos(5 * a));
      return { p: p.map((x, j) => x + radius * normal[j]), normal };
    });
  });
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const n = (k + 1) % sides,
        a = rings[i - 1],
        b = rings[i];
      for (const v of [a[k], a[n], b[n], a[k], b[n], b[k]]) m.vert(v.p, v.p[2], v.normal, color);
    }
  for (const [index, sign] of [
    [0, -1],
    [rings.length - 1, 1],
  ]) {
    const normal = unit(subtractAlong(pts, index)).map((x) => sign * x),
      rim = rings[index];
    for (let k = 0; k < sides; k++) {
      const next = (k + 1) % sides;
      for (const point of [pts[index], rim[sign > 0 ? k : next].p, rim[sign > 0 ? next : k].p])
        m.vert(point, point[2], normal, color);
    }
  }
  return rings;
}

function subtractAlong(points, index) {
  const a = points[Math.max(0, index - 1)],
    b = points[Math.min(points.length - 1, index + 1)];
  return b.map((v, i) => v - a[i]);
}

// A terminal shoot grows directly out of a scaffold or a side twig. The shared
// mesh contains its woody axes, petioles and individual three-dimensional blades.
function foliage(m, end, radius, depth, tree, density, parent = end) {
  if (m.shade) m.shade.crowns.push(m.shade.promenade ?
    [...end,radius,depth,...parent] : [end[0], end[1], end[2], radius, depth]);
  const { rnd, kind, base, h, p } = tree;
  const outward = Math.atan2(end[1] - p[1], end[0] - p[0]);
  const phase = rnd() * TAU;
  const count = Math.max(3, Math.ceil(density * 0.63));
  for (let k = 0; k < count; k++) {
    const angle = phase + k * 2.39996 + (rnd() - 0.5) * 0.58;
    const az = outward + Math.atan2(Math.sin(angle), Math.cos(angle) + 0.34);
    const root = mix(end, parent, (k / count) * 0.51);
    const pitch = kind === "cedar" ? -0.36 + rnd() * 0.47 : -0.48 + 1.43 * rnd();
    const size = radius * (0.85 + 0.46 * rnd());
    const shade = (tree.leafShade ?? 1) * Math.min(1.09, 0.61 + (0.34 * (root[2] - base)) / h + 0.13 * rnd());
    const roll = (rnd() - 0.5) * 1.32,
      width = size * (0.82 + 0.36 * rnd()),
      height = Math.min(size * 1.12, depth * 1.38),
      seed = rnd();
    m.shoot(kind, root, az, pitch, roll, size, width, height, shade, seed);
    if (k === 0 || k === Math.floor(count / 2) || (count >= 8 && k === count - 2))
      m.shoot(kind, root, az, pitch, roll, size * 1.05, width * 1.24, height * 1.17, shade, seed, "cover");
  }
}

function shrubShoot(m, root, az, tilt, w, h, shade, rnd) {
  const length = Math.min(w * 0.64, h * 1.1);
  m.shoot("shrub", root, az, tilt, (rnd() - 0.5) * 0.74, length, w * 0.51, h * 0.56, shade, rnd());
}

function twigFork(m, a, b, radius, az, t) {
  const { rnd, bark } = t,
    length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  m.part(PLANT_PART.branch);
  addLimb(m, a, b, radius, Math.max(0.008, radius * 0.25), bark, 4);
  for (const side of [-1, 1]) {
    const start = mix(a, b, 0.5 + rnd() * 0.3);
    addLimb(
      m,
      start,
      radial(start, az + side * (0.4 + rnd() * 0.5), length * 0.37, length * (0.15 + rnd() * 0.22)),
      radius * 0.4,
      0.009,
      bark,
      3,
    );
  }
}

function branchingTree(m, t, cherry) {
  const { p, base, h, w, tr, rnd, bark } = t,
    young = w < 5;
  const root = [...p, base],
    az0 = rnd() * TAU;
  const fork = radial(
    root,
    az0,
    tr * (cherry ? 0.8 : 0.3),
    t.forkHeight ?? h * (cherry ? (young ? 0.3 : 0.19) : 0.33),
  );
  m.part(PLANT_PART.trunk);
  bough(
    m,
    [[...p, base - 0.13], radial(root, az0, tr * 0.15, h * 0.055), fork, radial(fork, az0, tr * 0.63, tr * 0.97)],
    [tr * 1.45, tr * 1.04, tr * 0.89, tr * 0.12],
    bark,
    young ? 8 : 18,
  );
  if (cherry && !young) {
    // The old wood above the bench has swollen collars and short, healed pruning cuts.
    for (let k = 0; k < 3; k++) {
      const a = az0 + k * 2.19 + rnd() * 0.37,
        at = mix(root, fork, 0.4 + 0.15 * k);
      const base = radial(at, a, tr * 0.64, 0);
      bough(
        m,
        [base, radial(base, a, tr * 0.44, tr * 0.17), radial(base, a, tr * 0.65, tr * 0.32)],
        [tr * 0.53, tr * 0.41, tr * 0.19],
        bark,
        11,
      );
    }
  }
  if (!young)
    for (let i = 0; i < 5; i++) {
      const a = az0 + (i * TAU) / 5 + rnd() * 0.55;
      bough(
        m,
        [
          radial(root, a, tr * 1.8, -0.04),
          radial(root, a, tr * 0.86, tr * 0.4),
          radial(root, a, tr * 0.55, tr * 1.5),
        ],
        [tr * 0.14, tr * 0.3, tr * 0.23],
        bark,
        5,
      );
    }
  const n = young ? 5 : cherry ? 6 : 7;
  for (let k = 0; k < n; k++) {
    const az = az0 + (k * TAU) / n + (rnd() - 0.5) * 0.55,
      leader = k < 2;
    const reach = w * (leader ? 0.12 + rnd() * 0.09 : 0.31 + rnd() * 0.07);
    const endZ = h * (leader ? 0.81 + rnd() * 0.045 : (cherry ? 0.43 : 0.62) + rnd() * 0.13);
    const start = mix(root, fork, 0.75 + 0.25 * rnd());
    const elbow = radial(
      start,
      az + (rnd() - 0.5) * (cherry ? 1.1 : 0.6),
      reach * 0.39,
      (base + endZ - start[2]) * (cherry ? 0.6 : 0.4),
    );
    const end = radial(root, az, reach, endZ);
    const r0 = tr * (young ? 0.42 : 0.54 + rnd() * 0.17);
    m.part(PLANT_PART.branch);
    const tip = radial(end, az + 0.27, Math.min(w * 0.068, reach * 0.32), h * (leader ? 0.09 : 0.065));
    bough(m, [start, elbow, end, tip], [r0, r0 * 0.67, r0 * 0.25, 0.013], bark, young ? 5 : 8);
    const radius = Math.min(w * 0.135, h * 0.21) * (0.85 + rnd() * 0.2);
    foliage(m, end, radius, radius * (cherry ? 0.73 : 0.96), t, young ? 6 : 15, elbow);
    const forks = young ? 3 : 5;
    for (let j = 0; j < forks; j++) {
      const a = az + (j / (forks - 1) - 0.5) * 1.85 + (rnd() - 0.5) * 0.25,
        from = mix(elbow, end, 0.18 + (j / (forks + 1)) * 0.77);
      const tip = radial(
        from,
        a,
        Math.min(w * 0.16, reach * 0.65) * (0.6 + rnd() * 0.52),
        h * (leader ? 0.08 : 0.08 + rnd() * 0.13),
      );
      twigFork(m, from, tip, r0 * 0.25, a, t);
      foliage(m, tip, radius * (0.66 + rnd() * 0.29), radius * 0.63, t, young ? 4 : 9, from);
    }
  }
}

// 本館前の成木。高さ15/19/23mでの複数反射の広がりと、正面から
// 見た枝下高を合わせる。主枝は先端へ垂れ、葉の房は側枝で重なる。
function deodar(m,t,profile) {
  const {p,base,h,w,tr,rnd,bark}=t;
  const root=[...p,base];
  const angle=rnd()*TAU, lean=(.15+.6*rnd())*tr;
  const tip=profile ? [p[0]+profile.dx,p[1]+profile.dy,base+h*.979] : radial(root,angle,lean,h*.984);
  const axis=k=>profile ? [p[0]+profile.dx*k*k,p[1]+profile.dy*k*k,base+(tip[2]-base)*k] : mix(root,tip,k);
  const low=.192+.057*rnd(),rad=w*(.572+.048*rnd());
  m.part(PLANT_PART.trunk);
  bough(m,[[...p,base-.17],axis(.041),axis(.32),axis(.66),axis(.84),tip],
    [tr*1.265,tr*.996,tr*.815,tr*.522,tr*.261,.041],bark,11);
  m.part(PLANT_PART.branch);
  const phase=rnd()*TAU;
  for(let i=0;i<6;i++){
    const a=phase+i*1.0472;
    bough(m,[mix(root,tip,.026),radial(root,a,tr*.97,.16),radial(root,a,tr*2.03,-.076)],
      [tr*.359,tr*.346,.049],bark,5);
  }
  const whorls=profile ? 12 : 15;
  for(let k=0;k<whorls;k++){
    const v=k/(whorls-1);
    const band=Math.min(3,Math.floor(v*4)), fraction=v*4-band;
    const reach=profile ? profile.radii[band]*(1-fraction)+profile.radii[band+1]*fraction
      : rad*(1-.842*Math.pow(v,2.55));
    const spread=reach*(.931+.11*rnd());
    const count=profile ? (v>.82?5:7) : k<2?6:k>11?6:8;
    const phaseV=phase+2.4*k+.46*rnd();
    for(let j=0;j<count;j++){
      const a=phaseV+TAU*j/count+.25*(rnd()-.5);
      const z=low+v*(.969-low)+(profile?.023:.031)*(rnd()-.46);
      const r=spread*(.792+.266*rnd()),start=axis(z);
      const lift=r*(.147+.09*rnd()), droop=.14+.49*rnd();
      const elbow=radial(start,a+.08*(rnd()-.5),r*.39,lift*.774);
      const end=radial(start,a,r*.758,lift-.39*droop);
      const thickness=tr*(.241-.16*v)*(.8+.36*rnd());
      bough(m,[start,elbow,end],[thickness,thickness*.61,.021],bark,4);
      const length=Math.max(.58,Math.min(r*.53,2.564));
      if(m.shade){
        m.shade.crowns.push([end[0],end[1],end[2]-.18,length*.758,length*.354]);
        m.shade.crowns.push([elbow[0],elbow[1],elbow[2],length*.684,length*.388]);
      }
      // All instances share one geometry. The distant canopy samples the
      // same branches as the near view so the silhouette stays in place.
      const fill=(at,az,pitch,l,w,h,tone,cover)=>{
        const shade=(.698+.224*v+.121*rnd())*tone*(profile?1.18:1);
        const roll=.54*(rnd()-.5),seed=rnd();
        m.shoot("deodar",at,az,pitch,roll,l,w,h,shade,seed);
        if(cover)m.shoot("deodar",at,az,pitch,roll,l*1.07,w*1.28,h*1.18,shade,seed,"cover");
      };
      fill(elbow,a,.12,length*1.088,length*1.58,length*1.59,.98,true);
      fill(end,a,-.108-droop*.19,r*.32,length*.854,length,.95,true);
      for(let side=-1;side<2;side+=2) {
        const turn=side*(.587+.29*rnd());
        fill(mix(elbow,end,.38),a+turn,-.162+.12*rnd(),length*.992,length*1.37,length,1.03,true);
        fill(mix(start,elbow,.611),a+side*.98,.022+rnd()*.215,length*.825,length,length*1.05,.76,false);
        fill(mix(elbow,end,.88),a+turn*.75,-.193-.21*rnd(),length*.67,length*.85,length*.871,1,false);
      }
    }
  }
  for(let i=0;i<9;i++){
    const a=i*2.4,at=mix(root,tip,.938+i*.006);
    for(const effect of ["crown","cover"])m.shoot("deodar",at,a,.46+i*.076,0,.73,.54,.46,.99,.13*i,effect);
  }
}

// 南4・6号館の並木。強く切り戻した太い枝の先から、細い枝が
// 上向きに何本も伸びる。歩道側の低い位置には短い胴吹きも残す。
// Lower fans of one ginkgo at South 5. The upper trunk and seasonal
// shoots stay on the street-tree model. The laser returns 2–5 m above
// the paving shift from the ramp side to the far side of the trunk.
function southFiveSpurs(m,t,root,top){
  const {tr,h,bark,rnd}=t;
  // Axes are along the east footway and out over the ramp respectively.
  const pt=(s,d,z)=>[root[0]+.13351*s+.99105*d,root[1]+.99105*s-.13351*d,root[2]+z];
  const fans=[[2.026,.969,.833,2.726],[2.09,-.471,.698,2.997],[2.117,-1.312,.588,3.433],
    [2.188,.254,-.493,2.915],[2.494,-1.522,1.66,3.513],[2.62,-.224,1.316,3.661],
    [3.104,-1.269,-.552,4.323],[3.321,-1.481,-.833,4.801],[3.26,.503,.819,4.263],
    [3.536,-.843,.288,5.246],[3.736,-1.127,1.371,5.59]];
  const low={...t,leafShade:1.39};
  for(const [z,s,d,rise] of fans){
    const start=mix(root,top,z/(h*.97)),a=pt(.48*s,.48*d,z+.347*(rise-z));
    const b=pt(.74*s+.123*d,.74*d-.123*s,z+.61*(rise-z)),c=pt(s,d,rise);
    const u=pt(s*.837-d*.263,d*.837+s*.263,rise+.121);
    m.part(PLANT_PART.branch);
    bough(m,[start,a,b,c],[tr*.198,.044,.023,.009],bark,5);
    bough(m,[a,u],[.026,.007],bark,4);
    const v=.438+.117*rnd();
    foliage(m,c,v,v*.946,low,12,b);
    foliage(m,u,v*.835,v*.937,low,9,a);
    foliage(m,b,v*.749,v*.851,low,7,a);
  }
}

function streetGinkgo(m,t,root,top) {
  const {w,h,tr,bark,rnd}=t;
  const at=q=>mix(root,top,q);
  const clear=t.canopyApron ? 2.43/h : Math.min(.33,Math.max(.164,(2.94+.64*rnd())/h));
  const phase=rnd()*TAU, reach=.92+.18*rnd();
  const n=(t.canopyApron?27:t.avenuePit?31:17)+Math.floor(4*rnd());
  for(let i=0;i<n;i++) {
    const q=(i+.66*rnd())/n;
    const start=at(clear+(.915-clear)*q);
    const a=phase+2.399963*i+(.5-rnd())*.76;
    const bend=(rnd()>.5?-1:1)*(.21+.59*rnd());
    const spread=(.28+.73*Math.pow(Math.sin(.24+q*2.94),.56))*(.82+.28*rnd());
    const skirt=t.canopyApron ? Math.max(0,1-2.5*q) : 0;
    // The first three entrance trees have a broad tier at 5–9 m and
    // taper above it. The original 17 spars left open holes in the skirt.
    const width=t.avenuePit ? 1.31-.47*q : 1;
    const s=reach*Math.min(w*.293,h*.177)*(spread+.558*skirt)*width;
    const dz=Math.min(top[2]-start[2]-.14,h*(.12+.1*rnd())*(1-.32*q)*(1-.87*skirt));
    const r=tr*(.397-.283*q)*(.81+.41*rnd());
    const joint=radial(start,a,s*.55,dz*(.29+.16*rnd()));
    const elbow=radial(joint,a+bend*.53,s*.21,dz*.204);
    const end=radial(elbow,a-bend*.26,s*.174,dz*.396);
    const fork=radial(joint,a-bend*1.87,s*.412,dz*(.32+.31*rnd()));
    m.part(PLANT_PART.branch);
    bough(m,[start,joint,elbow,end],[r,r*.77,r*.43,.014],bark,i<5?6:5);
    bough(m,[joint,fork],[r*.53,.009],bark,4);
    const r0=Math.min(1.31,w*(.151+.039*rnd()))*(.61+.39*spread);
    foliage(m,end,r0,r0*1.09,t,15,elbow);
    foliage(m,fork,r0*.99,r0*1.13,t,14,joint);
    foliage(m,elbow,r0*.88,r0*.99,t,10,joint);
    if(i%3!==2){
      const spur=radial(elbow,a+bend*1.87,s*.28,dz*.247);
      bough(m,[elbow,spur],[r*.36,.008],bark,3);
      foliage(m,spur,r0*.81,r0*.85,t,9,elbow);
    }
  }
  // A handful of short spurs retain their knuckles through the winter.
  const lo=Math.min(.24,2.34/h), shoots=5+Math.floor(4*rnd());
  for(let k=0;k<shoots;k++) {
    const z=lo+(.47-lo)*(k+rnd())/shoots;
    const a=phase+2.4*k+1.39*rnd();
    const start=at(z), stump=radial(start,a,tr*(1.19+.48*rnd()),.255+.35*rnd());
    const tip=radial(stump,a+rnd()-.5,.085+.13*rnd(),.3+.47*rnd());
    bough(m,[start,stump,tip],[tr*.276,tr*.16,.009],bark,5);
    if(k>0||rnd()>.42){
      foliage(m,stump,.398,.46,t,9,start);
      foliage(m,tip,.427,.478,t,8,stump);
    }
  }
  for(let i=0;i<4;i++)foliage(m,at(.923+i*.021),w*.111,w*.118,t,9,at(.874));
}

function tieredTree(m, t, sp) {
  const { p, base, h, w, tr, rnd, bark } = t,
    root = [...p, base],
    top = radial(root, rnd() * TAU, tr * 0.75, h * 0.97);
  const mature = sp === "ginkgo" && tr >= .31;
  m.part(PLANT_PART.trunk,t.workshopTree==="s4av-ginkgo-11" ? 1 : 0);
  if (mature) {
    // Irregular flutes widen into exposed roots at pavement level. A continuous
    // ring gives the trunk a different outline as the walker goes around it.
    const phase=p[0]*.19+p[1]*.07, sides=28;
    const levels=[[-.045,1.44,.56],[.075,1.23,.44],[.32,1.04,.24],[.78,.97,.10],[1.38,.92,.035]];
    const rings=levels.map(([z,r,amplitude])=>Array.from({length:sides},(_,i)=>{
      const a=i*TAU/sides, lobes=.54*Math.cos(a*5+phase+.11*z)+.29*Math.cos(a*3-phase)+.17*Math.sin(7*a+phase);
      return radial(root,a,tr*(r+amplitude*lobes),z);
    }));
    for(let band=1;band<rings.length;band++) for(let i=0;i<sides;i++){
      const j=(i+1)%sides, a=rings[band-1][i], b=rings[band-1][j], c=rings[band][j], d=rings[band][i];
      const normal=unit(cross(b.map((v,k)=>v-a[k]),d.map((v,k)=>v-a[k])));
      for (const v of [a,b,c,a,c,d]) m.vert(v,v[2],normal,bark);
    }
  }
  bough(
    m,
    [[...p, base - 0.15], mix(root, top, 0.1), mix(root, top, 0.55), top],
    [tr * (mature ? .95 : 1.34), tr * 0.97, tr * 0.6, tr * 0.08],
    bark,
    mature ? 14 : 9,
  );
  if (mature && t.lawnCrown) {
    lawnGinkgo(m,t,root,top,{part:PLANT_PART,bough,foliage});
    return;
  }
  if (mature && t.street) {
    streetGinkgo(m,t,root,top);
    if(t.southFiveTree)southFiveSpurs(m,t,root,top);
    if(t.workshopTree)lowerGinkgo(m,t,root,top,bough,foliage,PLANT_PART.branch);
    if(t.coopGinkgo)coopGinkgo(m,t,bough,foliage,PLANT_PART.branch);
    return;
  }
  const conifer = sp === "cedar",
    ginkgo = sp === "ginkgo",
    tiers = conifer ? 8 : ginkgo ? 7 : 6,
    clear = conifer ? t.clear : t.verge ? .10 : ginkgo ? 0.22 : 0.3;
  for (let k = 0; k < tiers; k++) {
    const u = (k + 0.25) / tiers,
      z = clear + u * (0.95 - clear);
    const width = t.verge ? Math.pow(Math.sin(Math.PI*(.28+u*.7)),.58) : conifer
      ? 1 - 0.86 * u
      : (ginkgo ? Math.pow(1 - u, 0.65) : Math.sin(Math.PI * (0.17 + u * 0.76))) * (ginkgo ? 1 : 1.05);
    const count = conifer ? 6 : mature ? 5 : ginkgo ? 4 : 5,
      phase = rnd() * TAU;
    for (let i = 0; i < count; i++) {
      const a = phase + (i * TAU) / count + (rnd() - 0.5) * 0.5,
        start = mix(root, top, z);
      const r = w * 0.38 * width * (0.83 + 0.18 * rnd()),
        rise = t.verge ? h*(.064*u+.021) : conifer ? 0.04 * h : (ginkgo ? 0.13 : 0.09) * h * (1 - 0.55 * u);
      const end = radial(start, a, r, rise),
        mid = radial(start, a + 0.13, r * 0.52, rise + (conifer ? 0.025 * h : -0.05 * h));
      m.part(PLANT_PART.branch);
      bough(m, [start, mid, end], [tr * (0.37 - 0.2 * u), tr * (0.19 - 0.09 * u), 0.021], bark, 5);
      const cr = Math.max(w * 0.045, w * (conifer ? 0.15 : ginkgo ? 0.14 : 0.2) * width);
      foliage(m, end, cr, conifer ? cr * 0.48 : cr * 1.05, t, conifer ? 10 : ginkgo ? 12 : 17, mid);
      foliage(m, mid, cr * 0.83, conifer ? cr * 0.45 : cr * 0.82, t, conifer ? 6 : 8, start);
      if(t.verge) {
        const side=radial(mid,a+(i%2?1:-1)*.94,.45*r,(rnd()-.42)*.056*h);
        bough(m,[mid,side],[tr*.126,.028],bark,5);
        foliage(m,side,cr*1.12,cr*1.17,t,10,mid);
      }
      if (mature && k<5) {
        const fork=radial(mid,a+(i%2 ? .75 : -.75),r*.64,rise*.48);
        bough(m,[mid,fork],[tr*.14,.018],bark,5);
        foliage(m,fork,cr*1.13,cr*.83,t,12,mid);
      }
    }
  }
  foliage(m, mix(root, top, 0.93), w * 0.08, h * 0.08, t, 8);
}

// The four fan palms by I2. Their lower skirts are dry leaves hanging
// below the green fans, not a second crown. Keep the existing instanced
// fan LODs, seasonal wind and shadow data for every live leaf.
function courtPalm(m,t,lean){
  const {p,base,h,w,tr,rnd}=t;
  const root=[...p,base],head=h-1.045;
  const axis=z=>radial(root,3.02,lean*(1-(1-z/head)**3),z);
  const hub=axis(head),wood=[.179,.139,.108,1],stem=[.301,.287,.199,1];
  m.part(PLANT_PART.trunk);
  bough(m,[-.14,.13,head*.28,head*.55,head*.79,head-.224,head].map(axis),
    [1.063,1,.9,.94,1.18,1.33,1.182].map(k=>tr*k),wood,9);
  m.part(PLANT_PART.branch);
  for(let i=0;i<23;i++){
    const z=.09+i*(head-.25)/23,irreg=.92+.13*rnd();
    const r=tr*(z<head*.62?.935:1.23);
    addLimb(m,axis(z),axis(z+.023+rnd()*.047),r*irreg,r*1.08,[.231,.195,.137,1],7);
  }
  const dry=[[.38,.314,.222,1],[.517,.44,.315,1],[.29,.229,.156,1],[.586,.521,.416,1]];
  // Fold each old fan lengthwise, split at the tips, and vary the
  // silhouette independently on the far side of each trunk.
  for(let i=0;i<23;i++){
    const a=i*2.4+rnd()*.212,r=(.078+.218*rnd())*w,start=radial(hub,a,tr*.56,-.067-rnd()*.285);
    const rib=radial(start,a,r,-.143-rnd()*.206);
    addLimb(m,start,rib,.019,.011,dry[i%4],4);
    const reach=.473+rnd()*.363;
    const fan=(j,t,y=0)=>radial(radial(rib,a,t*(.102+(j%2)*.093),-reach*t+y),
      a+Math.PI/2,t*(j-5)*.061,0);
    for(let j=0;j<10;j++){
      const A=fan(j,.48),B=fan(j+1,.48),C=fan(j+.5,.966,.12*rnd());
      const normal=unit(cross(A.map((v,k)=>v-rib[k]),B.map((v,k)=>v-rib[k])));
      const col=dry[(i+2*j+Math.floor(2*rnd()))%4];
      for(const q of [rib,A,B,A,C,B])m.vert(q,q[2],normal,col);
    }
  }
  for(let i=0;i<33;i++){
    const a=i*2.4+rnd()*.243,k=i%4,angle=[1.103,.524,.141,-.311][k]+rnd()*.278;
    const reach=w*(.137+.086*rnd()),z=.137-.088*k;
    const mid=radial(hub,a,Math.cos(angle)*reach,z+Math.sin(angle)*reach*.91);
    addLimb(m,radial(hub,a,tr*.63,z-.122),mid,.021,.011,stem,4);
    const size=w*(.327+.062*rnd());
    m.shoot("palm",mid,a,angle-.091,rnd()*.746-.373,size,size*1.38,size,.711+rnd()*.243,rnd());
  }
}
function palm(m, t) {
  const { p, base, h, w, tr, rnd, bark } = t,
    root = [...p, base],
    hub = radial(root, rnd() * TAU, tr * 1.3, h * 0.82);
  m.part(PLANT_PART.trunk);
  bough(m, [[...p, base - 0.12], mix(root, hub, 0.6), hub], [tr * 1.15, tr * 0.86, tr * 1.12], bark, 9);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4 + rnd() * 0.23,
      high = i % 3 === 0,
      length = w * (high ? 0.18 : 0.38);
    const mid = radial(hub, a, length * 0.63, h * (high ? 0.08 : 0.035)),
      tip = radial(hub, a, length, h * (high ? 0.11 : -0.015));
    m.part(PLANT_PART.branch);
    addLimb(m, hub, mid, tr * 0.11, 0.018, bark, 4);
    m.part(PLANT_PART.branch);
    addLimb(m, mid, tip, 0.018, 0.012, bark, 5);
    m.shoot(
      "palm",
      tip,
      a,
      high ? 0.67 : -0.22,
      (rnd() - 0.5) * 0.52,
      w * 0.27,
      w * 0.31,
      w * 0.31,
      0.84 + 0.18 * rnd(),
      rnd(),
    );
  }
}

// 正門から採光部を望むケヤキ。09LD4656 で高さを区切ったときの
// 樹冠の広がり（東から反時計回り、30度ごとの9割値、単位m）。
// Keep the distinctive short southwest flank and overhanging northern arm.
const zelkovaCrown=[
  [4.67,5.20,4.64,12.99],[5.93,6.45,5.24,12.88],[5.70,6.45,6.60,12.92],
  [7.38,6.34,5.98,12.94],[6.03,5.70,5.53,13.25],[5.34,6.00,4.33,13.42],
  [3.80,4.49,4.10,13.60],[3.29,3.37,3.27,13.17],[3.55,4.82,2.63,12.75],
  [5.34,4.83,4.02,12.91],[6.17,4.62,4.59,13.20],[5.92,5.85,3.78,12.99]
];
// IMG_0382 32.667 / 34.333 / 35.60 s. The single narrow band follows
// the ridges of the actual fluted bole at about 1.4 m above the paving.
function trunkBand(m,rings,z) {
  const rail=rings[0].map((_,k)=>{
    const i=rings.findIndex(r=>r[k].p[2]>=z);
    if(i<1)return null;
    const a=rings[i-1][k],b=rings[i][k];
    const t=(z-a.p[2])/(b.p[2]-a.p[2]);
    const p=mix(a.p,b.p,t),n=unit(mix(a.normal,b.normal,t));
    return [[-.002,-.011],[.012,-.01],[.018,0],[.012,.011],[-.002,.012]].map(([r,h])=>[
      [p[0]+r*n[0],p[1]+r*n[1],z+h],unit([n[0],n[1],h*108])
    ]);
  });
  const enamel=[.111,.099,.098,1];
  for(let i=0;i<rail.length;i++){
    const a=rail[i],b=rail[(i+1)%rail.length];
    if(!a||!b)continue;
    for(let j=1;j<a.length;j++)for(const [p,n] of [a[j-1],b[j-1],a[j],a[j],b[j-1],b[j]])
      m.vert(p,p[2],n,enamel);
  }
}

function entranceZelkova(m,t) {
  const {p,base,tr,rnd}=t;
  const bark=t.bark=[.327,.304,.297,1];
  const here=(x,y,z)=>[p[0]+x,p[1]+y,base+z];
  const wood=(points,widths,sides=7)=>bough(m,points,widths,bark,sides);
  const root=here(0,0,0), fork=here(-.05,.06,2.45);
  m.part(PLANT_PART.trunk,1);
  const trunk=wood([here(0,0,-.18),here(.01,0,.2),here(-.03,.03,.76),here(-.05,.03,1.74),fork,here(.02,.015,2.92)],
    [1.58*tr,1.23*tr,tr,.94*tr,1.10*tr,.83*tr],20);
  m.part(PLANT_PART.trunk);
  trunkBand(m,trunk,base+1.4);
  for(let i=0;i<9;i++){
    const a=i*2.40+.08*rnd(), len=.82+.44*rnd();
    wood([radial(root,a,.31,.74+.36*rnd()),radial(root,a,.52,.25),radial(root,a+.06,len*.71,.076),
      radial(root,a+.17,len,-.022)],[.13,.154,.084,.012],7);
  }
  // Primary scaffolds spring in pairs from the first fork. Each forks
  // again into three tiers. The photo shows open air under the lower twigs.
  m.part(PLANT_PART.branch);
  for(let i=0;i<6;i++) {
    const az=(i+.21)*TAU/6, a=az-.09+rnd()*.18;
    const start=radial(fork,a,.245,-.33+rnd()*.29);
    const elbow=radial(root,a,.73+rnd()*.41,3.97+rnd()*.31);
    const out=radial(root,az,1.62+.68*rnd(),5.54+.43*rnd());
    const radius=i%2?.223:.253;
    wood([start,radial(root,a,.472,2.92),elbow,out],[radius,.91*radius,.74*radius,.107],11);
    // Lighter inner branches carry leaves above the dark fans of the trunk.
    const inner=radial(root,az-.27,.71+1.33*rnd(),11.67+.41*rnd());
    const mid=radial(root,az-.22,1.01+.52*rnd(),8.38);
    wood([elbow,mix(elbow,mid,.46),mid,inner],[.124,.084,.069,.012]);
    foliage(m,inner,1.52,1.30,t,21,mid);
    // Side twigs break the silhouette below the main crown. Keep the
    // central stem legible through the shallower eastern undergrowth.
    for(let j=0;j<3;j++) {
      const from=mix(elbow,out,.17+.38*j);
      const turn=az+.015+(j-1)*.47, reach=zelkovaCrown[i*2][0];
      const to=radial(root,turn,Math.min(reach*.67,2.99)+.41*rnd(),5.1+.86*j+.27*rnd());
      twigFork(m,from,to,.044,turn,t);
      foliage(m,to,.63+j*.16,.65+.14*j,t,7,from);
    }
    for(let j=0;j<2;j++) {
      const k=i*2+j, [low,r,cap,high]=zelkovaCrown[k];
      const angle=k*TAU/12+.04*(rnd()-.5), lead=radial(root,angle,.53*r,7.47+.43*rnd());
      const reach=radial(root,angle,.79*r,10.01+.45*rnd());
      wood([out,mix(out,lead,.55),lead,reach],[.094,.071,.052,.015]);
      const lower=radial(root,angle-.048,low*.83,8.40+.38*rnd());
      const top=radial(root,angle+.068,cap*.79,high-1.17);
      twigFork(m,mix(out,lead,.55),lower,.052,angle,t);
      twigFork(m,mix(lead,reach,.61),top,.049,angle,t);
      foliage(m,lower,1.24,1.18,t,12,lead);
      foliage(m,reach,1.44,1.6,t,15,lead);
      foliage(m,top,1.44,1.21,t,13,reach);
      for(let n=0;n<4;n++){
        const from=mix(lead,reach,.16+.23*n);
        const turn=(n%2?.22:-.21)+angle+(rnd()-.5)*.087;
        const end=radial(root,turn,(n===0?low:r)*(.78+.14*rnd()),8.91+n*.92+.42*rnd());
        const a0=radial(from,turn,.51,.63);
        wood([from,a0,end],[.051,.038,.009],4);
        foliage(m,end,1.07,1.06,t,10,a0);
      }
    }
  }
}

// The two pruned street trees leaf out directly along the stem as
// well as at the crown (IMG_0729 43.40–44.77).
// Camphor by the crossing. 47054855 shows the low side branch,
// 47104026 and IMG_1549 199.923–202.860 the gaps below the two
// leaders. Their fine twigs, spread and heights are estimates.
function gateCamphor(m,t){
  const {p,base,tr,rnd}=t;
  const at=(x,y,z)=>[p[0]+x,p[1]+y,base+z];
  const bark=t.bark=[.199,.192,.183,1];
  const root=at(0,0,.141),fork=at(.214,-.052,2.967),crotch=at(.39,-.03,5.376);
  const upper=at(.331,-.142,8.219),leader=at(.692,-.406,11.748);
  m.part(PLANT_PART.trunk);
  bough(m,[at(0,0,-.18),root,at(.032,-.013,.886),at(.161,.028,1.946),fork,crotch,
    at(.547,.018,6.375),upper,at(.483,-.432,9.907),leader],
    [tr*1.594,tr*1.24,tr*1.035,tr,tr*.93,.243,.199,.165,.092,.036],bark,12);
  for(let j=0;j<7;j++){
    const a=j*.899+.14*rnd();
    bough(m,[at(.021,0,.428),radial(root,a,.368,-.042),radial(root,a,.59+.29*rnd(),-.19)],
      [.133,.102,.049],bark,6);
  }
  t.leafShade=.881;
  function limb(o,a,r,h,thick,w){
    const A=radial(o,a-.18,.34*r,h*.287);
    const B=radial(o,a+.064,.694*r,h*.741);
    const end=radial(o,a,r,h);
    m.part(PLANT_PART.branch);
    bough(m,[o,A,B,end],[thick,thick*.723,thick*.394,.019],bark,7);
    for(const s of [-1,1]){
      const from=mix(A,B,.397+.54*rnd());
      const bud=radial(from,a+s*(.729+rnd()*.237),w*(.76+.28*rnd()),w*(.58+.49*rnd()));
      twigFork(m,from,bud,thick*.373,a+s*.8,t);
      foliage(m,bud,w*.895,w*.938,t,10,from);
      const next=radial(B,a+s*.71,w*.97,w*(.13+.57*rnd()));
      twigFork(m,B,next,thick*.211,a+s*.62,t);
      foliage(m,next,w*.722,w*.8,t,9,B);
    }
    foliage(m,end,w,w*.931,t,15,B);
  }
  limb(fork,-.478,1.37,.114,.106,.481);
  limb(fork,1.536,.934,.816,.078,.477);
  limb(at(.274,-.044,3.91),-.549,2.812,1.09,.174,.991);
  limb(at(.29,-.017,4.187),-.272,2.071,.428,.103,.833);
  limb(crotch,-1.669,2.294,2.184,.143,.913);
  limb(crotch,.379,2.487,1.003,.166,.827);
  limb(crotch,-.559,3.297,1.721,.094,1.061);
  limb(crotch,2.056,1.86,1.49,.095,.658);
  const second=at(1.761,-.663,8.589);
  m.part(PLANT_PART.branch);
  bough(m,[crotch,at(1.027,-.25,6.118),second,at(1.867,-.978,10.311)],
    [.171,.136,.101,.058],bark,8);
  limb(second,-1.31,1.973,.391,.091,.925);
  limb(second,-.413,1.71,.882,.106,.997);
  limb(second,.207,1.169,-.431,.082,.87);
  limb(second,.407,1.064,.967,.085,.841);
  limb(second,-.094,.611,1.948,.096,.924);
  limb(upper,1.58,2.153,1.406,.114,.867);
  limb(upper,-.481,1.708,.121,.083,.981);
  limb(upper,2.636,2.036,2.16,.123,.856);
  limb(upper,-2.86,1.64,.116,.097,.723);
  limb(upper,-1.838,1.918,2.326,.111,.837);
  limb(mix(upper,leader,.541),2.061,1.283,1.468,.089,.962);
  limb(mix(upper,leader,.426),.531,1.35,1.652,.071,.979);
  foliage(m,leader,.974,.842,t,21,upper);
}

function gateSapling(m,t){
  const {p,base,h,bark,rnd,tr}=t;
  const root=[...p,base],joint=radial(root,1.51,.126,h*.553);
  m.part(PLANT_PART.trunk);
  bough(m,[[...p,base-.216],radial(root,.593,.071,h*.237),joint,radial(joint,2.83,.139,h*.231)],
    [tr*1.294,tr,tr*.817,tr*.522],bark,10);
  m.part(PLANT_PART.branch);
  for(let i=0;i<7;i++){
    const a=i*2.4+rnd()*.612;
    const b=radial(joint,a,.329+.16*rnd(),h*(.103+.113*rnd()));
    const end=radial(b,a+.59*rnd()-.295,.391*rnd(),.29*rnd()+.15);
    bough(m,[joint,b,end],[tr*(.33+.15*rnd()),tr*.208,.007],bark,6);
    foliage(m,end,.394,.459,t,11,b);
    foliage(m,b,.298,.307,t,8,joint);
  }
  for(let i=0;i<13;i++){
    const from=mix(root,joint,.115+.059*i);
    if(i%4)shrubShoot(m,from,i*2.4,.55,.343,.367,.943,rnd);
  }
}

// A planted margin on the high side of the retaining curb. A change
// in direction near the middle follows the west rail. The precise
// number of stems hidden in the thicket is not resolved in either film.
function gateMargin(m,ring,rnd){
  const points=[ring[0],ring[6],ring[5]];
  for(let j=0;j<32;j++){
    const north=j>17;
    const v=north?(j-18+.55*rnd())/14:(j+.55*rnd())/18;
    const p=mix(points[north?1:0],points[north?2:1],v);
    const x=p[0]+.115+.63*rnd(),y=p[1]-.058-.18*rnd();
    m.base=30.39-.0056*j;
    const base=m.base-.174,h=2.612+2.417*rnd();
    const root=[x,y,base],az=TAU*rnd(),tip=radial(root,az,.214+.574*rnd(),h);
    const bend=radial(mix(root,tip,.54),az+1.57,.131,0);
    const d=.021+.037*rnd();
    const bark=rnd()<.38?[.317,.336,.183,1]:[.246,.213,.174,1];
    m.part(PLANT_PART.branch);
    bough(m,[root,bend,tip],[d,.917*d,.354*d],bark,5);
    for(let i=0;i<6;i++){
      const a=i*2.398+az;
      const b=mix(root,tip,.26+.117*i);
      const end=radial(b,a,.29+.496*rnd(),.348+.224*rnd());
      addLimb(m,b,end,.013,.002,bark,4);
      for(let k=0;k<6;k++){
        const shoot=mix(b,end,.439+.112*k);
        const w=.429+rnd()*.248;
        shrubShoot(m,shoot,a+Math.cos(k*2.48),.58-.317*rnd(),w,.41+.181*rnd(),.684+i*.061,rnd);
      }
    }
    for(let k=0;k<6;k++)shrubShoot(m,tip,az+1.046*k,.527,.493,.69,.812+.15*rnd(),rnd);
  }
}

// S__47104021–23. The western bench has two distinct tiers separated
// by a gap. At the unseated tree a low fork leans towards the crossing.
// Keep all shoots in the regular wind, season, shadow and distance passes.
function stationCrown(m,t,index){
  const {p,base,h,tr,rnd}=t;
  const at=(x,y,z)=>[p[0]+x,p[1]+y,base+z];
  const bark=[.192,.177,.142,1];
  // 21 and 22 put the nearly level pair at 2.7–2.8 m. Tree 2 divides
  // below the leaves, around eye level in 22 and 23. Use the LAS groups
  // at 2.5–3.5 m for the spread; the small forks are interpolations.
  const fork=[2.735,1.676,2.412][index];
  const neck=at([-.054,.016,-.094][index],.057,fork);
  const top=at([.172,.105,-.22][index],[-.081,-.065,.29][index],h-[1.14,.913,.817][index]);
  const mid=mix(neck,top,.53);
  mid[0]-=index===0?.286:.171;
  t.leafShade=[1.29,1.119,1.051][index];
  m.part(PLANT_PART.trunk);
  bough(m,[at(0,0,-.11),at(0,0,.14),at(-.026,.049,1.23),neck,mid,top],
    [tr*1.52,tr*1.17,tr,tr*.91,tr*.58,.038],bark,11);
  const shoot=(o,a,r,z,w,thick,level=false)=>{
    const A=radial(o,a+.08,r*(level?.42:.342),level?.062:z*.63);
    const B=radial(o,a-.095,r*.723,level?-.018:z*.79);
    const end=radial(o,a,r,z);
    m.part(PLANT_PART.branch);
    bough(m,[o,A,B,end],[thick,thick*.81,thick*.48,.017],bark,6);
    for(const side of [-1,1]){
      const start=side<0?A:B;
      const bud=radial(start,a+side*(.69+rnd()*.31),.73*w,(level?.32:.475)*w+rnd()*.33);
      if(level) {
        bud[0]+=.414*Math.cos(a);
        bud[1]+=.414*Math.sin(a);
      }
      twigFork(m,start,bud,thick*.39,a,t);
      foliage(m,bud,w*.87,w*.93,t,10,start);
    }
    foliage(m,end,w,w*.96,t,15,B);
  };
  if(index===0){
    // The two layers do not form a continuous skirt. From the other
    // bench a strip of sky remains between the flat and rising limbs.
    for(const [a,r,z] of [[-.271,1.87,.457],[.854,1.956,.48],[1.743,1.85,.19],
      [2.848,2.069,.234],[4.103,1.996,.276]])
      shoot(neck,a,r,z,.793,.106,true);
    const fork2=mix(neck,mid,.541);
    for(const [a,r,z] of [[.16,1.341,1.264],[2.287,1.738,1.399],[3.173,1.597,1.073],
      [4.897,1.269,1.596],[5.78,1.459,1.306]])
      shoot(fork2,a,r,z,.867,.107);
  }else{
    if(index===1)shoot(neck,3.013,1.826,1.42,.961,.147);
    for(let i=0;i<13;i++){
      const t0=i/13;
      const u=(index===1?.211:.053)+.648*t0;
      const r=index===1?1.897*(.825+.223*Math.sin(t0*3.19)):
        1.927*(.803+.262*Math.sin(t0*2.88));
      const start=u>.53?mix(mid,top,(u-.53)/.47):mix(neck,mid,u/.53);
      shoot(start,.483+2.39996*i,r,.412+.498*rnd(),index===1?.945:1.036,.111-.045*t0);
    }
  }
  for(const a of [.32,2.292,4.471])shoot(mix(mid,top,.6),a,index===2?1.312:.746,.689,index===2?.964:.814,.058);
  foliage(m,top,.746,.786,t,15,mid);
}

// Upright sprays above the west stone wall, S__47104037 and S__47104043.
// The thin outside tips grow up past their neighbours. Keep the foliage
// attached to the rising limbs when switching between near and far shoots.
function westEvergreen(m,t) {
  const {p,base,h,w,tr,rnd,bark}=t;
  const foot=[...p,base],angle=rnd()*TAU;
  const top=radial(foot,angle,.14,.932*h);
  m.part(PLANT_PART.trunk);
  bough(m,[[...p,base-.104],mix(foot,top,.196),mix(foot,top,.58),top],
    [tr*1.33,tr*.93,tr*.617,.019],bark,8);
  m.part(PLANT_PART.branch);
  for(let i=0;i<30;i++){
    const u=(i+rnd()*.616)/30;
    const az=angle+i*2.39996+(rnd()-.5)*.39;
    const start=mix(foot,top,.141+.719*u);
    const reach=w*(.286+.103*rnd())*(1-.47*u*u);
    const rise=h*(.236+.078*rnd())*(1-.51*u*u);
    const a=radial(start,az+.18,.57*reach,.33*rise);
    const b=radial(a,az-.16,.32*reach,.365*rise);
    const end=radial(b,az,.11*reach,.305*rise);
    const r=tr*(.396-.201*u);
    bough(m,[start,a,b,end],[r,r*.743,r*.441,.009],bark,4);
    const buds=[mix(start,a,.54),a,b,end];
    for(const [j,v] of buds.entries()){
      const len=w*(j===3?.139:.259)*(.786+.243*rnd())*(1-.27*u*u);
      const fill=j===3?.42:1;
      const shape=.543+.234*rnd()+.039*j;
      if(m.shade)m.shade.crowns.push([...v,len*.646,len]);
      for(let k=-2;k<=2;k+=2){
        const dir=az+k*1.26;
        const pitch=shape+.316*rnd()+.09*j;
        const roll=(rnd()-.5)*1.12;
        const length=len*(.802+.315*rnd());
        const shade=.631+.187*u+.133*rnd(),seed=rnd();
        // Spend the dense needle mesh on the outside of the fan. These
        // three sprays have the same bearings as the far silhouette.
        m.shoot("cedar",v,dir,pitch,roll,length,len*fill*1.24,len*fill*1.21,shade,seed);
        m.shoot("cedar",v,dir,pitch,roll,length,len*fill*1.33,len*fill*1.37,shade,seed,"cover");
      }
    }
  }
}

// Looking across the western crossing (S__47104041). The open tree
// has light showing between the horizontal branches. The neighbouring
// topiary has a nearly flat, clipped head and a continuous dark core.
function storeTrees(m,t,clipped) {
  const {p,base,h,w,tr,rnd}=t;
  const root=[...p,base],tip=radial(root,.86,.027,h-.085);
  const bark=[.208,.19,.164,1];
  m.part(PLANT_PART.trunk);
  bough(m,[[...p,base-.076],mix(root,tip,.35),mix(root,tip,.72),tip],
    [tr*1.21,tr*.88,tr*.48,.018],bark,8);
  if(!clipped){
    m.part(PLANT_PART.branch);
    const angle=rnd()*TAU;
    for(let k=0;k<9;k++){
      const u=k/8, z=.214+.75*u;
      for(let j=0;j<5;j++){
        const a=angle+1.43*k+j*TAU/5+rnd()*.317;
        const reach=w*(.395+.089*rnd())*(1-.826*u*u);
        const start=mix(root,tip,z+(rnd()-.5)*.043);
        const bend=radial(start,a,.49*reach,-.064+.041*rnd());
        const end=radial(bend,a-.08,.51*reach,.135+.064*rnd());
        const r=.032-.018*u;
        bough(m,[start,bend,end],[r,.65*r,.005],bark,4);
        for(const side of [-1,0,1]){
          const tail=side?mix(bend,end,.46):end;
          const dir=a+side*.92;
          const q=radial(tail,dir,side?reach*.196:0,side?.062:0);
          if(side)bough(m,[tail,q],[r*.4,.004],bark,3);
          const s=(.298+.171*rnd())*(1-.403*u*u);
          if(m.shade)m.shade.crowns.push([...q,s*1.09,s*.52]);
          const value=.81+.222*rnd(), seed=rnd();
          // Keep a small tuft of needles visible between the open
          // tiers at telephoto distances, where the shoots thin out.
          m.part(PLANT_PART.thicket);
          const center=radial(q,dir,.31*s,.045),high=[...center],low=[...center];
          high[2]+=.214*s;low[2]-=.145*s;
          const tuft=Array.from({length:7},(_,k)=>{
            const az=dir+TAU*k/7;
            const v=radial(center,az,s*(.503+.16*Math.cos(az-dir)+.12*Math.sin(k*5)),s*.073*Math.sin(3*k));
            return [v,v[2],unit([Math.cos(az),Math.sin(az),.45]),[.156*value,.212*value,.077*value,1]];
          });
          const top=[high,high[2],[0,0,1],[.244*value,.305*value,.139*value,1]];
          const bottom=[low,low[2],[0,0,-1],[.096,.136,.056,1]];
          for(let k=0;k<7;k++){
            const i=tuft[k],j=tuft[(k+1)%7];
            for(const v of [top,i,j,bottom,j,i])m.vert(...v);
          }
          m.part(PLANT_PART.branch);
          m.shoot("cedar",q,dir,.29,-.15,s,s*1.77,s*.796,value,seed);
          m.shoot("cedar",q,dir,.29,-.15,s,s*1.87,s*.934,value,seed,"cover");
        }
      }
    }
    return;
  }
  m.part(PLANT_PART.thicket);
  // (height fraction, radius fraction). Break up the edge without
  // paying for closely spaced branches through the hidden core.
  const profile=[[.045,.08],[.064,.71],[.102,.911],[.18,.969],[.32,1],[.58,.972],
    [.74,.918],[.859,.821],[.938,.69],[.985,.532],[.993,.391],[.995,.007]];
  const N=21,ring=(i,j)=>{
    const [z,r]=profile[i],previous=profile[Math.max(0,i-1)],next=profile[Math.min(i+1,profile.length-1)];
    const a=j*TAU/N+.012*Math.sin(2*i+j),dr=w*.5*(next[1]-previous[1]);
    const dh=h*(next[0]-previous[0]);
    const q=radial(root,a,r*w*(.476+.014*rnd()),z*h+.028*rnd());
    const shade=.93+.09*rnd()+.102*z;
    const normal=unit([Math.cos(a)*dh,Math.sin(a)*dh,-dr]);
    return [q,q[2],normal,[.123*shade,.226*shade,.089*shade,1]];
  };
  const rings=profile.map((_,i)=>Array.from({length:N},(_,j)=>ring(i,j)));
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i];
    for(let j=0;j<N;j++){
      const n=(j+1)%N;
      for(const q of [a[j],a[n],b[n],a[j],b[n],b[j]])m.vert(...q);
    }
    const [z,r]=profile[i];
    if(m.shade)m.shade.crowns.push([...p,base+h*z,r*w*.5,Math.min(.84,r*w*.42)]);
  }
  for(let k=0;k<422;k++){
    const f=.079+.907*(k+rnd())/422;
    const i=profile.findIndex(([v])=>v>f), [z0,r0]=profile[i-1], [z1,r1]=profile[i];
    const a=k*2.39996+.137*rnd(), r=r0+(r1-r0)*(f-z0)/(z1-z0);
    const q=radial(root,a,r*w*.473,f*h),len=.086+.064*rnd();
    m.shoot("evergreen",q,a,.372+.318*rnd(),rnd(),len,len*1.37,len*1.41,.673+.198*rnd(),rnd());
  }
}

export function treeModel(m, f, p, g, sp, clear, tr, rnd) {
  const t = {
    p,
    base: g,
    h: f.height,
    w: f.crown || f.height * 0.6,
    tr,
    clear,
    rnd,
    kind: sp,
    street:sp==="ginkgo" && f.height>8 && /^(s4av-ginkgo|ave-|sg-tree|jm-tree|deck-ginkgo|ent-ginkgo)/.test(f.id||""),
    forkHeight: f.forkHeight,
    verge: f.vergeCrown,
    canopyApron:f.canopyApron,
    coopGinkgo:f.coopGinkgo,
    workshopTree:f.avenueGrate || f.oppositeGinkgo ? f.id : null,
    avenuePit:f.avenuePit,
    lawnCrown:f.lawnCrown,
    southFiveTree:f.southFiveTree,
    bark: sp === "cherry" ? CHERRY_BARK : BARK,
  };
  if(t.street)t.bark=t.coopGinkgo?[.337,.309,.286,1]:[.298,.268,.238,1];
  if(t.workshopTree && !f.oppositeGinkgo){
    t.bark=[.392,.336,.281,1];
    t.leafShade=1.08;
  }
  if(f.stationCrown!=null) {
    stationCrown(m,t,f.stationCrown);
  } else if(f.storeCrown) {
    storeTrees(m,t,f.storeCrown==="clipped");
  } else if(f.westCrown && sp==="cedar") {
    westEvergreen(m,t);
  } else if(f.gateCamphor) {
    gateCamphor(m,t);
  } else if(f.gateTree) {
    gateSapling(m,t);
  } else if(f.laneTree) {
    laneTree(m,t,f.laneTree,{bough,foliage,twigFork,part:PLANT_PART});
  } else if(f.libraryCedar && sp==="cedar") {
    libraryCedar(m,t,{bough,part:PLANT_PART});
  } else if(f.vergeCrown && sp==="evergreen") {
    noticeTree(m,t,{bough,foliage,part:PLANT_PART});
  } else if(f.sapling && sp==="cherry") {
    youngCherry(m,t,f,{bough,foliage,twigFork,part:PLANT_PART});
  } else if(f.promenade && sp==="cherry") {
    promenadeCherry(m,t,f.promenade,{bough,foliage,twigFork,herbBlade,part:PLANT_PART});
  } else if((f.courtForm==="south" || f.courtForm==="ramp" || f.courtForm==="low") && (sp==="evergreen" || sp==="zelkova")) {
    courtyardTree(m,t,f.courtForm,{bough,foliage,part:PLANT_PART});
  } else if(f.courtCherry && sp==="cherry") {
    courtCherry(m,t,f.courtCherry,{bough,foliage,twigFork,part:PLANT_PART});
  } else if(f.approachBranch && sp==="cherry") {
    approachCherry(m,t,f.approachBranch,{bough,foliage,twigFork,part:PLANT_PART});
  } else if(f.plazaCrown && sp==="zelkova") {
    entranceZelkova(m,t);
  } else if (sp==="cedar" && f.skylineCedar) {
    t.bark=[.235,.21,.189,1];
    deodar(m,t,f.skylineCedar);
  } else if (sp==="cedar" && f.id?.startsWith("hon-cedar-")) {
    t.bark=[.224,.19,.158,1];
    deodar(m,t);
  } else if (f.kind === "conifer") {
    t.kind = "cedar";
    t.clear = 0.1;
    tieredTree(m, t, "cedar");
  } else if (sp === "cherry" || sp === "zelkova") branchingTree(m, t, sp === "cherry");
  else if (sp === "palm" && f.courtLean) courtPalm(m,t,f.courtLean);
  else if (sp === "palm") palm(m, t);
  else tieredTree(m, t, sp);
  if (f.staked && !f.sapling) {
    const tan = [0.51, 0.39, 0.24, 1],
      hub = [p[0], p[1], g + Math.min(1.45, t.h * 0.35)];
    m.part(PLANT_PART.branch);
    for (let k = 0; k < 3; k++) {
      const a = (k * TAU) / 3 + 0.4;
      addLimb(m, radial([...p, g], a, 0.55, -0.02), radial(hub, a, 0.09, 0.09), 0.045, 0.038, tan, 6);
    }
    const wrap = [0.61, 0.54, 0.41, 1];
    addLimb(m, [p[0], p[1], hub[2] - 0.07], [p[0], p[1], hub[2] + 0.1], tr * 1.12, tr * 1.08, wrap, 9);
  }
}

// Interlocking clipped crowns carry terminal shoots around their upper edges.
function shrub(m, p, z, r, h, rnd, groundSlope) {
  m.base = z;
  const tint = 0.78 + rnd() * 0.25,
    slope = (x, y) => groundSlope[0] * x + groundSlope[1] * y,
    n = 8,
    phase = rnd() * TAU;
  const patch = (k, scale, height) => {
    const az = phase + (k * TAU) / n,
      x = r * scale * Math.cos(az),
      y = r * scale * Math.sin(az);
    return [
      [p[0] + x, p[1] + y],
      z + h * height + slope(x, y),
      unit([Math.cos(az) * scale, Math.sin(az) * scale, height + 0.12]),
      [tint * (0.76 + 0.23 * height), 0, 0, 1],
    ];
  };
  m.part(PLANT_PART.shrub);
  for (let k = 0; k < n; k++) {
    const a = patch(k, 0.83, 0),
      b = patch(k + 1, 0.83, 0),
      c = patch(k + 1, 0.92, 0.48),
      d = patch(k, 0.92, 0.48);
    const e = patch(k, 0.48, 0.8),
      f = patch(k + 1, 0.48, 0.8),
      top = patch(k, 0, 0.9);
    for (const v of [a, b, c, a, c, d, d, c, f, d, f, e, e, f, top]) m.vert(...v);
  }
  for (let k = 0; k < 10; k++) {
    const az = k * 2.4 + phase,
      off = k < 7 ? 0.58 : 0.29,
      dx = r * off * Math.cos(az),
      dy = r * off * Math.sin(az);
    const c = [p[0] + dx, p[1] + dy, z + slope(dx, dy) + h * (k < 7 ? 0.64 : 0.87)];
    shrubShoot(
      m,
      c,
      az + 0.5,
      0.32 + rnd() * 0.88,
      r * (0.4 + 0.12 * rnd()),
      Math.min(r * 0.55, h * 0.53),
      tint * (0.8 + 0.17 * rnd()),
      rnd,
    );
  }
}

// Clipped beds form a continuous canopy on the library slope and on each planted Taki roof step.
// Split the polygon's own triangles, so neither stairs nor the skylight can acquire leaves.
function continuousCover(m, ring, heightAt, h, fill=.26, riseAt) {
  const step = Math.min(0.78, h * 1.18);
  const limit = step * step;
  const spacing = h * 2.65,
    crowns = new Map();
  const crownAt = (i, j) => {
    const key = (i + 32768) * 65536 + j + 32768;
    if (!crowns.has(key)) {
      const rnd = seeded(hashStr(i + "/" + j));
      crowns.set(key, [
        (i + 0.18 + 0.64 * rnd()) * spacing,
        (j + 0.18 + 0.64 * rnd()) * spacing,
        1 / (spacing * (0.68 + 0.32 * rnd())),
        1 / (spacing * (0.64 + 0.28 * rnd())),
        0.73 + 0.37 * rnd(),
      ]);
    }
    return crowns.get(key);
  };
  const topAt = (p) => {
    const edge = Math.min(1, distToRing(...p, ring) / (h * 0.6));
    const rounded = edge * (2 - edge);
    const cx = Math.floor(p[0] / spacing),
      cy = Math.floor(p[1] / spacing);
    let top = 0;
    for (let i = cx - 1; i <= cx + 1; i++)
      for (let j = cy - 1; j <= cy + 1; j++) {
        const [x, y, rx, ry, height] = crownAt(i, j);
        const profile = 1 - ((p[0] - x) * rx) ** 2 - ((p[1] - y) * ry) ** 2;
        if (profile > 0) top = Math.max(top, height * Math.sqrt(profile));
      }
    // Clipped faces and narrow planters reach much nearer the crown
    // height at the edge than separated shrubs in broad planting beds.
    const rise=riseAt ? riseAt(p) : h;
    return heightAt(p) + rise * (fill + (1-fill)/.74 * top * (.32 + .48 * rounded));
  };
  const cache = new Map();
  const sample = (p) => {
    const key = Math.round(p[0] * 1000) + "," + Math.round(p[1] * 1000);
    if (cache.has(key)) return cache.get(key);
    const z = topAt(p),
      d = 0.16;
    const dx = (topAt([p[0] + d, p[1]]) - topAt([p[0] - d, p[1]])) / (2 * d);
    const dy = (topAt([p[0], p[1] + d]) - topAt([p[0], p[1] - d])) / (2 * d);
    const v = [p, z, unit([Number.isFinite(dx) ? -dx : 0, Number.isFinite(dy) ? -dy : 0, 1]), [0.91, 0, 0, 1]];
    cache.set(key, v);
    return v;
  };
  const distance2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  const triangle = (a, b, c) => {
    const ab = distance2(a, b),
      bc = distance2(b, c),
      ca = distance2(c, a);
    if (Math.max(ab, bc, ca) > limit) {
      if (bc >= ab && bc >= ca) [a, b, c] = [b, c, a];
      else if (ca >= ab) [a, b, c] = [c, a, b];
      const mid = mix(a, b, 0.5);
      triangle(a, mid, c);
      triangle(mid, b, c);
      return;
    }
    const vertices = [sample(a), sample(b), sample(c)];
    if (vertices.every((v) => Number.isFinite(v[1]))) {
      for (const v of vertices) {
        m.base = v[1] - h;
        m.vert(...v);
      }
    }
  };
  m.part(PLANT_PART.shrub);
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3)
    triangle(ring[indices[i]], ring[indices[i + 1]], ring[indices[i + 2]]);
  const sign = ringArea(ring) >= 0 ? 1 : -1;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const pieces = 2 ** Math.max(0, Math.ceil(Math.log2(Math.sqrt(distance2(a, b)) / step)));
    const normal = unit([sign * (b[1] - a[1]), sign * (a[0] - b[0]), 0.12]);
    let p = a;
    for (let j = 1; j <= pieces; j++) {
      const q = mix(a, b, j / pieces);
      const zp = sample(p)[1],
        zq = sample(q)[1],
        gp = heightAt(p),
        gq = heightAt(q);
      if ([zp, zq, gp, gq].every(Number.isFinite)) {
        m.base = (gp + gq) / 2;
        for (const [xy, z] of [
          [p, gp],
          [q, gq],
          [q, zq],
          [p, gp],
          [q, zq],
          [p, zp],
        ])
          m.vert(xy, z, normal, [0.74, 0, 0, 1]);
      }
      p = q;
    }
  }
  return topAt;
}

function bed(m, ring, heightAt, pitch, h, rnd, dense = false, fill) {
  // On the library curb the clipped face has short live tips all the way down.
  // Recess the woody core so those tips can sit outside it, within the planting boundary.
  const edgeDepth = 0.14;
  const inset = dense
    ? offsetRingBy(
        ring,
        ring.map(() => -edgeDepth),
      )
    : null;
  const hasMargin =
    inset &&
    inset.every(
      (p, i) => pointInRing(...p, ring) && Math.hypot(p[0] - ring[i][0], p[1] - ring[i][1]) < edgeDepth * 4,
    );
  const topAt = continuousCover(m, hasMargin ? inset : ring, heightAt, h, fill);
  if (hasMargin) {
    const winding = Math.sign(ringArea(ring));
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length],
        az = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const inward = az + (winding * Math.PI) / 2;
      const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.19);
      for (let k = 0; k < steps; k++) {
        const xy = mix(a, b, (k + 0.5) / steps);
        const p = [xy[0] + edgeDepth * Math.cos(inward), xy[1] + edgeDepth * Math.sin(inward)];
        if (!pointInRing(...p, ring)) continue;
        const margin = Math.min(edgeDepth, distToRing(...p, ring)),
          base = heightAt(p),
          rise = topAt(p) - base;
        if (!Number.isFinite(rise) || margin < 0.05) continue;
        for (const tier of [0.36, 0.78]) {
          const root = [...p, base + (tier + 0.12 * rnd()) * rise];
          shrubShoot(
            m,
            root,
            inward + Math.PI + (rnd() - 0.5) * 1.6,
            0.2 + 0.75 * rnd(),
            margin,
            margin,
            0.86 + 0.25 * rnd(),
            rnd,
          );
        }
      }
    }
  }
  const xs = ring.map((p) => p[0]),
    ys = ring.map((p) => p[1]),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  const plantAt = (p) => {
    if (!pointInRing(...p, ring)) return false;
    const radius = Math.min(pitch * (0.7 + 0.22 * rnd()), distToRing(...p, ring));
    if (radius < 0.12) return false;
    const z = heightAt(p),
      zx = heightAt([p[0] + radius * 0.4, p[1]]),
      zy = heightAt([p[0], p[1] + radius * 0.4]);
    if (![z, zx, zy].every(Number.isFinite)) return false;
    const slopes = [zx - z, zy - z].map((d) => Math.max(-0.85, Math.min(0.85, d / (radius * 0.4))));
    if (rnd() < 0.065) {
      shrub(m, p, z, radius, Math.min(radius * 1.55, h * (0.83 + 0.34 * rnd())), rnd, slopes);
    } else {
      m.base = z;
      const crown = [...p, topAt(p) - 0.045 * h];
      const az = rnd() * TAU;
      for (let i = 0; i < 4; i++)
        shrubShoot(
          m,
          crown,
          az + i * 2.4,
          0.41 + rnd() * 0.53,
          radius * (0.58 + 0.16 * rnd()),
          Math.min(radius * 0.63, h * (0.23 + 0.09 * rnd())),
          0.82 + rnd() * 0.26,
          rnd,
        );
    }
    return true;
  };
  let planted = false;
  const spacing = pitch * (dense ? 0.35 : 0.59);
  for (let row = 0, y = y0 + spacing * 0.23; y < y1; y += spacing * 0.84, row++) {
    for (let x = x0 + spacing * (row % 2 ? 0.64 : 0.16); x < x1; x += spacing) {
      if (plantAt([x + (rnd() - 0.5) * spacing * 0.66, y + (rnd() - 0.5) * spacing * 0.66])) planted = true;
    }
  }
  // A narrow isolated green board can fall entirely between two rows.
  if (!planted) plantAt(ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]));
  return topAt;
}

function hedge(m, f, groundAt, rnd) {
  const pts = densify(f.coords.map(toXY), Math.max(0.4, Math.min(0.86, f.thickness * 0.75))).pts,
    hw = f.thickness / 2;
  const left = offsetLine(pts, hw),
    right = offsetLine(pts, -hw),
    rings = [];
  const profile = [
    [-1, -0.04],
    [-0.98, 0.71],
    [-0.72, 0.94],
    [0, 0.98],
    [0.72, 0.94],
    [0.98, 0.71],
    [1, -0.04],
  ];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i],
      nx = (left[i][0] - right[i][0]) / (2 * hw),
      ny = (left[i][1] - right[i][1]) / (2 * hw);
    const g = f.rim ? railGround(groundAt, p, [nx, ny]) : groundAt(toLngLat(p));
    if (!Number.isFinite(g)) return;
    m.base = g;
    const hh = f.height * (0.975 + 0.035 * rnd());
    rings.push(
      profile.map(([side, h]) => [
        [p[0] + side * nx * hw, p[1] + side * ny * hw],
        g + hh * h,
        unit([side * nx, side * ny, 1.01 - Math.abs(side)]),
        [0.73 + 0.22 * h, 0, 0, 1],
      ]),
    );
    if (i > 0) {
      m.part(PLANT_PART.shrub);
      for (let j = 1; j < profile.length; j++) {
        const a = rings[i - 1],
          b = rings[i];
        for (const v of [a[j - 1], b[j - 1], b[j], a[j - 1], b[j], a[j]]) m.vert(...v);
      }
    }
    for (const side of [-0.82, 0, 0.82]) {
      const c = [p[0] + nx * hw * side, p[1] + ny * hw * side, g + hh * (side ? 0.88 : 0.97)];
      shrubShoot(
        m,
        c,
        Math.atan2(ny, nx) + rnd() * 1.3,
        0.3 + rnd() * 0.6,
        Math.min(0.78, hw * 0.84),
        Math.min(0.46, hh * 0.42),
        0.84 + rnd() * 0.18,
        rnd,
      );
    }
  }
  m.part(PLANT_PART.shrub);
  for (const cap of [rings[0], rings.at(-1)])
    for (let j = 1; j < cap.length - 1; j++) for (const v of [cap[0], cap[j], cap[j + 1]]) m.vert(...v);
}

// IMG_1375 at the West 5 ramp shows upright goldenrod behind the rail. The wall feature
// records the height of the tall central stand, the surface records its lower fringes.
function goldenrod(m, f, groundAt, rnd) {
  const line = f.coords.map(toXY);
  const ring =
    f.type === "surface"
      ? line
      : [...offsetLine(line, f.thickness / 2), ...offsetLine(line, -f.thickness / 2).reverse()];
  const xs = ring.map((p) => p[0]),
    ys = ring.map((p) => p[1]),
    pitch = f.type === "wall" ? 0.34 : 0.4;
  const xmax = Math.max(...xs),
    ymax = Math.max(...ys);
  for (let x = Math.min(...xs); x < xmax; x += pitch)
    for (let y = Math.min(...ys); y < ymax; y += pitch) {
      const p = [x + pitch * rnd(), y + pitch * rnd()];
      if (!pointInRing(...p, ring) || distToRing(...p, ring) < 0.14) continue;
      const z = groundAt(toLngLat(p));
      if (!Number.isFinite(z)) continue;
      m.base = z;
      const h = (f.type === "wall" ? f.height : 0.68) * (0.68 + 0.34 * rnd()),
        a = rnd() * TAU;
      const root = [...p, z],
        top = radial(root, a, h * 0.085, h),
        leaf = [0.35, 0.43, 0.19, 1];
      m.part(PLANT_PART.herb, rnd());
      addLimb(m, root, top, 0.009, 0.004, leaf, 4);
      for (let i = 0; i < 9; i++) {
        const at = mix(root, top, 0.16 + i * 0.079),
          az = a + i * 2.4,
          length = (0.19 - i * 0.009) * h;
        const spine = radial(at, az, length * 0.52, length * 0.25),
          tip = radial(at, az, length, length * 0.12);
        const left = radial(spine, az + Math.PI / 2, 0.017, -0.005),
          right = radial(spine, az - Math.PI / 2, 0.017, -0.005);
        herbBlade(m, [at, right, tip, left], radial(spine, az, 0, 0.007), radial(spine, az, 0, -0.004), leaf);
      }
      m.part(PLANT_PART.panicle, rnd());
      for (let i = 0; i < 9; i++) {
        const az = a + i * 2.4,
          base = mix(root, top, 0.73 + i * 0.029),
          length = h * (0.13 - i * 0.012);
        const head = radial(base, az, length * 0.62, length * 0.53);
        const tip = radial(base, az, length, length * 0.46);
        const left = radial(head, az + Math.PI / 2, h * 0.017, 0);
        const right = radial(head, az - Math.PI / 2, h * 0.017, 0);
        const raised = [head[0], head[1], head[2] + h * 0.021],
          gold = [0.83, 0.67, 0.18, 1];
        herbBlade(m, [base, right, tip, left], raised, radial(head, az, 0, -h * 0.01), gold);
      }
    }
}

function herbBlade(m, rim, top, underside, color) {
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i],
      b = rim[(i + 1) % rim.length];
    for (const tri of [
      [top, a, b],
      [underside, b, a],
    ]) {
      const n = unit(
        cross(
          tri[1].map((v, k) => v - tri[0][k]),
          tri[2].map((v, k) => v - tri[0][k]),
        ),
      );
      for (const p of tri) m.vert(p, p[2], n, color);
    }
  }
}

// S__47071247–48. The low clumps on the roots reach a fraction of
// the height of the bushes around the inclined plate. Leave soil exposed
// on the turn towards the lightwell.
function lowGarden(m,f,groundAt,rnd) {
  const ring=f.coords.map(toXY),xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]);
  const root=f.plazaGarden==="roots", strip=f.plazaGarden==="strip";
  const verge=f.plazaGarden==="border";
  const spacing=root?.109:verge?.23:strip?.29:.55;
  const x1=Math.max(...xs),y1=Math.max(...ys);
  for(let x=Math.min(...xs);x<x1;x+=spacing)for(let y=Math.min(...ys);y<y1;y+=spacing) {
    const p=[x+spacing*rnd(),y+spacing*rnd()];
    if(!pointInRing(...p,ring))continue;
    const margin=distToRing(...p,ring);
    if(margin<.079 || rnd()<(root?.021:.068))continue;
    const z=groundAt(toLngLat(p));
    if(!Number.isFinite(z))continue;
    const d=Math.hypot(p[0]-124.52,p[1]-194.42);
    let density=1;
    if(root) {
      // Bare soil along the cafe side, dense tufts around the trunk and
      // at the sign. IMG_0382 32.67, 34.33, 35.60 s. S__47071247–48.
      const west=Math.max(0,124.52-p[0]),south=Math.max(0,194.42-p[1]);
      const cap=1.49+Math.min(1.54,.57*west)+.15*south+.131*Math.sin(6.3*x+1.3*y);
      density=Math.max(0,Math.min(1,(cap+.28-d)*1.85));
      if(d<.51 || rnd()>density*density*.92+.07*density+.006)continue;
    }
    const radius=Math.min(margin+.02,spacing*(.54+.49*rnd())*(root?1.55:1));
    const h=root ? (.123+.16*rnd())*(.35+.65*density) :
      strip?.163+.14*rnd():.107+.173*rnd();
    m.base=z;
    if(!root && !verge) {
      shrub(m,p,z,radius,h,rnd,[0,0]);
      continue;
    }
    m.part(PLANT_PART.shrub);
    const angle=rnd()*TAU, foot=[...p,z+.018], shade=(verge?.82:.78)+.24*rnd();
    // Bent blades radiate from a single tuft, independent of view.
    for(let i=0;i<(verge?6:10);i++) {
      const az=angle+2.4*i, spread=radius*(.73+.78*rnd()), peak=h*(.66+.43*rnd());
      const mid=radial(foot,az,.49*spread,peak*.87);
      const tip=radial(foot,az,spread,peak*((root?.56:.47)+.44*rnd()));
      const left=radial(mid,az+Math.PI*.5,.014,.004);
      const right=radial(mid,az-Math.PI*.5,.014,.004);
      const n=unit([Math.cos(az)*.55,Math.sin(az)*.55,1]);
      for(const a of [foot,right,left,left,right,tip]) {
        const k=a===foot?.42:a===tip?1.24:.94;
        m.vert(a,a[2],n,[Math.min(.999,shade*k),0,0,1]);
      }
    }
    if(d<2.36)shrubShoot(m,radial(foot,angle,.027,h*.29),angle,.65,radius*.93,h,.92,rnd);
  }
}


// Low, continuously clipped azaleas. The branches inside a trimmed
// bed share a silhouette. More shoots face the pavement and turn up
// over the shoulder so the edge stays irregular at walking height.
function clippedBed(m,rnd,lo,hi,t0,t1,z,peak) {
  m.base=z;
  m.part(PLANT_PART.shrub);
  const n=Math.ceil((hi-lo)*9.7),rows=[
    [.054,0,-.83,.02],[.013,.42,-.96,.19],[.05,.731,-.79,.43],
    [.18,.893,-.35,.74],[.37,.929,-.09,.96],[.66,.91,.163,.91],
    [.875,.849,.55,.68],[.988,.628,.9,.38],[.988,.280,.98,.097],[.89,.016,.97,.12]
  ];
  const section=i=>{
    const x=lo+i*(hi-lo)/n;
    const taper=Math.min(1,Math.min(i,n-i)*.54+.25);
    const h=peak(x)*(.914+.11*rnd())*(.61+.39*taper);
    const v=.872+.122*rnd();
    return rows.map(([q,f,ny,nz])=>{
      const s=x+.066*(rnd()-.5);
      const t=t0+(t1-t0)*(.5+(q-.5)*taper)+.049*(rnd()-.5);
      const p=i1xy(s,t);
      const normal=unit([.115*ny+.62*(rnd()-.5),.993*ny+.193*(rnd()-.5),nz+.274*(rnd()-.5)]);
      const shade=Math.min(.998,v*(.35+.77*f)*(.72+.427*rnd()));
      return [p,z+h*(f+.132*(rnd()-.5)),normal,[shade,0,0,1]];
    });
  };
  let a=section(0);
  for(let i=1;i<=n;i++){
    const b=section(i);
    for(let j=1;j<a.length;j++){
      for(const p of [a[j-1],b[j-1],a[j],a[j],b[j-1],b[j]])m.vert(...p);
      // Face both rails and road. The top surface has scattered fresh tips.
      const count=j===1?0:j>5?2:1;
      for(let k=0;k<count;k++){
        const f=(rnd()+k)/count,v=rnd(),w=rnd();
        const mixPoint=(A,B)=>mix([...A[0],A[1]],[...B[0],B[1]],f);
        const q=mix(mixPoint(a[j],b[j]),mixPoint(a[j-1],b[j-1]),v);
        const angle=j>5?1.426:j<4?-1.771:rnd()*TAU;
        shrubShoot(m,q,angle+.963*(w-.5),j<3||j>7?.111+.423*rnd():.363+.996*rnd(),
          .164+.079*rnd(),.154+.05*rnd(),.771+.623*rnd(),rnd);
        // Coarse shoots thin out at close range. The small evergreen
        // rosettes remain on the clipped top and the side facing the road.
        if(j<3)continue;
        const light=.68+.32*rnd()-(j>7?.15:0);
        const bud=radial(q,angle,j>6?.041:.017,j<8?.032:.014);
        m.part(PLANT_PART.leaf);
        for(let l=0;l<5;l++){
          const a=angle+l*2.39996, r=.026+.058*rnd();
          const center=radial(bud,a,r*.54,.022*rnd());
          const leaf=.011+.013*rnd(),Y=.73+.366*rnd();
          const A=radial(center,a+1.571,leaf,-.003),B=radial(center,a-1.571,leaf,.001);
          const tip=radial(bud,a,r,.008+.046*rnd());
          const normal=unit([.59*Math.cos(a),.59*Math.sin(a),.24+.649*rnd()]);
          for(const v of [bud,A,B,A,tip,B]){
            const k=(v===tip?1.33:v===bud?.461:v===B?.841:1)*light;
            m.vert(v,v[2],normal,[.373*k*Y,.527*k,.211*k,1]);
          }
        }
        m.part(PLANT_PART.shrub);
      }
    }
    if(i===1||i===n){
      const cap=i===1?a:b;
      for(let j=1;j<cap.length-1;j++)for(const p of [cap[0],cap[j],cap[j+1]])m.vert(...p);
    }
    a=b;
  }
}

// Crown heights sampled along the narrow bed north of the switchback,
// 09LD4676. Individual stems and small changes in height are estimates.
function switchbackShrubs(m,rnd){
  const levels=[.62,.74,.689,.856,.876,.757,.696,.652,.589,.514,.508];
  clippedBed(m,rnd,14.664,25.09,26.309,26.833,30.003,s=>{
    const k=Math.max(0,Math.min(levels.length-1.0001,s-14.72));
    const j=Math.floor(k);
    return levels[j]+(levels[j+1]-levels[j])*(k-j);
  });
}

// Round, separate shrubs at the west entrance to the South 4 pilotis.
// The survey bounds contain the crowns, not a flat clipped hedge.
function courtShrubs(m, f, groundAt, rnd) {
  if(f.id==="s4-court-entry")courtShoots(m,groundAt,seeded(418),{unit,cross,bough,part:PLANT_PART});
  const ring=f.coords.map(toXY);
  const xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs);
  const low=Math.min(...ys),high=Math.max(...ys);
  const step=Math.min(.916,.506+.27*f.height);
  for(let i=0,x=left+.246;x<right;i++,x+=step){
    for(let y=low+.24+.269*(i%2);y<high;y+=step*.827){
      const p=[x+.14*(rnd()-.5),y+.14*(rnd()-.5)];
      if(!pointInRing(...p,ring))continue;
      const d=distToRing(...p,ring);
      if(d<.102)continue;
      const z=groundAt(toLngLat(p));
      if(!Number.isFinite(z))continue;
      const radius=Math.min(.168+d,step*(.629+.33*rnd()));
      const h=f.height*(.78+.386*rnd())*(.686+.32*Math.min(1,d/.41));
      shrub(m,p,z+.03,radius,h,rnd,[0,0]);
    }
  }
}

// Shoots of the shrubs on the precast planting shelves. In the lower
// view at 181.933 s some stems reach below the lip of their own pocket.
// Start at the soil and carry the stem over the edge before dropping.
function shelfShoots(m,f,groundAt,rnd) {
  const [a,b,c]=f.coords.map(toXY);
  const g=groundAt(f.groundRef)+(f.base||0),size=f.cribCanopy;
  if(!Number.isFinite(g))return;
  const x=(a[0]+c[0])*.5,y=(a[1]+c[1])*.5;
  const az=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI*.5;
  const ux=Math.cos(az),uy=Math.sin(az);
  const pt=(d,s,z)=>[x+d*ux+s*uy,y+d*uy-s*ux,g+z];
  const color=[.273,.248,.145,1];
  m.base=g;
  m.part(PLANT_PART.branch);
  const n=3+Math.floor(size*3);
  for(let j=0;j<n;j++){
    const side=rnd()-.5,reach=size*(.245+.25*rnd());
    const root=pt(-.019,.17*side,.03);
    const hip=pt(.192,side*reach,.072+.104*rnd());
    const tip=pt(.183+reach*.63,side*reach*2.33,j%3?.177+.248*rnd():-.417*size);
    bough(m,[root,hip,tip],[.013,.007,.003],color,4);
    for(let k=0;k<6;k++){
      const q=mix(hip,tip,(k+.44)/6);
      const w=(.184+.19*rnd())*(.48+.47*size);
      shrubShoot(m,q,az+side*1.42+(k%2?1:-1)*(.19+.94*rnd()),
        j%3?.53*rnd():-.34,w,w*.84,.63+.454*rnd(),rnd);
    }
  }
}

export function plantingModel(m, f, groundAt, wallAt) {
  const rnd = seeded(hashStr(f.id));
  if(f.cafeGarden)return cafeBorder(m,f.coords.map(toXY),p=>wallAt(toLngLat(p)),rnd,
    {bed,shoot:shrubShoot,shrub:PLANT_PART.shrub});
  if(f.cribCanopy)return shelfShoots(m,f,groundAt,rnd);
  if (f.courtShrubs) return courtShrubs(m,f,groundAt,rnd);
  if(f.plazaGarden)return lowGarden(m,f,groundAt,rnd);
  if(f.i1RaisedBed)return clippedBed(m,rnd,46.073,49.781,23.2,24.05,31.56,
    s=>.289+.044*Math.sin(s*4.62));
  if (f.plant === "goldenrod") return goldenrod(m, f, groundAt, rnd);
  if (f.type === "wall") {
    if(f.laneBed==="stair")return;
    if(f.laneBed==="edge"){
      // Open crowns between the posts. Near the stair coping these
      // are separate low plants, not a rectangular continuous hedge.
      const line=f.coords.map(toXY);
      for(let j=1;j<line.length;j++){
        const a=line[j-1],b=line[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
        const count=Math.max(1,Math.ceil(l/.213));
        if(l<.01)continue;
        for(let k=0;k<count;k++){
          const t=(k+.21+.56*rnd())/count,off=.24*(rnd()-.5);
          const p=mix(a,b,t);
          p[0]+=off*(b[1]-a[1])/l;
          p[1]-=off*(b[0]-a[0])/l;
          const g=wallAt(toLngLat(p));
          if(!Number.isFinite(g))continue;
          const size=f.height*(.65+.57*rnd());
          shrub(m,p,g,.176+.152*rnd(),size,rnd,[0,0]);
          if(k%2===1)shrub(m,mix(a,b,t-.052),g,.198,size*.77,rnd,[0,0]);
        }
      }
      return;
    }
    if(f.laneBed==="bank"){
      const [a,b]=f.coords.map(toXY),l=Math.hypot(b[0]-a[0],b[1]-a[1]);
      for(let i=0;i<48;i++){
        const s=(i+.14+.69*rnd())/48;
        const p=mix(a,b,s), offset=rnd()*.206-.104;
        p[0]-=offset*(b[1]-a[1])/l;
        p[1]+=offset*(b[0]-a[0])/l;
        const g=wallAt(toLngLat(p));
        if(!Number.isFinite(g))continue;
        const size=(s<.07||s>.82?.53:1)*(.72+.45*rnd());
        shrub(m,p,g,.43*size,.73*size,rnd,[0,0]);
        if(i%2===1)shrub(m,mix(a,b,s-.011),g,.337*size,.46*size,rnd,[0,0]);
      }
      return;
    }
    if (f.id==="gate-sign-shrub" && f.height===.658) {
      const [a,b]=f.coords.map(toXY), dir=Math.atan2(b[1]-a[1],b[0]-a[0]);
      for(let i=0;i<13;i++){
        const mid=mix(a,b,(i+.1)/12),width=.14+.08*rnd();
        const p=radial([...mid,0],dir+Math.PI*.5,(i%2?-.29:.24)+rnd()*.12,0).slice(0,2);
        const g=wallAt(toLngLat(p));
        if(!Number.isFinite(g))continue;
        m.base=g;
        const tall=i%2?.27+.11*rnd():.49+.23*rnd();
        shrub(m,p,g,width,tall*.65,rnd,[0,0]);
        m.part(PLANT_PART.branch);
        for(let j=0;j<4;j++){
          const angle=1.57*j+rnd();
          const lower=[...p,g+.026],high=radial(lower,angle,.124+.083*rnd(),tall*(.73+.27*rnd()));
          addLimb(m,lower,high,.012,.003,BARK,4);
          for(let k=0;k<4;k++)shrubShoot(m,mix(lower,high,.41+.19*k),angle+k*2.39,.66,width,.163,.96,rnd);
        }
      }
      return;
    }
    if (f.id==="ent-hedge1" || f.id==="lw-north-plant" || f.id==="gate-sign-shrub") {
      // The planting by the entrance and lightwell is a row of low,
      // rounded masses. Round off both ends within the surveyed strip.
      const line=f.coords.map(toXY), a=line[0], b=line.at(-1);
      const arg=Math.atan2(b[1]-a[1],b[0]-a[0]), r=f.thickness*.5;
      const ring=[];
      for(const [p,sign] of [[a,1],[b,-1]]) for(let j=0;j<=6;j++){
        const t=arg+Math.PI*(.5+j/6);
        ring.push([p[0]+sign*r*(Math.cos(arg)+Math.cos(t)),p[1]+sign*r*(Math.sin(arg)+Math.sin(t))]);
      }
      return bed(m,ring,p=>wallAt(toLngLat(p)),.79,Math.min(f.height,.745),rnd,true);
    }
    return hedge(m, f, wallAt, rnd);
  }
  if (f.type === "surface") {
    if(northBed(f))return switchbackShrubs(m,rnd);
    if(f.id==="s5-drive-rim-hedge"||f.id==="s5-island-young"){
      const kit={shrub,shoot:shrubShoot,limb:addLimb,part:PLANT_PART,bark:BARK};
      if(f.id==="s5-island-young")return islandSaplings(m,rnd,kit);
      return wallPlanting(m,f,rnd,kit);
    }
    if(f.id==="s5-island-shrubs")return bed(m,f.coords.map(toXY),()=>31.518,.39,.917,rnd,true);
    if(f.id==="s5-west-bed")return bed(m,f.coords.map(toXY),()=>31.228,.497,.83,rnd,true);
    if(f.id?.startsWith("elsi-gate-shrub-")){
      const ring=f.coords.map(toXY);
      if(f.id.endsWith("-bridge"))return bed(m,ring,()=>30.46,.417,f.height,rnd,true);
      if(f.id.endsWith("-fence")){
        gateMargin(m,ring,rnd);
        return bed(m,ring,p=>wallAt(toLngLat(p)),.53,f.height,rnd,true);
      }
      return bed(m,ring,p=>wallAt(toLngLat(p)),.412,f.height,rnd,true);
    }
    const height = f.height ?? .84;
    return bed(m, f.coords.map(toXY), p => groundAt(toLngLat(p)), height < .4 ? .57 : 1.13, height, rnd, m.libraryBed);
  }
  const panels=roofBoards(f);
  const boards = panels.list.filter((b) => b.kind === "green");
  const mean = f.coords.reduce((a, p) => [a[0] + p[0] / f.coords.length, a[1] + p[1] / f.coords.length], [0, 0]);
  const g = groundAt(f.groundRef || mean);
  if (!Number.isFinite(g)) return;
  const ceiling = f.detailShell ? roofCeiling(f, groundAt) : null;
  const meadow=f.id==="bmvj4e1wfjq0s" && f.boardStyle==="openFrame";
  const tall=meadow && f.detailShell ? seeded(hashStr(f.id+"/terrace-perennials")) : null;
  for (const b of boards) {
    const heightAt=p=>{
      const top=g+b.zAt(p);
      return ceiling && ceiling.at(p)>top+.02 ? NaN : top;
    };
    if(meadow && roofMeadow(m,b,panels,heightAt,rnd,{cover:continuousCover,shoot:shrubShoot,part:PLANT_PART,distToRing,tall}))continue;
    bed(m,b.ring,heightAt,
      f.boardStyle==="openFrame" ? .602 : .74,
      f.boardStyle==="openFrame" ? .438+.067*rnd() : .5,
      rnd,
    );
  }
}
