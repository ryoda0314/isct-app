// 路面の塗りと路面標示（交差点を作る）。手で描いた「道路」「路面」「白線」「横断歩道」を、地面に貼る多角形（GeoJSON）にする。
// 3D表示では MapLibre の fill レイヤーが地形に貼って描く（坂でも地面に沿う）。寸法は日本の路面標示に合わせる：
//   横断歩道 … 縞の幅 45cm・すき間 45cm、縞の長さ＝横断歩道の幅（既定 4m）。描く線は「渡る向き」（歩道から歩道へ）
//   停止線 45cm、車線の線・中央線 15cm、破線は 5m 引いて 5m あける、導流帯（ゼブラ）は縁 15cm＋45° の縞 45cm を 1.5m おき
// 道路は中心線と幅で持ち、交差点は自動：車道は重ねて1つにし、内へ折れる角を半径 CORNER_R で丸める。歩道は車道を除いたところ。
//   中央線・車線境界線・外側線は、交わる道の車道＋CORNER_R の手前と、横断歩道の上で切る。T字路の突き当たる側の道は、
//   相手の車道へ 1m だけ入るとして切る（相手の中央線は通したまま、外側線だけ切れる）。まっすぐ続く道どうしは切らない
// 道路の重ね合わせ（union・difference）には polygon-clipping を使う（paintFeatures に渡す。なければ道路は描かない）
import { cumulative, offsetLine, pointInRing, ringArea, toLngLat, toXY, treeBedRing } from "./campus3dFeatures.js";
import { isDeckPlank } from "./campus3dPavingTiles.js";
import { roadInsetFootprint } from "./campus3dRoadInsets.js";
import { junctionBands, plazaBed, plazaSigns, plazaWell } from "./campus3dJunctionStreet.js";
import { southCentre, riderBars } from "./campus3dJunctionSouth.js";

