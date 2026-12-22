// 目の高さで歩いて見る（CampusMap3D の「歩いて見る」）。動きは Minecraft と同じ感じにする：
// 歩く 4.3m/s・ダッシュ 5.6m/s・しゃがむ 1.3m/s（しゃがむとふちから落ちない）、すばやく加速して止まる（空中はゆっくり）、
// ジャンプ（1.25m）と重力、0.6m までの段は歩いて上る・それより高い段は壁（ジャンプで乗れる）、ふちから歩き出すと落ちる。
// 足もと：地面（平地・坂道・階段を焼き込んだ標高）・橋の床・階段の段の上・建物の屋上・くり抜きの床のうち、足より上がりすぎないいちばん高いもの。
// ぶつかり：建物（高さのぶんだけ。通り抜け・くり抜きはくぐれる）・手で足した壁・木の幹・池・街灯の柱・地図の外。橋や階段の横、くり抜きの床のふち
// （手すり）、平地の段差のふち（柵）からは落ちない。どこからでも歩きはじめられるよう、画面で指したところの立てる面も出す（pick）。
// ここは位置・速さ・向きの計算と、目の位置から MapLibre のカメラ（中心・ズーム・中心の標高）を出す計算。DOM も MapLibre も使わない
import { squareGrade } from "./campus3dStreetPavement.js";
import { townBlocks, townTrees, blockRoof } from "./campus3dTown.js";
import { guideway } from "./campus3dGuideway.js";
import { addNorthGarden } from "./campus3dGarden.js";
import { prepareHonkanRoofs, honkanRooftop } from "./campus3dHonkanRoofs.js";
import { terraceRails } from "./campus3dTakiRails.js";
import { bankEdges } from "./campus3dLibraryBankPlan.js";
import { guardPosts, guardSpans } from "./campus3dWestLaneMetal.js";
import { bridgeRails } from "./campus3dWestBridgePlan.js";
import { frontRails } from "./campus3dFrontPlan.js";
import { passageRails } from "./campus3dWestPassagePlan.js";
import { fieldEdges } from "./campus3dWestFieldPlan.js";
import { spiralWalk } from "./campus3dLibrarySpiralPlan.js";
import { hillRailEdges } from "./campus3dLibraryHillPlan.js";
import { entranceRailEdges } from "./campus3dLibraryApproach.js";
import { labEdges } from "./campus3dSouthDistrictPlan.js";
import { steelWalk } from "./campus3dSouthCircleFirePlan.js";
import { exteriorStairWalk } from "./campus3dSouthSevenSteelPlan.js";
import { southSixShell, southSixRoof } from "./campus3dSouthSix.js";
import { labCabinets } from "./campus3dSouthLab.js";
import { projectHall } from "./campus3dMidorigaoka.js";
import { midoriBuildings } from "./campus3dRidgeBuildings.js";
import { northBuildings } from "./campus3dNorthBuildings.js";
import { arenaGuard } from "./campus3dSchool.js";
import { i3PorchPosts, i3Contacts } from "./campus3dIshikawadaiThree.js";
import { cherryBed } from "./campus3dIshikawadaiCherryBed.js";
import { supports } from "./campus3dVergePits.js";
import { braceEdges } from "./campus3dCherryBrace.js";
import { fitsI1, i1Flight, i1Obstacles } from "./campus3dIshikawadaiPlan.js";
import { ishikawadaiNine } from "./campus3dIshikawadaiNine.js";
import { residences } from "./campus3dIshikawadaiResidences.js";
import { familyId, singleId } from "./campus3dIshikawadaiResidencePlan.js";
import { fiveExterior } from "./campus3dIshikawadaiFive.js";
import { eightWalk } from "./campus3dIshikawadaiEightFront.js";
import { eightSteps } from "./campus3dIshikawadaiEightSteps.js";
import { sevenBuilding } from "./campus3dIshikawadaiSeven.js";
import { southLecture } from "./campus3dSouthLecture.js";
import { southFive } from "./campus3dSouthFive.js";
import { internationalHouse } from "./campus3dIshikawadaiHouse.js";
import { labExterior } from "./campus3dIshikawadaiLab.js";
import { exteriorPalette as labPalette } from "./campus3dEntrance.js";
import { eastTwo, upperPorch } from "./campus3dIshikawadaiCourt.js";
import { ishikawadaiRoof } from "./campus3dIshikawadaiRoof.js";
import { ishikawadaiFour } from "./campus3dIshikawadaiFour.js";
import { serviceOne } from "./campus3dIshikawadaiRoad.js";
import { streetShopObstacles } from "./campus3dStreetLayout.js";
import { shoppingStreetSupports, streetRoute } from "./campus3dShoppingStreet.js";
import { porch, porchFittings, porchFootprint } from "./campus3dHonkanPorchPlan.js";
import { BOARD_T, STAIRS_CLEAR, WALL_IN, WALL_T, courtFillBase, basementRegions, buildingOpenings, buildingRoof, buildingSoffit, clearGlassFace, cumulative, densify, edgeOpen, inBasement, isOpenStairs, curbWidth, offsetLine, overLids, panelSlices, pointInRing, prepareBridge, preparePaving, prepareSurveyGround, pavingSubgrade, railGround, signFrame, ringArea, stairsOpening, stripDistance, terraceLid, toLngLat, toXY, vertexShifts, vertexWidths, withAutoOpenStairs } from "./campus3dFeatures.js";
import { carveSurfaces, reachOut, trunkRadius } from "./campus3dMesh.js";
import { sixPorch } from "./campus3dIshikawadaiSix.js";
import { lecturePostFootprints } from "./campus3dLectureArcade.js";
import { restaurantContact } from "./campus3dStationShops.js";
import { shopStairContact } from "./campus3dShopStair.js";
import { courtEight } from "./campus3dHonkanCourt.js";
import { cutFloorRegions, digWalk, floorG0, floorWalk, stairGeom } from "./campus3dInterior.js";
import { AIR_STEP, APEX, BODY, DROP_OFF, PROBE, STEP, TURN, angDiff, angle } from "./campus3dWalkCore.js";
// 体の動きの芯は campus3dWalkCore.js（横浜・湯島の地図と同じもの。2026-11-26）。ここから外へも出す
export { EYE, GRAVITY, JUMP, PITCH, SPEED, SPRINT_FOV, TURN, WALK_FOV, angDiff, stepBody, stepWalkView } from "./campus3dWalkCore.js";

const DEG = Math.PI / 180;
export const ROUTE_SPEED = { walk: 1.4, run: 4.3 }; // ルートを自動で歩くとき（ふつうに歩く速さ・走る）
// カメラから地図の中心（視線の先）まで(m)。MapLibre は近い面を「中心までの距離 ÷ 35 ほど」に置くので、近いほど
// 目の前の壁が切れない（体の半径 BODY より近い面が手前に来ないように）。中心は視線の先の宙か地面の下でよい。ズームはおよそ 22.5
export const VIEW_D = 8;
export const WALK_MAX_ZOOM = 24;
const AUTO_DOOR_H = 2.3; // 平地の面の自動ドアの口の高さ（面の下の端から。campus3dMesh の addFace の板の上の端と同じ）

const ll2xy = ([lat, lng]) => toXY([lng, lat]);
const deckFoot = (d, s) => d.treadAt ? d.treadAt(s) : d.deckAt(s) - (d.step ? STAIRS_CLEAR : 0);

// 升目の索引（campus3dLamps.js と同じ作り）。升目の鍵は数（i, j は ±32768 まで。升目 8 m でも ±260 km）：
// 歩くあいだ毎フレーム何十回も引くので、文字列の鍵を作らない（2026-11-28 スマホのメモリ）
const cellKey = (i, j) => (i + 32768) * 65536 + (j + 32768);
class Grid {
  constructor(cell) {
    this.cell = cell;
    this.m = new Map();
  }

  add(box, item) {
    const c = this.cell;
    for (let i = Math.floor(box[0] / c); i <= Math.floor(box[2] / c); i++) {
      for (let j = Math.floor(box[1] / c); j <= Math.floor(box[3] / c); j++) {
        const k = cellKey(i, j);
        const a = this.m.get(k);
        if (a) a.push(item);
        else this.m.set(k, [item]);
      }
    }
  }

  some(x, y, r, fn) {
    const c = this.cell;
    for (let i = Math.floor((x - r) / c); i <= Math.floor((x + r) / c); i++) {
      for (let j = Math.floor((y - r) / c); j <= Math.floor((y + r) / c); j++) {
        const a = this.m.get(cellKey(i, j));
        if (a && a.some(fn)) return true;
      }
    }
    return false;
  }
}
const boxOf = (pts, pad = 0) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
};
const segDist = (x, y, a, b) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L2 = dx * dx + dy * dy || 1e-9;
  const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / L2));
  // Math.hypot は呼ぶたびに引数の配列を作る（V8）。歩くあいだ壁ごとに毎フレーム呼ぶので平方根で（2026-11-28）
  const ex = x - a[0] - dx * t, ey = y - a[1] - dy * t;
  return Math.sqrt(ex * ex + ey * ey);
};

/**
 * 歩ける世界。data は BASEMAP、features は手で足した構造物、cut は cutPassages の結果（通り抜けで分けた建物）、
 * replaced は replacedBuildings（手で置きかえた地図の建物）、heights は地図の建物の高さ(m)、decks は橋・階段の床
 * （CampusMap3D の bridgesRef：prepareBridge・stairsPath）、posts は街灯の柱の位置 [[x, y]...]、bounds は歩ける範囲
 * [西, 南, 東, 北]（平面の m。地図の端）、groundAt([lng, lat]) は地面の標高。
 * 立体（建物・池）は足もとの形と、その点で埋まっている高さの区間 [[下, 上]...]（下が -Infinity なら地面から）を持つ：
 * 体（足 +0.1m〜足 +1.8m）が区間にかかるところへは入れず、区間の上（屋上・くり抜きの床）には立てる
 * @returns { surfacesAt, floorBelow, blocked, move, freeNear, pick }（x, y は平面の m）
 */
