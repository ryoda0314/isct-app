import { useEffect, useRef, useState } from "react";
import { T } from "../theme.js";
import { getLang } from "../i18n.js";
import { TOURS, tourLink, tourName } from "../campus3dScenery.js";
import { worldClock } from "../campus3dClock.js";
import { TourGlyph as Icon } from "./CampusTourGlyph.jsx";
import { tourLabel as label } from "./CampusTourText.js";

const css = `
.cb-tour{position:absolute;z-index:1001;bottom:24px;left:16px;color:var(--tx);width:max-content;max-width:calc(100% - 100px);line-height:1.35}
.cb-tour button{display:flex;align-items:center;justify-content:center;gap:6px;background:transparent;border:none;cursor:pointer;padding:0;color:inherit;font:inherit;font-size:13px;font-weight:700;line-height:1.3;min-height:38px;border-radius:12px;transition:background .15s ease}
.cb-tour button:focus-visible,.cb-settings :focus-visible{outline:3px solid var(--accent);outline-offset:1px}
.cb-tour button:disabled{opacity:.6;cursor:progress}
.cb-tour .ct-float,.cb-settings{box-shadow:0 3px 12px #14293a1a,0 12px 32px -12px #0c213759;border:1px solid var(--line);background:var(--bg);box-sizing:border-box}
.cb-tour .ct-launch{min-height:46px;padding:4px 14px 4px 6px;border-radius:25px;font-weight:800;gap:9px}
.cb-tour .ct-launch>span:first-child{display:grid;place-items:center;color:#fff;background:#153b53;width:34px;height:34px;border-radius:50%}
.cb-tour .ct-box{padding:12px;border-radius:19px;width:382px;max-width:100%;max-height:calc(100dvh - 170px);overflow:auto;overscroll-behavior:contain}
.cb-tour .ct-top{display:flex;align-items:center;gap:3px}
.cb-tour .ct-top h3{font:inherit;font-size:15px;letter-spacing:.01em;font-weight:800;margin:0 0 0 6px;flex:1}
.cb-tour .ct-square{min-width:36px;min-height:36px;flex:none;border-radius:12px}
.cb-tour .ct-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px}
.cb-tour .ct-grid button{text-align:left;min-height:48px;justify-content:flex-start;background:var(--shade);padding:6px 8px;font-size:12px}
.cb-tour .ct-grid button svg{margin:0 2px;color:var(--glyph)}
.cb-tour .ct-grid button[aria-current=true]{box-shadow:inset 0 0 0 1.5px var(--accent)}
.cb-tour .ct-now{width:345px;padding:8px 10px 11px}
.cb-tour .ct-name{justify-content:flex-start;flex:1;min-width:0;gap:7px;font-size:14px;font-weight:800;text-align:left}
.cb-tour .ct-name span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cb-tour .ct-actions{display:flex;align-items:center;gap:6px;margin:6px 0 0}
.cb-tour .ct-aux{flex:1;padding:0 6px;background:var(--shade);min-height:41px}
.cb-tour .ct-go{flex:1.45;background:#153b53;color:#fff}
.cb-tour .ct-tools{display:flex;align-items:center;gap:8px;font-weight:700;font-size:12px}
.cb-tour .ct-tools button{color:var(--glyph);min-height:30px;padding:0 6px;font-size:12px}
.cb-tour .ct-message{font-weight:600;font-size:12px;display:flex;align-items:center;gap:9px;padding:9px 14px;border-radius:21px}
.cb-tour .ct-dot{width:12px;height:12px;border-radius:50%;border:2px solid var(--line);border-right-color:var(--accent);border-top-color:var(--accent);animation:ct-turn .76s linear infinite}
.cb-tour .ct-share{margin-top:8px;text-align:center;font-size:12px;color:var(--glyph)}
.cb-tour .ct-share input{background:var(--bg);color:var(--tx);width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:6px;padding:6px}
@keyframes ct-turn{to{transform:rotate(360deg)}}
@media(hover:hover){.cb-tour button:hover:not(:disabled){background:color-mix(in srgb,var(--bg) 82%,var(--accent))}.cb-tour .ct-go:hover:not(:disabled){background:#245570}}
@media(max-width:620px){
 .cb-tour{left:10px;bottom:21px;max-width:calc(100% - 82px)}
 .cb-tour.ct-open{max-width:calc(100% - 20px);z-index:1003}
 .cb-tour .ct-box{padding:9px}
 .cb-tour .ct-top{gap:0}
 .cb-tour .ct-square{min-width:32px;min-height:38px}
 .cb-tour .ct-name{font-size:13px}
 .cb-tour .ct-aux{font-size:12px;gap:4px}
}
@media(prefers-reduced-motion:reduce){.cb-tour .ct-dot{animation:none}.cb-tour button{transition:none}}
`;

