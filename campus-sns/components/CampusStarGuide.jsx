import { tourLabel as text } from "./CampusTourText.js";
import { guideChoices } from "../campus3dStarGuide.js";

const title = key => text("star"+key);
function angles(g) {
  return text("starBearing")+" "+Math.round(g.azimuth)%360+"°  ·  "+text("starHeight")+" "+Math.round(g.elevation)+"°";
}

export function StarPicker({env, onPick}) {
  const choices=guideChoices(env);
  const unavailable=env?.sun?.elevation>=0 ? "starDay" : "starHidden";
  return <select data-campus-stars="walk" aria-label={text("starPick")} disabled={!choices.length}
    value="" onChange={e=>onPick(e.target.value)}>
    <option value="" disabled>{text(choices.length ? "starPick" : unavailable)}</option>
    {choices.map(g=><option key={g.key} value={g.key}>{title(g.key)}　{angles(g)}</option>)}
  </select>;
}

export function StarHeading({target, onReturn}) {
  return <div className="cb3-star-caption" data-sky-aim={target.key}>
    <div role="status">
      <strong>{title(target.key)}</strong>
      <div>{angles(target)}</div>
    </div>
    <button type="button" onClick={onReturn} aria-label={text("starEnd")} title={text("starEnd")}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path d="m4 4 10 10M4 14 14 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    </button>
  </div>;
}