// surfaceAt は足もとの地面（詳細モードで地下の階の下を掘った地面。なければ groundAt）、digs はその掘ったもの（dem.digs）
export function walkWorld({ data, features = [], cut = null, replaced = null, heights = null, decks = [], posts = [], bounds = null, groundAt, surfaceAt = null, digs = [], town = false }) {
  const hallDeck=prepareHonkanRoofs(features);
  const passages=features.filter(f=>f.type==="passage");
  const solids = new Grid(40);
  // 動く床（エスカレーターの段の帯。2026-11-12）：{ ring, box, at(x, y) → { z（足場の標高）, v（[東, 北] m/s） } }
  const belts = [];
  const edges = new Grid(10);
  const ALL = [[-Infinity, Infinity]];
  const inRings = (x, y, rings) => rings.some((r) => pointInRing(x, y, r));
  // At a stair/landing joint the contact surface is the actual nosing. Expanding
  // the landing rim by a body radius would cover the last tread of a short run.
  const stairEnds = new Grid(8);
  for (const d of decks) if (d.flight) {
    const g = d.flight;
    for (const s of [0, g.length]) {
      const a = g.at(s, -d.hw), b = g.at(s, d.hw);
      stairEnds.add(boxOf([a, b], .06), { a, b, z: g.slope(s), riser: g.riser });
    }
  }
  // Use actual nosings at both library stair landings, including the
  // 6–7 cm stringers on the glass stair and the central skew landing.
  for(const f of features)if(f.type==="floor" && f.stairs?.length) {
    for(const s of f.stairs)if(s.journalFlight || s.castFlight || s.coreFlight || s.northFlight || s.southFlight) {
      const z=floorG0(f,groundAt)+f.z;
      if(!Number.isFinite(z))continue;
      const g=stairGeom(s,z);
      for(const u of [0,g.L]) {
        const a=g.P(u,-g.hw-.08),b=g.P(u,g.hw+.08);
        stairEnds.add(boxOf([a,b],.06),{a,b,z:g.zA+(u?g.R:0),riser:g.riser});
      }
    }
  }
  const ground = (x, y) => groundAt(toLngLat([x, y]));
  const terrain = surfaceAt ? (x, y) => surfaceAt(toLngLat([x, y])) : ground;
  const paving = new Grid(10);
  const surveyed = features.filter(f => f.grade).map(preparePaving).filter(Boolean);
  const surveyGround = prepareSurveyGround(surveyed);
  const plates = surveyed.filter(p => !p.f.terrainOnly);
  for (const plate of plates) paving.add(plate.box, plate);
  const plazaGrade=squareGrade(features.find(f=>f.shopfronts?.some(s=>s.shop==="shibata")),groundAt);
  const pavedHeight = (x, y) => {
    let top = null;
    paving.some(x, y, 0, plate => {
      const z = plate.heightAt(x, y);
      if (z != null && (top == null || z > top)) top = z;
      return false;
    });
    return top ?? plazaGrade?.(x,y) ?? null;
  };
  const surface = (x, y) => pavedHeight(x, y) ?? terrain(x, y);
  // 壁：線分 a–b から half m 以内で、高さの区間 spans にかかる体は通れない（stand なら区間の上には立てる：体が少しでもかかる段には
  // 乗れる。柵の上には立たない）。owner はその壁を持つもの（立体のふちなら立体）
  const addEdge = (a, b, half, spans, owner = null, stand = true) => {
    const e = { a, b, half, spans, stand };
    e.owner = owner || e;
    edges.add(boxOf([a, b], half), e);
  };
  // 立体：外の輪と穴（中庭）。spans(x, y) はその点の埋まっている区間。ふちから BODY m も入れない（ふちの区間は少し内側で測る。
  // piece m ごと：場所で区間が変わる手で足した建物は細かく）。stand が false なら区間の上の端は床にも屋根にもしない（池・川の水面の
  // 上の見えない上限。noStand）
  const addSolid = (outer, holes, spans, piece = 2, contact = BODY, stand = true) => {
    if (outer.length < 3) return;
    const hs = holes.filter((h) => h.length > 2);
    const box = boxOf(outer);
    const solid = { outer, holes: hs, box, spans, noStand: !stand };
    solids.add(box, solid);
    const inside = (x, y) => pointInRing(x, y, outer) && !inRings(x, y, hs);
    for (const ring of [outer, ...hs]) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % ring.length];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 1e-6) continue;
        const n = Math.max(1, Math.ceil(L / piece));
        const nx = -(b[1] - a[1]) / L;
        const ny = (b[0] - a[0]) / L;
        for (let k = 0; k < n; k++) {
          const p = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
          const q = [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n];
          const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
          // 立体の側へ少し入ったところの区間
          const pIn = inside(m[0] + nx * 0.05, m[1] + ny * 0.05);
          // ふちの両側とも立体の外（穴が外の輪の外まで出ているところ・穴の中を通る外の輪）：当たりにしない（2026-11-15 本館の正面の入口：
          // 1 階の床の口のふちが、床のない扉の前をふさいでいた）
          if (!pIn && !inside(m[0] - nx * 0.05, m[1] - ny * 0.05)) continue;
          const s = pIn ? [m[0] + nx * 0.05, m[1] + ny * 0.05] : [m[0] - nx * 0.05, m[1] - ny * 0.05];
          const band = spans(s[0], s[1]);
          const meetsFlight = stairEnds.m.size && stairEnds.some(m[0], m[1], .06, lip =>
            segDist(...p, lip.a, lip.b) < .06 && segDist(...q, lip.a, lip.b) < .06 &&
            band.some(([, hi]) => Math.abs(hi - lip.z) <= lip.riser + .01));
          addEdge(p, q, meetsFlight ? .01 : contact, band, solid, stand);
        }
      }
    }
    return solid;
  };
  // 地下の駅（digMode "cut" の地下の階：大岡山駅のホーム・線路の溝・乗り換え通路。2026-11-11）の上の建物は、地面（1 階の床）の
  // UNDER_SLAB m 下から上だけ（下の地下の階を歩ける）。いつも掘る形（帯のない dig：改札の中の床の下）では、くり抜きの床は階の床（floor。
  // エスカレーター・階段の口の穴がある）が作るので、建物の当たりは天井から上だけ
  const UNDER_SLAB = 0.6;
  const cutUnder = features.filter((f) => f.type === "floor" && f.host && f.z < -0.5 && f.digMode === "cut" && f.coords?.length > 2).map((f) => ({ ring: f.coords.map(toXY), holes: [] }));
  const openDigs = features.filter((f) => f.type === "dig" && f.band === false && f.coords?.length > 2).map((f) => ({ ring: f.coords.map(toXY), holes: [] }));
  const cutBox = cutUnder.reduce((b, r) => r.ring.reduce((c, p) => [Math.min(c[0], p[0]), Math.min(c[1], p[1]), Math.max(c[2], p[0]), Math.max(c[3], p[1])], b), [Infinity, Infinity, -Infinity, -Infinity]);
  const overStation = (x, y) => cutUnder.length > 0 && x >= cutBox[0] && x <= cutBox[2] && y >= cutBox[1] && y <= cutBox[3] && inBasement(cutUnder, [x, y]);
  // 地面から上へ立つ細いもの（木の幹・信号機・街灯の柱）の高さの区間：地下の駅の上では地面の少し下から上だけ
  const aboveStation = (p) => {
    if (!overStation(p[0], p[1])) return ALL;
    const g = ground(p[0], p[1]);
    return Number.isFinite(g) ? [[g - UNDER_SLAB, Infinity]] : ALL;
  };
  // 同じ細いものを、地面から height m（見た目の高さ）まで（2026-12-20：上を無限にしていたので、ドローン・ジェットが木や信号機の
  // 上の何もない空で止まっていた）。地面か高さが分からないときだけ今までどおり上は無限
  const postSpans = (p, height) => {
    const g = ground(p[0], p[1]);
    if (!Number.isFinite(g) || !(height > 0)) return aboveStation(p);
    return [[overStation(p[0], p[1]) ? g - UNDER_SLAB : -Infinity, g + height]];
  };
  // 地図の建物：地面から屋上まで（屋上は MapLibre と同じく、輪の点の平均の地面 + 高さ）
  const meanGround = (rings) => {
    let x = 0, y = 0, n = 0;
    rings.forEach((r) => r.forEach((p) => { x += p[0]; y += p[1]; n++; }));
    return ground(x / n, y / n);
  };
  data.buildings.forEach((b, i) => {
    if (replaced?.has(i)) return; // 手で置きかえた建物は、その形で
    const pieces = cut?.pieces?.get(i);
    if (pieces) {
      // 通り抜けで分けた建物：地面から立つ部分（b 0）と、穴の上の部分（穴の天井から屋上。下はくぐれる）
      for (const p of pieces) {
        const rings = p.rings.map((r) => r.map(toXY));
        const g = meanGround(rings);
        if (!Number.isFinite(g)) continue;
        const span = [[p.b ? g + p.b : -Infinity, g + p.h]];
        addSolid(rings[0], rings.slice(1), (x, y) => (overStation(x, y) && !p.b ? [[g - UNDER_SLAB, g + p.h]] : span));
      }
      return;
    }
    const rings = [b.p, ...(b.h || [])].map((r) => r.map(ll2xy));
    const g = meanGround(rings);
    const top = Number.isFinite(g) && heights ? g + heights[i] : Infinity;
    const span = [[-Infinity, top]];
    addSolid(rings[0], rings.slice(1), (x, y) => (overStation(x, y) && Number.isFinite(g) ? [[g - UNDER_SLAB, top]] : span));
  });
  const pool=features.find(f=>f.id==="oky-land-hyotan" && f.kind==="pond");
  // 池・川：入れない。上は岸の地面 + WATER_WALL m まで（2026-12-20：上を無限にしていたので、ドローン・ジェットが池や呑川の上の
  // 何もない空でぶつかっていた）。岸の高さは近い輪の点 2 つと、その点の地面のうち高いもの（川は長いので場所ごと。4 m のます目ごとに
  // 一度だけ求めて同じ区間を返す：歩くあいだ毎フレーム呼ぶ）。上の端には立てない（stand false）。地面が分からなければ今までどおり
  const WATER_WALL = 2;
  const waterSpans = (ring) => {
    const v = ring.map((p) => [p[0], p[1], ground(p[0], p[1])]).filter((p) => Number.isFinite(p[2]));
    if (!v.length) return () => ALL;
    const memo = new Map();
    return (x, y) => {
      const i = Math.round(x / 4), j = Math.round(y / 4), k = i * 100003 + j;
      let s = memo.get(k);
      if (s) return s;
      const cx = i * 4, cy = j * 4;
      let a = Infinity, b = Infinity, za = -Infinity, zb = -Infinity;
      for (const [px, py, pz] of v) {
        const d = (px - cx) ** 2 + (py - cy) ** 2;
        if (d < a) { b = a; zb = za; a = d; za = pz; } else if (d < b) { b = d; zb = pz; }
      }
      const g = ground(cx, cy);
      s = [[-Infinity, Math.max(za, zb, Number.isFinite(g) ? g : -Infinity) + WATER_WALL]];
      memo.set(k, s);
      return s;
    };
  };
  (data.water || []).forEach((w,i) => {
    const ring = i===1 && pool ? pool.coords.map(toXY) : w.map(ll2xy);
    addSolid(ring, [], waterSpans(ring), 2, BODY, false);
  });
  // Routes remain on the road underneath. Only the walking world also
  // needs to see the elevated rail slabs, pillars and tunnel clearances.
  const railDecks=[];
  for(const f of features) if(f.id?.startsWith("oky-rail-")) {
    const d=guideway(f,groundAt,null,0,null,(xy,lo,hi)=>addSolid(xy,[],()=>[[lo,hi]]));
    if(!d||f.surface!=="rail") continue;
    if(!decks.some(b=>b.f?.id===f.id))railDecks.push(d);
    for(let i=1;i<d.xy.length;i++){
      const a=d.xy[i-1],b=d.xy[i],u=b[0]-a[0],v=b[1]-a[1],L=Math.hypot(u,v)||1;
      const w=f.width/(2*L),side=(p,k)=>[p[0]-v*w*k,p[1]+u*w*k];
      addSolid([side(a,1),side(b,1),side(b,-1),side(a,-1)],[],(x,y)=>{
        const t=Math.min(1,Math.max(0,((x-a[0])*u+(y-a[1])*v)/(L*L)));
        const z=d.elev[i-1]+(d.elev[i]-d.elev[i-1])*t;
        return [[z-f.thickness,z]];
      },16);
    }
  }
  if (railDecks.length)decks=[...decks,...railDecks];
  if (town) {
    // Use the same pitched caps as the visible layer and register the trunk,
    // never the extent of a crown, in the existing spatial index.
    for(const b of townBlocks()) {
      const {g,at}=blockRoof(b,ground);
      addSolid(b.xy,[],(x,y)=>[[overStation(x,y)?g-UNDER_SLAB:-Infinity,at(x,y)]],32);
    }
    for(const t of townTrees()) {
      const p=[t.x,t.y],g=ground(t.x,t.y);
      const radius=t.storeCrown==="clipped"?.84:t.storeCrown==="open"?.095:Math.min(.37,t.h*.021);
      if(Number.isFinite(g)) addEdge(p,p,BODY+radius,[[g,g+t.h*.65]],null,false);
    }
  }
  // 壁・柵の足もと：天井のある平地のふたの上では、ふたの上（焼き込んだ地面は下の部屋の床）
  const wallGround = overLids(groundAt, features.filter((f) => f.type === "terrace" && f.ceiling > 0 && !(f.side > 0) && f.coords?.length > 2).map((f) => terraceLid(f, f.coords.map(toXY), f.elev, ground)).filter(Boolean));
  for (let f of features) {
    if(f.id==="i1-stair-e" || f.id==="i1-stair-w")f=i1Flight(f);
    if (f.id?.startsWith("oky-land-")) addNorthGarden(null,null,f,ground,0,null,(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]]));
    if (f.shoppingStreet) {
      for (const { post, radius, dim } of shoppingStreetSupports(streetRoute(f.coords))) {
        const z = ground(...post);
        if (Number.isFinite(z)) addEdge(post, post, BODY + radius, [[z, z + dim[2]]], null, false);
      }
    }
    if (f.type === "building") {
      // 手で足した建物：屋根の高さはその点の屋根（斜めに切った面）。くり抜き・建物を通る通り抜けのところは、床より下と天井より上だけ
      const ring = f.coords.map(toXY);
      if (ring.length < 3) continue;
      const mean = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]);
      const ref = f.groundRef ? toXY(f.groundRef) : mean; // 高さを測る地面の点（描くのと同じ）
      const g0 = ground(ref[0], ref[1]);
      if (!Number.isFinite(g0)) continue;
      if(f.westPiece==="six" || f.westPiece==="clubStair")fieldEdges(f,g0,
        (a,b,lo,hi)=>addEdge(a,b,BODY+.022,[[lo,hi]],null,false));
      if(f.court8){
        courtEight(null,f,g0,(ring,lo,hi,contact=BODY)=>{
          const spans=typeof hi==="function"?(x,y)=>[[lo,hi(x,y)]]:
            typeof lo==="function"?(x,y)=>[[lo(x,y),hi]]:()=>[[lo,hi]];
          if(contact===false){
            // The stone collar is a narrow rim with soil inside. Keep
            // the cap for landings but never snap a passing foot up
            // to the rim while still one body radius outside it.
            for(let j=0;j<ring.length;j++)
              addEdge(ring[j],ring[(j+1)%ring.length],BODY,[[lo,hi]],null,false);
            addSolid(ring,[],spans,.451,0);
          }else addSolid(ring,[],spans,.451,contact);
        });
        continue;
      }
      // The low domed bollards have a round footprint and no flat
      // tread. A standard building top let every normal step mount one.
      if (f.streetFixture==="lanePost" || f.streetFixture==="lanePicket") {
        const radius=f.streetFixture==="lanePost" ? .155 : .0865;
        addEdge(ref,ref,BODY+radius,[[g0-.05,g0+f.height]],null,false);
        continue;
      }
      if (f.shopfronts) streetShopObstacles(f, toXY, (ring, h) => addSolid(ring, [], () => [[g0, g0 + h]]));
      const shell=f.id==="s6-main" ? southSixShell(f,g0) : hallDeck(f);
      if(f.id?.startsWith("i1-")){
        const solid=(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]]);
        if(f.gallery){
          solid(ring,g0+f.base,g0+f.height);
          solid(f.gallery.well,g0-2,g0+3.7);
          continue;
        }
        if(ishikawadaiRoof(null,f,ring,g0,0,solid))continue;
        if(fitsI1(f)){
          i1Obstacles(f,g0,solid);
          if(f.id==="i1-bay")continue; // i1Obstacles supplies the glazing and the inner threshold.
          if(f.id==="i1-base"){
            serviceOne(null,0,{solid,groundAt,wells:f.i1Wells});
            f={...f,panels:null};
          }
        }
      }
      if(f.id==="i3-main")i3Contacts(f,ring,g0,(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]]));
      if(f.id==="i3-canopy-w")for(const {p,r} of i3PorchPosts(f,ring))
        addEdge(p,p,BODY+r,[[g0-.1,g0+f.base]],null,false);
      if(f.id==="i2-lab1" && f.labCourt)labExterior(null,f,ring,g0,labPalette(0),{
        solid:(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]])});
      if(f.id==="se2-main")labCabinets(null,f,ring,g0,0,(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]]));
      if(shell.southSix)southSixRoof(null,shell,ring,g0,0,(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]]));
      if(f.id==="oky-b-m5")projectHall(null,f,ring,g0,null,(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]]));
      if(f.schoolSite==="arena")arenaGuard(null,ring,g0,{hit:(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]],.116,.128)});
      if(f.northSite)northBuildings(null,f,ring,g0,null,{hit:(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]],.13,.138)});
      if(f.ridgeSite)midoriBuildings(null,f,ring,g0,null,{hit:(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]],.13,.138)});
      if(f.fiveDeck||f.streetFixture==="laboratoryEntry"){
        addSolid(ring,[],()=>[[g0+3.36,g0+f.height]]);
        continue;
      }
      if(f.southFive){
        southFive(null,f,0,{solid:(p,lo,hi,contact)=>{
          const grade=typeof hi==="function";
          const z=grade?(x,y)=>[[lo,hi(x,y)]]:()=>[[lo,hi]];
          const toe=grade || hi<=31.924 && lo<30.93;
          addSolid(p,[],z,grade?.15:1.45,contact??(toe?.023:BODY));
        }});
        continue;
      }
      if(f.lectureFront){
        southLecture(null,f,0,{solid:(p,lo,hi,contact)=>typeof hi==="function"
          ?addSolid(p,[],(x,y)=>[[lo,hi(x,y)]],.144,contact)
          // Keep the camera on the street when the body meets a
          // handrail. Foot contact begins at the curb or tile nosing.
          :addSolid(p,[],()=>[[lo,hi]],.48,hi<31.31?.023:BODY)});
        continue;
      }
      if(f.seven && sevenBuilding(null,f,ring,g0,0,{
        solid:(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]]),groundAt}))continue;
      if(f.sevenSteel||f.labSteel||f.oneSteel){
        exteriorStairWalk(g0,addSolid,addEdge,BODY,f);
        continue;
      }
      if(f.circleSteel){
        steelWalk(g0,addSolid,addEdge,BODY,f.steelCut);
        continue;
      }
      if(f.eastFlight){
        eightSteps(null,g0,0,{solid:(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]])});
        continue;
      }
      if(f.elsi && (f.id==="i8-porch" || f.id==="i8-porch-step"))continue;
      if(f.id===familyId || f.id===singleId || f.id==="oky-b-i4" || f.id==="oky-b-i9" || f.id==="oky-b-kokusai" || eastTwo(f,ring) || (f.sixCourt && f.id==="i6-main") ||
          (f.five==="shell" && f.id==="i5-e") || (f.elsi && f.id==="i8-main")){
        const solid=(p,lo,hi,contact)=>typeof hi==="function"
          ? addSolid(p,[],(x,y)=>[[lo,hi(x,y)]],.12,contact)
          : addSolid(p,[],()=>[[lo,hi]]);
        if(f.elsi)eightWalk(g0,solid,f.eastBank);
        else if(f.five)fiveExterior(null,f,ring,g0,0,{solid});
        else if(f.id==="i2-main")upperPorch(null,ring,g0,null,{solid},f.labLink,f.labCourt,f.twoCourt);
        else if(f.sixCourt)sixPorch(null,g0,null,{solid});
        else if(f.id===familyId || f.id===singleId ? residences(null,f,ring,0,{solid})
                               : f.id==="oky-b-i4" ? ishikawadaiFour(null,f,ring,g0,0,{solid,groundAt})
                               : f.id==="oky-b-i9" ? ishikawadaiNine(null,f,ring,g0,0,{solid})
                              : internationalHouse(null,f,ring,0,{solid}))continue;
      }
      if(shell.honRims)honkanRooftop(null,shell,ring,g0,null,0,(p,lo,hi)=>addSolid(p,[],()=>[[lo,hi]]));
      const roofOf = buildingRoof(shell);
      // The steep edge of the I6 glazed hall is only a thin roof pan.
      // A 1.4 m solid below the boards closed the sides of the top floor.
      const roofDepth=f.sixCourt && f.id==="i6-bay-n" ? .164 : roofOf.boards.list.length ? 1.4 : .6;
      const terrace=f.boardStyle==="openFrame" ? terraceRails(f,roofOf.boards,g0) : [];
      for (const {points} of terrace) {
        for (let j=1; j<points.length; j++) {
          const a=points[j-1], b=points[j];
          addEdge(a.p,b.p,BODY+.023,[[Math.min(a.bottom,b.bottom),Math.max(a.top,b.top)]],null,false);
        }
      }
      const hAt = roofOf.hAt;
      const carves = buildingOpenings(f, passages).map((cv) => {
        const cr = cv.fiveHall || cv.southNiche ? cv.coords.map(toXY) : reachOut(cv.coords.map(toXY), ring);
        return { cv, ring: cr, ...carveSurfaces(cr, cv) };
      });
      // 屋根の板のうち、建物の形の外へ張り出しているもの・くり抜き（屋上テラスなど）の上にかかるもの：厚さ BOARD_T の板（上に立てて、下はくぐれる）
      const overCarve = (b) => carves.some((c) => [...b.ring, b.ring.reduce((a, p) => [a[0] + p[0] / b.ring.length, a[1] + p[1] / b.ring.length], [0, 0])].some((p) => pointInRing(p[0], p[1], c.ring)) || c.ring.some((p) => pointInRing(p[0], p[1], b.ring)));
      for (const b of roofOf.boards.list) {
        if (b.ring.every((p) => pointInRing(p[0], p[1], ring)) && !overCarve(b)) continue;
        // On the garden stairs, expanding an overhanging board by a
        // body radius hides adjacent 15 cm risers inside the footprint.
        // The seven low treads need 12 cm for the toe to reach the last
        // one before touching the fence. The upper flight is narrower.
        const gardenStep=f.id==="bmvj4e1wfjq0s" && f.boardStyle==="openFrame" &&
          b.kind==="deck" && b.top<=3.85;
        addSolid(b.ring, [], (x, y) => {
          const z = g0 + b.zAt([x, y]);
          return [[z - BOARD_T, z]];
        },2,gardenStep ? (b.top<=1.08 ? .12 : .055) : BODY);
      }
      // 宙に浮いた建物（base）は、下の面（船底）より上だけ。詳細モードで歩いて見るときの殻（detailShell）は屋根の厚さだけ
      // （中は階の床・壁で歩く。くり抜き＝テラスは床の厚さ）
      const soff = buildingSoffit(f, ring);
      // 殻の屋根の上に別の建物の階の床がのるところ（西5号館：1 階の殻の屋根 33.3 の上に 2 階の床、2 階の殻の屋根 38.3 の上に 3 階の床）は、
      // 殻の屋根の厚さ（0.6m）の当たりをやめて、その階の床（穴は抜ける）にまかせる。階段室の階段で頭が殻の屋根の厚さにぶつかり、上の階へ
      // 上れなかった（2026-11-15、西5号館の階段室）
      const fbox = boxOf(ring);
      const sitOn = f.detailShell ? features.filter((F2) => F2.type === "floor" && F2.host && F2.coords?.length > 2 && !(F2.hosts?.length ? [F2.host, ...F2.hosts] : [F2.host]).includes(f.id)).map((F2) => {
        const g2 = floorG0(F2, groundAt);
        const r2 = F2.coords.map(toXY);
        return Number.isFinite(g2) ? { zb: g2 + F2.z - F2.slab, ring: r2, box: boxOf(r2) } : null;
      }).filter((o) => o && o.box[0] <= fbox[2] && o.box[2] >= fbox[0] && o.box[1] <= fbox[3] && o.box[3] >= fbox[1]) : [];
      const spans = (x, y) => {
        const roof = g0 + hAt([x, y]);
        const c = carves.find((cv) => pointInRing(x, y, cv.ring));
        if (f.detailShell) {
          if (!c) return sitOn.some((o) => Math.abs(o.zb - roof) < 0.1 && pointInRing(x, y, o.ring)) ? [] : [[roof - roofDepth, roof]];
          const fl = g0 + Math.max(0, c.floorAt([x, y]));
          return fl > g0 + 0.3 ? [[fl - 0.35, fl]] : [];
        }
        const under = overStation(x, y);
        if (!c) return [[soff ? g0 + soff.at([x, y]) : under ? g0 - UNDER_SLAB : -Infinity, roof]];
        const fl = g0 + Math.max(0, c.floorAt([x, y]));
        const ce = c.ceilAt ? g0 + c.ceilAt([x, y]) : Infinity;
        // 屋根の板のある建物は、床をそのまま（板の下の暗い面の高さに下げない。描くのと同じ）。地下の駅の上のくり抜きは、掘った形の中なら
        // 床は階の床にまかせる（なし）、ほかは 1 階の床の厚さだけ
        const top0 = roofOf.boards.list.length ? fl : Math.min(fl, roof);
        const out = under && openDigs.length && inBasement(openDigs, [x, y]) ? [] : [[under ? g0 - UNDER_SLAB : -Infinity, top0]];
        if (ce < roof - 0.05) out.push([ce, roof]);
        return out;
      };
      // A half-metre sample at the narrow I5 service door closed one
      // jamb across the centreline where the two shells meet.
      // Keep the 283 mm treads on both sides of the W5 ramp. Expanding
      // an entire tread by BODY would also raise a straight ramp walk.
      const contact = f.libraryPlatform || f.tsubamePlatform || f.westFan!=null || f.shopTread || f.shopLanding ? .023 : BODY;
      const solid = addSolid(ring, [], spans, f.five==="shell" ? .113 : .5, contact);
      if(f.shopEntry)restaurantContact(ring,(outline,h,tread)=>{
        addSolid(outline,[],()=>[[g0-.09,g0+h]],.42,tread?.025:BODY,tread);
      });
      if(f.shopFlight)shopStairContact(ring,(outline,lo,hi)=>{
        addSolid(outline,[],()=>[[g0+lo,g0+hi]],.23,BODY,false);
      });
      if (f.lectureArcade) for (const post of lecturePostFootprints(f)) {
        const span = [[g0 + post.zs[0], g0 + post.zs[1]]];
        addSolid(post.ring, [], () => span);
      }
      if(f.archPorch)for(const it of porchFittings){
        const h=g0+porch.level;
        const span=[[h+(it.kind==="guard"?.247:0),h+it.h]];
        addSolid(porchFootprint(it),[],()=>span);
      }
      // 立った板（V 字の柱など）：板のある高さの区間だけ（厚さの半分と体の半径まで近づけない。上には立たない）
      for (const p of f.panels || []) {
        if (terrace.some(r=>r.panels?.includes(p))) continue;
        // A capsule around the centreline of a metre-deep stone pier
        // protrudes half a metre past each jamb. The first two vertices
        // of these panels are the actual ends of the rectangular foot.
        if(f.archPorch && p.kind==="ashlar" && p.zs[0]<0 && p.zs[1]<0){
          const [a,b]=p.coords.slice(0,2).map(toXY);
          const dx=b[0]-a[0],dy=b[1]-a[1],k=p.thickness/(2*Math.hypot(dx,dy));
          const at=(q,s)=>[q[0]-dy*k*s,q[1]+dx*k*s];
          const stone=[[g0+p.zs[0],g0+f.base]];
          addSolid([at(a,-1),at(b,-1),at(b,1),at(a,1)],[],()=>stone);
          for(const sl of panelSlices(p,.12))for(const [lo,hi] of sl.spans)
            if(lo>0)addEdge(sl.a,sl.b,p.thickness/2+BODY,[[g0+lo,g0+hi]],null,false);
          continue;
        }
        for (const sl of panelSlices(p)) addEdge(sl.a, sl.b, p.thickness / 2 + BODY, sl.spans.map(([lo, hi]) => [g0 + lo, g0 + hi]), null, false);
      }
      // くり抜きの奥の壁（くり抜きのふちのうち建物の中）：くり抜きの外側（建物の中）の区間で、BODY m 手前で止まる
      for (const c of carves) {
        for (let i = 0; i < c.ring.length; i++) {
          const a = c.ring[i];
          const b = c.ring[(i + 1) % c.ring.length];
          const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (L < 1e-6) continue;
          const nx = -(b[1] - a[1]) / L;
          const ny = (b[0] - a[0]) / L;
          const n = Math.max(1, Math.ceil(L / 0.5));
          for (let k = 0; k < n; k++) {
            const p = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
            const q = [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n];
            const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
            if (!pointInRing(m[0], m[1], ring)) continue;
            const o = pointInRing(m[0] + nx * 0.05, m[1] + ny * 0.05, c.ring) ? [m[0] - nx * 0.05, m[1] - ny * 0.05] : [m[0] + nx * 0.05, m[1] + ny * 0.05];
            if (pointInRing(o[0], o[1], ring)) addEdge(p, q, BODY, spans(o[0], o[1]), solid);
          }
        }
      }
      // くり抜きの床のふちの手すり（床が地面より上のとき。描くのと同じ、外の壁の線の上）。跳んでも越えられない 1.5m
      for (const c of carves) {
        if (!c.cv.rail) continue;
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i];
          const b = ring[(i + 1) % ring.length];
          const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
          for (let k = 0; k < n; k++) {
            const p = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
            const q = [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n];
            const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
            if (!pointInRing(m[0], m[1], c.ring)) continue;
            // 屋根のほうが低いところは屋根の上（描くのと同じ。屋根の板のある建物は床のまま）
            const fl = roofOf.boards.list.length ? Math.max(0, c.floorAt(m)) : Math.min(Math.max(0, c.floorAt(m)), hAt(m));
            if (fl <= 0.05) continue;
            addEdge(p, q, BODY, [[g0 + fl, g0 + fl + 1.5]], solid, false);
          }
        }
      }
    } else if (f.type === "floor") {
      // 詳細モードの建物の階：床・壁・ガラス・手すり・家具・階段（campus3dInterior.js）
      floorWalk(f, groundAt, { solid: addSolid, edge: (a, b, half, spans, stand) => addEdge(a, b, half, spans, null, stand), belt: (ring, at) => belts.push({ ring, box: boxOf(ring), at }) }, BODY);
    } else if(f.librarySpiral) {
      spiralWalk(addSolid,(a,b,h,k,r)=>addEdge(a,b,BODY+r,[[h,k]],null,false));
    } else if(f.libraryBank) {
      bankEdges(f.libraryBank,(a,b,z0,z1,r)=>addEdge(a,b,BODY+r,[[z0,z1]],null,false));
    } else if (f.type === "tree") {
      // 木：幹と、実測した低い横枝・支え。葉の下と地下の駅はくぐれる。
      const p = toXY(f.coords[0]);
      addEdge(p, p, trunkRadius(f) + BODY, postSpans(p, f.height), null, false);
      if (f.promenade?.braced) {
        const z=ground(...p);
        if (Number.isFinite(z)) braceEdges(p,z,(a,b,r,low,high)=>addEdge(a,b,BODY+r,[[low,high]],null,false));
      }
      if(f.sapling) {
        const z=ground(...p);
        if(Number.isFinite(z)) for(const [foot,tip] of supports(p,f.stakeSide))
          addEdge(foot,tip,BODY+(f.sapling==="replacement" ? .044 : .033),[[z,z+1.14]],null,false);
      }
      if(f.approachBranch){
        const bed=cherryBed(f,p,ground(...p));
        if(bed)addSolid(bed.ring,[],()=>[[bed.top-.28,bed.top]],2,.016);
      }
    } else if (f.type === "signal") {
      // 信号機：柱だけ（腕と灯の下はくぐれる）
      const p = toXY(f.coords[0]);
      addEdge(p, p, 0.11 + BODY, postSpans(p, f.height + 0.35), null, false); // 柱の上の端（addSignal：g + height + 0.35）
    } else if (f.type === "sign" && f.w5Caution) {
      const fr=signFrame(f);
      const foot=i=>fr.at(f.width/2+i*.372,0,-.108)[0];
      addEdge(foot(-1),foot(1),BODY+.163,[[f.elev-.042,f.elev+.646]],null,false);
    } else if (f.type === "sign" && f.legs > 0) {
      // 立て看板：板の真下（倒した板の奥行きの中ほど）の線。板の上の端まで（柵などに付けた板は、付けたものがふさぐ）
      const g = ground(...toXY(f.coords[0]));
      const fr = signFrame(f);
      const reach = f.courtStand ? (f.courtStand==="bike"?.234:.272) :
        Math.max(f.thickness, f.height * Math.abs(fr.ey[0])) / 2;
      const depth=f.courtStand ? (f.courtStand==="bike"?-.067:-.123) : -f.thickness / 2;
      const [a] = fr.at(0, f.height / 2, depth);
      const [b] = fr.at(f.width, f.height / 2, depth);
      addEdge(a, b, reach + BODY, [[-Infinity, Number.isFinite(g) ? g + f.z + f.height * fr.ey[1] : Infinity]], null, false);
    } else if (f.cafeGarden) {
      // This is a filled bed on the plaza, above a basement. The plant
      // outline itself is the limit. addSolid supplies the walking radius.
      addSolid(f.coords.map(toXY),[],(x,y)=>{
        const ground=wallGround(toLngLat([x,y]));
        return Number.isFinite(ground)?[[ground-UNDER_SLAB,ground+f.height]]:[];
      });
    } else if (f.type === "wall" && f.w5Gabion) {
      // The ends of the timber are square. Extending an entire bench
      // radius past each end used to lift a walker on the next tread.
      const [a,b]=f.coords.map(toXY);
      const k=f.thickness*.5/Math.hypot(b[0]-a[0],b[1]-a[1]);
      const u=(a[1]-b[1])*k,v=(b[0]-a[0])*k;
      const side=(p,d)=>[p[0]+u*d,p[1]+v*d];
      const band=[[f.crest-f.height-.032,f.crest]];
      addSolid([side(a,-1),side(b,-1),side(b,1),side(a,1)],[],()=>band);
    } else if(f.type==="wall" && f.laneGuard) {
      const at=({p,n})=>[p[0]+.052*n[0],p[1]+.052*n[1]];
      guardSpans(guardPosts(f,wallGround,railGround),(a,b)=>{
        addEdge(at(a),at(b),BODY+.103,[[Math.min(a.z,b.z)-.147,Math.max(a.z,b.z)+f.height]],null,false);
      });
    } else if (f.type==="wall" && f.westStairSide) {
      const line=f.coords.map(toXY);
      for(let i=1;i<line.length;i++)
        addEdge(line[i-1],line[i],BODY+f.thickness/2,[[23.5,29.17]],null,false);
    } else if (f.type === "wall" && f.w5Guard) {
      const p=f.coords.map(toXY);
      for(let i=1;i<p.length;i++)
        addEdge(p[i-1],p[i],BODY+f.thickness*.5,[[23.16,f.crest]],null,false);
    } else if (f.type === "wall" && f.kind === "bollards") {
      for (const [j,ll] of f.coords.entries()) {
        const p = toXY(ll), z = f.gateZ?.[j] ?? f.w5Root ?? wallGround(ll);
        if (Number.isFinite(z)) addEdge(p, p, BODY + f.thickness / 2, [[z - 0.04, z + f.height]], null, false);
      }
    } else if (f.type === "wall") {
      // 長い区間は 2m ごとに分ける（足もとの高さ・ふたの上かどうかは、分けた区間のまん中で測る）
      const { pts } = densify(f.coords.map(toXY), 2);
      for (let i = 1; i < pts.length; i++) {
        const mid = [(pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2];
        const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) || 1;
        // ガラスの手すり・rim の柵は描くのと同じ足もと（両わきの高いほうの地面。掘り下げた平地のふちの上に立つものも）。
        // 天井のある平地のふたの上では、ふたの上から（描くときと同じ）
        const nn = [-(pts[i][1] - pts[i - 1][1]) / L, (pts[i][0] - pts[i - 1][0]) / L];
        const footAt = (gnd) => f.groundRef ? gnd(f.groundRef) : (f.kind === "glass" || f.rim ? railGround(gnd, mid, nn) : gnd(toLngLat(mid)));
        const g = footAt(wallGround);
        const t = f.curb ? Math.max(f.thickness || 0.3, curbWidth(f)) : f.thickness || 0.3; // 縁石があればその幅
        // ふたの上に立つ柵（下は部屋の口：くぐれる）と、段の上に立てた柵（base）は、その足もとから上だけ。平地のふちの柵（rim）も
        // 足もとから上だけ（下の段は平地のふちの帯と柵がふさぐ。明かり取りのふちの金網の真下の地下 2 階の自動ドアをくぐれるように。2026-11-09）
        const raised = Number.isFinite(g) && (f.base > 0 || f.rim || g > footAt(groundAt) + 0.3);
        // 地下の駅の上（広場・交差点の柵・ベンチ）は、地面の少し下から上だけ（下のホームを歩ける）
        // 地上の植え込みの下端も地面を基準にする。滝プラザと図書館を結ぶ
        // 地下通路の真上にある生け垣を地下まで続く擁壁として扱わない。
        const surfaceOnly = f.kind === "hedge" || overStation(mid[0], mid[1]);
        const lo = raised ? g + (f.base || 0) - 0.05 : surfaceOnly && Number.isFinite(g) ? g - UNDER_SLAB : -Infinity;
        const top = f.crest ?? (Number.isFinite(g) ? g + (f.base || 0) + (f.height || 1.2) : Infinity);
        addEdge(pts[i - 1], pts[i], t / 2 + BODY, [[lo, top]],null,!f.laneBed);
      }
    }
  }
  // 平地（掘り下げた・盛った地面）のふち：段差が STEP m より大きいところは落ちない・登れない・跳んでも越えない。
  // 垂直に切ったふち（side 0）は描くのと同じ壁（ふちから外へ WALL_T、上は高い側の地面の高さで、上に立てる）と、低い側の面の上の柵。
  // 地面（焼き込んだ標高）の段差は壁の中にあるので、壁の上も床にしないと、上からは見えているふちの手前で落ち、下からは壁にめりこむ。
  // 斜めに切ったふち（side > 0）は、段差のいちばん急なところに柵。坂道・階段・橋が横切るところは、その通り道の幅だけあける
  // 壁なしの階段（平地のふちに沿う階段。地面の標高と同じく withAutoOpenStairs で決める）は、ふちを横切るところだけあける（描くのと同じ edgeOpen）
  const paths = withAutoOpenStairs(features.filter((f) => f.type === "terrace" || ((f.type === "slope" || f.type === "stairs" || f.type === "bridge") && f.coords?.length > 1)));
  labEdges(decks,(a,b,r,span)=>addEdge(a,b,BODY+r,[span],null,false));
  if (paths.some(f=>f.hillStair)) {
    hillRailEdges((a,b,z0,z1,r)=>addEdge(a,b,BODY+r,[[z0,z1]],null,false));
  }
  if (paths.some(f=>f.libraryStair)) {
    entranceRailEdges((a,b,z0,z1)=>addEdge(a,b,BODY+.025,[[z0,z1]],null,false));
  }
  const opens = paths.filter(isOpenStairs).map(stairsOpening);
  for (const f of paths) {
    if(f.longWestStair)passageRails(f,(a,b,l,h)=>addEdge(a,b,BODY+.029,[[l,h]],null,false));
    if (!f.avenueSteps || f.rails?.length!==1 || f.rails[0]!==.5 || f.fences?.length) continue;
    const [a,b]=f.coords.map(toXY);
    addEdge(a,b,BODY+.023,[[30.55,32.68]],null,false);
  }
  const crossFeats = paths.filter((f) => f.type !== "terrace" && !isOpenStairs(f));
  const crossings = crossFeats.map((f) => {
    // 通り道の帯。両端は 2m 延ばす（端がふちの少し手前・先にあっても、壁の外の面まであける。横へは広げない）
    const xy = f.coords.map(toXY);
    const n = xy.length - 1;
    const ext = (p, q) => {
      const L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1;
      return [p[0] + ((p[0] - q[0]) / L) * 2, p[1] + ((p[1] - q[1]) / L) * 2];
    };
    const pts = [ext(xy[0], xy[1]), ...xy, ext(xy[n], xy[n - 1])];
    const hw = vertexWidths(f).map((w) => w / 2);
    const cv = vertexShifts(f);
    return { xy: pts, cum: cumulative(pts), hwv: [hw[0], ...hw, hw[n]], cv: [cv[0], ...cv, cv[n]], box: boxOf(pts, Math.max(...hw.map((h, i) => h + Math.abs(cv[i])))) };
  });
  const inStrip = (list, x, y) => list.some((c) => x >= c.box[0] && x <= c.box[2] && y >= c.box[1] && y <= c.box[3] && stripDistance(c.xy, c.cum, c.hwv, [x, y], c.cv).D <= 0.01);
  // 橋の帯（通り道と同じ）と、床の下の面の高さ：橋の下のふちは、あけずに柵を床の下の面までにする（橋の上は歩けて、下はふちで止まる。
  // 地下の玄関の穴を覆う通路の床など）
  const crossPaths = crossings.filter((_, i) => crossFeats[i].type !== "bridge");
  const bridgeStrips = crossFeats.map((f, i) => {
    if (f.type !== "bridge") return null;
    const pb = prepareBridge(f, groundAt);
    if(pb && f.frontDeck)for(const [a,b] of frontRails()){
      addEdge(a,b,BODY+.055,[[pb.elev[0]-.05,pb.elev[0]+1.22]],null,false);
    }
    if(pb && f.westCrossing)for(const {a,b,z0,z1} of bridgeRails(pb,f)){
      addEdge(a,b,BODY+.048,[[Math.min(z0,z1)-.04,Math.max(z0,z1)+1.12]],null,false);
    }
    // W5. Use the same mitres as the visible guard, including the two
    // sides of the landing. Leave the ends open for level access.
    if(pb && f.railing && f.flatBars)for(const side of [-1,1]){
      const edge=offsetLine(pb.xy,side*(pb.hw-.052));
      for(let j=1;j<edge.length;j++){
        const lo=Math.min(pb.elev[j-1],pb.elev[j]),hi=Math.max(pb.elev[j-1],pb.elev[j]);
        addEdge(edge[j-1],edge[j],BODY+.029,[[lo-.03,hi+1.177]],null,false);
      }
    }
    if (pb?.flight) {
      const g = pb.flight, L = g.length, w = pb.hw;
      addSolid([g.at(0,w), g.at(0,-w), g.at(L,-w), g.at(L,w)], [], (x,y) => {
        const s = g.run(x,y);
        return [[g.bottom(s, g.across(x,y)), g.top(s)]];
      }, g.tread);
      if (f.railing) for (const side of [-1,1]) {
        for (let k = 0; k < f.steps-1; k++) {
          const a = k*g.tread, b = (k+1)*g.tread, h = g.slope(a);
          addEdge(g.at(a,side*(w-.06)), g.at(b,side*(w-.06)), BODY+.025,
            [[h-.04, g.slope(b)+1.06]], null, false);
        }
      }
    }
    return pb ? { ...crossings[i], id: f.id, under: (x, y) => pb.deckAt(stripDistance(pb.xy, pb.cum, pb.hwv, [x, y], pb.cv).s) - f.thickness } : null;
  }).filter(Boolean);
  const underBridge = (x, y) => {
    for (const c of bridgeStrips) if (inStrip([c], x, y)) return { id: c.id, z: c.under(x, y) };
    return null;
  };
  // 坂道・階段の通り道の上か（ふちと階段の端が斜めに合うすき間へ落ちないように、move で使う）
  const inCrossing = (x, y) => inStrip(crossings, x, y) || inStrip(opens, x, y);
  const terraces = features.filter((f) => f.type === "terrace" && f.coords?.length > 2).map((f) => ({ f, ring: f.coords.map(toXY) }));
  // 地下の階（中の見える建物）の形
  const basements = basementRegions(features);
  // 自動ドアの口の判定だけは、掘らない地下の階（digMode "cut"）も地下（附属図書館の入口の穴の自動ドアから地下 1 階へ。2026-11-13）。
  // ほかの判定（盛った平地のふち・天井のある平地の床など）は今までどおり（丘のふちの柵を消さない）
  const basementsDoor = basementRegions(features, { walk: true });
  // 盛り上げた通路のふちが、別の平地に設けた地下のガラス戸を横切ることがある。
  // 地表の落下防止は残し、戸の敷居からまぐさまでだけ通す。
  const terraceDoors = [];
  for (const { f, ring } of terraces) {
    if (!basementsDoor.length || !Number.isFinite(f.elev)) continue;
    (f.faces || []).forEach((fc, i) => {
      if (!fc?.auto || !clearGlassFace(fc)) return;
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const sill = f.elev + (fc.base || 0);
      for (const [start, end] of fc.doors || []) terraceDoors.push({ a: at(start), b: at(end), sill, top: sill + AUTO_DOOR_H });
    });
  }
  // 地面より上の建物の階の床（詳細モード）：平地のふちの外に同じ高さの床があれば、そのふちは段差でない（柵を立てない）。
  // 附属図書館の 2 階の入口のテラスから学習棟の 2 階の床へ（テラスは学習棟の北の面まで。2026-11-13）
  const levelFloors = features
    .filter((f) => f.type === "floor" && f.host && f.z > -0.5 && f.coords?.length > 2)
    .map((f) => {
      const g0 = groundAt(f.groundRef || f.coords[0]);
      return Number.isFinite(g0) ? { ring: f.coords.map(toXY), holes: (f.holes || []).map((h) => h.coords.map(toXY)),
        top: g0 + f.z, under: g0 + f.z - f.slab, aboveTerrace: f.aboveTerrace } : null;
    })
    .filter(Boolean);
  const sameLevelFloor = (p, z) => Math.abs((pavedHeight(...p) ?? Infinity) - z) < 0.35 || levelFloors.some((L) => Math.abs(L.top - z) < 0.35 && pointInRing(p[0], p[1], L.ring) && !L.holes.some((h) => pointInRing(p[0], p[1], h)));
  // 掘らない地下の階（digMode "cut"）の上を通る平地のふちの帯・柵は、その階の天井（上の床の下の面）から上だけ（地面の下の帯が地下の階の
  // 部屋を横切らない。附属図書館 1 階のロビーの下の地面をならした平地のふちが、地下 1 階の入口ホールのゲートをふさいでいた。2026-11-13）
  const cutCeils = features
    .filter((f) => f.type === "floor" && f.digMode === "cut" && f.host && f.z < -0.5 && f.coords?.length > 2)
    .map((f) => {
      const g0 = groundAt(f.groundRef || f.coords[0]);
      return Number.isFinite(g0) ? { ring: f.coords.map(toXY), holes: (f.holes || []).map((h) => h.coords.map(toXY)), ceil: g0 + f.z + f.height - (f.slab || 0.3) } : null;
    })
    .filter(Boolean);
  const cutCeilAt = (p) => { let c = null; for (const L of cutCeils) if (pointInRing(p[0], p[1], L.ring) && !L.holes.some((h) => pointInRing(p[0], p[1], h))) c = c == null ? L.ceil : Math.max(c, L.ceil); return c; };
  const overCut = (spans, p) => { const c = cutCeils.length ? cutCeilAt(p) : null; return c == null ? spans : spans.map(([lo, hi]) => [Math.max(lo, c), hi]).filter(([lo, hi]) => hi > lo); };
  // 天井のある平地（地下の玄関の穴など）：ふたはまわりの地面の続き（上を歩ける。下は天井まであく）。床の下が地下の階なら、床は厚さ 0.3m の
  // 板（描く addCovered と同じ。地下の階を見せるために掘った地面は下の階の床まで下がっているので、この板の上を歩く。2026-11-09）
  const lids = new Map();
  const mouths = []; // 開いた口（壁でない辺）：口の線のまわりのふちの柵は天井から上だけ（口をくぐれる）
  for (const t of terraces) {
    const lid = t.f.ceiling > 0 && !(t.f.side > 0) ? terraceLid(t.f, t.ring, t.f.elev, ground) : null;
    if (!lid) continue;
    lids.set(t.f, lid);
    addSolid(lid.poly, [], () => [[lid.under, lid.top + 0.02]]);
    const fc0 = lid.floor.reduce((s, p) => [s[0] + p[0] / lid.floor.length, s[1] + p[1] / lid.floor.length], [0, 0]);
    if (basements.length && inBasement(basements, fc0)) addSolid(lid.floor, [], () => [[t.f.elev - 0.3, t.f.elev + 0.005]]);
    t.ring.forEach((a, i) => { if (!lid.walls[i]) mouths.push({ a, b: t.ring[(i + 1) % t.ring.length], lid }); });
  }
  // 点が口の線から 0.6m 以内（口の両端のあいだ）なら、その口の平地のふた
  const mouthAt = (x, y) => {
    for (const mo of mouths) {
      const dx = mo.b[0] - mo.a[0];
      const dy = mo.b[1] - mo.a[1];
      const L2 = dx * dx + dy * dy;
      const t = ((x - mo.a[0]) * dx + (y - mo.a[1]) * dy) / L2;
      if (t > 0 && t < 1 && Math.abs((x - mo.a[0]) * dy - (y - mo.a[1]) * dx) / Math.sqrt(L2) < 0.6) return mo.lid;
    }
    return null;
  };
  // ふちの段差を測る地面：ふたの下（掘った帯）は、ふたの上の高さ（描くときと同じ）
  const rimGround = (x, y) => {
    let g = ground(x, y);
    for (const [, L] of lids) if (pointInRing(x, y, L.poly)) g = Math.max(g, L.top);
    return g;
  };
  // 平地のふちから壁の厚さ + 0.5m の内（move で使う）
  const rims = new Grid(10);
  for (const { ring } of terraces) ring.forEach((a, i) => rims.add(boxOf([a, ring[(i + 1) % ring.length]], WALL_T + 0.5), [a, ring[(i + 1) % ring.length]]));
  const nearRim = (x, y) => rims.some(x, y, 0, ([a, b]) => segDist(x, y, a, b) < WALL_T + 0.5);
  // 点 (x, y) に、高さ z と STEP m 以内の階段・橋の床があるか
  const deckFlush = (x, y, z) => decks.some((d) => {
    if (d.box && (x < d.box[0] || x > d.box[2] || y < d.box[1] || y > d.box[3])) return false;
    const r = stripDistance(d.xy, d.cum, d.hwv || d.hw, [x, y], d.cv || 0);
    if (r.D > 0.05) return false;
    const dz = deckFoot(d, r.s);
    return Number.isFinite(dz) && Math.abs(dz - z) <= STEP;
  });
  // 地下の階（中の見える建物。basements）：掘り下げのふちの外がここなら、壁は薄く（WALL_IN）、透明なガラスの面ならガラスの上から上だけ（描くのと同じ）
  for (const f of features) {
    // These catchments are wider than the finished stairs. The solid
    // curb and the guards are in southWells, inset from the raster edge.
    if (f.type !== "terrace" || !(f.coords?.length > 2) || f.i1ServiceCut) continue;
    // A floor spanning a sloping garden edge can be metres above the
    // sampled ground. Keep the drop guard up to the underside of the
    // slab, not through it (south gallery of the anniversary hall).
    const overhead=f.id ? levelFloors.filter(p=>p.aboveTerrace===f.id && Number.isFinite(p.under)) : [];
    const ring = f.coords.map(toXY);
    const N = ring.length;
    const out = ringArea(ring) > 0 ? 1 : -1; // 左回りなら外は辺の右
    const cut = !(f.side > 0);
    // 壁の外の面の線（角は留め継ぎ。描くのと同じ）。outer[i] は ring[i] の外
    const outer = offsetLine([ring[N - 1], ...ring, ring[0], ring[1]], -out * WALL_T).slice(1, -1);
    for (let i = 0; i < N; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % N];
      const oa = outer[i];
      const ob = outer[i + 1];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 1e-6) continue;
      const nx = ((b[1] - a[1]) / L) * out;
      const ny = (-(b[0] - a[0]) / L) * out;
      // 帯の上の点（w 0 ふち〜1 壁の外の面）：ふちの点から外へ直角に。出隅の角の点（t = 0・1）だけ留め継ぎの外の点（描く帯と同じ）。
      // 外の面の線を角の点のあいだで比例で割ると、角のそばでは辺の向きに最大 WALL_T ずれて、坂・階段の通り道があいた帯が外の側で斜めにふさがる。
      // 入隅の留め継ぎの点は辺の先へ出る（1 区間より遠いと四角がねじれる）ので使わない（となりの辺の帯と重なって角はふさがる）
      const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      const convexA = (oa[0] - a[0] - nx * WALL_T) * ux + (oa[1] - a[1] - ny * WALL_T) * uy < -1e-6;
      const convexB = (ob[0] - b[0] - nx * WALL_T) * ux + (ob[1] - b[1] - ny * WALL_T) * uy > 1e-6;
      const at = (t, w = 0) => {
        const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        if (w === 0) return p;
        const q = t <= 1e-9 && convexA ? oa : t >= 1 - 1e-9 && convexB ? ob : [p[0] + nx * WALL_T, p[1] + ny * WALL_T];
        return [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w];
      };
      const n = Math.max(1, Math.ceil(L));
      for (let k = 0; k < n; k++) {
        const m = at((k + 0.5) / n);
        if (!f.ceiling && !f.deckRim && surveyGround?.crossesRim(m[0], m[1], nx, ny)) continue;
        // ふちの内 1.5m 〜 外 1.5m の地面
        const prof = [];
        for (let j = -10; j <= 10; j++) prof.push((lids.size && !lids.has(f) ? rimGround : ground)(m[0] + nx * j * 0.15, m[1] + ny * j * 0.15));
        if (!prof.every(Number.isFinite)) continue;
        const hi = Math.max(...prof);
        if (hi - Math.min(...prof) <= STEP) continue;
        // On the 35 cm return at the north corner of the light court
        // the DEM kernel reaches beyond both ends of the edge. Use the
        // pit elevation to resolve which side is lower.
        const lowIn = f.id==="taki-pit" && hi>f.elev+STEP ||
          prof.slice(0, 10).reduce((x, y) => x + y) < prof.slice(11).reduce((x, y) => x + y);
        // 板の張り出しは辺ごとに異なる。車寄せの石床に突き合わせる辺では 0。
        const rimFraction = cut && !lowIn ? (f.faces?.[i]?.returnDepth ?? f.deckRim?.[i] ?? WALL_T) / WALL_T : 1;
        // 平地のほうが高くても、外が階段の床（踊り場）で高さがそろっていれば、ふちはない（踊り場から入る地下の玄関の穴など）
        if (!lowIn && deckFlush(m[0] + nx * 0.6, m[1] + ny * 0.6, hi)) continue;
        // 外のとなりの平地のほうが高ければ、そちらの壁（描くときと同じ）。ふちを斜めにした平地（side > 0）は壁を立てないので、こちらで。
        // そちらが天井のある平地なら、口の上の壁（まぐさ）：天井から上だけの壁と柵（上の地面からこちらへ落ちない。口はくぐれる）
        const o = [m[0] + nx * (WALL_T + 0.4), m[1] + ny * (WALL_T + 0.4)];
        const over = cut && lowIn ? terraces.find((t) => t.f !== f && !(t.f.side > 0) && pointInRing(o[0], o[1], t.ring)) : null;
        if (over) {
          const lid = lids.get(over.f);
          if (lid) {
            addSolid([at(k / n), at((k + 1) / n), at((k + 1) / n, 1), at(k / n, 1)], [], () => [[lid.under, lid.top + 0.05]]);
            addEdge(at(k / n), at((k + 1) / n), BODY + 0.05, [[lid.under, lid.top + 3]], null, false);
          }
          continue;
        }
        let w = 0.5; // 柵の位置（0 ふち〜1 壁の外の面）
        if (!cut) {
          // 段差のいちばん急なところ
          let steep = -1;
          for (let j = 0; j + 1 < prof.length; j++) {
            const d = Math.abs(prof[j + 1] - prof[j]);
            if (d > steep) { steep = d; w = ((j + 0.5 - 10) * 0.15) / WALL_T; }
          }
        } else w = lowIn ? 0 : rimFraction;
        const base = courtFillBase(f);
        const top = [[base, f.deckRim && !lowIn ? (f.elev ?? hi) : hi + 0.05]];
        // 外（壁の帯の側）が地下の階：帯は WALL_IN の薄い壁。透明なガラスの面なら、帯はガラスの上の端から上だけ（ガラスの線は下の柵で止まる）
        const inB = cut && lowIn && basements.length > 0 && inBasement(basements, [m[0] + nx * 0.6, m[1] + ny * 0.6]);
        const fcA = f.faces?.[i];
        const inBDoor = inB || (cut && lowIn && !!(fcA?.auto && fcA.doors?.length) && basementsDoor.length > 0 && inBasement(basementsDoor, [m[0] + nx * 0.6, m[1] + ny * 0.6]));
        const wB = inBDoor ? WALL_IN / WALL_T : rimFraction;
        const fcI = f.faces?.[i];
        const bandTop = inB && clearGlassFace(fcI) ? [[Math.min(...prof) + fcI.glass, hi + 0.05]] : top;
        // ふちに沿って地面が下がっていくところで、走って跳んでも越えない高さ。天井のある平地のふちは天井まで（上のふたを歩ける）
        const rail = lids.has(f) ? [[base, lids.get(f).under]] : [[base, hi + 3]];
        // 自動ドア（面の auto の扉の口）：外が地下の階なら、口のところの帯と柵は扉の上から上だけ（くぐって地下の階へ入る。2026-11-09）
        const doorTop = inBDoor && fcI?.auto && fcI.doors?.length ? Math.min(...prof) + (fcI.base || 0) + AUTO_DOOR_H : null;
        const inDoor = (t) => doorTop != null && fcI.doors.some(([d0, d1]) => t >= d0 && t <= d1);
        // 0.1m ずつ見て、坂道・階段の通り道でないところだけ（坂道・壁のある階段は壁の厚さのまん中で、壁なしの階段はふちの上で見る）
        const t0 = k / n;
        const t1 = (k + 1) / n;
        const sub = Math.max(1, Math.round(L / n / 0.1));
        const dir = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        // 柵の区間：{ ra, rb（始まり・終わり）, key（橋・口のどれの下か）, cap（橋の床の下の面のいちばん低いところ）, mouth（天井のある平地の口のふた）,
        //   door（自動ドアの口） }
        let run = null;
        const flush = () => {
          if (!run) return;
          const { ra, rb, cap, mouth, door } = run;
          if (door) {
            if (cut && rb - ra > 1e-6 && bandTop[0][1] > doorTop) addSolid([at(ra), at(rb), at(rb, wB), at(ra, wB)], [], () => [[Math.max(doorTop, bandTop[0][0]), bandTop[0][1]]]);
            if (rail[0][1] > doorTop) addEdge(at(ra, w), at(rb, w), BODY + 0.05, [[doorTop, rail[0][1]]], null, false);
          } else if (mouth) {
            // 天井のある平地の口：柵と壁の上の面は、天井から上だけ（下はくぐれる）
            if (cut && rb - ra > 1e-6 && hi + 0.05 > mouth.under) addSolid([at(ra), at(rb), at(rb, 1), at(ra, 1)], [], () => [[mouth.under, hi + 0.05]]);
            addEdge(at(ra, w), at(rb, w), BODY + 0.05, [[mouth.under, Math.max(rail[0][1], mouth.top + 3)]], null, false);
          } else {
            const pc = at((ra + rb) / 2, rimFraction / 2);
            if (cut && wB > 0 && rb - ra > 1e-6) { const bt = overCut(bandTop, pc); if (bt.length) addSolid([at(ra), at(rb), at(rb, wB), at(ra, wB)], [], () => bt); }
            // 斜めに切ったふち（side > 0）の柵が地下の階の中に立つときは立てない（となりの掘り下げのふちの段差を拾ったもの。地下の階の中では
            // 見えない壁になり、上の広場は地下の上のふたが受ける。明かり取りのまわりの通路 taki-walk のふちが内部大階段の中にあった）
            const inner = !cut && basements.length > 0 && inBasement(basements, at((ra + rb) / 2, w));
            // ふちの外（帯の側 0.6m）か柵の立つところのすぐ外に、同じ高さの建物の階の床があれば、柵を立てない（そこは床の続き。斜めのふち
            // side > 0 は柵が斜面のいちばん急なところに立つ：緑の丘の上のふちの柵が学習棟の 2 階の床の中に立っていた）
            const qm = at((ra + rb) / 2, 0), gm = at((ra + rb) / 2, w);
            const level = (levelFloors.length || paving.m.size) && [0.6, 1.0, 1.5].map((d) => [qm[0] + nx * d, qm[1] + ny * d]).concat([[gm[0] + nx * 0.3, gm[1] + ny * 0.3], gm, [gm[0] - nx * 0.3, gm[1] - ny * 0.3]]).some((p) => sameLevelFloor(p, hi));
            if (!inner && !level) {
              let spans = overCut(cap == null ? rail : [[base, Math.min(cap, rail[0][1])]], pc);
              if (run.underDoor) {
                const { sill, top } = run.underDoor;
                spans = spans.flatMap(([lo, hi]) => [[lo, Math.min(hi, sill)], [Math.max(lo, top), hi]].filter(([a, b]) => a < b));
              }
              if (spans.length) addEdge(at(ra, w), at(rb, w), BODY + 0.05, spans, null, false);
            }
          }
          run = null;
        };
        for (let j = 0; j <= sub; j++) {
          const t = t0 + ((t1 - t0) * j) / sub;
          const c = at(t, 0.5);
          const open = inStrip(crossPaths, c[0], c[1]) || (opens.length > 0 && edgeOpen(opens, at(t), dir));
          const rp = at(t, w);
          let br = open ? null : underBridge(c[0], c[1]);
          if(!open && !cut)for(const slab of overhead){
            if(slab.top<=hi || slab.under>=rail[0][1] || (br && br.z<=slab.under))continue;
            if(pointInRing(rp[0],rp[1],slab.ring) && !inRings(rp[0],rp[1],slab.holes))
              br={id:slab,z:slab.under};
          }
          const mouth = open || !mouths.length ? null : mouthAt(rp[0], rp[1]);
          const door = !open && !mouth && inDoor(t);
          const underDoor = !cut && !open && terraceDoors.find(d => hi > d.top && segDist(rp[0], rp[1], d.a, d.b) < BODY + 0.05);
          const key = mouth ? "mouth" : door ? "door" : underDoor || br?.id || "";
          if (open || (run && run.key !== key)) flush();
          if (!open) {
            if (run) {
              run.rb = t;
              if (br) run.cap = Math.min(run.cap, br.z);
            } else run = { ra: t, rb: t, key, cap: br ? br.z : null, mouth, door, underDoor };
          }
          if (j === sub) flush();
        }
      }
    }
  }
  // 街灯の柱（太さ 0.24m）：点の辺として
  for (const p of posts) addEdge(p, p, 0.12 + BODY, postSpans(p, 10)); // 自動の道路灯（高さ 9 m）
  // 詳細モードで地下の階の下を掘ったふちの帯（上は掘る前の地面）。掘らない地下の階（digMode "cut"）の側は、帯をその床から PASS_CLEAR m
  // より上だけに（下は通れる口、上は地面のまま歩ける。Taki の地下 1 階から附属図書館の地下 1 階への連絡通路。2026-11-13：前は帯をまるごと
  // 省いたので、掘った地面のにじみの上に地面がなく、通路の上の植え込みのそばで歩く人が落ちた）。見た目の帯（campus3dMesh）も同じ形
  const cutDigs = cutFloorRegions(features, groundAt);
  const digGround = pavingSubgrade(plates, groundAt);
  for (const d of digs) digWalk(d, digs, digGround, { solid: addSolid }, cutDigs);

  // 体（足 z の 0.1m 上〜1.8m 上）が区間にかかるか
  // （区間を分割代入・コールバックで読まない：歩くあいだ毎フレーム何百回も呼ぶ。2026-11-28 スマホのメモリ）
  const hits = (spans, z) => {
    for (let i = 0; i < spans.length; i++) if (spans[i][0] < z + 1.8 && spans[i][1] > z + 0.1) return true;
    return false;
  };
  const outOfBounds = (x, y) => !!bounds && (x < bounds[0] || y < bounds[1] || x > bounds[2] || y > bounds[3]);
  const solidAt = (x, y, fn) => solids.some(x, y, 0, (s) => x >= s.box[0] && x <= s.box[2] && y >= s.box[1] && y <= s.box[3] && pointInRing(x, y, s.outer) && !inRings(x, y, s.holes) && fn(s));
  // 動く壁（エレベーターの閉まった扉など。setDyn で渡す。点と足の高さ → ふさぐか）
  let dyn = null;
  const blocked = (x, y, z) => outOfBounds(x, y) || solidAt(x, y, (s) => hits(s.spans(x, y), z)) || edges.some(x, y, 0, (e) => segDist(x, y, e.a, e.b) < e.half && hits(e.spans, z)) || (dyn !== null && dyn(x, y, z));
  // 体の高さのかわりに、高さの区間 [lo, hi]（標高）で（乗り物・ドローンの体。campus3dVehicles。2026-11-17）
  const spanHits = (spans, lo, hi) => {
    for (let i = 0; i < spans.length; i++) if (spans[i][0] < hi && spans[i][1] > lo) return true;
    return false;
  };
  const blockedSpan = (x, y, lo, hi) => outOfBounds(x, y) || solidAt(x, y, (s) => spanHits(s.spans(x, y), lo, hi)) || edges.some(x, y, 0, (e) => segDist(x, y, e.a, e.b) < e.half && spanHits(e.spans, lo, hi)) || (dyn !== null && dyn(x, y, lo - 0.1));
  // ぶつかっているもの（立体・壁の owner。地図の外は bounds）
  const blockers = (x, y, z) => {
    const out = outOfBounds(x, y) ? [bounds] : [];
    solidAt(x, y, (s) => {
      if (hits(s.spans(x, y), z)) out.push(s);
      return false;
    });
    edges.some(x, y, 0, (e) => {
      if (segDist(x, y, e.a, e.b) < e.half && hits(e.spans, z)) out.push(e.owner);
      return false;
    });
    return out;
  };

  // 動く床（エレベーターのかごの床など。setDynFloor で渡す。点 → 足場の標高の並び）
  let dynFloor = null;
  // その点の足場：{ z, deck }（地面・橋や階段の床・建物の屋上やくり抜きの床。deck は橋・階段の床のときその床）
  const surfacesAt = (x, y) => {
    const g = surface(x, y);
    const out = Number.isFinite(g) ? [{ z: g, deck: null }] : [];
    if (dynFloor !== null) for (const z of dynFloor(x, y)) out.push({ z, deck: null });
    for (const d of decks) {
      if (d.box && (x < d.box[0] || x > d.box[2] || y < d.box[1] || y > d.box[3])) continue;
      const r = stripDistance(d.xy, d.cum, d.hwv || d.hw, [x, y], d.cv || 0);
      if (r.D > 0.05) continue;
      const z = deckFoot(d, r.s);
      if (Number.isFinite(z)) out.push({ z, deck: d });
    }
    solidAt(x, y, (s) => {
      if (s.noStand) return false; // 池・川の上の見えない上限には立たない
      for (const [, hi] of s.spans(x, y)) if (Number.isFinite(hi)) out.push({ z: hi, deck: null });
      return false;
    });
    // 体がかかっている段（立体のふち・平地の壁・低い壁）の上：Minecraft と同じく、体の端が乗っていれば立てる
    edges.some(x, y, 0, (e) => {
      if (e.stand && segDist(x, y, e.a, e.b) < e.half) for (const [, hi] of e.spans) if (Number.isFinite(hi)) out.push({ z: hi, deck: null });
      return false;
    });
    return out;
  };
  // 高さ ref より低い（同じ）足場のうち、いちばん高いもの（なければ null）
  const floorBelow = (x, y, ref) => {
    let best = null;
    for (const s of surfacesAt(x, y)) if (s.z <= ref && (!best || s.z > best.z)) best = s;
    return best;
  };
  // 橋・階段の床の端の近く（そこからは降りられる。ほかの横は手すり・壁）
  const nearEnds = (d, x, y) => {
    const n = d.xy.length - 1;
    const hw = (i) => (Array.isArray(d.hwv) ? d.hwv[i] : d.hw) || 1;
    return Math.hypot(x - d.xy[0][0], y - d.xy[0][1]) <= hw(0) + 1 || Math.hypot(x - d.xy[n][0], y - d.xy[n][1]) <= hw(n) + 1;
  };

  // (x0, y0)・足の高さ z0 から (x0 + dx, y0 + dy) へ。ぶつかったら壁に沿ってすべる（壁の向き → 東西だけ → 南北だけ）。
  // onGround：地面にいれば段を STEP m まで上る。sneak：ふちから落ちない。deck：いま乗っている床（その横からは落ちない）
  // @returns { x, y, floor（足場 { z, deck }）, hit（ぶつかった） }
  const move = (x0, y0, z0, dx, dy, { onGround = true, sneak = false, deck = null } = {}) => {
    const step = onGround ? STEP : AIR_STEP;
    // 建物の中から始めたとき（壁ぎわに入りこんだとき）は、そのものからは出られる（ほかのもの・柵へは入れない）
    const startBy = blocked(x0, y0, z0) ? blockers(x0, y0, z0) : null;
    const deckZ = deck?.xy && !onGround ? surfacesAt(x0, y0).find((s) => s.deck === deck)?.z : null; // 跳んでいるときの、下の床の高さ
    const test = (nx, ny) => {
      const f = floorBelow(nx, ny, z0 + step);
      if (!f) return null; // 足場が高すぎる（壁）か、地面のないところ
      // 動いたあとの足の高さ（地面にいれば段に沿う。ふちの先なら今の高さのまま落ちはじめる）
      const zn = onGround && f.z >= z0 - STEP ? f.z : z0;
      if (startBy ? blockers(nx, ny, zn).some((o) => !startBy.includes(o)) : blocked(nx, ny, zn)) return null;
      const d = Math.hypot(nx - x0, ny - y0);
      if (d > 1e-6) {
        const ux = (nx - x0) / d;
        const uy = (ny - y0) / d;
        // 少し先が壁なら進まない（なだらかに焼き込んだ平地の壁を、歩いても跳んでも少しずつ登らない）
        if (!floorBelow(x0 + ux * PROBE, y0 + uy * PROBE, z0 + step)) return null;
        // ふち（すぐ先が STEP m より低い）：しゃがんでいれば止まる
        const q = floorBelow(nx + ux * 0.15, ny + uy * 0.15, z0 + step);
        const low = Math.min(f.z, q ? q.z : f.z);
        if (onGround && sneak && z0 - low > STEP) return null;
        // 橋・階段の床の横は手すり・壁で落ちない（跳んでも越えない。空中なら床の高さから測る）。端の近くは降りられる（浅ければ）
        if (deck?.xy && (f.deck !== deck || (q && q.deck !== deck))) {
          const drop = (onGround ? z0 : (deckZ ?? z0)) - low;
          if (drop > STEP && (drop > DROP_OFF || !nearEnds(deck, nx, ny))) return null;
        }
        // 平地のふちの近く・坂道や階段の通り道：柵を通り道のためにあけたところの、ふちと階段の端のすき間へも落ちない（跳んでも）
        if (z0 - low > DROP_OFF + (onGround ? 0 : APEX) && (nearRim(nx, ny) || inCrossing(nx, ny))) return null;
      }
      return { x: nx, y: ny, floor: f };
    };
    const full = test(x0 + dx, y0 + dy);
    if (full) return { ...full, hit: false };
    // いちばん近い壁（辺・柱・角）の近い点から離れる向きに直角な向きへ（辺の途中なら辺に沿って、柱や角なら回りこむ）
    let best = null;
    edges.some(x0, y0, BODY + 0.6, (e) => {
      if (!hits(e.spans, z0)) return false;
      const ax = e.b[0] - e.a[0];
      const ay = e.b[1] - e.a[1];
      const L2 = ax * ax + ay * ay;
      const t = L2 < 1e-9 ? 0 : Math.min(1, Math.max(0, ((x0 - e.a[0]) * ax + (y0 - e.a[1]) * ay) / L2));
      const px = e.a[0] + ax * t;
      const py = e.a[1] + ay * t;
      const dist = Math.hypot(x0 - px, y0 - py);
      if (dist < e.half + 0.3 && (!best || dist - e.half < best.gap)) best = { gap: dist - e.half, px, py, dist };
      return false;
    });
    const tries = [];
    if (best && best.dist > 1e-6) {
      const nx = (x0 - best.px) / best.dist;
      const ny = (y0 - best.py) / best.dist;
      const k = dx * -ny + dy * nx;
      tries.push([-ny * k, nx * k]);
    }
    if (Math.abs(dx) > 1e-9) tries.push([dx, 0]);
    if (Math.abs(dy) > 1e-9) tries.push([0, dy]);
    // 斜めのふち（橋・階段の床の横など、辺のないところ）：45° ずつずらした向きへ
    for (const a of [45, -45, 70, -70]) {
      const c = Math.cos(a * DEG);
      const sn = Math.sin(a * DEG);
      tries.push([(dx * c - dy * sn) * c, (dx * sn + dy * c) * c]);
    }
    for (const [mx, my] of tries) {
      const r = test(x0 + mx, y0 + my);
      if (r) return { ...r, hit: true };
    }
    return { x: x0, y: y0, floor: floorBelow(x0, y0, z0 + step), hit: true };
  };

  // (x, y)・足の高さ z が建物の中・壁ぎわなら、いちばん近い外の点（1m ずつ広げて探す）と、そこの足場の高さ
  const freeNear = (x, y, z, max = 80) => {
    if (!blocked(x, y, z)) return [x, y, z];
    for (let r = 1; r <= max; r++) {
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * 2 * Math.PI;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        const f = floorBelow(px, py, z + STEP);
        const pz = f ? f.z : z;
        if (!blocked(px, py, pz)) return [px, py, pz];
      }
    }
    return [x, y, z];
  };

  // 画面で指したところ：カメラ cam（[x, y, z]）から、指した地面の点 hit（[x, y, z]）へのまっすぐな線で、最初に当たる立てるところ。
  // 建物の上の面（屋上・くり抜きの床）・橋や階段の床ならその上、建物の横の面なら手前の地面、何もなければ指した地面
  // @returns [x, y, z]（足の位置）
  const pick = (cam, hit) => {
    const d = [hit[0] - cam[0], hit[1] - cam[1], hit[2] - cam[2]];
    const L = Math.hypot(...d);
    const n = Math.max(1, Math.ceil(L / 0.25));
    let prev = cam;
    for (let i = 1; i <= n; i++) {
      const p = [cam[0] + (d[0] * i) / n, cam[1] + (d[1] * i) / n, cam[2] + (d[2] * i) / n];
      const pavingZ = pavedHeight(p[0], p[1]);
      if (pavingZ != null && prev[2] >= pavingZ && p[2] <= pavingZ) return [p[0], p[1], pavingZ];
      let inSolid = null;
      solidAt(p[0], p[1], (s) => {
        // 池・川（noStand）は前と同じく上の端のない横の面として（上の見えない上限を選ばない）
        for (const [lo, hi] of s.spans(p[0], p[1])) {
          const top = s.noStand ? Infinity : hi;
          if (p[2] >= lo && p[2] <= top) { inSolid = top; return true; }
        }
        return false;
      });
      if (inSolid != null) {
        if (Number.isFinite(inSolid) && prev[2] >= inSolid - 0.01) return [p[0], p[1], inSolid]; // 上の面
        const f = floorBelow(prev[0], prev[1], prev[2]);
        return [prev[0], prev[1], f ? f.z : prev[2]]; // 横の面：手前の足もと
      }
      for (const s of surfacesAt(p[0], p[1])) if (s.deck && prev[2] >= s.z && p[2] <= s.z) return [p[0], p[1], s.z];
      prev = p;
    }
    const f = floorBelow(hit[0], hit[1], hit[2] + STEP);
    return [hit[0], hit[1], f ? f.z : hit[2]];
  };
  const setDyn = (fn) => {
    dyn = typeof fn === "function" ? fn : null;
  };
  const setDynFloor = (fn) => {
    dynFloor = typeof fn === "function" ? fn : null;
  };
  // その点の屋根（雨・雪をさえぎる面）のいちばん高いところ：立体（建物・ひさし・平地など）の区間の上の端と、橋・階段の床。なければ -Infinity。
  // 雨・雪の粒（campus3dPrecip）はこれより下では描かない。濡れにくい道を探すときにも使える
  const coverAt = (x, y) => {
    let top = -Infinity;
    solidAt(x, y, (s) => {
      if (s.noStand) return false; // 池・川の上の見えない上限は屋根ではない（水面に雨が降る）
      for (const [, hi] of s.spans(x, y)) if (Number.isFinite(hi) && hi > top) top = hi;
      return false;
    });
    for (const d of decks) {
      if (d.box && (x < d.box[0] || x > d.box[2] || y < d.box[1] || y > d.box[3])) continue;
      const r = stripDistance(d.xy, d.cum, d.hwv || d.hw, [x, y], d.cv || 0);
      if (r.D > 0.05) continue;
      const z = d.deckAt(r.s);
      if (Number.isFinite(z) && z > top) top = z;
    }
    return top;
  };
  // 足（x, y・足の高さ z）の下が動く床（エスカレーターの段）なら、その速さ [東, 北] m/s（足が段の面から 0.3m 以内）。なければ null
  const beltAt = (x, y, z) => {
    for (const b of belts) {
      if (x < b.box[0] || x > b.box[2] || y < b.box[1] || y > b.box[3] || !pointInRing(x, y, b.ring)) continue;
      const r = b.at(x, y);
      if (Math.abs(r.z - z) < 0.3) return r.v;
    }
    return null;
  };
  // Follow the floor at an entrance, even when a street and a walkway
  // cross at different elevations. A routeZ is only a hint to select an
  // existing floor. In a different era the walkway may not exist yet.
  const routeFloor = (x,y,hint) => {
    if (Number.isFinite(hint)) {
      const found = floorBelow(x,y,hint+.26);
      if (found && Math.abs(found.z-hint)<.7) return found;
    }
    return floorBelow(x,y,surface(x,y)+.26);
  };
  return { surfacesAt, pavedHeight, floorBelow, routeFloor, blocked, blockedSpan, move, freeNear, pick, setDyn, setDynFloor, coverAt, beltAt };
}

