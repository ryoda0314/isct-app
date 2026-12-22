// キャンパスナビの「3D表示」。MapLibre GL（window.maplibregl・shared.jsx の useMapLibre で読み込む）に、
// イラスト地図と同じデータで建物を立ち上げて描く。現在地・目的地・ルート・案内中の追従は NavigationView から props で受け取る。
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { T } from "../theme.js";
import { t } from "../i18n.js";
import { EMPTY_FC, LAMP_LIGHT_BEFORE, LAMP_LIGHT_LAYER, LAMP_LIGHT_SOURCE, ML_ZOOM_OFFSET, PITCH, PITCH_GUIDE, ROUTE_COL, ROUTE_DOT, STATIC_DEM, TERRAIN_EXAG, applyLook, buildCampus3D, buildingsFC, circleFC, coverZoom, lampLightOpacity, linesFC, makeConstrain, maxPitchAt, pointsFC, regionOf, roofAt, routeCasing, routeWidth, spotOutline, streetsFC } from "../campusMap3d.js";
import { FIXED as FIXED_SUN, LOOK_MODES, flashLight, lookClock, lookFor } from "../campus3dSky.js";
import { createSkyLayer, rgbHex } from "../campus3dSkyLayer.js";
import { moonFromEye } from "../campus3dMoonSurface.js";
import { buildVeg, createVegLayer } from "../campus3dVeg.js";
import { startCanopy } from "../campus3dCanopyClient.js";
import { attachTreeShade } from "../campus3dTreeShade.js";
import { townBlocks, townTrees, avenueTrees, townShadeTrees } from "../campus3dTown.js";
import { buildCoverMap, createPrecipLayer } from "../campus3dPrecip.js";
import { promenadeSurface } from "../campus3dPromenadePlan.js";
import { envAt, weatherCreate, weatherStep, previewWeather } from "../campus3dEnv.js";
import { WeatherMenu } from "./CampusWeather.jsx";
import { StarHeading, StarPicker } from "./CampusStarGuide.jsx";
import { onWorldClock, worldClock, worldDay, worldIsSet, worldNow } from "../campus3dClock.js";
import { signalPreview, previewStep } from "../campus3dSignalPreview.js";
import { BURN_MAXZOOM, dem, demTileUrl, registerDemProtocol, updateTerrainSource } from "../campusDem.js";
import { attachPaving } from "../campus3dPaving.js";
import { walkPointer } from "../campus3dPointer.js";
import { ROUTE_ON_BRIDGE, buildingOpenings, buildingRoof, burnsGround, detailView, eraKey, featuresAt, featuresBounds, floorLevels, isPaint, pointInRing, prepareBridge, replacedBuildings, splitByBridges, stairsPath, toLngLat, toXY } from "../campus3dFeatures.js";
import { cutFloorRegions, floorG0, floorLabels } from "../campus3dInterior.js";
import { buildMesh, buildRibbons, setMeshPacking, worldOf } from "../campus3dMesh.js";
import { createDoorsLayer, createExtrasLayer, createLightsLayer, createTrainsLayer, createVehiclesLayer } from "../campus3dLayer.js";
import { stationService } from "../campus3dRailService.js";
import { createStationDisplayLayer } from "../campus3dDepartureLayer.js";
import { campusNames } from "../campus3dLabels.js";
import { tuneTerrainPool } from "../campus3dTerrainPool.js";
import { buildingTargets, pickBuilding } from "../campus3dPick.js";
import { arrivalPath, arrivalView, atThreshold, followsDoor } from "../campus3dArrival.js";
import { keepRoomInteriors, ringDistance, tourInteriors, tourSpawn, walkingLanding, walkingRoomAt, WALK_VIEWS } from "../campus3dScenery.js";
import { isOpenAirTour, openAirInteriors } from "../campus3dOpenAirRooms.js";
import { rememberFooting, sameFooting } from "../campus3dWalkReturn.js";
import { WalkViews, WalkKeys, walkViewCss } from "./CampusWalkViews.jsx";
import CampusFloorSelector from "./CampusFloorSelector.jsx";
import { CAR, DRONE, VEHICLE_KINDS, angDiffV, bikeFits, carFits, dismountSpot, fwdOf, leftOf, loadVehicles, parkRide, pickVehicle, placeVehicle, saveVehicles, stepBike, stepCar, stepDrone, stepJet, vehicleBlocks, vehicleCamera } from "../campus3dVehicles.js";
import { peerFrameMeshes, vehicleFrameMeshes } from "../campus3dVehicleMesh.js";
import { motorAudio } from "../campus3dMotorAudio.js";
import { PEER_PHRASES } from "../campus3dPeers.js";
import { MapVehicles } from "./MapVehicles.jsx";
import { doorBatches, roomDoorBlocked, stepDoors } from "../campus3dDoors.js";
import { collectLifts, liftBlocked, liftClock, liftFloors, liftBatches, liftPick, liftState, pressButton, stepLift } from "../campus3dLift.js";
import { collectSeats, seatPick, sitPose } from "../campus3dSeats.js";
import { GATE_OPEN_MS, collectInteract, gateBlocked, laneDoors, pickInteract } from "../campus3dInteract.js";
import { IC_FARE, ITEMS, SLOTS, buyDrink, chargeIc, hasItem, loadInventory, saveInventory, takeItem, yen } from "../campus3dInventory.js";
import { MapInventory, itemUseLabel } from "./MapInventory.jsx";
// スマホのナビ（2026-11-17）：経路はアプリのナビと同じ（computeRoute）、世界の道に描く帯（campus3dGuide）、スマホの画面（MapPhone）
import { NAV_SPOTS, computeRoute, navGraph } from "../hooks/useNavigation.js";
import { buildGuide, createGuideLayer, nextManeuver } from "../campus3dGuide.js";
import { MapPhone, fmtDist } from "./MapPhone.jsx";
import { campusFixtures, lampBounds, lampLightCanvas, lampMesh, streetLamps } from "../campus3dLamps.js";
import { STREET_VIEWS, streetViewEye, streetViewSpawn } from "../campus3dStreetViews.js";
import { CAMPUS_VIEWS, MONUMENT_VIEWS, PHOTO_GROUPS, PHOTO_VIEWS } from "../campus3dPhotoViews.js";
import { EYE, PITCH as WALK_PITCH, ROUTE_SPEED, SPEED, SPRINT_FOV, TURN as TURN_DEG, VIEW_D, WALK_FOV, WALK_MAX_ZOOM, eyeCamera, overviewEye, walkCameraDistance, stepBody, stepFly, stepRoute, stepWalkView, walkWorld } from "../campus3dWalk.js";
import { TWIN_SCALES, TWIN_WALLS, TWIN_YAW_GAINS, twinCalCancel, twinCalStart, twinConnect, twinCreate, twinDisconnect, twinFake, twinHaptics, twinInput, twinLevel, twinLine, twinRelease, twinSend, twinSet, twinSupported, twinTilt } from "../campus3dTwin.js";
import { MapDebugMarks } from "./MapDebugMarks.jsx";
import { MapEnvDebug } from "./MapEnvDebug.jsx";
import { mountPavement } from "../campus3dPavementColors.js";
import { TRAINS_URL, prepareTrains, serviceClock, setTrackHeights, trackBounds, trainMesh, trainsAt } from "../campus3dTrains.js";
import { PSD_LAYER_ID, preparePsd, psdMesh, psdOpen } from "../campus3dPsd.js";
import { ESC_LAYER_ID, escalatorMesh, prepareEscalators } from "../campus3dEscalator.js";
import { DEPARTURES_URL, LED_LAYER_ID, departuresRowsKey, departuresRowsMesh, departuresScrollKey, departuresScrollMesh, hasScrollBoards, prepareDepartureBoards } from "../campus3dDepartures.js";
import { MCLOCK_LAYER_ID, mathClockKey, mathClockMesh } from "../campus3dMathClock.js";
import { TERRAIN } from "../campusTerrain.js";
// ── スマホで開けるように（2026-11-17。本番で三角形 320 万枚・頂点 384 MB になり、スマホのタブが落ちた）──
// 1) 形の頂点を詰める（campus3dMesh の setMeshPacking：法線 Int8・色 Uint8。どの端末でも）
setMeshPacking(true);
// 2) スマホ・タブレット（lite）では、建物の中（階 floor）を描くのは見ている所の近くの建物だけ。遠くの建物は外側の殻だけ
//    （ガラスごしに中は見えない）。減らすのは描く形だけ：歩く世界・地面の掘り方・扉・エレベーターは全部の階のまま（view）。
//    近づいたら LITE_NEAR.in m で入れ、離れたら .out m で外す（境目で行ったり来たりして作り直さないように差をつける）。
//    歩いていないときは、地図の中心で見る（zoom がこれより引いていたら中は作らない）。
//    試すとき：localStorage の "cb3-lite" を "1"（PC でも lite）か "0"（スマホでも全部）に
// 2026-11-26（ユーザー「歩いてみるやｖキャンパスを開くと落ちてしまう」）：スマホで歩きはじめるたびに半径 100 m の建物の中まで入れて形を丸ごと
// 作り直し、Worker の中に作るあいだの一時的な配列が 1 GB ほど残っていた（GC が走るまで返らない）。そこで lite は：
//    ・地図を見ているだけ（詳細モードでない）のときは中を作らない（前に作った中は、外すためだけに作り直さない）
//    ・歩いているときは、入っている・すぐそばの建物だけ（walkIn m で入れ walkOut m で外す）。歩きはじめて walkDelayMs は作り直さない
//      （歩く世界・地図のタイルの読み込みと重ねない）
//    ・詳細モードは今までどおり、地図の中心から in / out m
// 2026-11-26（ユーザー「最初は動くようになったがしばらく移動していたらまた落ちてしまった」）：近くの建物が変わったときに作り直すのは
// 建物の中の形だけ（1〜30 MB。前はキャンパス全体の 120〜150 MB）になったので、歩きはじめに待つのは 3 秒に
const LITE_NEAR = { in: 100, out: 160, minZoom: 16.5, everyMs: 800, gapMs: 2500, walkIn: 8, walkOut: 25, walkDelayMs: 3000 };
// （MapLibre のタイルの細かさ setSourceTileLodParams は変えない：目の高さで試すと、値を変えてもタイルの数はほぼ同じ（1 つの source で
// 22 枚ほど）か、小さくすると逆に何倍にもふえて、WebKit で 1 フレーム 4 万回描いて止まった。2026-11-26）
// スマホで歩いているあいだに落ちたか（iPhone はメモリが足りないとタブを読み込み直す）：歩きはじめに印を置き、ふつうにやめたら消す。
// 読み込み直したときに印が残っていれば、このタブのあいだは軽い表示（safe：歩くあいだ建物の中を作らない・電車を描かない・描く画素比 1.5）
const WALK_CRASH_KEY = "cb3-walk-live";
const WALK_SAFE_KEY = "cb3-walk-safe";
const walkSafeMode = (() => {
  let v = null;
  return () => {
    if (v != null) return v;
    v = false;
    try {
      const ss = window.sessionStorage;
      if (ss.getItem(WALK_CRASH_KEY)) {
        ss.removeItem(WALK_CRASH_KEY);
        ss.setItem(WALK_SAFE_KEY, "1");
      }
      v = ss.getItem(WALK_SAFE_KEY) === "1";
    } catch {
      /* 読めなければふつう */
    }
    return v;
  };
})();
const markWalkLive = (on) => {
  try {
    if (on) window.sessionStorage.setItem(WALK_CRASH_KEY, String(Date.now()));
    else window.sessionStorage.removeItem(WALK_CRASH_KEY);
  } catch {
    /* 覚えられなくてもよい */
  }
};
const isLiteDevice = () => {
  try {
    const o = window.localStorage.getItem("cb3-lite");
    if (o === "1") return true;
    if (o === "0") return false;
  } catch {
    /* 読めなければ端末で決める */
  }
  const ua = navigator.userAgent || "";
  return /Android|iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); // iPadOS は Mac と名のる
};
// 地形の描き方を軽く（2026-11-24。スマホの歩く画面で、地形だけ 1 フレーム 400 万枚・地面に貼る絵が 1 枚 8 MB × 30 枚だった）
// ・網目：標高のデータはズーム 18（1 px ≒ 0.5 m）まで。それより細かいタイル（歩くとカメラの近くに 10 枚ほど）は、網目をデータの
//   細かさまで減らしても形は同じ（192 → 16〜128）。歩いているあいだは、遠いタイル（150 m より先は 96、400 m より先は 48）も粗く
// ・lite（スマホ）：地面に貼る絵（RenderToTexture）を 1 枚 512 px に（既定は 1024 px：1 枚 8 MB）
// どちらも MapLibre の内部（meshSize と同じ）。地形を入れ直すと消えるので、入れ直したあとも呼ぶ
// スマホ：マーカー（建物の名前・駅名）を地形の陰で薄くする仕事（Marker._updateOpacity）をしない。マーカーごとに 0.1 秒おきに
// 地面の高さを測り、奥行きを GPU から読んで比べる（readPixels で GPU を待たせる。俯瞰で回した 9 秒のうち 3 秒がこれだった）。
// 建物の名前は屋上に立つので、地形の陰になるのはまれ。地図（マーカー）を作る前に、型に一度だけ当てる
function noMarkerFade(ml) {
  const MP = ml?.Marker?.prototype;
  if (MP && !MP.cbNoFade && typeof MP._updateOpacity === "function") {
    MP._updateOpacity = function () {};
    MP.cbNoFade = true;
  }
}
const TERRAIN_LOD = { near: 150, far: 400 };
// スマホで歩くあいだ、MapLibre がタイルの範囲を測り直す（style の 19 の source と地形のそれぞれで coveringTiles。目の高さでは 1 回に
// 何千ものタイルの箱を作る）のを間引く。前に測ったときから TILE_GAP.ms たっていなくて、目が TILE_GAP.m も動かず、向き・傾きも
// TILE_GAP.deg 未満なら測り直さない（まわりを見回すときは毎フレーム測る）。2026-11-28（ユーザー「ずっと動かしてると落ちる」）：
// 歩いた 150 秒に、MapLibre だけで 21 GB の一時的な物を作り（その半分がタイルの箱）、JS のヒープが 2.5 GB まで膨らんでいた
const TILE_GAP = { ms: 250, m: 1, deg: 1.5, zoom: 0.05 };
function tileGate(map, active) {
  if (map.cbTileGate) return map.cbTileGate;
  const last = {};
  let timer = 0;
  const sig = () => {
    const t = map.transform;
    return { at: performance.now(), lng: t.center.lng, lat: t.center.lat, b: t.bearing, p: t.pitch, z: t.zoom };
  };
  const still = (a, b) => {
    const dy = (a.lat - b.lat) * 111320, dx = (a.lng - b.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180);
    let db = Math.abs(a.b - b.b) % 360;
    if (db > 180) db = 360 - db;
    return Math.hypot(dx, dy) < TILE_GAP.m && db < TILE_GAP.deg && Math.abs(a.p - b.p) < TILE_GAP.deg && Math.abs(a.z - b.z) < TILE_GAP.zoom;
  };
  // kind（"style"・"terrain"）の測り直しを今回とばすなら true。とばしたら TILE_GAP.ms あとに描き直して、最後の位置でも必ず測る
  map.cbTileGate = (kind) => {
    if (!active()) {
      last[kind] = null;
      return false;
    }
    const now = sig();
    const prev = last[kind];
    if (prev && now.at - prev.at < TILE_GAP.ms && still(now, prev)) {
      if (!timer) {
        timer = setTimeout(() => {
          timer = 0;
          try {
            if (map._update) map._update();
            else map.triggerRepaint();
          } catch {
            /* 地図がもうない */
          }
        }, TILE_GAP.ms);
      }
      return true;
    }
    last[kind] = now;
    return false;
  };
  return map.cbTileGate;
}
function tuneTerrain(map, { walking, lite }) {
  const tr = map?.terrain;
  if (!tr || tr.cbTuned) return;
  tr.cbTuned = true;
  try {
    if (typeof tr.getTerrainMesh === "function") {
      const own = tr.getTerrainMesh.bind(tr);
      const meshes = {};
      const ML = window.maplibregl;
      tr.getTerrainMesh = (tileId) => {
        let n = tr.meshSize;
        const z = tileId?.overscaledZ ?? tileId?.canonical?.z ?? 0;
        if (z >= 18) n = Math.min(n, Math.max(16, 2 ** (26 - z)));
        if (walking() && tileId?.canonical && ML?.MercatorCoordinate) {
          const cam = ML.MercatorCoordinate.fromLngLat(map.transform.getCameraLngLat());
          const c = tileId.canonical, k = 1 / 2 ** c.z, x0 = c.x * k, y0 = c.y * k;
          const dx = Math.max(x0 - cam.x, 0, cam.x - (x0 + k)), dy = Math.max(y0 - cam.y, 0, cam.y - (y0 + k));
          const m = Math.hypot(dx, dy) / cam.meterInMercatorCoordinateUnits();
          if (m > TERRAIN_LOD.far) n = Math.min(n, 48);
          else if (m > TERRAIN_LOD.near) n = Math.min(n, 96);
        }
        if (n >= tr.meshSize) return own(tileId);
        if (!meshes[n]) {
          const keep = tr._meshCache, size = tr.meshSize;
          tr._meshCache = {};
          tr.meshSize = n;
          try { meshes[n] = own(tileId); } finally { tr._meshCache = keep; tr.meshSize = size; }
        }
        return meshes[n];
      };
    }
    // MapLibre の depthAtPoint は、描く画素比を決めたとき（pixelRatio。スマホで 2 倍まで）読む点をずらさない（奥行きの絵の大きさは
    // CSS の大きさ × pixelRatio / devicePixelRatio、pointCoordinate はずらしている）→ 建物の名前のマーカーが地形の陰と判定されて薄くなった。
    // 読む点をそろえる（地形の型に一度だけ。歩くあいだ depthAtPoint を差しかえ、やめたら delete で型のものに戻すので、型に当てる）
    // スマホ（lite）では地形の奥行きを読まない（いつも手前＝マーカーは薄くしない）：MapLibre はマーカー（建物の名前・駅名）ごとに 0.1 秒おきに
    // 奥行きを GPU から 1 点ずつ読み（readPixels。GPU を待たせる）、開くときだけで 1.4 秒かかっていた（スマホの GPU ほど重い）。
    // 建物の名前は屋上に立つので、地形の陰になるのはまれ
    const TP = Object.getPrototypeOf(tr);
    if (TP && !TP.cbDepthScaled && typeof TP.depthAtPoint === "function") {
      const ownDepth = TP.depthAtPoint;
      TP.depthAtPoint = function (p) {
        if (lite) return 1;
        const k = (this.painter?.pixelRatio || 1) / (window.devicePixelRatio || 1);
        return ownDepth.call(this, k === 1 || !p ? p : { x: Math.round(p.x * k), y: Math.round(p.y * k) });
      };
      TP.cbDepthScaled = true;
    }
    // 地図を作る前に止めた（noMarkerFade）が、それより前に薄くなったマーカーがあれば戻す
    if (lite) {
      noMarkerFade(window.maplibregl);
      map.getContainer().querySelectorAll(".maplibregl-marker").forEach((el) => {
        el.style.opacity = "";
        el.classList.remove("maplibregl-marker-covered");
      });
    }
    // MapLibre は地面に貼る層の準備（RenderToTexture.prepareForRender）で、データのタイルごとに重なる地形のタイルと行列を毎フレーム
    // 作り直す（_getTerrainCoordsForRegularTile。歩く画面で CPU の 2 割強、行列の配列も毎フレーム作って捨てる）。答えはタイルの番号と
    // 地形のタイルの組だけで決まるので、組が変わらないあいだは前の答えを使う
    const tm = tr.tileManager;
    if (tm && typeof tm._getTerrainCoordsForRegularTile === "function" && !tm.cbMemo) {
      const ownCoords = tm._getTerrainCoordsForRegularTile.bind(tm);
      const memo = new Map();
      let keysRef = null, keysSig = "";
      tm._getTerrainCoordsForRegularTile = (tileID) => {
        if (keysRef !== tm._renderableTilesKeys) {
          keysRef = tm._renderableTilesKeys;
          const sig = keysRef.join();
          if (sig !== keysSig) {
            keysSig = sig;
            memo.clear();
          }
        }
        let c = memo.get(tileID.key);
        if (!c) {
          c = ownCoords(tileID);
          if (memo.size > 5000) memo.clear();
          memo.set(tileID.key, c);
        }
        return c;
      };
      tm.cbMemo = true;
    }
    // スマホで歩くあいだ：地形のタイルの範囲（標高のタイルと地面に貼るタイル。毎フレーム coveringTiles を 2 回）も、目がほとんど
    // 動いていなければ測り直さない（tileGate）
    if (lite && tm && typeof tm.update === "function" && !tm.cbGated) {
      const gate = tileGate(map, walking);
      const ownUpdate = tm.update.bind(tm);
      tm.update = (transform, terrain) => {
        if (gate("terrain")) return;
        ownUpdate(transform, terrain);
      };
      tm.cbGated = true;
    }
    tuneTerrainPool(tr, map.painter?.renderToTexture, lite);
  } catch (err) {
    console.warn("[3D map] terrain tune:", err?.message || err);
  }
}
// スマホでも全部の建物の中を一度だけ作る（近くの建物が変わるたびに作り直さない。遠い中は描くときに間引く）。試すとき localStorage "cb3-inside" = "all"
const liteInsideAll = () => { try { return window.localStorage.getItem("cb3-inside") === "all"; } catch { return false; } };
// 見え方（昼・夕方・夜の固定）より、デバッグで決めた時刻（世界の時計）を先にする（固定のままだと時刻を変えても太陽が動かない）
const effLook = (m) => (m !== "auto" && worldIsSet() ? "auto" : m);
import { cutPassages, loadClipper } from "../campus3dBuildings.js";
import { buildMeshOff, meshWorkerReady } from "../campus3dMeshClient.js";

const rgbaOf = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
};
const NO_FEATURES = [];
function PhotoOptions() {
  return <><optgroup label="手島精一像と広場">{MONUMENT_VIEWS.map(v =>
    <option key={v.id} value={v.id}>{v.label}</option>)}</optgroup>{PHOTO_GROUPS.map((label, i) => (
    <optgroup key={label} label={label}>
      {PHOTO_VIEWS.filter(v => v.group === i).map(v => (
        <option key={v.id} value={v.id}>{v.number} · {v.label}</option>
      ))}
    </optgroup>
  ))}</>;
}
const PIN_SVG = (col) => `<svg width="36" height="46" viewBox="0 0 36 46"><path d="M18 44C18 44 3 29.5 3 18a15 15 0 0130 0c0 11.5-15 26-15 26z" fill="${col}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="18" cy="18" r="5.5" fill="#fff"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
// a から見た b の方位（度, 北=0, 時計回り）
const bearingOf = (a, b) => {
  const r = Math.PI / 180;
  const y = Math.sin((b.lng - a.lng) * r) * Math.cos(b.lat * r);
  const x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lng - a.lng) * r);
  return ((Math.atan2(y, x) / r) + 360) % 360;
};
const routeKey = (r) => (r?.length > 1 ? r : null);
const MPP0 = 78271.517 * Math.cos((35.6058 * Math.PI) / 180); // ズーム 0 で 1px あたり何 m か
const PITCH_FIT = 45; // ルート全体などを見せるときの傾き
const GUIDE_FOCUS = 0.3; // 案内中は画面の上 30% を空けて、現在地を下寄りに置く（先の道が見えるように）
const ZOOM_CLASSES = ["cb3-z-lo", "cb3-z-mid", "cb3-z-hi", "cb3-z-max"];
const NO_PAD = { top: 0, bottom: 0, left: 0, right: 0 }; // 案内中に下げた現在地の位置を、ほかの移動では戻す
// 道路・通路の脇に街灯を自動で立てるか（campus3dLamps.js の streetLamps）。実物にない場所にも立つので止めている
// （2026-11-07、ユーザー「アプリ自動街灯いらない」）。止めると、夜に道に落ちる光の輪も出ない
const AUTO_STREET_LAMPS = false;
// MapLibre は地形の陰に入ったマーカーを薄くする（建物のラベルはそのまま）。駅名・ピン・現在地は谷にあっても必ず見せる
const ALWAYS = { opacityWhenCovered: "1" };

// 2D のイラスト地図と同じ見え方の規則（Leaflet のズーム 16.5 / 17.6 / 19 = MapLibre の 15.5 / 16.6 / 18）
const CSS = `
${walkViewCss}
.cb3-map.maplibregl-map{font:inherit}
.cb3-map .maplibregl-canvas{outline:none}
.cb3-haze{position:absolute;left:0;right:0;top:0;height:27%;pointer-events:none;opacity:0}
.cb3-lbl{white-space:nowrap;font-weight:800;letter-spacing:-.01em;line-height:1;color:var(--cb3-label);pointer-events:none;font-family:inherit;
  text-shadow:0 0 3px var(--cb3-halo),0 0 3px var(--cb3-halo),0 0 2px var(--cb3-halo),0 0 1px var(--cb3-halo)}
