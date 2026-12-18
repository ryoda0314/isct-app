import { useState, useEffect, useRef } from "react";
import { isDarkColor } from "../campusBasemap.js";
import { T } from "../theme.js";
import { t } from "../i18n.js";
import { LOOK_MODES } from "../campus3dSky.js";
import { jstTime, worldClock, worldDay, onWorldClock, worldLive, setWorldClock } from "../campus3dClock.js";
import { tourTime } from "../campus3dScenery.js";
import { LOOK_ICON, LOOK_LABEL, SLIP_ERAS } from "./CampusMap3D.jsx";
import { TourGlyph as Icon } from "./CampusTourGlyph.jsx";
import { tourLabel as label } from "./CampusTourText.js";
import { tourTheme, useDismiss } from "./CampusTour.jsx";
import { WeatherMenu } from "./CampusWeather.jsx";

const seasons = [
  ["spring","04-01","#d6899e"], ["summer","07-18","#4e9a68"],
  ["fall","11-26","#c47736"], ["winter","01-18","#7da3c2"]
];

const css = `
.cb-settings{position:absolute;right:82px;bottom:118px;width:316px;max-width:calc(100% - 92px);max-height:calc(100% - 194px);z-index:1004;overflow:auto;overscroll-behavior:contain;background:var(--bg);border-radius:17px;box-shadow:0 6px 30px -7px #102b4561;border:1px solid var(--line);color:var(--tx);padding:13px;box-sizing:border-box;line-height:1.45}
.cb-settings button,.cb-time button{color:inherit;background:none;font:inherit;line-height:1.3;border:none;cursor:pointer;padding:6px 8px;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;min-height:38px;gap:5px;border-radius:10px}
.cb-settings :focus-visible,.cb-time :focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.cb-settings h3{margin:0;flex:1;font-size:15px;font-weight:800}
.cb-settings .cd-title{display:flex;align-items:center;justify-content:space-between;padding-left:4px}
.cb-settings .cd-row{display:flex;align-items:center;gap:6px}
.cb-settings .cd-row>*{flex:1}
.cb-settings .cd-group{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.cb-settings .cd-group button,.cb-settings .cd-option{background:var(--shade);padding:8px 6px}
.cb-settings .cd-group button{justify-content:flex-start;text-align:left;padding-left:10px}
.cb-settings .cd-option{flex-wrap:wrap;gap:5px}
.cb-settings .cd-group button[aria-pressed=true],.cb-settings .cd-option[aria-pressed=true],.cb-settings .cd-era[aria-pressed=true]{box-shadow:0 0 0 1.5px var(--accent) inset;color:var(--glyph);background:color-mix(in srgb,var(--accent) 10%,var(--bg))}
.cb-settings .cd-tabs{display:flex;flex-wrap:wrap;background:var(--shade);padding:3px;margin:5px 0 12px;border-radius:12px}
.cb-settings .cd-tabs button{flex:1;padding:3px 5px;border-radius:9px;min-height:34px;white-space:nowrap}
.cb-settings .cd-tabs button[aria-pressed=true]{background:var(--bg);box-shadow:0 1px 5px #12345220;color:var(--glyph)}
.cb-settings .cd-section{margin:14px 3px 8px;font-weight:800;font-size:12px}
.cb-settings .cd-caption{font-size:11px;color:var(--muted);line-height:1.55;margin:10px 2px 0}
.cb-settings .cd-date{display:flex;align-items:center;gap:7px}
.cb-settings .cd-date label{display:grid;flex:1;min-width:0;color:var(--muted);font-size:11px;font-weight:700;gap:3px}
.cb-settings .cd-date label:first-child{flex:1.34}
.cb-settings .cd-date input{font:inherit;font-size:13.5px;height:38px;box-sizing:border-box;width:100%;min-width:0;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--tx);padding:4px 7px;accent-color:var(--accent)}
.cb-settings .cd-sun{width:100%;height:30px;box-sizing:border-box;margin:7px 0 0;background:none;appearance:none;cursor:pointer;--sky:linear-gradient(to right,#12263d,#5f6393 21%,#e8b684 28%,#6bbdec 48%,#83c7eb 64%,#f2b184 73%,#605480 83%,#132943)}
.cb-settings .cd-sun::-webkit-slider-runnable-track{background:var(--sky);height:10px;border-radius:8px}
.cb-settings .cd-sun::-moz-range-track{background:var(--sky);height:10px;border-radius:8px}
.cb-settings .cd-sun::-webkit-slider-thumb{appearance:none;margin-top:-5px;background:white;border:2px solid var(--glyph);box-shadow:0 1px 4px #03152540;width:20px;height:20px;border-radius:50%}
.cb-settings .cd-sun::-moz-range-thumb{background:white;border:2px solid var(--glyph);width:18px;height:18px;border-radius:50%}
.cb-settings .cd-ticks{display:flex;justify-content:space-between;font-size:10.5px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--muted);margin:-2px 3px 11px}
.cb-settings .cd-apply{color:white;background:#153b53;flex:1.3}
.cb-settings .cd-apply:disabled{opacity:.6;cursor:default}
.cb-settings .cd-era{display:block;text-align:left;font-size:13px;width:100%;margin-bottom:5px;background:var(--shade);padding:9px 12px}
.cb-settings .cd-era span{display:block;margin-top:3px;font-weight:normal;font-size:11px;color:var(--muted)}
.cb-time{position:absolute;z-index:1001;right:16px;top:16px;display:flex;align-items:center;box-sizing:border-box;border-radius:22px;background:var(--bg);color:var(--tx);box-shadow:0 3px 16px #0b233329;border:1px solid var(--line);font-variant-numeric:tabular-nums;padding:0 2px 0 4px}
.cb-time button{font-size:12px;font-weight:800;min-height:37px;padding:4px 8px}
.cb-time button:last-child{color:var(--glyph);font-size:11px;border-radius:18px;margin-right:2px;background:var(--shade);min-height:30px;padding:3px 10px}
@media(hover:hover){.cb-settings button:hover,.cb-time button:hover{background-color:color-mix(in srgb,var(--bg) 85%,var(--accent))}.cb-settings button.cd-apply:hover{background:#245570}}
@media(max-width:760px){
 .cb-settings{right:74px;bottom:96px;max-width:calc(100% - 82px);max-height:calc(100% - 173px);padding:10px}
 .cb-time{top:70px;right:10px}
 .cb-time button{font-size:11px}
 .cb-settings .cd-option{font-size:11px;padding:7px 4px}
}
@media(max-height:514px){.cb-settings{bottom:10px;max-height:calc(100% - 28px)}}
`;