// ── 飛ぶ（Minecraft のクリエイティブ）：重力なし。前後左右は地面と同じ入力、up / down で上下（Space・Shift）、sprint で速く。
// ぶつかる（noclip でなければ）：体（足の 0.1〜1.8m 上）が立体・壁にかかるところへは進まない（軸ごとにすべる）。地面や床が足より
// STEP m 以内で高ければその上へ上がる（低く飛んで坂・段をこえる）、それより高ければ壁。下りて足場に着いたら飛ぶのをやめる（landed）。
// noclip（スペクテイター）：何にもぶつからない（壁・床・地面を抜ける） ──
export const FLY = { speed: 8, sprint: 16, vert: 6 }; // m/s
const FLY_K = 8; // 速さを目標へ寄せる強さ（空中でもきびきび）
export function stepFly(s, input, dt, world, { noclip = false } = {}) {
  const yaw = angle(s.yaw + (input.turn || 0) * TURN * dt);
  let fwd = Math.max(-1, Math.min(1, input.fwd || 0));
  let side = Math.max(-1, Math.min(1, input.side || 0));
  const mag = Math.hypot(fwd, side);
  if (mag > 1) {
    fwd /= mag;
    side /= mag;
  }
  const speed = input.sprint ? FLY.sprint : FLY.speed;
  const b = yaw * DEG;
  const tvx = (Math.sin(b) * fwd + Math.cos(b) * side) * speed;
  const tvy = (Math.cos(b) * fwd - Math.sin(b) * side) * speed;
  const tvz = ((input.up ? 1 : 0) - (input.down ? 1 : 0)) * FLY.vert * (input.sprint ? 2 : 1);
  const k = 1 - Math.exp(-FLY_K * dt);
  let vx = s.vx + (tvx - s.vx) * k;
  let vy = s.vy + (tvy - s.vy) * k;
  let vz = (s.vz || 0) + (tvz - (s.vz || 0)) * k;
  if (mag < 1e-3 && Math.hypot(vx, vy) < 0.02) {
    vx = 0;
    vy = 0;
  }
  if (!input.up && !input.down && Math.abs(vz) < 0.02) vz = 0;
  let { x, y, z } = s;
  let hit = false;
  let landed = false;
  if (noclip) {
    x += vx * dt;
    y += vy * dt;
    z += vz * dt;
  } else {
    // 水平：0.25m ずつ。足もとの段（STEP まで）は上がる、それより高い面・立体・壁は止まって軸ごとにすべる
    const go = (nx, ny) => {
      const f = world.floorBelow(nx, ny, z + STEP);
      const zn = f && f.z > z ? f.z : z;
      if (world.blocked(nx, ny, zn)) return null;
      if (world.surfacesAt(nx, ny).some((q) => q.z > zn + 0.05 && q.z < zn + 1.8)) return null; // 体の高さの地面・床（坂・階段）
      return zn;
    };
    const n = Math.max(1, Math.ceil((Math.hypot(vx, vy) * dt) / 0.25));
    for (let i = 0; i < n; i++) {
      const dx = (vx * dt) / n;
      const dy = (vy * dt) / n;
      let zn = go(x + dx, y + dy);
      if (zn != null) { x += dx; y += dy; z = zn; continue; }
      hit = true;
      if (Math.abs(dx) > 1e-9 && (zn = go(x + dx, y)) != null) { x += dx; z = zn; vy = 0; continue; }
      if (Math.abs(dy) > 1e-9 && (zn = go(x, y + dy)) != null) { y += dy; z = zn; vx = 0; continue; }
      vx = 0;
      vy = 0;
      break;
    }
    // 上下：上は頭がぶつかれば止まる。下は足場に着いたら着地
    const nz = z + vz * dt;
    if (vz > 0) {
      if (world.blocked(x, y, nz)) vz = 0;
      else z = nz;
    } else if (vz < 0) {
      const f = world.floorBelow(x, y, z + 0.01);
      if (f && nz <= f.z) {
        z = f.z;
        vz = 0;
        landed = true;
      } else if (world.blocked(x, y, nz)) vz = 0;
      else z = nz;
    }
  }
  return { ...s, x, y, z, vx, vy, vz, yaw, onGround: landed, deck: null, stepUp: 0, hit, landed };
}

