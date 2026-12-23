// 新しいデザイン（試用）の共通部品。大きさはここで決めるので、まとめて整える CSS の対象から外す（data-lk-raw）
import { useEffect, useRef, useState } from "react";
import { T } from "../theme.js";

const ell = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
export const CURVE = "cubic-bezier(.32,.72,0,1)"; // iOS の画面やシートに近い、すっと始まって静かに止まる動き
const btn = { border: "none", background: "none", padding: 0, margin: 0, font: "inherit", color: "inherit", textAlign: "left", cursor: "pointer", whiteSpace: "inherit" };

/** 白い面。行をまとめて入れる */
export const Card = ({ children, style }) => <div data-lk-raw="" style={{ background: T.bg2, borderRadius: 20, overflow: "hidden", ...style }}>{children}</div>;

/** 欄の見出し。big は本文の区切り、そうでなければ設定の一覧の上に付く小さな見出し */
export const Head = ({ children, action, onAction, big = true, style }) => (
  <div data-lk-raw="" style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, margin: big ? "0 4px 10px" : "0 16px 7px", ...style }}>
    <h2 style={{ margin: 0, fontSize: big ? 21 : 13.5, fontWeight: big ? 700 : 500, letterSpacing: big ? "-.015em" : 0, color: big ? T.txH : T.txD }}>{children}</h2>
    {action && <button type="button" onClick={onAction} style={{ ...btn, color: T.ink, fontSize: 16, padding: "4px 0 4px 10px", whiteSpace: "nowrap" }}>{action}</button>}
  </div>
);