// 路面の種類（塗る色は明るい地図・暗い地図それぞれ）
export const SURFACE_KINDS = {
  grove: {label:"木立の下草",light:"#79925c",dark:"#202d22"},
  yard: {label:"構内の舗装",light:"#b4b2a9",dark:"#404349"},
  pond: {label:"池の水面",light:"#254d40",dark:"#132b2a"},
  court: {label:"テニスコート",light:"#597c95",dark:"#243a51"},
  courtApron: {label:"コートの周囲",light:"#71947d",dark:"#224337"},
  // 地図の公園の緑と同じ色（まわりの芝生と境目なくつながる）。いちばん下に描くので、上に飛び石・道を重ねられる。
  // 芝生の下になった地図の通路の帯は隠れ、街灯も立てない（campus3dLamps.js）
  lawn: { label: "芝生", light: "#d3e8c5", dark: "#1c3024" },
  // 人工芝（グラウンド。2026-11-16、isct-45）：冬も枯れ色にしない（GROUND_OF は ground）。いちばん下の芝生のすぐ上に描き、土・線・トラックを上に重ねる
  turf: { label: "人工芝", light: "#6b926d", dark: "#25402a" },
  road: { label: "車道", light: "#808184", dark: "#383b3e" },
  darkAsphalt: { label: "黒いアスファルト", light: "#36383b", dark: "#202123" },
  walk: { label: "歩道", light: "#e6e8e3", dark: "#4a5058" },
  plaza: { label: "広場", light: "#cdb49a", dark: "#5f5245" },
  tile: { label: "石畳（灰）", light: "#bcb9b3", dark: "#46484d" },
  deck: { label: "木の床", light: "#bab8b3", dark: "#47453f" },
  red: { label: "カラー舗装", light: "#b9665b", dark: "#7a3f39" },
  green: { label: "植え込み", light: "#a9cf95", dark: "#3f5a39" },
  zebra: { label: "導流帯", light: "#808184", dark: "#383b3e" },
  gravel: { label: "黒い砂利", light: "#5f6266", dark: "#25272a" },
  stones: { label: "白い砂利", light: "#dedbd4", dark: "#55565a" },
  brick: { label: "れんが（灰）", light: "#a19d99", dark: "#3e3f44" }, // 灰色の炻器質れんが敷き（附属図書館の広場）
  darkbrick: { label: "れんが（こげ茶）", light: "#5e4b44", dark: "#2b2422" },
  redbrick: { label: "れんが（赤）", light: "#8f6b5b", dark: "#3a2a25" }, // 赤茶のれんがの杉綾敷き（南4号館のまわり・通り抜け）
  wood: { label: "古い木の床", light: "#a39889", dark: "#3d3a35" }, // 雨風で灰色がかった木の板（本館前のウッドデッキの、桜の下）
  slab: { label: "敷石（濃い灰）", light: "#77797c", dark: "#2b2d30" }, // 芝生の中の飛び石（細長い御影石の板）。いちばん上に描く
  soil: { label: "土（木の根もと）", light: "#8d7a68", dark: "#2f2823" }, // 木の根もとの花壇の土とバークチップ（植え込みの上に描く）
  blue: { label: "青いタイル", light: "#8495ab", dark: "#2c3440" }, // 百年記念館の入口・南西のひさしの下の青い磁器タイル
  // 植え込みの低木：地面は濃い緑、上にこんもりした低木の塊を並べる（campus3dMesh.js の addShrubs）
  shrubs: { label: "植え込み（こんもりした低木）", light: "#5f7a40", dark: "#1b2616" },
};
export const SURFACE_ORDER = ["yard", "lawn", "grove", "turf", "courtApron", "court", "pond", "road", "zebra", "red", "plaza", "brick", "darkbrick", "redbrick", "tile", "blue", "deck", "wood", "walk", "gravel", "stones", "green", "shrubs", "soil", "slab"];
// 白線の種類：幅（m）・色・破線
export const MARKING_KINDS = {
  solid: { label: "白線", width: 0.15, color: "white" },
  dashed: { label: "白の破線", width: 0.15, color: "white", dash: [5, 5] },
  stop: { label: "停止線", width: 0.45, color: "white" },
  yellow: { label: "黄線", width: 0.15, color: "yellow" },
  wide: { label: "太い白線", width: 0.3, color: "white" },
  tactile: { label: "点字ブロック", width: 0.3, color: "tactile" }, // 視覚障害者誘導用ブロック（黄色の 30cm 角の並び）
  tactileWarning: { label: "点状の警告ブロック", width: 0.6, color: "tactile" },
  groove: { label: "舗装の溝", width: 0.045, color: "groove" },
  // 2026-11-17（キャンパスの道）：路面の矢印（折れ線の終わりが矢の先）、オレンジの線（駐輪・駐車禁止の枠）、細い白線（駐車ます）
  arrow: { label: "矢印", width: 0.3, color: "white", arrow: true },
  orange: { label: "オレンジの線", width: 0.15, color: "orange" },
  thin: { label: "細い白線", width: 0.1, color: "white" },
  text: { label: "路面の文字", width: 0.2, color: "white", text: true }, // 2026-11-18：「止まれ」。字は線の組み（ROAD_GLYPHS）
};
// 道路の中央線
export const CENTER_KINDS = { dashed: "白の破線", solid: "白線", yellow: "黄線", none: "なし" };
// 地図の道（OSM の種類）から取り込むときの道路の設定
export const ROAD_PRESETS = {
  major: { width: 12, lanes: 4, center: "yellow", edge: true, walk: [3.5, 3.5] },
  mid: { width: 7, lanes: 2, center: "dashed", edge: true, walk: [2.5, 2.5] },
  minor: { width: 5, lanes: 1, center: "none", edge: true, walk: [0, 0] },
  ped: { width: 4, lanes: 1, center: "none", edge: false, walk: [0, 0] },
};
const PAINT = { white: { light: "#ffffff", dark: "#d9dde2" }, yellow: { light: "#f2b705", dark: "#c99a12" }, tactile: { light: "#e9c22e", dark: "#9c8424" }, groove: { light: "#4b4946", dark: "#262627" }, orange: { light: "#e8962f", dark: "#a8691f" } };
const TACTILE_FINISH = {
  stone: { base: { light: "#817b65", dark: "#454337" }, relief: { light: "#a09a80", dark: "#585642" } },
  ochre: { base: { light: "#cfb05d", dark: "#837238" }, relief: { light: "#e3ca85", dark: "#ab9756" } },
  deckYellow: { base: { light: "#edc85c", dark: "#887544" }, relief: { light: "#ffe294", dark: "#bba569" } },
  sand: { base: { light: "#c3bba4", dark: "#656257" }, relief: { light: "#d7d0b9", dark: "#858171" } },
};
const FADED_PAINT = { yellow: { light: "#cbbb90", dark: "#87784f" }, white: { light: "#d5d5cf", dark: "#979996" } };
const PAVING_COLORS = {
  courtGravel: { light: "#8c8980", dark: "#383b36" },
  plazaBlock: { light: "#a49e96", dark: "#494844" },
  stationSetts: { light: "#81827f", dark: "#414342" },
  blueTile: { light: "#66839c", dark: "#334252" },
  groundcover: { light: "#657044", dark: "#333c28" },
  aggregate: { light: "#d6cfc1", dark: "#534f48" },
  grass: { light: "#97ab70", dark: "#293824" },
  basketweave: { light: "#ae958a", dark: "#483b35" },
  roughStone: { light: "#707278", dark: "#2b2d31" },
  deckComposite: { light: "#aaa7a1", dark: "#454440" },
  deckTimber: { light: "#82776c", dark: "#39332e" },
  apronConcrete: { light: "#b3b2aa", dark: "#454641" },
  gateAshlar: { light: "#acaaa5", dark: "#48494a" },
  walkBond: { light: "#8c8984", dark: "#414142" },
  avenueHerring: { light: "#777674", dark: "#37393b" },
  clayHerring: { light: "#957e75", dark: "#493d36" },
  lawnBrick: { light: "#a28d81", dark: "#463b34" },
  memorialBrick: { light: "#a57866", dark: "#49382f" },
  campusAsphalt: { light: "#62636a", dark: "#37393c" },
  roseFlags: { light: "#b7aaa9", dark: "#555052" },
  exposedFlags: { light: "#807e74", dark: "#373834" },
  arcadeBrick: { light: "#a59b8e", dark: "#8d8576" },
  lightDeck: { light: "#b9b1a2", dark: "#504c45" },
};
const INSET_COLORS = {
  junctionKerb: {light:"#a6a39d",dark:"#595652"},
  oxideAsphalt: { light: "#91675e", dark: "#443533" },
  graniteCourse: { light: "#b8b5ad", dark: "#565958" }, slotDrain: { light: "#6a6a64", dark: "#36393a" },
  grate: { light: "#45474a", dark: "#25282a" }, ironCover: { light: "#595853", dark: "#303032" },
  resurfacing: { light: "#505054", dark: "#292a2d" }, borderCourse: { light: "#686866", dark: "#343537" },
};
export const surfaceColor = f => f.nomiTint || f.storePaving || f.junctionTint || (f.junctionCarriage && SURFACE_KINDS.road) ||
  (f.westLawn && {light:"#adc976",dark:"#303527"}) ||
  (f.paving==="gateAshlar" && f.id==="ent-plaza" && {light:"#d9d7d2",dark:"#525252",ground:"paleStone"}) ||
  (f.wornLane && {light:"#b1afab",dark:"#414343"}) ||
  (f.laneStrip && {light:"#c8c1ad",dark:"#45423c"}) || INSET_COLORS[f.roadInset] ||
  (f.paving === "lightDeck" && f.kind === "slab" ? { light: "#d6cebc", dark: "#615d51" } :
    f.paving === "clayHerring" && f.kind === "redbrick" ? { light: "#98796a", dark: "#47362e" } :
    PAVING_COLORS[f.paving] || SURFACE_KINDS[f.kind] || SURFACE_KINDS.road);
// 歩道のふち（縁石）の線の色。3D表示の cb-pave-edge が描く
export const CURB = { light: "#b9bdb6", dark: "#5d646c" };

const BAR = 0.45; // 横断歩道・導流帯の縞の幅
const SEAM = 0.016; // 木の床の板の目地の幅
const SEAM_DARK = 0.84; // 目地の色（床の色にこの割合を掛ける。濃いと離れたところで縞がちらつく）
const GAP = 0.45; // 横断歩道の縞のすき間
const ZEBRA_STEP = 1.5; // 導流帯の縞の間隔
const EDGE = 0.15; // 導流帯の縁の線
const LINE_W = 0.15; // 道路の中央線・車線境界線・外側線
const DASH = [5, 5];
export const CORNER_R = 3; // 交差点の角の丸み（m）
const INTO = 1; // T字路で、突き当たる道が相手の車道へ入るとみなす長さ（相手の外側線を切る）
const ARC_STEP = Math.PI / 12; // 丸めの細かさ（15°）
const DEG = Math.PI / 180;

