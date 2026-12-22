import { SPECIES, SPECIES_ORDER, treeSeason, speciesOf } from "./campus3dEnv.js";
import { planted } from "./campus3dPlantInput.js";
import { porchLitter } from "./campus3dIshikawadaiCherry.js";
import { plazaLitter } from "./campus3dTsubameGabion.js";
import { bedFans, landingFans } from "./campus3dSouthWalkTrees.js";
import { lawnEdge } from "./campus3dLawnEdge.js";
import { buildLawnGrass, createLawnGrass, prepareLawnGrass } from "./campus3dLawnGrass.js";
import { TREE_CLEAR, hashStr, seeded, trunkRadius, worldOf, worldX, worldY } from "./campus3dMesh.js";
import { PLANT_PART as ROLE, plantingModel, treeModel } from "./campus3dPlantModels.js";
import { CHERRY_SHOOT_BOUNDS, shootGeometry } from "./campus3dShoots.js";
import { woodland } from "./campus3dWoodland.js";
import { overLids, terraceLid, toLngLat, toXY } from "./campus3dFeatures.js";
import { PER_M, cameraOf, lightVector, matrixFor } from "./campus3dLayer.js";
import { linkProgram } from "./campus3dPrograms.js";

export const VEG_LAYER_ID = "cb-veg";
const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const rgb = (hex) => {
  if (!/^#[\da-f]{6}$/i.test(hex)) return [1, 1, 1];
  const n = parseInt(String(hex).slice(1, 7), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
// Write directly into GPU-format chunks. The entire campus can stay resident while walking.
const STRIDE = 28,
  CHUNK_VERTICES = 16384;
const byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
const signed = (v) => Math.max(-127, Math.min(127, Math.round(v * 127)));
class VegMesh {
  constructor(instances) {
    this.instances = instances;
    this.chunks = [];
    this.count = 0;
    this.role = 0;
    this.species = 0;
    this.rand = 0;
    this.base = 0;
    this.tr = [0, 0, 0, 0];
  }
  set tr(value) {
    this.treeBytes = [byte((value[0] + 1) / 2), byte(value[1]), byte(value[2]), byte(value[3])];
  }
  shoot(...args) {
    this.instances.add(...args);
  }
  part(role, rand = 0) {
    this.role = role;
    this.rand = rand;
  }
  vert(xy, z, n, c) {
    const index = this.count % CHUNK_VERTICES;
    if (index === 0) {
      this.bytes = new Uint8Array(CHUNK_VERTICES * STRIDE);
      this.floats = new Float32Array(this.bytes.buffer);
      this.chunks.push(this.bytes);
    }
    const o = index * STRIDE,
      data = this.bytes;
    this.floats[o / 4] = worldX(xy[0]);
    this.floats[o / 4 + 1] = worldY(xy[1]);
    this.floats[o / 4 + 2] = z;
    data[o + 12] = signed(n[0]);
    data[o + 13] = signed(-n[1]); // Mercator y points south.
    data[o + 14] = signed(n[2]);
    for (let k = 0; k < 4; k++) data[o + 16 + k] = byte(c[k]);
    data[o + 20] = this.role;
    data[o + 21] = this.species;
    data[o + 22] = byte(this.rand);
    data[o + 23] =
      this.role === ROLE.shrub
        ? 0
        : byte(Math.max(0, (z - this.base) / 25) * (this.role === ROLE.trunk ? 0.25 : 1));
    data.set(this.treeBytes, o + 24);
    this.count++;
  }
  pack() {
    const bytes = new Uint8Array(this.count * STRIDE);
    let offset = 0;
    for (const chunk of this.chunks) {
      const size = Math.min(chunk.length, bytes.length - offset);
      bytes.set(chunk.subarray(0, size), offset);
      offset += size;
    }
    this.chunks.length = 0;
    return { buf: bytes.buffer, count: this.count };
  }
}

const perM = Math.hypot(...PER_M.e);

// With camera roll the horizontal screen axis also contains a height
// component. Matrix z is in metres already. Match the unrolled detail
// distance at the same focal length, even for portrait recordings.
export function plantFocal(matrix,width,exaggeration=1){
  return .5*width*Math.hypot(matrix[0]*perM,matrix[4]*perM,matrix[8]/(exaggeration||1));
}
const RECORD = 12;
const emptyBounds = () => [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
function includeShoot(b, x, y, low, high, pad) {
  b[0] = Math.min(b[0], x - pad);
  b[3] = Math.max(b[3], x + pad);
  b[1] = Math.min(b[1], y - pad);
  b[4] = Math.max(b[4], y + pad);
  b[2] = Math.min(b[2], low);
  b[5] = Math.max(b[5], high);
}

// A crown or long planted bed can straddle the camera. Keep nearby shoots in
// spatial batches so the branches behind the walker do not incur close-up detail.
function packShootCells(group) {
  const values = group.values,
    bins = new Map();
  const sizeM=group.kind==="woodland"?28:3.2;
  for (let i = 0; i < values.length; i += RECORD) {
    const x = values[i],
      y = values[i + 1],
      z = values[i + 2];
    const cell = Math.floor(x / (sizeM * perM)) + "," + Math.floor(y / (sizeM * perM)) + "," + Math.floor(z / sizeM);
    let bin = bins.get(cell);
    if (!bin) {
      bin = { offsets: [], bounds: emptyBounds(), size: 0 };
      bins.set(cell, bin);
    }
    const size = Math.max(values[i + 8], values[i + 9], values[i + 10]),
      radius = 1.55 * size;
    includeShoot(bin.bounds, x, y, z - radius, z + radius, radius * perM);
    bin.size += size;
    bin.offsets.push(i);
  }
  const sorted = new Float32Array(values.length);
  group.blocks = [];
  let start = 0;
  for (const bin of bins.values()) {
    const count = bin.offsets.length;
    group.blocks.push({ start, count, bounds: bin.bounds, size: bin.size / count });
    for (const i of bin.offsets) {
      sorted.set(values.subarray(i, i + RECORD), start * RECORD);
      start++;
    }
  }
  group.values = sorted;
}

// Eye-level views can intersect a cell although most of its blossoms are several
// metres above or behind the camera. Bound each instanced shoot after its rotation.
function cherryBounds(values) {
  const spheres = new Float32Array((values.length / RECORD) * 4);
  for (let i = 0, o = 0; i < values.length; i += RECORD, o += 4) {
    const x = CHERRY_SHOOT_BOUNDS.x * values[i + 8],
      z = CHERRY_SHOOT_BOUNDS.z * values[i + 10];
    const qx = values[i + 4],
      qy = values[i + 5],
      qz = values[i + 6],
      qw = values[i + 7];
    const tx = 2 * qy * z,
      ty = 2 * (qz * x - qx * z),
      tz = -2 * qy * x;
    spheres[o] = values[i] + perM * (x + qw * tx + qy * tz - qz * ty);
    spheres[o + 1] = values[i + 1] - perM * (qw * ty + qz * tx - qx * tz);
    spheres[o + 2] = values[i + 2] + z + qw * tz + qx * ty - qy * tx;
    spheres[o + 3] = CHERRY_SHOOT_BOUNDS.radius * Math.max(values[i + 8], values[i + 9], values[i + 10]);
  }
  return spheres;
}

class ShootInstances {
  constructor() {
    this.groups = [];
    this.count = 0;
  }
  begin(tree) {
    this.tree = tree;
    this.parts = new Map();
  }
  add(kind, at, az, pitch, roll, length, width, height, shade, seed, effect = "crown") {
    const key = kind + "/" + effect;
    let group = this.parts.get(key);
    if (!group) {
      group = { ...this.tree, kind, effect, bounds: emptyBounds(), size: 0, values: [] };
      this.parts.set(key, group);
    }
    const x = worldX(at[0]), y = worldY(at[1]),
      z = at[2];
    const cy = Math.cos(az / 2),
      sy = Math.sin(az / 2),
      cp = Math.cos(pitch / 2),
      sp = -Math.sin(pitch / 2);
    const cr = Math.cos(roll / 2),
      sr = Math.sin(roll / 2);
    group.values.push(
      x,
      y,
      z,
      shade,
      cy * cp * sr - sy * sp * cr,
      cy * sp * cr + sy * cp * sr,
      sy * cp * cr - cy * sp * sr,
      cy * cp * cr + sy * sp * sr,
      length,
      width,
      height,
      seed,
    );
    const size = Math.max(length, width, height),
      radius = 1.55 * size;
    const drifting = effect === "drift" || effect === "driftingPetals",
      xyPad = (radius + (drifting ? 27 : 0)) * perM;
    includeShoot(group.bounds, x, y, (drifting ? this.tree.base : z) - radius, z + radius, xyPad);
    group.size += size;
  }
  end() {
    for (const group of this.parts.values()) {
      const values = new Float32Array(group.values);
      group.values = values;
      group.count = values.length / RECORD;
      group.size /= group.count;
      if (group.effect === "crown" && group.count > 80) packShootCells(group);
      if (group.kind === "cherry" && group.effect === "crown") group.spheres = cherryBounds(group.values);
      this.count += group.count;
      this.groups.push(group);
    }
  }
  pack() {
    const data = new Float32Array(this.count * RECORD);
    let start = 0;
    this.groups.sort((a, b) => a.kind.localeCompare(b.kind));
    for (const group of this.groups) {
      data.set(group.values, start * RECORD);
      delete group.values;
      group.start = start;
      if (group.blocks) for (const b of group.blocks) b.start += start;
      start += group.count;
    }
    return { buf: data.buffer, count: this.count, groups: this.groups };
  }
}

// Independent curled leaves, petals and nuts rest at their own terrain samples.
function fallenPieces(inst, f, p, groundAt, species, female, base, radius) {
  const rnd = seeded(hashStr(f.id + "/fallen"));
  const leafKind = species === "ginkgo" ? "fallenFan" : "fallenLeaf";
  if(f.avenueGrate)bedFans(inst,f.avenueGrate,base,trunkRadius(f),seeded(hashStr(f.id+"/bed")));
  if(f.approachBranch==="porch")porchLitter(inst,p,rnd,q=>groundAt(toLngLat(q)));
  if(f.w5LeafRows)plazaLitter(inst,f,leafKind,rnd);
  const oldRow=f.promenade && !f.sapling;
  const count = f.plazaCrown ? 1270 :
    Math.min(oldRow ? 910 : 330, Math.max(24, Math.round(Math.PI * radius * radius * (oldRow ? 6.5 : 1.7))));
  const slopes = new Map(),
    meterGround = (q) => groundAt(toLngLat(q));
  for (let i = 0; i < count; i++) {
    const a = TAU * rnd(),
      r = f.plazaCrown && i<1190 ? 1.24+1.98*rnd() : radius * Math.sqrt(rnd());
    // The kerb sweeps back towards the trunk on the north-east.
    // Keep the dense windrow on the soil, scattered singles outside.
    const drift=f.plazaCrown && i<1190 ? Math.min(r,1.84+.46*rnd()+Math.max(0,-1.42*Math.sin(a))) : r;
    const x = p[0] + drift * Math.cos(a),
      y = p[1] + drift * Math.sin(a),
      ground = meterGround([x, y]);
    if (!Number.isFinite(ground)) continue;
    const ix = Math.floor(x / 1.4),
      iy = Math.floor(y / 1.4),
      key = ix + "," + iy;
    if (!slopes.has(key)) {
      const cx = (ix + 0.5) * 1.4,
        cy = (iy + 0.5) * 1.4;
      const gradient = (u, v) => Math.max(-0.8, Math.min(0.8, (u - v) / 0.8)) || 0;
      slopes.set(key, [
        gradient(meterGround([cx + 0.4, cy]), meterGround([cx - 0.4, cy])),
        gradient(meterGround([cx, cy + 0.4]), meterGround([cx, cy - 0.4])),
      ]);
    }
    const [dx, dy] = slopes.get(key),
      az = TAU * rnd(),
      cs = Math.cos(az),
      sn = Math.sin(az);
    const pitch = Math.atan(dx * cs + dy * sn),
      roll = Math.atan(-dx * sn + dy * cs);
    const root = [x, y, ground + (f.courtCherry ? .028 : f.promenade || f.plazaCrown ? .024 : .014)],
      size = f.avenueGrate ? .044+.041*rnd() :
        f.plazaCrown ? .048+.059*rnd() : oldRow ? .062+.058*rnd() : .074 + .061*rnd();
    inst.add(leafKind, root, az, pitch, roll, size, size, size, 0.83 + 0.16 * rnd(), rnd(), "litter");
    if (species === "cherry")
      inst.add("fallenPetal", root, az, pitch, roll, 0.031, 0.032, 0.033, 0.98, rnd(), "petals");
    if (female && i % 5 === 0) inst.add("nut", root, az, 0, 0, 0.031, 0.031, 0.034, 1, rnd(), "nuts");
  }
  for (let i = 0; i < 24; i++) {
    const a = TAU * rnd(),
      r = radius * Math.sqrt(rnd());
    const root = [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a), base + f.height * (0.43 + 0.55 * rnd())];
    const seed = rnd(),
      size = .069+.039*seed;
    inst.add(leafKind, root, a, 0.2, a, size, size, size, 0.92, seed, "drift");
    if (species === "cherry")
      inst.add("fallenPetal", root, a, 0.4, -a, 0.032, 0.032, 0.032, 1, seed, "driftingPetals");
  }
}

// Split only at complete spatial cells. A plant, its instanced shoots and
// its shadow always travel together. Indexing reduces the size further.
const CELL_BUDGET = 7 * 1024 * 1024;
export function buildVeg(features, groundAt, { selectedId = null, groves = null, include = null, onChunk = null } = {}) {
  let instances = new ShootInstances();
  let V = new VegMesh(instances);
  let shadows = [];
  let trees = 0;
  const groundXY = (x, y) => groundAt(toLngLat([x, y]));
  const lids = features
    .filter((f) => f.type === "terrace" && f.ceiling > 0 && !(f.side > 0) && f.coords?.length > 2)
    .map((f) => terraceLid(f, f.coords.map(toXY), f.elev, groundXY))
    .filter(Boolean);
  const wallAt = overLids(groundAt, lids);
  const cells = new Map();
  for (const f of features) {
    if (!f.coords?.length) continue;
    if (!planted(f) || (include && !include(f))) continue;
    const [x, y] = toXY(f.coords[0]);
    const key = Math.floor(x / 34) + "," + Math.floor(y / 34);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(f);
  }
  let ranges = [];
  let grass=null;
  const drawPlant = (f) => {
    if(f.westLawn?.frame){
      grass=buildLawnGrass(f,groundAt);
      return;
    }
    if(f.lawnSeat || f.turfJoints || f.streetFixture==="deckWingPlaque" || f.laneGuard || f.lanePlanter || f.bankLitter){
      const rnd=seeded(hashStr(f.id+"/verge")),phase=rnd(),base=groundAt(f.groundRef ?? f.coords[0]);
      if(!Number.isFinite(base))return;
      V.species=SPECIES_ORDER.indexOf("cherry");
      V.libraryBed=false;
      V.base=base;
      V.tr=[0,0,phase,0];
      instances.begin({species:"cherry",off:0,phase,base,promenade:true,
        laneBed:!!(f.laneGuard || f.lanePlanter || f.bankLitter)});
      lawnEdge(V,f,groundAt,rnd,ROLE.herb);
      instances.end();
      return;
    }
    if (f.type !== "tree") {
      V.species = SPECIES_ORDER.indexOf("evergreen");
      V.libraryBed = f.type === "surface" && f.id.startsWith("libx-shrub-");
      const phase = seeded(hashStr(f.id))();
      const palette = V.libraryBed ? 1 : f.cafeGarden ? .75 : f.plazaGarden==="roots" ? .39 :
        f.boardStyle==="openFrame" || f.id==="ent-hedge1" || f.id==="lw-north-plant" ? .5 :
        f.plazaGarden || f.id==="i1-shrubs-ramp" || f.i1RaisedBed || f.id==="gate-sign-shrub" || f.id==="ent-hedge2" ? .25 : 0;
      V.tr = [0, palette, phase, f.id === selectedId ? 1 : 0];
      instances.begin({
        species: "evergreen",
        off: 0,
        phase,
        selected: f.id === selectedId,
        base: groundAt(f.coords[0]) || 0,
        libraryBed: V.libraryBed, palette,
      });
      plantingModel(V, f, groundAt, wallAt);
      instances.end();
      return;
    }
    const g = f.w5Root ?? groundAt(f.coords[0]);
    if (!Number.isFinite(g)) return;
    const sp = speciesOf(f);
    const si = SPECIES_ORDER.indexOf(sp);
    const rnd = seeded(hashStr(f.id));
    const off = rnd() * 2 - 1;
    const female = sp === "ginkgo" && (hashStr(`${f.id}:sex`) & 1) === 1 ? 1 : 0;
    const phase = rnd();
    const sel = f.id === selectedId ? 1 : 0;
    V.tr = [off, female, phase, sel];
    V.base = g;
    V.species = si;
    const p = toXY(f.coords[0]);
    const kind = TREE_CLEAR[f.kind] != null ? f.kind : "broad";
    const anchor = [...worldOf(p), g + f.height * 0.65];
    const treeLOD =
      sp === "palm"
        ? null
        : { anchor, size: Math.max(0.35, Math.min(f.height * 0.16, (f.crown || f.height * 0.6) * 0.125)) };
    const season = { species:sp, off, fallDelay:f.fallDelay, laneTree:f.laneTree, workshopRow:!!(f.avenueGrate || f.oppositeGinkgo),
      avenuePit:f.avenuePit,plazaCrown:f.plazaCrown,coopGinkgo:f.coopGinkgo,
      promenade:!!(f.promenade || f.sapling), sapling:f.sapling, noticeTree:!!f.vergeCrown };
    instances.begin({ ...season, phase, selected: !!sel, base: g, treeLOD,
      stationCrown:f.stationCrown,courtCherry:!!f.courtCherry || f.approachBranch==="porch" });
    V.shade = f.height >= 3 ? { x:p[0], y:p[1], base:g, h:f.height, spread:f.crown || f.height*.7, radius:trunkRadius(f), ...season, limbs:[], crowns:[] } : null;
    treeModel(V, f, p, g, sp, TREE_CLEAR[kind], trunkRadius(f), rnd);
    if (V.shade) shadows.push(V.shade);
    V.shade = null;
    trees++;
    if (SPECIES[sp]?.deciduous)
      fallenPieces(instances, f, p, groundAt, sp, female, g, Math.max(1.5, (f.crown || f.height * 0.6) * 0.575));
    instances.end();
    if(f.landingLitter && sp==="ginkgo"){
      instances.begin({ ...season, phase, selected:!!sel, base:g, landingFans:true });
      landingFans(instances,q=>groundAt(toLngLat(q)),seeded(hashStr(f.id+"/landing")));
      instances.end();
    }
  };
  const sendCellGroup = () => {
    if (!onChunk || V.count * STRIDE + instances.count * RECORD * 4 < CELL_BUDGET) return;
    onChunk(packVegetation(V, instances, ranges, trees, shadows, grass));
    instances = new ShootInstances();
    V = new VegMesh(instances);
    ranges = [];
    shadows = [];
    trees = 0;
    grass = null;
  };
  for (const group of cells.values()) {
    sendCellGroup();
    const start = V.count;
    group.forEach(drawPlant);
    if (V.count > start) ranges.push({ start, count: V.count - start });
  }
  if(groves){
    sendCellGroup();
    woodland(instances,features,groves,groundXY);
  }
  return packVegetation(V, instances, ranges, trees, shadows, grass);
}

function packVegetation(V, instances, ranges, trees, shadows, grass) {
  const solid = V.pack();
  if(grass)solid.grass=grass;
  const positions = new Float32Array(solid.buf);
  for (const range of ranges) {
    const bounds = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    const end = (range.start + range.count) * 7;
    for (let i = range.start * 7; i < end; i += 7) {
      for (let k = 0; k < 3; k++) {
        bounds[k] = Math.min(bounds[k], positions[i + k]);
        bounds[k + 3] = Math.max(bounds[k + 3], positions[i + k]);
      }
    }
    range.bounds = bounds;
  }
  solid.ranges = ranges;
  return { solid, shoots: instances.pack(), trees, shadows };
}

// Use the actual crown/bed bounds, including branches across cell borders. Merge adjacent draws.
function plantFrustum(matrix, windPad) {
  const planes = [];
  for (let row = 0; row < 3; row++)
    for (const sign of [-1, 1]) {
      const plane = [0, 4, 8, 12].map((col) => matrix[col + 3] + sign * matrix[col + row]);
      plane[3] += (Math.abs(plane[0]) + Math.abs(plane[1])) * windPad;
      plane.push(Math.hypot(plane[0] * perM, plane[1] * perM, plane[2]));
      planes.push(plane);
    }
  return planes;
}
// 面を分割代入・コールバックで読まない（毎フレーム木の升目ごとに呼ばれ、スマホで歩いた 150 秒に 0.9 GB の一時的な物を作っていた。2026-11-28）
const inView = (b, planes) => {
  for (let i = 0; i < planes.length; i++) {
    const p = planes[i], x = p[0], y = p[1], z = p[2], w = p[3];
    if (x * b[x < 0 ? 0 : 3] + y * b[y < 0 ? 1 : 4] + z * b[z < 0 ? 2 : 5] + w < 0) return false;
  }
  return true;
};
// 球（中心 x, y, z・半径 r）が面のどれかの外か（p[4] は半径の係数）
const sphereOut = (planes, x, y, z, r) => {
  for (let i = 0; i < planes.length; i++) {
    const p = planes[i];
    if (p[0] * x + p[1] * y + p[2] * z + p[3] + p[4] * r < 0) return true;
  }
  return false;
};
function rangesInView(planes, ranges) {
  const visible = [];
  for (const { bounds: b, start, count } of ranges) {
    if (!inView(b, planes)) continue;
    const prev = visible[visible.length - 1];
    if (prev && prev.start + prev.count === start) prev.count += count;
    else visible.push({ start, count });
  }
  return visible;
}

function shootBatches(group, planes, matrix, focal, debris, proxy, flowerCamera) {
  const spans = [];
  const append = (start, count, detail) => {
    const prev = spans.at(-1);
    if (prev && prev.detail === detail && prev.start + prev.count === start) prev.count += count;
    else spans.push({ start, count, detail });
  };
  for (const cell of group.blocks || [group]) {
    const b = cell.bounds;
    if (group.blocks && !inView(b, planes)) continue;
    const depth = Math.max(
      1,
      matrix[15] + 0.5 * (matrix[3] * (b[0] + b[3]) + matrix[7] * (b[1] + b[4]) + matrix[11] * (b[2] + b[5])),
    );
    const pixels = (cell.size * focal) / depth;
    if(group.kind==="woodland") {
      if(pixels>4 || group.undergrowth && pixels>2.3) append(cell.start,cell.count,pixels>92?2:pixels>24?1:0);
      continue;
    }
    if ((debris && pixels < 0.6) || (group.kind === "shrub" && pixels < 2.4)) continue;
    if(group.kind==="shrub" && group.palette===.75 && pixels>4) {
      append(cell.start,cell.count,pixels>105 ? 2 : 3);
      continue;
    }
    if (flowerCamera && group.spheres && pixels > 85) {
      const { eye, lens } = flowerCamera,
        s = group.spheres;
      for (let i = cell.start; i < cell.start + cell.count; i++) {
        const j = (i - group.start) * 4,
          x = s[j],
          y = s[j + 1],
          z = s[j + 2],
          r = s[j + 3];
        if (sphereOut(planes, x, y, z, r)) continue;
        const distance = Math.hypot((x - eye[0]) / perM, (y - eye[1]) / perM, z - eye[2]);
        const flowerPixels = (0.04 * lens) / Math.max(0.05, distance - r);
        append(i, 1, flowerPixels > 40 ? 3 : flowerPixels > 8 ? 2 : 1);
      }
    } else append(cell.start, cell.count, debris || proxy ? 0 : pixels > 185 ? 2 : pixels > 20 ? 1 : 0);
  }
  return spans;
}

// ── シェーダー ──
export const visiblePlantRanges = (matrix, ranges, windPad) => rangesInView(plantFrustum(matrix, windPad), ranges);

const TONE = `
const vec3 SUNSET = vec3(1.0, 0.604, 0.341);
const vec3 DUSK = vec3(0.416, 0.353, 0.659);
const vec3 NAVY = vec3(0.051, 0.102, 0.2);
uniform vec4 u_tone; // 夕日の色づき・日没後の紫・夜・くもりの暗さ（campus3dSky の lookFor の f）
vec3 toneOf(vec3 day) {
  float gl = u_tone.w;
  vec3 night = day * vec3(0.27, 0.30, 0.34);
  vec3 c = mix(day, SUNSET, 0.16 * u_tone.x * (1.0 - gl));
  c = mix(c, vec3(0.0), 0.06 * u_tone.x);
  c = mix(c, DUSK, 0.28 * u_tone.y * (1.0 - 0.7 * gl));
  float y = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(c, vec3(y), 0.35 * gl);
  c = mix(c, vec3(0.0), 0.16 * gl);
  return mix(c, mix(night, NAVY, 0.25), u_tone.z);
}`;

const LIGHT = `
uniform mat4 u_matrix;
uniform vec3 u_lightpos, u_lightcolor, u_accent;
uniform float u_lightintensity, u_perM;
uniform vec2 u_snowWet;
uniform vec4 u_wind;
${TONE}
vec2 windOffset(float sway, float phase) {
  float speed = u_wind.z;
  float amp = sway * (0.025*speed + 0.0018*speed*speed);
  float t = u_wind.w;
  float osc = 0.52 + 0.45*sin(t*(0.9+speed*0.06)+phase) + 0.12*sin(t*2.7+phase*3.1);
  return amp*(u_wind.xy*osc + vec2(-u_wind.y,u_wind.x)*0.18*sin(t*1.9+phase*1.7));
}
vec3 litPlant(vec3 col, vec3 n, float soft, float selected) {
  float daylight = max(0.0,dot(n,u_lightpos));
  float diffuse = mix(0.73+0.20*n.z, 1.15, daylight);
  diffuse = mix(diffuse, 0.89+0.21*abs(dot(n,u_lightpos)), soft*0.48);
  col *= mix(1.0,diffuse,clamp(0.55+u_lightintensity,0.0,1.0));
  col = mix(col, vec3(0.89,0.92,0.95),u_snowWet.x*smoothstep(0.3,0.90,n.z)*0.88);
  col *= 1.0-0.12*u_snowWet.y;
  return toneOf(mix(col,u_accent,selected*0.53))*max(u_lightcolor,vec3(0.49));
}
uniform float u_doy;
vec3 clippedColor(vec2 p,float bed) {
  float k = sin(dot(p,vec2(0.47,0.23)))*0.52 + cos(dot(p,vec2(-0.36,0.65)))*0.32;
  vec3 c = mix(vec3(0.24,0.315,0.125), vec3(0.455,0.49,0.209), smoothstep(-0.65,0.59,k));
  c=mix(c,vec3(0.36,0.31,0.215),smoothstep(0.48,0.85,k));
  if (bed>.1) {
    // Edges and leaf tips alternate between shaded evergreen, lime and
    // bronzed shoots. World metres keep the same clumps at every LOD.
    float clump=.37*sin(dot(p,vec2(2.17,-1.31)))+.31*cos(dot(p,vec2(3.3,2.78)))+
      .24*cos(4.25*p.x+7.6*p.y)+.13*sin(11.21*p.x-3.2*p.y);
    float flush=smoothstep(59.,102.,u_doy)*(1.-smoothstep(241.,303.,u_doy));
    float fall=smoothstep(234.,310.,u_doy)*(1.-smoothstep(334.,361.,u_doy));
    if (bed<.36) {
      c=mix(vec3(.079,.193,.103),vec3(.29,.383,.225),.54+clump*.47);
      c=mix(c,vec3(.566,.29,.133),.88*fall*smoothstep(.45,.77,clump));
    } else if (bed<.44) {
      c=mix(vec3(.226,.306,.129),vec3(.601,.683,.318),smoothstep(-.75,.48,clump+.35*k));
      c=mix(c,vec3(.523,.387,.224),smoothstep(.73,.92,k-clump)*(.15+.54*fall));
    } else if (bed<.68) {
      float band=.46*sin(dot(p,vec2(1.06,1.32)))+.36*cos(dot(p,vec2(-.51,1.4)))+.68*clump;
      c=mix(vec3(.109,.218,.112),vec3(.319,.439,.203),smoothstep(-.64,-.06,band));
      c=mix(c,vec3(.741,.673,.242),smoothstep(.105,.68,band));
      c=mix(c,vec3(.63,.396,.188),smoothstep(.706,.99,band)+fall*.11);
      c*=mix(vec3(.84,.753,.839),vec3(.955,1.02,.985),flush);
    } else if (bed<.87) {
      float tips=smoothstep(-.8,.81,clump+.13*k);
      c=mix(vec3(.344,.482,.231),vec3(.701,.812,.397),tips);
      c=mix(c,vec3(.364,.315,.246),smoothstep(.79,1.34,k-clump)*(.11+.13*fall));
      c+=vec3(.027,.032,.021)*flush;
    } else {
      c=mix(c,mix(vec3(.135,.244,.122),vec3(.56,.64,.242),smoothstep(-.63,.66,k+.55*clump)),.51);
      c=mix(c,vec3(.636,.245,.111),smoothstep(.58,.84,clump)*(.33+.62*fall));
    }
    c*=1.+.115*clump;
  }
  if(bed>.87) {
    // Pale shoot clusters on the downslope side of the library skylight (S__47112228).
    float dist=min(length((p-vec2(76.3,-190.0))*vec2(0.75,1.12)),length((p-vec2(84.2,-195.5))*vec2(0.9,1.24)));
    dist+=0.23*sin(p.x*3.7+p.y*2.1)+0.16*cos(p.y*3.8);
    c=mix(c,vec3(0.64,0.68,0.34),1.0-smoothstep(0.25,1.65,dist));
  }
  return c;
}`;
const VS_WOOD = `
attribute vec3 a_pos;
attribute vec4 a_nrm, a_col, a_veg, a_tre;
varying vec3 v_color, v_site;
varying float v_role, v_avenueSun;
${LIGHT}
void main() {
  vec3 pos = a_pos;
  v_role = a_veg.x;
  if(v_role<.5 && a_veg.y==1. && a_veg.z>240.)v_role=-1.;
  v_site = vec3(pos.xy/u_perM,pos.z);
  v_avenueSun=0.;
  if(v_role<.5 && a_veg.y==0. && a_veg.z>240.) {
    // At the south end the afternoon light reaches the exposed trunk
    // from across the intersection. Fade the beam as the sun moves.
    vec3 light=normalize(u_lightpos+vec3(.00001));
    float fromStreet=smoothstep(.31,.81,light.y)*smoothstep(.04,.35,light.z);
    float front=smoothstep(-.28,.64,dot(light,a_nrm.xyz));
    v_avenueSun=fromStreet*front*(1.-u_tone.z)*(1.-u_tone.w)*(1.-u_snowWet.x);
  }
  pos.xy += windOffset(a_veg.w/255.0,a_tre.z*6.2832)*u_perM;
  gl_Position = u_matrix*vec4(pos,1.0);
  vec3 col = a_col.rgb;
  if (v_role > 3.5 && v_role < 4.5) {
    col=clippedColor(v_site.xy,a_tre.y)*a_col.r;
    if(a_tre.y>.68 && a_tre.y<.87) {
      if(a_col.g+a_col.b<.01)v_role=4.25;
      col=mix(col,vec3(.907,.951,.604)*a_col.r,a_col.b);
    }
    if(a_col.g>.01 && a_tre.y>.68 && a_tre.y<.87){
      float peak=smoothstep(279.,301.,u_doy)*(1.-smoothstep(319.,343.,u_doy));
      col=mix(col,vec3(.985,.963,.847)*a_col.r,a_col.g*peak);
    }
  }
  if(v_role>7.5) {
    float fresh=smoothstep(55.,139.,u_doy)*(1.-smoothstep(287.,347.,u_doy));
    col=mix(col*vec3(.95,.83,.72),col,fresh);
  } else if(v_role>6.5) {
    // The broad leaves supply their own local coordinates, both
    // halves meeting at the midrib. No new vertex stride.
    v_site=vec3((a_veg.z-128.)/127.,a_col.a,pos.z);
  } else if (v_role > 4.5) {
    float fresh = smoothstep(78.0,133.0,u_doy)*(1.0-smoothstep(300.0,349.0,u_doy));
    if (v_role < 5.5) col = mix(vec3(0.47,0.40,0.28),col,fresh);
    else {
      float gold = smoothstep(245.0,282.0,u_doy)*(1.0-smoothstep(316.0,344.0,u_doy));
      col = mix(mix(vec3(0.50,0.44,0.32),vec3(0.39,0.47,0.22),fresh),col,gold);
      if (u_doy > 65.0 && u_doy < 218.0) gl_Position = vec4(2.0,2.0,2.0,1.0);
    }
  }
  v_color = litPlant(col,a_nrm.xyz,step(3.5,v_role),a_tre.w);
}`;
const FS_WOOD = `
precision highp float;
varying vec3 v_color, v_site;
varying float v_role, v_avenueSun;
uniform float u_focal;
float grain(vec3 q) {
  vec3 i=floor(q), f=fract(q); f=f*f*(3.0-2.0*f);
  vec4 h=dot(i,vec3(17.0,71.0,37.0))+vec4(0.0,17.0,71.0,88.0);
  vec4 a=mix(fract(sin(h)*9273.7),fract(sin(h+37.0)*9273.7),f.z);
  return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
}
void main() {
  float v=1.0;
  float pixels=u_focal*gl_FragCoord.w;
  if (v_role<1.5) {
    float wood=grain(v_site*vec3(3.1,3.1,1.7));
    vec3 ridge=v_site*vec3(23.,23.,2.2)+wood*1.9;
    float cut=grain(ridge), edge=grain(ridge+vec3(.18,-.16,.06));
    float furrow=grain(v_site*vec3(59.0,59.0,5.8)+wood*2.1);
    v = .81+.32*wood;
    v += (.44*(edge-cut)+.086-.403*smoothstep(.49,.81,cut))*smoothstep(11.,48.,pixels);
    v += (.11-.31*smoothstep(.54,.82,furrow))*smoothstep(34.,100.,pixels);
    if(v_role<.5 && pixels>46.) {
      vec3 p=v_site*vec3(74.,74.,9.2)+2.*cut;
      float corrugation=grain(p);
      float groove=smoothstep(.35,.84,corrugation);
      v+=smoothstep(46.,145.,pixels)*(.21-.42*groove+.33*(grain(p+vec3(.23,.36,.06))-corrugation));
    }
    v=max(.29,v);
  } else if (v_role<4.5) {
    v = 0.90+0.19*grain(v_site*2.8)+(grain(v_site*22.0)-0.5)*0.25*smoothstep(12.0,48.0,pixels);
    if(v_role>4.1 && pixels>27.) {
      // Occlusion in the clipped interior, beneath the modelled shoots.
      // Anchor both scales in metres so a moving eye cannot move the gaps.
      vec3 p=v_site*vec3(29.,29.,39.);
      float fold=grain(p),glint=grain(p+vec3(.12,-.12,.36));
      float hollow=smoothstep(.36,.71,fold);
      v+=smoothstep(27.,84.,pixels)*(.071-.374*hollow+.57*(glint-fold));
    }
  } else if (v_role>7.5) {
    // Leaf-scale gaps and lighter edges on the woody mass behind
    // the larger modelled shoots. Band-limit both scales in the distance.
    float clumps=grain(v_site*vec3(4.3,4.8,5.8));
    v=.86+.36*clumps;
    if(pixels>14.) {
      vec3 p=v_site*vec3(24.,24.,32.);
      p.xy+=vec2(.39,-.53)*p.z;
      float blade=grain(p);
      float rim=grain(p+vec3(.31,.12,.28));
      v+=smoothstep(14.,59.,pixels)*(.75*(blade-rim)+.43*(blade-.55));
      if(pixels>60.)v+=smoothstep(60.,143.,pixels)*.57*(grain(p*2.4)-.5);
    }
  } else if (v_role>6.5) {
    float s=abs(v_site.x), t=v_site.y;
    float close=smoothstep(101.,417.,pixels);
    float fuzz=1.0/max(12.0,.064*pixels);
    float fold=1.-smoothstep(.006,.021+fuzz,s);
    float lines=t*6.42-.513*s-.547*s*s+.231*s*t+.13*v_site.x;
    float dist=abs(fract(lines+.5)-.5);
    float vein=1.-smoothstep(.011,.053+fuzz,dist);
    float edge=smoothstep(.78,1.,s);
    float patchiness=grain(v_site*vec3(3.2,6.6,17.));
    float spots=grain(v_site*vec3(19.,56.,28.));
    float pores=grain(v_site*vec3(54.,93.,64.));
    v=.988+.123*(patchiness-.5)+.115*(spots-.5);
    v+=close*(.134*fold+.117*vein*(1.-s)+.143*(pores-.5)-.027*edge);
    v-=.058*smoothstep(.057,.168,dist)*(1.-smoothstep(.12,.294,dist))*close;
  }
  vec3 c=v_color*v;
  if(v_avenueSun>.001) {
    // IMG_1138 29.630–30.434. The foot is in shade. Higher up the
    // first leaves break the light into smaller patches on the bark.
    float z=v_site.z-31.56, tuft=grain(v_site*9.);
    float shaft=smoothstep(.88,1.24,z+.13*tuft-.18*(v_site.x-79.));
    shaft*=1.-smoothstep(2.91,4.22,z+.61*(tuft-.5)+.55*grain(v_site*3.));
    c+=v_avenueSun*shaft*vec3(.47,.45,.416)*(.71+.35*v+.12*(tuft-.5));
  }
  if(v_role<-.5 && pixels>17.) {
    // Lichen patches follow the bark, including the old galls and roots.
    float island=grain(v_site*vec3(3.95,3.95,2.63))+.336*grain(v_site*21.8);
    float moss=smoothstep(.67,.944,island)*smoothstep(17.,73.,pixels);
    c*=mix(vec3(1.),vec3(.94,1.224,.688),moss);
  }
  gl_FragColor=vec4(c,1.0);
}`;
const VS_SHOOT = `
attribute vec3 a_pos, a_nrm;
attribute vec2 a_blade;
attribute vec4 a_traits;
attribute vec4 a_joint;
attribute vec4 a_origin, a_rotation, a_dims;
uniform vec4 u_growth, u_tree;
uniform vec3 u_colorA, u_colorB;
uniform vec3 u_eye;
uniform float u_focal;
varying vec3 v_color, v_blade;
${LIGHT}
vec3 rotated(vec4 q,vec3 p) { return p + 2.0*cross(q.xyz,cross(q.xyz,p)+q.w*p); }
void main() {
  float mat=a_traits.x, seed=a_dims.w, mode=u_tree.y;
  v_blade=vec3(a_blade,0.0);
  float rank=fract(seed+a_traits.z*0.7831);
  float wood=1.0-step(0.5,mat), bloom=step(1.5,mat)*(1.0-step(4.5,mat));
  float amount=mix(u_growth.x,u_growth.y,bloom);
  if (wood<0.5 && (amount<=0.0 || rank>amount)) {
    gl_Position=vec4(2.0,2.0,2.0,1.0); v_color=vec3(0.0); return;
  }
  float scale=1.0;
  if(a_joint.w>0.0) {
    float size=max(a_dims.x,max(a_dims.y,a_dims.z));
    float pixels=u_focal*size/max(1.0,(u_matrix*vec4(a_origin.xyz,1.0)).w);
    scale=mix(1.0,min(1.0,a_joint.w/size),smoothstep(32.0,185.0,pixels));
  }
  v_blade.z=0.18*a_dims.x*scale;
  // Use coordinates on the actual spray. Needle gaps move with each twig,
  // including when the wind or the camera moves.
  if(u_tree.w<-.5 && a_blade.x<0.) {
    v_blade=vec3(-6.+a_pos.x+.135*a_pos.z,a_pos.y-.21*a_pos.z,seed);
  } else if(a_blade.x<0. && a_joint.w==0. && mat>.5 && mat<1.5 && mode<.5) {
    // The coarse broadleaf geometry is a closed spray. Tie the gaps and
    // leaf clusters to its local coordinates so they move with the wind.
    v_blade=vec3(-10.+a_pos.x+.213*a_pos.z,a_pos.y-.47*a_pos.z,seed);
  }
  vec3 local=rotated(a_rotation,(a_joint.xyz+(a_pos-a_joint.xyz)*scale)*a_dims.xyz);
  vec3 n=normalize(rotated(a_rotation,a_nrm/max(a_dims.xyz,vec3(0.0001))));
  vec3 pos=a_origin.xyz;
  if(mode>1.5) {
    float petal=step(.5,u_tree.w);
    float speed=mix(.82,.42,petal)*(.85+.31*seed+.19*u_snowWet.y);
    float duration=max(1.5,(pos.z-u_tree.x)/speed);
    float f=fract(u_wind.w/duration+seed);
    float rock=sin(6.2832*(seed*1.7+f*(3.1+seed*3.4)));
    float turn=6.2832*(seed+f*(1.6+petal+1.32*seed))+.42*rock;
    mat2 spin=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
    local.yz=spin*local.yz; n.yz=spin*n.yz;
    local.xy=spin*local.xy; n.xy=spin*n.xy;
    vec2 across=vec2(-u_wind.y,u_wind.x);
    float glide=(.29+.21*seed+.14*petal)*(1.-.27*u_snowWet.y);
    pos.xy+=u_perM*(u_wind.xy*min(24.,u_wind.z*glide*f*duration)
      +across*.24*rock+.23*vec2(sin(turn),cos(turn)));
    pos.z=mix(pos.z,u_tree.x,f);
    // Use the particle's centre for every vertex. Reduce only drifting
    // leaves inside arm's reach, so a near-plane cut never fills the view.
    float rangeM=length(vec3((pos.xy-u_eye.xy)/u_perM,pos.z-u_eye.z));
    local*=smoothstep(.31,mix(1.61,.84,petal),rangeM)
      *smoothstep(0.,.025,f)*(1.-smoothstep(.957,1.,f));
  }
  pos+=vec3(local.x*u_perM,-local.y*u_perM,local.z);
  if(mode<0.5) {
    float sway=u_tree.w< -1.5?.09:u_tree.z>0.5?0.023:clamp((pos.z-u_tree.x)/25.0,0.0,1.0);
    pos.xy+=u_perM*windOffset(sway,6.2832*u_growth.z);
    pos.xy+=u_perM*a_pos.x*sway*u_wind.z*0.006*vec2(sin(2.9*u_wind.w+seed*19.0),cos(2.3*u_wind.w+seed*27.0));
  }
  gl_Position=u_matrix*vec4(pos,1.0);
  n.y=-n.y;
  vec3 col=mix(u_colorA,u_colorB,fract(seed*2.27+a_traits.z*1.73));
  if (u_tree.z>0.5) col=clippedColor(a_origin.xy/u_perM,u_tree.z-1.0)*mix(vec3(0.92,0.95,0.84),vec3(1.33,1.24,1.055),rank);
  if(mat<0.5) col=vec3(0.30,0.244,0.179);
  else if(mat<1.5) {
    col*=mix(vec3(0.85,0.93,0.85),vec3(1.12,1.05,0.94),rank);
    col*=mix(vec3(0.94,0.96,0.90),vec3(1.055,1.04,0.99),a_traits.w);
  }
  else if(mat<2.5) col=mix(vec3(0.91,0.72,0.75),vec3(0.998,0.955,0.955),clamp(0.53+a_traits.w*0.51,0.0,1.0));
  else if(mat<3.5) col=vec3(0.94,0.75,0.38);
  else if(mat<4.5) col=vec3(0.57,0.32,0.30);
  else col=vec3(0.80,0.62,0.30);
  float shade=a_origin.w;
  if(mat>1.5&&mat<2.5)shade=mix(shade,1.0,0.35);
  v_color=litPlant(col*a_traits.y*shade,n,1.0-wood,u_growth.w);
  if(u_tree.w>2.5 && wood<.5){
    // Sun visible through a fan is much brighter than the same leaf
    // seen facing away from it. Use the real eye and sun direction.
    vec3 ray=vec3((pos.xy-u_eye.xy)/u_perM,pos.z-u_eye.z);
    float facing=dot(normalize(ray+vec3(.0001)),normalize(u_lightpos+vec3(.0001)));
    float sun=(1.-u_tone.z)*(1.-u_tone.w)*smoothstep(.13,.94,facing);
    v_color+=vec3(.505,.493,.279)*sun*(.39+.61*min(1.,abs(dot(n,u_lightpos))))*shade*(1.-u_snowWet.x);
  }else if(u_tree.w>1.5 && u_tree.w<2.5){
    // Low, warm pool from the workshop landing, also on the fallen fans.
    v_color=mix(v_color,col*vec3(1.073,1.056,.987)*shade,u_tone.z*(1.-.63*u_snowWet.x));
  }
}`;
const FS_SHOOT = `
precision highp float;
varying vec3 v_color, v_blade;
uniform float u_focal, u_fan;
float bud(vec2 u) {
  vec3 p=fract(u.xyx*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
void main() {
  vec3 c=v_color;
  if(v_blade.x< -8.0) {
    vec2 st=vec2(v_blade.x+10.,v_blade.y);
    vec2 p=mat2(.946,.324,-.324,.946)*st+v_blade.z*41.;
    vec2 cell=p*vec2(12.3,12.7);
    float micro=smoothstep(5.,29.,u_focal*gl_FragCoord.w);
    float tuft=bud(floor(p*4.4)),leaf=bud(floor(cell));
    vec2 offset=fract(cell)-.5;
    float hole=smoothstep(.108,.464,dot(offset,offset));
    float rim=length((st-vec2(.515,0.))*vec2(1.83,2.26));
    float gap=.41*tuft+.43*leaf+.232*hole;
    float edge=smoothstep(.38,1.05,rim);
    if(gap+micro*(.193+.257*edge)>.969)discard;
    float speckle=bud(floor((p+leaf*.018)*vec2(23.,29.)));
    c*=.844+.173*tuft+.125*leaf+micro*(.332*(leaf-.46)+.417*(speckle-.5));
    c*=1.+micro*(.117-.271*hole+.139*offset.x);
  } else if(v_blade.x< -4.0) {
    vec2 st=vec2(v_blade.x+6.,v_blade.y);
    float seed=v_blade.z*77.;
    vec2 p=vec2(st.x-.43*abs(st.y),st.y+.16*st.x);
    float tuft=bud(floor(p*vec2(13.,11.)+seed));
    float leaf=bud(floor(p*vec2(43.,29.)+seed));
    float edge=smoothstep(.093,.405,abs(st.y))+.56*smoothstep(.67,1.,st.x);
    float near=smoothstep(2.,22.,u_focal*gl_FragCoord.w);
    if(tuft*.515+leaf*.485>(.958-.32*near)-edge*.26)discard;
    c*=.782+.242*tuft+.29*leaf;
  }
  if(v_blade.x>=0.0) {
    float u=v_blade.x, v=abs(v_blade.y);
    float fade=smoothstep(6.0,26.0,u_focal*gl_FragCoord.w*v_blade.z);
    float rib=(1.0-smoothstep(0.013,0.054,v))*(1.0-0.75*u);
    float phase=mix((u-0.30*v-0.08*v*v)*6.7, atan(v,u+0.065)*13.0,u_fan);
    float veins=1.0-smoothstep(0.018,0.092,abs(fract(phase+0.5)-0.5));
    c*=1.0+fade*(rib*0.24+veins*0.105*(1.0-v));
  }
  gl_FragColor=vec4(c,1.0);
}`;

const mixRGB = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ramp = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const palettes = Object.fromEntries(
  Object.entries(SPECIES).map(([key, s]) => [
    key,
    {
      green: rgb(s.green),
      young: rgb(s.young),
      autumn: rgb(s.autumn || s.green),
      alt: rgb(s.autumn2 || s.green),
      brown: rgb(s.brown || s.autumn || s.green),
      petal: rgb(s.blossom || "#f6d9e2"),
    },
  ]),
);

function appearance(group, day, wind) {
  const { species, effect } = group,
    spec = SPECIES[species],
    c = palettes[species],
    state = treeSeason(group,day), d = state.d,
    fresh = mixRGB(c.green, c.young, state.young * 0.84);
  const aging = spec.deciduous ? 0.38 * ramp(spec.fall[0] - 4, spec.fall[1], d) : 0;
  let a = mixRGB(mixRGB(fresh, c.autumn, state.autumn), c.brown, aging);
  let b = mixRGB(mixRGB(fresh, c.alt, state.autumn), c.brown, aging),
    cover = state.leaf;
  const canopy = effect === "crown" || effect === "cover";
  if(group.stationCrown!=null && canopy){
    // 47104021/22: the tree towards Kuramae is much paler than the other
    // two. Keep the normal seasonal cycle and vary the two leaf colours.
    const outer=group.stationCrown===0;
    const mature=1-.79*state.young;
    a=mixRGB(a,outer?[.264,.319,.126]:[.189,.232,.123],.79*mature);
    b=mixRGB(b,outer?[.635,.718,.265]:[.446,.51,.216],.82*mature);
  }
  if(group.avenuePit && canopy) {
    const early=ramp(277,310,day)*(1-ramp(315,331,day));
    a=mixRGB(a,[.489,.568,.179],.74*early);
    b=mixRGB(b,[.833,.842,.351],.83*early);
  }
  if(group.plazaCrown && canopy){
    const faded=ramp(255,308,day);
    a=mixRGB(a,[.207,.231,.149],.81*faded);
    b=mixRGB(b,[.403,.389,.247],.70*faded);
  }
  if(group.promenade && canopy) {
    a=mixRGB(a,[.19,.235,.112],.46*(1-state.young));
    b=mixRGB(b,[.44,.456,.23],.48*(1-state.young));
  }
  if(group.laneTree && canopy) {
    const golden=group.laneTree==="south";
    const old=["crook","split","lean"].includes(group.laneTree);
    const moss=1-.87*state.young;
    a=mixRGB(a,[.213,.259,.169],.69*moss);
    b=mixRGB(b,golden?[.55,.527,.153]:[.382,.405,.26],.639*moss);
    if(old){
      a=mixRGB(a,[.296,.309,.199],.667*state.autumn);
      b=mixRGB(b,[.524,.509,.262],.682*state.autumn);
    }
  }
  if(species==="ginkgo" && canopy) {
    const summer=(1-state.autumn)*(1-.74*state.young);
    a=mixRGB(a,[.147,.296,.128],summer*.85);
    b=mixRGB(b,[.341,.481,.213],summer*.82);
    if(group.coopGinkgo){
      // The low shoots above the grey paving turn first. Keep the
      // seasonal transitions, including the bare winter branches.
      const fade=ramp(264,308,day)*(1-state.autumn);
      a=mixRGB(a,[.261,.287,.195],.882*fade);
      b=mixRGB(b,[.502,.522,.271],.854*fade);
    }
    if(group.workshopRow){
      const edge=ramp(271,311,day)*(1-ramp(316,329,d));
      a=mixRGB(a,[.36,.445,.201],.72*edge);
      b=mixRGB(b,[.633,.693,.286],.88*edge);
    }
  }
  if(group.kind==="deodar") {
    a=mixRGB([.181,.286,.23],[.252,.372,.291],state.young);
    b=mixRGB([.269,.385,.319],[.351,.493,.351],state.young);
  }
  if(group.noticeTree && species==="evergreen" && canopy){
    a=mixRGB([.152,.216,.107],[.327,.409,.174],state.young);
    b=mixRGB([.307,.369,.159],[.422,.51,.236],state.young);
  }
  if(group.kind==="woodland" && species==="evergreen"){
    a=group.undergrowth?[.228,.304,.121]:[.182,.316,.169];
    b=group.undergrowth?[.468,.595,.262]:[.404,.558,.223];
  }
  if (!canopy) {
    a = mixRGB(c.autumn, c.brown, 0.44);
    b = c.alt;
    if (effect === "litter") {
      cover = state.litter;
      if(group.workshopRow){
        a=[.676,.608,.413];
        b=[.971,.936,.741];
      }
      if(group.landingFans){
        a=[.872,.824,.584];
        b=[1.,.987,.864];
        cover=Math.min(1.,3.24*cover);
      }
      if(group.plazaCrown){
        a=[.605,.516,.365];
        b=[.968,.892,.696];
      }
      if(group.promenade){
        // In the wet views there are both yellow leaves and darker
        // copper-coloured pieces. Wetness is applied by litPlant.
        cover=Math.max(cover,.741*ramp(274,304,d)*(1-ramp(326,348,d)));
        a=group.laneBed ? [.406,.248,.133] : [.663,.222,.085];
        b=group.laneBed ? [.814,.691,.452] : [.928,.785,.396];
      }
      if(group.courtCherry){
        // IMG_0729 138.76 and IMG_1139 77.50 show scattered yellow
        // leaves even while the canopy still retains green foliage.
        const early=ramp(277,295,d)*(1-ramp(313,327,d));
        cover=Math.max(cover,.712*early);
        a=mixRGB(a,[.717,.527,.235],.787);
        b=mixRGB(b,[.936,.836,.529],.771);
      }
    }
    else if (effect === "nuts") cover = state.nuts;
    else if (effect === "drift")
      cover = ramp(spec.fall[0] - 5, spec.fall[0] + 4, d) * (1 - ramp(spec.fall[1] - 3, spec.fall[1] + 5, d));
    else {
      a = c.petal;
      b = [0.98, 0.92, 0.92];
      cover = state.petals;
    }
    if (effect === "drift" || effect === "driftingPetals") cover *= 0.3 + 0.7 * clamp01(wind / 7);
  }
  return { a, b, cover, bloom: canopy ? state.bloom : 0 };
}

function bindings(p, attributes, uniforms) {
  const locations = (names, find) => Object.fromEntries(names.split(" ").map((n) => [n, find(n)]));
  return {
    p: p.p,
    a: locations(attributes, p.att),
    u: locations(
      "u_matrix u_perM u_wind u_tone u_lightpos u_lightcolor u_accent u_snowWet u_lightintensity " + uniforms,
      p.loc,
    ),
  };
}

export function createVegLayer({ exaggeration = 1, lite = false } = {}) {
  let map,
    gl,
    wood,
    shoot,
    vao,
    replace = false;
  const batches = [], pending = [];
  let turf=null, turfProgram=null, nextGrass=null, afterUpload=null;
  function completeBatch(){
    const done=afterUpload;
    afterUpload=null;
    done?.();
  }
  let woodJob=null, shootJob=null, turfJob=null;
  function prepare(vs,fs,attributes,uniforms){
    const job=linkProgram(gl,vs,fs);
    return {ready:job.ready,cancel:job.cancel,finish:()=>bindings(job.finish(),attributes,uniforms)};
  }
  const templates = new Map(),
    states = new WeakMap(),
    coarseTrees = new WeakMap();
  let st = {
    doy: 180,
    tone: [0, 0, 0, 0],
    light: { pos: [0, 0, 1], intensity: 0.4, color: [1, 1, 1] },
    wind: [1, 0, 0],
    snow: 0,
    wet: 0,
    accent: [0.16, 0.78, 0.4],
  };
  const upload = (target, data) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return buffer;
  };
  const release = () => {
    turf?.destroy();
    turf=null;
    for (const b of batches) {
      gl.deleteBuffer(b.solidBuffer);
      if (b.solidIndex) gl.deleteBuffer(b.solidIndex);
      gl.deleteBuffer(b.instancesBuffer);
    }
    batches.length = 0;
  };
  return {
    id: VEG_LAYER_ID,
    type: "custom",
    renderingMode: "3d",
    onAdd(m, g) {
      map = m;
      gl = g;
      vao = gl.createVertexArray();
      const prev = map.painter?.context?.bindVertexArray?.get ?
        map.painter.context.bindVertexArray.get() : gl.getParameter(gl.VERTEX_ARRAY_BINDING);
      gl.bindVertexArray(vao);
      // Link while the canopy worker builds the trees. Asking for a
      // location before either program is ready would stall the UI.
      woodJob = prepare(VS_WOOD, FS_WOOD, "a_pos a_nrm a_col a_veg a_tre", "u_doy u_focal");
      shootJob = prepare(
        VS_SHOOT,
        FS_SHOOT,
        "a_pos a_nrm a_traits a_blade a_joint a_origin a_rotation a_dims",
        "u_tree u_colorA u_colorB u_growth u_focal u_fan u_doy u_eye",
      );
      for (const kind of [
        "cherry",
        "zelkova",
        "ginkgo",
        "evergreen",
        "cedar",
        "deodar",
        "woodland",
        "palm",
        "shrub",
        "fallenLeaf",
        "fallenFan",
        "fallenPetal",
        "nut",
      ]) {
        const pieces = kind.startsWith("fallen") || kind === "nut";
        const levels = [];
        for (let i = 0; i < (pieces ? 1 : kind === "cherry" || kind==="shrub" ? 4 : 3); i++) {
          const shape = shootGeometry(kind==="shrub" && i===3 ? "clipped" : kind, i);
          levels.push({
            wood: shape.wood,
            leaves: shape.leaves,
            flowers: shape.flowers,
            v: upload(gl.ARRAY_BUFFER, shape.vertices),
            joints: upload(gl.ARRAY_BUFFER, shape.joints),
            idx: upload(gl.ELEMENT_ARRAY_BUFFER, shape.indices),
          });
        }
        templates.set(kind, levels);
      }
      gl.bindVertexArray(prev);
    },
    onRemove() {
      if (!gl) return;
      for (const levels of templates.values())
        for (const t of levels) {
          gl.deleteBuffer(t.v);
          gl.deleteBuffer(t.joints);
          gl.deleteBuffer(t.idx);
        }
      templates.clear();
      release();
      pending.length = 0;
      gl.deleteVertexArray(vao);
      for(const job of [woodJob,shootJob,turfJob])job?.cancel();
      for(const prog of [wood,shoot,turfProgram])if(prog)gl.deleteProgram(prog.p);
      woodJob=shootJob=turfJob=wood=shoot=turfProgram=nextGrass=afterUpload=null;
      map = null;
      gl = null;
    },
    setTrees(data, append = false, onShown = null) {
      if (!append) {
        pending.length = 0;
        nextGrass=null;
        replace = true;
      }
      if(!append || onShown)afterUpload=onShown;
      if(data.solid.grass) {
        nextGrass=data.solid.grass;
        if(gl && !turfProgram && !turfJob)turfJob=prepareLawnGrass(prepare);
      }
      pending.push(data);
      map?.triggerRepaint();
    },
    setEnv(env, look, accent) {
      const w = env?.weather || {},
        known = w.src !== "unknown",
        to = ((Number(w.windDir) || 0) + 180) * DEG;
      st = {
        doy: env?.doy ?? st.doy,
        tone: look ? [look.f.warm || 0, look.f.twilight || 0, look.f.night || 0, look.f.gloom || 0] : st.tone,
        light: look
          ? { pos: lightVector(look.light.position), intensity: look.light.intensity, color: rgb(look.light.color) }
          : st.light,
        wind: [Math.sin(to), -Math.cos(to), known ? Math.max(0, Number(w.wind) || 0) : 1],
        snow: known ? clamp01(w.snowCover || 0) : 0,
        wet: known ? clamp01(w.wet || 0) : 0,
        accent: accent ? rgb(accent) : st.accent,
      };
      map?.triggerRepaint();
    },
    render(g, args) {
      if (!gl || !(batches.length || pending.length)) return;
      if(woodJob){
        if(!woodJob.ready() || !shootJob.ready()){map.triggerRepaint();return;}
        try{
          wood=woodJob.finish();
          shoot=shootJob.finish();
        } catch(error) {
          woodJob.cancel();shootJob.cancel();
          console.warn("[3D map] plant shader",error.message);
        }
        woodJob=shootJob=null;
      }
      if(!wood || !shoot){pending.length=0;nextGrass=null;completeBatch();return;}
      if(nextGrass && !turfProgram) {
        turfJob ||= prepareLawnGrass(prepare);
        if(turfJob.ready()){
          try{turfProgram=turfJob.finish();}
          catch(error){nextGrass=null;console.warn("[3D map] grass shader",error.message);}
          turfJob=null;
        } else map.triggerRepaint();
      }
      const ctx=map.painter?.context;
      const prev = ctx?.bindVertexArray?.get ? ctx.bindVertexArray.get() : gl.getParameter(gl.VERTEX_ARRAY_BINDING),
        cull = ctx?.cullFace?.get ? ctx.cullFace.get() : gl.isEnabled(gl.CULL_FACE);
      gl.bindVertexArray(vao);
      if (replace) {
        release();
        replace = false;
      }
      // The worker can finish several cells while the GPU is busy or the
      // tab is hidden. Don't replay that entire backlog in a single frame.
      if (pending.length) {
        const {solid,shoots}=pending.shift();
        batches.push({
          solidBuffer: upload(gl.ARRAY_BUFFER, solid.buf),
          solidIndex: solid.index ? upload(gl.ELEMENT_ARRAY_BUFFER, solid.index) : null,
          instancesBuffer: upload(gl.ARRAY_BUFFER, shoots.buf),
          ranges: solid.ranges, groups: shoots.groups,
        });
        if (pending.length) map.triggerRepaint();
      }
      if(nextGrass && turfProgram){
        turf?.destroy();
        turf=createLawnGrass(gl,nextGrass,lite,turfProgram,worldOf);
        nextGrass=null;
        gl.bindVertexArray(vao);
      }
      const matrix = matrixFor(args.modelViewProjectionMatrix, map.transform.worldSize, exaggeration);
      const focal = plantFocal(matrix,gl.drawingBufferWidth,exaggeration);
      const detailFocal = lite ? focal * 0.52 : focal;
      const eye = cameraOf(matrix);
      const flowerCamera = eye && {
        eye,
        lens: ((0.5 * gl.drawingBufferHeight) / Math.tan(map.transform.fovInRadians / 2)) * (lite ? 0.65 : 1),
      };
      const wind = st.wind[2],
        planes = plantFrustum(matrix, perM * (0.25 + 1.6 * (0.025 * wind + 0.0018 * wind * wind)));
      const common = (p) => {
        const u = p.u;
        gl.useProgram(p.p);
        gl.uniformMatrix4fv(u.u_matrix, false, matrix);
        gl.uniform1f(u.u_perM, perM);
        gl.uniform3fv(u.u_lightpos, st.light.pos);
        gl.uniform3fv(u.u_lightcolor, st.light.color);
        gl.uniform1f(u.u_lightintensity, st.light.intensity);
        gl.uniform2f(u.u_snowWet, st.snow, st.wet);
        gl.uniform4fv(u.u_tone, st.tone);
        gl.uniform3fv(u.u_accent, st.accent);
        gl.uniform4f(u.u_wind, st.wind[0], st.wind[1], wind, (performance.now() / 1000) % 3600);
      };
      const attr = (loc, size, type, norm, stride, offset, divisor = 0) => {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, type, norm, stride, offset);
        gl.vertexAttribDivisor(loc, divisor);
      };
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      common(wood);
      gl.uniform1f(wood.u.u_doy, st.doy);
      gl.uniform1f(wood.u.u_focal, focal);
      for (const {solidBuffer,solidIndex,ranges} of batches) {
        gl.bindBuffer(gl.ARRAY_BUFFER, solidBuffer);
        attr(wood.a.a_pos, 3, gl.FLOAT, false, 28, 0);
        attr(wood.a.a_nrm, 4, gl.BYTE, true, 28, 12);
        attr(wood.a.a_col, 4, gl.UNSIGNED_BYTE, true, 28, 16);
        attr(wood.a.a_veg, 4, gl.UNSIGNED_BYTE, false, 28, 20);
        attr(wood.a.a_tre, 4, gl.UNSIGNED_BYTE, true, 28, 24);
        if (solidIndex) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, solidIndex);
        for (const span of rangesInView(planes, ranges)) {
          if (solidIndex) gl.drawElements(gl.TRIANGLES, span.count, gl.UNSIGNED_INT, span.start * 4);
          else gl.drawArrays(gl.TRIANGLES, span.start, span.count);
        }
      }
      for (const loc of Object.values(wood.a)) gl.disableVertexAttribArray(loc);
      common(shoot);
      gl.uniform3fv(shoot.u.u_eye,eye || [1e5,1e5,0]);
      gl.uniform1f(shoot.u.u_focal, focal);
      gl.uniform1f(shoot.u.u_doy, st.doy);
      let current = null;
      for (const {instancesBuffer,groups} of batches) for (const group of groups) {
        const b = group.bounds;
        if (!inView(b, planes)) continue;
        let state = states.get(group);
        if (!state || state.day !== st.doy || state.wind !== wind) {
          state = { ...appearance(group, st.doy, wind), day: st.doy, wind };
          states.set(group, state);
        }
        const proxy = group.effect === "cover",
          debris = !proxy && group.effect !== "crown",
          drift = group.effect === "drift" || group.effect === "driftingPetals";
        if (debris && state.cover < 0.001) continue;
        if (!debris && group.treeLOD) {
          const lod = group.treeLOD,
            [x, y, z] = lod.anchor;
          const treeDepth = Math.max(1, matrix[15] + matrix[3] * x + matrix[7] * y + matrix[11] * z);
          // Keep intermediate blossom sprays until the gaps between them
          // are small on screen, even when the leaf detail budget is lower.
          const crownFocal = lite && state.bloom > 0.001 ? focal * 0.8 :
            lite && group.kind==="ginkgo" ? focal*.635 : detailFocal;
          const apparent = (crownFocal * lod.size) / treeDepth,
            previous = coarseTrees.get(lod);
          const coarse = apparent < (previous === true ? 27 : previous === false ? 21 : 24);
          coarseTrees.set(lod, coarse);
          if (proxy !== coarse) continue;
        }
        const spans = shootBatches(
          group,
          planes,
          matrix,
          detailFocal,
          debris,
          proxy,
          state.bloom > 0.001 ? flowerCamera : null,
        );
        if (!spans.length) continue;
        gl.uniform3fv(shoot.u.u_colorA, state.a);
        gl.uniform3fv(shoot.u.u_colorB, state.b);
        gl.uniform4f(shoot.u.u_growth, debris ? 1 : state.cover, state.bloom, group.phase, group.selected ? 1 : 0);
        gl.uniform1f(shoot.u.u_fan, group.species === "ginkgo" ? 1 : 0);
        gl.uniform4f(
          shoot.u.u_tree,
          group.base,
          drift ? 2 : debris ? 1 : 0,
          group.kind === "shrub" ? 1+(group.palette || 0) : 0,
          group.landingFans ? 2 : group.workshopRow && !debris ? 3 :
            group.kind === "fallenPetal" ? 1 : group.kind === "deodar" ? -1 : group.kind === "woodland" ? -2 : 0,
        );
        for (const span of spans) {
          const t = templates.get(group.kind)[span.detail];
          const baseCount = t.wood + (state.cover > 0.001 ? t.leaves : 0);
          if (!baseCount && !(state.bloom > 0.001 && t.flowers)) continue;
          if (current !== t) {
            current = t;
            gl.bindBuffer(gl.ARRAY_BUFFER, t.v);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t.idx);
            attr(shoot.a.a_pos, 3, gl.FLOAT, false, 48, 0);
            attr(shoot.a.a_nrm, 3, gl.FLOAT, false, 48, 12);
            attr(shoot.a.a_traits, 4, gl.FLOAT, false, 48, 24);
            attr(shoot.a.a_blade, 2, gl.FLOAT, false, 48, 40);
            gl.bindBuffer(gl.ARRAY_BUFFER, t.joints);
            attr(shoot.a.a_joint, 4, gl.FLOAT, false, 0, 0);
          }
          gl.bindBuffer(gl.ARRAY_BUFFER, instancesBuffer);
          const offset = span.start * RECORD * 4;
          attr(shoot.a.a_origin, 4, gl.FLOAT, false, 48, offset, 1);
          attr(shoot.a.a_rotation, 4, gl.FLOAT, false, 48, offset + 16, 1);
          attr(shoot.a.a_dims, 4, gl.FLOAT, false, 48, offset + 32, 1);
          const count = debris ? Math.ceil(state.cover * span.count) : span.count;
          if (baseCount) gl.drawElementsInstanced(gl.TRIANGLES, baseCount, gl.UNSIGNED_SHORT, 0, count);
          if (t.flowers && state.bloom > 0.001)
            gl.drawElementsInstanced(
              gl.TRIANGLES,
              t.flowers,
              gl.UNSIGNED_SHORT,
              (t.wood + t.leaves) * 2,
              span.count,
            );
        }
      }
      for (const loc of Object.values(shoot.a)) {
        gl.disableVertexAttribArray(loc);
        gl.vertexAttribDivisor(loc, 0);
      }
      turf?.draw(matrix,eye,st.snow,st.wet,ctx?.blendFunc?.get?.());
      gl.bindVertexArray(prev);
      if (cull) gl.enable(gl.CULL_FACE);
      if(afterUpload)completeBatch();
    },
  };
}