export const Chev = () => <svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke={T.off} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} aria-hidden="true"><path d="M1 1l6 6-6 6" /></svg>;
/** 行の左に置く、淡いアクセント色のアイコン */
export const Tile = ({ children, color = T.ink }) => <span aria-hidden="true" style={{ width: 32, height: 32, borderRadius: 9, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: `${color}1c`, color }}>{children}</span>;
export const Badge = ({ n }) => n > 0 ? <span style={{ minWidth: 21, height: 21, borderRadius: 11, background: T.red, color: "#fff", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 6px", flexShrink: 0 }}>{n}</span> : null;

/** 一覧の行。区切り線は、文字の始まる位置から引く */
export function Row({ lead, title, sub, trail, chevron, onClick, first, strong, lines = 1, style, ...rest }) {
  const As = onClick ? "button" : "div";
  const inset = lead ? 0 : 16;
  return (
    <As type={onClick ? "button" : undefined} onClick={onClick} {...rest} style={{ ...btn, cursor: onClick ? "pointer" : "default", display: "flex", alignItems: "stretch", width: "100%", minHeight: sub ? 60 : 50, paddingLeft: 16, ...style }}>
      {lead && <span style={{ display: "flex", alignItems: "center", paddingRight: 14 }}>{lead}</span>}
      <span style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, padding: "9px 16px 9px 0", borderTop: first ? "none" : `.5px solid ${T.bdL}`, marginLeft: inset ? 0 : undefined }}>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 17, lineHeight: 1.35, letterSpacing: "-.01em", fontWeight: strong ? 600 : 400, color: T.txH, ...(lines > 1 ? { display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" } : ell) }}>{title}</span>
          {sub && <span style={{ display: "block", marginTop: 1, fontSize: 14, lineHeight: 1.4, color: T.txD, ...ell }}>{sub}</span>}
        </span>
        {trail}{chevron && <Chev />}
      </span>
    </As>
  );
}

/** 切り替え（iOS の segmented control）。選んだ面が横に滑る */
export function Seg({ value, onChange, items, label, style }) {
  const i = Math.max(0, items.findIndex((x) => x.id === value));
  return (
    <div data-lk-raw="" role="group" aria-label={label} style={{ position: "relative", display: "flex", padding: 3, borderRadius: 14, background: T.bg3, ...style }}>
      <span aria-hidden style={{ position: "absolute", top: 3, bottom: 3, left: 3, width: `calc((100% - 6px)/${items.length})`, borderRadius: 11, background: T.bg2, boxShadow: "0 1px 4px rgba(0,0,0,.12)", transform: `translateX(${i * 100}%)`, transition: `transform .36s ${CURVE}` }} />
      {items.map((x) => (
        <button key={x.id} type="button" aria-pressed={x.id === value} onClick={() => onChange(x.id)}
          style={{ ...btn, position: "relative", flex: 1, minWidth: 0, height: 36, textAlign: "center", fontSize: 14.5, fontWeight: x.id === value ? 600 : 500, color: T.txH, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <span style={ell}>{x.l}</span>{x.n > 0 && <span style={{ fontSize: 13, fontWeight: 500, color: T.txD }}>{x.n}</span>}
        </button>
      ))}
    </div>
  );
}

/** 見出しの右などに置く、丸いボタン */
export const Round = ({ children, onClick, label, on, badge }) => (
  <button type="button" onClick={onClick} aria-label={label} title={label} aria-pressed={on}
    style={{ ...btn, position: "relative", width: 38, height: 38, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: on ? T.accent : T.bg2, color: on ? "#fff" : T.ink, boxShadow: `0 0 0 .5px ${T.bdL}, 0 1px 4px rgba(0,0,0,.06)` }}>
    {children}{badge > 0 && <span style={{ position: "absolute", top: -3, right: -3, minWidth: 17, height: 17, borderRadius: 9, background: T.red, color: "#fff", fontSize: 10.5, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>{badge}</span>}
  </button>
);

/** 押すとその場から開くメニュー。icon を渡すと丸いボタンになり、選択の印の代わりに項目の i を出す */
export function Pull({ label, icon, title, value, options, onChange, align = "left", block, className }) {
  const [open, setOpen] = useState(false);
  return (
    <div data-lk-raw="" style={{ position: "relative", flexShrink: 0 }}>
      {icon ? <Round label={title} onClick={() => setOpen((p) => !p)}>{icon}</Round> : <button type="button" className={className} aria-haspopup="menu" aria-expanded={open} aria-label={title} onClick={() => setOpen((p) => !p)}
        style={{ ...btn, height: block ? 48 : 38, width: block ? "100%" : undefined, justifyContent: "center", padding: "0 12px 0 15px", borderRadius: 24, display: "flex", alignItems: "center", gap: 5, background: T.bg2, color: T.ink, fontSize: 15.5, fontWeight: 600, boxShadow: `0 0 0 .5px ${T.bdL}, 0 1px 4px rgba(0,0,0,.06)` }}>
        {label}<svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 5l3-3 3 3M2 9l3 3 3-3" /></svg>
      </button>}
      {open && <>
        <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 60 }} />
        <div role="menu" style={{ position: "absolute", top: 44, [align]: 0, zIndex: 61, minWidth: 190, maxHeight: 320, overflowY: "auto", padding: "5px 0", borderRadius: 18, background: `${T.bg2}ee`, backdropFilter: "blur(24px) saturate(1.8)", WebkitBackdropFilter: "blur(24px) saturate(1.8)", boxShadow: `0 0 0 .5px ${T.bdL}, 0 12px 40px rgba(0,0,0,.18)`, transformOrigin: `${align} top`, animation: `lkPop .3s ${CURVE}` }}>
          {options.map((o, i) => (
            <button key={o.id} type="button" role={icon ? "menuitem" : "menuitemradio"} aria-checked={icon ? undefined : o.id === value} onClick={() => { setOpen(false); onChange(o.id); }}
              style={{ ...btn, display: "flex", alignItems: "center", gap: 10, width: "100%", minHeight: 44, padding: "0 16px 0 12px", fontSize: 17, color: T.txH, borderTop: i ? `.5px solid ${T.bdL}` : "none" }}>
              <span style={{ width: icon ? 22 : 16, color: T.ink, display: "flex", justifyContent: "center" }}>{icon ? o.i : o.id === value && <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>}</span>{o.l}
            </button>
          ))}
        </div>
        <style>{"@keyframes lkPop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){[role=menu]{animation-name:none!important}}"}</style>
      </>}
    </div>
  );
}

const W = 78;
/**
 * 左に引くと右からボタンが出る行。大きく引ききると、一番右のボタンを押したことになる。
 * actions: [{ label, color, onClick, icon }]（右端が最後）
 */
export function Swipe({ actions, children }) {
  const row = useRef(null), body = useRef(null), st = useRef({ x: 0, open: false });
  const acts = useRef(actions); acts.current = actions;
  const n = actions.length;
  useEffect(() => {
    const el = row.current, b = body.current; if (!el || !n) return;
    const s = st.current, full = n * W;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const set = (x, ms = 0) => { s.x = x; b.style.transition = ms && !calm ? `transform ${ms}ms ${CURVE}` : "none"; b.style.transform = x ? `translateX(${x}px)` : ""; el.style.setProperty("--sw", `${-x}px`); el.dataset.far = -x > el.offsetWidth * 0.55 ? "1" : ""; };
    const close = () => { s.open = false; set(0, 380); };
    let g = null;
    const start = (e) => { if (e.touches.length > 1) return; const p = e.touches[0]; if (p.clientX < 28) return; g = { x: p.clientX, y: p.clientY, from: s.x, on: false, log: [[e.timeStamp, p.clientX]] }; };
    const move = (e) => {
      if (!g) return; const p = e.touches[0], dx = p.clientX - g.x, dy = p.clientY - g.y;
      if (!g.on) { if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { g = null; return; } if (Math.abs(dx) < 9) return; if (dx > 0 && !s.open) { g = null; return; } g.on = true; g.x += Math.sign(dx) * 9; }
      if (e.cancelable) e.preventDefault();
      g.log.push([e.timeStamp, p.clientX]); g.log = g.log.filter((h) => e.timeStamp - h[0] < 90);
      set(Math.min(0, g.from + p.clientX - g.x));
    };
    const end = () => {
      const q = g; g = null; if (!q?.on) return;
      const a = q.log[0], z = q.log.at(-1), v = z[0] - a[0] > 8 ? (z[1] - a[1]) / (z[0] - a[0]) : 0; // px/ms
      if (el.dataset.far && v < 0.3) { set(-el.offsetWidth, 260); setTimeout(() => { acts.current.at(-1).onClick(); if (el.isConnected) close(); }, calm ? 0 : 200); return; }
      s.open = -s.x + -v * 160 > full * 0.5; set(s.open ? -full : 0, 420);
    };
    const click = (e) => { if (s.open && b.contains(e.target)) { e.preventDefault(); e.stopPropagation(); close(); } };
    const away = (e) => { if (s.open && !el.contains(e.target)) close(); };
    el.addEventListener("touchstart", start, { passive: true }); el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end); el.addEventListener("touchcancel", end); el.addEventListener("click", click, true);
    document.addEventListener("touchstart", away, { passive: true });
    el.closeSwipe = close;
    return () => { el.removeEventListener("touchstart", start); el.removeEventListener("touchmove", move); el.removeEventListener("touchend", end); el.removeEventListener("touchcancel", end); el.removeEventListener("click", click, true); document.removeEventListener("touchstart", away); };
  }, [n]);
  if (!n) return children;
  return (
    <div ref={row} style={{ position: "relative", overflow: "hidden" }}>
      <div aria-hidden style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "max(var(--sw, 0px), 0px)", display: "flex", justifyContent: "flex-end", overflow: "hidden", background: actions.at(-1).color }}>
        {actions.map((a, i) => (
          <button key={a.label} type="button" tabIndex={-1} onClick={() => { row.current?.closeSwipe?.(); a.onClick(); }}
            style={{ ...btn, flex: i === n - 1 ? "1 1 0" : `0 1 ${W}px`, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, background: a.color, color: "#fff", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden" }}>{a.icon}{a.label}</button>
        ))}
      </div>
      <div ref={body} style={{ position: "relative", background: T.bg2 }}>{children}</div>
    </div>
  );
}

/** 設定のスイッチ */
export const Switch = ({ on, onChange, label }) => (
  <button type="button" role="switch" aria-checked={!!on} aria-label={label} onClick={onChange} style={{ ...btn, width: 52, height: 31, borderRadius: 16, flexShrink: 0, background: on ? T.green : T.bg4, position: "relative", transition: "background .25s" }}>
    <span style={{ position: "absolute", top: 2, left: 2, width: 27, height: 27, borderRadius: 14, background: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,.18)", transform: on ? "translateX(21px)" : "none", transition: `transform .3s ${CURVE}` }} />
  </button>
);
