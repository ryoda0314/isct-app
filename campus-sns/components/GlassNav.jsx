import { Component, Suspense, lazy } from "react";
import { T, LK } from "../theme.js";

// 下のバーのガラス版（試用）。設定「下のバー」がガラスのときだけ layout.jsx の MNav が使う。
// 標準のバーは MNav の中にそのまま残してある。ガラスの部品は、必要になったときだけ読み込む。
const GlassPane = lazy(() => import("./GlassPane.jsx"));

const HEIGHT = 62; // ボタン54 + 余白3と線1が上下に
const GAP = "max(12px, calc(env(safe-area-inset-bottom, 0px) - 10px))";
/** 画面の下端から、バーの上 8px までの高さ */
export const GLASS_NAV_SPACE = `calc(${GAP} + ${HEIGHT + 8}px)`;

// 中身をバーの下まで通す画面。スクロール領域の側で --gnav-pad ぶんの余白を足してある。
// それ以外の画面は、入力欄やボタンが隠れないよう、バーの高さぶんを空ける。
const UNDER = new Set(["home", "timetable", "tasks", "moreMenu"]);
export const runsUnderGlassNav = (view) => UNDER.has(view);

// 3D地図の画面。iPhoneではメモリに余裕がないので、同じ形の普通のバーにしてガラスを描かない。
const NO_GLASS = new Set(["navigation", "vcampus"]);

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const css = (c) => `rgb(${c.join(",")})`;

/** テーマの色から、バーで使う色を決める。選択中の文字は、読める濃さ（4.5:1）になるまで本文の色に寄せる。 */
const palette = () => {
  const bg = rgb(T.bg), ink = rgb(T.txH), dark = lum(bg) < 0.2;
  const pill = mix(rgb(T.bg2), ink, dark ? 0.2 : 0.09);
  let on = rgb(T.accent);
  for (let k = 0.1; contrast(on, pill) < 4.5 && k <= 1; k += 0.1) on = mix(rgb(T.accent), ink, k);
  return { dark, pill: css(pill), on: css(on), ink: T.txH };
};

// レンズ（z-index 30）の上に置く。印 data-glass-skip を付けると、レンズの絵には入らない。
// 中に入れると、レンズが通る間だけ赤い丸が消えて数字だけになる。
const badgeAt = { position: "absolute", left: "50%", top: 5, marginLeft: 3, zIndex: 40, boxSizing: "border-box", pointerEvents: "none" };
const Badge = ({ n }) => n === null
  ? <span data-glass-skip="" style={{ ...badgeAt, width: 12, height: 12, borderRadius: "50%", border: `2px solid ${T.accent}`, borderTopColor: "transparent", animation: "mnSpin .6s linear infinite" }} />
  : n > 0 && <span data-glass-skip="" style={{ ...badgeAt, minWidth: 15, height: 15, borderRadius: 8, padding: "0 3px", background: T.red, color: "#fff", fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</span>;

const Items = ({ tabs, value, setView, c }) => tabs.map((n) => {
  const on = n.id === value;
  return (
    <button key={n.id} type="button" role="radio" aria-checked={on} onClick={() => setView(n.id)}
      style={{ position: "relative", flex: 1, minWidth: 0, height: 54, border: "none", borderRadius: 27, background: "transparent", padding: 0, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, color: on ? c.on : c.ink }}>
      {on && <span aria-hidden data-glass-highlight="" className="absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0" style={{ position: "absolute", inset: 0, borderRadius: 27, background: c.pill }} />}
      <span style={{ position: "relative", zIndex: 20, display: "flex" }}>{n.i}</span>
      <span style={{ position: "relative", zIndex: 20, fontSize: n.l.length > 8 ? 9 : 11, lineHeight: "14px", whiteSpace: "nowrap", fontWeight: on ? 600 : 500 }}>{n.l}</span>
      <Badge n={n.b} />
    </button>
  );
});

// 新しいデザインの地図では、地図がバーの下まで広がる。ガラスの代わりに、軽いぼかしで後ろを透かす
const sheer = () => LK ? { background: `${T.bg2}cf`, border: "1px solid transparent", backdropFilter: "blur(20px) saturate(1.8)", WebkitBackdropFilter: "blur(20px) saturate(1.8)", boxShadow: `0 0 0 .5px ${T.bdL}, 0 8px 28px rgba(0,0,0,.16)` } : null;
const Plain = ({ children }) => (
  <div role="radiogroup" aria-label="メニュー" style={{ display: "flex", padding: 3, borderRadius: HEIGHT / 2, background: T.bg2, border: `1px solid ${T.bd}`, boxShadow: "0 8px 24px rgba(0,0,0,.12)", ...sheer() }}>{children}</div>
);

// ガラスを読み込めない・描けないときも、普通のバーで必ず移動できるようにする
class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e) { console.warn("[GlassNav] 普通のバーに切り替えました:", e?.message); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function GlassNav({ tabs, view, isMore, setView }) {
  const c = palette();
  const value = tabs.some((n) => n.id === view) ? view : isMore ? "moreMenu" : null;
  const items = <Items tabs={tabs} value={value} setView={setView} c={c} />;
  const plain = <Plain>{items}</Plain>;
  return (
    <div data-lk-raw="" data-theme={c.dark ? "dark" : "light"} style={{ position: "relative", height: 0, flexShrink: 0, zIndex: 1 }}>
      <nav className="mnav" style={{ position: "absolute", left: 12, right: 12, bottom: GAP, maxWidth: 480, margin: "0 auto" }}>
        {NO_GLASS.has(view) ? plain : <Guard fallback={plain}><Suspense fallback={plain}><GlassPane value={value} dark={c.dark}>{items}</GlassPane></Suspense></Guard>}
      </nav>
    </div>
  );
}