const ring = (pts) => [...pts, pts[0]].map(toLngLat);
// "#rrggbb" の明るさに k を掛けた色
const darkHex = (hex, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
const poly = (pts, props) => ({ type: "Feature", properties: props, geometry: { type: "Polygon", coordinates: [ring(pts)] } });
// polygon-clipping の MultiPolygon（平面の m）を GeoJSON に
const multi = (mp, props) => ({ type: "Feature", properties: props, geometry: { type: "MultiPolygon", coordinates: mp.map((p) => p.map((r) => r.map(toLngLat))) } });
const closed = (pts) => [[...pts, pts[0]]];

// Five rows per 30 cm tile. Some curb cuts have a single row of tiles.
function warningStuds(path,width=.60) {
  const rows=Math.max(1,Math.round(width/.06));
  const studs = [];
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = path[i - 1], [x1, y1] = path[i];
    const length = Math.hypot(x1 - x0, y1 - y0);
    if (length < 0.06) continue;
    const ux = (x1 - x0) / length, uy = (y1 - y0) / length;
    for (let s = 0.03; s < length; s += 0.06) {
      for (let j = 0; j < rows; j++) {
        const t = (j - (rows-1)*.5) * 0.06;
        const x = x0 + s * ux - t * uy, y = y0 + s * uy + t * ux;
        studs.push(closed([[x - 0.012, y], [x, y + 0.012], [x + 0.012, y], [x, y - 0.012]]));
      }
    }
  }
  return studs;
}
// 2点 a→b を、幅 w の帯（四角）に
const bar = (a, b, w) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * (w / 2), ny = (dx / l) * (w / 2);
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
};

// 横断歩道：a→b（渡る向き）に沿って縞を並べる。縞は渡る向きに直角で、長さ width
export function crosswalkBars(a, b, width, pitch=BAR+GAP) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  if (len < BAR) return [];
  const ux = dx / len, uy = dy / len;
  const n = Math.max(1, Math.floor((len + pitch - BAR) / pitch));
  const start = (len - ((n-1)*pitch+BAR)) / 2; // まん中にそろえる
  const out = [];
  for (let i = 0; i < n; i++) {
    const s = start + i * pitch + BAR / 2;
    const c = [a[0] + ux * s, a[1] + uy * s];
    // 縞の向きは渡る向きに直角（長さ width、幅 BAR）
    const p = [c[0] - uy * (width / 2), c[1] + ux * (width / 2)], q = [c[0] + uy * (width / 2), c[1] - ux * (width / 2)];
    out.push(bar(p, q, BAR));
  }
  return out;
}

// White concrete units in the avenue and chipped thermoplastic on the public road.
// Group identical shades in one draw feature. The gaps reveal the actual surface underneath.
function crossingFinish(bars, finish, id, tone) {
  const blocks = finish === "block";
  const junction = finish === "junction";
  const shades = blocks ? ["#c5c3be","#d0cec6","#dedbd1"] :
    junction ? ["#e6e4dc","#dbdcd8","#e0dfda"] : ["#c3c2bc","#c8c7c1","#c6c5be"];
  const groups = shades.map(() => []);
  bars.forEach(([a,b,,d], index) => {
    const span = Math.hypot(b[0]-a[0], b[1]-a[1]);
    if (span < .01) return;
    const at = (s,t) => [a[0]+(b[0]-a[0])*s/span+(d[0]-a[0])*t, a[1]+(b[1]-a[1])*s/span+(d[1]-a[1])*t];
    let seed = 617 + index;
    const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    if (!blocks) {
      const segments = Math.ceil(span/(junction?.18:.085)), top = [], bottom = [];
      for (let k=0; k<=segments; k++) {
        top.push(at(span*k/segments,random()*.044));
        bottom.push(at(span*k/segments,1-random()*.044));
      }
      const stripe = closed([...top,...bottom.reverse()]);
      for (let j=0; j<6; j++) for (let k=0; k<segments; k++) {
        if (random()>(junction?.047:.48)) continue;
        const x = (k+.40+.18*random())*span/segments, y = (j+.45+.12*random())/6;
        const rx = (.10+.24*random())*span/segments, ry = .018+.034*random();
        const chip = [at(x-rx,y),at(x-rx*.32,y+ry),at(x+rx,y+ry*.46),at(x+rx*.56,y-ry)];
        stripe.push([...chip,chip[0]]);
      }
      groups[index%3].push(stripe);
      return;
    }
    const rows = Math.max(1,Math.round(Math.hypot(d[0]-a[0],d[1]-a[1])/.10));
    const step = .20;
    for(let j=0; j<rows; j++) {
      const start = -(j%2)*step/2;
      for(let s=start; s<span-.004; s+=step) {
        const left = Math.max(0,s) + .004, right = Math.min(s+step,span);
        if (right-left<.008) continue;
        const top = (j+.035)/rows, bottom = (j+1)/rows;
        const pts = [at(left,top),at(right,top),at(right,bottom),at(left,bottom)];
        groups[Math.floor(random()*3)].push(closed(pts));
      }
    }
  });
  return groups.flatMap((group,i) => group.length ? [multi(group,{
    id,color:tone({light:shades[i],dark:blocks ? "#777771" : junction ? "#b4b5b1" : "#848581"}),
    ...(junction ? {junctionStripe:"white"} : {})
  })] : []);
}

