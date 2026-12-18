"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getLang, t } from "../i18n.js";
import { I } from "../icons.jsx";
import { TAKI_GUIDE_STOPS as stops } from "../takiPlazaGuide.js";
import Model from "./TakiPlazaModel.jsx";
import s from "./TakiPlazaGuideView.module.css";
const local = value => value[getLang()] || value.en;
const level = floor => floor === "all" ? t("taki.outdoors") : floor;

export function TakiPlazaGuideView({ scene, onStop, onRoom, onSchedule, onBack, onNavigate, hours, openLabel, isOpen, active }) {
  const [immersive, setImmersive] = useState(false);
  const [manualFloor, setManualFloor] = useState(null);
  const [closeupScene, setCloseupScene] = useState(null);
  const track = useRef(null);
  const place = stops.find(stop => stop.id === scene.id);
  const pin = scene.room;
  const closeup = closeupScene === scene ? place?.closeup : null;
  const modelScene = useMemo(() => closeup ? { ...scene, story:closeup.story } : scene, [scene, closeup]);
  const index = stops.indexOf(place);
  const title = manualFloor ? t("taki.freeSection") : place ? local(place.title) : getLang() === "ja" ? pin.ja : pin.en;
  const description = manualFloor ? t("taki.manualHint") : place ? local((closeup || place).description) : pin.booth ? t("taki.podArea") : "";
  const reservation = manualFloor ? null : place?.reservationSpace || pin?.en;
  const floor = manualFloor || scene.floor;
  const selectedId = manualFloor ? null : place?.id;

  useEffect(() => { setManualFloor(null); }, [scene]);
  useEffect(() => {
    if (!active || !selectedId) return;
    const rail = track.current;
    const item = rail?.querySelector('[aria-pressed="true"]');
    if (!item) return;
    // Only scroll the filmstrip, preserving the shell and canvas position.
    const left = item.offsetLeft, right = left + item.offsetWidth;
    if (left < rail.scrollLeft || right > rail.scrollLeft + rail.clientWidth) {
      rail.scrollTo({ left: left - (rail.clientWidth - item.offsetWidth) / 2,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }, [selectedId, active, immersive]);
  useEffect(() => {
    if (!immersive || !active) return;
    const escape = event => { if (event.key === "Escape") setImmersive(false); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [immersive, active]);

  return <section className={s.guide} data-immersive={immersive || undefined} aria-label={t("taki.visitGuide")}>
    <header className={s.mast}>
      {onBack && <button type="button" className={s.back} aria-label={t("common.back")} onClick={onBack}>{I.back}</button>}
      <div className={s.brand}><h1 lang="en">Taki Plaza</h1><span>{t("taki.visitGuide")}</span></div>
      <div className={s.hours}><span data-open={isOpen}>{openLabel}</span><time>{hours}</time></div>
      <button className={s.schedule} type="button" onClick={() => onSchedule()}>{I.cal}{t("taki.availability")}</button>
    </header>
    <div className={s.exhibit}>
      <div className={s.stage}><Model focus={modelScene} onSpaceSelect={onRoom} onManualCut={setManualFloor} onOverview={() => onStop(stops[0])}
        immersive={immersive} onToggleImmersive={() => setImmersive(v => !v)} /></div>
      <div className={s.caption}>
        <div aria-live="polite" aria-atomic="true">
          <div key={title} className={s.captionContent}>
            <div className={s.location}>{I.pin}{level(floor)}</div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
        </div>
        {place?.closeup && <div className={s.viewChoices} role="group" aria-label={title}>
          <button type="button" aria-pressed={!!closeup} onClick={() => setCloseupScene(scene)}>{local(place.closeup.title)}</button>
          <button type="button" aria-pressed={!closeup} onClick={() => setCloseupScene(null)}>{local(place.mainView)}</button>
        </div>}
        {reservation && <button type="button" className={s.link} onClick={() => onSchedule(reservation)}>{t("taki.placeSchedule")} <span aria-hidden="true">→</span></button>}
        {selectedId === "overview" && <div className={s.entryActions}>
          <button type="button" className={s.startVisit} onClick={() => onStop(stops[1])}>{t("taki.enterVisit")} <span aria-hidden="true">→</span></button>
          {onNavigate && <button type="button" className={s.link} onClick={() => onNavigate("taki")}>{t("taki.route")} <span aria-hidden="true">↗</span></button>}
        </div>}
      </div>
    </div>
    <nav className={s.dock} aria-label={t("taki.choosePlace")}>
      <div className={s.dockHead}><h2>{t("taki.choosePlace")}</h2>
        <div className={s.pager}>
          {selectedId && <span aria-hidden="true">{index + 1} / {stops.length}</span>}
          <button type="button" aria-label={t("taki.prevPlace")} onClick={() => onStop(stops[index < 1 ? stops.length - 1 : index - 1])}>‹</button>
          <button type="button" aria-label={t("taki.nextPlace")} onClick={() => onStop(stops[(index + 1) % stops.length])}>›</button>
        </div>
      </div>
      <div className={s.track} ref={track}>
        {stops.map(stop => <button type="button" key={stop.id} className={s.tile}
          aria-pressed={stop.id === selectedId} aria-label={level(stop.floor) + " · " + local(stop.title)}
          onClick={() => onStop(stop)}>
          <div className={s.thumb}><img src={"/map-3d/taki-guide/" + stop.id + ".webp"} alt="" draggable="false" /></div>
          <span className={s.tileText}><small>{level(stop.floor)}</small><strong>{local(stop.title)}</strong></span>
        </button>)}
      </div>
    </nav>
  </section>;
}
