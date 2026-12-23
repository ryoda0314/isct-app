// 2D地図の地面（新しいデザインのときだけ）。3Dマップの舗装・ウッドデッキ・植え込み・階段・路面の線を、平らな絵に直して描く（木は描かない。2026-12-23 ユーザーの希望）。
// データは campusGround2dData.js（scripts/gen-map-ground-2d.mjs が 3D のデータから作る）。色は 3D の材料の色みを淡くしたもの。
const LOOK = {
  light: {
    grove: "#a4d392", yard: "#eceae4", lawn: "#c6e7b2", turf: "#9fd592", courtApron: "#b3d9ae", court: "#9fc0dc", pond: "#a8d5f5",
    road: "#e0deda", zebra: "#e0deda", red: "#ecb6a9", plaza: "#f1dcc3", brick: "#ddd3cb", darkbrick: "#cdb8ab", redbrick: "#e4bda9", tile: "#ebe7de",
    blue: "#b9cbe6", deck: "#e8d7b9", wood: "#dbbf97", walk: "#fbfaf5", gravel: "#d2d3d4", stones: "#f3f0ea", green: "#b6dea0", shrubs: "#97c981", soil: "#dccab0", slab: "#c3c1bb", darkAsphalt: "#b9bdc4",
    roadCase: "#c6c3bd", walkCase: "#ddd5c3", seam: "rgba(92,58,20,.2)", joint: "rgba(110,70,50,.2)", grid: "rgba(110,100,85,.15)", step: "#a89d8b", stepBase: "#efe9dd", bars: "#aeb8c5",
    white: "#ffffff", dashed: "#ffffff", yellow: "#e9bf3f", orange: "#ee9a45", tactile: "#efc62f",
  },
  dark: {
    grove: "#1f3a27", yard: "#2a2c2f", lawn: "#22402a", turf: "#285034", courtApron: "#214433", court: "#27415a", pond: "#1d3a55",
    road: "#33373d", zebra: "#33373d", red: "#5d3530", plaza: "#463a2e", brick: "#3d3a38", darkbrick: "#332925", redbrick: "#4b322a", tile: "#36373a",
    blue: "#2c3a50", deck: "#54452f", wood: "#5e4729", walk: "#3f444a", gravel: "#2b2e31", stones: "#45474a", green: "#2a4b2c", shrubs: "#2f5a30", soil: "#3a3026", slab: "#4a4c4f", darkAsphalt: "#25282c",
    roadCase: "#1c1f23", walkCase: "#24272b", seam: "rgba(0,0,0,.38)", joint: "rgba(0,0,0,.34)", grid: "rgba(0,0,0,.26)", step: "#7d7568", stepBase: "#3a3732", bars: "#7f8a97",
    white: "#8c949e", dashed: "#8c949e", yellow: "#a5872f", orange: "#a86a2e", tactile: "#a88b22",
  },
};

const unpack = ({ origin: [la, lo], unit }) => (a) => { let p = 0, q = 0; const out = []; for (let i = 0; i < a.length; i += 2) { p += a[i]; q += a[i + 1]; out.push([la + p / unit, lo + q / unit]); } return out; };

/** 線路の下の面（掘割の底）。線路より先に描く */
export function drawCutting(L, ground, { dark, renderer, add }) {
  const c = dark ? "#23272c" : "#d9dde2", edge = dark ? "#15181b" : "#bcc4cd";
  const rings = ground.cutting.map((r) => [unpack(ground)(r)]);
  add(L.polygon(rings, { renderer, interactive: false, lineJoin: "round", fillRule: "nonzero", fillColor: edge, fillOpacity: 1, color: edge, weight: 3 }));
  add(L.polygon(rings, { renderer, interactive: false, lineJoin: "round", fillRule: "nonzero", fillColor: c, fillOpacity: 1, color: c, weight: 1 }));
}

const NS = "http://www.w3.org/2000/svg";
let serial = 0;

/**
 * @param L, map, ground（GROUND）
 * @param o { dark, renderer, add（層を地図に足す関数） }
 * @returns { zoom(mpp, z), over() }  zoom は拡大率が変わったとき、over は線路の上に重ねるもの（橋）を描くとき
 */