.cb3-map-names{position:absolute;inset:0;overflow:hidden;pointer-events:none;contain:strict}
.cb3-map-names>div{position:absolute;top:0;left:0;transition:opacity .15s}
.cb3-map-names .cb-off{opacity:0!important;visibility:hidden}
.cb3-map-names[hidden],.cb3-walking .cb3-map-names{display:none!important}
.cb3-map-names .cb3-sta{display:flex;gap:5px;align-items:center}
.cb3-map-names .cb3-sta:before{content:"";width:9px;height:9px;border-radius:3px;background:#137c77;box-shadow:inset 0 0 0 2px #137c77,inset 0 0 0 3.4px white}
.cb3-map-names .cb3-major.cb3-lbl{font-weight:850;letter-spacing:.005em;background:color-mix(in srgb,var(--cb3-halo) 91%,transparent);padding:5px 8px;border:1px solid rgba(104,126,150,.25);border-radius:7px;box-shadow:0 2px 5px #102b4b20;text-shadow:none}
@media(prefers-reduced-motion:reduce){.cb3-map-names>div{transition:none}}
.cb3-lbl .cb-s{font-size:11px}.cb3-lbl .cb-f{font-size:12.5px}
.cb3-lbl.cb-un{color:var(--cb3-label-muted);font-weight:700}.cb3-lbl.cb-un .cb-f{font-size:10.5px}
.cb3-z-lo .cb3-lbl{display:none}
.cb3-z-mid .cb3-lbl .cb-f{display:none}
.cb3-z-mid .cb3-lbl.cb3-major .cb-f{display:inline;font-size:11px}
.cb3-z-mid .cb3-lbl.cb3-major .cb-s{display:none}
.cb3-z-hi .cb3-lbl .cb-s,.cb3-z-max .cb3-lbl .cb-s{display:none}
.cb3-z-mid .cb3-lbl.cb-sm,.cb3-z-hi .cb3-lbl.cb-sm,.cb3-z-mid .cb3-lbl.cb-un,.cb3-z-hi .cb3-lbl.cb-un{display:none}
.cb3-lbl.cb-hl{display:none!important}
.cb3-lbl.cb-hostcut{display:none!important}
.cb3-pin-name{position:absolute;left:50%;bottom:52px;transform:translateX(-50%);white-space:nowrap;padding:5px 10px;border-radius:10px;background:var(--cb3-halo);color:var(--cb3-accent);
  font-size:14px;font-weight:800;line-height:1.2;box-shadow:0 4px 12px -4px rgba(0,0,0,.35);pointer-events:none;animation:navSlideUp .3s .3s ease-out both}
.cb3-sta{padding:4px 10px;border-radius:9px;background:var(--cb3-station-bg);color:var(--cb3-station);font-size:12px;font-weight:800;white-space:nowrap;
  box-shadow:0 2px 8px rgba(0,0,0,.18);border:1px solid rgba(120,140,160,.35);pointer-events:none;font-family:inherit}
.cb3-z-lo .cb3-sta{font-size:10px;padding:2px 7px}
.cb3-gp{display:flex;flex-direction:column;align-items:center;cursor:pointer;animation:navPinPop .35s cubic-bezier(.34,1.56,.64,1) both}
.cb3-gp-lbl{background:var(--gp);color:#fff;font-size:10px;font-weight:700;padding:3px 8px;border-radius:8px;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.4);border:2px solid #fff;font-family:inherit}
.cb3-gp-stem{width:2px;height:6px;background:#fff;opacity:.7}
.cb3-gp-dot{width:6px;height:6px;border-radius:50%;background:var(--gp);border:1.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3)}
.cb3-z-lo .cb3-gp-lbl,.cb3-z-lo .cb3-gp-stem,.cb3-z-mid .cb3-gp-lbl,.cb3-z-mid .cb3-gp-stem{display:none}
.cb3-z-lo .cb3-gp-dot,.cb3-z-mid .cb3-gp-dot{width:14px;height:14px;border-width:2.5px;margin-bottom:-7px;box-shadow:0 2px 8px rgba(0,0,0,.4)}
.cb3-zoom{position:absolute;right:10px;bottom:24px;display:flex;flex-direction:column;border-radius:14px;overflow:hidden;box-shadow:0 6px 16px -6px rgba(0,0,0,.4);z-index:2;border:1px solid var(--cb3-btn-bd)}
.cb3-zoom button{width:var(--cb3-zoom-w,40px);height:40px;border:none;background:var(--cb3-btn);color:var(--cb3-btn-tx);font-size:20px;line-height:40px;cursor:pointer;padding:0;font-family:inherit}
.cb3-zoom button+button{border-top:1px solid var(--cb3-btn-bd)}
.cb3-look{position:absolute;right:10px;bottom:112px;width:40px;height:40px;border:none;border-radius:14px;background:var(--cb3-btn);color:var(--cb3-btn-tx);
  box-shadow:0 6px 16px -6px rgba(0,0,0,.4);cursor:pointer;z-index:2;display:flex;align-items:center;justify-content:center;padding:0}
.cb3-look-a{position:absolute;right:4px;bottom:3px;font-size:8px;font-weight:800;line-height:1;opacity:.7;font-family:inherit}
.cb3-look-toast{position:absolute;right:58px;bottom:118px;padding:6px 10px;border-radius:10px;background:var(--cb3-btn);color:var(--cb3-btn-tx);font-size:12px;font-weight:700;
  white-space:nowrap;box-shadow:0 6px 16px -6px rgba(0,0,0,.4);z-index:2;pointer-events:none;animation:navSlideUp .2s ease-out}
.cb3-attr{position:absolute;right:0;bottom:0;font-size:9.5px;line-height:1.4;padding:0 5px;border-radius:6px 0 0 0;background:var(--cb3-attr-bg);color:var(--cb3-attr);pointer-events:none;z-index:2}
.cb3-walk{position:absolute;right:10px;bottom:166px;width:40px;height:40px;border:none;border-radius:14px;background:var(--cb3-btn);color:var(--cb3-btn-tx);
  box-shadow:0 6px 16px -6px rgba(0,0,0,.4);cursor:pointer;z-index:2;display:flex;align-items:center;justify-content:center;padding:0}
/* 詳細モード（建物の中）：ボタン・階を選ぶボタン（右の列の左）・部屋の名前 */
.cb3-detail{position:absolute;right:10px;bottom:220px;width:40px;height:40px;border:none;border-radius:14px;background:var(--cb3-btn);color:var(--cb3-btn-tx);
  box-shadow:0 6px 16px -6px rgba(0,0,0,.4);cursor:pointer;z-index:2;display:flex;align-items:center;justify-content:center;padding:0}
.cb3-detail.on{background:var(--cb3-accent);color:#fff}
.cb3-room{padding:3px 8px;border-radius:8px;background:rgba(14,32,48,.78);color:#fff;font-size:11.5px;font-weight:800;white-space:nowrap;pointer-events:none;
  box-shadow:0 2px 8px rgba(0,0,0,.25);font-family:inherit}
.cb3-z-lo .cb3-room,.cb3-z-mid .cb3-room{display:none}
.cb3-walking .cb3-detail,.cb3-walking .cb3-floors,.cb3-picking .cb3-detail{display:none!important}
/* 歩いて見る：ラベル・ピン・上のもや・ズームなどのボタンは隠す（目の高さでは位置が合わない。空は MapLibre の sky） */
.cb3-walking .maplibregl-marker,.cb3-walking .cb3-haze,.cb3-walking .cb3-zoom,.cb3-walking .cb3-look,.cb3-walking .cb3-look-toast,.cb3-walking .cb3-walk{display:none!important}
[data-film-frame]{container-type:size;background:#22282b}
[data-film-frame]>.cb3-map{inset:auto!important;left:50%!important;top:50%!important;width:min(100cqw,var(--cb3-frame-width))!important;height:min(100cqh,var(--cb3-frame-height))!important;transform:translate(-50%,-50%)}
.cb3-film-controls{position:absolute;pointer-events:auto;top:10px;left:10px;display:flex;align-items:center;gap:5px;max-width:calc(100% - 24px)}
.cb3-film-controls select,.cb3-film-controls button{height:32px;padding:0 9px;border:1px solid #ffffff42;border-radius:6px;background:rgba(24,30,31,.85);color:white;font:600 12px sans-serif}
.cb3-film-controls option{background:#272d31}
.cb3-film-controls select{min-width:0;max-width:clamp(102px,36vw,260px)}
.cb3-film-controls button{white-space:nowrap}
.cb3-walking .cb3-map{cursor:pointer;touch-action:none}
.cb3-cross{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;pointer-events:none;opacity:.85}
.cb3-cross:before,.cb3-cross:after{content:"";position:absolute;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
.cb3-cross:before{left:8px;top:0;width:2px;height:18px}
.cb3-cross:after{left:0;top:8px;width:18px;height:2px}
.cb3-star-caption{position:absolute;top:calc(14px + var(--cb3-st,0px));left:50%;transform:translateX(-50%);
  padding:6px 4px 6px 14px;display:flex;align-items:center;gap:8px;max-width:calc(100% - 78px);box-sizing:border-box;
  color:#cee3f2;background:rgba(9,25,42,.89);border:1px solid #96b2cd55;border-radius:16px;
  font:600 11px/1.48 system-ui,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap}
.cb3-star-caption strong{font-size:14px;color:#ffe1a3}
.cb3-star-caption button{display:grid;place-items:center;pointer-events:auto;width:42px;height:42px;padding:0;
  border:0;border-radius:12px;cursor:pointer;color:white;background:transparent}
.cb3-star-caption button:is(:hover,:focus-visible){background:#ffffff26}
.cb3-star-caption button svg{pointer-events:none}
.cb3-walk-btns .cb3-jump{width:64px;height:64px;border-radius:50%;padding:0;font-size:12px;background:rgba(255,255,255,.88);color:#0e2030;touch-action:none}
.cb3-walk-ui{position:absolute;inset:0;pointer-events:none;z-index:3;font-family:inherit}
.cb3-walk-hint{position:absolute;left:50%;top:14px;transform:translateX(-50%);max-width:calc(100% - 32px);padding:8px 14px;border-radius:16px;background:rgba(14,32,48,.82);
  color:#fff;font-size:12.5px;font-weight:700;line-height:1.5;text-align:center;box-shadow:0 6px 16px -6px rgba(0,0,0,.5);animation:navSlideUp .2s ease-out;box-sizing:border-box}
.cb3-joy{position:absolute;left:22px;bottom:30px;width:116px;height:116px;border-radius:50%;background:rgba(14,32,48,.32);border:2px solid rgba(255,255,255,.55);
  box-shadow:0 6px 18px -8px rgba(0,0,0,.5);pointer-events:auto;touch-action:none;cursor:pointer}
.cb3-joy-knob{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:rgba(255,255,255,.92);
  box-shadow:0 3px 10px rgba(0,0,0,.35);pointer-events:none}
.cb3-walk-btns{position:absolute;right:12px;bottom:30px;display:flex;flex-direction:column;align-items:flex-end;gap:10px;pointer-events:auto}
.cb3-walk-btns button{min-width:44px;height:42px;padding:0 16px;border:none;border-radius:21px;background:rgba(14,32,48,.82);color:#fff;font-size:13px;font-weight:800;
  font-family:inherit;cursor:pointer;box-shadow:0 6px 16px -6px rgba(0,0,0,.5);white-space:nowrap}
.cb3-walk-btns button.on{background:var(--cb3-accent);color:#fff}
.cb3-walk-btns .cb3-walk-exit{background:#fff;color:#0e2030}
/* 持ち物の「使う」ボタン（撮る・見る・飲む） */
.cb3-walk-btns .cb3-use{background:#fff;color:#0e2030;box-shadow:0 0 0 2px var(--cb3-accent),0 6px 16px -6px rgba(0,0,0,.5)}
/* スマホで歩く：画面いっぱい（アプリの上の見出し・下のタブの上に重ねる。2026-11-14 ユーザー「スマホの探索は全画面モード」）。
   画面のふち（ノッチ・角の丸み）の分は safe-area で内へ */
.cb3-full{position:fixed!important;inset:0!important;z-index:100000!important;background:#0e2030}
/* 歩くあいだはページをスクロールさせない（やめたあと画面全体が下へずれたままになった） */
html.cb3-lock,html.cb3-lock body{overflow:hidden!important;overscroll-behavior:none}
/* スマホの歩くモードはいつも横画面（2026-11-17 ユーザー「縦画面のまま探索はしない。操作しにくいから」）：アプリは縦に固定（マニフェスト）で、
   iPhone はこの画面だけ横にする方法がないので、縦に持っているあいだは画面を 90 度回して描く（スマホを左へ倒して持つ＝上が左）。
   幅と高さを入れかえた箱を、右上の角を軸に時計回りに 90 度。指の向きは CampusMap3D の rotRef で合わせる。端のよけ（ノッチ）は名前を入れかえる */
.cb3-full.cb3-rot{inset:auto!important;top:0!important;left:100vw!important;width:100vh!important;height:100vw!important;transform-origin:0 0;transform:rotate(90deg);
  --cb3-sl:env(safe-area-inset-top,0px);--cb3-sr:env(safe-area-inset-bottom,0px);--cb3-st:env(safe-area-inset-right,0px);--cb3-sb:env(safe-area-inset-left,0px)}
@supports (width:100dvh){.cb3-full.cb3-rot{left:100dvw!important;width:100dvh!important;height:100dvw!important}}
.cb3-full .cb3-joy{left:calc(22px + var(--cb3-sl,env(safe-area-inset-left,0px)));bottom:calc(30px + var(--cb3-sb,env(safe-area-inset-bottom,0px)))}
.cb3-full .cb3-walk-btns{right:calc(12px + var(--cb3-sr,env(safe-area-inset-right,0px)));bottom:calc(30px + var(--cb3-sb,env(safe-area-inset-bottom,0px)))}
.cb3-full .cb3-walk-hint{top:calc(14px + var(--cb3-st,env(safe-area-inset-top,0px)))}
.cb3-full .cb3-dbg-walkbtn{right:calc(12px + var(--cb3-sr,env(safe-area-inset-right,0px)));top:calc(14px + var(--cb3-st,env(safe-area-inset-top,0px)))}
.cb3-full .cb3-env-btn.walk{left:calc(10px + var(--cb3-sl,env(safe-area-inset-left,0px)));top:calc(10px + var(--cb3-st,env(safe-area-inset-top,0px)))}
.cb3-full .cb3-attr{display:none}
/* バーチャルキャンパス：ほかの人の頭の上の名前の札とひとこと（位置はレイヤーが毎フレーム知らせる） */
.cb3-peer-tags{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}
.cb3-peer-tag{position:absolute;left:0;top:0;display:none;flex-direction:column;align-items:center;gap:3px;white-space:nowrap;will-change:transform}
.cb3-peer-tag b{padding:2px 8px;border-radius:9px;background:rgba(14,32,48,.78);color:#fff;font-size:11.5px;font-weight:800;border:1.5px solid var(--c,#6870e0)}
.cb3-peer-tag i{order:-1;font-style:normal;padding:4px 10px;border-radius:12px;background:#fff;color:#0e2030;font-size:12.5px;font-weight:800;box-shadow:0 4px 12px -6px rgba(0,0,0,.5)}
.cb3-peer-tag i:empty{display:none}
/* 横にしたスマホ（マイクラのスマホ版のように）：左下にスティック、右下に大きいジャンプ（飛ぶときは上・下）、ほかのボタンは右上に横に並べる。
   使い方の案内は下のまん中 */
@media (orientation:landscape) and (max-height:540px){
  .cb3-full .cb3-joy{left:calc(34px + var(--cb3-sl,env(safe-area-inset-left,0px)));bottom:calc(24px + var(--cb3-sb,env(safe-area-inset-bottom,0px)));width:132px;height:132px}
  .cb3-full .cb3-joy-knob{width:56px;height:56px;margin:-28px 0 0 -28px}
  .cb3-full .cb3-walk-btns{top:calc(62px + var(--cb3-st,env(safe-area-inset-top,0px)));bottom:auto;right:calc(12px + var(--cb3-sr,env(safe-area-inset-right,0px)));flex-direction:row;align-items:center;gap:8px}
  .cb3-full .cb3-walk-btns button{height:36px;padding:0 13px;font-size:12px}
  .cb3-full .cb3-walk-btns .cb3-jump{position:fixed;right:calc(34px + var(--cb3-sr,env(safe-area-inset-right,0px)));bottom:calc(30px + var(--cb3-sb,env(safe-area-inset-bottom,0px)));width:78px;height:78px;padding:0;font-size:13px}
  .cb3-full .cb3-walk-btns .cb3-jump+.cb3-jump{bottom:calc(120px + var(--cb3-sb,env(safe-area-inset-bottom,0px)))}
  .cb3-full .cb3-walk-hint{top:auto;bottom:calc(14px + var(--cb3-sb,env(safe-area-inset-bottom,0px)));max-width:calc(100% - 400px);font-size:11.5px;padding:6px 12px}
}
/* 回して描くとき（縦に持ったスマホの歩くモード。.cb3-rot）も、上の横向きと同じ並び */
.cb3-full.cb3-rot .cb3-joy{left:calc(34px + var(--cb3-sl,env(safe-area-inset-left,0px)));bottom:calc(24px + var(--cb3-sb,env(safe-area-inset-bottom,0px)));width:132px;height:132px}
.cb3-full.cb3-rot .cb3-joy-knob{width:56px;height:56px;margin:-28px 0 0 -28px}
.cb3-full.cb3-rot .cb3-walk-btns{top:calc(62px + var(--cb3-st,env(safe-area-inset-top,0px)));bottom:auto;right:calc(12px + var(--cb3-sr,env(safe-area-inset-right,0px)));flex-direction:row;align-items:center;gap:8px}
.cb3-full.cb3-rot .cb3-walk-btns button{height:36px;padding:0 13px;font-size:12px}
.cb3-full.cb3-rot .cb3-walk-btns .cb3-jump{position:fixed;right:calc(34px + var(--cb3-sr,env(safe-area-inset-right,0px)));bottom:calc(30px + var(--cb3-sb,env(safe-area-inset-bottom,0px)));width:78px;height:78px;padding:0;font-size:13px}
.cb3-full.cb3-rot .cb3-walk-btns .cb3-jump+.cb3-jump{bottom:calc(120px + var(--cb3-sb,env(safe-area-inset-bottom,0px)))}
.cb3-full.cb3-rot .cb3-walk-hint{top:auto;bottom:calc(14px + var(--cb3-sb,env(safe-area-inset-bottom,0px)));max-width:calc(100% - 400px);font-size:11.5px;padding:6px 12px}
/* エレベーターのボタンに照準が当たっている：十字を黄色に、下に押すボタンの名前（クリック・タップで押す） */
.cb3-cross.on:before,.cb3-cross.on:after{background:#ffd27a}
.cb3-aim{position:absolute;left:50%;top:calc(50% + 16px);transform:translateX(-50%);padding:2px 9px;border-radius:9px;background:rgba(14,32,48,.8);color:#ffd27a;
  font-size:12px;font-weight:800;white-space:nowrap;pointer-events:none}
/* 歩きはじめるところを選ぶ：地図は動かせる（タップしたところから歩く）。下にほかの選び方 */
.cb3-picking .maplibregl-canvas-container.maplibregl-interactive{cursor:crosshair}
.cb3-picking .cb3-zoom,.cb3-picking .cb3-look,.cb3-picking .cb3-look-toast{display:none!important}
.cb3-pick-btns{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:max-content;
  max-width:calc(100% - 32px);pointer-events:auto}
.cb3-pick-btns button,.cb3-pick-btns select{height:42px;padding:0 16px;border:none;border-radius:21px;background:rgba(14,32,48,.82);color:#fff;font-size:13px;font-weight:800;
  font-family:inherit;cursor:pointer;box-shadow:0 6px 16px -6px rgba(0,0,0,.5);white-space:nowrap}
.cb3-pick-btns .cb3-walk-exit{background:#fff;color:#0e2030}
/* 実物のコントローラー（campus3dTwin。Arduino のタイヤ・傾き・向き）：左下のパネル */
.cb3-twin{position:absolute;left:12px;bottom:30px;width:310px;max-width:calc(100% - 150px);padding:10px 12px;border-radius:14px;background:rgba(14,32,48,.86);color:#fff;
  font-size:12px;font-weight:700;line-height:1.45;box-shadow:0 6px 16px -6px rgba(0,0,0,.5);pointer-events:auto;display:flex;flex-direction:column;gap:7px;box-sizing:border-box}
.cb3-twin-st{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:800}
.cb3-twin-st i{width:9px;height:9px;border-radius:50%;background:#8a96a3;flex:none}
.cb3-twin-st i.on{background:#4cd07a}
.cb3-twin-st i.wait{background:#ffd27a}
.cb3-twin-live{font-variant-numeric:tabular-nums;color:#cfe3f5;min-height:1.45em}
.cb3-twin-cal{color:#ffd27a}
.cb3-twin-row{display:flex;flex-wrap:wrap;gap:6px}
.cb3-twin-row button{height:32px;padding:0 11px;border:none;border-radius:16px;background:rgba(255,255,255,.14);color:#fff;font-size:12px;font-weight:800;font-family:inherit;
  cursor:pointer;white-space:nowrap}
.cb3-twin-row button.on{background:var(--cb3-accent)}
.cb3-twin-hint{color:#b8c7d4;font-weight:600;font-size:11.5px}
.cb3-twin-warn{color:#ffb08a;font-size:11.5px}
/* 2026-11-25 整理：歩く画面のメニュー（持ち物・乗り物・ほかの所へ移る・操作のしかた）と、歩きはじめの「準備しています」 */
.cb3-wmenu-back{position:absolute;inset:0;pointer-events:auto;background:rgba(8,16,24,.25);z-index:8}
.cb3-wmenu{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(300px,calc(100% - 40px));max-height:calc(100% - 40px);overflow:auto;box-sizing:border-box;
  padding:10px;border-radius:16px;background:rgba(14,32,48,.94);box-shadow:0 12px 30px -10px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:6px;pointer-events:auto;z-index:9}
.cb3-wmenu button,.cb3-wmenu select{width:100%;min-height:40px;padding:0 14px;border:none;border-radius:10px;background:rgba(255,255,255,.1);color:#fff;font-family:inherit;font-size:13px;
  font-weight:800;text-align:left;cursor:pointer;flex:none}
.cb3-wmenu select option{background:#1d2b38;color:#fff}
.cb3-wmenu .cb3-wmenu-close{background:#fff;color:#0e2030;text-align:center}
.cb3-walk-prep{position:absolute;left:50%;bottom:40px;transform:translateX(-50%);z-index:9;display:flex;align-items:center;gap:10px;padding:10px 16px;border-radius:20px;
  background:rgba(14,32,48,.88);color:#fff;font-size:13px;font-weight:800;box-shadow:0 6px 16px -6px rgba(0,0,0,.5);pointer-events:none;white-space:nowrap}
.cb3-spin{width:16px;height:16px;border-radius:50%;border:2.5px solid rgba(255,255,255,.3);border-top-color:#fff;animation:cb3spin .8s linear infinite;flex:none}
@keyframes cb3spin{to{transform:rotate(360deg)}}
/* 指で触る端末は、つまんで拡大・縮小できるので ＋ − のボタンは出さない（2026-11-25 整理） */
@media (pointer:coarse){.cb3-zoom{display:none!important}}
/* 開発の道具（歩く画面の左上、「時間・天気」の下。開発のときだけ） */
.cb3-dev{position:absolute;left:10px;top:52px;display:flex;flex-wrap:wrap;gap:6px;max-width:calc(100% - 140px);pointer-events:auto;z-index:4}
.cb3-dev button{height:32px;padding:0 12px;border:none;border-radius:16px;background:rgba(14,32,48,.78);color:#fff;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer}
.cb3-dev button.on{background:#16a34a}
`;

// 「歩いて見る」のボタンのアイコン（歩く人）。キャンパスナビのボタン（NavigationView）も使う
export const WALK_ICON = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="13" cy="4" r="2" />
    <path d="M10.5 21l1.8-6.2 2.7 2.4V21" />
    <path d="M7 12.5l2.2-4.3 4.3-.7 2.3 3.6 2.7 1.3" />
    <path d="M12.3 14.8L11 7.6" />
  </svg>
);

// 詳細モード（建物の中）のボタンのアイコン（階の重なった建物）。キャンパスナビのボタン（NavigationView）も使う
export const DETAIL_ICON = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 20V8l8-4 8 4v12" />
    <path d="M4 12.5h16M4 16.5h16" />
    <path d="M10 20v-3.5h4V20" />
  </svg>
);
const DETAIL_KEY = "cb3Detail"; // 詳細モードを覚えておく localStorage のキー（親が決めないとき）
const DETAIL_LEVEL_KEY = "cb3DetailLevel"; // 選んだ階（order か "all"）

// 見え方のボタンのアイコン（昼：太陽、夕方：沈む太陽、夜：月）。キャンパスナビのボタン（NavigationView）も使う
export const LOOK_ICON = {
  day: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = (a * Math.PI) / 180; return <line key={a} x1={12 + Math.cos(r) * 7.2} y1={12 + Math.sin(r) * 7.2} x2={12 + Math.cos(r) * 9.6} y2={12 + Math.sin(r) * 9.6} />; })}</svg>,
  evening: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6.5 16a5.5 5.5 0 0 1 11 0" /><line x1="3" y1="16" x2="21" y2="16" /><line x1="7" y1="19.5" x2="17" y2="19.5" />{[200, 245, 295, 340].map((a) => { const r = (a * Math.PI) / 180; return <line key={a} x1={12 + Math.cos(r) * 8} y1={16 + Math.sin(r) * 8} x2={12 + Math.cos(r) * 10.2} y2={16 + Math.sin(r) * 10.2} />; })}</svg>,
  night: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>,
};
export const LOOK_LABEL = { auto: "navi.lookAuto", day: "navi.lookDay", evening: "navi.lookEvening", night: "navi.lookNight" };
// タイムスリップのボタンのアイコン（左回りの矢印のついた時計）。キャンパスナビのボタン（NavigationView）が使う
export const SLIP_ICON = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
    <path d="M6 2.8V6.2h3.4" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);
// タイムスリップの行き先（day は日本時間の日付。null は今）。データの from・until の境目とそろえる：
// titech＝東京工業大学の最後の日（2024-10-01 に東京医科歯科大学と統合して東京科学大学）
export const SLIP_ERAS = [
  { id: "now", day: null, label: "navi.slipNow", sub: "navi.slipNowSub" },
  { id: "titech", day: "2024-09-30", label: "navi.slipTitech", sub: "navi.slipTitechSub" },
];
// 空（傾けたときの画面の上のもや）：上は空の色、地平線のあたりは地平線の色
const hazeBackground = (look) => `linear-gradient(to bottom, ${look.sky.top} 0%, ${look.sky.horizon}cc 34%, ${look.sky.horizon}00 100%)`;
// 歩いて見るときの空（MapLibre の sky。目の高さでは画面の上半分が空になる）：空のレイヤー（campus3dSkyLayer）があればその天頂・地平線の色、
// なければ時刻の見え方の空の色。遠くの地面は地平線（霧）の色へ溶かす（データの端が見えないように）
const skyOf = (look, c = null) => ({
  "sky-color": c ? rgbHex(c.zenith) : look.sky.top,
  "horizon-color": c ? rgbHex(c.horizon) : look.sky.horizon,
  "fog-color": c ? rgbHex(c.horizon) : look.pal.outside,
  "sky-horizon-blend": 0.7,
  "horizon-fog-blend": 0.6,
  "fog-ground-blend": 0.55,
  "atmosphere-blend": 0,
});
// 歩くのに使うキー（押しているあいだ動く）
const WALK_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE", "KeyR", "KeyF", "KeyC", "Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "ShiftLeft", "ShiftRight"]);
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

const gpsHtml = () => `<div style="position:relative;width:14px;height:14px">
  <div class="gps3-arrow" style="display:none;position:absolute;top:-18px;left:50%;transform-origin:center 25px;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:14px solid ${ROUTE_COL};filter:drop-shadow(0 0 3px rgba(26,142,240,.6));z-index:2"></div>
  <div style="position:absolute;inset:-12px;border-radius:50%;background:rgba(26,142,240,.25);animation:navHalo 2s ease-out infinite"></div>
  <div style="position:relative;width:14px;height:14px;border-radius:50%;background:${ROUTE_COL};border:3px solid #fff;box-shadow:0 1px 6px rgba(26,142,240,.55);box-sizing:border-box"></div>
  <div class="nav-here">${esc(t("navi.currentLocation"))}</div>
</div>`;
const ORIGIN_HTML = `<div style="width:18px;height:18px;border-radius:50%;background:#fff;border:3px solid #ccc;box-shadow:0 2px 6px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;box-sizing:border-box"><div style="width:6px;height:6px;border-radius:50%;background:#aaa"></div></div>`;
// グループ（ベンチなど）のピン。2D と同じく、引いているときは点だけ、寄ったら名前の吹き出しを出す
const groupPinHtml = (label, col) => `<div class="cb3-gp" style="--gp:${col}"><div class="cb3-gp-lbl">${esc(label)}</div><div class="cb3-gp-stem"></div><div class="cb3-gp-dot"></div></div>`;

// ルートの透けて見える点（2倍解像度で直径 6px）
const routeDotImage = () => {
  const s = 12;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const g = c.getContext("2d");
  g.fillStyle = ROUTE_COL;
  g.beginPath();
  g.arc(s / 2, s / 2, s / 2 - 0.5, 0, Math.PI * 2);
  g.fill();
  return g.getImageData(0, 0, s, s);
};

const el = (html) => {
  const d = document.createElement("div");
  d.innerHTML = html;
  return d.firstElementChild;
};
// マーカーは外側の箱で包む。MapLibre は渡した要素を position:absolute で置くので、
// 中身（.nav-pin などの position:relative）とぶつかると、ほかのマーカーが押し下げられてずれる
const holder = (node) => {
  const d = document.createElement("div");
  d.appendChild(node);
  return d;
};

// 点の集まりが余白を除いた画面に収まるカメラ。cameraForBounds は傾きを考えないので、
// 傾けた状態で実際に投影し、はみ出し・偏りを見ながら中心とズームを数回詰める
function cameraGround(map, center) {
  if (!map?.terrain || !center) return undefined;
  // A busy renderer may still be showing a parent tile during a flight.
  // Prefer the full-resolution CPU surface that the terrain is made from.
  const local = dem.surfaceAt([center.lng,center.lat]);
  if (Number.isFinite(local)) return local;
  const z = map.queryTerrainElevation?.(center);
  return Number.isFinite(z) && z>0 ? z : undefined;
}

function fitCamera(ml, map, pts, pad, pitch, bearing, maxZoom) {
  const b = new ml.LngLatBounds();
  pts.forEach((p) => b.extend([p.lng, p.lat]));
  const cam = map.cameraForBounds(b, { padding: pad, bearing, maxZoom });
  if (!cam) return null;
  let center = ml.LngLat.convert(cam.center);
  let zoom = cam.zoom;
  try {
    const tr = map.transform.clone();
    tr.setPadding?.({ top: 0, bottom: 0, left: 0, right: 0 });
    const W = tr.width;
    const H = tr.height;
    const box = { l: pad.left, r: W - pad.right, t: pad.top, b: H - pad.bottom };
    if (box.r - box.l > 40 && box.b - box.t > 40) {
      tr.setPitch(pitch);
      tr.setBearing(bearing);
      const lls = pts.map((p) => new ml.LngLat(p.lng, p.lat));
      for (let k = 0; k < 8; k++) {
        tr.setZoom(zoom);
        tr.setCenter(center);
        const elevation = cameraGround(map,tr.center);
        if (elevation != null) tr.setElevation(elevation);
        // データの外が見えないよう止められたら、止まった位置から測り直す
        zoom = tr.zoom;
        center = new ml.LngLat(tr.center.lng, tr.center.lat);
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        lls.forEach((ll) => {
          const s = tr.locationToScreenPoint(ll, map.terrain || undefined); // 地形の高さも入れて投影する
          x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y);
        });
        const shift = new ml.Point(W / 2 + (x0 + x1) / 2 - (box.l + box.r) / 2, H / 2 + (y0 + y1) / 2 - (box.t + box.b) / 2);
        // Terrain's depth buffer belongs to the live camera, not this transform.
        // Invert on the centre plane and use the terrain only to project points.
        center = tr.screenPointToLocation(shift);
        const s = Math.min((box.r - box.l) / Math.max(1, x1 - x0), (box.b - box.t) / Math.max(1, y1 - y0));
        zoom = Math.min(maxZoom, zoom + Math.log2(s) * (k < 6 ? .78 : .35));
      }
    }
  } catch {
    /* 内部の投影が使えないときは、傾けない前提の値で寄る */
  }
  return { center, zoom, bearing, pitch };
}

/**
 * props:
 *   data, dark, accent             地図データ（BASEMAP）と配色（変わったら親が key を変えて作り直す）
 *   trains                         電車を走らせる（目黒線・大井町線、時刻表どおり。作るときだけ見る）
 *   initialView                    { lat, lng, zoom(Leaflet 基準), bearing(MapLibre 基準: 画面の上の方位) }
 *   spots                          NAV_SPOTS（建物の無いスポットは点で描く）
 *   origin, dest                   出発地 { lat, lng } / 目的地スポット
 *   route, split                   ルートの座標 [{lat,lng}] / 案内中の進み具合 { idx, t }
 *   gps, guiding, follow, northUp  現在地 { lat, lng, accuracy } と案内の状態
 *   group                          { prefix, col }（ベンチなどのグループ表示中）
 *   fitPad                         ルート全体などを見せるときの余白 { top, bottom, left, right }（上下のカードの分）
 *   features                       手で足した構造物（campus3dFeatures.js。坂があるかどうかは作るときに決まる）
 *   editable, selectedFeatureId    エディタ用：いつでも坂を焼き込める標高タイルにする / 選んでいる構造物を色で示す
 *   lookKey, defaultLook           見え方（時刻に合わせる・昼・夕方・夜。campus3dSky.js）を覚えておく localStorage のキーと、はじめの見え方
 *   lookMode, onLookPhase(phase)   見え方を親が決めるとき（このときは地図の上にボタンを出さない）と、いまの昼・夕方・夜を知らせる
 *   walkButton                     地図の上に「歩いて見る」のボタンを出す（エディタ。キャンパスナビは ref の startWalk() を呼ぶ）
 *   detail                         詳細モード（建物の中。階のある建物は外の殻の代わりに階を描く）を親が決めるとき true / false。
 *                                  なければ地図の上にボタンを出して、ここで覚えておく。階を選ぶボタンは地図の上に出す（floorsStyle で位置）
 *   debug                          デバッグの道具（目印を置いてコメント・書き出し＝MapDebugMarks、歩いて見るときに飛ぶ＝クリエイティブ）を出すか。
 *                                  なければ開発中（NODE_ENV が production でない）か localStorage の cb3Debug が "1" のとき
 *   onSpotTap(id), onGroupTap(id), onMapClick(), onUserMove(), onRotate(bearing), onLoad(), onError(err)
 */
// スマホで歩くあいだの全画面（2026-11-14 ユーザー「スマホの探索は全画面モード」「横画面もできるように。マイクラスマホ版みたいに」）：
// 地図は CSS で画面いっぱい（.cb3-full。iPhone の Safari は要素の全画面ができない）。できるところ（Android など）はブラウザーの全画面にして、
// 画面の向きの固定を外す（アプリのマニフェストは縦。歩くあいだは横にもできる。やめたら固定に戻す）。どれもできなければ黙ってそのまま
// 歩くモードの画面を回して描いているか（縦に持ったスマホ）。本当に横になった（Android の全画面で向きの固定が外れた・ブラウザーで横にした）ら回さない
const wantsRot = () => typeof window !== "undefined" && window.innerHeight > window.innerWidth;
// iPhone・iPad（iPadOS は Mac と名のる）
const isIOSDevice = () => {
  const ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
};
// ページの位置を先頭へ戻す（歩くモードをやめたあと、画面全体が下へずれたままになった。2026-11-18、ユーザーの画面の録画 816667942.616902.mp4）
const resetPageScroll = () => {
  try {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  } catch {
    /* 動かせなくてもよい */
  }
};
function enterFullWalk() {
  try {
    const el = document.documentElement;
    // 歩くあいだはページを動かさない（回して描く箱がはみ出しても、ページがスクロールしないように。CSS の html.cb3-lock）
    el.classList.add("cb3-lock");
    // iPhone・iPad ではブラウザーの全画面を使わない（2026-11-18、ユーザー「全画面表示の時のバツボタンが邪魔」）：新しい iOS は全画面にできるが、
    // 左上に iOS の × ボタンと「… is in full screen. Swipe down to exit.」が出てスティックに重なり、出たあとはページが下へずれた。
    // 画面いっぱいにするのは CSS（.cb3-full）と回して描く（.cb3-rot）で足りる
    if (isIOSDevice()) return;
    const p = !document.fullscreenElement && el.requestFullscreen ? el.requestFullscreen({ navigationUI: "hide" }) : null;
    Promise.resolve(p).catch(() => {}).then(() => screen.orientation?.lock?.("any")).catch(() => {});
  } catch {
    /* CSS の全画面だけ */
  }
}
function exitFullWalk() {
  try {
    screen.orientation?.unlock?.();
  } catch {
    /* 固定していない */
  }
  try {
    if (document.fullscreenElement) document.exitFullscreen?.()?.catch?.(() => {});
  } catch {
    /* 全画面でない */
  }
  try {
    document.documentElement.classList.remove("cb3-lock");
  } catch {
    /* なくてもよい */
  }
  // ページの位置を戻す（すぐと、画面の大きさが落ちついたあとにもう一度）
  resetPageScroll();
  requestAnimationFrame(resetPageScroll);
  setTimeout(resetPageScroll, 350);
}
export const CampusMap3D = forwardRef(function CampusMap3D(props, ref) {
  const { data, dark, accent, initialView, lookKey = "cb3Look", defaultLook = "auto" } = props;
  // 見え方：auto（時刻に合わせる）・day・evening・night。ボタンで切りかえて覚えておく
  const [lookMode, setLookMode] = useState(() => {
    try {
      const v = localStorage.getItem(lookKey);
      if (LOOK_MODES.includes(v)) return v;
    } catch {
      /* 読めなければはじめの見え方 */
    }
    return LOOK_MODES.includes(defaultLook) ? defaultLook : "auto";
  });
  const controlled = LOOK_MODES.includes(props.lookMode);
  const mode = controlled ? props.lookMode : lookMode;
  const lookModeRef = useRef(mode);
  lookModeRef.current = mode;
  const lookRef = useRef(null); // いまの見え方（lookFor の結果）
  // 環境（デジタルツイン）：空のレイヤー、天気の状態（campus3dEnv。ふだんは観測なし＝不明）、いまの環境（envAt）、すぐ測り直す関数
  const skyRef = useRef(null);
  const vegRef = useRef(null); // 木のレイヤー（campus3dVeg：季節・風）
  const precipRef = useRef(null); // 雨・雪のレイヤー（campus3dPrecip）
  const coverRef2 = useRef({ map: null, stop: null, key: "" }); // 屋根の高さの地図（雨・雪をさえぎる。作りかけなら stop）
  const weatherRef = useRef(null);
  if (weatherRef.current === null) weatherRef.current = previewWeather(props.weather);
  const envRef = useRef(null);
  const envTickRef = useRef(null);
  useEffect(() => {
    // A new selection starts a new weather scene without resetting the
    // observer, clock or the worker's interior-floor cache.
    weatherRef.current = previewWeather(props.weather);
    envTickRef.current?.(true);
  }, [props.weather]);
  const [lookPhase, setLookPhase] = useState("day"); // ボタンのアイコン
  const [lookToast, setLookToast] = useState(null);
  const lookToastTimer = useRef(0);
  const hazeRef = useRef(null);
  const trainsLayerRef = useRef(null);
  // 電車（campus3dTrains）：時刻表のデータ（json）・駅の中の線路で置きかえた線（prep）・その線路の構造物（key）・いまのフレームの列車（last）
  const trainsRef = useRef(null);
  // ホームドア（campus3dPsd）：buildMesh が集めた戸の口（list）・電車の線に合わせたもの（prepd。prep が変わったら作り直す）・いまの形（mesh、開き具合 key）
  const psdRef = useRef({ list: [], prep: null, prepd: [], mesh: null, key: "" });
  const lightsRef = useRef(null); // 夜の街灯の柱・灯具を描くレイヤー（campus3dLayer.js）
  // 自動ドア（campus3dDoors.js）：buildMesh が集めた口（list）・開き具合（open）・いまの板の形（leaves。開き具合が変わったら作り直す）
  const doorsRef = useRef({ list: [], open: [], leaves: null, dirty: true });
  const doorsLayerRef = useRef(null);
  const psdLayerRef = useRef(null); // ホームドアの戸のレイヤー
  // エスカレーターの段（campus3dEscalator）：buildMesh が集めたエスカレーターの形（geoms）とレイヤー
  const escRef = useRef({ geoms: [] });
  const escLayerRef = useRef(null);
  // 発車標の光る字（campus3dDepartures）：時刻表（data）・看板（boards）・いまの字の形（mesh と分の鍵 key）
  const ledRef = useRef({ data: null, boards: [], mesh: null, key: "" });
  const ledLayerRef = useRef(null);
  // 計算式の時計の光る字（campus3dMathClock）：buildMesh が集めた時計の面（list）・いまの字の形（mesh と分の鍵 key）
  const mclockRef = useRef({ list: [], mesh: null, key: -1 });
  const mclockLayerRef = useRef(null);
  // エレベーター（campus3dLift）：台ごとの形と状態（かごの高さ・扉・押したボタン）。かご・扉・ボタンの形は動いたとき・押したとき・照準が
  // 変わったときだけ作り直す。aim は照準が当たっているボタン（liftPick。押すのはクリック・タップ）
  const liftsRef = useRef({ list: [], states: [], mesh: null, dirty: true, aim: null, aimKey: "" });
  const liftLayerRef = useRef(null);
  const peersLayerRef = useRef(null); // バーチャルキャンパスのほかの人のレイヤー（props.peers があるときだけ形を返す）
  const peerTagsRef = useRef(null); // ほかの人の名前の札を入れる箱
  const peerListRef = useRef([]); // その回に描くほかの人
  const vehLayerRef = useRef(null); // 乗り物（自転車・車・ドローン。campus3dVehicles）のレイヤー
  const vehHudRef = useRef(null); // 乗っているあいだの表示（速さ・ドローンの高さ）。MapVehicles の DOM
  const lampsRef = useRef(null); // いまの街灯（campus3dLamps.js の streetLamps）
  const lampKeyRef = useRef(null); // 街灯を置いたときの構造物（変わっていなければ置き直さない）
  // 歩いて見る（campus3dWalk.js）：歩いているあいだの状態（位置・向き・入力・戻すときの設定）。null なら歩いていない
  const walkRef = useRef(null);
  const lastFootingRef = useRef(null);
  // スマホの歩くモードを回して描いているか（.cb3-rot）。指の位置・動きを画面の向きに直すときに見る
  const rotRef = useRef(false);
  const applyRot = () => {
    const wrap = wrapRef.current;
    if (!wrap || !wrap.classList.contains("cb3-full")) return;
    const on = wantsRot();
    if (on === rotRef.current && wrap.classList.contains("cb3-rot") === on) return;
    rotRef.current = on;
    wrap.classList.toggle("cb3-rot", on);
    requestAnimationFrame(() => mapRef.current?.resize());
  };
  const [walking, setWalking] = useState(false);
  const [filmView, setFilmView] = useState(() => props.streetView?.coord ? props.streetView.id : null);
  const [portrait, setPortrait] = useState(false);
  const campusPhoto = CAMPUS_VIEWS.find(view => view.id === filmView);
  const photoLightingTime = campusPhoto ? (campusPhoto.id === "tejima-garden"
    ? "2026-11-27T13:35:00+09:00" : "2026-11-14T13:35:00+09:00") : null;
  const frameAspect = campusPhoto?.aspect || 608 / 1080;
  useEffect(() => {
    const id = requestAnimationFrame(() => mapRef.current?.resize());
    return () => cancelAnimationFrame(id);
  }, [portrait, walking, frameAspect]);
  // 詳細モード（建物の中）：on/off（親が決めるなら props.detail）と、選んだ階（order か "all"）。歩いて見るあいだは全部の階
  const detailCtl = typeof props.detail === "boolean";
  const [detailOwn, setDetailOwn] = useState(() => {
    try {
      return localStorage.getItem(DETAIL_KEY) === "1";
    } catch {
      return false;
    }
  });
  const detailOn = !!campusPhoto || (detailCtl ? props.detail : detailOwn);
  const [detailLevel, setDetailLevel] = useState(() => {
    try {
      const v = localStorage.getItem(DETAIL_LEVEL_KEY);
      return v === "all" ? "all" : v != null && v !== "" && Number.isFinite(+v) ? +v : 0;
    } catch {
      return 0;
    }
  });
  const detailRef = useRef(detailOn);
  detailRef.current = detailOn;
  // デバッグの道具（目印・飛ぶ）：props.debug か、開発中か、localStorage の cb3Debug が "1"
  const [debugTools] = useState(() => {
    if (typeof props.debug === "boolean") return props.debug;
    if (process.env.NODE_ENV !== "production") return true;
    try {
      return localStorage.getItem("cb3Debug") === "1";
    } catch {
      return false;
    }
  });
  const debugRef = useRef(debugTools);
  const lastMeshRef = useRef(null); // いま描いている三角形（目印を置くときに光線を当てる。デバッグの道具があるときだけ持つ）
  const [walkUi, setWalkUi] = useState({ run: false, auto: false, route: false, done: false, hint: false, locked: false, touch: false, fly: false, noclip: false, aim: null, seated: false, ride: null });
  const [vehUi, setVehUi] = useState({ menu: false, parked: null }); // 乗り物のメニュー（置いてある乗り物までの距離）
  // 持ち物（campus3dInventory。歩くあいだだけ出す。端末に保存）・持ち物のメニュー（自販機・券売機・カード・写真）・お知らせ・使える物（自販機・券売機・改札）
  const [inv, setInv] = useState(null);
  const invRef = useRef(null);
  const [invMenu, setInvMenu] = useState(null);
  const [invToast, setInvToast] = useState(null);
  const invToastTimer = useRef(0);
  const interactRef = useRef(null);
  const beepCtx = useRef(null);
  // スマホのナビ（campus3dGuide・MapPhone）：案内の帯のレイヤー、いまの案内（形 G・行き先・帯の上の今いる所。毎フレーム変える）、
  // スマホに出す値（0.25 秒ごと）、スマホを大きく開いているか、目的地の名前の札（光の柱の上。位置は毎フレーム DOM を直接動かす）
  const guideLayerRef = useRef(null);
  const guideRef = useRef(null);
  const [guideUi, setGuideUi] = useState(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  // 2026-11-25 整理：歩きはじめの「準備しています」、歩いているあいだのメニュー、持ち物（ふだんはしまう。メニュー・数字キー・ホイールで出す）
  const [walkPrep, setWalkPrep] = useState(false);
  const [walkMenu, setWalkMenu] = useState(false);
  const [starTarget,setStarTarget] = useState(null);
  const [kitOpen, setKitOpen] = useState(() => { try { return window.localStorage.getItem("cb3Kit") === "1"; } catch { return false; } });
  const kitOpenRef = useRef(kitOpen);
  kitOpenRef.current = kitOpen;
  // 持ち物を出す・しまう（端末に覚える）。しまうときは、月を見るカメラの拡大もやめる
  const setKit = (on) => {
    kitOpenRef.current = on;
    setKitOpen(on);
    try { window.localStorage.setItem("cb3Kit", on ? "1" : "0"); } catch { /* 覚えられなくてもよい */ }
    const w = walkRef.current;
    if (!on && w?.moonScope) setMoonScope(w, false);
  };
  const walkWorldCacheRef = useRef(null); // 歩く世界（もとになる物が前と同じなら使い回す）
  // 外（キャンパスナビ）から呼ぶ「歩いて見る」は、いまの描画の startWalk で（ref の関数は最初の描画のもの。startWalk はそのまま
  // 歩きはじめるところまで続けるので、最初の描画のままだと詳細モードの階などが古い）
  const walkFnRef = useRef(null);
  walkFnRef.current = { startWalk, startWalkAt, stopWalk, cancelPick };
  const phoneOpenRef = useRef(false);
  const phoneOpener = useRef(null);
  phoneOpenRef.current = phoneOpen;
  const guideTagRef = useRef(null);
  // 実物のコントローラー（campus3dTwin.js。Arduino のタイヤ＝前後・基板の向き＝向き・傾き＝前後と横、壁でタイヤを止める）：
  // つないでいるあいだの状態（歩くのをやめてもつないだまま）と、パネルの表示。今の値の行は毎フレーム React を描き直さないよう文字だけ書きかえる
  const twinRef = useRef(null);
  if (twinRef.current === null) twinRef.current = twinCreate();
  const twinLiveRef = useRef(null);
  const [twinOk] = useState(() => twinSupported());
  const [twinUi, setTwinUi] = useState({ open: false, st: "off", cal: null, done: false, tilt: true, haptic: true, mpt: 1.6, yawGain: 1, wall: "mid", err: "" });
  const joyKnobRef = useRef(null);
  // 歩きはじめるところを選んでいるあいだ：{ world }（null なら選んでいない）と、出すボタン { route, gps }
  const pickRef = useRef(null);
  const [picking, setPicking] = useState(null);
  const cutRef = useRef(null); // 通り抜けで分けた建物（歩くときのぶつかり）
  const replacedRef = useRef(null); // 手で置きかえた地図の建物
  const lampLightRef = useRef({ canvas: null, lamps: null, timer: 0 }); // 道に落ちる光の輪の画像（作ったときの街灯）
  const paintRef = useRef(null); // 道路・路面の塗りを作り直す関数（見え方が変わったら色を変える）
  const wrapRef = useRef(null);
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const builtRef = useRef(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const featRef = useRef(props.features || NO_FEATURES); // いまの日付にある feature（タイムスリップ。下の features と同じ）
  const [loaded, setLoaded] = useState(false);
  const [scene, setScene] = useState(null);
  const mk = useRef({ labels: [], stations: [], gps: null, pin: null }); // MapLibre の Marker
  const headRef = useRef({ follow: null, arrow: null }); // 追従で上にする方位 / 現在地の矢印の向き
  const riseRef = useRef(0); // 建物の高さの倍率（立ち上がりのアニメーション）
  const followRaf = useRef(0);
  const gestRef = useRef(false); // 指・マウスで動かしている最中（このあいだは追従で動かさない）
  const zoomTgtRef = useRef(null); // 追従しながら寄せたいズーム
  const gpsAnim = useRef({ raf: 0, at: null });
  const hlRef = useRef(null);
  const fitRef = useRef({ route: null, dest: null, group: null });
  const wasGuiding = useRef(false);
  const coverRef = useRef(14); // いちばん引いたズーム（データがちょうど画面いっぱい）
  const blockedRef = useRef(false); // 追従の中心が、データの端で止められている
  const extrasRef = useRef(null); // 手で足した構造物を描くレイヤー（campus3dLayer.js）
  const bridgesRef = useRef([]); // prepareBridge 済みの橋
  const meshRef = useRef(null); // 構造物の三角形を作り直す関数（目的地が変わったら、置きかえた建物の色を変える）
  // スマホ（lite）：近くの建物の中だけを作り直す関数（全体の形はそのまま。2026-11-26）と、全体の形・建物の中の形から取り出した
  // 小さな物（扉・ホームドア・エスカレーター・時計。大きな配列は持たない）
  const insideRef = useRef(null);
  const partsRef = useRef({ base: null, inside: null });
  const bldHitRef = useRef([]); // タップ判定には屋根だけでなく、地面から立ち上がる壁も含める
  const onBridgeRef = useRef([]); // ルートのうち橋の上を通る部分 [[lng, lat, 床の標高]...]
  const gpsLiftRef = useRef(0); // 現在地が橋の上なら、地面からの高さ(m)
  const applyRef = useRef(0); // 構造物の反映の番号（新しい反映が始まったら古いものは捨てる）
  const [bridgeTick, setBridgeTick] = useState(0); // 橋が変わったら増やす（ルートを分け直す）

  // ── 地図を作る（1回だけ）。手で足した坂があれば、先に坂のまわりの標高を読んで焼き込んでおく（あとから地形が切り替わらないように）──
  useEffect(() => {
    const slopes = (featRef.current || []).filter(burnsGround);
    let cleanup = null;
    let cancelled = false;
    const start = () => {
      if (!cancelled) cleanup = createMap();
    };
    if (slopes.length) {
      dem.ensure(featuresBounds(slopes)).then(() => {
        dem.setBurns(slopes);
        start();
      });
    } else {
      dem.setBurns([]);
      start();
    }
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function createMap() {
    const ml = window.maplibregl;
    const box = boxRef.current;
    const wrap = wrapRef.current;
    if (!ml || !box || !wrap) return undefined;
    // 坂を焼き込む標高タイルは、エディタか、坂・階段があるときだけ（ふだんは元のタイルをそのまま使う）
    const burn = !!propsRef.current.editable || (featRef.current || []).some(burnsGround);
    if (burn) registerDemProtocol(ml);
    // いまの見え方（時刻・昼・夕方・夜）の色と光で作る（できてから切りかえると一瞬ちらつくので）
    const look = lookFor(effLook(lookModeRef.current), { dark, weather:weatherRef.current });
    lookRef.current = look;
    const built = buildCampus3D(data, { dark, accent, dem: burn ? { tiles: [demTileUrl()], maxzoom: BURN_MAXZOOM } : STATIC_DEM, look });
    built.burn = burn;
    builtRef.current = built;
    const vars = {
      "--cb3-label": built.pal.label, "--cb3-label-muted": built.pal.labelMuted, "--cb3-halo": built.pal.halo, "--cb3-accent": accent,
      "--cb3-station": built.pal.station, "--cb3-station-bg": built.pal.stationBg,
      "--cb3-btn": T.bg2, "--cb3-btn-tx": T.txH, "--cb3-btn-bd": T.bd, "--cb3-attr": T.txD, "--cb3-attr-bg": `${T.bg2}cc`,
    };
    Object.entries(vars).forEach(([k, v]) => wrap.style.setProperty(k, v));
    wrap.style.background = built.pal.outside;

    const R = regionOf(data);
    // 画面がデータの外に出ないようにする制限。歩いて見るあいだは目の位置で決めるので、ズームの範囲だけ
    const limit = makeConstrain(R, ml.LngLat);
    const constrain = function constrain(lngLat, zoom) {
      if (walkRef.current) return { center: lngLat, zoom: Math.min(this.maxZoom, Math.max(this.minZoom, zoom)) };
      return limit.call(this, lngLat, zoom);
    };
    if (isLiteDevice()) noMarkerFade(ml);
    const liteNow = isLiteDevice(); // 毎フレーム読む所（エスカレーター・発車標・電車）のために一度だけ
    let map;
    try {
      map = new ml.Map({
        container: box,
        style: built.style,
        // These tile sources are local. A tour can visit a dozen distant
        // tilesets in a minute. Limit only the tiles outside the viewport.
        maxTileCacheSize: liteNow ? 9 : 20,
        maxTileCacheZoomLevels: 1.5,
        canvasContextAttributes: { antialias: !isLiteDevice() },
        // スマホ（lite）は描く解像度を 2 倍まで（iPhone は 3 倍：画素が 2.25 倍になり、地面・空・半透明の塗りがそのぶん重い）
        // 前に歩いていて落ちたタブ（walkSafeMode）は 1.5 倍まで
        pixelRatio: isLiteDevice() ? Math.min(walkSafeMode() ? 1.5 : 2, window.devicePixelRatio || 1) : undefined,
        center: [initialView.lng, initialView.lat],
        zoom: initialView.zoom + ML_ZOOM_OFFSET,
        bearing: initialView.bearing || 0,
        pitch: initialView.pitch ?? 0,
        minZoom: 12,
        maxZoom: initialView.facade ? Math.max(20, initialView.zoom + ML_ZOOM_OFFSET) : 20,
        maxPitch: 70,
        // 画面が地図データの外（何も描いていないところ）に出ないよう、回転・傾き・余白も考えて止める
        transformConstrain: constrain,
        // MapLibre 5.24 can restore the initial zero elevation on an animated
        // camera update. Keep pan, fly and route fit on the same surface.
        // Walking owns its own eye elevation (incl. bridges and interiors).
        transformCameraUpdate: (next) => {
          if (!map || walkRef.current || !map.getCenterClampedToGround()) return {};
          const elevation = cameraGround(map,next.center);
          return elevation == null ? {} : { elevation };
        },
        attributionControl: false,
        fadeDuration: 0,
        // スマホ（lite）：見えなくなったタイルを取っておくのは、いま見えている枚数の 2 段ぶんまで（既定は 5 段ぶん）。2026-11-28
        // （ユーザー「ずっと動かしてると落ちる」）：歩くと 19 の source で 900 枚あまりのタイルを持ち、半分は見えていないタイルだった
        // （地面の模様のタイルは 1 枚 1.4 MB）。1 段にすると、振り向くたびに地面の模様のタイルを描き直し（WebKit で 7 分に 3.7 倍）、
        // そのたびに作る一時的な物がふえたので 2 段に。undefined を渡すと MapLibre の既定が消えるので、スマホのときだけ足す
        ...(liteNow ? { maxTileCacheZoomLevels: 2 } : {}),
      });
    } catch (err) {
      console.warn("[3D map] init failed:", err?.message || err);
      propsRef.current.onError?.(err);
      return undefined;
    }
    mapRef.current = map;
    // Only allow a closer zoom while viewing a facade under a canopy.
    // After leaving that view, return to the normal map limit.
    map.on("zoomend", () => {
      if (!walkRef.current && map.getMaxZoom() > 20 && map.getZoom() <= 20) map.setMaxZoom(20);
    });
    let finishLoad;
    built.demVersion = dem.version;
    const sceneState = { map, lite: liteNow, pending: true, ready: new Promise(resolve => { finishLoad = resolve; }) };
    setScene(sceneState);
    // スマホ（lite）：見えなくなったタイルのテクスチャーを使い回しのためにためておく数を、大きさごとに 8 枚まで（MapLibre の既定は 50 枚。
    // 地面の模様のタイルは 1 枚 1.4 MB なので、50 枚で 70 MB になる。2026-11-28）。Painter の static（MapLibre の内部）
    if (liteNow) {
      try {
        const P = map.painter?.constructor;
        if (P && typeof P.MAX_TEXTURE_POOL_SIZE_PER_BUCKET === "number") P.MAX_TEXTURE_POOL_SIZE_PER_BUCKET = 8;
      } catch {
        /* 内部が変わっていたら何もしない */
      }
    }
    map.on("error", (ev) => console.warn("[3D map]", ev?.error?.message || ev));
    map.on("styleimagemissing", (ev) => {
      if (ev.id === ROUTE_DOT && !map.hasImage(ROUTE_DOT)) map.addImage(ROUTE_DOT, routeDotImage(), { pixelRatio: 2 });
    });

    // いちばん引いたところ＝データがちょうど画面いっぱい（回していないとき）。画面の大きさが変わったら測り直す
    const fitMinZoom = () => {
      coverRef.current = coverZoom(R, box.clientWidth || 1, box.clientHeight || 1);
      map.setMinZoom(Math.min(19, coverRef.current));
    };
    fitMinZoom();
    // 地図のイベントの中でカメラを動かすと、MapLibre のアニメーションが入れ子になって壊れる
    // （"_onEaseFrame is not a function" など）。カメラを動かす処理は、イベントを抜けてから行う
    let resizeRaf = 0;
    map.on("resize", () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(fitMinZoom);
    });

    // 傾けたときは、画面の上のほう（遠く）を背景色のもやで薄める。地図の上・マーカーの下に重ねる
    const haze = document.createElement("div");
    haze.className = "cb3-haze";
    haze.style.background = hazeBackground(look);
    hazeRef.current = haze;
    map.getCanvas().after(haze);
    const updateHaze = () => { haze.style.opacity = String(.56 * Math.min(1, Math.max(0, (map.getPitch() - 28) / 37))); };
    map.on("pitch", updateHaze);
    updateHaze();

    // 動き終わったら：引いているのに傾きすぎていれば平らに戻し、回したあとなどで外が見えていれば内側へ戻す。
    // moveend は次の動きが前の動きを止めたときにも出るので、その場では動かさず、落ち着いてから確かめる
    let settleTimer = 0;
    const settle = () => {
      settleTimer = 0;
      const p = propsRef.current;
      if (walkRef.current) return; // 歩いて見るあいだはカメラを目の位置で決める
      if (mapRef.current !== map || map.isMoving() || map.isEasing()) return; // まだ動いている（終わればまた呼ばれる）
      if (p.guiding && p.follow) return; // 案内中の追従は自分でカメラを決める
      const c = map.getCenter();
      const z = map.getZoom();
      const r = constrain.call(map.transform, c, z);
      const outside = Math.hypot((r.center.lng - c.lng) * R.kx, (r.center.lat - c.lat) * R.ky) > 0.5 || r.zoom - z > 0.01;
      const cap = maxPitchAt(r.zoom, coverRef.current);
      if (outside || map.getPitch() > cap + 0.5) map.easeTo({ center: r.center, zoom: r.zoom, pitch: Math.min(map.getPitch(), cap), duration: 350 });
    };
    map.on("moveend", () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 0);
    });

    // ラベル（建物の屋上に置く）と駅名
    built.labels.forEach((l) => {
      const cls = ["cb3-lbl", l.mapped ? "" : "cb-un", l.small ? "cb-sm" : ""].filter(Boolean).join(" ");
      const node = el(`<div class="${cls}">${l.short ? `<span class="cb-s">${esc(l.short)}</span>` : ""}<span class="cb-f">${esc(l.full)}</span></div>`);
      mk.current.labels.push({ node, l });
    });
    built.stations.forEach((st) => {
      const node = el(`<div class="cb3-sta">${esc(st.name)}</div>`);
      mk.current.stations.push({ node, station:true, l:{lngLat:st.lngLat,full:st.name,h:7} });
    });
    const names=campusNames({map,box,items:mk.current,dem,
      drawState:()=>({matrix:extrasRef.current?.matrix,rise:riseRef.current,mode:propsRef.current.nameMode || "auto",walk:!!walkRef.current}),
      selection:()=>{
        const pin=mk.current.pin;
        if(!pin)return null;
        const p=map.project(pin.m.getLngLat()),o=pin.m.getOffset();
        const w=Math.max(22,(pin.name?.offsetWidth || 0)/2+6);
        return [p.x-w,p.y+o.y-(pin.name?90:50),p.x+w,p.y+o.y+3];
      }
    });
    mk.current.names=names;

    // ズームに合わせた表示の切り替えと、ラベルを屋上の高さへ持ち上げる量
    const last = { cls: "", z: -1, p: -1, k: -1 };
    let raf = 0;
    const layout = () => {
      raf = 0;
      if (walkRef.current) return; // 歩いて見るあいだはラベルを地図から外している（やめたら relayout）
      const z = map.getZoom();
      const pitch = map.getPitch();
      const k = riseRef.current;
      const cls = z < 15.5 ? ZOOM_CLASSES[0] : z < 16.6 ? ZOOM_CLASSES[1] : z < 18 ? ZOOM_CLASSES[2] : ZOOM_CLASSES[3];
      if (cls !== last.cls) {
        wrap.classList.remove(...ZOOM_CLASSES);
        wrap.classList.add(cls);
        last.cls = cls;
        names.invalidate(true);
      }
      if (Math.abs(z - last.z) < 0.02 && Math.abs(pitch - last.p) < 0.3 && k === last.k) return;
      Object.assign(last, { z, p: pitch, k });
      const perM = (2 ** z / MPP0) * Math.sin((pitch * Math.PI) / 180); // 高さ 1m が画面で何 px 上か
      const f = k * perM;
      // 部屋の名前：マーカーは表示の地面（詳細モードで掘った地面）に立つので、床の高さまで持ち上げる（地面はここで測る＝掘ったあと）
      (mk.current.rooms || []).forEach((r) => {
        const base = dem.surfaceAt(r.ll);
        r.m.setOffset([0, -(Number.isFinite(base) ? Math.max(0, r.z - base) : 0) * perM]);
      });
      if (mk.current.pin) mk.current.pin.m.setOffset([0, 2 - mk.current.pin.h * f]);
      // 橋の上を歩いているときは、現在地を床の高さへ持ち上げる
      mk.current.gps?.setOffset([0, -gpsLiftRef.current * perM]);
      names.invalidate();
    };
    const scheduleLayout = (force) => {
      if (force === true) last.z = -1;
      if (!raf) raf = requestAnimationFrame(layout);
    };

    mk.current.relabel = () => { names.invalidate(true); scheduleLayout(true); };
    mk.current.relayout = () => scheduleLayout(true);
    map.on("zoom", scheduleLayout);
    map.on("pitch", scheduleLayout);
    layout();

    const startTrains = async () => {
      try {
        const res = await fetch(TRAINS_URL);
        if (!res.ok) return;
        const json = await res.json();
        // 駅の中の線路（構造物の track：大岡山駅の地下ホーム）で線・高さ・止まる位置を置きかえる。構造物が変わったら作り直す（下の効果）
        const tracksNow = () => (featRef.current || []).filter((f) => f.type === "track");
        const prep0 = prepareTrains(json, { tracks: tracksNow() });
        const [w, s, e, n] = trackBounds(prep0);
        const tb = TERRAIN.bounds; // 標高タイルのある範囲だけ読む（外はいちばん近い高さ）
        await dem.ensure([Math.max(w, tb[0]), Math.max(s, tb[1]), Math.min(e, tb[2]), Math.min(n, tb[3])]);
        if (mapRef.current !== map) return;
        setTrackHeights(prep0, (ll) => dem.groundAt(ll));
        trainsRef.current = { json, prep: prep0, key: JSON.stringify(tracksNow()), last: null };
        const frame = (view) => {
          const T = trainsRef.current;
          // スマホで歩くあいだは 1 秒に 20 回まで作る（毎フレーム作って GPU へ送り直していた。6 分で 2.7 GB。2026-11-28）。同じ形を
          // 返したフレームは createTrainsLayer が送り直さない
          const now = performance.now();
          if (liteNow && walkRef.current && T.liteFrame && now - T.liteAt < 50) return T.liteFrame;
          const clock=serviceClock(), service=stationService(T.prep,ledRef.current.data,clock.day);
          const ts = trainsAt(T.prep, clock,service);
          T.last = ts; // ホームドア（campus3dPsd）が同じフレームの列車を読む
          let v = view;
          // スマホで歩くあいだ（2026-11-26）：目のまわりの列車だけ形を作る（目の高さでは地図の範囲が地平線までになり、遠くの列車まで
          // 毎フレーム作って送っていた。バーチャルキャンパスの入口で 30 秒に 450 MB）。落ちたあとの軽い表示では描かない
          if (liteNow && walkRef.current) {
            if (walkSafeMode()) return null;
            const ec = map.transform.getCameraLngLat();
            const dLat = 100 / 111320, dLng = 100 / (111320 * Math.cos((ec.lat * Math.PI) / 180));
            v = { ...view, bounds: [ec.lng - dLng, ec.lat - dLat, ec.lng + dLng, ec.lat + dLat] }; // trainMesh は 300 m の余白を足す
          }
          const out = { ...trainMesh(T.prep, ts, lookRef.current?.lamp || 0, { ...v, reuse: true }), count: ts.length, cabs:service?.cabs };
          T.liteFrame = liteNow && walkRef.current ? out : null;
          T.liteAt = now;
          return out;
        };
        const layer = createTrainsLayer({ light: lookRef.current.light, exaggeration: TERRAIN_EXAG, frame });
        const through=!walkRef.current && seeThroughRef.current;
        layer.setXray(through);
        // Transparent waiting rooms and barriers composite over the
        // rolling stock. Draw the optional locator above the buildings.
        map.addLayer(layer,!through && extrasRef.current ? extrasRef.current.id : "nav-route-passed");
        trainsLayerRef.current = layer;
      } catch (err) {
        console.warn("[3D map] trains:", err?.message || err);
      }
    };

    // 地面から建物が立ち上がり、地図が傾く
    map.on("load", () => {
      // スマホで歩くあいだ：style の source のタイルの範囲も、目がほとんど動いていなければ測り直さない（tileGate。地形は tuneTerrain）
      if (liteNow) {
        try {
          const st = map.style;
          if (st && typeof st._updateSources === "function" && !st.cbGated) {
            const gate = tileGate(map, () => !!walkRef.current);
            const ownSources = st._updateSources.bind(st);
            st._updateSources = (transform) => {
              if (gate("style")) return;
              ownSources(transform);
            };
            st.cbGated = true;
          }
        } catch {
          /* MapLibre の内部が変わっていたら何もしない */
        }
      }
      // 空（いちばん下。地形・建物はその上）：時刻・天気で太陽・月・星・雲（campus3dSkyLayer）
      try {
        const sky = createSkyLayer();
        map.addLayer(sky, map.getStyle().layers?.[0]?.id);
        skyRef.current = sky;
      } catch (err) {
        console.warn("[3D map] sky layer:", err?.message || err);
      }
      // 手で足した構造物（壁・橋など）と橋の上のルートは、建物のすぐあと（ルートの線より前）に描く
      try {
        const extras = createExtrasLayer({
          signFeatures: () => featRef.current,
          previewRooms: propsRef.current.roomPreview?.id,
          outdoorStart: isOpenAirTour(propsRef.current.roomPreview?.id),
          occupiedPan: () => walkRef.current?.seat?.pan,
          signalOffset: () => {
            const w=walkRef.current;
            return w?.signalRun && w.path===w.signalRun.path ? w.signalRun.offset : 0;
          },
          light: lookRef.current.light,
          skyColors: () => skyRef.current?.colors ?? {
            horizon: rgbaOf(lookRef.current.sky.horizon).slice(0, 3),
            zenith: rgbaOf(lookRef.current.sky.top).slice(0, 3),
          },
          route: { width: routeWidth, casing: routeCasing, color: rgbaOf(ROUTE_COL), casingColor: [1, 1, 1, 1] },
          exaggeration: TERRAIN_EXAG,
          lite: liteNow, // スマホ：床の素材の絵を 1024 px まで
        });
        map.addLayer(extras, "nav-route-passed");
        extrasRef.current = extras;
        // 木（季節・風。campus3dVeg）：構造物のすぐ前（ガラスの手すりの向こうの木が透けて見えるように）
        try {
          const veg = createVegLayer({ exaggeration: TERRAIN_EXAG, lite: isLiteDevice() });
          map.addLayer(veg, extras.id);
          vegRef.current = veg;
          built.treeShade = attachTreeShade(map, window.maplibregl, regionOf(data), {
            lite:isLiteDevice(), onPaving:(atlas,gain)=>extrasRef.current?.setPaverShade(atlas,gain),
          });
        } catch (err) {
          console.warn("[3D map] veg layer:", err?.message || err);
        }
      } catch (err) {
        console.warn("[3D map] extras layer:", err?.message || err);
      }
      // 夜の街灯の柱・灯具（置き場所は構造物を反映するときに決める。手で描いた道路・建物などをよけるので）
      try {
        const lights = createLightsLayer({ light: lookRef.current.light, exaggeration: TERRAIN_EXAG });
        map.addLayer(lights, "nav-route-passed");
        lights.setGlow(lookRef.current.lamp);
        lightsRef.current = lights;
      } catch (err) {
        console.warn("[3D map] lights layer:", err?.message || err);
      }
      // 自動ドアの板（歩く人が近づくと開く。形は開き具合が変わったときだけ作り直す）
      try {
        const doorsLayer = createDoorsLayer({
          light: lookRef.current.light,
          environment: () => envRef.current,
          exaggeration: TERRAIN_EXAG,
          frame: () => {
            const D = doorsRef.current;
            if (!D.list.length) return null;
            if (D.dirty || !D.leaves) {
              D.leaves = doorBatches(D.list, D.open, D.leaves);
              D.dirty = false;
            }
            return D.leaves;
          },
        });
        map.addLayer(doorsLayer, "nav-route-passed");
        doorsLayerRef.current = doorsLayer;
      } catch (err) {
        console.warn("[3D map] doors layer:", err?.message || err);
      }
      // ホームドアの戸（大岡山駅の地下ホーム）：止まっている電車の扉に合わせて開く。開き具合が変わったときだけ形を作り直す
      try {
        const psdLayer = createDoorsLayer({
          id: PSD_LAYER_ID,
          light: lookRef.current.light,
          exaggeration: TERRAIN_EXAG,
          frame: () => {
            const P = psdRef.current;
            if (!P.list.length) return null;
            const T = trainsRef.current;
            if (P.prep !== (T?.prep || null)) {
              P.prep = T?.prep || null;
              P.prepd = preparePsd(P.list, P.prep, (featRef.current || []).filter((f) => f.type === "track"));
              P.mesh = null;
            }
            const open = psdOpen(P.prepd, T?.last);
            const key = open.map((v) => v.toFixed(2)).join(",");
            if (!P.mesh || key !== P.key) {
              P.mesh = psdMesh(P.prepd, open);
              P.key = key;
            }
            return P.mesh;
          },
        });
        map.addLayer(psdLayer, "nav-route-passed");
        psdLayerRef.current = psdLayer;
      } catch (err) {
        console.warn("[3D map] psd layer:", err?.message || err);
      }
      // エスカレーターの段（大岡山駅）：時刻に合わせて動かす。駅の近く（中心から 400m・ズーム 16.5 以上）を見ているあいだは、地図が止まっていても
      // 1 秒に 25 回描き直す
      try {
        let escTimer = 0;
        const escLayer = createDoorsLayer({
          id: ESC_LAYER_ID,
          light: lookRef.current.light,
          exaggeration: TERRAIN_EXAG,
          frame: () => {
            const E = escRef.current;
            if (!E.geoms.length) return null;
            const c = map.getCenter();
            const p = toXY([c.lng, c.lat]);
            const near = map.getZoom() >= 16.5 && E.geoms.some((G) => Math.hypot(p[0] - G.A[0], p[1] - G.A[1]) < 400);
            {
              const ec = map.transform.getCameraLngLat(), pc = toXY([ec.lng, ec.lat]); // 目の位置
              // 遠くからは見えない（毎フレーム段を作り直して送っていた）。スマホは 90 m まで（2026-11-26：バーチャルキャンパスの入口から
              // 150 m で 30 秒に 110 MB 送っていた）
              const reach = liteNow ? 90 : 250;
              if (!near || !E.geoms.some((G) => Math.hypot(pc[0] - G.A[0], pc[1] - G.A[1]) < reach)) return null;
            }
            if (near && !escTimer) {
              escTimer = setTimeout(() => {
                escTimer = 0;
                if (mapRef.current === map) map.triggerRepaint();
              }, 40);
            }
            return escalatorMesh(E.geoms, performance.now() / 1000);
          },
        });
        map.addLayer(escLayer, "nav-route-passed");
        escLayerRef.current = escLayer;
      } catch (err) {
        console.warn("[3D map] escalator layer:", err?.message || err);
      }
      // 発車標の光る字（大岡山駅）：時刻表から次の 2 本。分が変わったときだけ作り直す（時刻は電車と同じ serviceClock）
      try {
        fetch(DEPARTURES_URL)
          .then((r) => (r.ok ? r.json() : null))
          .then((j) => {
            if (!j || mapRef.current !== map) return;
            ledRef.current.data = j;
            ledRef.current.mesh = null;
            map.triggerRepaint();
          })
          .catch(() => {});
        const stationDisplays=createStationDisplayLayer({
          exaggeration:TERRAIN_EXAG,
          frame:()=>{
            const l=ledRef.current;
            if(!l.screens?.length)return null;
            const ec=map.transform.getCameraLngLat(),[x,y]=toXY([ec.lng,ec.lat]);
            const d=liteNow?90:165;
            if(!l.screens.some(({fr:{o}})=>Math.abs(x-o[0])<d && Math.abs(y-o[1])<d))return null;
            return {data:l.data,screens:l.screens,prep:trainsRef.current?.prep};
          },
        });
        map.addLayer(stationDisplays,"nav-route-passed");
        // Keep arbitrary dep layouts drawn by the editor intact.
        const ledLayer = createDoorsLayer({
          id: LED_LAYER_ID,
          light: lookRef.current.light,
          exaggeration: TERRAIN_EXAG,
          frame: () => {
            const L = ledRef.current;
            if (!L.data || !L.boards.length) return null;
            // 遠くからは見えない（流れる字のため 1 秒ごとに作り直し、1 回 5 MB 送っていた）。目から 250 m より先の看板は描かない
            if (L.atOf !== L.boards) L.atOf = L.boards, L.at = L.boards.map((B) => { const c = B.f.coords; return toXY(Array.isArray(c?.[0]) ? c[0] : c); }).filter((q) => q.every(Number.isFinite));
            const ec = map.transform.getCameraLngLat(), pc = toXY([ec.lng, ec.lat]); // 目の位置
            // スマホは 100 m まで（2026-11-26：入口から 30 秒に 150 MB 送っていた。字は遠くからは読めない）
            if (!L.at.some((q) => Math.hypot(q[0] - pc[0], q[1] - pc[1]) < (liteNow ? 100 : 250))) return null;
            const c = serviceClock();
            // 段・時計は分が変わったときだけ、流れる案内は 1 秒ごとに作り直す（別々に送る。2026-11-28：流れる案内のために段の字まで
            // 毎秒作り直していた）。L.mesh は段・時計（データ・看板が変わったら null にして作り直す）
            const rk = departuresRowsKey(c);
            if (!L.mesh || rk !== L.key) {
              L.mesh = departuresRowsMesh(L.boards, L.data, c);
              L.key = rk;
            }
            if (L.scrollOf !== L.boards) {
              L.scrollOf = L.boards;
              L.hasScroll = hasScrollBoards(L.boards);
              L.scroll = null;
            }
            if (!L.hasScroll) return L.mesh;
            const sk = departuresScrollKey(c);
            if (!L.scroll || sk !== L.scrollKey) {
              L.scroll = departuresScrollMesh(L.boards, c);
              L.scrollKey = sk;
            }
            if (!L.pair || L.pair[0] !== L.mesh || L.pair[1] !== L.scroll) L.pair = [L.mesh, L.scroll];
            return L.pair;
          },
        });
        map.addLayer(ledLayer, "nav-route-passed");
        ledLayerRef.current = ledLayer;
      } catch (err) {
        console.warn("[3D map] departures layer:", err?.message || err);
      }
      // 計算式の時計の光る字（Taki Plaza 2 階の本棚の上）：世界の時計の分が変わったときだけ作り直す
      try {
        const mclockLayer = createDoorsLayer({
          id: MCLOCK_LAYER_ID,
          light: lookRef.current.light,
          exaggeration: TERRAIN_EXAG,
          frame: () => {
            const C = mclockRef.current;
            if (!C.list.length) return null;
            const ms = worldNow();
            const key = mathClockKey(ms);
            if (!C.mesh || key !== C.key) {
              C.mesh = mathClockMesh(C.list, ms);
              C.key = key;
            }
            return C.mesh;
          },
        });
        map.addLayer(mclockLayer, "nav-route-passed");
        mclockLayerRef.current = mclockLayer;
      } catch (err) {
        console.warn("[3D map] math clock layer:", err?.message || err);
      }
      // エレベーターのかご・扉（自動ドアと同じ描き方。動いたときだけ形を作り直す）
      try {
        const liftLayer = createDoorsLayer({
          id: "cb-lift",
          light: lookRef.current.light,
          exaggeration: TERRAIN_EXAG,
          frame: () => {
            const L = liftsRef.current;
            if (!L.list.length) return null;
            // かごの表示の日付と時刻（世界の時計。分が変わったら作り直す）
            const ck = liftClock(worldNow());
            // 動いた台と、視線や時刻が変わった台だけを更新する。
            const ec = map.transform.getCameraLngLat(), pc = toXY([ec.lng, ec.lat]);
            L.mesh = liftBatches(L.list, L.states, L.aim, ck, L.mesh, pc, L.dirty);
            L.dirty = false;
            return L.mesh;
          },
        });
        map.addLayer(liftLayer, "nav-route-passed");
        liftLayerRef.current = liftLayer;
      } catch (err) {
        console.warn("[3D map] lift layer:", err?.message || err);
      }
      // 乗り物（自転車・車・ドローン。歩いて見るあいだだけ。動いている乗り物だけ毎フレーム作り直す）
      try {
        const vehLayer = createVehiclesLayer({ light: lookRef.current.light, exaggeration: TERRAIN_EXAG, frame: vehicleFrame });
        map.addLayer(vehLayer, "nav-route-passed");
        vehLayerRef.current = vehLayer;
      } catch (err) {
        console.warn("[3D map] vehicles layer:", err?.message || err);
      }
      // バーチャルキャンパスのほかの人（props.peers＝campus3dPeers の createPeerLink があるときだけ。地図では何も描かない・通信しない）
      try {
        const peersLayer = createVehiclesLayer({ id: "cb-peers", light: lookRef.current.light, exaggeration: TERRAIN_EXAG, frame: peersFrame, onMatrix: placePeerTags });
        map.addLayer(peersLayer, "nav-route-passed");
        peersLayerRef.current = peersLayer;
      } catch (err) {
        console.warn("[3D map] peers layer:", err?.message || err);
      }
      // 雨・雪（屋根の下には降らない。campus3dPrecip）
      try {
        const precip = createPrecipLayer({ lite: isLiteDevice() });
        map.addLayer(precip, "nav-route-passed");
        precipRef.current = precip;
      } catch (err) {
        console.warn("[3D map] precip layer:", err?.message || err);
      }
      // スマホのナビの案内の帯と目的地の光の柱（campus3dGuide。歩いて見るあいだに、スマホで案内を始めたときだけ描く）
      try {
        const guide = createGuideLayer({ exaggeration: TERRAIN_EXAG, color: ROUTE_COL, onProject: placeGuideTag });
        map.addLayer(guide, "nav-route-passed");
        guideLayerRef.current = guide;
      } catch (err) {
        console.warn("[3D map] guide layer:", err?.message || err);
      }
      // 電車（目黒線・大井町線）を時刻表どおりに走らせる（campus3dTrains.js）。線路の標高を読んでから足す
      if (propsRef.current.trains) startTrains();
      // 平地・坂道・階段の垂直な段差は壁の中に隠すが、地形が粗いと段差がぎざぎざに壁の外へはみ出す。焼き込むときだけ細かくする：
      // ・網目：既定はタイルを 128 分割（ズーム18で約1m）→ 192（頂点の番号が 16bit なので 250 くらいまで）
      // ・標高：既定は描くタイルより1段粗いズームの標高（deltaZoom 1）→ 同じズーム（0）
      // どちらも MapLibre の内部の値。無ければ何もしない
      const tr = map.terrain;
      if (built.burn && tr && typeof tr.meshSize === "number") {
        try {
          tr.meshSize = 192;
          Object.values(tr._meshCache || {}).forEach((m) => m.destroy?.());
          tr._meshCache = {};
          if (tr.tileManager && tr.tileManager.deltaZoom === 1) {
            tr.tileManager.deltaZoom = 0;
            tr.tileManager._sourceTileCache = {};
          }
        } catch (err) {
          console.warn("[3D map] terrain detail:", err?.message || err);
        }
      }
      tuneTerrain(map, { walking: () => !!walkRef.current, lite: isLiteDevice() });
      sceneState.pending = false;
      finishLoad();
      setLoaded(true);
      propsRef.current.onRotate?.(map.getBearing());
      propsRef.current.onLoad?.();
      const t0 = performance.now();
      const step = (now) => {
        if (mapRef.current !== map) return;
        const k = initialView.pitch != null ? 1 : Math.min(1, (now - t0) / 950);
        riseRef.current = 1 - (1 - k) ** 3;
        map.setPaintProperty("cb-buildings", "fill-extrusion-height", ["*", ["get", "h"], riseRef.current]);
        map.setPaintProperty("cb-buildings", "fill-extrusion-base", ["*", ["coalesce", ["get", "b"], 0], riseRef.current]);
        scheduleLayout();
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      if (!propsRef.current.guiding && initialView.pitch == null) map.easeTo({ pitch: Math.min(PITCH, maxPitchAt(map.getZoom(), coverRef.current)), duration: 950 });
    });

    const shellAt = ev => {
      const {lng,lat}=ev.lngLat;
      return pickBuilding(bldHitRef.current,extrasRef.current?.matrix,ev.point,map.transform,dem.surfaceAt([lng,lat]));
    };
    // ラベル、独立スポット、立体の順に当てる。建物の背後の地面が
    // タップ位置になる斜めの視点でも、目の前の棟の案内を開く。
    map.on("click", (ev) => {
      const p = propsRef.current;
      if (pickRef.current) {
        pickStart("tap", ev); // 歩きはじめるところ
        return;
      }
      if (walkRef.current) return; // 歩いて見るあいだのタップは見回すため
      p.onMapClick?.();
      const label = names.spotAt(ev.point);
      if (label) { p.onSpotTap?.(label); return; }
      const { x, y } = ev.point;
      const dots = map.getLayer("nav-spots") ? map.queryRenderedFeatures([[x - 12, y - 12], [x + 12, y + 12]], { layers: ["nav-spots"] }) : [];
      if (dots.length) {
        const near = dots
          .map((d) => ({ d, k: map.project(d.geometry.coordinates) }))
          .sort((a, b) => Math.hypot(a.k.x - x, a.k.y - y) - Math.hypot(b.k.x - x, b.k.y - y))[0];
        p.onSpotTap?.(near.d.properties.id);
        return;
      }
      const shell = shellAt(ev);
      if (shell) {
        if (shell.spot) p.onSpotTap?.(shell.spot);
        return;
      }
      const bld = map.queryRenderedFeatures(ev.point, { layers: ["cb-buildings"] }).find((h) => h.properties.s);
      if (bld) p.onSpotTap?.(bld.properties.s);
    });
    let hover=0, lastPointer;
    map.on("mousemove", (ev) => {
      lastPointer=ev;
      if(hover)return;
      hover=requestAnimationFrame(()=>{
        hover=0;
        if(walkRef.current || pickRef.current || map.isMoving() || !map.getLayer("nav-spots"))return;
        const e=lastPointer;
        const hit=names.spotAt(e.point) || shellAt(e)?.spot ||
          map.queryRenderedFeatures(e.point, {layers:["nav-spots","cb-buildings"]}).some(h=>h.layer.id==="nav-spots" || h.properties.s);
        map.getCanvas().style.cursor=hit?"pointer":"";
      });
    });
    // 1本指（マウス）で動かしたら、案内中の追従をやめる。2本指の拡大・回転では追従を続け、指を離したら戻る
    map.on("dragstart", (ev) => {
      const oe = ev.originalEvent;
      if (oe && !(oe.touches && oe.touches.length > 1)) propsRef.current.onUserMove?.();
    });
    map.on("movestart", (ev) => { if (ev.originalEvent) gestRef.current = true; });
    map.on("moveend", () => {
      if (!gestRef.current) return;
      gestRef.current = false;
      kickFollow();
    });
    map.on("rotate", () => {
      if (walkRef.current) return; // 歩いて見るあいだは毎フレーム回るので、方位磁針などは動かさない
      propsRef.current.onRotate?.(map.getBearing());
      updateArrow();
    });

    // 歩いたままページを閉じる・ほかへ移るのは落ちたのではない（印を消す。iPhone がタブを落としたときはここを通らない）
    const leaving = () => markWalkLive(false);
    window.addEventListener("pagehide", leaving);
    return () => {
      window.removeEventListener("pagehide", leaving);
      markWalkLive(false);
      cancelAnimationFrame(walkRef.current?.raf);
      walkRef.current?.veh?.motor?.stop();
      if (walkRef.current?.touch) exitFullWalk(); // スマホの全画面で歩いているまま地図を閉じた：ブラウザーの全画面・向きの固定を戻す
      walkRef.current = null;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      cancelAnimationFrame(hover);
      names.remove();
      clearTimeout(settleTimer);
      cancelAnimationFrame(followRaf.current);
      cancelAnimationFrame(gpsAnim.current.raf);
      followRaf.current = 0;
      applyRef.current++;
      finishLoad();
      coverRef2.current.stop?.();
      coverRef2.current = { map: null, stop: null, key: "" };
      map.remove();
      precipRef.current = null;
      mapRef.current = null;
      extrasRef.current = null;
      mk.current = { labels: [], stations: [], gps: null, pin: null };
    };
  }

  // 現在地の矢印（向いている方向）は、地図の回転を引いて画面上の向きにする
  function updateArrow() {
    const map = mapRef.current;
    const arrow = mk.current.gps?.getElement()?.querySelector(".gps3-arrow");
    if (!map || !arrow) return;
    const h = headRef.current.arrow;
    if (h == null) {
      arrow.style.display = "none";
      return;
    }
    arrow.style.display = "block";
    arrow.style.transform = `translateX(-50%) rotate(${h - map.getBearing()}deg)`;
  }

  // ── 案内中の追従：現在地を画面の下寄りに、進む方向を上にして、毎フレーム少しずつ寄せる ──
  function followTick() {
    followRaf.current = 0;
    const map = mapRef.current;
    const p = propsRef.current;
    if (!map || !p.guiding || !p.follow || !p.gps || gestRef.current || walkRef.current || pickRef.current) return; // 歩きはじめるところを選ぶあいだも止める
    const c = map.getCenter();
    const bearing = map.getBearing();
    const pitch = map.getPitch();
    const zoom = map.getZoom();
    const padTop = map.getPadding().top || 0;
    const dB = angDiff(p.northUp ? 0 : headRef.current.follow ?? bearing, bearing);
    const dLng = p.gps.lng - c.lng;
    const dLat = p.gps.lat - c.lat;
    const dP = PITCH_GUIDE - pitch;
    const dZ = zoomTgtRef.current != null ? zoomTgtRef.current - zoom : 0;
    const dPad = map.getContainer().clientHeight * GUIDE_FOCUS - padTop;
    const centerNear = Math.abs(dLng) < 2e-7 && Math.abs(dLat) < 2e-7;
    if (Math.abs(dB) < 0.3 && Math.abs(dP) < 0.2 && Math.abs(dZ) < 0.01 && Math.abs(dPad) < 1 && (centerNear || blockedRef.current)) {
      zoomTgtRef.current = null;
      return;
    }
    map.jumpTo({
      center: [c.lng + dLng * 0.16, c.lat + dLat * 0.16],
      bearing: bearing + dB * 0.14,
      pitch: pitch + dP * 0.12,
      zoom: zoom + dZ * 0.15,
      padding: { top: padTop + dPad * 0.15, bottom: 0, left: 0, right: 0 },
    });
    // データの端の近くでは、画面が外に出ないよう中心が止められる。動かなくなったら、そこで待つのをやめる
    const after = map.getCenter();
    blockedRef.current = !centerNear && Math.abs(after.lng - c.lng) < 1e-9 && Math.abs(after.lat - c.lat) < 1e-9;
    followRaf.current = requestAnimationFrame(followTick);
  }
  function kickFollow() {
    if (!followRaf.current) followRaf.current = requestAnimationFrame(followTick);
  }

  useImperativeHandle(ref, () => ({
    // 2D に戻すときの視点（Leaflet 基準のズーム、MapLibre 基準の方位）
    getView() {
      const map = mapRef.current;
      if (!map) return null;
      const c = map.getCenter();
      return { lat: c.lat, lng: c.lng, zoom: map.getZoom() - ML_ZOOM_OFFSET, bearing: map.getBearing() };
    },
    getBearing: () => mapRef.current?.getBearing() || 0,
    // 現在地ボタン（zoom は Leaflet 基準）
    flyTo(lat, lng, zoom) {
      const map = mapRef.current;
      if (map && !walkRef.current) map.easeTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), zoom + ML_ZOOM_OFFSET), padding: NO_PAD, duration: 600 });
    },
    visit({ lat, lng, zoom, bearing, pitch, facade }) {
      const map = mapRef.current;
      if (!map || walkRef.current || pickRef.current || propsRef.current.guiding) return;
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      const duration = reduce ? 0 : 950;
      map.stop();
      if (facade && zoom > map.getMaxZoom()) map.setMaxZoom(zoom);
      map.easeTo({ center:[lng,lat], zoom, bearing, pitch:Math.min(pitch, maxPitchAt(zoom, coverRef.current)),
        padding:NO_PAD, duration });
    },
    resetNorth() { if (!walkRef.current) mapRef.current?.easeTo({ bearing: 0, duration: 500 }); },
    // 目の高さで歩いて見る（はじめる・やめる）
    startWalk: () => walkFnRef.current.startWalk(),
    previewRoute: () => walkFnRef.current.startWalk("preview"),
    // 指定した場所から歩きはじめる（バーチャルキャンパスの入口。{ x, y, yaw }：平面の m と向き）
    startWalkAt: (spawn) => walkFnRef.current.startWalkAt(spawn),
    stopWalk: () => (pickRef.current ? walkFnRef.current.cancelPick() : walkFnRef.current.stopWalk()),
    isWalking: () => !!walkRef.current || !!pickRef.current, // 選んでいるあいだも（地図のタップは歩きはじめるところ）
    // 案内中に上にする方位（null なら今の向きのまま）と、現在地の矢印の向き（null なら出さない）
    setHeading(follow, arrow) {
      headRef.current = { follow, arrow };
      updateArrow();
      kickFollow();
    },
    // エディタ用：地図そのものと、坂を入れた地面の標高
    getMap: () => mapRef.current,
    groundAt: (ll) => dem.groundAt(ll),
  }), []); // eslint-disable-line react-hooks/exhaustive-deps

  const { dest, origin, route, split, gps, guiding, follow, northUp, group, spots, fitPad } = props;
  // タイムスリップ：世界の時計（campus3dClock）の日付にある feature だけを描く・歩く（from・until。日付のついたものがなければ
  // props.features のまま）。日付が変わっても、あるものの組が変わらなければ作り直さない（eraKey）
  const allFeatures = props.features || NO_FEATURES;
  const [worldDayNow, setWorldDayNow] = useState(() => worldDay());
  useEffect(() => {
    const upd = () => setWorldDayNow(worldDay());
    const off = onWorldClock(() => {
      const playback=walkRef.current?.signalRun;
      if(playback)playback.offset=0;
      upd();
    });
    const id = setInterval(upd, 1000); // デバッグで時刻を速く進めているときも日付の境目をまたぐ
    return () => {
      off();
      clearInterval(id);
    };
  }, []);
  // 歩行中は着席と衝突に使っている配置を保つ。日付をまたいでも座っている椅子を消さない。
  const patioStored = walkRef.current?.patioStored;
  const era = useMemo(() => eraKey(allFeatures, worldDayNow, patioStored), [allFeatures, worldDayNow, patioStored]);
  const features = useMemo(() => featuresAt(allFeatures, worldDayNow, patioStored), [allFeatures, era]); // eslint-disable-line react-hooks/exhaustive-deps
  featRef.current = features;
  const selectedFeatureId = props.selectedFeatureId || null;
  // 詳細モードの並び（描く・歩く・焼き込む）と、階を選ぶボタンの階。地図の建物の置きかえは、ふだんの並びのまま
  const levels = useMemo(() => floorLevels(features), [features]);
  const viewLevel = walking ? "all" : detailLevel === "all" || levels.some((l) => l.order === detailLevel) ? detailLevel : levels.length ? levels.reduce((a, l) => (Math.abs(l.order) < Math.abs(a.order) ? l : a)).order : 0;
  // 階（viewLevel）で並びが変わるのは詳細モードのときだけ（detailView は detail でなければ level を見ない）。2026-11-25：歩いているあいだは
  // viewLevel が "all" になるので、詳細モードでなくても歩きはじめ・やめるたびに並びが作り直され、形・木・街灯・歩く世界まで全部作り直していた
  const viewDetail = detailOn && levels.length > 0;
  const seeThrough=props.trainXray!==false && !(viewDetail && viewLevel<0);
  const seeThroughRef=useRef(seeThrough);
  seeThroughRef.current=seeThrough;
  const view = useMemo(() => detailView(features, { detail: viewDetail, level: viewLevel }), [features, viewDetail, viewDetail ? viewLevel : null]); // eslint-disable-line react-hooks/exhaustive-deps
  const floorTicket = useMemo(() => ({}), [view]); // eslint-disable-line react-hooks/exhaustive-deps
  const [displayedFloor,setDisplayedFloor] = useState(null);
  const viewRef = useRef(view);
  viewRef.current = view;
  const roomAt=useMemo(()=>walking ? walkingRoomAt(view,f=>floorG0(f,ll=>dem.groundAt(ll))) : null,[view,walking]);
  // 外装と近くの室内は別バッファ。全棟の内装を先に作るのは cb3-inside=all の場合だけ。
  const liteRef = useRef(null);
  const meshSeqRef = useRef(0); // 形を頼んだ番号（Worker から遅れて届いた古い形は使わない）
  const meshShownRef = useRef(0); // いま出している形の番号（それより新しい形が届いたら、いちばん新しい頼みでなくてもすぐ出す）
  const insideSeqRef = useRef(0); // 建物の中だけの形も同じ（スマホ）
  const insideShownRef = useRef(0);
  const roomRequest = useRef(null);
  const insideJob = useRef(null);
  const insideHosts = useRef(null);
  // 形を作る Worker は、地図を読み込んでいるあいだに起こしておく（はじめの形を頼んでから起こすと、Worker を読み込む分だけ建物が遅れた。2026-11-25）
  useEffect(() => { meshWorkerReady(); }, []);
  const nearRef = useRef(null);
  const nearRings = useMemo(() => {
    const by = new Map();
    for (const f of view) if (f.type === "floor" && f.host && f.coords?.length > 2) by.set(f.host, [...(by.get(f.host) || []), f.coords.map(toXY)]);
    return by;
  }, [view]);
  const nearRingsRef = useRef(nearRings);
  nearRingsRef.current = nearRings;
  const nearHosts = () => {
    if (liteRef.current == null) liteRef.current = isLiteDevice();
    if (liteInsideAll()) return false;
    const lite=liteRef.current;
    const map = mapRef.current;
    const w = roomRequest.current || walkRef.current;
    const old = nearRef.current;
    let p = null;
    let lim = [LITE_NEAR.in, LITE_NEAR.out];
    if (w) {
      // 歩いているとき（2026-11-26）：入っている・すぐそばの建物だけ。歩きはじめて少しのあいだ・落ちたあとの軽い表示では作り直さない
      if ((walkSafeMode() && (lite || !w.interiorStop)) || w.anim || (lite && !w.interiorStop && performance.now() - (w.startedAt || 0) < LITE_NEAR.walkDelayMs)) {
        if (!old) nearRef.current = new Set();
        return false;
      }
      p = [w.x, w.y];
      lim = lite ? [LITE_NEAR.walkIn, LITE_NEAR.walkOut] : [45, 90];
    } else if (detailRef.current && map && map.getZoom() >= LITE_NEAR.minZoom) {
      const c = map.getCenter();
      p = toXY([c.lng, c.lat]);
      if (!lite) lim=[165,240];
    } else if (!lite && map && map.getZoom() >= 17.9) {
      const c = map.getCenter();
      p = toXY([c.lng, c.lat]);
      lim=[88,145];
    } else if (old) return false; // 地図を見ているだけ：中は作らない。前に作った中はそのまま（外すためだけに作り直さない）
    const focused=(w || !detailRef.current) && tourInteriors(nearRingsRef.current,p,w,propsRef.current.roomPreview,old);
    if (!focused && !roomRequest.current && keepRoomInteriors(nearRingsRef.current,p,w,old)) return false;
    const outdoor = !focused && !lite && !roomRequest.current && (w || !detailRef.current) &&
      openAirInteriors(nearRingsRef.current,p,w,propsRef.current.roomPreview,old);
    const next = focused || outdoor || new Set();
    if (p && !focused && !outdoor) nearRingsRef.current.forEach((rings, host) => {
      const d = old?.has(host) ? lim[1] : lim[0];
      if (rings.some((r) => ringDistance(r, p) < d)) next.add(host);
    });
    if(roomRequest.current)next.add(roomRequest.current.host);
    const same = old && old.size === next.size && [...next].every((h) => old.has(h));
    if (same) return false;
    nearRef.current = next;
    return true;
  };
  // 全棟一括は null。通常は空の Set を送り、近くの建物の中は別に作って足す（insideRef）。
  // 2026-11-26（ユーザー「最初は動くようになったがしばらく移動していたらまた落ちてしまった」）：近くの建物が変わるたびにキャンパス全体
  // （1 回 120〜150 MB）を作り直して GPU へ送り直し、歩いた 6 分で 34 回・4 GB になっていた。階は全部 features に入れたまま（殻の形は階で決まる）
  const baseInside = () => (nearRef.current ? new Set() : null);
  // 試し：?fps で左上に fps を出す
  useEffect(() => {
    if (typeof window === "undefined" || !/[?&]fps\b/.test(window.location.search)) return undefined;
    const el = document.createElement("div");
    el.style.cssText = "position:fixed;left:6px;top:6px;z-index:2147483647;background:rgba(0,0,0,.7);color:#8f8;font:12px/1.3 monospace;padding:4px 6px;border-radius:6px;pointer-events:none;white-space:pre";
    document.body.appendChild(el);
    let raf = 0, last = performance.now(), prev = last, frames = 0, worst = 0;
    const tick = (t) => {
      frames++;
      worst = Math.max(worst, t - prev);
      prev = t;
      if (t - last >= 1000) {
        const mem = performance.memory ? "  " + Math.round(performance.memory.usedJSHeapSize / 1e6) + " MB" : "";
        el.textContent = Math.round((frames * 1000) / (t - last)) + " fps  worst " + Math.round(worst) + " ms" + mem;
        frames = 0; worst = 0; last = t;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); el.remove(); };
  }, []);
  // 描く距離（campus3dChunks の升目ごと。m）：スマホは遠い升目の建物の中（150 m より先）と小さい物（300 m より先）を描かない。
  // 詳細モードで階を切り取って見ているときは中が主役なので全部。
  useEffect(() => {
    const L = extrasRef.current;
    if (!loaded || !L?.setDrawLimits) return;
    const lite = isLiteDevice();
    L.setDrawLimits({ inside: !lite || (detailOn && !walking) ? Infinity : 150, small: lite ? 300 : 510, mid: Infinity });
  }, [loaded, walking, detailOn]); // eslint-disable-line react-hooks/exhaustive-deps
  // スマホのナビの行き先：3D の地図の範囲の中にあるスポット（すずかけ台・遠くの店は歩いて行けないので出さない）
  const phoneSpots = useMemo(() => {
    const R = regionOf(data);
    return NAV_SPOTS.filter((s) => s.lng > R.w && s.lng < R.e && s.lat > R.s && s.lat < R.n);
  }, [data]);
  // 駅の中の線路（構造物の track）が変わったら、電車の線・高さ・止まる位置を作り直す（時刻表のデータを読んだあと）
  useEffect(() => {
    const T = trainsRef.current;
    if (!T) return;
    const tracks = features.filter((f) => f.type === "track");
    const key = JSON.stringify(tracks);
    if (key === T.key) return;
    const prep = prepareTrains(T.json, { tracks });
    setTrackHeights(prep, (ll) => dem.groundAt(ll));
    trainsRef.current = { ...T, prep, key };
  }, [features]); // eslint-disable-line react-hooks/exhaustive-deps
  const pickLevel = (lv) => {
    setDetailLevel(lv);
    try {
      localStorage.setItem(DETAIL_LEVEL_KEY, String(lv));
    } catch {
      /* 覚えられなくてもよい */
    }
  };
  const toggleDetail = () => {
    const next = !detailOwn;
    setDetailOwn(next);
    try {
      localStorage.setItem(DETAIL_KEY, next ? "1" : "0");
    } catch {
      /* 覚えられなくてもよい */
    }
  };

  // ── 手で足した構造物を地図に反映する：坂・階段（標高タイル）→ 橋・階段の上の道路・線路を地面から外す → 建物に通り抜けの穴 → 壁・橋・階段の形 ──
  useEffect(() => {
    const map = mapRef.current;
    const built = builtRef.current;
    if (!scene || !map || !built || scene.map !== map) return;
    const controller = new AbortController();
    const token = ++applyRef.current;
    const live = () => !controller.signal.aborted && token === applyRef.current && mapRef.current === map;
    // 道路・路面・白線・横断歩道は地面に貼るだけなので、標高を待たずに出す（道路の交差点の計算には polygon-clipping を読む）
    const showPaint = (pc) => {
      const look=lookRef.current || dark;
      if (built.pavingView !== view) {
        const paint=mountPavement(map,view,look,pc);
        built.pavement=paint;
        precipRef.current?.setPaving(paint.surfaces);
        if (built.updatePaving) built.updatePaving(paint.tiles);
        else built.updatePaving = attachPaving(map, window.maplibregl, paint.tiles, regionOf(data));
        built.pavingView = view;
      } else built.pavement?.update(look);
      // The paving stamp is drawn once. Bring it into the same light as the base
      // colour so dark stone and wet ground retain their relief at night.
      const f = lookRef.current?.f;
      const brightness = 1 - .58 * (f?.night || 0) - .1 * (f?.gloom || 0) - .07 * (f?.wet || 0);
      if (map.getLayer("cb-paving-detail") && built.pavingLight !== brightness) {
        map.setPaintProperty("cb-paving-detail", "raster-brightness-max", brightness);
        built.pavingLight = brightness;
      }
    };
    const paving = view.some(f => f.type === "road") ? loadClipper() : null;
    Promise.all([scene.ready, paving]).then(([, pc]) => {
      if (!live()) return;
      paintRef.current = () => showPaint(pc);
      showPaint(pc);
    }).catch(err => console.warn("[3D map] paving:", err?.message || err));
    (async () => {
      const R = regionOf(data);
      await dem.ensure([R.w,R.s,R.e,R.n]); // 周辺街区も外構と同じ標高タイルに載せる
      if (!live()) return;
      // 標高がそろった時点で計算を始める。地図のタイル読み込みや GL の初期化とは並行できる。
      const burns = built.burn ? view.filter(burnsGround) : [];
      const ground = (ll) => dem.groundAt(ll);
      const changed = dem.setBurns(burns);
      const centre = map.getCenter();
      // The foreground can arrive even before scene.ready. Unlock the
      // tour only after it has drawn AND the building shell is present.
      // The remainder is still appended by the same worker below.
      const status = (what) => {
        if (built.sceneReady || !live()) return;
        if (what === "canopy") built.canopyShown = true;
        if (what === "buildings") built.buildingsShown = true;
        built.sceneReady = built.buildingsShown && (built.canopyShown || !vegRef.current);
        propsRef.current.onRenderStage?.(built.sceneReady ? "ready" : built.buildingsShown ? "trees" : "buildings");
      };
      const treesShown = () => status("canopy");
      const foreground = [];
      let localShade = null;
      const showNearby = () => {
        if (!foreground.length || !vegRef.current || !live()) return;
        for (const batch of foreground) {
          const append = localShade !== null;
          vegRef.current.setTrees(batch, append, append ? null : treesShown);
          if (!append) precipRef.current?.setReflectingTrees(batch.shadows);
          localShade = append ? localShade.concat(batch.shadows) : batch.shadows;
        }
        foreground.length = 0;
        if (envRef.current) vegRef.current.setEnv(envRef.current, lookRef.current, accent);
      };
      // On subsequent edits retain the complete previous scene until its
      // replacement is ready. Only a cold map needs the near batch first.
      const canopy = startCanopy(view, dem, burns, selectedFeatureId, controller.signal,
        built.canopyShown ? null : {
          focus:toXY([centre.lng,centre.lat]),
          walk:propsRef.current.roomPreview?.walk?.slice(0,2),
          show(data) { foreground.push(data); showNearby(); },
        });
      // Keep host identities from the editor. Surveyed open areas are
      // generated in detailView and must also replace their old extrusions.
      const replaced = replacedBuildings(features, data.buildings, view);
      const cut = await cutPassages(data.buildings, built.heights, view.filter((f) => f.type === "passage"), ground, replaced);
      if (!live()) return;
      const spotsOf = new Map(); // 「建物」→ 置きかえた建物のスポット
      replaced.forEach((f, i) => { if (data.buildings[i].s) spotsOf.set(f.id, [...(spotsOf.get(f.id) || []), data.buildings[i].s]); });
      let preparing = scene.pending;
      const hasFoliage = () => preparing || !!vegRef.current;
      // 置きかえた建物の色：目的地なら強調、スポットのある建物なら白、ほかは控えめ（fill-extrusion と同じ）
      const bldColor = (f) => {
        const spots = spotsOf.get(f.id) || [];
        return hlRef.current && spots.includes(hlRef.current) ? built.hl : spots.length ? built.pal.bld : built.pal.bldMuted;
      };
      // 建物のくり抜き（ベランダ）は多角形の重ね合わせで作る
      const clip = view.some((f) => f.grade || f.deckRim || (f.type === "building" && buildingOpenings(f, view).length)) ? await loadClipper() : null;
      if (!live()) return;
      // 形は Web Worker で作る（campus3dMeshClient。作るあいだ画面が止まらない。2026-11-24）。使えなければ、いままでどおりここで作る
      const meshOpts = () => ({ ceilings: cut.ceilings, pal: built.pal, dark, selectedId: selectedFeatureId, accent, trees: !hasFoliage(), plantings: !hasFoliage(), town: true });
      // inside：中を描く建物（null は全部）、only：その建物の中だけを作る（campus3dMesh の buildMesh）
      const buildHere = (inside = baseInside(), only = false) => buildMesh(view, { ...meshOpts(), tone: lookRef.current?.tone, groundAt: ground, slopes: dem.slopes, terraces: dem.terraces, digs: dem.digs, bldColor, clip, inside, onlyInside: only });
      // release（スマホ）：作り終えたら Worker を止めて、作るあいだの一時的な配列をすぐ返す（campus3dMeshClient。2026-11-26）
      const offExtra = (only = false) => ({ burns, bldColor, needClip: !!clip, dem, toneF: lookRef.current?.tone ? lookRef.current.f || null : null, release: !!liteRef.current, only });
      const workerOk = () => !((typeof window !== "undefined" && window.__cbMeshHere) || (lookRef.current?.tone && !lookRef.current?.f));
      // 初回は外装を先行。後から到着した天候や目的地で色が変わったときだけ差し替える。
      const styleKey = () => [
        hlRef.current, hasFoliage(), ...["warm", "twilight", "night", "gloom"].map(
          key => Math.round((lookRef.current?.f?.[key] || 0) * (scene.lite ? 5 : 20)))
      ].join("|");
      const earlyKey = styleKey();
      liteRef.current = scene.lite;
      let early = preparing && workerOk() ? buildMeshOff(view, new Set(), meshOpts(), offExtra()) : null;
      // Keep the rejection handled even if this view is replaced before the layer loads.
      early?.catch(() => {});
      await scene.ready;
      if (!live()) return;
      preparing = false;
      if (changed || built.demVersion !== dem.version) {
        const below=viewDetail && viewLevel!=="all" && viewLevel<0;
        // The west lightwell crosses an elevation tile edge at z18. On a
        // cold load, setTiles alone can backfill the newly lowered court
        // from the old, uncut neighbour, making a ridge across the steps.
        const serviceCuts=burns.some(f=>f.i1ServiceCut);
        const resetEdges=below || built.wasUnderground || serviceCuts!==!!built.hadServiceCuts;
        updateTerrainSource(map,resetEdges);
        if(resetEdges)tuneTerrain(map,{walking:()=>!!walkRef.current,lite:isLiteDevice()});
        built.hadServiceCuts=serviceCuts;
        built.wasUnderground=below;
        built.demVersion = dem.version;
      }
      const bridges = view.filter((f) => f.type === "bridge").map((f) => prepareBridge(f, ground)).filter(Boolean);
      // 線路の橋は線路だけ、道の橋は道だけを持ち上げる（並んで通る別の線を消さないように）
      const railBr = bridges.filter((b) => b.f.surface === "rail");
      // 階段の上を通る道・ルートも、段の上に描く
      const roadBr = [...bridges.filter((b) => b.f.surface !== "rail"), ...dem.slopes.filter((sl) => sl.f.type === "stairs").map(stairsPath)];
      const byKind = new Map();
      built.streets.forEach(({ k, pts }) => byKind.set(k, [...(byKind.get(k) || []), pts]));
      const streets = [];
      // 経路の網の線（通路）はルートと同じく、少しずれていても橋の上とみなす
      byKind.forEach((lines, k) => splitByBridges(lines, roadBr, k === "walk" ? ROUTE_ON_BRIDGE : undefined).ground.forEach((pts) => streets.push({ k, pts })));
      map.getSource("cbStreets")?.setData(streetsFC(streets));
      map.getSource("cbRailSurface")?.setData(linesFC(splitByBridges(data.rail.surface, railBr).ground));
      bridgesRef.current = roadBr;
      setBridgeTick((v) => v + 1);
      // 手で置きかえた建物（「建物」）：元の建物は描かず、ラベルとピンの高さはその点の屋根の高さに。
      // 通り抜けの穴は、置きかえた建物には地図の建物のほうではなく、置きかえた形にあける（buildMesh）
      cutRef.current = cut;
      replacedRef.current = replaced;
      built.heights0 ||= built.heights.slice();
      built.heights = built.heights0.map((h, i) => (replaced.has(i) ? buildingRoof(replaced.get(i)).hAt(toXY([data.buildings[i].c[1], data.buildings[i].c[0]])) : h));
      built.labels.forEach((l) => {
        l.h0 ??= l.h;
        l.h = replaced.has(l.i) ? built.heights[l.i] : l.h0;
      });
      mk.current.names?.setBuildings(view);
      mk.current.relayout?.();
      bldHitRef.current = buildingTargets(view, data.buildings, spotsOf, ground);
      // Keep the vector shells until the first mesh is ready. An interrupted
      // worker job must never leave a blank campus behind the labels.
      let shellsPending = true;
      // A floor change can be two separate worker results. Expose the
      // loading state until the renderer has received both halves of the
      // same view. A later selection aborts this closure via live().
      let gotShell=false,gotInterior=false,reported=false;
      const reportFloor = shell => {
        if (!viewDetail || reported) return;
        if(shell)gotShell=true; else gotInterior=true;
        if(gotShell && gotInterior) {
          reported=true;
          map.once("render",()=>{if(live())setDisplayedFloor(floorTicket);});
        }
      };
      status("start");
      map.getSource("cbPassShade")?.setData({ type: "FeatureCollection", features: cut.ceilings.map(({ rings }) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: rings } })) });
      // 近くの建物（nearRef）の中だけを作って、全体の形に足す。近くに建物がなければ消す。
      insideRef.current = () => {
        const near = nearRef.current;
        const seq = ++insideSeqRef.current;
        if (!near || !near.size) { insideShownRef.current = seq; insideJob.current=null; applyInside(null,near); return; }
        const off = workerOk() ? buildMeshOff(view, near, meshOpts(), offExtra(true)) : null;
        if (!off) { insideShownRef.current = seq; insideJob.current=null; applyInside(buildHere(near, true),near); return; }
        insideJob.current=off.then((res) => { if (res && seq > insideShownRef.current && live()) { insideShownRef.current = seq; applyInside(res,near); } }, (err) => {
          console.warn("[3D map] mesh worker (inside):", err?.message || err);
          if (seq === insideSeqRef.current && live()) { insideShownRef.current = seq; applyInside(buildHere(near, true),near); }
        });
      };
      let requested = null;
      meshRef.current = () => {
        if (!live() || requested === styleKey()) return;
        requested = styleKey();
        nearHosts(); // lite（スマホ）：中を描く建物を、いま見ている所で選ぶ
        const viaWorker = workerOk();
        // PC（建物の中を全部描く）で、まだ形を出していないときは、建物の中を抜いた形を先に作って出す（中まで作ると倍以上かかる。
        // 2026-11-25）。全部の形はそのすぐあとに作る（Worker は一度に 1 つずつ。先の形が出てから入れかわる）
        const reuse = early && viaWorker && earlyKey === requested && nearRef.current != null;
        if (viaWorker && !meshShownRef.current && !reuse && (early || nearRef.current == null)) {
          const seq0 = ++meshSeqRef.current;
          (early || buildMeshOff(view, new Set(), meshOpts(), offExtra()))?.then((res) => { if (res && seq0 > meshShownRef.current && live()) { meshShownRef.current = seq0; applyMesh(res); } }, () => {});
        }
        const seq = ++meshSeqRef.current;
        const off = reuse ? early : viaWorker ? buildMeshOff(view, baseInside(), meshOpts(), offExtra()) : null;
        early = null;
        if (!off) { meshShownRef.current = seq; applyMesh(buildHere()); }
        else {
          // 届いた形は、いま出ている形より新しければすぐ出す（2026-11-25：起動中に頼み直すと、先にできた形を捨てて、次ができるまで
          // 建物が出なかった）。あとの頼みに追い越された頼みは Worker に送られず、null が返る
          off.then((res) => { if (res && seq > meshShownRef.current && live()) { meshShownRef.current = seq; applyMesh(res); } }, (err) => {
            console.warn("[3D map] mesh worker:", err?.message || err);
            if (seq === meshSeqRef.current && live()) { meshShownRef.current = seq; applyMesh(buildHere()); }
          });
        }
        // 建物の中（スマホ）も同じ色・時刻で作り直す（Worker は全体の形を先に作る）
        insideRef.current();
      };
      // 全体の形と建物の中の形の、扉・ホームドア・エスカレーター・時計を合わせる。開いている扉は開いたまま（同じ扉の物は同じ）
      function applyParts() {
        const b = partsRef.current.base || {}, i = partsRef.current.inside || {};
        const doorList = [...(b.doors || []), ...(i.doors || []), ...laneDoors(interactRef.current?.lanes || [])];
        const prev = doorsRef.current;
        doorsRef.current = { list: doorList, open: doorList.map((d) => { const k = prev.list.indexOf(d); return k >= 0 ? prev.open[k] : 0; }), leaves: null, dirty: true };
        psdRef.current = { list: [...(b.psd || []), ...(i.psd || [])], prep: null, prepd: [], mesh: null, key: "" }; // ホームドアの口（電車の線には次のフレームで合わせる）
        escRef.current = { geoms: prepareEscalators([...(b.esc || []), ...(i.esc || [])]) }; // エスカレーターの段
        mclockRef.current = { list: [...(b.clocks || []), ...(i.clocks || [])], mesh: null, key: -1 }; // 計算式の時計の面
      }
      const partsOf = (res) => (res ? { doors: res.doors, psd: res.psd, esc: res.esc, clocks: res.clocks } : null); // 大きな配列は持たない
      function applyInside(res,near) {
        insideHosts.current=near;
        extrasRef.current?.setInside(res);
        reportFloor(false);
        partsRef.current = { ...partsRef.current, inside: partsOf(res) };
        applyParts();
        mapRef.current?.triggerRepaint();
      }
      function applyMesh(res) {
        if (debugRef.current) lastMeshRef.current = res;
        precipRef.current?.setDeck(res.floors?.rainBoards);
        extrasRef.current?.setMesh(res);
        reportFloor(true);
        if (shellsPending && extrasRef.current) {
          shellsPending = false;
          status("buildings");
          map.getSource("cbBuildings")?.setData(buildingsFC(data, built.heights, cut.pieces, replaced));
        }
        // 使える物（自販機・券売機・改札）。改札の羽は自動ドアの板として描き、歩くあいだは閉じた羽がふさぐ（campus3dInteract）
        const inter = collectInteract(view.filter((f) => f.type === "floor"), ground);
        interactRef.current = inter;
        partsRef.current = { ...partsRef.current, base: partsOf(res) };
        applyParts();
        const departures=prepareDepartureBoards(view);
        const isScreen=b=>b.f.stationScreen || b.f.stationPanel;
        ledRef.current={...ledRef.current,boards:departures.filter(b=>!isScreen(b)),
          screens:departures.filter(isScreen),mesh:null};
        // エレベーター：階の物 lift から台を作る。同じ場所の台は前の状態（かごの階・扉）を引きつぐ
        const old = liftsRef.current;
        const list = collectLifts(view.filter((f) => f.type === "floor"), ground, floorG0);
        const states = list.map((L) => {
          const k = old.list.findIndex((o) => Math.hypot(o.frame.c[0] - L.frame.c[0], o.frame.c[1] - L.frame.c[1]) < 0.4 && o.levels.length === L.levels.length);
          return k >= 0 ? old.states[k] : liftState(L);
        });
        liftsRef.current = { list, states, mesh: null, dirty: true, aim: null, aimKey: "" };
        mapRef.current?.triggerRepaint();
      }
      meshRef.current();
      // 木（季節・風はシェーダーで。形は構造物が変わったときだけ作り直す）
      if (vegRef.current) {
        showNearby();
        canopy.then(res => {
          if (!live() || !vegRef.current) return;
          const vegetation = res || buildVeg(view.concat(avenueTrees()), ground, { selectedId: selectedFeatureId, groves: townTrees() });
          const append = !!(res && localShade);
          const shadows = append ? localShade.concat(vegetation.shadows) : vegetation.shadows;
          localShade = null;
          vegRef.current.setTrees(vegetation, append, append ? null : treesShown);
          precipRef.current?.setReflectingTrees(shadows);
          built.treeShade?.setScene(shadows.concat(townShadeTrees()), view, townBlocks(), ground);
          if (envRef.current) vegRef.current.setEnv(envRef.current, lookRef.current, accent);
          map.triggerRepaint();
        }).catch(err => {
          console.warn("[3D map] trees:", err?.message || err);
          treesShown(); // A failed generator must not trap the visitor on the start screen.
        });
      }
      // 手で作った照明だけを点灯。自動の道路灯は従来どおり無効。
      const fixed = campusFixtures(view);
      const lampKey = JSON.stringify(AUTO_STREET_LAMPS ? [fixed, view.filter((f) => !isPaint(f.type) || f.type === "road")] : fixed);
      if (lampKey !== lampKeyRef.current) {
        const lamps = AUTO_STREET_LAMPS ? fixed.concat(streetLamps(data, view, regionOf(data))) : fixed;
        if (lamps.length) await dem.ensure(lampBounds(lamps));
        if (!live()) return;
        lampKeyRef.current = lampKey;
        lampsRef.current = lamps;
        precipRef.current?.setReflectingLamps(lamps,ground);
        lightsRef.current?.setLamps(lampMesh(lamps, ground));
        extrasRef.current?.setFixtures(fixed,ground);
        showLampLight();
      }
    })().catch(err => {
      console.warn("[3D map] features:", err?.message || err);
      if (live() && !built.sceneReady) propsRef.current.onRenderStage?.("error");
    });
    return () => controller.abort();
  }, [scene, view, selectedFeatureId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { mk.current.names?.invalidate(true); }, [props.nameMode]);
  useEffect(() => {
    const map=mapRef.current, layer=trainsLayerRef.current;
    if(!layer || !map?.getLayer(layer.id))return;
    const through=!walking && seeThrough;
    layer.setXray(through);
    const before=!through && extrasRef.current ? extrasRef.current.id : "nav-route-passed";
    if(map.getLayer(before))map.moveLayer(layer.id,before);
  }, [seeThrough,walking]);
  useEffect(() => { propsRef.current.onWalkMode?.(walking || !!picking); }, [walking, picking]);

  // スマホの歩くモード：持ち方・画面の大きさが変わったら、回して描くかを選び直す
  useEffect(() => {
    if (!walking) return undefined;
    const on = () => applyRot();
    window.addEventListener("resize", on);
    window.addEventListener("orientationchange", on);
    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("orientationchange", on);
    };
  }, [walking]); // eslint-disable-line react-hooks/exhaustive-deps

  // lite（スマホ）：見ている所が動いて、中を描く建物が変わったら、建物の中の形だけを作り直す（全体の形はそのまま。続けては作らない）
  useEffect(() => {
    if (!loaded) return undefined;
    let last = 0;
    const id = setInterval(() => {
      if (!insideRef.current) return;
      const now = performance.now();
      if (now - last < (liteRef.current ? LITE_NEAR.gapMs : 900)) return;
      if (!nearHosts()) return;
      last = now;
      insideRef.current();
    }, LITE_NEAR.everyMs);
    return () => clearInterval(id);
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  // 詳細モード：選んだ階の部屋の名前（切り取って見ているとき。歩いているあいだは出さない）
  useEffect(() => {
    const map = mapRef.current;
    const ml = window.maplibregl;
    if (!loaded || !map || !ml) return undefined;
    const rooms = [];
    if (detailOn && viewLevel !== "all" && !walking) {
      const ground = (ll) => dem.groundAt(ll);
      for (const f of view) {
        if (f.type !== "floor" || !f.cut) continue;
        for (const lb of floorLabels(f, ground)) {
          const ll = toLngLat(lb.xy);
          const node = document.createElement("div");
          node.className = "cb3-room";
          node.textContent = lb.name;
          const m = new ml.Marker({ element: node, anchor: "bottom" }).setLngLat(ll).addTo(map);
          rooms.push({ m, z: lb.z, ll });
        }
      }
    }
    mk.current.rooms = rooms;
    // 階を切り取って見ているあいだは、階のある建物の屋上の名前を隠す（建物を描いていないので）
    const hosts = new Set(detailOn && viewLevel !== "all" && !walking ? view.filter((f) => f.type === "floor").flatMap((f) => (f.hosts?.length ? [f.host, ...f.hosts] : [f.host])) : []);
    const rep = hosts.size ? replacedRef.current || replacedBuildings(features, data.buildings) : null;
    mk.current.labels.forEach(({ node, l }) => node.classList.toggle("cb-hostcut", !!rep && hosts.has(rep.get(l.i)?.id)));
    mk.current.relayout?.();
    return () => {
      rooms.forEach((r) => r.m.remove());
      if (mk.current.rooms === rooms) mk.current.rooms = [];
    };
  }, [loaded, view, detailOn, viewLevel, walking]); // eslint-disable-line react-hooks/exhaustive-deps

  // 夜の街灯が道に落とす光の輪：夜（lamp > 0）に、街灯から画像を作って地形に貼る（地図の端の帯の前）。街灯が変わったら作り直す
  // （エディタで続けて直すときは、少し待ってからまとめて）。昼は applyLook が隠す
  function showLampLight() {
    const map = mapRef.current;
    const look = lookRef.current;
    const lamps = lampsRef.current;
    if (!map || !look || !lamps || look.lamp <= 0.01) return;
    const st = lampLightRef.current;
    const show = () => {
      if (!map.getLayer(LAMP_LIGHT_LAYER)) return;
      map.setLayoutProperty(LAMP_LIGHT_LAYER, "visibility", "visible");
      map.setPaintProperty(LAMP_LIGHT_LAYER, "raster-opacity", lampLightOpacity(lookRef.current));
    };
    if (st.lamps === lamps) return show();
    const src = map.getSource(LAMP_LIGHT_SOURCE);
    const draw = () => {
      st.timer = 0;
      if (mapRef.current !== map) return;
      const now = lampsRef.current;
      const { canvas, coordinates } = lampLightCanvas(now, data, regionOf(data), st.canvas, AUTO_STREET_LAMPS ? 1.5 : .94);
      st.lamps = now;
      st.canvas = canvas;
      const s = map.getSource(LAMP_LIGHT_SOURCE);
      if (s) {
        // canvas のソースは、動かしているあいだだけ描き直す：1回描いたら止める
        s.play();
        map.once("render", () => s.pause());
        map.triggerRepaint();
      } else {
        map.addSource(LAMP_LIGHT_SOURCE, { type: "canvas", canvas, coordinates, animate: false });
        map.addLayer({ id: LAMP_LIGHT_LAYER, type: "raster", source: LAMP_LIGHT_SOURCE, paint: { "raster-opacity": 0, "raster-fade-duration": 0 } }, map.getLayer(LAMP_LIGHT_BEFORE) ? LAMP_LIGHT_BEFORE : undefined);
      }
      show();
    };
    clearTimeout(st.timer);
    if (src) st.timer = setTimeout(draw, 300);
    else draw();
  }

  // ── 歩いて見る：目の高さで Minecraft のように動く（campus3dWalk.js）。PC はクリックでマウスを固定して見回し、WASD で移動・
  // Space でジャンプ・Shift（か W 2回）でダッシュ・C でしゃがむ。スマホは左のスティックで移動・画面をなぞって見回す・ジャンプのボタン。
  // はじめに歩きはじめるところを選ぶ（地図をタップ：屋上・橋の上も。画面のまん中・ルートの出発点・現在地からも）。
  // ルートがあれば自動でたどれる。カメラは毎フレーム目の位置から決める（中心は視線の先の宙。centerClampedToGround を切る）。
  // はじめとおわりは、上からの視点と目の高さのあいだをなめらかにつなぐ ──
  const inRegion = (ll) => {
    const R = regionOf(data);
    return !!ll && ll.lng > R.w && ll.lng < R.e && ll.lat > R.s && ll.lat < R.n;
  };
  // 判定も歩き始めも同じ高さを使う。歩道橋の真下の地面は別の道。
  const routeBlocked = (world, path, al) => {
    const floor = path.floorAt(world, al);
    return !floor || world.blocked(...path.at(al), floor.z);
  };

  // Rain and walking use the same roofs, pedestrian bridges and terraces.
  // Reuse their spatial index while all its inputs still match.
  function worldForView() {
    const keys = [data, viewRef.current, cutRef.current, replacedRef.current, builtRef.current.heights, bridgesRef.current, lampsRef.current, dem.version];
    const cached = walkWorldCacheRef.current;
    if (cached && cached.keys.every((k, i) => k === keys[i])) return cached.world;
    const R = regionOf(data);
    const [bx0, by0] = toXY([R.w, R.s]);
    const [bx1, by1] = toXY([R.e, R.n]);
    const world = walkWorld({
      town:true, data, features:viewRef.current, digs:dem.digs, cut:cutRef.current,
      surfaceAt:ll=>dem.surfaceAt(ll), groundAt:ll=>dem.groundAt(ll),
      replaced:replacedRef.current, heights:builtRef.current.heights, decks:bridgesRef.current,
      posts:(lampsRef.current||[]).filter(l=>!l.fixed).map(l=>[l.x,l.y]),
      bounds:[bx0+40,by0+40,bx1-40,by1-40],
    });
    walkWorldCacheRef.current={keys,world};
    return world;
  }

  // 「歩いて見る」（2026-11-25 整理）：押したらすぐ「歩く準備をしています」を出し、画面のまん中からそのまま歩きはじめる（前は歩きはじめる
  // ところを選ぶ画面を出していた。ほかの所へは、歩いているあいだのメニューで移る）。how："center"（ふつう）・"pick"（選ぶ画面。エディタ）・
  // "prep"（歩く世界だけ作る。startWalkAt）。歩く世界は、もとになる物が前と同じなら前のものを使う（2 回目からはすぐ）
  async function startWalk(how = "center") {
    const map = mapRef.current;
    if (!map || !builtRef.current || walkRef.current || pickRef.current) return;
    pickRef.current = { world: null };
    const p = propsRef.current;
    const R = regionOf(data);
    if (how !== "prep") {
      setWalkPrep(true);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); // 重い仕事の前に「準備しています」を描かせる
    }
    try {
      await dem.ensure([R.w, R.s, R.e, R.n]);
      if (mapRef.current !== map || !pickRef.current) return;
      pickRef.current.world = worldForView();
    } catch (e) {
      pickRef.current = null; // もう一度押せるように
      throw e;
    } finally {
      if (how !== "prep") setWalkPrep(false);
    }
    if (how === "prep") return;
    if (how === "preview") {
      if (propsRef.current.route?.length > 1) pickStart("route", null, { preview:true });
      else pickRef.current=null;
      return;
    }
    if (how !== "pick") {
      pickStart("center");
      return;
    }
    wrapRef.current?.classList.add("cb3-picking");
    const center = map.getCenter();
    const [cx, cy] = toXY([center.lng, center.lat]);
    const street = STREET_VIEWS.some(v => {
      const s = streetViewSpawn(v, featRef.current);
      return s && Math.hypot(s.x - cx, s.y - cy) < 100;
    });
    setPicking({ route: !!(p.route && p.route.length > 1), gps: inRegion(p.gps), street });
  }

  // The entrance canopy belongs to the permanent exterior mesh. Wait for
  // the rest of the building before moving the eye into the room. A newer
  // selection can supersede a queued build while the worker is busy.
  async function prepareRoom(stop) {
    const host=viewRef.current?.find(f=>f.id===stop.floor)?.host;
    if(!host || !insideRef.current)return false;
    const [x,y]=stop.walk;
    const request={x,y,host,interiorStop:stop.floor};
    roomRequest.current=request;
    try {
      if(liteInsideAll())return true;
      if(nearHosts())insideRef.current();
      if(insideHosts.current?.has(host))return true;
      setWalkPrep(true);
      let job;
      do {
        job=insideJob.current;
        await job;
        if(roomRequest.current!==request || !mapRef.current)return false;
      } while(!insideHosts.current?.has(host) && job!==insideJob.current);
      return !!insideHosts.current?.has(host);
    } finally {
      if(roomRequest.current===request) {
        roomRequest.current=null;
        setWalkPrep(false);
      }
    }
  }

  async function startWalkAt(spawn) {
    if (pickRef.current || walkRef.current) return;
    await startWalk("prep");
    const w=pickRef.current?.world;
    if (!w) return;
    const stop=spawn?.scenic && WALK_VIEWS.find(v=>v.id===spawn.stop);
    if(stop?.bridgeId){
      const landing=walkingLanding(stop,w,viewRef.current||[]);
      if(!landing || w.blocked(spawn.x,spawn.y,landing.z)){
        pickRef.current=null;
        showToast(t("navi.noRoute"));
        return false;
      }
      spawn={...spawn,walkZ:landing.z};
    }
    if(stop?.floor) {
      const landing=walkingLanding(stop,w,viewRef.current||[],f=>floorG0(f,ll=>dem.groundAt(ll)));
      if(!landing || w.blocked(spawn.x,spawn.y,landing.z) || (walkSafeMode() && isLiteDevice())) {
        pickRef.current=null;
        showToast(t(walkSafeMode() && isLiteDevice()?"navi.walkSafeMode":"navi.noRoute"));
        return false;
      }
      if(!await prepareRoom(stop) || pickRef.current?.world!==w) {
        if(pickRef.current?.world===w)pickRef.current=null;
        return false;
      }
      spawn={...spawn,walkZ:landing.z,interiorStop:stop.floor};
    }
    if(spawn?.approach) {
      const shot=arrivalView(w,spawn.approach,spawn.place);
      if(!shot) {
        pickRef.current=null;
        return false;
      }
      pickStart("spawn",null,{...shot,walkZ:shot.z});
    } else pickStart("spawn", null, spawn);
    return true;
  }

  const enteredStreetView = useRef(null);
  useEffect(() => {
    if (!loaded || !props.streetView || enteredStreetView.current === props.streetView.id) return;
    const spawn = streetViewSpawn(props.streetView, featRef.current);
    if (!spawn) return;
    enteredStreetView.current = props.streetView.id;
    void startWalkAt(spawn);
  }, [loaded, props.streetView, features]); // eslint-disable-line react-hooks/exhaustive-deps

  function cancelPick() {
    if (!pickRef.current) return;
    pickRef.current = null;
    wrapRef.current?.classList.remove("cb3-picking");
    setPicking(null);
  }

  // 選んだところから歩きはじめる。how は "tap"（ev は地図のクリック）・"center"（画面のまん中）・"route"（ルートの出発点。
  // 案内中は今いるところ）・"gps"（現在地）
  function pickStart(how, ev, spawn) {
    const map = mapRef.current;
    const world = pickRef.current?.world;
    if (!map || !world) return;
    const p = propsRef.current;
    const path = p.route && p.route.length > 1 ? arrivalPath(p.route,p.dest) : null;
    const groundZ = (x, y) => {
      const g = world.pavedHeight(x, y) ?? dem.groundAt(toLngLat([x, y]));
      return Number.isFinite(g) ? g : map.getCenterElevation();
    };
    let x;
    let y;
    let z;
    let along = 0;
    let yaw = map.getBearing();
    if (how === "route" && path) {
      along = p.guiding && inRegion(p.gps) ? path.nearest(...toXY([p.gps.lng, p.gps.lat])) : 0;
      // 出発点が建物の中（スポットの点）なら、ルートが建物を出るところから
      for (let k = 0; k < 160 && along < path.len && routeBlocked(world, path, along); k++) along += 0.5;
      [x, y] = path.at(along);
      z = path.floorAt(world, along)?.z ?? groundZ(x, y);
      yaw = path.heading(along) ?? yaw;
    } else if (how === "gps" && inRegion(p.gps)) {
      [x, y] = toXY([p.gps.lng, p.gps.lat]);
      z = groundZ(x, y);
    } else if (how === "spawn" && spawn && Number.isFinite(spawn.x) && Number.isFinite(spawn.y)) {
      // 決まった場所から（バーチャルキャンパスの入口）
      x = spawn.x;
      y = spawn.y;
      z = Number.isFinite(spawn.walkZ) ? spawn.walkZ : groundZ(x, y);
      if (Number.isFinite(spawn.yaw)) yaw = spawn.yaw;
    } else if (how === "fly") {
      // いまのカメラの位置から飛ぶ（クリエイティブ。デバッグの道具）
      const cam = map.transform.getCameraLngLat();
      [x, y] = toXY([cam.lng, cam.lat]);
      z = map.transform.getCameraAltitude() - EYE;
    } else {
      // 指したところ：カメラから、指した地面の点（画面のまん中なら地図の中心）へのまっすぐな線で最初に当たる、立てるところ
      const ll = how === "tap" && ev ? ev.lngLat : map.getCenter();
      const [hx, hy] = toXY([ll.lng, ll.lat]);
      const hz = how === "tap" ? (map.queryTerrainElevation?.(ll) ?? groundZ(hx, hy)) : map.getCenterElevation();
      const cam = map.transform.getCameraLngLat();
      // 歩行から地図に戻って同じ位置で再開するとき、手前の屋根に飛ばない。
      const previous = how === "center" && sameFooting(lastFootingRef.current,world,map,hx,hy);
      [x, y, z] = previous || world.pick([...toXY([cam.lng, cam.lat]), map.transform.getCameraAltitude()], [hx, hy, hz]);
    }
    if (how !== "fly" && world.blocked(x, y, z)) [x, y, z] = world.freeNear(x, y, z); // 建物の中・壁ぎわなら、近くの外から
    if (path && how !== "route") along = path.nearest(x, y);
    pickRef.current = null;
    wrapRef.current?.classList.remove("cb3-picking");
    setPicking(null);
    const shot = how === "spawn" && spawn?.datum ? spawn : null;
    const eye = shot?.scenic ? shot.eye : streetViewEye(shot, z, ll => dem.groundAt(ll), EYE);
    beginWalk({ world, path, x, y, z, yaw, along, fly: how === "fly", shot, eye });
    const walker = walkRef.current;
    if (how === "route" && spawn?.preview && walker && path) {
      // Use the planner's exact route, including the selected door. Computing
      // a fresh GPS route here could silently choose a different entrance.
      const G = buildGuide(p.route, walker.world, { z0:z, stairs:p.routeStairs });
      if (G && p.dest) {
        guideRef.current = { dest:p.dest, G, along, dist:0, offSince:0,
          rerouteAt:performance.now(), arrived:0, uiAt:0 };
        guideLayerRef.current?.setGuide(G);
        pushGuideUi();
      }
      // On exit return to the route overview, including the departure and entrance.
      fitRef.current.route = null;
      walker.signalRun=signalPreview(path,viewRef.current);
      walker.auto = true;
      setWalkUi(u => ({ ...u, auto:true, hint:false }));
    }
  }

  // 歩いたまま別の所へ移る（メニューの「現在地へ移動」「ルートの出発点へ移動」。2026-11-25：歩きはじめるところを選ぶ画面をやめたので）。
  // 目の高さ・画角はふつうの歩き（写真の撮影地点から来ても戻す）
  function teleportTo(how) {
    const w = walkRef.current;
    const p = propsRef.current;
    if (!w || w.anim || w.veh?.ride) return;
    let x;
    let y;
    let yaw = w.yaw;
    if (how === "gps" && inRegion(p.gps)) [x, y] = toXY([p.gps.lng, p.gps.lat]);
    else if (how === "route" && w.path) {
      // 出発点が建物の中（スポットの点）なら、ルートが建物を出るところから（歩きはじめと同じ）
      let along = 0;
      for (let k = 0; k < 160 && along < w.path.len && routeBlocked(w.world, w.path, along); k++) along += 0.5;
      [x, y] = w.path.at(along);
      yaw = w.path.heading(along) ?? yaw;
    } else return;
    const startFloor = how === "route" && w.path ? w.path.floorAt(w.world, w.path.nearest(x, y)) : null;
    let z = startFloor?.z ?? w.world.pavedHeight(x, y) ?? dem.groundAt(toLngLat([x, y]));
    if (!Number.isFinite(z)) return;
    if (w.world.blocked(x, y, z)) [x, y, z] = w.world.freeNear(x, y, z);
    Object.assign(w, { x, y, z, yaw, roll: 0, fov: WALK_FOV, baseFov: WALK_FOV, baseEye: EYE, eyeH: EYE, eyeZ: z + EYE,
      vx: 0, vy: 0, vz: 0, eyeOff: 0, bobAmp: 0, deck: null, seat: null, anim: null, auto: false, done: false, onGround: true, fly: false, noclip: false });
    if (w.path) w.along = w.path.nearest(x, y);
    w.keys.clear();
    setFilmView(null);
    setPortrait(false);
    setWalkUi((u) => ({ ...u, auto: false, done: false, seated: false, fly: false, noclip: false, stop: null }));
    mapRef.current?.triggerRepaint();
  }

  // Change viewpoints without leaving the walk, acquiring a new pointer
  // lock or rebuilding the navigation world. The floor is resolved against
  // the current map including edited ground, steps and building entrances.
  async function visitOnFoot(tour) {
    const w=walkRef.current;
    if(!w || w.anim?.out || w.veh?.ride || w.auto || w.moonScope || !tour)return;
    const {x,y,yaw,pitch,fov,eye}=tourSpawn(tour);
    const floor=walkingLanding(tour,w.world,viewRef.current||[],f=>floorG0(f,ll=>dem.groundAt(ll)));
    if((tour.bridgeId && !floor) || (tour.floor && (!floor || (walkSafeMode() && isLiteDevice())))) {
      showToast(t(floor?"navi.walkSafeMode":"navi.noRoute"));
      return;
    }
    const z=floor?.z ?? w.world.pavedHeight(x,y) ?? dem.groundAt(toLngLat([x,y]));
    if(!Number.isFinite(z) || w.world.blocked(x,y,z)) {
      showToast(t("navi.noRoute"));
      return;
    }
    if(tour.floor) {
      if(!await prepareRoom(tour) || walkRef.current!==w || w.anim?.out)return;
    } else if(roomRequest.current) {
      roomRequest.current=null;
      setWalkPrep(false);
    }
    Object.assign(w,{x,y,z,yaw,pitch,roll:0,fov,baseFov:fov,baseEye:eye,eyeH:eye,eyeZ:z+eye,
      vx:0,vy:0,vz:0,eyeOff:0,bobAmp:0,deck:floor?.deck??null,seat:null,seatAim:null,anim:null,
      interiorStop:tour.floor||null,scenicStop:tour.id,sprintLatch:false,fly:false,noclip:false,onGround:true,auto:false,done:false});
    if(w.path)w.along=w.path.nearest(x,y);
    w.keys.clear();
    w.joy.x=0;
    w.joy.y=0;
    setWalkUi(u=>({...u,stop:tour.id,hint:false,help:false,seated:false,fly:false,noclip:false,
      auto:false,done:false,aim:null}));
    propsRef.current.onWalkVisit?.(tour);
    if(insideRef.current && nearHosts())insideRef.current();
    mapRef.current?.triggerRepaint();
  }

  function returnToStreetView(id) {
    const view = CAMPUS_VIEWS.find(v => v.id === id) || STREET_VIEWS.find(v => v.id === id);
    const w=walkRef.current, p=streetViewSpawn(view,featRef.current);
    if (!p || !w || w.veh?.ride) return;
    let {x,y}=p;
    let z=w.world.pavedHeight(x,y) ?? dem.groundAt(toLngLat([x,y]));
    if (!Number.isFinite(z)) return;
    if(w.world.blocked(x,y,z)) [x,y,z]=w.world.freeNear(x,y,z);
    const eye=streetViewEye(p,z,ll=>dem.groundAt(ll),EYE);
    Object.assign(w,{x,y,z,yaw:p.yaw,pitch:p.pitch,roll:p.roll,baseFov:p.fov,fov:p.fov,baseEye:eye,eyeH:eye,eyeZ:z+eye,
      vx:0,vy:0,vz:0,eyeOff:0,bobAmp:0,deck:null,seat:null,anim:null,auto:false,onGround:true,fly:false,noclip:false});
    w.keys.clear();
    setFilmView(id);
    if (propsRef.current.streetView && typeof window !== "undefined") {
      const url = new URL(window.location.href);
      for (const key of ["streetView", "photo", "landmark"]) url.searchParams.delete(key);
      url.searchParams.set(view.landmark ? "landmark" : view.coord ? "photo" : "streetView", view.number ?? id);
      window.history.replaceState(window.history.state,"",url);
    }
    setPortrait(true);
    mapRef.current?.triggerRepaint();
  }

  function beginWalk({ world: world0, path, x, y, z, yaw, along, fly = false, shot = null, eye = EYE }) {
    lastFootingRef.current = null;
    const map = mapRef.current;
    if (!map || walkRef.current) return;
    // 詳細モードで階を切り取って見ていたときは、全部の階（天井のある建物の中）で歩く
    let world = world0;
    const photoWalk = shot?.campus;
    const allFloorFeatures = (detailRef.current && levels.length) || photoWalk
      ? detailView(featRef.current || [], { detail: true, level: "all" }) : viewRef.current || [];
    if ((detailRef.current && levels.length && viewLevel !== "all") || (photoWalk && !detailRef.current)) {
      const R = regionOf(data);
      const [bx0, by0] = toXY([R.w, R.s]);
      const [bx1, by1] = toXY([R.e, R.n]);
      world = walkWorld({
        town:true,
        data, features: allFloorFeatures, surfaceAt: (ll) => dem.surfaceAt(ll), digs: dem.digs, cut: cutRef.current,
        replaced: replacedRef.current, heights: builtRef.current.heights, decks: bridgesRef.current, posts: (lampsRef.current || []).filter((l) => !l.fixed).map((l) => [l.x, l.y]),
        bounds: [bx0 + 40, by0 + 40, bx1 - 40, by1 - 40], groundAt: (ll) => dem.groundAt(ll),
      });
    }
    // エレベーターの閉まった扉は通れない（動く壁）
    world.setDyn?.((x, y, z) => {
      const doors = doorsRef.current;
      return liftBlocked(liftsRef.current.list, liftsRef.current.states, x, y, z) ||
        gateBlocked(doors.list, doors.open, x, y, z) || roomDoorBlocked(doors.list, doors.open, x, y, z) ||
        vehicleBlocks(walkRef.current?.veh?.list, walkRef.current?.veh?.ride, x, y, z);
    });
    world.setDynFloor?.((x, y) => liftFloors(liftsRef.current.list, liftsRef.current.states, x, y)); // かごの床（昇降路の階の床には穴）
    // いまのカメラの位置（ここから目の高さへ降りていく）
    const cam = map.transform.getCameraLngLat();
    const alt = map.transform.getCameraAltitude();
    const c = map.getCenter();
    const [camX, camY] = toXY([cam.lng, cam.lat]);
    const D0 = Math.max(1, walkCameraDistance(c.lat, map.getZoom(), map.transform.height, map.transform.fovInRadians));
    const handlers = ["dragPan", "dragRotate", "scrollZoom", "touchZoomRotate", "touchPitch", "doubleClickZoom", "keyboard", "boxZoom"].filter((h) => map[h]?.isEnabled?.());
    const restore = { maxZoom: Math.min(20, map.getMaxZoom()), maxPitch: map.getMaxPitch(), fov: map.transform.fov, roll: map.getRoll(), handlers };
    const touch = !!window.matchMedia?.("(pointer: coarse)").matches;
    walkRef.current = {
      reducedMotion: window.matchMedia?.("(prefers-reduced-motion: reduce)"),
      startedAt: performance.now(), // スマホ：歩きはじめて少しのあいだは建物の中を作り直さない（nearHosts）
      world, path, x, y, z, vx: 0, vy: 0, vz: 0, onGround: !fly, deck: null, yaw, pitch: shot?.pitch ?? WALK_PITCH.start, along,
      eyeOff: 0, bobPhase: 0, bobAmp: 0, fov: shot?.fov ?? WALK_FOV, baseFov: shot?.fov ?? WALK_FOV, baseEye: eye, roll: shot?.roll ?? 0,
      // fly：飛んでいる（クリエイティブ）、noclip：すり抜け（スペクテイター）、lastSpace：Space 2回の判定、flyDown：「下」のボタン
      fly, noclip: false, lastSpace: 0, flyDown: false,
      keys: new Set(), joy: { x: 0, y: 0 }, run: false, sprintLatch: false, lastW: 0, touch,
      // 椅子に座る（campus3dSeats）：seats は座れるものの並び、seat は座っている所（null は立っている）、eyeH は足もとから目まで（座ると下がる）
      seats: collectSeats(allFloorFeatures, (ll) => dem.groundAt(ll)),
      patioStored: allFloorFeatures.some(f=>f.patioStored),
      interiorStop:shot?.interiorStop||null,scenicStop:shot?.stop,
      seat: null, seatAim: null, eyeH: eye, noJumpUntil: 0,
      auto: false, done: false, lookHold: 0, locked: false, unlockedAt: 0, restore, last: 0, raf: 0,
      anim: { t0: performance.now(), dur: 1500, from: { x: camX, y: camY, z: alt, yaw: map.getBearing(), pitch: map.getPitch(), D: D0, fov: restore.fov } },
    };
    map.stop();
    cancelAnimationFrame(followRaf.current);
    followRaf.current = 0;
    handlers.forEach((h) => map[h].disable());
    map.setMaxZoom(WALK_MAX_ZOOM);
    map.setMaxPitch(180);
    map.setCenterClampedToGround(false);
    // スマホ：段彩を隠す。歩いているあいだに落ちたかの印（WALK_CRASH_KEY。ふつうにやめたら消す）
    if (isLiteDevice()) {
      // 段彩（cb-relief。MapLibre の color-relief）は描くたびにタイルごとの標高の絵を GPU へ送り直す（MapLibre 5.24。俯瞰では描き直しが
      // まれで目立たないが、歩くと毎フレーム。WebKit で 1 秒 40〜60 MB 送り、フレームが 0.2 fps まで落ちていた）。目の高さでは段彩は
      // ほとんど見えないので、歩くあいだは隠す（2026-11-26）
      if (map.getLayer("cb-relief")) map.setLayoutProperty("cb-relief", "visibility", "none");
      markWalkLive(true);
      if (walkSafeMode()) setTimeout(() => walkRef.current && showToast(t("navi.walkSafeMode"), 6500), 1800); // 長い文なので長めに
    }
    if (skyRef.current) skyRef.current.filmExposure = shot && !shot.scenic ? .84 : 0;
    map.setSky(skyOf(lookRef.current, skyRef.current?.colors));
    trainsLayerRef.current?.setXray(false); // トンネルの中の列車を地面ごしに見せない
    // 地下の駅（大岡山駅のホーム。掘らない地下の階＝digMode "cut"）を歩けるように、カメラを地形の面の下へ入れてよい。MapLibre は
    // カメラが地形の下にあると持ち上げる（_elevateCameraIfInsideTerrain）ので、歩くあいだだけ止める（地形は下から見ると描かれない）
    map._elevateCameraIfInsideTerrain = () => ({});
    // マーカー（ラベル・駅名・現在地・ピン）は地図から外す。MapLibre は地図が動くたびにマーカーごとに地形の奥行きを
    // GPU から読む（readPixels）ので、毎フレーム動かすと 2〜3fps まで落ちる。残るマーカー（エディタの点）は奥行きを読ませない
    const own = [mk.current.gps, mk.current.pin?.m, mk.current.start].filter(Boolean);
    own.forEach((m) => m.remove());
    walkRef.current.detached = own;
    if (map.terrain) map.terrain.depthAtPoint = () => 1; // 1 ＝いちばん奥：マーカーはいつも見えている扱い
    wrapRef.current?.classList.add("cb3-walking");
    // スマホ（指で触る）：画面いっぱいで歩く（横にしてもよい）
    if (touch) {
      wrapRef.current?.classList.add("cb3-full");
      enterFullWalk();
      applyRot();
      requestAnimationFrame(() => mapRef.current?.resize());
    }
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur?.();
    setFilmView(shot?.viewId ?? null);
    setPortrait(!!shot && !shot.scenic);
    setWalking(true);
    setWalkUi({ run: false, auto: false, route: !!path, done: false, hint: true, locked: false, touch, fly, noclip: false, aim: null, seated: false, ride: null, stop:shot?.stop });
    // 持ち物（端末に保存したもの。日が変わっていればお金を補充）
    const iv = loadInventory();
    invRef.current = iv;
    saveInventory(iv);
    setInv(iv);
    // 乗り物（端末に保存した置き場所。いまの建物で壁の中・足場のない所になっていれば出さない）
    const vs = loadVehicles();
    const parkedCar = vs.parked.car;
    const road = parkedCar && carFits(world, parkedCar.x, parkedCar.y, parkedCar.z, parkedCar.yaw);
    const bike = vs.parked.bike;
    walkRef.current.veh = {
      list: { bike: bike && bikeFits(world,bike.x,bike.y,bike.z,bike.yaw).ok ? { kind: "bike", ...bike } : null,
        car: road?.ok ? { kind:"car", ...parkedCar, z:road.z, zr:road.z, pitch:road.pitch, roll:road.roll, heights:road.heights } : null, jet:null, drone:null },
      ride: null, view: vs.view, cam: null, motor: null, hudAt: 0, spaceDown: false, stairsAt: 0,
    };
    walkRef.current.vehMenu = false;
    setVehUi({ menu: false, parked: null });
    // バーチャルキャンパスのゲーム（props.game。キャンパスロワイヤル）：持ち物・乗り物は使わない。ゲームの形のレイヤーを足して知らせる
    const game = propsRef.current.game;
    if (game) {
      invRef.current = null;
      setInv(null);
      walkRef.current.veh = null;
      walkRef.current.game = game;
      if (!map.getLayer("cb-royale")) map.addLayer(createVehiclesLayer({ id: "cb-royale", light: lookRef.current.light, exaggeration: TERRAIN_EXAG, frame: () => walkRef.current?.game?.frame(performance.now()) ?? null, onMatrix: (M, cv) => walkRef.current?.game?.matrix?.(M, cv) }), "nav-route-passed");
      // 一人称の手と装備：いちばん上の層で、深さを消してから描く（壁ぎわでもめりこまない）
      if (!map.getLayer("cb-royale-vm")) {
        const vm = createVehiclesLayer({ id: "cb-royale-vm", light: lookRef.current.light, exaggeration: TERRAIN_EXAG, frame: () => walkRef.current?.game?.viewFrame?.(performance.now()) ?? null });
        const render0 = vm.render;
        vm.render = function (g, args) {
          if (!walkRef.current?.game?.hasView?.()) return undefined;
          g.depthMask(true);
          g.clear(g.DEPTH_BUFFER_BIT);
          return render0.call(this, g, args);
        };
        map.addLayer(vm);
      }
      game.begin({ world, map, walkRef, ray: (pt) => walkRay(map, walkRef.current, pt), toast: showToast, repaint: () => map.triggerRepaint(), groundAt: (gx, gy) => dem.groundAt(toLngLat([gx, gy])) });
    }
    walkRef.current.raf = requestAnimationFrame(walkTick);
  }

  function walkTick(now) {
    const w = walkRef.current;
    const map = mapRef.current;
    if (!w || !map) return;
    w.raf = requestAnimationFrame(walkTick);
    const dt = w.last ? Math.min(0.1, (now - w.last) / 1000) : 0; // 遅い端末（10fps ほど）でも動く速さは変えない。タブを戻したときに飛ばない
    w.last = now;
    // はじめ・おわりのつなぎ：カメラの位置・向き・中心までの距離・画角を少しずつ
    if (w.anim) {
      const a = w.anim;
      // 重い内装を読み込んだ直後は、最初のフレーム時刻が開始時刻より前になることがある。
      const k = Math.max(0, Math.min(1, (now - a.t0) / a.dur));
      const e = easeInOut(k);
      const f = a.from;
      const to = a.to || { x: w.x, y: w.y, z: w.z + w.baseEye, yaw: w.yaw, pitch: w.pitch, D: VIEW_D, fov: w.baseFov };
      const fov = f.fov + (to.fov - f.fov) * e;
      map.setVerticalFieldOfView(fov);
      const D = Math.exp(Math.log(f.D) + (Math.log(to.D) - Math.log(f.D)) * e);
      const pos = { x: f.x + (to.x - f.x) * e, y: f.y + (to.y - f.y) * e, z: f.z + (to.z - f.z) * e };
      map.jumpTo({ ...eyeCamera(pos, f.yaw + angDiff(to.yaw, f.yaw) * e, f.pitch + (to.pitch - f.pitch) * e, { height: map.transform.height, fov: (fov * Math.PI) / 180 }, D), roll: a.out ? w.roll * (1 - e) + w.restore.roll * e : w.restore.roll * (1 - e) + w.roll * e });
      if (k >= 1) {
        w.anim = null;
        if (a.out) finishWalk();
      }
      return;
    }
    const keys = w.keys;
    const key = (...codes) => (codes.some((c) => keys.has(c)) ? 1 : 0);
    // 実物のコントローラー（campus3dTwin）：タイヤを回した速さで前後・傾きで前後と横（キー・スティックに足す）、基板を回した角度だけ向き
    const TW = twinRef.current;
    const deviceInput = TW.connected ? twinInput(TW, now, SPEED) : null;
    const tin = phoneOpenRef.current ? null : deviceInput;
    let fwd = key("KeyW", "ArrowUp") - key("KeyS", "ArrowDown") + w.joy.y + (tin ? tin.fwd : 0);
    let side = key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft") + w.joy.x + (tin ? tin.side : 0);
    let turn = key("KeyE") - key("KeyQ");
    const look = key("KeyR", "PageUp") - key("KeyF", "PageDown");
    let sprint = w.run || w.sprintLatch || keys.has("ShiftLeft") || keys.has("ShiftRight") || !!tin?.sprint;
    let sneak = keys.has("KeyC");
    let jump = keys.has("Space") && now > w.noJumpUntil; // 立った直後（ジャンプのボタン・Space で立つ）は跳ばない
    if (w.star && (w.veh?.ride || w.auto || jump || Math.abs(fwd)+Math.abs(side)>.08))
      leaveStars(w,!w.veh?.ride && !w.auto);
    // バーチャルキャンパスのゲーム（props.game。キャンパスロワイヤル）：構えているあいだは遅く、など入力を書きかえる
    if (w.game) ({ fwd, side, turn, jump, sprint, sneak } = w.game.input({ fwd, side, turn, jump, sprint, sneak }, now));
    // 自分で動いたら、ルートの自動はやめる
    if (w.auto && (Math.abs(fwd) > 0.05 || Math.abs(side) > 0.05 || jump)) {
      w.auto = false;
      setWalkUi((u) => ({ ...u, auto: false }));
    }
    let s = { x: w.x, y: w.y, z: w.z, vx: w.vx, vy: w.vy, vz: w.vz, onGround: w.onGround, deck: w.deck, yaw: w.yaw, pitch: w.pitch, along: w.along };
    if (tin?.dYaw) {
      s.yaw = (s.yaw + tin.dYaw + 360) % 360;
      if (Math.abs(tin.dYaw) >= 0.2) w.lookHold = now + 2500; // ルートを自動で歩いているときも、向けた向きを見る
    }
    // エレベーター：押したボタン（呼び・行き先）へかごを動かし、扉を開け閉めする。かごの中の人は、かごが動いているあいだいっしょに上下する
    const LF = liftsRef.current;
    let ride = -1;
    let rideDz = 0;
    if (LF.list.length && !w.fly) {
      LF.list.forEach((L, i) => {
        const r = stepLift(L, LF.states[i], { x: w.x, y: w.y, z: w.z }, dt);
        if (r.changed) {
          LF.dirty = true;
          map.triggerRepaint();
        }
        if (r.riding) {
          ride = i;
          rideDz = r.dz;
        }
      });
    }
    const riding = ride >= 0 && LF.states[ride].phase === "moving";
    // 椅子に座っている（campus3dSeats）：座面の所に止まって向きだけ回せる。Space（ジャンプのボタン）・Shift・動くキー（スティック）で立つ
    if (w.seat) {
      if (jump || keys.has("ShiftLeft") || keys.has("ShiftRight") || Math.abs(fwd) > 0.5 || Math.abs(side) > 0.5) {
        s = { ...s, ...standUp(w) };
        jump = false;
      } else {
        const k = Math.min(1, dt * 10);
        s = { ...s, x: s.x + (w.seat.x - s.x) * k, y: s.y + (w.seat.y - s.y) * k, z: w.seat.z, vx: 0, vy: 0, vz: 0, onGround: true, deck: null, yaw: (s.yaw + turn * TURN_DEG * dt + 360) % 360 };
      }
    }
    const gameStep = w.game ? w.game.step(w, s, { fwd, side, turn, jump, sprint, sneak }, dt, now) : null;
    if (gameStep) {
      s = gameStep; // ゲームが動かした（飛行機・降下・観戦）。地上ではゲームは null を返し、いつもの歩き
    } else if (w.seat) {
      /* 座っている（上で決めた） */
    } else if (w.veh?.ride) {
      // 乗り物（自転車・車・ドローン。campus3dVehicles）：乗り物を動かし、歩く人は乗っている所（ドローンは操縦する人のまま）
      s = stepRide(w, s, { fwd, side, turn, sprint, riding, rideDz }, dt, now);
    } else if (riding) {
      s = { ...s, z: s.z + rideDz, vx: 0, vy: 0, vz: 0, onGround: true, deck: null, yaw: (s.yaw + turn * TURN_DEG * dt + 360) % 360 };
    } else if (w.fly) {
      // 飛ぶ（クリエイティブ）：Space で上・Shift で下（「下」のボタンも）・W 2回か「走る」で速く。下りて足場に着いたら飛ぶのをやめる
      s = stepFly(s, { fwd, side, turn, up: keys.has("Space"), down: keys.has("ShiftLeft") || keys.has("ShiftRight") || w.flyDown, sprint: w.run || w.sprintLatch }, dt, w.world, { noclip: w.noclip });
      if (s.landed) setFly(w, false);
    } else if (w.auto && w.path) {
      // 見回しているあいだ（マウス・ドラッグ・回すキー）は、進む向きへ顔を戻さない
      const playback=w.signalRun;
      let routeDt=dt;
      if(playback && playback.path===w.path){
        const before=playback.waiting;
        routeDt=previewStep(playback,w.along,w.z,worldClock(),dt,sprint?ROUTE_SPEED.run:ROUTE_SPEED.walk);
        if(before!==playback.waiting){
          const signalWait=playback.waiting;
          setWalkUi(u=>({...u,signalWait}));
        }
      }
      s = stepRoute(s, w.path, routeDt, w.world, { run: sprint, steer: !turn && now > w.lookHold });
      if (turn) s.yaw = (s.yaw + turn * 120 * dt + 360) % 360;
      // 建物に入るところ：この先で建物を出るなら、出たところまで進む（建物の中を通るルート）。出なければ、入口で着いた
      if (routeBlocked(w.world, w.path, s.along) && !routeBlocked(w.world, w.path, w.along)) {
        let t = s.along;
        while (t < w.path.len && routeBlocked(w.world, w.path, t)) t += 0.5;
        const at = (al) => {
          const [nx, ny] = w.path.at(al);
          const f = w.path.floorAt(w.world, al);
          return { x: nx, y: ny, z: f ? f.z : w.z, along: al, stepUp: 0 };
        };
        // 目的地の建物の入口：壁の目の前ではなく、4m 手前から建物を見上げる
        s = t >= w.path.len ? { ...s, ...at(Math.max(0, w.along - 4)), pitch: 92, done: true } : { ...s, ...at(t) };
      }
      if (s.done) {
        w.auto = false;
        w.done = true;
        // The phone announces the actual entrance. Keep the finished
        // state for replay without a second caption during the visit.
        const g = guideRef.current;
        const announced = !!g && followsDoor(g.dest.id) && (g.arrived > 0 || atThreshold(s, g.G.end));
        setWalkUi((u) => ({ ...u, auto: false, done: true, announced }));
      }
    } else s = stepBody(s, { fwd, side, turn, jump, sprint, sneak, autoJump: w.touch }, dt, w.world);
    // 実物のコントローラーの手ごたえ：タイヤで前へ進もうとして、壁に正面から止められている（進もうとした 1/4 も進めない）とタイヤを止める。
    // 止めているあいだは 0.3m 先が進めるか見て、あいたら放す（向きを変えた・後ろへ下がった）。歩く以外（飛ぶ・ルート・エレベーター）は放す
    if (tin) {
      const plain = !riding && !w.fly && !(w.auto && w.path);
      let blocked = false;
      let free = true;
      if (plain) {
        const b = (s.yaw * Math.PI) / 180;
        const fx = Math.sin(b);
        const fy = Math.cos(b);
        const want = (s.vx * fx + s.vy * fy) * dt; // 進もうとした距離（壁に押しつけていても勢いは残る）
        const got = (s.x - w.x) * fx + (s.y - w.y) * fy;
        blocked = !!s.hit && tin.tireV > 0.1 && want > 0.08 * dt && got < want * 0.25; // ゆっくり回して押しても（0.1 m/s から）
        if (TW.hold != null) {
          const r = w.world.move(s.x, s.y, s.z, fx * 0.3, fy * 0.3, { onGround: s.onGround, deck: s.deck });
          free = (r.x - s.x) * fx + (r.y - s.y) * fy > 0.18;
        }
      }
      twinHaptics(TW, { blocked, free, dt }, now, (c) => twinSend(TW, c));
      // パネルの今の値（0.12 秒ごと）
      if (twinLiveRef.current && now - (TW.hudAt || 0) > 120) {
        TW.hudAt = now;
        const tl = twinTilt(TW);
        // 止めているあいだは、モータに出している PWM（0〜220。押しこむと大きくなる）も
        twinLiveRef.current.textContent = t("navi.twinLive", { v: tin.tireV.toFixed(1), f: Math.round(tl.fwd), s: Math.round(tl.side) }) + (TW.hold != null ? `・${t("navi.twinWall")} PWM ${Math.abs(TW.pwm)}` : "");
      }
    }
    if (ride >= 0 && !riding && rideDz) s.z += rideDz;
    s.pitch = Math.min(WALK_PITCH.max, Math.max(WALK_PITCH.min, s.pitch + look * 80 * dt));
    const onFoot = s.onGround && !w.fly && !w.veh?.ride && !w.seat && !riding;
    const stepDistance = onFoot ? Math.hypot(s.x - w.x, s.y - w.y) : 0;
    Object.assign(w, s);
    // 戻ってくるドローン（操縦していないとき）：ひとりで操縦する人の前へ飛んで、着いたらしまう
    if (w.veh?.list.drone && w.veh.ride !== "drone") {
      const d = stepDrone(w.veh.list.drone, {}, dt, w.world, droneHome(w));
      w.veh.list.drone = d;
      if (d.note) droneNote(d);
      if (d.done) stowDrone(w);
    }
    // 自動ドア：歩く人の足もとから DOOR_TRIGGER m の扉は開き、離れると閉じる（動いているあいだは描き直す）
    const D = doorsRef.current;
    // 改札の羽：ルートを自動で歩くときは持っているカードでかざす。自分で歩いて閉じた羽の前に来たら、かざし方をお知らせ（8 秒に 1 回まで）
    if (invRef.current) {
      for (const d of D.list) {
        if (!d.gate || (d.until || 0) > now) continue;
        const l = d.gate;
        const dist = Math.hypot(w.x - l.m[0], w.y - l.m[1]);
        if (dist > 1.3 || Math.abs(w.z - l.zf) > 0.8) continue;
        if (w.auto) tapGate(l);
        else if (dist < 0.9 && now - (w.gateHintAt || 0) > 8000) {
          w.gateHintAt = now;
          showToast(t(l.card === "ic" ? "inv.gateHintIc" : "inv.gateHintStudent"));
        }
      }
    }
    if (D.list.length && stepDoors(D.list, D.open, { x: w.x, y: w.y, z: w.z }, dt)) {
      D.dirty = true;
      map.triggerRepaint();
    }
    // 目：段を上り下りしたときはなめらかに追いつく。歩いているあいだは少し上下にゆれる（Minecraft の「画面の揺れ」）
    w.eyeOff = (w.eyeOff - (s.stepUp || 0)) * Math.exp(-dt * 12);
    const hs = Math.hypot(w.vx, w.vy);
    // ダッシュ中は画角を少し広げる（飛んでいるときの Shift は下りるので、速く飛ぶのは「走る」か W 2回）
    const fast = w.fly ? w.run || w.sprintLatch : sprint;
    const moon = envRef.current?.moon;
    if (w.moonScope && (!moon || moon.elevation <= 0 || w.veh?.ride)) setMoonScope(w, false);
    if (w.moonScope) {
      const { dir } = moonFromEye(moon, [w.x, w.y, w.z + w.eyeH]);
      w.yaw = (Math.atan2(dir[0], dir[1])*180/Math.PI + 360) % 360;
      w.pitch = 90 + Math.asin(dir[2])*180/Math.PI;
    }
    const fovTarget = w.game?.fov(w) ?? (w.moonScope ? 1.65 : (w.veh?.ride ? vehFov(w) : null) ?? w.baseFov + (fast && hs > SPEED.walk + 0.3 ? SPRINT_FOV : 0));
    w.fov += (fovTarget - w.fov) * Math.min(1, dt * 8);
    if (Math.abs(w.fov - map.transform.fov) > (w.moonScope ? 0.002 : 0.05)) map.setVerticalFieldOfView(w.fov);
    w.eyeH += ((w.seat ? w.seat.eye : w.baseEye) - w.eyeH) * Math.min(1, dt * 8); // 座る・立つときはなめらかに
    const gait = stepWalkView(w, stepDistance, dt, map.transform.fov, !onFoot || w.reducedMotion?.matches);
    w.eyeZ = w.z + w.eyeH + w.eyeOff + gait.height;
    // 乗り物に乗っているあいだのカメラ（乗っている人の目・ドローンのカメラ・後ろから。campus3dVehicles の vehicleCamera）
    const VHc = w.veh;
    if (VHc?.ride && VHc.list[VHc.ride]) {
      const vk = VHc.ride, vv = VHc.list[vk];
      VHc.cam = vehicleCamera(vk, vv, VHc.view[vk], { yaw: vk === "drone" ? 0 : angDiffV(w.yaw, vv.yaw), pitch: w.pitch, steady: w.reducedMotion?.matches }, dt, w.world, VHc.cam);
      w.eyeZ = VHc.cam.z;
    } else if (VHc) VHc.cam = null;
    const camX = VHc?.cam ? VHc.cam.x : w.x, camY = VHc?.cam ? VHc.cam.y : w.y; // 地面の下かを見る所（後ろからのカメラ・ドローンはカメラの所）
    // 地面の下（大岡山駅の地下ホーム）：目が地面より下のあいだだけ、MapLibre の地形を外し、地図の建物（fill-extrusion）を隠す。
    // 地形を残すと (1) タイルのふちの継ぎ目を隠す垂直のすそ、(2) 改札の中の床の下を掘ったふちの崖、(3) 地形に合わせて下の端を下げた
    // 地図の建物の壁が、ホームの中に白い壁として立つ（地形の面そのものは下からは描かれない）。地下からは外の地面と建物は見えない
    if (map.terrain || w.terrainSpec) {
      const gEye = dem.groundAt(toLngLat([camX, camY]));
      // 掘って上の開いた地下（Taki Plaza の明かり取りの地下の階など：dig の帯あり）の中は、空や外の建物が見えるので地面の下と見なさない。
      // 駅の改札の中の床の下（帯なしの dig）は屋根の下なので地面の下のまま
      const openPit = dem.digs.some((d) => d.f?.band !== false && pointInRing(camX, camY, d.ring) && !d.holes.some((h) => pointInRing(camX, camY, h)));
      // 天井のある平地（屋根つきの踊り場）のふたの下で、その平地のガラスの面の外が掘らない地下の階（digMode "cut"）なら、地面の下と見なす。
      // 足もとの地面は平地の高さで読むので「地面の上」になり、地形が残って、ガラスの向こうの階（附属図書館の入口ホール）が、掘った平地のふちの
      // 地形の斜面でふさがって見えた（2026-11-14、ユーザーの目印「ふさがってる」）。外が掘った地下・空の見える所（Taki の玄関・地下通路）は今までどおり
      if (!w.lidCut || w.lidCut.src !== dem.terraces) {
        const cuts = cutFloorRegions(viewRef.current || [], (ll) => dem.groundAt(ll));
        const inCut = (p) => cuts.some((c) => pointInRing(p[0], p[1], c.ring) && !c.holes.some((h) => pointInRing(p[0], p[1], h)));
        const list = !cuts.length ? [] : dem.terraces.filter((t) => t.f.ceiling > 0 && (t.f.faces || []).some((fc, i) => {
          if (!(fc?.glass > 0)) return false;
          const a = t.ring[i], b = t.ring[(i + 1) % t.ring.length];
          const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], nrm = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];
          return [0.6, -0.6].some((k) => { const p = [mid[0] + nrm[0] * k, mid[1] + nrm[1] * k]; return !pointInRing(p[0], p[1], t.ring) && inCut(p); });
        }));
        // その平地と辺を共有する、天井のない掘った平地（入口の階段の穴）：目がふたの高さより下のあいだは同じく地面の下と見なす
        // （階段の途中から見ても、ガラスの向こうのホールが地形の斜面でふさがって見えた。2026-11-14、目印「遠くから見ると…中が見えない」）
        const shares = (r1, r2) => r1.some((a, i) => { const b = r1[(i + 1) % r1.length]; return r2.some((c, j) => { const d = r2[(j + 1) % r2.length]; return (Math.hypot(a[0] - c[0], a[1] - c[1]) < 0.05 && Math.hypot(b[0] - d[0], b[1] - d[1]) < 0.05) || (Math.hypot(a[0] - d[0], a[1] - d[1]) < 0.05 && Math.hypot(b[0] - c[0], b[1] - c[1]) < 0.05); }); });
        const pits = [];
        for (const L of list) for (const t of dem.terraces) if (t !== L && !(t.f.ceiling > 0) && t.elev < L.elev + L.f.ceiling && shares(t.ring, L.ring)) pits.push({ t, top: L.elev + L.f.ceiling });
        w.lidCut = { src: dem.terraces, list, pits };
      }
      const underLid = w.lidCut.list.some((t) => w.eyeZ < t.elev + t.f.ceiling && pointInRing(camX, camY, t.ring)) || w.lidCut.pits.some(({ t, top }) => w.eyeZ < top && pointInRing(camX, camY, t.ring));
      const under = Number.isFinite(gEye) && (w.eyeZ < gEye - 0.5 || underLid) && !openPit;
      if (under !== !!w.underTerrain) {
        w.underTerrain = under;
        if (under) {
          w.terrainSpec = map.getTerrain();
          map.setTerrain(null);
        } else if (w.terrainSpec) {
          map.setTerrain(w.terrainSpec);
          w.terrainSpec = null;
          tuneTerrain(map, { walking: () => !!walkRef.current, lite: isLiteDevice() });
          if (map.terrain) map.terrain.depthAtPoint = () => 1; // 歩くあいだはマーカーに地形の奥行きを読ませない（はじめと同じ）
        }
        if (map.getLayer("cb-buildings")) map.setLayoutProperty("cb-buildings", "visibility", under ? "none" : "visible");
      }
    }
    const vc = w.game?.camera(w) || VHc?.cam; // ゲームの三人称・乗り物に乗っているあいだはそのカメラ
    if (w.roll && (fwd || side || turn)) w.roll *= Math.exp(-dt * 5);
    const view = { height: map.transform.height, fov: map.transform.fovInRadians };
    // A longer sight line at narrow FOV keeps the eye in place at the map's zoom limit.
    const focusDistance = VIEW_D * Math.max(1, Math.tan(w.baseFov*Math.PI/360) / Math.tan(view.fov/2));
    w.viewDistance = focusDistance;
    const gazePitch = Math.min(WALK_PITCH.max, Math.max(WALK_PITCH.min, w.pitch + gait.pitch));
    const camera = vc ? eyeCamera(vc, vc.yaw, vc.pitch, view) : eyeCamera({ x: w.x, y: w.y, z: w.eyeZ }, w.yaw + gait.yaw, gazePitch, view, focusDistance);
    map.jumpTo({ ...camera, roll: vc ? vc.roll || 0 : w.moonScope ? 0 : w.roll });
    if (VHc) vehHud(w, now); // 乗っているあいだの表示（速さ・ドローンの高さ・電池）
    // スマホのナビ（campus3dGuide）：帯の上の今いる所・外れたら引き直す・着いたらお知らせ（スマホの値は 0.25 秒ごと）
    if (guideRef.current) guideStep(w, now);
    // エレベーターのボタン：照準（マウスを固定しているとき・スマホは画面のまん中、固定していないマウスはその先）が当たっているボタンを
    // 白いふちで示し、十字の下に名前を出す（変わったときだけ描き直す）
    // 椅子：エレベーターのボタンに当たっていなくて、立っていれば、照準の先の座れるもの（十字の下に「座る」）
    if (LF.list.length || w.seats?.length || interactRef.current || w.veh) {
      const use = (w.locked || w.touch || !!w.hover) && !w.veh?.ride; // 乗り物に乗っているあいだは照準を使わない
      const ray = use ? walkRay(map, w, w.locked || w.touch ? null : w.hover) : null;
      const hit = ray && !w.fly && LF.list.length ? liftPick(LF.list, LF.states, ray.o, ray.d) : null;
      // 使える物（自販機・券売機・改札。持ち物を出しているとき）
      const ih = ray && !hit && !w.fly && !w.seat && invRef.current && interactRef.current ? pickInteract(interactRef.current, ray.o, ray.d) : null;
      const sh = ray && !hit && !ih && !w.fly && !w.seat && w.seats?.length ? seatPick(w.seats, ray.o, ray.d, w.z) : null;
      w.seatAim = sh;
      // 置いてある乗り物（自転車・車）：照準の先にあれば十字の下に「乗る」
      const vh = ray && !hit && !ih && !sh && !w.fly && !w.seat && w.veh ? pickVehicle(["bike", "car"].map((k) => w.veh.list[k] && { ...w.veh.list[k], kind: k }).filter(Boolean), ray.o, ray.d) : null;
      const key = hit ? `${hit.i}:${hit.kind}:${hit.k}:${hit.dir}${hit.wc ? ":wc" : ""}` : ih ? `ia:${ih.kind}:${ih.kind === "gate" ? ih.target.card : ""}` : sh ? "seat" : vh ? `veh:${vh.kind}` : ""; // wc：車いす用の呼びボタン（附属図書館）
      if (key !== LF.aimKey) {
        // 椅子などを指すと案内だけが変わる。ボタンの縁が変わったときだけ
        // かごを作り直す。すでに動いているかごの dirty はそのまま。
        if (hit || LF.aim) LF.dirty = true;
        LF.aimKey = key;
        LF.aim = hit;
        map.triggerRepaint();
        const lb = hit
          ? hit.kind === "car" ? LF.list[hit.i].levels[hit.k]?.label || "" : hit.kind === "door" ? (hit.dir > 0 ? "◀ ▶" : "▶ ◀") : `${t("navi.liftCall")} ${hit.dir > 0 ? "▲" : "▼"}`
          : ih ? t(ih.kind === "vend" ? "inv.aimVend" : ih.kind === "tvm" ? "inv.aimTvm" : ih.target.card === "ic" ? "inv.aimGateIc" : "inv.aimGateStudent") : sh ? t("navi.strollSit") : vh ? t(vh.kind === "car" ? "veh.aimCar" : "veh.aimBike") : null;
        setWalkUi((u) => ({ ...u, aim: lb }));
      }
    }
  }

  // 歩いて見る目から、画面の点 pt（canvas の CSS px。null はまん中の十字）を通る視線 { o（目 [x, y, z]）, d（向き。単位） }（世界の m）
  function walkRay(map, w, pt) {
    const cv = map.getCanvas();
    const W = cv.clientWidth || 1, H = cv.clientHeight || 1;
    const k = Math.tan(((map.transform.fov || WALK_FOV) * Math.PI) / 360);
    const xn = pt ? (pt.x - W / 2) / (H / 2) : 0;
    const yn = pt ? (H / 2 - pt.y) / (H / 2) : 0;
    const p = (map.getPitch() * Math.PI) / 180, b = (map.getBearing() * Math.PI) / 180;
    const f = [Math.sin(p) * Math.sin(b), Math.sin(p) * Math.cos(b), -Math.cos(p)]; // 前（pitch 0 真下・90 水平、yaw は北から時計回り）
    const r = [Math.cos(b), -Math.sin(b), 0]; // 右
    const up = [Math.sin(b) * Math.cos(p), Math.cos(b) * Math.cos(p), Math.sin(p)]; // 上
    const d = [0, 1, 2].map((i) => f[i] + r[i] * xn * k + up[i] * yn * k);
    const l = Math.hypot(d[0], d[1], d[2]) || 1;
    return { o: [w.x, w.y, Number.isFinite(w.eyeZ) ? w.eyeZ : w.z + EYE], d: d.map((v) => v / l) };
  }
  // エレベーターのボタンを押す（画面の点 pt。null はまん中の十字）。照準の先にボタンがあれば押して true
  function pressLiftAt(pt) {
    const w = walkRef.current;
    const map = mapRef.current;
    const LF = liftsRef.current;
    if (!w || !map || !LF.list.length || w.anim || w.fly) return false;
    const ray = walkRay(map, w, pt);
    const hit = liftPick(LF.list, LF.states, ray.o, ray.d);
    if (!hit) return false;
    pressButton(LF.list[hit.i], LF.states[hit.i], hit);
    LF.dirty = true;
    map.triggerRepaint();
    return true;
  }
  // 椅子に座る（画面の点 pt。null はまん中の十字）。照準の先に座れるものがあれば座って true（campus3dSeats.sitPose：背のある椅子は前を向く）
  function sitAt(pt) {
    const w = walkRef.current;
    const map = mapRef.current;
    if (!w || !map || w.anim || w.fly || w.seat || w.veh?.ride || !w.seats?.length) return false;
    const ray = walkRay(map, w, pt);
    const hit = seatPick(w.seats, ray.o, ray.d, w.z);
    if (!hit) return false;
    // 着席では pointerdown の既定動作を止めるため、直前に押した
    // 移動ボタンにフォーカスが残る。Space で次の部屋へ飛ばないよう
    // 椅子に当たった時だけ、操作対象を地図へ戻す。
    const active = document.activeElement;
    if (active?.closest?.(".cb3-walk-ui button") && wrapRef.current?.contains(active)) {
      map.getCanvas().focus({ preventScroll: true });
      if (document.activeElement === active) active.blur();
    }
    const pose = sitPose(hit.seat, hit.p, [w.x, w.y, w.z]);
    w.seat = { ...pose, from: [w.x, w.y, w.z] }; // from：座る前に立っていた所（立つときはこちらの側へ）
    // 背のある椅子・ソファー・ベンチは前を向いて、目はまっすぐ前（下を向いて座ると机しか見えない）。背のないものは向きはそのまま、目は下げすぎない
    if (pose.yaw != null) {
      w.yaw = pose.yaw;
      w.pitch = pose.pitch ?? 86; // ピアノ椅子だけは最初に鍵盤を見下ろす
    } else w.pitch = Math.max(w.pitch, 78);
    w.lookHold = performance.now() + 2500;
    Object.assign(w, { vx: 0, vy: 0, vz: 0, auto: false, seatAim: null });
    setWalkUi((u) => ({ ...u, seated: true, auto: false }));
    map.triggerRepaint();
    return true;
  }
  // ── 持ち物（campus3dInventory）──
  // 持ち物を変える（写しを作って fn で変え、端末に保存）。fn の返り値を返す
  function updateInv(fn) {
    const cur = invRef.current;
    if (!cur) return null;
    const next = { ...cur, slots: cur.slots.map((x) => (x ? { ...x } : null)) };
    const r = fn(next);
    invRef.current = next;
    saveInventory(next);
    setInv(next);
    return r;
  }
  function showToast(msg, ms = 2400) {
    clearTimeout(invToastTimer.current);
    setInvToast(msg);
    invToastTimer.current = setTimeout(() => setInvToast(null), ms);
  }
  // マス i を選ぶ（物の名前と使い方をお知らせに）
  function setMoonScope(w, on) {
    if(on && w.star) leaveStars(w,false);
    w.moonScope = on;
    setWalkUi(u => ({ ...u, moonScope: on }));
  }
  // Aim once, so ordinary touch or mouse look remains available. The guide
  // moves with the sky. Walking or closing the guide restores the prior view.
  function leaveStars(w,restore=true){
    if(!w?.star)return;
    if(restore) Object.assign(w,w.star.restore);
    w.star=null;
    skyRef.current?.find("");
    setStarTarget(null);
  }
  function findStars(key){
    const w=walkRef.current;
    if(!w || w.auto || w.anim || w.veh?.ride || w.game || w.moonScope)return;
    envTickRef.current?.();
    const target=skyRef.current?.find(key);
    if(!target){
      leaveStars(w);
      skyRef.current?.find("");
      return;
    }
    const restore=w.star?.restore || {yaw:w.yaw,pitch:w.pitch,roll:w.roll};
    w.star={restore,key};
    w.yaw=target.azimuth;
    w.pitch=Math.min(WALK_PITCH.max,90+target.elevation);
    w.roll=0;
    setStarTarget(target);
    setWalkUi(u=>({...u,hint:false}));
    setWalkMenu(false);
  }
  function toggleMoonScope() {
    const w = walkRef.current, inv = invRef.current;
    if (!w || w.anim || w.veh?.ride || !kitOpenRef.current || inv?.slots[inv.sel]?.id !== "camera") return;
    if (!w.moonScope) envTickRef.current?.();
    if (!w.moonScope && !(envRef.current?.moon.elevation > 0)) return showToast(t("inv.moonBelow"));
    setMoonScope(w, !w.moonScope);
  }
  function selectSlot(i, fromToolbar = false) {
    if (!invRef.current) return;
    if (!fromToolbar && !kitOpenRef.current) setKit(true); // 数字キー・ホイールで持ちかえたら、しまっていた持ち物を出す
    updateInv((v) => {
      v.sel = i;
    });
    const it = invRef.current.slots[i];
    if (walkRef.current?.moonScope && it?.id !== "camera") setMoonScope(walkRef.current, false);
    if (it?.id === "phone" && fromToolbar) {
      openPhone();
      return;
    }
    if (it?.id !== "phone") setPhoneOpen(false); // ほかの物に持ちかえたら、スマホはしまう（案内の帯はそのまま）
    if (it) {
      const def = ITEMS[it.id];
      showToast(t(def.name) + (def.use ? (walkRef.current?.touch ? "" : `（${t("inv.useKey")}：${t(def.use)}）`) : it.id === "map" ? `（${t("inv.mapShown")}）` : ""));
    }
  }
  function openMenu(m) {
    if (document.pointerLockElement) document.exitPointerLock?.(); // メニューのボタンを押せるように
    setInvMenu(m);
  }
  function closeMenu() {
    setInvMenu((m) => {
      if (m?.kind === "photo" && m.url) setTimeout(() => URL.revokeObjectURL(m.url), 1000);
      return null;
    });
  }
  // ピッ（カードをかざした音。鳴らせなければ鳴らさない）
  function beep(ok = true) {
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      const ac = beepCtx.current || (beepCtx.current = new A());
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = ok ? 2200 : 520;
      g.gain.value = 0.05;
      o.connect(g);
      g.connect(ac.destination);
      o.start(ac.currentTime);
      o.stop(ac.currentTime + (ok ? 0.09 : 0.28));
    } catch {
      /* 音は出せなくてよい */
    }
  }
  // 選んでいる物を使う（使うボタン・右クリック・Enter）：スマホは開く、カメラは撮る、カードは見る、飲み物は飲む（地図は持っているあいだ左上に出る）
  function applyItem() {
    const v = invRef.current;
    const it = v?.slots[v.sel];
    if (!it || !walkRef.current || !mapRef.current) return;
    if (!kitOpenRef.current) return setKit(true); // しまっているときは、使わずに出すだけ（右クリック・Enter）
    if (it.id === "phone") openPhone();
    else if (it.id === "camera") takePhoto();
    else if (it.id === "student" || it.id === "ic") openMenu({ kind: "card", id: it.id });
    else if (ITEMS[it.id]?.drink) {
      updateInv((x) => takeItem(x, x.sel));
      showToast(t("inv.drank", { name: t(ITEMS[it.id].name) }));
    }
  }
  // 写真：いまの絵（地図のキャンバスだけ。ボタンなどは写らない）を JPEG に。保存・共有はメニューから（端末に。外へは送らない）
  function takePhoto() {
    const map = mapRef.current;
    if (!map) return;
    map.once("render", () => {
      try {
        map.getCanvas().toBlob((blob) => {
          if (!blob) return showToast(t("inv.photoFail"));
          const d = new Date();
          const p2 = (n) => String(n).padStart(2, "0");
          const name = `campus-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}.jpg`;
          let file = null;
          try {
            file = new File([blob], name, { type: "image/jpeg" });
          } catch {
            /* File が作れない古いブラウザー：保存だけ */
          }
          openMenu({ kind: "photo", url: URL.createObjectURL(blob), name, file });
        }, "image/jpeg", 0.9);
      } catch {
        showToast(t("inv.photoFail"));
      }
    });
    map.triggerRepaint();
  }
  // 照準の先の使える物（自販機・券売機・改札）を使う。あれば true
  function interactAt(pt) {
    const w = walkRef.current;
    const map = mapRef.current;
    if (!w || !map || w.anim || w.fly || w.seat || !invRef.current || !interactRef.current) return false;
    const ray = walkRay(map, w, pt);
    const hit = pickInteract(interactRef.current, ray.o, ray.d);
    if (!hit) return false;
    if (hit.kind === "vend") openMenu({ kind: "vend" });
    else if (hit.kind === "tvm") openMenu({ kind: "tvm" });
    else tapGate(hit.target);
    return true;
  }
  // 改札にカードをかざす：駅は IC カード（ゲーム内の残高から IC_FARE 円）、図書館は学生証。通れれば羽を開いて true
  function tapGate(lane) {
    const v = invRef.current;
    const D = doorsRef.current;
    const i = D.list.findIndex((d) => d.gate === lane);
    if (i < 0 || !v) return false;
    const d = D.list[i];
    const now = performance.now();
    if ((d.until || 0) > now) return true;
    if (lane.card === "student") {
      if (!hasItem(v, "student")) {
        beep(false);
        showToast(t("inv.needStudent"));
        return false;
      }
      showToast(t("inv.gateStudent"));
    } else {
      if (!hasItem(v, "ic")) {
        beep(false);
        showToast(t("inv.needIc"));
        return false;
      }
      if (v.ic < IC_FARE) {
        beep(false);
        showToast(t("inv.icShort", { fare: IC_FARE }));
        return false;
      }
      updateInv((x) => {
        x.ic -= IC_FARE;
      });
      showToast(t("inv.gateIc", { fare: IC_FARE, left: yen(invRef.current.ic) }));
    }
    beep(true);
    d.until = now + GATE_OPEN_MS;
    D.dirty = true;
    mapRef.current?.triggerRepaint();
    return true;
  }
  function buy(id) {
    const ok = updateInv((x) => buyDrink(x, id));
    showToast(ok ? t("inv.bought", { name: t(ITEMS[id].name) }) : t("inv.cantBuy"));
  }
  function charge(a) {
    const ok = updateInv((x) => chargeIc(x, a));
    showToast(ok ? t("inv.charged", { a: yen(a), left: yen(invRef.current.ic) }) : t("inv.cantCharge"));
  }
  // ── スマホのナビ（MapPhone・campus3dGuide）。2026-11-17 ユーザー「メタ的にこの世界の中でスマホを見て、ナビ機能を使うと
  // この世界の道に道案内表示が出るようにしてほしい」──
  // スマホを開く（画面のボタンを押せるように、マウスの固定を外す）
  function openPhone() {
    const w = walkRef.current;
    if (!w || !invRef.current || phoneOpenRef.current) return;
    phoneOpener.current = document.activeElement;
    phoneOpenRef.current = true;
    w.keys.clear();
    w.sprintLatch = false;
    w.flyDown = false;
    w.joy = { x: 0, y: 0 };
    joyId.current = null;
    if (joyKnobRef.current) joyKnobRef.current.style.transform = "";
    if (w.auto) {
      w.auto = false;
      setWalkUi(u => ({ ...u, auto: false }));
    }
    if (document.pointerLockElement) document.exitPointerLock?.();
    setPhoneOpen(true);
  }
  function closePhone() {
    phoneOpenRef.current = false;
    setPhoneOpen(false);
    const opener = phoneOpener.current;
    phoneOpener.current = null;
    requestAnimationFrame(() => {
      if (!walkRef.current || phoneOpenRef.current) return;
      const trigger = opener?.classList.contains("mini") ? wrapRef.current?.querySelector(".cb3-phone.mini") : opener;
      const target = trigger?.isConnected && trigger !== document.body ? trigger : mapRef.current?.getCanvas();
      target?.focus({ preventScroll: true });
    });
  }
  // 歩く人のいる所（この世界の GPS）から、アプリのナビと同じ道の網・同じ引き方（computeRoute の "__gps__"）で経路を引く。
  // 辺ごとの階段の印（はじめの辺は GPS から網へのまっすぐな線）も
  function planFrom(destId) {
    const w = walkRef.current;
    if (!w) return null;
    const [lng, lat] = toLngLat([w.x, w.y]);
    return computeRoute(navGraph(), {
      origin: "__gps__", destination: destId, gpsOriginPos: { lat, lng, routeZ:w.z },
      avoidStairs: !!propsRef.current.avoidStairs,
      entrance: destId === propsRef.current.dest?.id ? propsRef.current.routeEntrance : null,
    });
  }
  // 案内を始める（reroute：外れたので今いる所から引き直す）。帯を世界の道に描き、「ルートを歩く」もこの経路で歩けるようにする
  function startGuide(destId, reroute = false) {
    const w = walkRef.current;
    const dest = NAV_SPOTS.find((s) => s.id === destId);
    if (!w || !dest) return false;
    const r = planFrom(destId);
    const z0 = (w.world.floorBelow(w.x, w.y, w.z + 0.6) || { z: w.z }).z; // 足もとの足場（飛んでいるときは真下の面）から帯の高さをたどる
    const G = r ? buildGuide(r.coords, w.world, { z0, stairs: r.stairs }) : null;
    if (!G) {
      showToast(t("navi.noRoute"));
      return false;
    }
    guideRef.current = { dest, G, along: 0, dist: 0, offSince: 0, rerouteAt: performance.now(), arrived: 0, uiAt: 0 };
    guideLayerRef.current?.setGuide(G);
    if (!("appPath" in w)) w.appPath = w.path; // もとのルート（キャンパスナビの画面から来たもの）は、案内を終えたら戻す
    w.path = arrivalPath(r.coords,dest);
    w.along = w.path.nearest(w.x, w.y);
    w.done = false;
    setWalkUi((u) => ({ ...u, route: true, done: false }));
    pushGuideUi();
    if (!reroute) {
      closePhone();
      showToast(t("phone.started"));
    }
    mapRef.current?.triggerRepaint();
    return true;
  }
  // 案内をやめる（msg はお知らせ）。「ルートを歩く」はもとのルートに戻す
  function stopGuide(msg) {
    const w = walkRef.current;
    guideRef.current = null;
    guideLayerRef.current?.setGuide(null);
    setGuideUi(null);
    if (guideTagRef.current) guideTagRef.current.style.display = "none";
    if (w && "appPath" in w) {
      w.path = w.appPath;
      delete w.appPath;
      w.auto = false;
      w.done = false;
      if (w.path) w.along = w.path.nearest(w.x, w.y);
      setWalkUi((u) => ({ ...u, route: !!w.path, auto: false, done: false }));
    }
    if (msg) showToast(msg);
    mapRef.current?.triggerRepaint();
  }
  // 毎フレーム：帯の上の今いる所（前の所の近くから探す）。目的地の 8m 手前で着いた（帯を消して柱だけ 12 秒）、18m より離れて
  // 3 秒たったら今いる所から引き直す（6 秒に 1 回まで。飛んでいるあいだはしない）
  function guideStep(w, now) {
    const g = guideRef.current;
    const r = g.G.nearest(w.x, w.y, g.along);
    g.along = r.s;
    g.dist = r.d;
    // At the shop and the neighbouring entrances, eight metres can
    // leave a turn or the entire staircase between us and the door.
    const [ex, ey] = g.G.end;
    const dist = Math.hypot(w.x - ex, w.y - ey);
    const atDoor = followsDoor(g.dest.id);
    guideLayerRef.current?.setProgress(g.along, atDoor ? dist : Infinity);
    mapRef.current?.triggerRepaint(); // 止まっていても矢じるしを流す
    if (!g.arrived) {
      if (atDoor ? atThreshold(w, g.G.end) : (g.G.len - g.along < 8 && r.d < 10) || dist < 8) {
        g.arrived = now;
        guideLayerRef.current?.hideRibbon();
        showToast(t("phone.arrivedAt", { name: g.dest.label }));
      } else if (r.d > 18 && !w.fly) {
        if (!g.offSince) g.offSince = now;
        else if (now - g.offSince > 3000 && now - g.rerouteAt > 6000) {
          g.rerouteAt = now;
          if (startGuide(g.dest.id, true)) showToast(t("phone.rerouted"));
          return;
        }
      } else g.offSince = 0;
    } else if (now - g.arrived > 12000) {
      stopGuide();
      return;
    }
    if (now - g.uiAt > 250) {
      g.uiAt = now;
      pushGuideUi();
    }
  }
  // スマホに出す値（変わったときだけ描き直す）
  function pushGuideUi() {
    const g = guideRef.current;
    if (!g) {
      setGuideUi(null);
      return;
    }
    const left = Math.max(0, g.G.len - g.along);
    const n = g.arrived ? null : nextManeuver(g.G, g.along);
    const lite = (m) => (m ? { kind: m.kind, dir: m.dir || null, up: m.up ?? null } : null);
    const v = { dest: { id: g.dest.id, label: g.dest.label }, left: Math.round(left), minutes: Math.max(1, Math.ceil(left / 80)), next: n && { ...lite(n), dist: Math.round(n.dist), then: lite(n.then) }, arrived: !!g.arrived };
    setGuideUi((u) => (JSON.stringify(u) === JSON.stringify(v) ? u : v));
  }
  // 目的地の名前の札を、光の柱の上へ（案内のレイヤーが毎フレーム画面の位置を知らせる）。カメラの後ろ・画面の外なら隠す
  function placeGuideTag(p) {
    const el = guideTagRef.current;
    if (!el) return;
    const W = el.parentElement?.clientWidth || 4000;
    const show = p.front && p.x > -40 && p.x < W + 40 && p.y > -20;
    el.style.display = show ? "block" : "none";
    if (show) el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -100%)`;
  }
  // ── バーチャルキャンパスのほかの人（2026-11-18 ユーザー「そのときに入ってる人と交流できればいい。一緒に探検したい」）──
  // レイヤーが毎フレーム読む：自分の位置を送り（間引くのは campus3dPeers）、ほかの人の補った位置から人の形を作る
  function peersFrame(detailedCar) {
    const link = propsRef.current.peers;
    const w = walkRef.current;
    if (!link || !w) {
      if (peerListRef.current.length) { peerListRef.current = []; hidePeerTags(); }
      return null;
    }
    const ride = w.veh?.ride;
    const pose = ride && ride !== "drone" ? w.veh.list[ride] : w;
    link.send({ x: pose.x, y: pose.y, z: pose.z, yaw: pose.yaw, st: w.game?.st(w) ?? (w.seat ? 2 : ride === "bike" ? 4 : ride === "car" ? 5 : ride === "drone" ? 6 : ride === "jet" ? 7 : w.fly ? 3 : w.run || w.sprintLatch ? 1 : 0) });
    const list = link.peers();
    peerListRef.current = list;
    if (!list.length) { hidePeerTags(); return null; }
    return peerFrameMeshes(list, performance.now(), lookRef.current?.lamp || 0, w, detailedCar);
  }
  function hidePeerTags() {
    const box = peerTagsRef.current;
    if (box) box.replaceChildren(); // だれもいなければ札も消す（次に見えたときに作り直す）
  }
  // 名前の札とひとことを、その人の頭の上の画面の位置へ（カメラの後ろ・画面の外・120 m より遠い人は隠す）
  function placePeerTags(M, cv) {
    const box = peerTagsRef.current;
    const w = walkRef.current;
    if (!box || !w) return;
    if (w.game && !w.game.flags.peerTags()) { hidePeerTags(); return; } // 試合中は名前の札を出さない（壁ごしに見えるため）
    const W = cv.clientWidth, H = cv.clientHeight;
    const seen = new Set();
    for (const q of peerListRef.current) {
      const id = String(q.id);
      seen.add(id);
      let el = null;
      for (const c of box.children) if (c.dataset.id === id) { el = c; break; }
      if (!el) {
        el = document.createElement("div");
        el.className = "cb3-peer-tag";
        el.dataset.id = id;
        el.appendChild(document.createElement("b"));
        el.appendChild(document.createElement("i"));
        box.appendChild(el);
      }
      const [wx, wy] = worldOf([q.x, q.y]);
      const v = [wx, wy, q.z + (q.st === 2 ? 1.5 : 1.95), 1];
      const c = [0, 1, 2, 3].map((r) => M[r] * v[0] + M[4 + r] * v[1] + M[8 + r] * v[2] + M[12 + r] * v[3]);
      const x = c[3] > 0.05 ? ((c[0] / c[3] + 1) / 2) * W : -999, y = c[3] > 0.05 ? ((1 - c[1] / c[3]) / 2) * H : -999;
      const show = c[3] > 0.05 && x > -60 && x < W + 60 && y > -30 && y < H + 30 && Math.hypot(q.x - w.x, q.y - w.y) < 120;
      el.style.display = show ? "flex" : "none";
      if (!show) continue;
      el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
      el.style.setProperty("--c", q.col);
      if (el.firstChild.textContent !== q.name) el.firstChild.textContent = q.name;
      const say = q.say != null ? PEER_PHRASES[q.say] || "" : "";
      if (el.lastChild.textContent !== say) el.lastChild.textContent = say;
    }
    for (const el of [...box.children]) if (!seen.has(el.dataset.id)) el.remove();
  }
  // ── 乗り物（campus3dVehicles・campus3dVehicleMesh。2026-11-17 ユーザー「自転車と車とかドローンとか作って」）──
  // 乗り物の形（歩いているあいだだけ。乗り物のレイヤーが毎フレーム読む）。ドローンを飛ばしているあいだは操縦する人（自分）も描く
  function vehicleFrame(detailedCar) {
    const w = walkRef.current;
    const VH = w?.veh;
    if (!VH) return null;
    const items = [];
    for (const k of VEHICLE_KINDS) {
      const s = VH.list[k];
      if (!s) continue;
      const mine = VH.ride === k;
      items.push({ kind: k, s, rider: mine && k !== "drone" ? (VH.view[k] === "fp" ? "fp" : "tp") : null, view: mine ? VH.view[k] : null });
    }
    const d = VH.list.drone;
    const pilot = VH.ride === "drone" ? { x: w.x, y: w.y, z: w.z, yaw: d ? (Math.atan2(d.x - w.x, d.y - w.y) * 180) / Math.PI : w.yaw } : null;
    if (!items.length && !pilot) return null;
    return vehicleFrameMeshes(items, { pilot, glow: lookRef.current?.lamp || 0, now: performance.now(), detailedCar });
  }
  // ドローンが戻る先：操縦する人の 1.2m 前の足もと（gz は離陸した地面＝高さの上限の基準）
  function droneHome(w) {
    const f = fwdOf(w.yaw);
    return { x: w.x + f[0] * 1.2, y: w.y + f[1] * 1.2, gz: w.veh?.gz0 ?? w.z, px: w.x, py: w.y };
  }
  // 乗っているあいだの 1 フレーム（walkTick から）：乗り物を動かし、歩く人の状態を返す。w.yaw はカメラの向き（乗り物の向き＋見回した分）
  function stepRide(w, s, inp, dt, now) {
    const VH = w.veh;
    const k = VH.ride;
    const v = VH.list[k];
    if (!v) {
      VH.ride = null;
      setWalkUi((u) => ({ ...u, ride: null }));
      return s;
    }
    const keys = w.keys;
    if (k === "drone") {
      // 向きはドローンの向き（マウス・指で回した分と Q・E）、上下はカメラの角度。離陸したばかりは少し自動で上がる
      const d0 = { ...v, yaw: (v.yaw + angDiffV(w.yaw, VH.lastYaw ?? w.yaw) + 360) % 360 };
      const up = keys.has("Space") || now < (VH.takeoffUntil || 0);
      const d = stepDrone(d0, { fwd: inp.fwd, side: inp.side, turn: inp.turn, up, down: !up && (keys.has("ShiftLeft") || keys.has("ShiftRight") || w.flyDown), sprint: w.run || w.sprintLatch }, dt, w.world, droneHome(w));
      d.gimbal = Math.max(-20, Math.min(90, 90 - w.pitch));
      VH.list.drone = d;
      VH.lastYaw = d.yaw;
      if (d.note) droneNote(d);
      if (d.done) stowDrone(w);
      return { ...s, yaw: d.yaw, vx: 0, vy: 0, vz: 0, onGround: true };
    }
    const head = Math.max(-150, Math.min(150, angDiffV(w.yaw, v.yaw))); // 見回した分（乗り物の向きから）
    if (k === "jet") {
      const j = stepJet(v, { ...inp, up: keys.has("Space"), down: w.flyDown || keys.has("ShiftLeft") || keys.has("ShiftRight") }, dt, w.world);
      VH.list.jet = j;
      VH.motor?.update(j);
      if (j.recovered) { VH.cam = null; showToast(t("veh.jetRecovered")); }
      return { ...s, x: j.x, y: j.y, z: j.z, yaw: j.yaw + (j.recovered ? 0 : head), onGround: j.grounded, deck: null, vx: 0, vy: 0, vz: 0 };
    }
    let nv = v;
    if (inp.riding) {
      // エレベーター（自転車ごと乗ったかご）が動いているあいだは、かごといっしょに上下
      nv = { ...v, z: v.z + inp.rideDz, zr: (v.zr ?? v.z) + inp.rideDz, v: 0 };
    } else {
      nv = (k === "bike" ? stepBike : stepCar)(v, { ...inp, handbrake: keys.has("Space") }, dt, w.world);
      if (k === "bike" && nv.stairs && now - (VH.stairsAt || 0) > 4000) {
        VH.stairsAt = now;
        showToast(t("veh.stairsBike"));
      }
    }
    VH.list[k] = nv;
    VH.motor?.update(nv);
    const sp = keys.has("Space");
    if (k === "bike" && sp && !VH.spaceDown) ring(k);
    VH.spaceDown = sp;
    // 歩く人の足もと＝乗っている所（自動ドア・エレベーターはここで見る）。車は運転席の下
    let px = nv.x, py = nv.y;
    if (k === "car") {
      const f = fwdOf(nv.yaw), l = leftOf(nv.yaw);
      px += f[0] * CAR.driver[0] + l[0] * CAR.driver[1];
      py += f[1] * CAR.driver[0] + l[1] * CAR.driver[1];
    }
    return { ...s, x: px, y: py, z: nv.z, vx: 0, vy: 0, vz: 0, onGround: !nv.air, deck: null, yaw: (nv.yaw + head + 360) % 360 };
  }
  // 乗り物の画角：速いほど少し広く（ドローンはスポーツで広く）
  function vehFov(w) {
    const VH = w.veh;
    const v = VH?.list[VH.ride];
    if (!v) return null;
    if (VH.ride === "drone") return WALK_FOV + (w.run || w.sprintLatch ? 6 : 2);
    if (VH.ride === "jet") return WALK_FOV + 4 + Math.min(8, v.v*.12);
    const sp = Math.abs(v.v || 0);
    return VH.ride === "car" ? WALK_FOV + Math.min(10, sp * 0.6) : WALK_FOV + 4 + Math.min(4, sp * 0.7); // 自転車は少し広く（ハンドルが入る）
  }
  // 乗っているあいだの表示（0.12 秒ごと）：速さ、ドローンは高さ・距離・電池
  function vehHud(w, now) {
    const el = vehHudRef.current;
    const VH = w.veh;
    if (!VH?.ride || el?.dataset.vehicle !== VH.ride || now - (VH.hudAt || 0) < 120) return;
    VH.hudAt = now;
    const v = VH.list[VH.ride];
    if (!v) return;
    if (VH.ride === "jet" || VH.ride === "car") {
      const jet = VH.ride === "jet";
      const speed = Math.round((jet ? v.v : Math.hypot(v.v || 0, v.slip || 0)) * 3.6);
      el.querySelector("[data-speed]").textContent = speed;
      el.querySelector("[data-drive]").textContent = jet ? t(v.grounded ? "veh.ground" : "veh.inFlight") : `${v.gear || 1}`;
      const damage = Math.round(Math.max(0,...(v.dents || []))*100);
      el.querySelector("[data-status]").textContent = jet ? t("veh.altitude", { h: Math.round(v.agl) }) :
        v.skid ? t("veh.sliding") : damage ? t("veh.damage", { n: damage }) : t("veh.rpm");
      const level = jet ? v.throttle : (v.rpm || 950)/7400;
      el.style.setProperty("--engine-level", `${Math.round(level*100)}%`);
      el.querySelector("[data-power]").textContent = jet ? t("veh.thrust", { n: Math.round(level*100) }) : `${Math.round((v.rpm || 950)/100)*100} rpm`;
      el.classList.toggle("impact", !jet && v.kick>.12);
      return;
    }
    if (VH.ride === "drone") {
      const h = v.z - DRONE.legs - (VH.gz0 ?? w.z);
      el.textContent = t("veh.hudDrone", { h: Math.max(0, Math.round(h)), d: Math.round(Math.hypot(v.x - w.x, v.y - w.y)), b: Math.round((v.battery ?? 1) * 100) });
      el.classList.toggle("low", (v.battery ?? 1) <= DRONE.warn);
    } else {
      el.textContent = `${Math.round(Math.abs(v.v || 0) * 3.6)} km/h${(v.v || 0) < -0.1 ? " R" : ""}`;
      el.classList.remove("low");
    }
  }
  // ドローンのお知らせ（電池・離れすぎ・高すぎ・戻りはじめ）
  function droneNote(d) {
    if (d.note === "low") showToast(t("veh.lowBattery", { p: Math.round((d.battery ?? 0) * 100) }));
    else if (d.note === "rth") showToast(t("veh.rth"));
    else if (d.note === "far") showToast(t("veh.tooFar"));
    else if (d.note === "high") showToast(t("veh.tooHigh"));
  }
  // ドローンをしまう（戻って着いた）。飛ばしていたら、操縦する人の目に戻る
  function stowDrone(w) {
    const VH = w.veh;
    VH.list.drone = null;
    if (VH.ride === "drone") {
      VH.ride = null;
      VH.cam = null;
      setWalkUi((u) => ({ ...u, ride: null, hint: false }));
    }
    showToast(t("veh.back"));
  }
  // ベル（自転車：チリンチリン）・クラクション（車）。鳴らせなければ鳴らさない
  function ring(kind) {
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      const ac = beepCtx.current || (beepCtx.current = new A());
      const t0 = ac.currentTime;
      const strike = (at, f, vol, dur, type = "sine") => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(vol, at + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(g);
        g.connect(ac.destination);
        o.start(at);
        o.stop(at + dur + 0.02);
      };
      if (kind === "bike") for (const at of [0, 0.17]) {
        strike(t0 + at, 3150, 0.05, 0.55);
        strike(t0 + at, 4720, 0.022, 0.35);
      }
      else if (kind === "car") {
        strike(t0, 415, 0.03, 0.45, "square");
        strike(t0, 523, 0.026, 0.45, "square");
      }
    } catch {
      /* 音は出せなくてよい */
    }
  }
  function saveVehState(w) {
    const VH = w?.veh;
    if (!VH) return;
    const park = (p) => (p ? { x: p.x, y: p.y, z: p.zr ?? p.z, yaw: p.yaw, ...(p.dents ? { dents: p.dents } : {}) } : null);
    saveVehicles({ parked: { bike: park(VH.list.bike), car: park(VH.list.car) }, view: VH.view });
  }
  // 乗る（自転車・車は乗っている人の目か後ろから、ドローンはそのカメラ）
  function rideVehicle(w, kind) {
    const VH = w.veh;
    const v = VH.list[kind];
    if (!v) return;
    VH.ride = kind;
    VH.hudAt = 0;
    if (kind === "jet" || kind === "car") {
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (Audio) {
          const ac = beepCtx.current || (beepCtx.current = new Audio());
          if (ac.state === "suspended") ac.resume().catch(() => {});
          VH.motor = motorAudio(ac, kind);
        }
      } catch { /* Audio is optional on embedded browsers. */ }
    }
    VH.cam = null;
    VH.lastYaw = null;
    VH.spaceDown = w.keys.has("Space");
    w.auto = false;
    w.vehMenu = false;
    w.yaw = v.yaw;
    if (kind === "drone") {
      w.pitch = 80;
      VH.gz0 = w.z;
      VH.takeoffUntil = performance.now() + 650;
    } else w.pitch = VH.view[kind] === "fp" ? (kind === "bike" ? 72 : 86) : kind === "jet" ? 73 : 77;
    setVehUi((u) => ({ ...u, menu: false }));
    setWalkUi((u) => ({ ...u, ride: kind, hint: true, auto: false, aim: null }));
    mapRef.current?.triggerRepaint();
  }
  // メニューで選んだ乗り物：歩く人のところ（なければまわり）に出して乗る。ドローンは目の前から飛ぶ（戻ってくる途中なら、そのまま操縦にもどる）
  function pickVehicleKind(kind) {
    const w = walkRef.current;
    if (!w?.veh || w.anim || w.veh.ride) return;
    if (kind === "drone" && w.veh.list.drone) {
      w.veh.list.drone = { ...w.veh.list.drone, rth: false };
      rideVehicle(w, "drone");
      return;
    }
    const old = w.veh.list[kind]; // 同じ乗り物がほかの所に置いてあれば、ここへ持ってくる（前の所からは消える）
    w.veh.list[kind] = null;
    const p = placeVehicle(kind, w.world, { x: w.x, y: w.y, z: w.z, yaw: w.yaw });
    if (!p) {
      w.veh.list[kind] = old;
      showToast(t("veh.cantPlace"));
      closeVehMenu();
      return;
    }
    w.veh.list[kind] = kind === "drone" ? { kind, ...p, battery: 1, vx: 0, vy: 0, vz: 0, spin: 0 } : { kind, v: 0, steer: 0, ...p };
    rideVehicle(w, kind);
    saveVehState(w);
  }
  // 照準の先の置いてある乗り物に乗る（画面の点 pt。null はまん中の十字）。乗れば true
  function mountAt(pt) {
    const w = walkRef.current;
    const map = mapRef.current;
    if (!w?.veh || !map || w.anim || w.fly || w.seat || w.veh.ride) return false;
    const ray = walkRay(map, w, pt);
    const hit = pickVehicle(["bike", "car"].map((k) => w.veh.list[k] && { ...w.veh.list[k], kind: k }).filter(Boolean), ray.o, ray.d);
    if (!hit) return false;
    rideVehicle(w, hit.kind);
    return true;
  }
  // 降りる（自転車・車：横に降りて、乗り物はそこに置いておく）・戻す（ドローン：操縦する人の前へ飛んで戻る。カメラはすぐ自分の目に）
  function leaveVehicle() {
    const w = walkRef.current;
    const VH = w?.veh;
    if (!VH?.ride) return;
    const k = VH.ride;
    const v = VH.list[k];
    if (k === "jet") {
      finishFlight(w);
      saveVehState(w);
      setWalkUi((u) => ({ ...u, ride: null, hint: false }));
      return;
    }
    if (k === "drone") {
      if (v) {
        VH.list.drone = { ...v, rth: true, rthZ: Math.max(v.z, (VH.gz0 ?? w.z) + DRONE.rthAlt) };
        showToast(t("veh.returning"));
      }
      VH.ride = null;
      VH.cam = null;
      w.yaw = (Math.atan2(v.x - w.x, v.y - w.y) * 180) / Math.PI; // ドローンのほうを向く
      w.pitch = 96;
      setWalkUi((u) => ({ ...u, ride: null, hint: false }));
      return;
    }
    const spot = dismountSpot(k, v, w.world);
    if (!spot) {
      showToast(t("veh.cantGetOff"));
      return;
    }
    VH.motor?.stop();
    VH.motor = null;
    VH.list[k] = parkRide(v);
    Object.assign(w, { x: spot[0], y: spot[1], z: spot[2], vx: 0, vy: 0, vz: 0, onGround: true, deck: null, yaw: v.yaw, pitch: 88, eyeOff: 0 });
    VH.ride = null;
    VH.cam = null;
    saveVehState(w);
    setWalkUi((u) => ({ ...u, ride: null, hint: false }));
  }
  function finishFlight(w) {
    const VH = w.veh;
    const h = VH.list.jet.home;
    const spot = w.world.freeNear(h.x, h.y, h.z);
    Object.assign(w, { x: spot[0], y: spot[1], z: spot[2], yaw: h.yaw, pitch: 88, vx: 0, vy: 0, vz: 0, eyeOff: 0, onGround: true, deck: null, flyDown: false });
    w.keys.clear();
    VH.motor?.stop(); VH.motor = null; VH.list.jet = null; VH.cam = null; VH.ride = null;
  }
  // 視点：乗っている人の目（ドローンはそのカメラ）⇔ 後ろから
  function toggleVehView() {
    const w = walkRef.current;
    const VH = w?.veh;
    if (!VH?.ride) return;
    VH.view[VH.ride] = VH.view[VH.ride] === "fp" ? "tp" : "fp";
    if (VH.ride === "car" || VH.ride === "jet") w.pitch = VH.view[VH.ride] === "fp" ? 86 : VH.ride === "jet" ? 73 : 77;
    VH.cam = null;
    saveVehState(w);
  }
  function toggleVehMenu() {
    const w = walkRef.current;
    if (!w?.veh || w.veh.ride || w.anim) return;
    const open = !w.vehMenu;
    w.vehMenu = open;
    if (open) { w.keys.clear(); w.sprintLatch = false; }
    if (open && document.pointerLockElement) document.exitPointerLock?.(); // メニューのボタンを押せるように
    const parked = {};
    for (const k of ["bike", "car"]) {
      const p = w.veh.list[k];
      parked[k] = p ? Math.hypot(p.x - w.x, p.y - w.y) : null;
    }
    setVehUi((u) => ({ ...u, menu: open, parked }));
  }
  function closeVehMenu() {
    const w = walkRef.current;
    if (w) w.vehMenu = false;
    setVehUi((u) => ({ ...u, menu: false }));
  }
  // 歩くのをやめるとき：乗っていれば降りる（降りられない所なら乗り物の所に立つ）・ドローンはしまう
  function endRides(w) {
    const VH = w.veh;
    const k = VH.ride;
    if (k === "jet") finishFlight(w);
    VH.motor?.stop(); VH.motor = null;
    if (k === "bike" || k === "car") {
      const v = VH.list[k];
      const spot = dismountSpot(k, v, w.world);
      if (spot) Object.assign(w, { x: spot[0], y: spot[1], z: spot[2] });
      VH.list[k] = parkRide(v);
    }
    VH.list.drone = null;
    VH.ride = null;
    VH.cam = null;
    w.vehMenu = false;
    saveVehState(w);
    setVehUi((u) => ({ ...u, menu: false }));
    setWalkUi((u) => ({ ...u, ride: null }));
  }
  // 立つ：座る前に立っていた側（机・カウンターの椅子は前が机なので、来た側＝通路）へ 0.6〜1m。同じ床の高さで、ふさがっていない所。
  // なければ座ったものの前（sitPose の stand）、それもなければ座る前の所（2026-11-14：前へ立つと窓ぎわのカウンターの向こう＝建物の外へ落ちた）
  function standUp(w) {
    const S = w?.seat;
    if (!S) return {};
    const okAt = (px, py) => {
      const fl = w.world.floorBelow?.(px, py, S.z + 0.6);
      return fl && Math.abs(fl.z - S.z) < 0.35 && !w.world.blocked(px, py, fl.z) ? fl.z : null;
    };
    const F = S.from || [S.stand[0], S.stand[1], S.z];
    const dv = [F[0] - S.x, F[1] - S.y];
    const dl = Math.hypot(dv[0], dv[1]) || 1;
    const cands = [0.8, 0.6, 1.0].map((k) => [S.x + (dv[0] / dl) * Math.min(k, dl), S.y + (dv[1] / dl) * Math.min(k, dl)]);
    cands.push(S.stand);
    let x = F[0], y = F[1], z = F[2];
    for (const [px, py] of cands) {
      const pz = okAt(px, py);
      if (pz != null) {
        [x, y, z] = [px, py, pz];
        break;
      }
    }
    w.seat = null;
    w.noJumpUntil = performance.now() + 500;
    w.keys.delete("Space");
    const st = { x, y, z, vx: 0, vy: 0, vz: 0, onGround: true, deck: null };
    Object.assign(w, st);
    setWalkUi((u) => ({ ...u, seated: false }));
    return st;
  }

  // やめる：目の高さから、歩いていたところを上から見下ろす視点へ戻してから、地図の設定を元に戻す
  function stopWalk() {
    const w = walkRef.current;
    const map = mapRef.current;
    if (!w || !map || w.anim?.out) return;
    if (document.pointerLockElement) document.exitPointerLock?.();
    // 乗り物に乗っていれば降りる（降りられない所なら乗り物の所に立つ）。ドローンはしまう。上から見る視点へは今のカメラから
    const cam0 = w.veh?.cam ? { ...w.veh.cam } : null;
    if (w.veh) endRides(w);
    const pitch = 55;
    const zoom = 18.8;
    const to = overviewEye(w, w.yaw, pitch, zoom, map.transform.height, w.restore.fov);
    w.anim = { t0: performance.now(), dur: 1100, out: true, from: cam0 ? { x: cam0.x, y: cam0.y, z: cam0.z, yaw: cam0.yaw, pitch: cam0.pitch, D: VIEW_D, fov: map.transform.fov } : { x: w.x, y: w.y, z: w.z + EYE + w.eyeOff, yaw: w.yaw, pitch: w.pitch, D: w.viewDistance ?? VIEW_D, fov: map.transform.fov }, to };
    w.keys.clear();
    w.joy = { x: 0, y: 0 };
    w.auto = false;
    const TW = twinRef.current;
    twinRelease(TW, (c) => twinSend(TW, c)); // 壁で止めていたタイヤを放す
  }

  function finishWalk() {
    const w = walkRef.current;
    const map = mapRef.current;
    if (!w) return;
    leaveStars(w,false);
    cancelAnimationFrame(w.raf);
    w.game?.end(); // ゲームに知らせる（キャンパスロワイヤル）
    saveVehState(w); // 乗り物の置き場所（端末に）
    lastFootingRef.current = map && !propsRef.current.debug ? rememberFooting(w,map) : null;
    walkRef.current = null;
    setVehUi({ menu: false, parked: null });
    // 歩くのをやめたら、自動ドアは閉じる
    const D = doorsRef.current;
    if (D.open.some((v) => v > 0)) {
      D.open = D.open.map(() => 0);
      D.dirty = true;
    }
    markWalkLive(false);
    if (map) {
      if (isLiteDevice() && map.getLayer("cb-relief")) map.setLayoutProperty("cb-relief", "visibility", "visible"); // 段彩を戻す
      map.setCenterClampedToGround(true);
      map.setMaxPitch(w.restore.maxPitch);
      map.setMaxZoom(w.restore.maxZoom);
      map.setVerticalFieldOfView(w.restore.fov);
      map.setRoll(w.restore.roll);
      if (skyRef.current) skyRef.current.filmExposure = 0;
      map.setSky(undefined);
      w.restore.handlers.forEach((h) => map[h]?.enable());
    trainsLayerRef.current?.setXray(seeThroughRef.current);
      delete map._elevateCameraIfInsideTerrain; // もとの（カメラを地形の上へ持ち上げる）関数へ
      if (w.terrainSpec) {
        map.setTerrain(w.terrainSpec); // 地下で歩くのをやめたら地形を戻す
        tuneTerrain(map, { walking: () => !!walkRef.current, lite: isLiteDevice() });
      }
      if (w.underTerrain && map.getLayer("cb-buildings")) map.setLayoutProperty("cb-buildings", "visibility", "visible"); // 地図の建物を戻す
      if (map.terrain) delete map.terrain.depthAtPoint; // もとの（地形の奥行きを読む）関数へ
      // 外したマーカーを戻す（歩いているあいだに入れかわったもの＝消されたピンなどは戻さない）
      const now = new Set([mk.current.gps, mk.current.pin?.m, mk.current.start].filter(Boolean));
      (w.detached || []).filter((m) => now.has(m)).forEach((m) => m.addTo(map));
      mk.current.relayout?.();
    }
    roomRequest.current=null;
    setWalkPrep(false);
    wrapRef.current?.classList.remove("cb3-walking");
    // スマホの全画面をやめる（地図はもとの大きさ・画面の向きの固定も戻す）
    if (wrapRef.current?.classList.contains("cb3-full")) {
      wrapRef.current.classList.remove("cb3-full");
      wrapRef.current.classList.remove("cb3-rot");
      rotRef.current = false;
      exitFullWalk();
      requestAnimationFrame(() => mapRef.current?.resize());
    }
    // エレベーターのボタンの照準のふちを消す
    const LF = liftsRef.current;
    LF.aimKey = "";
    if (LF.aim) {
      LF.aim = null;
      LF.dirty = true;
    }
    setWalking(false);
    setPortrait(false);
    setFilmView(null);
    setWalkUi((u) => ({ ...u, auto: false, done: false, hint: false, locked: false, aim: null, seated: false, ride: null, moonScope: false }));
    closeMenu();
    // スマホのナビ：案内（世界の道の帯）をやめて、スマホをしまう
    stopGuide();
    setPhoneOpen(false);
    invRef.current = null;
    setInv(null);
  }

  // 歩いているあいだの入力。PC：地図をクリックするとマウスを固定（ポインターロック）して、動かした向きを見る。固定できなければ
  // ドラッグで見回す。Esc でマウスを離し、離れているときの Esc でやめる。W を 2回押すとダッシュ。
  // スマホ：画面をなぞった向きを見る（右へなぞると右を向く）
  useEffect(() => {
    if (!walking) return undefined;
    const box = boxRef.current;
    let drag = null;
    let tap = null; // スマホのタップ（動かさずに短く離したら、そこのエレベーターのボタンを押す）
    // 画面の点（canvas の CSS px）
    const canvasPt = (e) => {
      const r = mapRef.current?.getCanvas().getBoundingClientRect();
      if (!r) return null;
      // 回して描いているとき：絵の右が画面の下、絵の下が画面の左
      return rotRef.current ? { x: e.clientY - r.top, y: r.right - e.clientX } : { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const lookBy = (dx, dy, perPx) => {
      const w = walkRef.current;
      if (!w || w.anim || phoneOpenRef.current) return;
      w.yaw = (w.yaw + dx * perPx + 360) % 360;
      w.pitch = Math.min(WALK_PITCH.max, Math.max(WALK_PITCH.min, w.pitch - dy * perPx));
      w.lookHold = performance.now() + 2500;
    };
    const down = (e) => {
      const w = walkRef.current;
      if (!w || phoneOpenRef.current) return;
      if (e.pointerType === "mouse") {
        if (e.button !== 0 && e.button !== 2) return;
        // ゲーム（マウスを固定しているとき）：エレベーターのボタンでなければ、撃つ（左）・構える（右）
        if (document.pointerLockElement && w.game && (pressLiftAt(null) || w.game.pointer("down", e.button))) {
          e.preventDefault();
          return;
        }
        // エレベーターのボタン（Minecraft のように）：照準（固定中は画面のまん中、固定していなければマウスの先）が当たっていれば押す。
        // 左・右どちらのクリックでも
        const pt0 = document.pointerLockElement ? null : canvasPt(e);
        if (pressLiftAt(pt0) || interactAt(pt0) || sitAt(pt0) || mountAt(pt0)) {
          e.preventDefault();
          return;
        }
        if (e.button === 2 && invRef.current) {
          e.preventDefault();
          applyItem(); // 右クリック：選んでいる物を使う（Minecraft と同じ）
          return;
        }
        if (e.button !== 0) return;
        pointer.request(e); // 固定できなければドラッグで見回す
      } else {
        if (!w.touch) {
          w.touch = true;
          setWalkUi((u) => ({ ...u, touch: true }));
        }
        tap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
      }
      if (!document.pointerLockElement) {
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, mouse: e.pointerType === "mouse" };
        try {
          box.setPointerCapture?.(e.pointerId);
        } catch {
          /* マウスがすぐ固定されたとき（固定中は捕まえられない） */
        }
      }
    };
    const move = (e) => {
      // 固定していないマウスの先（照準のかわり。エレベーターのボタンに当たると白いふち）
      if (e.pointerType === "mouse" && !document.pointerLockElement && walkRef.current) walkRef.current.hover = canvasPt(e);
      if (tap && e.pointerId === tap.id && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10) tap = null;
      if (!drag || e.pointerId !== drag.id || document.pointerLockElement) return;
      if (rotRef.current) lookBy(e.clientY - drag.y, -(e.clientX - drag.x), 0.3);
      else lookBy(e.clientX - drag.x, e.clientY - drag.y, drag.mouse ? 0.2 : 0.3);
      drag.x = e.clientX;
      drag.y = e.clientY;
    };
    const up = (e) => {
      if (e.pointerType === "mouse" && document.pointerLockElement) walkRef.current?.game?.pointer("up", e.button);
      if (drag && e.pointerId === drag.id) drag = null;
      if (tap && e.pointerId === tap.id) {
        if (performance.now() - tap.t < 400) {
          const pt = canvasPt(e);
          if (!pressLiftAt(pt) && !interactAt(pt) && !sitAt(pt)) mountAt(pt); // タップしたところのエレベーターのボタン・使える物・椅子・置いてある乗り物
        }
        tap = null;
      }
    };
    const leave = (e) => {
      if (e.pointerType === "mouse" && walkRef.current) walkRef.current.hover = null;
    };
    const noMenu = (e) => e.preventDefault(); // 右クリックでボタンを押すとき、メニューを出さない
    // マウスを固定しているあいだ：動かした量だけ見回す
    const mouseMove = (e) => {
      if (document.pointerLockElement === box) lookBy(e.movementX, e.movementY, 0.13);
    };
    const lockChange = () => {
      const w = walkRef.current;
      if (!w) return;
      w.locked = document.pointerLockElement === box;
      if (!w.locked) w.unlockedAt = performance.now();
      drag = null;
      setWalkUi((u) => ({ ...u, locked: w.locked, hint: true, help: false }));
    };
    const keyDown = (e) => {
      const w = walkRef.current;
      // 検索・変換中のキーや、ボタンの標準操作を歩行や持ち物に渡さない。
      if (!w || phoneOpenRef.current || e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.target?.closest?.("input,textarea,select,[contenteditable='true']")) return;
      if (e.target?.closest?.("button") && (e.key === "Enter" || e.key === " ")) return;
      if (w.game?.key(e.code, true, e)) { e.preventDefault(); return; } // ゲームのキー（R リロード・F 拾う・1〜7・M・Space の降下）
      if (w.vehMenu && e.code !== "Escape" && e.code !== "KeyG") return;
      if (e.code === "KeyP" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat && !w.vehMenu && !wrapRef.current?.querySelector(".cb3-inv-modal")) {
        e.preventDefault();
        openPhone();
        return;
      }
      if (e.code === "Escape") {
        // マウスを固定しているときの Esc はブラウザが固定をやめる。離れているときの Esc でやめる。
        if (document.pointerLockElement || performance.now() - w.unlockedAt < 500) return;
        e.preventDefault();
        if (wrapRef.current?.querySelector(".cb3-wmenu")) setWalkMenu(false);
        else if (wrapRef.current?.querySelector(".cb3-help")) setWalkUi(u=>({...u,hint:false,help:false}));
        else if (w.moonScope) setMoonScope(w, false);
        else if (w.star) leaveStars(w);
        else if (w.vehMenu) closeVehMenu(); // 乗り物のメニューを開いていれば、まず閉じる
        else stopWalk();
      } else if (e.code === "KeyT" && !e.repeat && invRef.current?.slots[invRef.current.sel]?.id === "camera") {
        e.preventDefault();
        toggleMoonScope();
      } else if (/^Digit[1-9]$/.test(e.code) && invRef.current) {
        e.preventDefault();
        selectSlot(+e.code.slice(5) - 1);
      } else if (e.code === "KeyG" && !e.repeat && w.veh && !w.veh.ride && !w.fly && !w.seat) {
        // G：乗り物のメニュー
        e.preventDefault();
        toggleVehMenu();
      } else if (e.code === "KeyV" && !e.repeat && w.veh?.ride) {
        // V：視点（乗っている人の目・ドローンのカメラ ⇔ 後ろから）
        e.preventDefault();
        toggleVehView();
      } else if (e.code === "KeyH" && w.veh?.ride === "car") {
        e.preventDefault();
        if (!e.repeat) ring("car");
      } else if (e.code === "KeyC" && w.veh?.ride) {
        // C：降りる・ドローンを戻す（歩いているときの C はしゃがむ）
        e.preventDefault();
        if (!e.repeat) leaveVehicle();
      } else if (e.code === "Enter" && invRef.current && !e.repeat) {
        e.preventDefault();
        applyItem();
      } else if (e.code === "KeyN" && debugRef.current && w.fly) {
        // 飛んでいるときの N：すり抜け（スペクテイター）を切りかえる
        e.preventDefault();
        if (!e.repeat) toggleNoclip();
      } else if (WALK_KEYS.has(e.code)) {
        e.preventDefault();
        if (e.code === "KeyW" && !e.repeat) {
          const t = performance.now();
          if (t - w.lastW < 300) w.sprintLatch = true; // W を 2回でダッシュ（W を離すまで）
          w.lastW = t;
        }
        // 座っている時は短い Space も取りこぼさない。押して離すまでに
        // 描画が入らなくても、立つボタンと同じ位置へ1回だけ戻す。
        if (e.code === "Space") {
          if (w.seat) {
            w.lastSpace = 0;
            standUp(w);
            return;
          }
          if (e.repeat && !w.keys.has("Space")) return;
        }
        // Space を 2回：飛ぶ・やめる（クリエイティブ。デバッグの道具。1回めは地面ならジャンプ）
        if (e.code === "Space" && !e.repeat && debugRef.current && !w.veh?.ride) {
          const t = performance.now();
          if (t - w.lastSpace < 300) {
            setFly(w, !w.fly);
            w.lastSpace = 0;
          } else w.lastSpace = t;
        }
        w.keys.add(e.code);
      }
    };
    const keyUp = (e) => {
      const w = walkRef.current;
      if (!w) return;
      w.keys.delete(e.code);
      if (e.code === "KeyW") w.sprintLatch = false;
    };
    const pointer = walkPointer(box, () => {
      if (drag && box.hasPointerCapture?.(drag.id)) box.releasePointerCapture(drag.id);
      drag = tap = null;
      const w = walkRef.current;
      if (!w) return;
      w.hover = null;
      w.keys.clear();
      w.sprintLatch = false;
      w.flyDown = false;
    }, lockChange);
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("contextmenu", noMenu);
    // ホイール：持ち物を回す（歩くあいだは地図のズームは止めてある）
    let wheelAt = 0;
    const wheel = (e) => {
      const game = walkRef.current?.game;
      if (game) {
        // ゲーム：ブラスターを持ちかえる
        e.preventDefault();
        const now = performance.now();
        if (now - wheelAt >= 110 && Math.abs(e.deltaY) >= 1) { wheelAt = now; game.wheel?.(e.deltaY); }
        return;
      }
      if (!invRef.current || phoneOpenRef.current) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelAt < 110 || Math.abs(e.deltaY) < 1) return;
      wheelAt = now;
      selectSlot((invRef.current.sel + (e.deltaY > 0 ? 1 : -1) + SLOTS) % SLOTS);
    };
    box.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("mousemove", mouseMove);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    return () => {
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("contextmenu", noMenu);
      box.removeEventListener("wheel", wheel);
      document.removeEventListener("mousemove", mouseMove);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      pointer.dispose();
    };
  }, [walking]); // eslint-disable-line react-hooks/exhaustive-deps
  // 歩きはじめるところを選んでいるあいだの Esc：やめる
  useEffect(() => {
    if (!picking) return undefined;
    const keyDown = (e) => {
      if (e.code !== "Escape" || e.target?.closest?.("input,textarea,select,[contenteditable='true']")) return;
      e.preventDefault();
      cancelPick();
    };
    window.addEventListener("keydown", keyDown);
    return () => window.removeEventListener("keydown", keyDown);
  }, [picking]); // eslint-disable-line react-hooks/exhaustive-deps
  // 説明はしばらくしたら消す（マウスを離したとき・スマホで歩きはじめたときにまた出す）
  useEffect(() => {
    if (!walking || !walkUi.hint) return undefined;
    const duration=walkUi.help ? 12000 : walkUi.ride || walkUi.fly ? 7000 : walkUi.locked ? 3200 : 4700;
    const id = setTimeout(() => setWalkUi((u) => ({ ...u, hint:false,help:false })),duration);
    return () => clearTimeout(id);
  }, [walking, walkUi.hint, walkUi.help, walkUi.locked, walkUi.ride, walkUi.fly]);
  // 歩くのをやめたら、メニューを閉じておく
  useEffect(() => {
    if (!walking) setWalkMenu(false);
  }, [walking]);

  // 実物のコントローラー：状態が変わったら（つないだ・届きはじめた・向き合わせ・設定・壁で止めた）パネルを描き直す。地図を閉じたら切る。
  // デバッグの道具があるときは window.__campusTwin から行を入れて確かめられる（fake で口なしにつないだことにする）
  useEffect(() => {
    const T = twinRef.current;
    const sync = () =>
      setTwinUi((u) => ({
        ...u,
        st: !T.connected ? "off" : T.got && T.zero ? "on" : "wait",
        cal: T.calStep,
        done: !!T.calDoneAt && performance.now() - T.calDoneAt < 3000,
        tilt: T.cal.tilt,
        haptic: T.cal.haptic,
        mpt: T.cal.mpt,
        yawGain: T.cal.yawGain,
        wall: T.cal.wall,
        fw: T.fw,
        oldFw: T.connected && T.fwChecked && T.fw !== "twin_walk", // 壁のコマンドがない（twin_arduino）
        warn: T.warn,
        err: T.err,
      }));
    T.onChange = sync;
    sync();
    if (debugTools) window.__campusTwin = { state: T, feed: (line) => twinLine(T, line, performance.now()), fake: () => twinFake(T) };
    return () => {
      T.onChange = null;
      if (T.connected) twinDisconnect(T);
      if (window.__campusTwin?.state === T) delete window.__campusTwin;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!twinUi.done) return undefined;
    const id = setTimeout(() => setTwinUi((u) => ({ ...u, done: false })), 3000);
    return () => clearTimeout(id);
  }, [twinUi.done]);
  // つなぐ・切る（つなぐときはブラウザが Arduino の口を選ぶ画面を出す。前に許可した口が 1 つならそのまま）
  async function twinToggle() {
    const T = twinRef.current;
    if (T.connected) {
      await twinDisconnect(T);
      return;
    }
    try {
      await twinConnect(T, (line) => twinLine(T, line, performance.now()));
    } catch (e) {
      T.err = e?.name === "NotFoundError" ? "" : "open"; // 選ぶ画面を閉じた／開けなかった（シリアルモニタが使っている など）
      setTwinUi((u) => ({ ...u, st: "off", err: T.err }));
    }
  }

  // 左下のスティック（スマホ）：倒した向きへ動く（上が前、右が右へ横歩き）。つまみは指についてくる
  const joyId = useRef(null);
  const joyMove = (e) => {
    const w = walkRef.current;
    if (!w || joyId.current !== e.pointerId) return;
    const r = e.currentTarget.getBoundingClientRect();
    const half = r.width / 2;
    const lim = half - 14;
    let dx = e.clientX - (r.left + half);
    let dy = e.clientY - (r.top + half);
    if (rotRef.current) [dx, dy] = [dy, -dx]; // 回して描いているとき：絵の向きに直す
    const m = Math.hypot(dx, dy);
    if (m > lim) {
      dx *= lim / m;
      dy *= lim / m;
    }
    const v = m < lim * 0.12 ? 0 : 1; // まん中の近くは止まる
    w.joy = { x: (dx / lim) * v, y: (-dy / lim) * v };
    if (joyKnobRef.current) joyKnobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const joyDown = (e) => {
    joyId.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    joyMove(e);
  };
  const joyUp = (e) => {
    if (joyId.current !== e.pointerId) return;
    joyId.current = null;
    if (walkRef.current) walkRef.current.joy = { x: 0, y: 0 };
    if (joyKnobRef.current) joyKnobRef.current.style.transform = "";
  };
  // ジャンプのボタン（押しているあいだは、着地するたびに跳ぶ＝Space と同じ）
  const jumpDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const w = walkRef.current;
    if (w?.seat) standUp(w);
    else w?.keys.add("Space");
  };
  const jumpUp = () => walkRef.current?.keys.delete("Space");
  // 飛ぶ・やめる（クリエイティブ。デバッグの道具）。やめるときはすり抜けも切る
  function setFly(w, on) {
    if (!w || !!w.fly === on) return;
    w.fly = on;
    w.vz = 0;
    if (on) w.onGround = false;
    else w.noclip = false;
    setWalkUi((u) => ({ ...u, fly: on, noclip: on ? !!w.noclip : false, hint: true }));
  }
  const toggleFly = () => setFly(walkRef.current, !walkRef.current?.fly);
  function toggleNoclip() {
    const w = walkRef.current;
    if (!w?.fly) return;
    w.noclip = !w.noclip;
    setWalkUi((u) => ({ ...u, noclip: w.noclip }));
  }
  // 飛んでいるときの「下」のボタン（押しているあいだ下りる。「上」はジャンプのボタンと同じ Space）
  const downOn = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (walkRef.current) walkRef.current.flyDown = true;
  };
  const downOff = () => {
    if (walkRef.current) walkRef.current.flyDown = false;
  };
  const toggleRun = () => {
    const w = walkRef.current;
    if (!w) return;
    w.run = !w.run;
    setWalkUi((u) => ({ ...u, run: w.run }));
  };
  // ルートを自動で歩く／止まる。終わりまで歩いたあとは、はじめから
  const toggleAuto = () => {
    const w = walkRef.current;
    if (!w?.path) return;
    if (w.auto) {
      w.auto = false;
      setWalkUi((u) => ({ ...u, auto: false }));
      return;
    }
    if (w.done) {
      // 着いたあとは、はじめから（出発点の建物を出るところから）
      let a = 0;
      for (let k = 0; k < 160 && a < w.path.len && routeBlocked(w.world, w.path, a); k++) a += 0.5;
      [w.x, w.y] = w.path.at(a);
      w.along = a;
      w.z = w.path.floorAt(w.world, a)?.z ?? w.z;
      w.done = false;
    } else w.along = w.path.nearest(w.x, w.y);
    if(w.signalRun?.path===w.path){
      w.signalRun.next=0;
      w.signalRun.waiting=false;
    }
    w.auto = true;
    w.lookHold = 0;
    setWalkUi((u) => ({ ...u, auto: true, done: false, signalWait:false }));
  };

  // ── 見え方と環境（デジタルツイン）を当てはめる：時刻は世界の時計（campus3dClock。ふだんは今、デバッグで決めた日時・速さ）、天気は
  // weatherRef（ふだんは観測なし＝不明）。空（太陽・月・星・雲）と光はすぐ（時刻を速く進めている・雲や雨があるときはフレームごと）、
  // 地図の色・3D の形の色（作り直しが重い）は変わったときだけ（続けて変わるときは 0.7 秒に 1 回まで）。
  // window に "cb3-clock" を送ると、すぐ測り直す（試すとき：window.__mapClock = { at: "17:05" } と合わせて）──
  useEffect(() => {
    if (!loaded) return undefined;
    let last = null;
    // The photographs show partly green crowns and long shadows to the northeast.
    // Reconstruct that light for this walk without altering the user's campus clock.
    const autumn = photoLightingTime ? new Date(photoLightingTime) : null;
    const photoWeather = autumn ? weatherCreate() : null;
    let lastApply = 0;
    let later = 0;
    let raf = 0;
    let lightKey = "";
    let skyKey = "";
    let meshTone = null;
    // スマホ（lite）は色の割合を 0.2 きざみで見る（PC は 0.05）：作り直しはキャンパス全体の形（Worker・GPU へ 120 MB あまり）なので、
    // 午後（太陽の高さ 16° から色づく）から夕方は 5 分ごと・日の入りのころは 1〜2 分ごとに作り直していた。色の移り変わりは少し段になる（2026-11-28）
    const toneSteps = isLiteDevice() ? 5 : 20;
    let paintTone = null;
    const apply = (look) => {
      const map = mapRef.current;
      const built = builtRef.current;
      const wrap = wrapRef.current;
      lookRef.current = look;
      applyLook(map, built, look, accent);
      const pal = look.pal;
      const vars = { "--cb3-label": pal.label, "--cb3-label-muted": pal.labelMuted, "--cb3-halo": pal.halo, "--cb3-station": pal.station, "--cb3-station-bg": pal.stationBg };
      Object.entries(vars).forEach(([k, v]) => wrap.style.setProperty(k, v));
      wrap.style.background = pal.outside;
      if (hazeRef.current) hazeRef.current.style.background = hazeBackground(look);
      lightsRef.current?.setGlow(look.lamp);
      showLampLight();
      // 構造物の形の色は、時刻の色の割合（look.f の warm・twilight・night・gloom。campus3dSky の toneOf）だけで決まる。太陽が少し動いただけ
      // （look.key は高さ 0.5° ごとに変わる）では作り直さない（2026-11-26：昼でも数分ごとにキャンパス全体の形を作り直していた。スマホで重い）
      const tone = look.f ? ["warm", "twilight", "night", "gloom"].map((k) => Math.round((look.f[k] || 0) * toneSteps)).join() : "";
      if (tone !== meshTone) {
        meshTone = tone;
        meshRef.current?.();
      }
      // 地面の塗り（campus3dPaint）も同じ：色の割合と、濡れ・雪・芝生の季節（look.key の最後の 3 つ）が変わったときだけ塗り直す
      const ground = `${tone}|${look.key.split("|").slice(-3).join("|")}`;
      if (ground !== paintTone) {
        paintTone = ground;
        paintRef.current?.();
      }
    };
    // 屋根の高さの地図（雨・雪をさえぎる）：手で足した構造物の範囲（＋60m、1.6km 四方まで）を 2m の升目で、少しずつ作る
    const ensureCover = (map) => {
      const C = coverRef2.current;
      const view = viewRef.current || [];
      const key = `${dem.version}|${cutRef.current ? 1 : 0}|${bridgesRef.current?.length || 0}`;
      if ((C.map || C.stop) && C.key === key && C.view === view) return;
      if (C.stop) C.stop();
      C.key = key;
      C.view = view;
      C.map = null;
      precipRef.current?.setCover(null);
      const fb = featuresBounds(view);
      if (!fb || !builtRef.current) return;
      const [x0, y0] = toXY([fb[0], fb[1]]);
      const [x1, y1] = toXY([fb[2], fb[3]]);
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const hw = Math.min(800, (x1 - x0) / 2 + 60);
      const hh = Math.min(800, (y1 - y0) / 2 + 60);
      const world = worldForView();
      const rampHeight=promenadeSurface(dem.slopes);
      precipRef.current?.setSurface((x, y) => {
        const ll = toLngLat([x, y]), plate = world.pavedHeight(x, y);
        // Use the rendered DEM on ordinary streets. Its quantised surface can be
        // several centimetres above the walking DEM. Raised decks can sit above both.
        const board=dem.deckHeight(x,y,null) ?? rampHeight(x,y);
        if (board!=null) return Math.max(plate ?? -Infinity,board+.006);
        const displayed = map.terrain ? map.queryTerrainElevation(ll) : null;
        return Number.isFinite(displayed) ? Math.max(plate ?? -Infinity, displayed) : plate ?? dem.surfaceAt(ll);
      }, world.coverAt);
      C.stop = buildCoverMap(world, [cx - hw, cy - hh, cx + hw, cy + hh], 2, {
        chunk: 3000,
        onDone: (cv) => {
          C.stop = null;
          C.map = cv;
          precipRef.current?.setCover(cv);
        },
      });
    };
    const tick = (force = false) => {
      const map = mapRef.current;
      if (!map || !builtRef.current || !wrapRef.current) return;
      const date = autumn || lookClock();
      const W = photoWeather && weatherRef.current.src==="unknown" ? photoWeather : weatherRef.current;
      const eff = autumn ? "auto" : effLook(mode);
      const env = envAt(date, W, eff === "auto" ? null : FIXED_SUN[eff] || FIXED_SUN[dark ? "night" : "day"]);
      weatherStep(W, date.getTime(), env.sun.elevation);
      envRef.current = env;
      skyRef.current?.setEnv(env);
      if(walkRef.current?.star){
        const target=skyRef.current?.target;
        if(!target)leaveStars(walkRef.current);
        else setStarTarget(prev=>prev?.key===target.key &&
          Math.round(prev.azimuth)===Math.round(target.azimuth) &&
          Math.round(prev.elevation)===Math.round(target.elevation) ? prev : target);
      }
      const look = lookFor(eff, { dark, date, weather: W, season: env.lawn });
      // 稲光：建物・木を、光った向き（毎回ちがう方位・距離）から一瞬照らす
      const sky = skyRef.current;
      if ((sky?.flash || 0) > 0.01) look.light = flashLight(look.light, sky.strike, sky.flash);
      env.lightning = sky?.lightning || null;
      vegRef.current?.setEnv(env, look, accent);
      builtRef.current.treeShade?.setEnv(env);
      extrasRef.current?.setSun(env);
      // 雨・雪：粒の箱はカメラのまわり（歩いているときは足もと、ふだんは地図のまん中の地面からの高さで大きさを決める）
      if (precipRef.current) {
        const w0 = walkRef.current;
        precipRef.current.setEnv(env, look, w0 ? w0.z : map.getCenterElevation?.() ?? null, sky?.colors?.horizon);
        if ((W.rain > 0 || W.snow > 0 || W.wet > 0.01 || W.snowCover > .01 || W.fog < 2500) && W.src !== "unknown") ensureCover(map);
      }
      setLookPhase(look.phase);
      propsRef.current.onLookPhase?.(look.phase);
      // 光（軽い）：変わったらすぐ
      const lk = JSON.stringify(look.light);
      if (lk !== lightKey) {
        lightKey = lk;
        [extrasRef, trainsLayerRef, doorsLayerRef, psdLayerRef, escLayerRef, ledLayerRef, mclockLayerRef, liftLayerRef, lightsRef, vehLayerRef, peersLayerRef].forEach((r) => r.current?.setLight(look.light));
        map.setLight(look.light);
      }
      // 歩いて見るときの空の霧の色
      if (walkRef.current && skyRef.current?.colors) {
        const sk = JSON.stringify(skyOf(look, skyRef.current.colors));
        if (sk !== skyKey) {
          skyKey = sk;
          map.setSky(JSON.parse(sk));
        }
      }
      if (look.key === last && !force) return;
      const wait = 700 - (performance.now() - lastApply);
      if (!force && wait > 0) {
        if (!later) later = setTimeout(() => {
          later = 0;
          tick(true);
        }, wait);
        return;
      }
      last = look.key;
      lastApply = performance.now();
      apply(look);
    };
    // 動かし続けるとき：時刻を速く進めている、雲・雨・雪・雷・風（木が揺れる）があるとき
    const animating = () => {
      if (autumn && weatherRef.current.src==="unknown") return false;
      const c = worldClock();
      const W = weatherRef.current;
      return (c.mode === "set" && c.speed !== 0 && c.speed !== 1) || (W.src !== "unknown" && (W.cloud > 0.01 || W.rain > 0 || W.snow > 0 || W.thunder || W.wind > 0.3));
    };
    // Wind, falling particles and clouds integrate time in their own
    // render passes. They need a repaint but not a new ephemeris, palette
    // and scene lighting computation at 60 Hz.
    let previousSample=-Infinity;
    const loop = (now) => {
      raf = 0;
      const W=weatherRef.current, clock=worldClock();
      if (W.thunder || clock.mode==="set" && ![0,1].includes(clock.speed) || now-previousSample>=250) {
        tick();
        previousSample=now;
      }
      mapRef.current?.triggerRepaint();
      if (animating()) raf = requestAnimationFrame(loop);
    };
    const kick = (force = false) => {
      tick(force);
      mapRef.current?.triggerRepaint();
      if (!raf && animating()) raf = requestAnimationFrame(loop);
    };
    envTickRef.current = kick;
    kick(true);
    // Even a clear, windless sky follows the clock while it is visible. Keep
    // the slower environment cadence for a top-down map, and respect paused time.
    const id = setInterval(() => {
      if (document.hidden || autumn) return;
      const interval = skyRef.current?.visible ? (walkRef.current?.moonScope ? 200 : 900) : 60000;
      const sampled = envRef.current?.date;
      if (!sampled || Math.abs(lookClock().getTime() - sampled.getTime()) >= interval) kick(false);
    }, 250);
    const onClock = () => kick(true);
    window.addEventListener("cb3-clock", onClock);
    const off = onWorldClock(() => kick(true));
    return () => {
      clearInterval(id);
      clearTimeout(later);
      cancelAnimationFrame(raf);
      window.removeEventListener("cb3-clock", onClock);
      off();
      envTickRef.current = null;
    };
  }, [loaded, mode, photoLightingTime]); // eslint-disable-line react-hooks/exhaustive-deps

  // 見え方のボタン：時刻に合わせる → 昼 → 夕方 → 夜 → 時刻に合わせる
  const cycleLook = () => {
    const next = LOOK_MODES[(LOOK_MODES.indexOf(lookMode) + 1) % LOOK_MODES.length];
    setLookMode(next);
    try {
      localStorage.setItem(lookKey, next);
    } catch {
      /* 覚えておけなくても切りかえはする */
    }
    clearTimeout(lookToastTimer.current);
    setLookToast(next);
    lookToastTimer.current = setTimeout(() => setLookToast(null), 1800);
  };
  useEffect(() => () => clearTimeout(lookToastTimer.current), []);

  // 目的地の建物を塗り、ラベルを目立たせる
  useEffect(() => {
    const map = mapRef.current;
    const built = builtRef.current;
    if (!loaded || !map || !built) return;
    const id = dest?.id || null;
    if (hlRef.current === id) return;
    (built.bySpot.get(hlRef.current) || []).forEach((i) => map.setFeatureState({ source: "cbBuildings", id: i }, { hl: false }));
    (built.bySpot.get(id) || []).forEach((i) => map.setFeatureState({ source: "cbBuildings", id: i }, { hl: true }));
    mk.current.labels.forEach(({ node, l }) => node.classList.toggle("cb-hl", !!id && l.spot === id));
    hlRef.current = id;
    mk.current.relabel?.();
    if (features.some((f) => f.type === "building")) meshRef.current?.(); // 置きかえた建物の色
  }, [loaded, dest?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ルート（案内中は通ったところを灰色の点線に）。橋の上を通るところは地面に貼らず、橋の床の上に描く
  // During a guided walk the animated arrows replace the plan line.
  // Keep the bridge coordinates for GPS, including after arrival.
  const walkGuideActive = walking && (guideUi !== null || walkUi.done);
  useEffect(() => {
    const map = mapRef.current;
    if (!loaded || !map) return;
    const passed = map.getSource("navRoutePassed");
    const rest = map.getSource("navRoute");
    const setRest = (latlngs) => {
      const { ground, onBridge } = splitByBridges(latlngs.length > 1 ? [latlngs] : [], bridgesRef.current, ROUTE_ON_BRIDGE);
      rest?.setData(linesFC(ground));
      onBridgeRef.current = onBridge;
      extrasRef.current?.setRibbons(buildRibbons(walkGuideActive ? [] : onBridge));
    };
    // ルートがないときは線の層を隠す（2026-11-24）：地形に貼る層の並びが 3D の層で 2 つに分かれ、ルートがなくても地形をもう 1 回描き、
    // 地面に貼る絵もタイルごとにもう 1 組作っていた（歩く画面ではタイル 25 枚 × 2 で入れ物 30 枚をこえ、毎フレーム作り直していた）
    const showRoute = (on) => ["nav-route-passed", "nav-route-case", "nav-route", "nav-route-xray"].forEach((id) => {
      if (map.getLayer(id) && (map.getLayoutProperty(id, "visibility") || "visible") !== (on ? "visible" : "none")) map.setLayoutProperty(id, "visibility", on ? "visible" : "none");
    });
    if (!route || route.length < 2) {
      showRoute(false);
      passed?.setData(EMPTY_FC);
      setRest([]);
      return;
    }
    showRoute(!walkGuideActive);
    const toLL = (c) => [c.lat, c.lng];
    if (guiding && split) {
      const seg = Math.min(split.idx, route.length - 2);
      const a = route[seg];
      const b = route[seg + 1];
      const proj = { lat: a.lat + split.t * (b.lat - a.lat), lng: a.lng + split.t * (b.lng - a.lng) };
      passed?.setData(linesFC(splitByBridges([[...route.slice(0, seg + 1), proj].map(toLL)], bridgesRef.current, ROUTE_ON_BRIDGE).ground));
      setRest([proj, ...route.slice(seg + 1)].map(toLL));
    } else {
      passed?.setData(EMPTY_FC);
      setRest(route.map(toLL));
    }
  }, [loaded, route, split?.idx, split?.t, guiding, bridgeTick, walkGuideActive]); // eslint-disable-line react-hooks/exhaustive-deps

  // 出発地・目的地のマーカー
  useEffect(() => {
    const ml = window.maplibregl;
    const map = mapRef.current;
    if (!loaded || !map || !ml) return undefined;
    const added = [];
    if (origin) {
      mk.current.start = new ml.Marker({ ...ALWAYS, element: holder(el(ORIGIN_HTML)), anchor: "center" }).setLngLat([origin.lng, origin.lat]).addTo(map);
      added.push(mk.current.start);
    }
    if (dest) {
      // 目的地が建物の中なら、ピンは屋上に立てる。名前はピンの上に出す
      const name = (dest.label || "").replace(/・.*$/, "");
      const node = el(`<div class="nav-pin">${name ? `<div class="cb3-pin-name">${esc(name)}</div>` : ""}<div class="nav-pin-shadow"></div><div class="nav-pin-body nav-pin-drop">${PIN_SVG(accent)}</div></div>`);
      const m = new ml.Marker({ ...ALWAYS, element: holder(node), anchor: "bottom", offset: [0, 2] }).setLngLat([dest.lng, dest.lat]).addTo(map);
      mk.current.pin = { m, h: dest.entry ? 0 : roofAt(data, builtRef.current, dest.id, dest.lat, dest.lng), name: node.querySelector(".cb3-pin-name") };
      added.push(m);
    }
    mk.current.relabel?.();
    return () => {
      added.forEach((m) => m.remove());
      mk.current.pin = null;
      mk.current.start = null;
    };
  }, [loaded, origin?.lat, origin?.lng, dest?.id, dest?.lat, dest?.lng, dest?.entry]); // eslint-disable-line react-hooks/exhaustive-deps

  // 建物の無いスポット（点）と、グループ表示中のピン
  useEffect(() => {
    const ml = window.maplibregl;
    const map = mapRef.current;
    const built = builtRef.current;
    if (!loaded || !map || !ml || !built) return undefined;
    const inGroup = (s) => !!group && s.id.startsWith(`${group.prefix}_`);
    const pts = (spots || [])
      .filter((s) => s.lat != null && !built.bySpot.has(s.id) && s.id !== dest?.id && !inGroup(s))
      .map((s) => ({ lat: s.lat, lng: s.lng, props: { id: s.id, col: s.col || "#78909c", g: 0 } }));
    map.getSource("navSpots")?.setData(pointsFC(pts));
    const pins = [];
    if (group) {
      (spots || []).filter((s) => s.lat != null && inGroup(s)).forEach((s) => {
        const lbl = s.label.replace(/^[^（(]*[（(]/, "").replace(/[）)]$/, "") || s.short;
        const node = el(groupPinHtml(lbl, group.col || s.col));
        node.addEventListener("click", (ev) => { ev.stopPropagation(); propsRef.current.onGroupTap?.(s.id); });
        pins.push(new ml.Marker({ ...ALWAYS, element: holder(node), anchor: "bottom" }).setLngLat([s.lng, s.lat]).addTo(map));
      });
    }
    return () => pins.forEach((m) => m.remove());
  }, [loaded, spots, group?.prefix, dest?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // 現在地（点と精度の円）。点は 0.4 秒かけて新しい位置へ動かす
  useEffect(() => {
    const ml = window.maplibregl;
    const map = mapRef.current;
    if (!loaded || !map || !ml) return;
    cancelAnimationFrame(gpsAnim.current.raf);
    if (!gps) {
      mk.current.gps?.remove();
      mk.current.gps = null;
      gpsAnim.current.at = null;
      map.getSource("navAccuracy")?.setData(EMPTY_FC);
      return;
    }
    const to = { lat: gps.lat, lng: gps.lng };
    if (!mk.current.gps) {
      mk.current.gps = new ml.Marker({ ...ALWAYS, element: holder(el(gpsHtml())), anchor: "center" }).setLngLat([to.lng, to.lat]).addTo(map);
      gpsAnim.current.at = to;
      updateArrow();
    } else {
      const from = gpsAnim.current.at || to;
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 400);
        const e = 1 - (1 - k) ** 2;
        const at = { lat: from.lat + (to.lat - from.lat) * e, lng: from.lng + (to.lng - from.lng) * e };
        gpsAnim.current.at = at;
        mk.current.gps?.setLngLat([at.lng, at.lat]);
        if (k < 1) gpsAnim.current.raf = requestAnimationFrame(step);
      };
      gpsAnim.current.raf = requestAnimationFrame(step);
    }
    map.getSource("navAccuracy")?.setData(gps.accuracy && gps.accuracy < 5000 ? circleFC(gps.lat, gps.lng, gps.accuracy) : EMPTY_FC);
    // ルートが橋の上を通っていて、現在地がその近く（4m 以内）なら、現在地を橋の床の高さに出す
    const p = toXY([gps.lng, gps.lat]);
    let best = 4;
    let deck = null;
    onBridgeRef.current.forEach((piece) => piece.forEach(([lng, lat, z]) => {
      const q = toXY([lng, lat]);
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (d < best) { best = d; deck = z; }
    }));
    const g = deck == null ? NaN : dem.groundAt([gps.lng, gps.lat]);
    const lift = Number.isFinite(g) ? Math.max(0, deck - g) : 0;
    if (Math.abs(lift - gpsLiftRef.current) > 0.05) {
      gpsLiftRef.current = lift;
      mk.current.relayout?.();
    }
    blockedRef.current = false;
    if (follow) kickFollow();
  }, [loaded, gps]); // eslint-disable-line react-hooks/exhaustive-deps

  // 案内の開始・終了、追従の再開
  useEffect(() => {
    const map = mapRef.current;
    if (!loaded || !map) return;
    if (guiding && follow) {
      // 開始時は少し寄る（Leaflet の 18 = 2D と同じ）。「現在地に戻る」では 17.5 まで
      zoomTgtRef.current = Math.max(map.getZoom(), (wasGuiding.current ? 17.5 : 18) + ML_ZOOM_OFFSET);
      kickFollow();
    } else if (!guiding && wasGuiding.current) {
      cancelAnimationFrame(followRaf.current);
      followRaf.current = 0;
      zoomTgtRef.current = null;
      if (!walkRef.current) map.easeTo({ pitch: Math.min(PITCH, maxPitchAt(map.getZoom(), coverRef.current)), bearing: 0, padding: NO_PAD, duration: 600 });
    }
    wasGuiding.current = guiding;
  }, [loaded, guiding, follow]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (loaded && guiding) kickFollow(); }, [loaded, northUp]); // eslint-disable-line react-hooks/exhaustive-deps

  // 見せたいもの（ルート・グループ・目的地）が変わったら、そこへ寄る。GPS の更新ごとには動かさない。
  // 案内中は追従に任せ、見せたものとして覚えるだけ（案内を終えたときに、ルート全体へ引き戻さない）
  const rKey = routeKey(route);
  useEffect(() => {
    const ml = window.maplibregl;
    const map = mapRef.current;
    const built = builtRef.current;
    if (!loaded || !map || !ml || !built) return;
    if (walking) return;
    const pad0 = fitPad || { top: 60, bottom: 60, left: 40, right: 40 };
    const pad = { ...pad0, left: pad0.left + 12, right: pad0.right + 12 };
    const f = fitRef.current;
    const gKey = group && spots ? group.prefix : null;
    const dKey = !rKey && dest ? `${origin ? `${origin.lat},${origin.lng}` : ""}|${dest.id}` : null;
    const changed = { route: f.route !== rKey, group: f.group !== gKey, dest: f.dest !== dKey };
    Object.assign(f, { route: rKey, group: gKey, dest: dKey });
    if (guiding || walkRef.current) return;
    const go = (pts, bearing, extraTop = 0, bottom = pad.bottom, pitch = PITCH_FIT) => {
      const box = { ...pad, top: pad.top + extraTop, bottom };
      // Short landscape phones and split panes need space for map gestures.
      const w = map.getContainer().clientWidth, h = map.getContainer().clientHeight;
      const sx = Math.min(1, Math.max(0, w - 126) / Math.max(1, box.left + box.right));
      const sy = Math.min(1, Math.max(0, h - 112) / Math.max(1, box.top + box.bottom));
      box.left *= sx; box.right *= sx; box.top *= sy; box.bottom *= sy;
      let cam = fitCamera(ml, map, pts, box, pitch, bearing, 19 + ML_ZOOM_OFFSET);
      // 広い範囲を見せるとき（引いたズーム）は傾きを抑えて、もう一度合わせる
      const cap = cam ? maxPitchAt(cam.zoom, coverRef.current) : pitch;
      if (cam && cap < pitch) cam = fitCamera(ml, map, pts, box, cap, bearing, 19 + ML_ZOOM_OFFSET) || cam;
      if (cam) map.easeTo({ ...cam, padding: NO_PAD, duration: 800 });
    };
    // ルート全体：進む方向を上にして、目的地の建物とピンまで入れる
    if (rKey) {
      if (!changed.route) return;
      const end = route[route.length - 1];
      const pts = [...route, ...(dest ? [dest, ...spotOutline(data, built, dest.id)] : [])];
      // In the passage between South 2 and South 3 the normal 45°
      // overview hides both the stair and the return along the ramp.
      // Keep the long edges parallel to the sightline for local trips.
      if (dest?.id === "s3" || origin?.id === "s3") {
        const [x,y] = toXY([route[0].lng,route[0].lat]);
        const [u,v] = toXY([end.lng,end.lat]);
        if (Math.hypot(u-x,v-y)<105) {
          go(pts, v>y ? 7.7 : 187.7, 70, pad.bottom, 6);
          return;
        }
      }
      go(pts, bearingOf(route[0], end), dest ? 70 : 0);
      return;
    }
    if (gKey) {
      if (!changed.group) return;
      const members = spots.filter((s) => s.lat != null && s.id.startsWith(`${group.prefix}_`));
      if (members.length === 1) map.easeTo({ center: [members[0].lng, members[0].lat], zoom: 18 + ML_ZOOM_OFFSET, padding: NO_PAD, duration: 500 });
      else if (members.length > 1) go(members, map.getBearing(), 30, Math.min(pad.bottom, 90)); // グループ表示では下にカードが出ない
      return;
    }
    if (dKey && changed.dest) {
      if (origin) go([origin, dest, ...spotOutline(data, built, dest.id)], bearingOf(origin, dest), 70);
      else {
        const z = Math.max(map.getZoom(), 18 + ML_ZOOM_OFFSET);
        map.easeTo({ center: [dest.lng, dest.lat], zoom: z, pitch: Math.min(Math.max(map.getPitch(), PITCH_FIT), maxPitchAt(z, coverRef.current)), padding: NO_PAD, duration: 700 });
      }
    }
  }, [loaded, rKey, dest?.id, origin?.lat, origin?.lng, group?.prefix, guiding, walking]); // eslint-disable-line react-hooks/exhaustive-deps

  const zoomBy = (d) => mapRef.current?.easeTo({ zoom: mapRef.current.getZoom() + d, duration: 250 });
  const motoring = walkUi.ride === "car" || walkUi.ride === "jet";
  return (
    // 歩いているあいだ（歩きはじめるところを選んでいるあいだも）は、地図を画面のほかの部品（検索・ボタン・カード）より上に出す
    <div ref={wrapRef} data-film-frame={portrait || undefined} style={{ position: "absolute", inset: 0, zIndex: walking || picking || walkPrep ? 1200 : 1,
      "--cb3-frame-width": `${frameAspect * 100}cqh`, "--cb3-frame-height": `${100 / frameAspect}cqw`,
      "--cb3-zoom-w": props.zoomWidth ? `${props.zoomWidth}px` : undefined }}>
      <style>{CSS}</style>
      <div ref={boxRef} className="cb3-map" style={{ position: "absolute", inset: 0 }} />
      {debugTools && loaded && <MapEnvDebug envRef={envRef} weatherRef={weatherRef} lookMode={mode} walking={walking || !!picking} onChange={(force) => envTickRef.current?.(force)} />}
      {debugTools && <MapDebugMarks loaded={loaded} mapRef={mapRef} layerRef={extrasRef} meshRef={lastMeshRef} viewRef={viewRef} walkRef={walkRef} wrapRef={wrapRef} walking={walking} picking={!!picking} detail={{ on: detailOn && levels.length > 0, level: viewLevel }} />}
      {props.walkButton && !walking && !picking && <button type="button" className="cb3-walk" aria-label={t("navi.stroll")} title={t("navi.stroll")} onClick={() => startWalk("pick")}>{WALK_ICON}</button>}
      {!detailCtl && levels.length > 0 && !walking && !picking && <button type="button" className={`cb3-detail${detailOn ? " on" : ""}`} aria-label={t("navi.detail")} aria-pressed={detailOn} title={t("navi.detail")} onClick={toggleDetail}>{DETAIL_ICON}</button>}
      {detailOn && levels.length > 0 && !walking && !picking && (
        <CampusFloorSelector style={props.floorsStyle} levels={levels} value={viewLevel}
          pending={floorTicket!==displayedFloor} onPick={pickLevel}/>
      )}
      {picking && (
        <div className="cb3-walk-ui">
          <div className="cb3-walk-hint">{t("navi.strollPick")}</div>
          <div className="cb3-pick-btns">
            <button type="button" onClick={() => pickStart("center")}>{t("navi.strollPickHere")}</button>
            <select aria-label="キャンパスの写真撮影地点" defaultValue="" onChange={e => {
              const spawn = streetViewSpawn(CAMPUS_VIEWS.find(v => v.id === e.target.value), featRef.current);
              if (spawn) pickStart("spawn", null, spawn);
            }}><option value="" disabled>写真の撮影地点から歩く</option><PhotoOptions /></select>
            {picking.street && <select aria-label="商店街の撮影地点" defaultValue="" onChange={e => {
              const view = STREET_VIEWS.find(v => v.id === e.target.value);
              if (view) pickStart("spawn", null, streetViewSpawn(view, featRef.current));
            }}><option value="" disabled>商店街の撮影地点</option>{STREET_VIEWS.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}</select>}
            {picking.route && <button type="button" onClick={() => pickStart("route")}>{t("navi.strollPickRoute")}</button>}
            {picking.gps && <button type="button" onClick={() => pickStart("gps")}>{t("navi.strollPickGps")}</button>}
            {debugTools && <button type="button" onClick={() => pickStart("fly")}>{t("navi.strollPickFly")}</button>}
            <button type="button" className="cb3-walk-exit" onClick={cancelPick}>{t("navi.strollPickCancel")}</button>
          </div>
        </div>
      )}
      {walkPrep && <div className="cb3-walk-prep" role="status"><span className="cb3-spin" />{t("navi.walkPreparing")}</div>}
      {walking && (
        <div className={`cb3-walk-ui${motoring ? " cb3-motoring" : inv && kitOpen ? " cb3-inv-on" : ""}`} data-phone-open={phoneOpen || undefined}>
          {!props.game && !walkUi.moonScope && !walkUi.ride && !starTarget && <div className={`cb3-cross${walkUi.aim ? " on" : ""}`} />}
          {starTarget && !walkMenu && !phoneOpen && !walkUi.help && !vehUi.menu &&
            <StarHeading target={starTarget} onReturn={()=>leaveStars(walkRef.current)}/>}
          {walkUi.aim && <div className="cb3-aim">{walkUi.aim}</div>}
          {walkUi.stop && !walkUi.ride && !walkUi.moonScope && !walkUi.route && !props.game && !walkMenu && !starTarget &&
            !guideUi && !filmView && !phoneOpen && !kitOpen && !vehUi.menu && !walkUi.help &&
            <WalkViews walker={walkRef} stop={walkUi.stop} roomAt={roomAt} onVisit={visitOnFoot}/>}
          {walkUi.auto && walkUi.signalWait && !walkUi.help ?
            <div className="cb3-walk-hint" role="status">{t("navi.strollSignal")}</div> :
          !props.game && walkUi.hint && !walkUi.help && !walkUi.ride && !walkUi.fly && !walkUi.done && !walkUi.locked && !debugTools ?
            <WalkKeys touch={walkUi.touch}/> : !props.game && (walkUi.done ? !walkUi.announced : walkUi.hint) && (
            <div className={walkUi.help?"cb3-walk-hint cb3-help":"cb3-walk-hint"}>
              {walkUi.ride ? t((walkUi.touch ? { jet:"veh.hintTouchJet", car:"veh.hintTouchCar", bike:"veh.hintTouchRide", drone:"veh.hintTouchDrone" } : { jet:"veh.hintJet", car:"veh.hintCar", bike:"veh.hintBike", drone:"veh.hintDrone" })[walkUi.ride]) : walkUi.done ? t("navi.strollArrived") : walkUi.fly && !walkUi.touch ? t("navi.strollHintFly") : walkUi.touch ? t("navi.strollHintTouch") : walkUi.locked ? t("navi.strollHintLocked") : t("navi.strollHintKeys")}
              {debugTools && !walkUi.done && !walkUi.fly && !walkUi.touch && !walkUi.ride && <><br />{t("navi.strollHintDebug")}</>}
            </div>
          )}
          {!props.game && <MapVehicles menu={vehUi.menu} parked={vehUi.parked} riding={walkUi.ride} hudRef={vehHudRef} hint={walkUi.hint || walkUi.done} onPick={pickVehicleKind} onClose={closeVehMenu} />}{/* 乗り物のメニューと、乗っているあいだの表示（ゲーム中は使わない） */}
          {walkUi.touch && (
            <div className="cb3-joy" aria-hidden="true" onPointerDown={joyDown} onPointerMove={joyMove} onPointerUp={joyUp} onPointerCancel={joyUp}>
              <div ref={joyKnobRef} className="cb3-joy-knob" />
            </div>
          )}
          {twinOk && debugTools && !walkUi.touch && twinUi.open && (
            <div className="cb3-twin" role="group" aria-label={t("navi.twin")}>
              <div className="cb3-twin-st">
                <i className={twinUi.st} />
                {twinUi.st === "on" ? t("navi.twinOn") + (twinUi.fw ? `（${twinUi.fw}）` : "") : twinUi.st === "wait" ? t("navi.twinWait") : t("navi.twinOff")}
              </div>
              {twinUi.st !== "off" && <div ref={twinLiveRef} className="cb3-twin-live" />}
              {twinUi.cal ? (
                <div className="cb3-twin-cal">{t(twinUi.cal === "tilt" ? "navi.twinCalTilt" : twinUi.cal === "yaw" ? "navi.twinCalYaw" : "navi.twinCalTire")}</div>
              ) : twinUi.done ? (
                <div className="cb3-twin-cal">{t("navi.twinCalDone")}</div>
              ) : null}
              <div className="cb3-twin-row">
                <button type="button" onClick={twinToggle}>{twinUi.st === "off" ? t("navi.twinConnect") : t("navi.twinDisconnect")}</button>
                {twinUi.st === "on" && <button type="button" onClick={() => twinLevel(twinRef.current)}>{t("navi.twinLevel")}</button>}
                {twinUi.st === "on" &&
                  (twinUi.cal ? (
                    <button type="button" className="on" onClick={() => twinCalCancel(twinRef.current)}>{t("navi.strollPickCancel")}</button>
                  ) : (
                    <button type="button" onClick={() => twinCalStart(twinRef.current)}>{t("navi.twinCal")}</button>
                  ))}
              </div>
              <div className="cb3-twin-row">
                <button type="button" className={twinUi.tilt ? "on" : ""} aria-pressed={twinUi.tilt} onClick={() => twinSet(twinRef.current, { tilt: !twinUi.tilt })}>{t("navi.twinTilt")}</button>
                <button type="button" className={twinUi.haptic ? "on" : ""} aria-pressed={twinUi.haptic} onClick={() => twinSet(twinRef.current, { haptic: !twinUi.haptic })}>{t("navi.twinHaptic")}</button>
              </div>
              <div className="cb3-twin-row">
                {/* 1 周で進む距離（押すたびに 1 → 1.6 → 2.5 → 4 m） */}
                <button type="button" onClick={() => twinSet(twinRef.current, { mpt: TWIN_SCALES[(TWIN_SCALES.indexOf(twinUi.mpt) + 1) % TWIN_SCALES.length] })}>{t("navi.twinScale", { m: twinUi.mpt })}</button>
                {/* 向きの感度：基板を回した角度の何倍向くか（押すたびに 0.5 → 1 → 1.5 → 2 → 3） */}
                <button type="button" onClick={() => twinSet(twinRef.current, { yawGain: TWIN_YAW_GAINS[(TWIN_YAW_GAINS.indexOf(twinUi.yawGain) + 1) % TWIN_YAW_GAINS.length] })}>{t("navi.twinYaw", { k: twinUi.yawGain })}</button>
                {/* 壁の固さ（twin_walk のときだけ。やわらかいほど振動しにくい）：押すたびに やわらかい → ふつう → 固い */}
                {twinUi.fw === "twin_walk" && (
                  <button type="button" onClick={() => twinSet(twinRef.current, { wall: TWIN_WALLS[(TWIN_WALLS.indexOf(twinUi.wall) + 1) % TWIN_WALLS.length] })}>
                    {t("navi.twinWallK", { k: t(twinUi.wall === "soft" ? "navi.twinWallSoft" : twinUi.wall === "hard" ? "navi.twinWallHard" : "navi.twinWallMid") })}
                  </button>
                )}
              </div>
              {twinUi.st !== "off" && twinUi.warn === "power" && <div className="cb3-twin-warn">{t("navi.twinNoPower")}</div>}
              {twinUi.st !== "off" && twinUi.oldFw && twinUi.haptic && <div className="cb3-twin-warn">{t("navi.twinOldFw")}</div>}
              <div className="cb3-twin-hint">{twinUi.st !== "off" ? t("navi.twinHelp") : twinUi.err === "lost" ? t("navi.twinLost") : twinUi.err ? t("navi.twinErr") : t("navi.twinNeed")}</div>
            </div>
          )}
          <MapInventory inv={inv} bar={kitOpen} moonScope={walkUi.moonScope} onMoonScope={walkUi.ride ? null : toggleMoonScope} touch={walkUi.touch} menu={invMenu} toast={invToast} walkRef={walkRef} data={data} features={features} accent={accent} onSelect={i => selectSlot(i, true)} onUse={applyItem} onCloseMenu={closeMenu} onBuy={buy} onCharge={charge} onRename={(nm) => updateInv((x) => { x.name = nm; })} />
          {/* スマホ（持っていると右上に小さく、開くと大きく。中はキャンパスナビ）と、目的地の光の柱の上の名前の札 */}
          <MapPhone inv={inv} always={!props.game} kit={kitOpen} open={phoneOpen} guide={guideUi} spots={phoneSpots} walkRef={walkRef} data={data} features={features} guideRef={guideRef} accent={accent} touch={walkUi.touch}
            onPlan={planFrom} onStart={(id) => startGuide(id)} onStop={() => stopGuide(guideUi?.arrived ? null : t("phone.ended"))} onOpen={openPhone} onClose={closePhone} />
          {guideUi && !guideUi.arrived && <div ref={guideTagRef} className="cb3-guide-tag">{guideUi.dest.label}<b>{fmtDist(guideUi.left)}</b></div>}
          {/* バーチャルキャンパス：ほかの人の名前の札と、歩く画面の上に重ねる物（人数・ひとことのボタンなど。呼ぶ側が渡す） */}
          {filmView && !walkUi.ride && <div className="cb3-film-controls">
            <select aria-label={campusPhoto ? "キャンパスの写真撮影地点" : "商店街の撮影地点"} value={filmView} onChange={e=>returnToStreetView(e.target.value)}>
              {campusPhoto ? <PhotoOptions /> : STREET_VIEWS.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
            </select>
            <button type="button" onClick={()=>returnToStreetView(filmView)}>撮影位置に戻る</button>
            <button type="button" aria-pressed={portrait} onClick={()=>setPortrait(v=>!v)}>{portrait?"視野を広げる":"撮影画角"}</button>
          </div>}
          {/* 歩く画面のメニュー（2026-11-25 整理）：持ち物・乗り物・ほかの所へ移る・操作のしかた */}
          {walkMenu && !props.game && <div className="cb3-wmenu-back" onClick={() => setWalkMenu(false)} />}
          {walkMenu && !props.game && (
            <div className="cb3-wmenu" role="menu" aria-label={t("navi.walkMenu")}>
              {inv && <button type="button" role="menuitem" onClick={() => { setKit(!kitOpenRef.current); setWalkMenu(false); }}>{t(kitOpen ? "navi.walkKitHide" : "navi.walkKitShow")}</button>}
              {!walkUi.ride && !walkUi.fly && !walkUi.seated && <button type="button" role="menuitem" onClick={() => { setWalkMenu(false); toggleVehMenu(); }}>{t("veh.menu")}{walkUi.touch ? "" : "（G）"}</button>}
              {!walkUi.ride && inRegion(gps) && <button type="button" role="menuitem" onClick={() => { setWalkMenu(false); teleportTo("gps"); }}>{t("navi.walkToGps")}</button>}
              {!walkUi.ride && walkUi.route && <button type="button" role="menuitem" onClick={() => { setWalkMenu(false); teleportTo("route"); }}>{t("navi.walkToRoute")}</button>}
              {!walkUi.ride && <select aria-label={t("navi.walkToPhoto")} value="" onChange={(e) => { const id = e.target.value; setWalkMenu(false); if (id) returnToStreetView(id); }}><option value="" disabled>{t("navi.walkToPhoto")}</option><PhotoOptions /></select>}
              {!walkUi.ride && <select aria-label={t("navi.walkToStreet")} value="" onChange={(e) => { const id = e.target.value; setWalkMenu(false); if (id) returnToStreetView(id); }}><option value="" disabled>{t("navi.walkToStreet")}</option>{STREET_VIEWS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</select>}
              <WeatherMenu compact value={props.weather} onPick={props.onWeather ? key=>{
                props.onWeather(key);
                setWalkMenu(false);
              }:null}/>
              {!walkUi.ride && !walkUi.auto && !walkUi.moonScope &&
                <StarPicker env={envRef.current} onPick={findStars}/>}
              <button type="button" role="menuitem" onClick={() => { setWalkMenu(false); setWalkUi((u) => ({ ...u, hint:true,help:true })); }}>{t("navi.walkHelp")}</button>
              <button type="button" className="cb3-wmenu-close" onClick={() => setWalkMenu(false)}>{t("navi.walkClose")}</button>
            </div>
          )}
          <div ref={peerTagsRef} className="cb3-peer-tags" />
          {props.walkOverlay || null}
          <div className="cb3-walk-btns">
            {/* 持ち物の「使う」：持ち物を出しているときだけ。スマホは右上の「スマホナビ」で開く（2026-11-25 整理） */}
            {!motoring && inv && kitOpen && inv.slots[inv.sel]?.id !== "phone" && itemUseLabel(inv) && <button type="button" className="cb3-use" onClick={applyItem}>{itemUseLabel(inv)}</button>}
            {walkUi.touch && walkUi.ride === "car" && <button type="button" onClick={() => ring("car")}>{t("veh.horn")}</button>}
            {walkUi.touch && !props.game && <button type="button" className="cb3-jump" onPointerDown={jumpDown} onPointerUp={jumpUp} onPointerCancel={jumpUp}>{walkUi.ride === "bike" ? t("veh.bell") : walkUi.ride === "car" ? t("veh.handbrake") : walkUi.ride === "jet" ? t("veh.pitchUp") : walkUi.ride === "drone" ? t("navi.strollUp") : walkUi.seated ? t("navi.strollStand") : walkUi.fly ? t("navi.strollUp") : t("navi.strollJump")}</button>}
            {walkUi.seated && !walkUi.touch && <button type="button" className="on" onClick={() => { const w = walkRef.current; if (w?.seat) standUp(w); }}>{t("navi.strollStand")}</button>}
            {walkUi.touch && !props.game && (walkUi.fly || walkUi.ride === "drone" || walkUi.ride === "jet") && <button type="button" className="cb3-jump" onPointerDown={downOn} onPointerUp={downOff} onPointerCancel={downOff}>{t(walkUi.ride === "jet" ? "veh.pitchDown" : "navi.strollDown")}</button>}
            {/* 乗り物：出す（メニュー）・降りる／戻す・視点 */}
            {/* 2026-11-25 整理：乗り物・持ち物・ほかの所へ移る・操作のしかたは「メニュー」の中（乗り物は G キーでもすぐ開く） */}
            {!props.game && <button type="button" className={walkMenu ? "on" : ""} aria-haspopup="menu" aria-expanded={walkMenu} onClick={() => setWalkMenu((v) => !v)}>{t("navi.walkMenu")}</button>}
            {walkUi.ride && <button type="button" title={walkUi.touch ? undefined : `${t("veh.view")}（V）`} onClick={toggleVehView}>{t("veh.view")}</button>}
            {walkUi.ride && <button type="button" className="on" title={walkUi.touch ? undefined : "C"} onClick={leaveVehicle}>{t(walkUi.ride === "drone" ? "veh.recall" : walkUi.ride === "jet" ? "veh.returnFlight" : "veh.getOff")}</button>}
            {walkUi.route && !walkUi.ride && <button type="button" className={walkUi.auto ? "on" : ""} aria-pressed={walkUi.auto} onClick={toggleAuto}>{walkUi.auto ? t("navi.strollPause") : t("navi.strollRoute")}</button>}
            {/* 走る・全開：指で触る端末だけ（PC は Shift か W 2回。2026-11-25 整理） */}
            {walkUi.touch && walkUi.ride !== "jet" && <button type="button" className={walkUi.run ? "on" : ""} aria-pressed={walkUi.run} onClick={toggleRun}>{t(walkUi.ride === "car" ? "veh.fullPower" : "navi.strollRun")}</button>}
            <button type="button" className="cb3-walk-exit" onClick={stopWalk}>{t("navi.strollStop")}</button>
          </div>
          {/* 開発の道具（飛ぶ・すり抜け・実物のコントローラー）：右の列から外し、左上の「時間・天気」の下にまとめる（2026-11-25 整理） */}
          {debugTools && !props.game && (
            <div className="cb3-dev">
              {!walkUi.ride && <button type="button" className={walkUi.fly ? "on" : ""} aria-pressed={walkUi.fly} onClick={toggleFly}>{t("navi.strollFly")}</button>}
              {walkUi.fly && <button type="button" className={walkUi.noclip ? "on" : ""} aria-pressed={walkUi.noclip} onClick={toggleNoclip}>{t("navi.strollNoclip")}</button>}
              {twinOk && !walkUi.touch && <button type="button" className={twinUi.open ? "on" : ""} aria-pressed={twinUi.open} onClick={() => setTwinUi((u) => ({ ...u, open: !u.open }))}>{twinUi.st === "on" ? "● " : ""}{t("navi.twin")}</button>}
            </div>
          )}
        </div>
      )}
      {!controlled && <button type="button" className="cb3-look" aria-label={t("navi.look")} title={`${t("navi.look")}：${t(LOOK_LABEL[lookMode])}`} onClick={cycleLook}>
        {LOOK_ICON[lookMode === "auto" ? lookPhase : lookMode]}
        {lookMode === "auto" && <span className="cb3-look-a">A</span>}
      </button>}
      {!controlled && lookToast && <div className="cb3-look-toast">{lookToast === "auto" ? `${t("navi.lookAuto")}（${t(LOOK_LABEL[lookPhase])}）` : t(LOOK_LABEL[lookToast])}</div>}
      <div className="cb3-zoom">
        <button type="button" aria-label={t("pdf.zoomIn")} onClick={() => zoomBy(1)}>+</button>
        <button type="button" aria-label={t("pdf.zoomOut")} onClick={() => zoomBy(-1)}>−</button>
      </div>
      <div className="cb3-attr">© OpenStreetMap contributors · 標高: 国土地理院</div>
    </div>
  );
});