// ルート（[{ lat, lng }...]）を平面の折れ線にして、距離 s の位置と向き（方位、度）を引けるように
export function routePath(latlngs) {
  const xy = latlngs.map((p) => toXY([p.lng, p.lat]));
  const cum = [0];
  for (let i = 1; i < xy.length; i++) cum.push(cum[i - 1] + Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = (s) => {
    const v = Math.min(len, Math.max(0, s));
    let i = 1;
    while (i < xy.length - 1 && cum[i] < v) i++;
    const L = cum[i] - cum[i - 1] || 1;
    const t = (v - cum[i - 1]) / L;
    return [xy[i - 1][0] + (xy[i][0] - xy[i - 1][0]) * t, xy[i - 1][1] + (xy[i][1] - xy[i - 1][1]) * t];
  };
  // s から先 ahead m の点へ向く方位（曲がり角の手前から少しずつ向きを変える）
  const heading = (s, ahead = 5) => {
    const a = at(s);
    const b = at(Math.min(len, s + ahead));
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    if (Math.hypot(dx, dy) < 0.05) return null;
    return angle(Math.atan2(dx, dy) / DEG);
  };
  // 点 (x, y) にいちばん近い、線の上の距離（案内中に、今いるところからルートを歩きはじめる）
  const nearest = (x, y) => {
    let best = Infinity;
    let bs = 0;
    for (let i = 1; i < xy.length; i++) {
      const [ax, ay] = xy[i - 1];
      const dx = xy[i][0] - ax;
      const dy = xy[i][1] - ay;
      const L2 = dx * dx + dy * dy || 1e-9;
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / L2));
      const d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < best) { best = d; bs = cum[i - 1] + t * Math.sqrt(L2); }
    }
    return bs;
  };
  // Continue along the same floor when replaying, resuming or seeking on
  // a route. Using the bare DEM at each point put a walk under bridges.
  // Sample lazily and cache just the height, once per walking world.
  const profiles = new WeakMap();
  const stride = .16;
  const floorAt = (world, distance) => {
    if (!world.routeFloor) return null;
    let heights = profiles.get(world);
    if (!heights) {
      heights = [world.routeFloor(...xy[0],latlngs[0].routeZ)?.z];
      profiles.set(world,heights);
    }
    const s = Math.min(len, Math.max(0, distance));
    const n = Math.floor(s/stride);
    const next = (x,y,z) => {
      if (Number.isFinite(z)) {
        const floor = world.floorBelow(x,y,z+STEP);
        if (floor && floor.z>=z-STEP) return floor;
      }
      return world.routeFloor(x,y);
    };
    while (heights.length<=n) {
      const p = at(heights.length*stride);
      heights.push(next(...p,heights[heights.length-1])?.z);
    }
    return next(...at(s),heights[n]);
  };
  return { xy, cum, len, at, heading, nearest, floorAt };
}