// 折れ線を幅 w の帯（区間ごとの四角）に。dash = [引く, あける] なら破線
export function lineBars(pts, w, dash) {
  const out = [];
  if (pts.length < 2) return out;
  if (!dash) {
    const L = offsetLine(pts, w / 2), R = offsetLine(pts, -w / 2);
    for (let i = 0; i + 1 < pts.length; i++) out.push([L[i], L[i + 1], R[i + 1], R[i]]);
    return out;
  }
  const cum = cumulative(pts), total = cum[cum.length - 1];
  const at = (s) => { let i = 1; while (i < pts.length - 1 && cum[i] < s) i++; const k = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
  for (let s = 0; s < total; s += dash[0] + dash[1]) {
    const e = Math.min(total, s + dash[0]);
    // 曲がり角をまたぐ破線は、角の点も通す
    const seg = [at(s)];
    for (let i = 1; i < pts.length - 1; i++) if (cum[i] > s && cum[i] < e) seg.push(pts[i]);
    seg.push(at(e));
    out.push(...lineBars(seg, w));
  }
  return out;
}

// 路面の文字の字の形：幅 1・高さ 1 の升の中の折れ線の組み（x は右、y は上）
const ROAD_GLYPHS = {
  // IMG_1375, 346.933–361.300 s. Hand-drawn centre lines in the
  // same local axes as the other asphalt strokes. At W9 these are
  // stretched along the road, about 1.60 m tall and 0.94 m across.
  "自": [
    [[.31,.796],[.51,.995]],[[.15,.018],[.15,.807],[.857,.807],[.857,.018]],
    [[.15,.565],[.857,.565]],[[.15,.322],[.857,.322]],[[.15,.078],[.857,.078]]
  ],
  "転": [
    [[.037,.828],[.458,.828]],[[.253,.97],[.253,.018]],
    [[.085,.669],[.418,.669],[.418,.347],[.085,.347],[.085,.669]],
    [[.085,.508],[.418,.508]],[[.023,.19],[.474,.19]],
    [[.539,.848],[.914,.848]],[[.494,.568],[.976,.568]],
    [[.717,.568],[.527,.095],[.935,.181]],[[.813,.354],[.97,.044]]
  ],
  "車": [
    [[.029,.857],[.965,.857]],[[.497,.995],[.497,.009]],
    [[.163,.702],[.835,.702],[.835,.354],[.163,.354],[.163,.702]],
    [[.163,.526],[.835,.526]],[[.018,.181],[.985,.181]]
  ],
  "両": [
    [[.04,.934],[.957,.934]],[[.497,.91],[.497,.297]],
    [[.108,.047],[.108,.713],[.91,.713],[.91,.065],[.777,.065]],
    [[.279,.545],[.279,.295],[.714,.295],[.714,.545]]
  ],
  "通": [
    [[.052,.942],[.205,.804]],[[.032,.575],[.18,.575],[.18,.199]],
    [[.026,.058],[.18,.201],[.335,.098],[.493,.067],[.966,.067]],
    [[.311,.955],[.904,.955],[.655,.773]],[[.459,.859],[.649,.74]],
    [[.343,.196],[.343,.723],[.915,.723],[.915,.173],[.798,.173]],
    [[.62,.707],[.62,.192]],[[.359,.54],[.906,.54]],[[.355,.365],[.901,.365]]
  ],
  "禁": [
    [[.052,.828],[.433,.828]],[[.247,.992],[.247,.548]],
    [[.237,.814],[.037,.575]],[[.262,.801],[.434,.65]],
    [[.552,.828],[.929,.828]],[[.733,.992],[.733,.548]],
    [[.728,.817],[.516,.586]],[[.747,.817],[.973,.588]],
    [[.205,.461],[.826,.461]],[[.051,.319],[.947,.319]],
    [[.509,.31],[.509,.046],[.376,.046]],[[.295,.205],[.094,.062]],[[.728,.215],[.929,.063]]
  ],
  "徐": [
    [[.268,.972],[.161,.849],[.025,.747]],[[.282,.708],[.153,.553],[.028,.437]],
    [[.176,.555],[.176,.024]],[[.308,.637],[.494,.783],[.655,.952],[.809,.791],[.99,.67]],
    [[.443,.623],[.853,.623]],[[.336,.437],[.955,.437]],
    [[.646,.617],[.646,.073],[.514,.075]],[[.482,.314],[.315,.103]],[[.79,.319],[.945,.104]]
  ],
  "行": [
    [[.343,.97],[.219,.85],[.035,.74]],[[.367,.723],[.196,.556],[.018,.429]],
    [[.217,.572],[.217,.018]],[[.476,.864],[.943,.864]],[[.401,.566],[.981,.566]],
    [[.808,.566],[.808,.083],[.574,.083]]
  ],
  "止": [[[0.47, 1], [0.47, 0.05]], [[0.47, 0.55], [0.88, 0.55]], [[0.2, 0.62], [0.2, 0.05]], [[0.04, 0.05], [0.96, 0.05]]],
  "ま": [[[0.14, 0.82], [0.86, 0.82]], [[0.14, 0.57], [0.86, 0.57]], [[0.5, 1], [0.5, 0.2], [0.34, 0.06], [0.16, 0.16], [0.3, 0.3], [0.6, 0.26], [0.88, 0.06]]],
  "れ": [[[0.26, 1], [0.26, 0]], [[0.06, 0.72], [0.42, 0.78], [0.08, 0.24]], [[0.26, 0.52], [0.56, 0.8], [0.7, 0.74], [0.7, 0.2], [0.8, 0.06], [0.96, 0.2]]],
};
// 路面の文字：pts は車の進む向きの 2 点（手前 → 奥）。字は奥から手前へ並べ（運転席から上から下へ読める）、字の上は進む向き。字の幅 size、高さは長さを字の数で割る
export function roadTextBars(pts, text, size = 1.8, w = 0.15) {
  const chars = [...String(text || "")].filter((c) => ROAD_GLYPHS[c]);
  if (pts.length < 2 || !chars.length) return [];
  const a = pts[0], b = pts[pts.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const up = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], right = [up[1], -up[0]];
  const cell = L / chars.length, h = cell * 0.82, out = [];
  chars.forEach((c, k) => {
    const base = L - (k + 1) * cell + (cell - h) / 2; // 字の下の端（手前の点からの距離）
    for (const st of ROAD_GLYPHS[c]) out.push(...lineBars(st.map(([x, y]) => [a[0] + up[0] * (base + y * h) + right[0] * (x - 0.5) * size, a[1] + up[1] * (base + y * h) + right[1] * (x - 0.5) * size]), w));
  });
  return out;
}

// The stop legend by South 6 is laid in whole white pavers, including the diagonals of the kana.
function paverLettering(path, strokes, size, id, tone) {
  if (!strokes.length) return [];
  const a = path[0], b = path[path.length - 1];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 0.1) return [];
  const dx = (b[0] - a[0]) / length, dy = (b[1] - a[1]) / length;
  const point = (across, along) => [a[0] + dx * along + dy * across, a[1] + dy * along - dx * across];
  const groups = [[], [], []];
  const columns = Math.ceil((size / 2 + 0.24) / 0.105);
  for (let col = -columns; col <= columns; col++) {
    for (let row = 0; row * 0.205 <= length; row++) {
      const x = col * 0.105, y = (row + (Math.abs(col) % 2) / 2) * 0.205;
      const [px, py] = point(x, y);
      if (!strokes.some(stroke => pointInRing(px, py, stroke))) continue;
      const ring = [point(x-.049,y-.099), point(x+.049,y-.099), point(x+.049,y+.099), point(x-.049,y+.099)];
      groups[Math.abs(7 * col + 5 * row) % 3].push(closed(ring));
    }
  }
  const shades = ["#c4c2b8", "#d8d6cb", "#e2e0d5"];
  return groups.flatMap((g, i) => g.length ? [multi(g, { id, color: tone({ light: shades[i], dark: "#797a76" }) })] : []);
}

// 路面の矢印：折れ線の終わりが矢の先。軸は幅 w、先は幅 3w・長さ 4w の三角（軸は三角の底まで）
export function arrowBars(pts, w = 0.3) {
  if (pts.length < 2) return [];
  const a = pts[pts.length - 2], b = pts[pts.length - 1];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];
  const h = Math.min(4 * w, L * 0.6), base = [b[0] - u[0] * h, b[1] - u[1] * h];
  return [...lineBars([...pts.slice(0, -1), base], w), [[base[0] + n[0] * 1.5 * w, base[1] + n[1] * 1.5 * w], b, [base[0] - n[0] * 1.5 * w, base[1] - n[1] * 1.5 * w]]];
}

