import { useEffect, useRef, useState } from "react";
import { getLang } from "../i18n.js";
import { WALK_VIEWS, tourName } from "../campus3dScenery.js";
import { tourLabel as label } from "./CampusTourText.js";
import { TourGlyph as Icon } from "./CampusTourGlyph.jsx";

// Group neighbouring stops under their tour without changing prev/next
// order. Single stops keep their short, ungrouped label in the native list.
const sections=[];
for (const v of WALK_VIEWS){
  const head=sections[sections.length-1];
  if(v.parent && head?.first.id===v.parent)head.items.push(v);
  else sections.push({first:v,items:[v]});
}

export const walkViewCss = `
.cb3-stops{position:absolute;pointer-events:auto;left:16px;bottom:26px;display:flex;align-items:center;padding:2px;
  color:#112f45;background:rgba(250,253,255,.96);box-shadow:0 2px 8px #0e233620,0 12px 22px -10px #0e23365c;
  border-radius:24px;border:1px solid #d3e0e6;font-family:inherit}
.cb3-stops .north{display:grid;place-items:center;flex:none;margin:0 4px 0 3px;width:33px;height:33px;border-radius:50%;background:#133b54;color:white}
.cb3-stops button,.cb3-stops label{position:relative;display:flex;justify-content:center;align-items:center;font:inherit;color:inherit;
  border:0;cursor:pointer;border-radius:24px;height:39px;min-width:36px;padding:0;background:none}
.cb3-stops label{gap:4px;margin-left:4px;padding-right:6px;white-space:nowrap;font-size:13px;font-weight:800;max-width:171px}
.cb3-stops label b{overflow:hidden;text-overflow:ellipsis}
.cb3-stops label svg{flex:none;transform:rotate(180deg)}
.cb3-stops label select{position:absolute;inset:0;cursor:pointer;opacity:0;width:100%;font:inherit}
.cb3-stops button:focus-visible,.cb3-stops label:focus-within{outline:2px solid #197dbb;outline-offset:-1px}
.cb3-stops .next{background:#e4edf3}
.cb3-stops .prev{margin-left:3px}
@media(hover:hover){.cb3-stops button:hover,.cb3-stops label:hover{background:#dbeaf3}}
.cb3-full .cb3-stops{top:calc(10px + var(--cb3-st,env(safe-area-inset-top,0px)));left:50%;transform:translateX(-50%);bottom:auto}
.cb3-full .cb3-stops label{max-width:150px}
.cb3-full .cb3-stops button{min-width:40px}
@media(max-height:400px) and (max-width:670px),(max-width:400px) and (max-height:670px){
 .cb3-full .cb3-stops label{max-width:103px}
 .cb3-full .cb3-stops .prev{display:none}
}
.cb3-walking .cb3-cross:not(.on){transform:scale(.78);opacity:.68}
.cb3-walk-hint.cb3-keys{display:flex;align-items:center;justify-content:center;gap:14px;max-width:calc(100% - 245px);
  width:max-content;flex-wrap:wrap;background:rgba(8,27,42,.82);line-height:1.4;font-weight:600;border-radius:13px}
.cb3-keys span{display:flex;align-items:center;gap:6px}
.cb3-keys kbd{font-family:inherit;font-size:11px;line-height:1.28;letter-spacing:.02em;font-weight:800;color:#153343;
  background:#f7fafb;border:solid #c4d5e1;border-width:0 0 2px;padding:2px 5px;border-radius:5px}
.cb3-full .cb3-walk-hint.cb3-keys{top:auto;bottom:calc(17px + var(--cb3-sb,env(safe-area-inset-bottom,0px)));
  max-width:calc(100% - 375px);row-gap:3px}
.cb3-full .cb3-walk-hint.cb3-help{top:50%;bottom:auto;transform:translate(-50%,-50%);max-width:70%;width:465px;padding:16px;font-size:13px}
@media(max-width:680px){.cb3-walk-hint.cb3-keys{row-gap:5px;column-gap:10px}.cb3-keys span:nth-child(n+3){display:none}}
`;

// The arrow is fixed to north. Update just the SVG when the camera moves,
// leaving the rest of the map out of React's per-frame update path.
export function WalkViews({walker,stop,roomAt,onVisit}) {
  const [here,setHere]=useState(null);
  const index=WALK_VIEWS.findIndex(v=>v.id===(here||stop));
  const needle=useRef(null);
  const [away,setAway]=useState(false);
  const lang=getLang();
  const selected=WALK_VIEWS.find(v=>v.id===stop);
  useEffect(()=>{
    const update=()=>{
      const w=walker.current;
      if(!w || !needle.current)return;
      needle.current.style.transform="rotate("+(-w.yaw)+"deg)";
      if(selected) {
        const room=roomAt?.(w) || null;
        setHere(room);
        const [x,y]=selected.walk;
        const d=Math.hypot(w.x-x,w.y-y);
        const named=selected.id==="porch" || selected.floor?.startsWith("hon-") || selected.floor?.startsWith("k70-int-");
        setAway(prev=>!room && (named || d>(prev?17:23)));
      }
    };
    update();
    const tick=setInterval(update,105);
    return ()=>clearInterval(tick);
  },[walker,selected,roomAt]);
  const move=delta=>onVisit(WALK_VIEWS[(index+delta+WALK_VIEWS.length)%WALK_VIEWS.length]);
  if(!selected)return null;
  return <div className="cb3-stops" role="group" aria-label={label("title")}>
    <div className="north" aria-hidden="true"><svg ref={needle} width="28" height="28" viewBox="0 0 28 28">
      <circle cx="14" cy="14" r="11.2" stroke="#9db3c2" strokeDasharray="1 3.398" fill="none"/>
      <path d="M14 2 9.6 15 14 13.7 18.4 15Z" fill="#ff9c7b"/>
      <path d="M14 25 9.6 15 14 16.1 18.4 15Z" fill="#f4fbff"/>
    </svg></div>
    <label><b aria-live="polite">{away?label("jump"):tourName(WALK_VIEWS[index],lang)}</b><Icon name="up" size={14}/>
      <select aria-label={label("jump")} value="" onChange={e=>{
        const next=WALK_VIEWS.find(v=>v.id===e.target.value);
        if(next)onVisit(next);
        e.currentTarget.blur();
      }}>
        <option value="" disabled>{label("jump")}</option>
        {sections.map(({first,items})=>{
          const options=items.map(v=><option key={v.id} value={v.id}>{tourName(v,lang)}</option>);
          return items.length===1?options[0]:<optgroup key={first.id} label={tourName(first,lang)}>{options}</optgroup>;
        })}
      </select>
    </label>
    {[-1,1].map(d=>{
      const id=d<0?"prev":"next";
      const text=label(d<0?"previous":"next");
      return <button className={id} key={d} type="button" aria-label={text} title={text}
        onClick={()=>move(d)}><Icon name={id} size={18}/></button>;
    })}
  </div>;
}

export function WalkKeys({touch}) {
  return <div className="cb3-walk-hint cb3-keys" role="status">
    {touch? <><span>{label("touchMove")}</span><span>{label("touchLook")}</span></> :
      [["WASD","walkMove"],[label("click"),"walkLook"],["Shift","walkRun"],["Space","walkJump"]].map(([key,name])=>
        <span key={name}><kbd>{key}</kbd>{label(name)}</span>)}
  </div>;
}