// ルートを自動で歩く 1 フレーム：s を進めて、向きを道の先へなめらかに寄せる（壁・段差では止めない＝案内の線のとおり）
export function stepRoute(s, path, dt, world, { run = false, steer = true } = {}) {
  const along = Math.min(path.len, s.along + (run ? ROUTE_SPEED.run : ROUTE_SPEED.walk) * dt);
  const [x, y] = path.at(along);
  const left = path.len - along;
  let h = path.heading(along);
  let rate = 2.5;
  // Ease toward the opening in the last metres of a side approach.
  // The rate is per metre so the faster preview can finish turning too.
  if (path.finishYaw != null && left < 2.8) {
    const t = Math.min(1,(2.8-left)/1.57);
    h = h == null ? path.finishYaw : h + angDiff(path.finishYaw,h)*t;
    rate = Math.max(rate, (run ? ROUTE_SPEED.run : ROUTE_SPEED.walk)*3.35);
  }
  const yaw = steer && h != null ? angle(s.yaw + angDiff(h, s.yaw) * Math.min(1, dt * rate)) : s.yaw;
  const f = path.floorAt?.(world,along) || world.floorBelow(x, y, s.z + STEP) || world.floorBelow(x, y, Infinity);
  return { ...s, x, y, along, yaw, z: f ? f.z : s.z, deck: f ? f.deck : null, vx: 0, vy: 0, vz: 0, onGround: true, stepUp: f ? f.z - s.z : 0, done: along >= path.len - 0.01 };
}

