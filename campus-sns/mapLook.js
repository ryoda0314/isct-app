// 地図の画面を、新しいデザイン（試用）のガラスのバーに合わせるための共通の決まり。
// 3つのキャンパスの地図は、上下の余白を「今までの値 ＋ --map-head / --map-foot」で決める。変数がなければ今までの位置のまま。
//   --map-head  上に足す高さ（ステータスバー）   --map-foot  下に足す高さ（ガラスのバー）   --map-side  左右の余白
//   --map-pick  右上のキャンパス選択の幅（検索欄をそのぶん短くする）
// class "mapg" を付けた部品は、バーと同じ半透明の面になる。標準のデザインでは何の決まりもないので、見た目は変わらない。
import { T } from "./theme.js";
import { isDarkColor } from "./campusBasemap.js";

/** 地図を包む要素に付ける変数。solid は3Dのとき（後ろの絵を毎コマぼかす負担を避けて、ほぼ不透明にする） */
export const mapVars = (solid, pick) => ({
  "--map-head": "env(safe-area-inset-top, 0px)", "--map-foot": "calc(var(--gnav-pad, 8px) - 8px)", "--map-side": "12px",
  ...(pick ? { "--map-pick": `${pick + 8}px` } : null), ...mapFace(solid),
});
export const mapFace = (solid) => ({ "--map-face": `${T.bg2}${solid ? "f2" : "cf"}`, "--map-blur": solid ? "none" : "blur(20px) saturate(1.8)" });

export const mapCss = () => {
  const m = "[data-lk-map]", edge = `0 0 0 .5px ${T.bdL},0 8px 28px rgba(0,0,0,.16)`, glass = `background:var(--map-face)!important;-webkit-backdrop-filter:var(--map-blur);backdrop-filter:var(--map-blur);border-color:transparent!important;box-shadow:${edge}!important`;
  // 横浜・湯島の2D地図の地面・緑・道（大岡山の campusBasemap.js の VIVID と同じ色）
  const plan = isDarkColor(T.bg)
    ? { ground: "#1b1e20", blocks: "#262b31", edge: "#333a42", street: "#3a4149", wood: "#1f3a27", lawn: "#22402a", garden: "#28492f", water: "#1d3a55", pitch: "#4a4230", parking: "#2b3036", plaza: "#35322a", path: "#3a3f45", stairs: "#6d6150", ink: "#e6ebf1", halo: "#1b1e20" }
    : { ground: "#f1f0e6", blocks: "#dce2e8", edge: "#c9d1d9", street: "#ffffff", wood: "#a9d698", lawn: "#c9e8b5", garden: "#b7e0a2", water: "#a8d5f5", pitch: "#ecdcae", parking: "#e4e8ec", plaza: "#f4e8cf", path: "#ffffff", stairs: "#cdb693", ink: "#22303f", halo: "#ffffff" };
  const pl = `${m} .yh-plan`;
  return `
${pl} .plan-ground{fill:${plan.ground}}
${["wood", "lawn", "garden", "water", "pitch", "parking", "plaza"].map((k) => `${pl} polygon.plan-${k}{fill:${plan[k]}}`).join("\n")}
${pl} .plan-path{stroke:${plan.path}}${pl} .plan-path.plan-stairs{stroke:${plan.stairs}}
${pl} .plan-blocks{fill:${plan.blocks};stroke:${plan.edge}}${pl} .plan-streets{stroke:${plan.street}}
${pl} .plan-label{fill:${plan.ink}!important;stroke:${plan.halo}!important;stroke-width:3!important}
${m} .mapg{${glass};border-radius:26px!important}
${m} .mapg-tile{${glass};border-radius:20px!important}
${m} .mapg-go{background:${T.accent}!important;color:#fff!important;border-color:transparent!important}
${m} .map-two>button{flex:1;min-height:44px;border-radius:22px!important;border:none!important;background:${T.bg3}!important;color:${T.txH}!important;font-size:15px!important}
${m} .map-two>.mapg-go{background:${T.accent}!important;color:#fff!important}
${m} .mapg [style*="border-bottom: 1px solid"][style*="flex-shrink: 0"]{background:none!important}
${m} .cr-preview{background:${T.accent}!important}
${m} input[type=checkbox]{-webkit-appearance:auto!important;appearance:auto!important;accent-color:${T.accent};width:20px;height:20px;flex-shrink:0;margin-right:8px}
${m} .leaflet-control-zoom{display:none}
${m} .leaflet-bottom.leaflet-right{right:auto;left:14px;bottom:calc(var(--map-foot) - 1px)}
${m} .leaflet-control-attribution,${m} .cb3-attr{background:none!important;opacity:.75}
${m} .cb3-attr,${m} .map-credit{right:auto!important;left:14px;bottom:calc(var(--map-foot) - 1px)!important;background:none!important;opacity:.85}
${m} .map-credit button{position:relative}
${m} .map-credit button:after{content:"";position:absolute;inset:-14px -10px}
${m} .cb3-full .cb3-attr{right:0;left:auto;bottom:0}
${m} .cb-tour{left:12px;bottom:calc(var(--map-foot) + 12px)}
${m} .cb-tour .ct-float,${m} .cb-settings{${glass};border-radius:26px}
${m} .cb-tour .ct-go,${m} .cb-tour .ct-launch>span:first-child{background:${T.accent}}
${m} .cb-tour .ct-box{max-height:calc(100dvh - 300px)}
${m} .cb-settings{right:80px;bottom:calc(var(--map-foot) + 68px);max-width:calc(100% - 92px);max-height:calc(100% - var(--map-foot) - var(--map-head) - 140px);--map-face:${T.bg2}f7}
${m} .cb-time{top:calc(var(--map-head) + 68px);right:12px;${glass}}
`;
};