export function tourTheme(dark) {
  return {"--tx":T.txH,"--bg":T.bg2,"--line":T.bdL,"--muted":T.txD,"--accent":T.accent,
    "--shade":dark?"#ffffff10":"#edf2f6", "--glyph":dark?"#a6d2ed":"#255778"};
}

export function useDismiss(ref, active, onClose) {
  const close=useRef(onClose);
  close.current=onClose;
  useEffect(()=>{
    if (!active) return;
    const press=e=>{ if (e.key==="Escape") { e.preventDefault(); close.current(); } };
    const blur=e=>{ if (ref.current && !ref.current.contains(e.target) && !e.target.closest?.("[data-cb-toggle]")) close.current(); };
    document.addEventListener("keydown",press);
    document.addEventListener("pointerdown",blur);
    return ()=>{ document.removeEventListener("keydown",press); document.removeEventListener("pointerdown",blur); };
  },[ref,active]);
}

function Square({name,title,onClick}) {
  return <button className="ct-square" type="button" aria-label={label(title)} title={label(title)}
    onClick={onClick}><Icon name={name} size={18}/></button>;
}

export function CampusTour({ dark, stage, selected, onVisit, onClose, onWalk, onRoute, onRetry }) {
  const [open,setOpen]=useState(false);
  const [link,setLink]=useState("");
  const [busy,setBusy]=useState(false);
  const root=useRef(null), trigger=useRef(null), timer=useRef(0);
  useDismiss(root,open,()=>setOpen(false));
  const name=t=>tourName(t,getLang());
  const available=stage==="ready";
  useEffect(()=>{ setLink(""); clearTimeout(timer.current); return ()=>clearTimeout(timer.current); },[selected]);
  useEffect(()=>{
    if(!open)return;
    const el=root.current?.querySelector('[aria-current="true"]')||root.current?.querySelector(".ct-grid button");
    el?.focus({preventScroll:true});
  },[open]);

  function visit(t) {
    setOpen(false);
    onVisit(t);
  }
  const current=selected?.parent ? TOURS.find(t=>t.id===selected.parent) : selected;
  function move(delta) { visit(TOURS[(TOURS.indexOf(current)+delta+TOURS.length)%TOURS.length]); }
  async function copy() {
    const url=tourLink(window.location.href,selected,worldClock());
    try {
      await navigator.clipboard.writeText(url);
      setLink("ok");
      clearTimeout(timer.current);
      timer.current=setTimeout(()=>setLink(""),2200);
    } catch { setLink(url); }
  }
  async function walk() {
    setBusy(true);
    try { await onWalk(selected); }
    finally { setBusy(false); }
  }
  return <div ref={root} style={tourTheme(dark)} className={"cb-tour"+(open?" ct-open":"")}>
    <style>{css}</style>
    {!available ? <div role="status" className="ct-message ct-float">
      {stage!=="error"&&<span className="ct-dot"/>}{label(stage)}
      {stage==="error"&&<button type="button" onClick={onRetry}>{label("retry")}</button>}
    </div> : open ?
      <section role="dialog" aria-label={label("title")} className="ct-box ct-float">
        <div className="ct-top"><h3>{label("title")}</h3>
          <Square name="close" title="close" onClick={()=>setOpen(false)}/></div>
        <div className="ct-grid">{TOURS.map(t=>
          <button key={t.id} type="button" data-tour={t.id} aria-current={current===t} onClick={()=>visit(t)}>
            <Icon name={t.id} size={24}/>{name(t)}
          </button>)}</div>
      </section> : selected ?
      <section className="ct-now ct-float ct-box" aria-label={label("title")}>
        <div className="ct-top">
          <Square name="list" title="list" onClick={()=>setOpen(true)}/>
          <button type="button" className="ct-name" onClick={()=>visit(selected)} title={label("revisit")}>
            <span aria-live="polite">{name(selected)}</span>
          </button>
          <Square name="prev" title="previous" onClick={()=>move(-1)}/>
          <Square name="next" title="next" onClick={()=>move(1)}/>
          <Square name="close" title="close" onClick={onClose}/>
        </div>
        <div className="ct-actions">
          <button type="button" className="ct-go ct-aux" disabled={busy} onClick={walk}>
            <Icon name="feet" size={18}/>{label("walk")}</button>
          <button type="button" className="ct-aux" onClick={()=>onRoute(selected.to)}>
            <Icon name="go" size={17}/>{label("directions")}</button>
          <Square name={link==="ok"?"tick":"share"} title="share" onClick={copy}/>
        </div>
        {link&&<div className="ct-share" role="status">{link==="ok"?label("copied"):
          <input aria-label={label("share")} value={link} onFocus={e=>e.target.select()} readOnly/>}</div>}
      </section> :
      <button type="button" ref={trigger} aria-haspopup="dialog" onClick={()=>setOpen(true)} className="ct-launch ct-float">
        <span><Icon name="compass" size={22}/></span>{label("title")}<Icon name="up" size={16}/>
      </button>}
  </div>;
}