// 多角形の中を、角度 deg の縞（幅 BAR、間隔 ZEBRA_STEP）で埋める。縞の両端は多角形のふちに沿って斜めに切る
export function hatchBars(pts, deg = 45) {
  return stripeBars(pts, deg, ZEBRA_STEP, BAR, ZEBRA_STEP / 2);
}

// 木の床の板の目地：板の向き bearing（北から右回りの度）に走る幅 SEAM の線を、板の幅 w ごとに（多角形の中だけ）
export function boardSeams(pts, w, bearing) {
  return stripeBars(pts, 90 - bearing, w, SEAM, w);
}

// The lawn slabs have worn corners. On a sliver at a brick junction, shorten the bevel to fit.
function stoneRing(quad, index) {
  return quad.flatMap(([x, y], i) => [quad[(i + 3) % 4], quad[(i + 1) % 4]].map(([u, v], side) => {
    const worn = .035 + ((index * 7 + i * 3 + side * 5) % 13) * .004;
    const t = Math.min(0.2, worn / (Math.hypot(u - x, v - y) || 1));
    return [x + (u - x) * t, y + (v - y) * t];
  }));
}

export function steppingStoneRings(points, [bearing, depth, gap]) {
  return stripeBars(points, -bearing, depth + gap, depth, (depth + gap) / 2).map(stoneRing);
}

// 多角形の中を、角度 deg（東から左回り）に走る幅 bw の縞で、間隔 step・最初の縞は端から first で埋める
function stripeBars(pts, deg, step, bw, first) {
  const t = (deg * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
  // 縞が横（y 一定）になるように回した座標
  const rot = (p) => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c];
  const back = (p) => [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
  const R = pts.map(rot);
  const ys = R.map((p) => p[1]);
  const lo = Math.min(...ys), hi = Math.max(...ys);
  const cross = (y) => {
    const xs = [];
    for (let i = 0; i < R.length; i++) {
      const a = R[i], b = R[(i + 1) % R.length];
      if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
    }
    return xs.sort((p, q) => p - q);
  };
  const out = [];
  for (let y = lo + first; y < hi; y += step) {
    const y0 = Math.max(lo + 0.01, y - bw / 2), y1 = Math.min(hi - 0.01, y + bw / 2);
    const A = cross(y0), B = cross(y1), M = cross(y);
    for (let k = 0; k + 1 < M.length; k += 2) {
      const same = A.length === M.length && B.length === M.length;
      const quad = same
        ? [[A[k], y0], [A[k + 1], y0], [B[k + 1], y1], [B[k], y1]]
        : [[M[k], y0], [M[k + 1], y0], [M[k + 1], y1], [M[k], y1]];
      out.push(quad.map(back));
    }
  }
  return out;
}

/* ── 道路 ── */

// polygon-clipping の演算（union / difference / intersection）。浮動小数の誤差で落ちることがある（"Unable to find segment"）ので、
// 座標を 1mm の升目にそろえてから。それでも落ちたら粗くしてやり直す
// 升目にそろえると、ほとんど面積のないかけらが出るので除く（0.01 m² 未満）
const grid = (g, q) => g.map((pg) => pg.map((r) => r.map(([x, y]) => [Math.round(x / q) * q, Math.round(y / q) * q])));
function clip(pc, op, ...geoms) {
  for (const q of [1e-3, 1e-2, 5e-2]) {
    try {
      return pc[op](...geoms.map((g) => grid(g, q))).filter((pg) => Math.abs(ringArea(pg[0].slice(0, -1))) >= 0.01);
    } catch {
      // 次の升目で
    }
  }
  return [];
}

// 重なった点（5cm 以内）を除いた中心線（平面の m）
const centerline = (f) => f.coords.map(toXY).filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.05);

// 中心線 xy の帯（左へ dl、右へ dr）の輪郭を1つの輪で（[多角形] の形で返す）。角は留め継ぎ、両端は平らに切る。
// 区間ごとの四角と継ぎ目に分けると、重なる辺が多すぎて polygon-clipping が落ちる
export function bandPolys(xy, dl, dr) {
  const L = offsetLine(xy, dl), R = offsetLine(xy, -dr).reverse();
  return [closed([...L, ...R])];
}

// 重ねた車道（polygon-clipping の MultiPolygon。外の輪は反時計回り、穴は時計回り＝中はいつも進む向きの左）の、
// 中へ凹んだ角（右へ折れる角）を半径 r で丸めるための扇形。両どなりの辺が短いときは、辺の 45% までにおさめる。
// 辺にぴったり接すると丸めの誤差で離れたかけらになるので、車道の側へ 5cm 食い込ませる
// r は半径（m）か、角ごとの半径を返す関数 (a, p, b) => [半径, 決めた半径か]（決めた半径は、辺の 98% までおさめる）
export function cornerFillets(mp, r) {
  const out = [];
  for (const pg of mp) for (const rg of pg) {
    const R = rg.slice(0, -1);
    const n = R.length;
    for (let i = 0; i < n; i++) {
      const a = R[(i - 1 + n) % n], p = R[i], b = R[(i + 1) % n];
      const la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      if (la < 1e-6 || lb < 1e-6) continue;
      const u = [(p[0] - a[0]) / la, (p[1] - a[1]) / la], v = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
      const phi = Math.atan2(-(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]); // 右へ折れる角度
      if (phi < 5 * DEG || phi > 175 * DEG) continue;
      // 外のすき間（くさび）の角は π−φ。丸めの円が両方の辺に接する点までの長さ t
      const half = (Math.PI - phi) / 2;
      const [rad, fixed] = typeof r === "function" ? r(a, p, b) : [r, false];
      const t = Math.min(rad / Math.tan(half), (fixed ? 0.98 : 0.45) * Math.min(la, lb));
      const rr = t * Math.tan(half);
      if (t < 0.05) continue; // ゆるい曲がりの内側は丸めるほどでない
      const t1 = [p[0] - u[0] * t, p[1] - u[1] * t], t2 = [p[0] + v[0] * t, p[1] + v[1] * t];
      // 円の中心は、くさびの二等分線の上
      let wx = v[0] - u[0], wy = v[1] - u[1];
      const wl = Math.hypot(wx, wy) || 1;
      wx /= wl;
      wy /= wl;
      const c = [p[0] + (wx * rr) / Math.sin(half), p[1] + (wy * rr) / Math.sin(half)];
      const a0 = Math.atan2(t1[1] - c[1], t1[0] - c[0]);
      let da = Math.atan2(t2[1] - c[1], t2[0] - c[0]) - a0;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      const k = Math.max(2, Math.ceil(Math.abs(da) / ARC_STEP));
      const arc = [];
      for (let j = 0; j <= k; j++) arc.push([c[0] + rr * Math.cos(a0 + (da * j) / k), c[1] + rr * Math.sin(a0 + (da * j) / k)]);
      const e = 0.05, nu = [-u[1] * e, u[0] * e], nv = [-v[1] * e, v[0] * e]; // 中（左）へ
      out.push(closed([[p[0] + nu[0] + nv[0], p[1] + nu[1] + nv[1]], [t1[0] + nu[0], t1[1] + nu[1]], ...arc, [t2[0] + nv[0], t2[1] + nv[1]]]));
    }
  }
  return out;
}