function TimeEditor({ close }) {
  const [clock]=useState(worldClock);
  const [day,setDay]=useState(()=>worldDay(clock.time));
  const [hm,setHm]=useState(()=>tourTime(clock.time));
  const ms=day&&hm?jstTime(day,hm):NaN;
  const valid=Number.isFinite(ms)&&worldDay(ms)===day&&tourTime(ms)===hm;
  const mins=hm?Number(hm.slice(0,2))*60+Number(hm.slice(3)):720;
  const tick=n=>String(n).padStart(2,"0");
  const setMinutes=m=>setHm(tick(Math.floor(m/60))+":"+tick(m%60));
  const pickSeason=d=>{
    const y=day.slice(0,4)||worldDay().slice(0,4);
    setDay(y+"-"+d);
    // Start preset views in daylight even when it's night in Tokyo.
    if(mins<390 || mins>1019) setHm("13:30");
  };
  return <div>
    <div className="cd-date">
      <label>{label("date")}<input type="date" value={day} min="2000-01-01" max="2099-12-31"
        onChange={e=>setDay(e.target.value)}/></label>
      <label>{label("time")}<input type="time" value={hm} onChange={e=>setHm(e.target.value)}/></label>
    </div>
    <input className="cd-sun" type="range" min="0" max="1439" step="1" value={mins} aria-label={label("time")}
      aria-valuetext={hm} onChange={e=>setMinutes(Number(e.target.value))}/>
    <div aria-hidden="true" className="cd-ticks"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>
    <div className="cd-row">{seasons.map(([id,d,color])=>
      <button type="button" data-season={id} key={id} className="cd-option"
        aria-pressed={day.endsWith(d)} onClick={()=>pickSeason(d)}>
        <span aria-hidden="true" style={{background:color,width:7,height:7,borderRadius:5}}/>{label(id)}
      </button>)}</div>
    <p className="cd-caption">{label("note")}</p>
    <div className="cd-row" style={{marginTop:12}}>
      <button type="button" className="cd-option" onClick={()=>{worldLive();close();}}>{label("live")}</button>
      <button type="button" className="cd-apply" disabled={!valid || ms<jstTime("2000-01-01","00:00") || ms>=jstTime("2100-01-01","00:00")}
        onClick={()=>{ if(valid){ setWorldClock({time:ms,speed:1});close(); } }}>{label("apply")}</button>
    </div>
  </div>;
}