export function drawGround(L, map, ground, { dark, renderer, add }) {
  const c = LOOK[dark ? "dark" : "light"], id = `cbg${++serial}`;
  const open = unpack(ground);
  const base = { renderer, interactive: false, lineJoin: "round" };
  // 同じ種類は1つにまとめて塗る。継ぎ目が見えないよう、同じ色の細い縁を付ける
  const area = (rings, fill, edge, weight = 1) => add(L.polygon(rings, { ...base, fillRule: "nonzero", fillColor: fill, fillOpacity: 1, color: edge, weight, opacity: 1 }));
  const wood = [], tiled = [];
  const shapes = ground.surfaces.map(([kind, turn, polys]) => ({ kind, turn, rings: polys.map((p) => p.map(open)) }));
  for (const { kind, turn, rings } of shapes) {
    if (kind === "road" || kind === "walk") area(rings, c[`${kind}Case`], c[`${kind}Case`], kind === "road" ? 3.2 : 2.4);
    const layer = area(rings, c[kind], c[kind]);
    if (kind === "deck" || kind === "wood") wood.push({ layer, kind, turn });
    else if (/brick/.test(kind)) tiled.push({ layer, kind, pat: "brick" });
    else if (kind === "tile" || kind === "plaza") tiled.push({ layer, kind, pat: "grid" });
  }

  // 幅のある線（階段・横断歩道・路面の線）: 幅 m ごとにまとめ、拡大率に合わせて太さを直す
  const bands = [];
  const band = (list, opt, from, min = 1) => {
    const by = new Map();
    list.forEach(([w, l]) => { if (!by.has(w)) by.set(w, []); by.get(w).push(open(l)); });
    by.forEach((ls, w) => bands.push({ w, from, min, dash: opt.dash, layer: add(L.polyline(ls, { ...base, fill: false, lineCap: "butt", ...opt, opacity: 0 })) }));
  };
  band(ground.stairs, { color: c.stepBase }, 17);
  band(ground.stairs, { color: c.step, dash: [0.34, 0.5] }, 17);
  band(ground.crossings, { color: c.bars, dash: [0.5, 0.5] }, 17);
  for (const k of ["white", "dashed", "yellow", "orange", "tactile"]) if (ground.lines[k]) band(ground.lines[k], { color: c[k], ...(k === "dashed" ? { dash: [3, 3] } : null) }, k === "tactile" ? 18.2 : 18.7);

  // 板の目・れんが・石畳の目地（寄ったときだけ）
  let defs = null; const pats = [];
  const pattern = (key, w, h, turn, body) => {
    const p = document.createElementNS(NS, "pattern");
    p.id = `${id}-${key}`; p.setAttribute("width", w); p.setAttribute("height", h); p.setAttribute("patternUnits", "userSpaceOnUse"); p.innerHTML = body;
    defs.append(p); pats.push([p, turn]); return `url(#${p.id})`;
  };
  const ready = () => {
    const svg = renderer._container; if (defs || !svg) return !!defs;
    defs = document.createElementNS(NS, "defs"); svg.prepend(defs);
    wood.forEach((w) => { w.fill = pattern(`${w.kind}${w.turn}`, 64, 10, w.turn - 90, `<rect width="64" height="10" fill="${c[w.kind]}"/><path d="M0 .4H64M0 5.400H64M14 .4V5.400M46 5.400V10.4" stroke="${c.seam}" stroke-width=".8" fill="none"/>`); });
    tiled.forEach((w) => { w.fill = w.pat === "brick"
      ? pattern(w.kind, 12, 10, 8, `<rect width="12" height="10" fill="${c[w.kind]}"/><path d="M0 .4H12M0 5.400H12M3 .4V5.400M9 5.400V10.4" stroke="${c.joint}" stroke-width=".7" fill="none"/>`)
      : pattern(w.kind, 12, 12, 8, `<rect width="12" height="12" fill="${c[w.kind]}"/><path d="M0 .4H12M.4 0V12" stroke="${c.grid}" stroke-width=".7" fill="none"/>`); });
    return true;
  };

  return {
    zoom(mpp, z) {
      const k = Math.max(0.75, Math.min(2.2, 0.32 / mpp)); // 目地の細かさ。実物より大きめに描く
      if (ready()) pats.forEach(([p, turn]) => p.setAttribute("patternTransform", `rotate(${turn}) scale(${k})`));
      const set = (w, on) => { const f = on && w.fill ? w.fill : c[w.kind]; if (w.now !== f) { w.now = f; w.layer.setStyle({ fillColor: f }); } };
      wood.forEach((w) => set(w, z >= 17.2)); tiled.forEach((w) => set(w, z >= 18.2));
      bands.forEach((b) => b.layer.setStyle({ opacity: z >= b.from ? 1 : 0, weight: Math.max(b.min, b.w / mpp), dashArray: b.dash ? b.dash.map((d) => Math.max(1.4, d / mpp)).join(" ") : null }));
    },
    over() {
      const edge = [], face = [];
      ground.bridges.forEach(([w, l]) => { edge.push([w, l]); face.push([w, l]); });
      band(edge, { color: c.walkCase }, 0, 2.6); const n = bands.length;
      band(face, { color: c.walk }, 0, 1.6);
      bands.slice(n).forEach((b) => { b.w = Math.max(0.6, b.w - 0.5); });
    },
  };
}