// 点 p から折れ線 xy までの距離
function distTo(xy, p) {
  let best = Infinity;
  for (let i = 0; i + 1 < xy.length; i++) {
    const a = xy[i], b = xy[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    const t = L2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2));
    best = Math.min(best, Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t));
  }
  return best;
}
// 折れ線の始まりを cut m 短くする
function trimStart(xy, cut) {
  if (cut <= 0) return xy;
  const cum = cumulative(xy);
  if (cut >= cum[cum.length - 1] - 0.05) return [];
  let i = 1;
  while (cum[i] <= cut) i++;
  const k = (cut - cum[i - 1]) / (cum[i] - cum[i - 1]);
  return [[xy[i - 1][0] + (xy[i][0] - xy[i - 1][0]) * k, xy[i - 1][1] + (xy[i][1] - xy[i - 1][1]) * k], ...xy.slice(i)];
}
// 端から離れる向き（端から 5m 以上先の点へ。短い区間の向きのぶれを避ける）
function leaving(xy) {
  for (let i = 1; i < xy.length; i++) {
    const dx = xy[i][0] - xy[0][0], dy = xy[i][1] - xy[0][1], L = Math.hypot(dx, dy);
    if (L >= 5 || i === xy.length - 1) return L > 1e-6 ? [dx / L, dy / L] : [1, 0];
  }
  return [1, 0];
}
// 道 a と b が、端どうしでまっすぐ（35°以内）続いているか（そこでは標示を切らない）
const endsOf = (xy) => [[xy[0], leaving(xy)], [xy[xy.length - 1], leaving([...xy].reverse())]];
const joins = ([p, u], [q, v]) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1 && u[0] * v[0] + u[1] * v[1] < -Math.cos(35 * DEG);
function continues(a, b) {
  return endsOf(a).some((ea) => endsOf(b).some((eb) => joins(ea, eb)));
}
// 道ごとの両端（[始まり, 終わり]）に、ほかの道がまっすぐ続いているか（続いていれば、その端は突き当たりでなく交差点を通り抜ける）
const throughEnds = (rs) => rs.map((r, j) => endsOf(r.xy).map((e) => rs.some((o, k) => k !== j && endsOf(o.xy).some((eo) => joins(e, eo)))));
// 道 j が道 i の標示を切る範囲：j の車道＋CORNER_R。j の端が i の車道の中（T字路の突き当たり）なら、i の車道へは INTO m だけ入る。
// ただし j の端にまっすぐ続く道があれば（十字路を 4 本の道で描いたとき）、j は通り抜ける道なので短くしない（through：[始まり, 終わり]）
function cutBy(ri, rj, through = [false, false]) {
  let xy = rj.xy;
  const cut = (p) => Math.max(0, ri.hw - INTO - distTo(ri.xy, p));
  if (!through[0]) xy = trimStart(xy, cut(xy[0]));
  if (xy.length >= 2 && !through[1]) xy = trimStart([...xy].reverse(), cut(xy[xy.length - 1])).reverse();
  return xy.length >= 2 ? bandPolys(xy, rj.hw + CORNER_R, rj.hw + CORNER_R) : [];
}
// 道の線（外側線・車線境界線・中央線）：[{ pts, dash, color }]
function roadLines(r) {
  const { f, xy, hw } = r;
  if(f.junctionSouth && xy.length===4)return southCentre(xy);
  const out = [];
  const ei = hw >= 2 ? 0.5 : 0.25; // 外側線は車道のふちからこれだけ内側
  if (f.edge) out.push({ pts: offsetLine(xy, hw - ei), color: "white" }, { pts: offsetLine(xy, -(hw - ei)), color: "white" });
  const n = f.lanes || 1;
  const inner = hw - (f.edge ? ei : 0);
  for (let k = 1; k < n; k++) {
    const o = -inner + (2 * inner * k) / n;
    if (n % 2 === 0 && k === n / 2) {
      // まん中の線が中央線（車線が偶数のとき）
      if (f.center === "none") continue;
      out.push({ pts: offsetLine(xy, o), dash: f.center === "dashed" ? DASH : null, color: f.center === "yellow" ? "yellow" : "white" });
    } else out.push({ pts: offsetLine(xy, o), dash: DASH, color: "white" });
  }
  return out;
}

/**
 * 道路の車道・歩道・標示。pc は polygon-clipping
 * @returns { carriage, sidewalk, lines: [{ color, mp }] }（どれも平面の m の MultiPolygon）
 */
export function roadGeometry(roads, crosswalks, pc) {
  const rs = roads.map((f) => ({ f, xy: centerline(f), hw: f.width / 2 })).filter((r) => r.xy.length >= 2);
  if (!rs.length) return null;
  const C0 = clip(pc, "union", rs.flatMap((r) => bandPolys(r.xy, r.hw, r.hw)));
  // 角の丸み：道のふち（radius：[左, 右]）に決めた半径があれば、そのふちが作る角はその半径（2 本とも決めてあれば大きいほう）
  const sides = rs.map((r) => (r.f.radius ? [offsetLine(r.xy, r.hw), offsetLine(r.xy, -r.hw)] : null));
  const sideRadius = (s, e) => {
    const m = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2];
    for (let k = 0; k < rs.length; k++) {
      if (!sides[k]) continue;
      for (const j of [0, 1]) if (rs[k].f.radius[j] != null && distTo(sides[k][j], m) < 0.05) return rs[k].f.radius[j];
    }
    return null;
  };
  const radiusAt = (a, p, b) => {
    const ra = sideRadius(a, p);
    const rb = sideRadius(p, b);
    return ra == null && rb == null ? [CORNER_R, false] : [Math.max(ra ?? 0, rb ?? 0), true];
  };
  const fil = cornerFillets(C0, sides.some(Boolean) ? radiusAt : CORNER_R);
  const carriage = fil.length ? clip(pc, "union", C0, fil) : C0;
  const walks = rs.filter((r) => r.f.walk[0] > 0 || r.f.walk[1] > 0).flatMap((r) => bandPolys(r.xy, r.hw + r.f.walk[0], r.hw + r.f.walk[1]));
  const sidewalk = walks.length ? clip(pc, "difference", clip(pc, "union", walks), carriage) : [];
  // 横断歩道の上は標示を切る（縞の長さ＋前後 0.5m）
  const xz = crosswalks.map(([a, b, w]) => closed(bar(a, b, w + 1)));
  const lines = { white: [], yellow: [] };
  const thr = throughEnds(rs);
  rs.forEach((r, i) => {
    const cut = [...xz];
    rs.forEach((o, j) => { if (j !== i && !continues(r.xy, o.xy)) cut.push(...cutBy(r, o, thr[j])); });
    const by = { white: [], yellow: [] };
    for (const l of roadLines(r)) for (const q of lineBars(l.pts, LINE_W, l.dash)) by[l.color].push(closed(q));
    for (const c of ["white", "yellow"]) {
      if (!by[c].length) continue;
      // 切ったあとに残る 2m に満たないかけら（横断歩道の切れ目と、交わる道の切れ目のあいだなど）は消す
      const mp = (cut.length ? clip(pc, "difference", by[c], cut) : clip(pc, "union", by[c])).filter((pg) => Math.abs(ringArea(pg[0])) >= LINE_W * 2);
      if (mp.length) lines[c].push(mp);
    }
  });
  return { carriage, sidewalk, lines: Object.entries(lines).flatMap(([color, l]) => l.map((mp) => ({ color, mp }))) };
}

