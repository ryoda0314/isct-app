import { useEffect, useRef } from "react";
import { t } from "../i18n.js";

const css=`
.cb3-floors{position:absolute;right:66px;bottom:124px;z-index:3;display:flex;flex-direction:column;
  max-height:calc(100% - 148px);border:1px solid #77869942;border-radius:14px;min-width:50px;
  background:var(--cb3-btn);box-shadow:0 6px 20px -7px #10273766;overflow:hidden}
.cb3-floors .cb3-level-list{display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain;
  scrollbar-width:thin;scrollbar-color:#64788866 transparent;max-height:330px;min-height:0}
.cb3-floors button,.cb3-floors label{position:relative;display:flex;align-items:center;justify-content:center;
  min-width:44px;min-height:40px;flex:none;border:none;border-radius:10px;background:transparent;
  color:var(--cb3-btn-tx);font:inherit;font-size:13px;font-weight:750;font-variant-numeric:tabular-nums;cursor:pointer}
.cb3-floors .cb3-level-top{border-bottom:1px solid #7a8e9f4d;margin-bottom:2px;padding-bottom:2px;flex:none}
.cb3-floors .cb3-level-top button{width:100%}
@media(hover:hover){.cb3-floors button:hover{background:#5884b622}}
.cb3-floors button.on,.cb3-floors label{background:var(--cb3-accent);color:#fff}
.cb3-floors label{display:none;padding:0 10px;font-size:14px;gap:6px}
.cb3-floors label select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font:inherit}
.cb3-floors button:focus-visible,.cb3-floors label:focus-within{outline-offset:-3px;outline:2px solid #287bcc}
.cb3-floors [role=status]{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.cb3-floors[aria-busy=true] .on::after,.cb3-floors[aria-busy=true] label::after{
  content:"";position:absolute;inset:auto 7px 3px;height:3px;border-radius:2px;background:#fff;
  transform-origin:left;animation:cb3-floor-pulse 1.05s ease-in-out infinite alternate}
@keyframes cb3-floor-pulse{from{transform:scaleX(.18);opacity:.52}to{transform:scaleX(1);opacity:1}}
@media(prefers-reduced-motion:reduce){.cb3-floors[aria-busy=true] .on::after,.cb3-floors[aria-busy=true] label::after{animation:none}}
@media(max-height:485px){
 .cb3-floors{max-height:none!important;top:auto;bottom:72px!important;right:82px!important}
 .cb3-floors .cb3-level-top,.cb3-floors .cb3-level-list{display:none}
 .cb3-floors label{display:flex}
}
`;

// Keep the active floor on screen when a map with 13 levels opens on
// a small viewport. Scroll only the selector, never the application.
export default function CampusFloorSelector({style,levels,value,onPick,pending}) {
  const list=useRef(null);
  useEffect(()=>{
    const node=list.current;
    if(!node)return;
    function reveal(){
      const active=node.querySelector(".on");
      if(!active || node.clientHeight===0)return;
      const box=node.getBoundingClientRect(), b=active.getBoundingClientRect();
      if(b.top<box.top || b.bottom>box.bottom)
        node.scrollTop+=b.top-box.top-(box.height-b.height)/2;
    }
    reveal();
    const observer=typeof ResizeObserver==="function" ? new ResizeObserver(reveal):null;
    observer?.observe(node);
    return ()=>observer?.disconnect();
  },[levels,value]);
  const all={order:"all",level:t("navi.detailAll")};
  const floors=levels.slice().reverse();
  const items=[all,...floors];
  const active=items.find(l=>l.order===value) || all;
  const label=t("navi.detailFloors");
  const button=({order,level})=><button type="button" key={order}
    className={value===order?"on":""} aria-pressed={value===order} onClick={()=>onPick(order)}>{level}</button>;
  return <div className="cb3-floors" style={{...style,overflowY:"hidden",padding:3}}
    role="group" aria-busy={pending} aria-label={label}>
    <style>{css}</style>
    <div className="cb3-level-top">{button(all)}</div>
    <div ref={list} className="cb3-level-list">{floors.map(button)}</div>
    <label>{active.level}
      <svg viewBox="0 0 12 8" width="10" height="8" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m1 1 5 5 5-5"/></svg>
      <select value={value} aria-label={label} onChange={e=>onPick(e.target.value==="all"?"all":Number(e.target.value))}>
        {items.map(l=><option key={l.order} value={l.order}>{l.level}</option>)}
      </select>
    </label>
    <span role="status">{active.level}{pending?" · "+t("navi.loadingMap"):""}</span>
  </div>;
}