export function CampusDisplay({ open, close, showBadge, openClock, mode, phase, names, pickNames, xray, pickXray, pickLook, slipDay, pickEra, eras, weather, pickWeather }) {
  const root=useRef(null);
  const [tab,setTab]=useState("look");
  const [clock,setClock]=useState(worldClock);
  const simulated=clock.mode==="set";
  useDismiss(root,!!open,close);
  useEffect(()=>{if(open)setTab(open==="clock"?"season":"look");},[open]);
  useEffect(()=>onWorldClock(setClock),[]);
  useEffect(()=>{
    if(!simulated || !showBadge)return;
    const id=setInterval(()=>{
      const next=worldClock();
      setClock(c=>Math.floor(c.time/60000)===Math.floor(next.time/60000)?c:next);
    },5000);
    return ()=>clearInterval(id);
  },[simulated,showBadge]);
  if (!open && !(showBadge && simulated)) return null;
  const theme=tourTheme(isDarkColor(T.bg));
  const pages=["look","season",...(pickWeather?["weather"]:[]),...(eras?["era"]:[])];
  return <>
    <style>{css}</style>
    {!open&&simulated&&showBadge&&<div className="cb-time" style={theme}>
      <button type="button" title={label("simulated")} onClick={openClock}>
        <Icon name="clock" size={16}/>{worldDay(clock.time).replaceAll("-","/")} {tourTime(clock.time)}
      </button>
      <button type="button" onClick={worldLive}>{label("live")}</button>
    </div>}
    {open&&<section className="cb-settings" role="dialog" aria-label={t("navi.viewMenu")} style={theme} ref={root}>
      <div className="cd-title"><h3>{label("appearance")}</h3>
        <button type="button" aria-label={label("close")} onClick={close}><Icon name="close" size={19}/></button></div>
      <div className="cd-tabs">{pages.map(k=>
        <button type="button" key={k} data-map-tab={k} aria-pressed={tab===k} onClick={()=>setTab(k)}>{label(k)}</button>
      )}</div>
      {tab==="look"&&<>
        <div className="cd-group">{LOOK_MODES.map(m=>
          <button type="button" key={m} aria-pressed={!simulated&&mode===m} onClick={()=>pickLook(m)}>
            {LOOK_ICON[m==="auto"?phase:m]}{t(LOOK_LABEL[m])}
          </button>)}</div>
        <div className="cd-section">{label("label")}</div>
        <div className="cd-row">{["auto","landmarks","all","off"].map(k=>
          <button type="button" key={k} data-names={k} className="cd-option" aria-pressed={names===k} onClick={()=>pickNames(k)}>{label(k)}</button>)}</div>
        {pickXray&&<label style={{display:"flex",alignItems:"center",minHeight:42,marginTop:7,gap:9,fontSize:12,fontWeight:700,cursor:"pointer"}}>
          <input type="checkbox" checked={!!xray} onChange={ev=>pickXray(ev.target.checked)}
            style={{width:18,height:18,accentColor:"var(--glyph)",flexShrink:0}}/>{label("xray")}
        </label>}
      </>}
      {tab==="season"&&<TimeEditor close={close}/>}
      {tab==="weather"&&<WeatherMenu value={weather} onPick={pickWeather}/>}
      {tab==="era"&&eras&&<>
        {SLIP_ERAS.map(era=><button type="button" key={era.id} className="cd-era"
          aria-pressed={!simulated&&(era.day||null)===(slipDay||null)} onClick={()=>pickEra(era)}>
          {t(era.label)}<span>{t(era.sub)}</span>
        </button>)}
        <p className="cd-caption">{t("navi.slipNote")}</p>
      </>}
    </section>}
  </>;
}