// 道路の上の点 ll（[lng, lat]）を通って、道を直角に渡る横断歩道の2点（車道のふちからふちへ）。道路の上でなければ null
export function crosswalkAcross(features, ll) {
  const p = toXY(ll);
  let best = null;
  for (const f of features) {
    if (f.type !== "road") continue;
    const xy = centerline(f), hw = f.width / 2;
    for (let i = 0; i + 1 < xy.length; i++) {
      const a = xy[i], b = xy[i + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      if (L < 1e-6) continue;
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (L * L)));
      const q = [a[0] + dx * t, a[1] + dy * t];
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d <= hw && (!best || d < best.d)) best = { d, q, n: [-dy / L, dx / L], hw };
    }
  }
  if (!best) return null;
  const { q, n, hw } = best;
  return [toLngLat([q[0] + n[0] * hw, q[1] + n[1] * hw]), toLngLat([q[0] - n[0] * hw, q[1] - n[1] * hw])];
}

/**
 * 手で描いた道路・路面・白線・横断歩道を GeoJSON に。pc（polygon-clipping）がなければ道路は描かない
 * @returns { surfaces, paint }  surfaces は路面の塗り（色は properties.color、歩道のふちの線を引くものは edge: 1）、paint は白線・縞（同じく color）
 */
// dark は true/false か、時刻の見え方（campus3dSky.js の lookFor。tone(昼の色, 夜の色) でいまの色）
export function paintFeatures(features, dark = false, pc = null) {
  const tone0 = (k) => (typeof dark?.tone === "function" ? dark.tone(k.light, k.dark) : dark ? k.dark : k.light);
  // 見え方に地面の色（ground：濡れ・雪・芝生の季節。campus3dSky の lookFor）があれば、路面・白線はそれで
  const GROUND_OF = { grove:"ground", courtApron:"ground",court:"ground",pond:"ground",lawn: "lawn", green: "lawn", shrubs: "lawn", turf: "ground", soil: "ground", gravel: "ground", stones: "ground", paint: "paint" };
  const tone = (k, kind) => (typeof dark?.ground === "function" && kind ? dark.ground(k, GROUND_OF[kind] || "road") : tone0(k));
  const layers = Object.fromEntries(SURFACE_ORDER.map((k) => [k, []]));
  // S__47104021–23. Two worn rectangles along the same path through
  // the square. Only the near one has a clearly legible heading.
  const inSquare=features.some(f=>f.stationCrown===1);
  const notices=inSquare && plazaSigns.map(toLngLat);
  const surveyedLawns = [];
  const paint = [];
  const fine = []; // 寄ったときだけ描く細かいもの（木の床の板の目地）
  const roads = features.filter((f) => f.type === "road");
  const crosswalks = features.filter((f) => f.type === "crosswalk" && f.coords.length >= 2).map((f) => [toXY(f.coords[0]), toXY(f.coords[1]), f.width || 4]);
  const rg = pc && roads.length ? roadGeometry(roads, crosswalks, pc) : null;
  if (rg) {
    // Clip the automatically generated edge too, otherwise a second kerb
    // cuts across the new bar ends and the blind guidance line.
    const junction=features.filter(f=>f.junctionCarriage || f.junctionApron);
    if(junction.length && rg.sidewalk.length){
      // Follow the actual limits of each surveyed footway. A bounding
      // rectangle used to remove part of the older paving at the corners.
      const mask=junction.map(f=>closed(f.coords.map(toXY)));
      // closed() returns a polygon. grid() takes a multipolygon for
      // each operand, so keep the rings together as one clipping mask.
      const outside=clip(pc,"difference",rg.sidewalk,mask);
      if(outside.length)rg.sidewalk=outside;
    }
    if (rg.carriage.length) layers.road.push(multi(rg.carriage, { color: tone(SURFACE_KINDS.road, "road"), paving: "asphalt" }));
    if (rg.sidewalk.length) layers.walk.push(multi(rg.sidewalk, { kind: "walk", color: tone(SURFACE_KINDS.walk, "walk"), edge: 1, curb: tone(CURB, "road") }));
    for (const { color, mp } of rg.lines) paint.push(multi(mp, { color: tone(PAINT[color], "paint") }));
  }
  for (const f of features) {
    if (f.stationCrown===1 && f.type==="tree") {
      // The unseated middle tree has a narrow brick lip. Drape its
      // soil as well as the lip over the same sloping plaza as the feet.
      for(const [j,[r,tint]] of plazaWell.entries())layers.soil.push(poly(plazaBed(toXY(f.coords[0]),r),
        {id:f.id,color:tone(tint,"soil"),paving:j?"rootBed":undefined}));
    }
    if (f.type === "wall" && f.style === "treeSeat") {
      const bed = treeBedRing(f.coords.slice(0, -1).map(toXY), f.thickness);
      layers.soil.push(poly(bed, { id: f.id, color: tone({ light: "#62583e", dark: "#29271d" }, "soil"), paving: "rootBed" }));
    }
    if (f.type !== "surface" || f.terrainOnly) continue;
    if (f.roadInset === "paverHatch" || f.roadInset === "ringHatch") continue; // Steel frame around retained pavers.
    const pts = roadInsetFootprint(f.coords.map(toXY), f.roadInset);
    if (pts.length < 3) continue;
    const gardenPath=f.kind==="gravel" && f.id?.startsWith("oky-land-");
    const k = gardenPath ? {light:"#a59884",dark:"#433e38"} : surfaceColor(f);
    const forecourt = f.id==="lib-promenade" ? "paleCourse" : f.id==="lib-plaza" ? "plazaField" : null;
    const paving = f.wornLane ? "asphalt" : f.paving || forecourt || (gardenPath ? "gardenPath" :
      ({ road: "asphalt", darkAsphalt: "asphalt", zebra: "asphalt", brick: "running", darkbrick: "running",
        tile: "stoneCourse", gravel: "aggregate", redbrick:"clayHerring", walk:"apronConcrete", yard:"asphalt",
        green:"groundcover", shrubs:"groundcover", soil:"rootBed", lawn:"grass",
        grove:"forestFloor",turf:"artificialGrass",court:"courtSand",courtApron:"courtSand" })[f.kind]);
    const material = paving ? { paving, pavingBearing: f.pavingBearing ?? (forecourt ? 97.6 : undefined) } : {};
    if(notices && paving==="stationSetts" && (f.id==="stn-plaza" || f.id==="x-corner-ne"))
      material.stationNotices=notices;
    if(f.junctionCarriage && paving==="asphalt")material.junctionCarriage=true;
    const texturedBoards = f.boards && isDeckPlank(paving);
    if (texturedBoards) [material.pavingBoardWidth, material.pavingBearing] = f.boards;
    if (f.pavingHoles?.length) material.pavingHoles = f.pavingHoles;
    if (f.westLawn) material.westLawn=f.westLawn;
    const color=k.ground && typeof dark?.ground==="function" ? dark.ground(k,k.ground) : tone(k,paving==="groundcover" ? "soil" : f.kind);
    const props = { id: f.id, kind: f.kind, color, ...material };
    if (f.stepping) {
      const stones = steppingStoneRings(pts, f.stepping);
      if (stones.length) layers.slab.push(multi(stones.map(closed), props));
    } else if (f.kind === "lawn" && f.groundBlend != null) {
      // 実測した法面は、敷地全体に敷いたアスファルトの下地より上に塗る。
      surveyedLawns.push(poly(pts, props));
    } else {
      (layers[f.kind] || layers.road).push(poly(pts, props));
    }
    // Faint strips of alternating pile orientation on the main sports
    // ground. Clip to the existing turf; the linework is a separate layer.
    if(f.id==="gr-turf" && pc){
      const [o,p]=pts, length=Math.hypot(o[0]-p[0],o[1]-p[1])||1;
      const u=(p[0]-o[0])/length,v=(p[1]-o[1])/length;
      const P=(x,y)=>[o[0]+x*u+y*v,o[1]+x*v-y*u];
      const bands=Array.from({length:16},(_,i)=>{
        const a=4.55+i*9.1,b=a+4.55;
        return closed([P(-40,a),P(210,a),P(210,b),P(-40,b)]);
      });
      const stripes=clip(pc,"intersection",[closed(pts)],bands);
      if(stripes.length) layers.turf.push(multi(stripes,{...props,id:"gr-pile",color:tone({light:"#658965",dark:"#233c28"},"turf")}));
    }
    if (f.boards && !texturedBoards) {
      const seam = tone({ light: darkHex(k.light, SEAM_DARK), dark: darkHex(k.dark, SEAM_DARK) });
      for (const q of boardSeams(pts, f.boards[0], f.boards[1])) fine.push(poly(q, { id: f.id, color: seam }));
    }
    if (f.kind === "zebra") {
      const white = tone(PAINT.white);
      for (let i = 0; i < pts.length; i++) paint.push(poly(bar(pts[i], pts[(i + 1) % pts.length], EDGE), { id: f.id, color: white }));
      for (const q of hatchBars(pts, f.angle ?? 45)) paint.push(poly(q, { id: f.id, color: white }));
    }
  }
  const traces=[];
  for (const f of features) {
    if (f.type === "marking") {
      const k = MARKING_KINDS[f.kind] || MARKING_KINDS.solid;
      const finish = TACTILE_FINISH[f.finish];
      const color = tone(f.wornEdge ? {light:"#bdbdc1",dark:"#767878"} :
        finish?.base || (f.finish === "faded" && FADED_PAINT[k.color]) || PAINT[k.color]);
      if(f.junctionCycle){
        for(const q of riderBars(f.coords.map(toXY)))paint.push(poly(q,{id:f.id,color}));
        continue;
      }
      if (k.text) {
        const path = f.coords.map(toXY), size = f.size || 1.8;
        const strokes = roadTextBars(path, f.text, size, f.width || k.width);
        if (f.finish === "block") paint.push(...paverLettering(path, strokes, size, f.id, tone));
        else for (const q of strokes) paint.push(poly(q, { id: f.id, color }));
        continue;
      }
      if (k.arrow) { for (const q of arrowBars(f.coords.map(toXY), f.width || k.width)) paint.push(poly(q, { id: f.id, color })); continue; }
      const path = f.coords.map(toXY);
      const strips = lineBars(path, f.width || k.width, k.dash);
      if (f.wornEdge) {
        // Keep old paint below the present-day white bands, irrespective
        // of the order of the original editor features.
        for(const q of strips)traces.push(poly(q,{id:f.id,color,
          junctionStripe:f.id==="x-side-w" ? "edge" : "trace"}));
      } else if (f.finish === "block") paint.push(...crossingFinish(strips, f.finish, f.id, tone));
      else for (const q of strips) paint.push(poly(q, { id: f.id, color }));
      if (f.kind === "tactile") {
        const rib = tone(finish?.relief || { light: "#f4cf59", dark: "#ab933e" });
        for (const offset of [-0.09, -0.03, 0.03, 0.09]) {
          for (const q of lineBars(offsetLine(path, offset), 0.018)) paint.push(poly(q, { id: f.id, color: rib }));
        }
      }
      if (f.kind === "tactileWarning") {
        const studs = warningStuds(path, f.width || k.width);
        if (studs.length) paint.push(multi(studs, { id: f.id, color: tone(finish?.relief || { light: "#f5d46a", dark: "#b49843" }) }));
      }
    } else if (f.type === "crosswalk" && f.coords.length >= 2) {
      const [a, b] = f.coords.map(toXY);
      const color = tone(PAINT.white);
      const full = crosswalkBars(a, b, f.width || 4,f.stripePitch);
      const bars = f.junctionCrossing ? junctionBands(full,f.junctionCrossing) : full;
      if (f.finish) paint.push(...crossingFinish(bars, f.finish, f.id, tone));
      else for (const q of bars) paint.push(poly(q, { id: f.id, color }));
    }
  }
  return {
    surfaces: { type: "FeatureCollection", features: SURFACE_ORDER.flatMap(k => k === "road" ? layers.road.concat(surveyedLawns) : layers[k]) },
    paint: { type: "FeatureCollection", features: traces.length ? traces.concat(paint) : paint },
    fine: { type: "FeatureCollection", features: fine },
  };
}
