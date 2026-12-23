import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { T, LK } from "../theme.js";
import { I } from "../icons.jsx";
import { t } from "../i18n.js";

const BAR = 48, TITLE = 46; // 帯と、大きな題の高さ
const SAFE = "env(safe-area-inset-top, 0px)";
const scrolls = (el) => !!el && /auto|scroll/.test(getComputedStyle(el).overflowY);
// 包むだけの箱（display:contents）は飛ばして、実際に並んでいる要素を見る
const dig = (el) => { while (el && getComputedStyle(el).display === "contents") el = el.firstElementChild; return el; };
const ell = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };

/** 丸い戻るボタン。画面の端からの戻る操作（smoothTouch）も、この data-back を押す */
export function BackButton({ onClick, style, className }) {
  return (
    <button type="button" className={className} data-back="" aria-label={t("look.back")} onClick={onClick}
      style={{ width: 38, height: 38, flexShrink: 0, border: "none", borderRadius: "50%", background: T.bg2, boxShadow: `0 0 0 .5px ${T.bdL}, 0 1px 4px rgba(0,0,0,.06)`, color: T.ink || T.accent, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0, ...style }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: -2 }}><path d="M15 5l-7 7 7 7" /></svg>
    </button>
  );
}

/**
 * 新しいデザインの見出し。すぐ下がスクロールする画面なら、その上に半透明で重なり、中身が下を通る。
 * large のときは、大きな題をスクロールの先頭に置き、隠れたら上の帯に小さく出す（iOS と同じ動き）。
 * 上に固定した部品（sticky や並んだタブ）がある画面では重ねず、普通に場所を取る。
 */
