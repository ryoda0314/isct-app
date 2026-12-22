// 3D表示の地面の高さ。public/map-dem の標高タイル（ズーム15まで、scripts/gen-campus-terrain.mjs）を読み、
// 手で足した平地・坂道・階段（campus3dFeatures.js）を「元の地面 → 平地 → ねじれた面（建物の shells）→ 坂道・階段」の順に焼き込む。
// - dem.groundAt([lng, lat])：ぜんぶ入れた地面の標高（m）。まだ読み込んでいないところは NaN（先に dem.ensure で読む）
// - dem.levelAt：平地だけ入れた地面（坂道・階段の高さの基準）、dem.baseAt：元の地面
// - MapLibre には campusdem://{z}/{x}/{y} のタイルとして渡す。坂のないタイルは元のまま、ズーム16・17は15から補間して作る
import { TERRAIN } from "./campusTerrain.js";
import { burnTileRows, oversampleTile } from "./campusDemGrid.js";
import { i1PavedRamp } from "./campus3dIshikawadaiPlan.js";
import { promenadeSubgrade } from "./campus3dPromenadePlan.js";
import { isOpenStairs, pointInRing, prepareDig, preparePaving, prepareShellBurns, prepareSlope, prepareSurveyGround, prepareTerrace, stairSteps, stairsOpening, toXY, withAutoOpenStairs } from "./campus3dFeatures.js";
import { northRelief } from "./campus3dNorthRelief.js";
import { westGrade } from "./campus3dWestGrade.js";
import { portalSubgrade } from "./campus3dPortal.js";

export const DEM_PROTOCOL = "campusdem";
export const BURN_MAXZOOM = 18; // 段差が壁の中に収まるよう、ズーム18（1px ≒ 0.5m）まで作る
const BZ = TERRAIN.maxzoom; // 元のタイルのいちばん細かいズーム
const DEG = Math.PI / 180;

const lngToX = (lng, z) => ((lng + 180) / 360) * 2 ** z;
const latToY = (lat, z) => {
  const s = Math.sin(lat * DEG);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 2 ** z;
};
const xToLng = (x, z) => (x / 2 ** z) * 360 - 180;
const yToLat = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 2 ** z))) / DEG;

// 元のタイルがある範囲（ズーム15のタイル番号）。外は端の値を延ばす
const [BW, BS, BE, BN] = TERRAIN.bounds;
const RX0 = Math.floor(lngToX(BW, BZ));
const RX1 = Math.floor(lngToX(BE, BZ));
const RY0 = Math.floor(latToY(BN, BZ));
const RY1 = Math.floor(latToY(BS, BZ));

