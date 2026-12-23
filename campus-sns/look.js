// 新しいデザイン（試用）の土台。設定「デザイン」が「新しい」のときだけ使う。
// アクセント色と背景の色みはテーマのまま。面の重なりと文字の濃さだけを、テーマの色から計算して整える。

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * k)); };
/** color を、bg の上で読める濃さ（min:1）になるまで ink に寄せる */
export const readable = (color, bg, ink, min = 4.5) => {
  let c = color;
  for (let k = 0.1; contrast(c, bg) < min && k <= 1.001; k += 0.1) c = mix(color, ink, Math.min(k, 1));
  return c;
};

/** テーマの色から、新しいデザインの色を作る */
export function lookColors(b) {
  const dark = lum(rgb(b.bg)) < 0.2;
  const bg = dark ? mix(b.bg, "#000000", 0.35) : mix(b.bg, b.bg3, 0.5);
  const bg2 = dark ? mix(b.bg2, b.bg3, 0.45) : mix(b.bg2, "#ffffff", 0.88);
  const bg3 = dark ? mix(b.bg3, b.bg4, 0.5) : b.bg3;
  return {
    ...b, bg, bg2, bg3,
    bd: mix(b.bd, bg2, dark ? 0.1 : 0.42), bdL: mix(b.bdL, bg2, 0.2),
    txD: readable(b.txD, dark ? bg2 : bg, b.txH),
    // 文字やアイコンに使うアクセント（塗りには元の accent を使う）
    ink: readable(b.accent, dark ? bg2 : bg, b.txH, dark ? 4.5 : 3.6),
  };
}

export const LOOK_FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Hiragino Sans','Hiragino Kaku Gothic ProN','Noto Sans JP','Yu Gothic UI','Segoe UI',sans-serif";

// 画面ごとの inline style を、文字と角丸だけまとめて整える。--lk:0 を付けた範囲（data-lk-raw）では何もしない。
const FONT = { 8: 1.5, 9: 1.5, 9.5: 1.5, 10: 1.5, 10.5: 1.5, 11: 1.5, 11.5: 1.5, 12: 1.5, 12.5: 1.5, 13: 2, 13.5: 1.5, 14: 2, 15: 2, 16: 1 };
const RADIUS = { 4: 2, 5: 2, 6: 2, 7: 2, 8: 3, 9: 3, 10: 4, 12: 4, 14: 4, 16: 4 };
export const lookCss = (T) => `
[data-lk-root],[data-lk-root]>[data-screen]{overflow:hidden;overflow:clip!important}
.lk [style*="border-bottom: 1px solid"][style*="flex-shrink: 0"]{background:${T.bg}!important;border-bottom-color:transparent!important}
.lk [data-sheet] [style*="border-bottom: 1px solid"][style*="flex-shrink: 0"]{background:transparent!important}
.lk{-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}
[data-lk-raw]{--lk:0}
${Object.entries(FONT).map(([s, d]) => `.lk [style*="font-size: ${s}px;"]{font-size:calc(${s}px + ${d}px*var(--lk,1))!important}`).join("\n")}
${Object.entries(RADIUS).map(([s, d]) => `.lk [style*="border-radius: ${s}px;"]{border-radius:calc(${s}px + ${d}px*var(--lk,1))!important}`).join("\n")}
.lk [style*="border-width: 1px 1px 1px 3px"],.lk [style*="border-width: 1px 1px 1px 4px"],.lk [style*="border: 1px solid"][style*="border-left: 3px solid"],.lk [style*="border: 1px solid"][style*="border-left: 4px solid"]{border-left-width:1px!important;border-left-color:${T.bd}!important}
[data-lk-under]{padding-bottom:0!important}
[data-lk-low]{padding-bottom:calc(var(--lk-pb,0px) + var(--lk-room,0px))!important}
.lk [style*="border-width: 3px 1px 1px"],.lk [style*="border: 1px solid"][style*="border-top: 3px solid"]{border-top-width:1px!important;border-top-color:${T.bd}!important}
.lk input[type=search]::-webkit-search-cancel-button{-webkit-appearance:none}
.lk ::selection{background:${T.accent}44}
`;
