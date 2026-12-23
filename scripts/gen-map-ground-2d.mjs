// 2D地図（イラスト地図）の地面を、3Dマップのデータから作る。
//   実行: node scripts/gen-map-ground-2d.mjs
//   入力: public/map-3d/features.json（読むだけ。19MB あるので 2D ではそのまま使わない）
//   出力: campus-sns/campusGround2dData.js（自動生成。手で編集しない）
// 3Dの舗装・ウッドデッキ・植え込み・階段・坂・横断歩道・路面の線を、形と種類だけ抜き出して軽くする（木は 2D に出さない）。
// 3Dの地面を直したら、もう一度実行すると 2D にも反映される。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const all = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/map-3d/features.json'), 'utf8')).features;
const paint = fs.readFileSync(path.join(ROOT, 'campus-sns/campus3dPaint.js'), 'utf8');
const ORDER = JSON.parse(paint.match(/SURFACE_ORDER = (\[[^\]]+\])/)[1]); // 重ねる順は 3D と同じ

const today = new Date().toISOString().slice(0, 10);
const now = all.filter((f) => !(f.until && f.until <= today) && !(f.from && f.from > today)); // 昔の姿（タイムスリップ用）は除く

const LNG0 = 139.68, LAT0 = 35.6, U = 1e6;             // 0.1m 単位の整数にして小さくする
const MX = 111320 * Math.cos((35.605 * Math.PI) / 180), MY = 110952;
const toM = ([lng, lat]) => [(lng - LNG0) * MX, (lat - LAT0) * MY];
const toLL = ([x, y]) => [x / MX + LNG0, y / MY + LAT0];

/** 折れ線を間引く（許す誤差 m） */
const thin = (pts, tol) => {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1e-9;
  let far = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = len < 1e-6 ? Math.hypot(pts[i][0] - a[0], pts[i][1] - a[1]) : Math.abs(dx * (pts[i][1] - a[1]) - dy * (pts[i][0] - a[0])) / len;
    if (d > far) { far = d; at = i; }
  }
  return far <= tol ? [a, b] : [...thin(pts.slice(0, at + 1), tol).slice(0, -1), ...thin(pts.slice(at), tol)];
};
const thinRing = (r, tol) => { const h = r.length >> 1; const out = [...thin(r.slice(0, h + 1), tol).slice(0, -1), ...thin([...r.slice(h), r[0]], tol).slice(0, -1)]; return out.length >= 3 ? out : r; };
const signed = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
/** 向きを揃える（同じ種類をまとめて塗るとき、重なった所が抜けないように） */
const wind = (r, ccw = true) => (signed(r) > 0) === ccw ? r : [...r].reverse();
/** [lat, lng, 差分, …] の整数列 */
const pack = (pts) => { let pa = 0, pb = 0; const out = []; for (const p of pts) { const [lng, lat] = toLL(p), a = Math.round((lat - LAT0) * U), b = Math.round((lng - LNG0) * U); out.push(a - pa, b - pb); pa = a; pb = b; } return out; };
/** 中心線と幅から帯の形を作る */
const strip = (line, w) => {
  const L = [], R = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    L.push([p[0] - (dy / n) * (w / 2), p[1] + (dx / n) * (w / 2)]); R.push([p[0] + (dy / n) * (w / 2), p[1] - (dx / n) * (w / 2)]);
  });
  return [...L, ...R.reverse()];
};
const of = (type) => now.filter((f) => f.type === type);

// 面: 種類ごと（木の床は板の向きごと）にまとめる
const groups = new Map();
const put = (kind, turn, ring, holes = []) => {
  const key = `${kind}|${turn ?? ''}`;
  if (!groups.has(key)) groups.set(key, { kind, turn, rings: [] });
  groups.get(key).rings.push([wind(thinRing(ring, 0.12)), ...holes.map((h) => wind(h, false))].map(pack));
};
// 線路の下にあるもの（掘割の底・下をくぐる通路）は分けておき、線路より先に描く
const BELOW_RAIL = /線路下|北地区へ抜ける通路の地盤/, cutting = [];
for (const f of of('surface')) {
  if (f.coords.length >= 3 && BELOW_RAIL.test(f.name || '')) { cutting.push(pack(wind(thinRing(f.coords.map(toM), 0.12)))); continue; }
  if (f.coords.length < 3 || !ORDER.includes(f.kind)) continue;
  const boards = /^(deck|wood)$/.test(f.kind) ? Math.round((f.boards?.[1] ?? 97.9) / 5) * 5 % 180 : undefined;
  put(f.kind, boards, f.coords.map(toM), (f.pavingHoles || []).map((h) => h.map(toM)));
}
// 坂と橋: 帯にして、材料の近い面へ
for (const f of of('slope')) put(f.material === 'wood' ? 'wood' : f.material === 'stone' ? 'tile' : 'walk', f.material === 'wood' ? 100 : undefined, strip(f.coords.map(toM), f.width || 4));
const bridges = of('bridge').filter((f) => f.surface !== 'rail').map((f) => [Math.round((f.width || 2) * 10) / 10, pack(f.coords.map(toM))]);
const surfaces = [...groups.values()].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)).map((g) => [g.kind, g.turn ?? null, g.rings]);

const line = (f, d) => [Math.round((f.width || d) * 100) / 100, pack(thin(f.coords.map(toM), 0.05))];
const stairs = of('stairs').map((f) => line(f, 2));
const crossings = of('crosswalk').map((f) => line(f, 4));
const COLOR = { solid: 'white', stop: 'white', wide: 'white', thin: 'white', dashed: 'dashed', yellow: 'yellow', orange: 'orange', tactile: 'tactile', tactileWarning: 'tactile' };
const WIDTH = { stop: 0.45, wide: 0.3, tactile: 0.3, tactileWarning: 0.6, thin: 0.1 };
const lines = {};
for (const f of of('marking')) if (COLOR[f.kind] && f.coords.length > 1) (lines[COLOR[f.kind]] ||= []).push(line(f, WIDTH[f.kind] || 0.15));

const out = { generated: today, origin: [LAT0, LNG0], unit: U, cutting, surfaces, bridges, stairs, crossings, lines };
const text = `// 自動生成ファイル: node scripts/gen-map-ground-2d.mjs で再生成する（手で編集しない）
// 2D地図の地面。3Dマップ（public/map-3d/features.json）の舗装・デッキ・植え込み・階段・路面の線から、形と種類だけを抜き出したもの。
// 座標は origin からの差を unit 倍した整数。[緯度, 経度, 前の点との差, …]
//   cutting: 線路の下の面（外周だけ）
//   surfaces: [種類, 板の向き（北から右回りの度）, [[外周, 穴…], …]]（下から重ねる順）  bridges/stairs/crossings: [幅 m, 中心線]
//   lines: 色ごとの [幅 m, 折れ線]
export const GROUND = ${JSON.stringify(out)};
`;
fs.writeFileSync(path.join(ROOT, 'campus-sns/campusGround2dData.js'), text);
console.log(`線路の下 ${cutting.length}  ${Math.round(text.length / 1024)}KB  面 ${surfaces.reduce((n, g) => n + g[2].length, 0)}（${surfaces.length} 種）  橋 ${bridges.length}  階段 ${stairs.length}  横断歩道 ${crossings.length}  線 ${Object.values(lines).flat().length}`);
