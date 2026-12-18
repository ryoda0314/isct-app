import { WEATHER_CHOICES } from "../campus3dEnv.js";
import { tourLabel as label } from "./CampusTourText.js";

const title = key => key ? label("sky"+key[0].toUpperCase()+key.slice(1)) : label("weatherReset");
function WeatherIcon({kind}) {
  const sun=kind==="clear", mist=kind==="fog", high=kind==="hazy";
  const cloud=!sun&&!mist&&!high;
  const partly=kind==="fair"||kind==="afterRain";
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
    stroke="currentColor" fill="none" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
    {sun&&<><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/></>}
    {partly&&<path d="M4 11a4 4 0 0 1 6-5M3 4 2 3m5.5 0V1.5M2.5 8h-1"/>}
    {mist&&<path d="M3 6h13M8 10h13M3 14h15M6 18h14"/>}
    {high&&<path d="M5 11a6 6 0 0 1 12-2M3 12h13M7 16h14M5 20h10"/>}
    {cloud&&<path transform={partly?"translate(1 1) scale(.92)":kind==="cloudy"?"translate(0 2)":undefined}
      d="M7 15C1 15 1 7 7 7a6 6 0 0 1 11 1c5 0 5 7 0 7Z"/>}
    {kind==="drizzle"&&<path d="m9 18-.5 1m7-1-.5 1"/>}
    {kind==="rain"&&<path d="m7 18-1 2m6-2-1 3m6-3-1 2"/>}
    {kind==="heavy"&&<path d="m7 17-2 4m6-4-2 5m6-5-2 4m6-4-2 5"/>}
    {kind==="afterRain"&&<path d="M5 19h12m-8 3h11"/>}
    {kind==="snow"&&[8,16].map(x=><path key={x} transform={`translate(${x} 19.5)`} d="M0-2v4m-2-3 4 2m-4 0 4-2"/>)}
  </svg>;
}

export function WeatherMenu({value="",onPick,compact=false}) {
  if(!onPick)return null;
  if(compact) return <select aria-label={label("weatherPreview")} value={value}
    data-campus-weather="walk" onChange={e=>onPick(e.target.value)}>
    {["",...WEATHER_CHOICES].map(k=><option key={k} value={k}>
      {label("weatherPreview")} · {title(k)}
    </option>)}
  </select>;
  return <>
    <div className="cd-group" role="group" aria-label={label("weatherPreview")}>
      {WEATHER_CHOICES.map(k=><button type="button" key={k} data-weather={k}
        aria-pressed={value===k} onClick={()=>onPick(k)}>
        <WeatherIcon kind={k}/>{title(k)}
      </button>)}
    </div>
    <button type="button" className="cd-option" data-weather="" aria-pressed={!value}
      style={{width:"100%",marginTop:6}} onClick={()=>onPick("")}>{title("")}</button>
    <p className="cd-caption">{label("weatherNote")}</p>
  </>;
}
