"use client";

import { useEffect, useId, useRef, useState } from "react";
import { getLang, t } from "../i18n.js";
import { TAKI_CUT_Y, TAKI_FLOOR_Y } from "../takiPlazaSection.js";
import { TAKI_ROOM_PINS } from "../takiPlazaRooms.js";
import { TAKI_GUIDE_STOPS } from "../takiPlazaGuide.js";
import { I } from "../icons.jsx";
import { bindModelGestures } from "./takiModelGestures.js";
import styles from "./TakiPlazaModel.module.css";

const levels = ["all", "3F", "2F", "1F", "B1F", "B2F"];
const highest = TAKI_CUT_Y.all, lowest = TAKI_CUT_Y.B2F;

function exposedFloor(height) {
  if (height >= highest) return "all";
  return levels.slice(1).find(floor => height > TAKI_FLOOR_Y[floor] + 0.12) || "B2F";
}

export default function TakiPlazaModel({ focus, onSpaceSelect, onManualCut, onOverview, immersive, onToggleImmersive }) {
  const stage = useRef(null), viewport = useRef(null), engine = useRef(null);
  const cut = useRef(highest), animation = useRef(0);
  const [height, setHeight] = useState(highest);
  const [railOpen, setRailOpen] = useState(false);
  const [replay, setReplay] = useState(0), [playing, setPlaying] = useState(false);
  const [changing, setChanging] = useState(false);
  const [atEyeLevel, setAtEyeLevel] = useState(false);
  const transitionTimer = useRef(0);
  const screen = useRef([.5,.5]);
  const expanded = useRef(immersive);
  const lastRequest = useRef(null);
  const [status, setStatus] = useState("loading"), [attempt, setAttempt] = useState(0);
  const railId = useId();
  const floor = exposedFloor(height);
  const description = floor === "all" ? t("taki.wholeModel") : t("taki.floorSection", { floor });
  const english = getLang() !== "ja";
  const story = focus.id === "overview" ? null : focus.story;

  function applyCut(value) {
    cut.current = value;
    setHeight(value);
    engine.current?.setCut(value >= highest ? Infinity : value);
  }

  useEffect(() => {
    let alive = true, controller, unbind, observer;
    async function start() {
      try {
        const { createTakiPreview } = await import("../takiPlazaPreview.js");
        if (!alive) return;
        controller = createTakiPreview(stage.current, project => {
          for (const pin of viewport.current?.querySelectorAll("[data-pos]") || []) {
            const position = pin.dataset.pos.split(",").map(Number);
            // Anchor the stairs to their visible portion as the cut crosses the flight.
            position[1] = Math.min(position[1], cut.current - 0.02);
            const [x,y] = project(position);
            pin.style.left = x + "px";
            pin.style.top = y + "px";
          }
        }, TAKI_GUIDE_STOPS[0].camera);
        engine.current = controller;
        function align() {
          const width = stage.current?.clientWidth;
          if (!width) return;
          screen.current = width <= 700 || expanded.current ? [.5,.50] : [.60,.48];
          controller.setScreen(screen.current);
        }
        align();
        observer = new ResizeObserver(align);
        observer.observe(stage.current);
        controller.setCut(cut.current >= highest ? Infinity : cut.current);
        await controller.load();
        if (!alive) return;
        unbind = bindModelGestures(viewport.current, controller);
        setStatus("ready");
      } catch {
        if (alive) setStatus("error");
      }
    }
    start();
    return () => { alive = false; observer?.disconnect(); unbind?.(); controller?.dispose(); engine.current = null; };
  }, [attempt]);

  useEffect(() => {
    expanded.current = immersive;
    const width = stage.current?.clientWidth;
    if (!width) return;
    screen.current = width <= 700 || immersive ? [.5,.5] : [.60,.48];
    engine.current?.setScreen(screen.current);
  }, [immersive]);

  useEffect(() => {
    if (status !== "ready") return;
    let current = true;
    const previous = lastRequest.current;
    lastRequest.current = focus;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function enter() {
      setAtEyeLevel(Boolean(story));
      setChanging(false);
      if (story) {
        setRailOpen(false);
        applyCut(highest);
        setPlaying(!reduced);
        engine.current.visit(story, {
          duration: story.duration ?? 3200, immediate: reduced,
          onFinish: () => { if (current) setPlaying(false); },
        });
        return;
      }
      setPlaying(false);
      const instant = !previous || previous.story || reduced;
      engine.current.focusPlace(focus.camera, { screen: screen.current, duration: instant ? 0 : 650 });
      const target = focus.cut ?? TAKI_CUT_Y[focus.floor] ?? highest;
      const start = cut.current;
      if (instant || start === target) { applyCut(target); return; }
      const started = performance.now();
      function advance(now) {
        const fraction = Math.min(1, (now - started) / 450);
        const eased = fraction * fraction * (3 - 2 * fraction);
        applyCut(fraction >= 1 ? target : start + (target - start) * eased);
        if (fraction < 1) animation.current = requestAnimationFrame(advance);
      }
      animation.current = requestAnimationFrame(advance);
    }
    // Change floors behind a short dissolve, then walk only within the new room.
    if (previous && (story || previous.story) && !reduced) {
      setChanging(true);
      transitionTimer.current = window.setTimeout(enter, 160);
    } else enter();
    return () => {
      current = false;
      clearTimeout(transitionTimer.current);
      cancelAnimationFrame(animation.current);
    };
  }, [focus, status, story, replay]);

  function playOrSkip() {
    if (!playing && !changing) { setReplay(n => n + 1); return; }
    clearTimeout(transitionTimer.current);
    setChanging(false);
    setAtEyeLevel(true);
    applyCut(highest);
    engine.current?.visit(story, { immediate:true });
    setPlaying(false);
  }

  function sliderMoved(event) {
    cancelAnimationFrame(animation.current);
    applyCut(event.currentTarget.valueAsNumber);
    onManualCut(exposedFloor(event.currentTarget.valueAsNumber));
  }
  return <section className={styles.viewer} aria-label={t("taki.floorGuide")} data-view={atEyeLevel ? "visit" : "model"} data-playing={playing}>
    <div ref={viewport} className={styles.viewport} tabIndex={status === "ready" ? 0 : -1}
      role="group" aria-label={t(story ? "taki.lookAround" : "taki.directControls")} data-ready={status === "ready"}>
      <div ref={stage} className={styles.canvas} />
      {!story && TAKI_ROOM_PINS.map(room => {
        const label = english ? room.en : room.ja;
        const active = room.en === focus?.space || room.ja === focus?.space;
        return <button key={room.en} type="button" data-pos={room.position.join(",")} data-booth={room.booth}
          data-active={active} className={styles.pin} hidden={status !== "ready" || floor !== room.floor || height < TAKI_FLOOR_Y[room.floor] + 0.7}
          aria-label={label} title={label} aria-pressed={active} onClick={() => onSpaceSelect(room)}>
          <span className={styles.dot}>{room.booth}</span>
          {(!room.booth || active) && <span className={styles.pinLabel}>{label}</span>}
        </button>;
      })}
    </div>
    <div className={styles.dissolve} aria-hidden="true" data-covered={changing} />
    <div className={styles.tools}>
      {story ? <>
        <button type="button" onClick={playOrSkip} disabled={status !== "ready"}>{playing || changing ? <span aria-hidden="true">»</span> : I.reset}
          {t(playing || changing ? "taki.skipVisit" : "taki.replayVisit")}</button>
        <button type="button" onClick={onOverview}>{I.map}{t("taki.overviewModel")}</button>
      </> : <button type="button" aria-expanded={railOpen} aria-controls={railId + "-panel"} onClick={() => setRailOpen(!railOpen)}>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="m2 7 8-4 8 4-8 4zM2 10.5l8 4 8-4M2 14l8 4 8-4"/></svg>{t("taki.cutLabel")}
      </button>}
      <button type="button" aria-pressed={immersive} aria-label={t(immersive ? "taki.showGuide" : "taki.expandGuide")} title={t(immersive ? "taki.showGuide" : "taki.expandGuide")} onClick={onToggleImmersive}>
        {immersive ? I.x : <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M7.5 3H3v4.5M12.5 3H17v4.5M17 12.5V17h-4.5M7.5 17H3v-4.5"/></svg>}
      </button>
    </div>
    <div id={railId + "-panel"} className={styles.rail} hidden={!railOpen || !!story}>
      <label htmlFor={railId}>{floor === "all" ? t("taki.whole") : floor}</label>
      <div className={styles.scale} style={{ "--cut-thumb": (highest - height) / (highest - lowest) * 100 + "%" }}>
        <div className={styles.ticks} aria-hidden="true">
          {levels.map(level => <span key={level} data-selected={level === floor}
            style={{ top: (highest - TAKI_CUT_Y[level]) / (highest - lowest) * 100 + "%" }}>
            {level === "all" ? t("taki.whole") : level}
          </span>)}
        </div>
        <input id={railId} type="range" aria-label={t("taki.cutHeight")} aria-orientation="vertical"
          aria-valuetext={description} min={lowest} max={highest} step="0.1" value={height} onChange={sliderMoved} />
      </div>
    </div>
    {status !== "ready" && <div className={styles.status} role="status">
      {status === "loading" ? t("taki.modelLoading") : <button type="button"
        onClick={() => { setStatus("loading"); setAttempt(v => v + 1); }}>{t("taki.retryModel")}</button>}
    </div>}
    <div className={styles.hint}>
      {!story && floor === "B1F" && <span>{t("taki.podArea")} · </span>}
      <span className={styles.mouseHint}>{t(story ? "taki.visitMouse" : "taki.orbitMouse")}</span>
      <span className={styles.touchHint}>{t(story ? "taki.visitTouch" : "taki.orbitTouch")}</span>
    </div>
  </section>;
}