// MapLibre projects the optical axis on the Mercator plane. The campus
// uses a local engineering grid (110950 m/degree north). Advancing D in
// that grid displaces a north-facing eye by 26 mm at the normal focus,
// more when zoomed. Use the same spherical radius as MercatorCoordinate.
const MAP_RADIUS = 6371008.8;
const WORLD = 2 * Math.PI * MAP_RADIUS;
const mercatorNorth = phi => Math.asinh(Math.tan(phi));
const latitude = north => Math.atan(Math.sinh(north));

export function walkCameraDistance(lat, zoom, height, fov) {
  return .5 * height * WORLD * Math.cos(lat * DEG) / (Math.tan(fov / 2) * 512 * 2 ** zoom);
}

// The return animation ends looking exactly at the ground beneath the
// walker. Its inverse uses the centre latitude, including on a slope.
export function overviewEye({ x, y, z }, yaw, pitch, zoom, height, fov) {
  const [lng, lat] = toLngLat([x, y]);
  const D = walkCameraDistance(lat, zoom, height, fov * DEG);
  const arc = D * Math.sin(pitch * DEG) / (MAP_RADIUS * Math.cos(lat * DEG));
  const phi = latitude(mercatorNorth(lat * DEG) - arc * Math.cos(yaw * DEG));
  const [ex, ey] = toXY([lng - arc * Math.sin(yaw * DEG) / DEG, phi / DEG]);
  return { x: ex, y: ey, z: z + D * Math.cos(pitch * DEG), yaw, pitch, D, fov };
}