const staticUrl = (z, x, y) => `${location.origin}${TERRAIN.path}/${z}/${x}/${y}.png`;
const makeCanvas = (w, h) => {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

// Terrarium 形式の PNG → 標高(m) の配列
async function decodePng(buf) {
  const bmp = await createImageBitmap(new Blob([buf], { type: "image/png" }), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
  const cv = makeCanvas(bmp.width, bmp.height);
  const g = cv.getContext("2d", { willReadFrequently: true });
  g.drawImage(bmp, 0, 0);
  bmp.close?.();
  const d = g.getImageData(0, 0, cv.width, cv.height).data;
  const out = new Float32Array(cv.width * cv.height);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
  return out;
}

// 標高(m) の配列（256×256）→ Terrarium 形式の PNG。値のない点（NaN）は、深い穴にならないよう平均で埋める
async function encodePng(vals) {
  let sum = 0;
  let cnt = 0;
  for (const v of vals) if (Number.isFinite(v)) { sum += v; cnt++; }
  if (cnt < vals.length) {
    const avg = cnt ? sum / cnt : 0;
    for (let i = 0; i < vals.length; i++) if (!Number.isFinite(vals[i])) vals[i] = avg;
  }
  const cv = makeCanvas(256, 256);
  const g = cv.getContext("2d");
  const img = g.createImageData(256, 256);
  const d = img.data;
  for (let i = 0; i < vals.length; i++) {
    const v = Math.round((vals[i] + 32768) * 256) / 256;
    const f = Math.floor(v);
    d[i * 4] = f >> 8;
    d[i * 4 + 1] = f & 255;
    d[i * 4 + 2] = Math.round((v - f) * 256) & 255;
    d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const blob = cv.convertToBlob ? await cv.convertToBlob({ type: "image/png" }) : await new Promise((r) => cv.toBlob(r, "image/png"));
  return blob.arrayBuffer();
}

// 焼き込む物（平地・ねじれた面・坂道・階段）を升目に分けておく（並びごとに一度。並びは setBurns で入れかわるだけで、中は変えない）。
// どれも箱の外では v をそのまま返すので、点の升目に箱がかかる物だけを、もとの並びの順に当てれば答えは同じ（2026-11-25：地面の高さを
// 聞くたびに全部（数百）の箱を見ていて、歩く世界を作る時間の半分ほどがこれだった）
const BURN_CELL = 16;
const BURN_LIM = 100000; // 升目の番号がこれより大きい箱（ふつうはない）は、いつも当てる側に入れる
const BURN_IDX = new WeakMap();
function burnsNear(list, x, y) {
  if (list.length < 8) return list;
  let g = BURN_IDX.get(list);
  if (!g) {
    const ids = new Map();
    const always = [];
    list.forEach((it, i) => {
      const b = it.box;
      const c = b && [Math.floor(b[0] / BURN_CELL), Math.floor(b[1] / BURN_CELL), Math.floor(b[2] / BURN_CELL), Math.floor(b[3] / BURN_CELL)];
      if (!c || !c.every((v) => Number.isFinite(v) && Math.abs(v) < BURN_LIM)) { always.push(i); return; }
      for (let cx = c[0]; cx <= c[2]; cx++) {
        for (let cy = c[1]; cy <= c[3]; cy++) {
          const k = cx * (2 * BURN_LIM + 1) + cy;
          if (!ids.has(k)) ids.set(k, []);
          ids.get(k).push(i);
        }
      }
    });
    const cells = new Map();
    for (const [k, a] of ids) cells.set(k, (always.length ? [...a, ...always].sort((p, q) => p - q) : a).map((i) => list[i]));
    g = { cells, rest: always.map((i) => list[i]) };
    BURN_IDX.set(list, g);
  }
  if (!Number.isFinite(x) || !Number.isFinite(y)) return g.rest;
  const cx = Math.floor(x / BURN_CELL);
  const cy = Math.floor(y / BURN_CELL);
  if (Math.abs(cx) >= BURN_LIM || Math.abs(cy) >= BURN_LIM) return g.rest;
  return g.cells.get(cx * (2 * BURN_LIM + 1) + cy) || g.rest;
}

class Dem {
  constructor() {
    this.tiles = new Map(); // "x/y"（ズーム15）→ Float32Array | null（取れなかった）
    this.loading = new Map();
    this.terraces = []; // prepareTerrace の結果
    this.deckFloors = []; // 張り出した板を含む足場。標高タイルに描く土台とは別の輪郭
    this.paving = [];
    this.surveyGround = null;
    this.north = null;
    this.west = null;
    this.shells = []; // ねじれた面の下とふちの外の地面（prepareShellBurns の結果）
    this.slopes = []; // 坂道・階段（prepareSlope の結果）
    this.terrainSlopes = [];
    this.digs = []; // 詳細モードで地下の階の下を掘る（prepareDig の結果）。表示の地面と歩く足もとだけ（groundAt は掘らない）
    this.burnKey = "[]";
    this.version = 0; // 坂が変わるたびに増やす（タイルの URL に入れて作り直させる）
    this.cache = new Map(); // `${version}/${z}/${x}/${y}` → Promise<ArrayBuffer | null>
  }

  // [西, 南, 東, 北] を覆う元のタイルを読む
  ensure(bounds) {
    if (!bounds) return Promise.resolve();
    const [w, s, e, n] = bounds;
    const cx = (v) => Math.min(RX1, Math.max(RX0, v));
    const cy = (v) => Math.min(RY1, Math.max(RY0, v));
    const ps = [];
    for (let x = cx(Math.floor(lngToX(w, BZ))); x <= cx(Math.floor(lngToX(e, BZ))); x++) {
      for (let y = cy(Math.floor(latToY(n, BZ))); y <= cy(Math.floor(latToY(s, BZ))); y++) ps.push(this._load(x, y));
    }
    return Promise.all(ps);
  }

  _load(x, y) {
    const k = `${x}/${y}`;
    if (this.tiles.has(k)) return Promise.resolve();
    if (!this.loading.has(k)) {
      const p = fetch(staticUrl(BZ, x, y))
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((b) => (b ? decodePng(b) : null))
        .catch(() => null)
        .then((a) => {
          this.tiles.set(k, a);
          this.loading.delete(k);
        });
      this.loading.set(k, p);
    }
    return this.loading.get(k);
  }

  // ズーム15の全体の px 番号の値（範囲の外は端の値）
  _px(gx, gy) {
    const x = Math.min(RX1 * 256 + 255, Math.max(RX0 * 256, gx));
    const y = Math.min(RY1 * 256 + 255, Math.max(RY0 * 256, gy));
    const t = this.tiles.get(`${x >> 8}/${y >> 8}`);
    return t ? t[(y & 255) * 256 + (x & 255)] : NaN;
  }

  // px の中心どうしを直線で補間する（X, Y はズーム15の全体の px 座標から 0.5 引いたもの）
  _bilinear(X, Y) {
    const x0 = Math.floor(X);
    const y0 = Math.floor(Y);
    const fx = X - x0;
    const fy = Y - y0;
    const a = this._px(x0, y0);
    const b = this._px(x0 + 1, y0);
    const c = this._px(x0, y0 + 1);
    const d = this._px(x0 + 1, y0 + 1);
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  }

  // 元の地面の標高（坂を入れる前）
  baseAt([lng, lat]) {
    return this._bilinear(lngToX(lng, BZ) * 256 - 0.5, latToY(lat, BZ) * 256 - 0.5);
  }

  deckHeight(x, y, height) {
    for (const { ring, box, elev } of this.deckFloors) {
      if (x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && pointInRing(x, y, ring)) height = elev;
    }
    return height;
  }

  // 平地（とねじれた面）だけ入れた地面の標高（坂道・階段の高さの基準）。shown なら表示する地面（壁なしの階段が横切るふちの外は掘らない）
  levelAt(ll, shown = false) {
    let v = this.baseAt(ll);
    if ((!this.north && !this.west && !this.terraces.length && !this.shells.length) || !Number.isFinite(v)) return v;
    const [x, y] = toXY(ll);
    if (this.north) v=this.north.burn(x,y,v);
    if (this.west) v=this.west.burn(x,y,v);
    for (const t of burnsNear(this.terraces, x, y)) v = shown ? t.burn(x, y, v) : t.level(x, y, v);
    if (!shown) v = this.deckHeight(x, y, v);
    for (const s of burnsNear(this.shells, x, y)) v = s.burn(x, y, v);
    return v;
  }

  // 平地・坂道・階段をぜんぶ入れた地面の標高（ものを置く地面。詳細モードで掘った地面は入れない）
  groundAt(ll) {
    let v = this.levelAt(ll, true);
    if ((!this.slopes.length && !this.deckFloors.length && !this.surveyGround) || !Number.isFinite(v)) return v;
    const [x, y] = toXY(ll);
    for (const s of burnsNear(this.slopes, x, y)) v = s.burn(x, y, v);
    v = this.deckHeight(x, y, v);
    return this.surveyGround ? this.surveyGround.at(x, y, v) : v;
  }

  // 表示の地面＝歩く足もとの地面（groundAt に、詳細モードで地下の階の下を掘ったもの）
  surfaceAt(ll) {
    let v = this.groundAt(ll);
    if (!this.digs.length || !Number.isFinite(v)) return v;
    const [x, y] = toXY(ll);
    for (const d of this.digs) v = d.burn(x, y, v);
    return v;
  }

  // 焼き込むもの（平地・坂道・階段）を差し替える（先に ensure でまわりのタイルを読んでおく）。変わったら true
  setBurns(features0) {
    const key = JSON.stringify(features0);
    if (key === this.burnKey) return false;
    this.burnKey = key;
    this.north = features0.some(f=>f.id==="oky-land-courts") ? northRelief : null;
    this.west = features0.some(f=>f.id==="deck-ground" && f.westGrade) ? westGrade : null;
    // 両わきとも平地のふちに沿う階段は、壁なしの階段として焼き込む（壁も dem.slopes の f を見て同じにそろう）
    const features = withAutoOpenStairs(features0);
    const opens = features.filter(isOpenStairs).map(stairsOpening); // 壁なしの階段が横切る平地のふちは掘らない
    this.terraces = features.filter((f) => f.type === "terrace").map((f) => prepareTerrace(f, (ll) => this.baseAt(ll), opens)).filter(Boolean);
    this.deckFloors = this.terraces.map(t => t.deck).filter(Boolean);
    const plates = features.filter(f => f.grade).map(preparePaving).filter(Boolean);
    this.surveyGround = prepareSurveyGround(plates);
    this.portalFloor = portalSubgrade(features, toXY);
    this.paving = plates.filter(p => p.f.groundBlend == null);
    // ねじれた面：建物の地面（g0）は平地まで入れた地面で測る（前の面の焼き込みを入れないように、先に空にする）
    this.shells = [];
    this.shells = features.flatMap((f) => prepareShellBurns(f, (ll) => this.levelAt(ll)));
    this.slopes = features.filter((f) => f.type === "slope" || f.type === "stairs").map((f) => prepareSlope(f, (ll) => this.levelAt(ll))).filter(Boolean);
    // The narrow I1 and I2 ramps have a solid mesh. Only the rendered terrain
    // needs the underlying road. groundAt, navigation and feet use slopes.
    this.terrainSlopes = this.slopes.filter(sl => !i1PavedRamp(sl) && !sl.f.courtRamp)
      .map(promenadeSubgrade);
    for (const sl of this.slopes) {
      // The ramp and the last tread share the landing at these entrances.
      // Use the same top faces as the renderer all the way to the door.
      const entry=["i1-entry-steps","i2-porch-steps","i2-porch-steps2","i6-g-steps"].includes(sl.f.id);
      if (sl.f.type === "stairs" && (sl.f.walkTreads || entry || [sl.xy[0], sl.xy.at(-1)].some(([x, y]) => Number.isFinite(this.deckHeight(x, y, NaN))))) {
        sl.treads = stairSteps(sl.prof, sl.f.riser, sl.cum);
      }
    }
    // 掘る高さの基準は掘る前の地面（先に空にする）
    this.digs = [];
    this.digs = features.filter((f) => f.type === "dig").map((f) => prepareDig(f, (ll) => this.groundAt(ll))).filter(Boolean);
    this.version++;
    this.cache.clear();
    return true;
  }

  // MapLibre に渡すタイル（PNG のバイト列）
  getTile(z, x, y) {
    const key = `${this.version}/${z}/${x}/${y}`;
    let p = this.cache.get(key);
    if (!p) {
      p = this._make(z, x, y).catch(() => null);
      this.cache.set(key, p);
      if (this.cache.size > 400) this.cache.delete(this.cache.keys().next().value); // 古いものから捨てる
    }
    return p;
  }

  async _make(z, x, y) {
    // このタイルにかかるものだけ見る（平地 → 坂道・階段の順）
    const [x0m, y1m] = toXY([xToLng(x, z), yToLat(y, z)]);
    const [x1m, y0m] = toXY([xToLng(x + 1, z), yToLat(y + 1, z)]);
    // 舗装の下地は表示タイルだけで下げる。隣接する建物の基準標高は従来の地盤で測る。
    const slopes = [this.north, this.west, ...this.terraces.filter(t=>!t.f.courtDeck), ...this.shells, ...this.terrainSlopes, this.surveyGround, ...this.digs, ...this.paving, this.portalFloor].filter((s) => s && !(s.box[2] < x0m || s.box[0] > x1m || s.box[3] < y0m || s.box[1] > y1m));
    let vals;
    if (z <= BZ) {
      const r = await fetch(staticUrl(z, x, y));
      if (!r.ok) return null;
      const buf = await r.arrayBuffer();
      if (!slopes.length) return buf; // 坂がかからないタイルは元のまま
      vals = await decodePng(buf);
    } else {
      // ズーム16・17：15の値を補間する。端の補間には隣のタイルの px も使うので、2px ぶん広く読む
      const pad = (2 * 360) / (256 * 2 ** BZ);
      await this.ensure([xToLng(x, z) - pad, yToLat(y + 1, z) - pad, xToLng(x + 1, z) + pad, yToLat(y, z) + pad]);
      vals = oversampleTile(x,y,2 ** (z - BZ),(px,py)=>this._px(px,py));
    }
    if (slopes.length) {
      const xs=new Float64Array(256),ys=new Float64Array(256);
      for(let j=0;j<256;j++){
        const t=(j+.5)/256;
        [xs[j],ys[j]]=toXY([xToLng(x+t,z),yToLat(y+t,z)]);
      }
      burnTileRows(vals,xs,ys,slopes);
    }
    return encodePng(vals);
  }
}

export const dem = new Dem();

// MapLibre に campusdem:// を登録する（1回だけ）
let registered = false;
export function registerDemProtocol(ml) {
  if (registered || !ml?.addProtocol) return;
  registered = true;
  ml.addProtocol(DEM_PROTOCOL, async (params) => {
    const m = /^campusdem:\/\/(\d+)\/(\d+)\/(\d+)/.exec(params.url);
    if (!m) throw new Error(`bad DEM url: ${params.url}`);
    const data = await dem.getTile(+m[1], +m[2], +m[3]);
    if (!data) throw new Error(`no DEM tile: ${params.url}`);
    return { data };
  });
}
// 坂を焼き込んだタイルの URL（坂を変えたら version が変わる）
export const demTileUrl = () => `${DEM_PROTOCOL}://{z}/{x}/{y}?v=${dem.version}`;

// The renderer borrows the edge texels of neighbouring elevation tiles.
// During a cut to B1, reloading the old source in place can borrow one
// neighbour's pre-cut data. This leaves a one-pixel, 9 m ridge across the
// platforms even though both new tile interiors are correct. Give each
// side of an underground transition a fresh set of neighbours. The
// independent hillshade and the cached source ground samples stay valid.
export function updateTerrainSource(map, resetEdges=false) {
  const id="cbDem", source=map.getSource(id);
  if(!source)return;
  const tiles=[demTileUrl()];
  if(!resetEdges) {source.setTiles(tiles);return;}
  const terrain=map.getTerrain();
  const options={...source.serialize(),tiles};
  const attached=terrain?.source===id;
  if(attached)map.setTerrain(null);
  map.removeSource(id);
  map.addSource(id,options);
  // A walker beneath the terrain has intentionally detached it.
  if(attached)map.setTerrain(terrain);
}