function LookHeader({ title, sub, icon, back, color, right, large }) {
  const root = useRef(null);
  const [host, setHost] = useState(null);   // スクロールの先頭に差し込む箱
  const [over, setOver] = useState(false);  // 中身の上に重ねるか
  const [passed, setPassed] = useState(false); // 中身が帯の下に入ったか

  useLayoutEffect(() => {
    const me = root.current, parent = me?.parentElement;
    if (!parent) return;
    const box = document.createElement("div");
    box.setAttribute("data-lk-raw", "");
    let on = null;
    const limit = () => (large ? 34 : 4);
    const look = () => setPassed(!!on && on.scrollTop > limit());
    // ガラスのバーがあるとき、画面の下端までスクロールする画面なら、中身をバーの下まで通す（余白はスクロールの中に移す）
    let low = null;
    const under = () => {
      if (low && low !== on) { low.removeAttribute("data-lk-low"); low = null; }
      delete parent.dataset.lkUnder;
      const room = parseFloat(getComputedStyle(parent).paddingBottom) || 0;
      if (!on || room < 40 || on.getBoundingClientRect().bottom < parent.getBoundingClientRect().bottom - room - 2) return;
      if (low !== on) on.style.setProperty("--lk-pb", getComputedStyle(on).paddingBottom);
      low = on; on.setAttribute("data-lk-low", ""); on.style.setProperty("--lk-room", `${room}px`); parent.dataset.lkUnder = "";
    };
    const fit = () => {
      const next = dig(me.nextElementSibling);
      const el = scrolls(next) ? next : null;
      if (el === on && (!el || box.parentNode === el)) return;
      box.remove(); on = el;
      const lay = !!el && !el.querySelector('[style*="sticky"]');
      if (el && (lay || large)) {
        const s = getComputedStyle(el), l = parseFloat(s.paddingLeft) || 0, r = parseFloat(s.paddingRight) || 0, tp = parseFloat(s.paddingTop) || 0;
        box.style.cssText = `margin:${-tp}px ${-r}px 0 ${-l}px;padding-bottom:${large ? Math.min(tp, 6) : tp}px;flex-shrink:0;box-sizing:content-box;min-height:calc(${lay ? `${SAFE} + ${BAR}px` : "0px"} + ${large ? TITLE : 0}px)`; // 高さを先に決めて、位置を戻すときにずれないようにする
        el.prepend(box);
        setHost(box);
      } else setHost(null);
      under();
      setOver(lay); look();
    };
    fit();
    const mo = new MutationObserver(fit);
    mo.observe(parent, { childList: true });
    const inner = new MutationObserver(() => { if (on && box.parentNode !== on) { const e = on; on = null; if (e.isConnected) fit(); } });
    inner.observe(parent, { childList: true, subtree: true });
    const onScroll = (e) => { if (e.target === on) look(); else if (!on && e.target instanceof Element && e.target.clientHeight > parent.clientHeight * 0.4) setPassed(e.target.scrollTop > 4); };
    parent.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => { mo.disconnect(); inner.disconnect(); parent.removeEventListener("scroll", onScroll, { capture: true }); box.remove(); on = null; under(); };
  }, [large]);

  const small = !large || passed;
  const size = typeof title === "string" && title.length > 10 && /[^ -~]/.test(title) ? 25 : 32; // 長い題は少し小さくして、省略されないようにする
  return (
    <div ref={root} data-lk-raw="" style={{ position: "relative", height: over ? 0 : "auto", flexShrink: 0, zIndex: 20 }}>
      <header style={{ position: over ? "absolute" : "relative", top: 0, left: 0, right: 0, paddingTop: SAFE }}>
        <div aria-hidden style={{ position: "absolute", inset: 0, background: over ? `${T.bg}d1` : T.bg, backdropFilter: over ? "blur(20px) saturate(1.8)" : undefined, WebkitBackdropFilter: over ? "blur(20px) saturate(1.8)" : undefined, borderBottom: `.5px solid ${T.bdL}`, opacity: passed ? 1 : over ? 0 : 1, borderColor: passed ? T.bdL : "transparent", transition: "opacity .2s, border-color .2s" }} />
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, height: BAR, padding: "0 12px" }}>
          <div style={{ flex: "1 0 0", minWidth: "max-content", display: "flex" }}>{back && <BackButton onClick={back} />}</div>
          {icon}
          <h1 style={{ flex: "0 1 auto", minWidth: 0, margin: 0, textAlign: "center", fontSize: 17, lineHeight: 1.25, fontWeight: 600, letterSpacing: "-.01em", color: color || T.txH, opacity: small ? 1 : 0, transform: small ? "none" : "translateY(6px)", transition: "opacity .2s, transform .2s", ...ell }}>{title}{sub && <span style={{ display: "block", fontSize: 12, fontWeight: 400, letterSpacing: 0, color: T.txD, ...ell }}>{sub}</span>}</h1>
          <div style={{ flex: "1 0 0", minWidth: "max-content", display: "flex", justifyContent: "flex-end", alignItems: "center" }}>{right}</div>
        </div>
      </header>
      {large && !host && <div style={{ position: "relative", padding: "0 20px 8px", background: T.bg, fontSize: size, lineHeight: 1.2, fontWeight: 700, letterSpacing: "-.022em", color: color || T.txH, ...ell }} aria-hidden>{title}</div>}
      {host && createPortal(<>
        {over && <div style={{ height: `calc(${SAFE} + ${BAR}px)` }} />}
        {large && <div style={{ height: TITLE, padding: "0 20px", fontSize: size, lineHeight: "38px", fontWeight: 700, letterSpacing: "-.022em", color: color || T.txH, ...ell }} aria-hidden>{title}</div>}
      </>, host)}
    </div>
  );
}

/** スマホの画面の見出し */
export const MHdr = (p) => LK ? <LookHeader {...p} /> : <OldHeader {...p} />;
const OldHeader = ({ title, back, color, right }) => <header style={{display:"flex",alignItems:"center",gap:8,padding:"env(safe-area-inset-top) 14px 0",minHeight:54,borderBottom:`1px solid ${T.bd}`,flexShrink:0,background:T.bg2}}><div style={{display:"flex",alignItems:"center",gap:8,width:"100%",height:54}}>{back&&<button onClick={back} style={{background:"none",border:"none",color:T.txD,cursor:"pointer",display:"flex",padding:4}}>{I.back}</button>}<h1 style={{flex:1,margin:0,fontSize:17,fontWeight:700,color:color||T.txH,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{title}</h1>{right}</div></header>;