/**
 * 目（平面の x, y と標高 z）・方位 yaw・pitch から MapLibre の jumpTo に渡すカメラ。中心は視線の先 D m（宙か地面の下でもよい）。
 * view は { height（地図の高さ px）, fov（縦の画角、ラジアン） }
 */
export function eyeCamera({ x, y, z }, yaw, pitch, view, D = VIEW_D) {
  // MapLibre's tile LOD calculation divides by the vertical eye-to-centre
  // separation. At exactly horizontal the tile under the eye gets 0/0,
  // and the quadtree goes past z25. Keep the optical centre within .002°
  // (less than a tenth of a pixel for an ordinary walking view).
  if (Math.abs(pitch - 90) < .002) pitch = pitch > 90 ? 90.002 : 89.998;
  const p = pitch * DEG;
  const b = yaw * DEG;
  // A telephoto view can exceed MapLibre's zoom limit at the usual 8 m focus
  // distance. Move the map centre along the same ray so the eye stays put.
  const focal = .5 * view.height / Math.tan(view.fov / 2);
  const [lng, lat] = toLngLat([x, y]);
  const phi = lat * DEG, north = mercatorNorth(phi);
  const metresPerPixel = WORLD * Math.cos(phi) / (512 * 2 ** WALK_MAX_ZOOM);
  D = Math.max(D, focal * metresPerPixel * 1.0001);
  const h = D * Math.sin(p) / MAP_RADIUS;
  // The scale belongs to the new centre, not the point below the camera.
  // One refinement also keeps long entry and exit flights aligned.
  const estimate = latitude(north + h * Math.cos(b) / Math.cos(phi));
  const arc = h / Math.cos(estimate);
  const centreLat = latitude(north + arc * Math.cos(b));
  const center = [lng + arc * Math.sin(b) / DEG, centreLat / DEG];
  const zoom = Math.log2(focal * WORLD * Math.cos(centreLat) / (D * 512));
  return { center, elevation: z - D * Math.cos(p), zoom, bearing: yaw, pitch };
}
