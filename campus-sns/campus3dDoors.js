// 自動ドア（2026-11-09、ユーザー「自動ドアにしてほしい」）：buildMesh が集めた扉の口（doors）に、ガラスの引き戸の板（枠とガラス）を
// 開き具合（open：0 閉じ 〜 1 開き）ごとに作る。歩く人が DOOR_TRIGGER m まで近づくと開き、離れると閉じる（CampusMap3D の walkTick が
// stepDoors で開き具合を進め、campus3dLayer の createDoorsLayer が戸板を描く）。室内の開き戸は戸板と同じ位置に歩行の当たりを持つ。
// 扉の口 door：{ a, b（口の両端。平面 m）, z0, z1（板の下・上の標高）, n（壁の外向き [x, y]）, off（板を置く面の、壁の線からの出 m）,
//   kind（"bi" 両引き / "single" 片引き / "swing" ガラスの両開き / "room" 室内の開き戸）, side（あれば、口の両わきの side m ははめ殺しのガラス。
//   板はまん中だけで、開くとはめ殺しの裏（off の側）へ引く） }
import { Mesh } from "./campus3dMesh.js";
import { LECTURE_PANE } from "./campus3dSouthLectureMaterials.js";
import { honkanLeaf } from "./campus3dHonkanLeaf.js";
import { passageLeaf } from "./campus3dHonkanExhibition.js";
import { entranceHinges } from "./campus3dHonkanFoyerPlan.js";
import { porchLeaf } from "./campus3dSouthPorch.js";
import { slidingPrint,foyerLeaf,workshopLeaf,landingLeaf,westLabLeaf,circleWestLeaf } from "./campus3dSouthStoreDoor.js";
import { coopLeaf,serviceLeaf } from "./campus3dSouthCoopLeaf.js";
import { textCells } from "./campus3dSignText.js";
import { lettering } from "./campus3dTakiLetters.js";
import { gatePane, porchPane, southPane } from "./campus3dLibraryGateLeaves.js";
import { stackLeaf } from "./campus3dLibraryExit.js";
import { BODY, SPEED } from "./campus3dWalkCore.js";
import { hallSlider,hallTimber } from "./campus3dHonkanSlider.js";
import { lowerSlide,lowerUtility } from "./campus3dHonkanBasement.js";
import { THREE_PANE } from "./campus3dIshikawadaiThreeMaterials.js";
import { NINE_WEST, HOUSE_SOUTH } from "./campus3dIshikawadaiSouthGlass.js";
import { TWO_EAST, SIX_NORTH, EIGHT_NORTH } from "./campus3dIshikawadaiGlazing.js";
import { curvedLeaves } from "./campus3dIshikawadaiDoor.js";
import { airlockLeaf } from "./campus3dTsubameAirlock.js";
import { storeDoor } from "./campus3dTsubameShop.js";

export const DOOR_TRIGGER = 2.5; // この距離（水平 m）まで近づくと開く
const OPEN_S = 0.6; // 開くのにかかる秒
const CLOSE_S = 1.2; // 閉じるのにかかる秒
const STILE = 0.055; // 板の枠の幅
const LEAF_T = 0.04; // 板の厚さ
const ROOM_PAIR_WIDTH = 1.5;
const ROOM_PAINT = [0.82, 0.83, 0.79, 1], GLAZING_BEAD = [0.40, 0.43, 0.42, 1], LEVER = [0.59, 0.61, 0.60, 1];
export const DOOR_FRAME = [0.74, 0.76, 0.78, 1]; // 枠（アルミ）
const SWING_FRAME = [0.72, 0.69, 0.64, 0.5], PULL = [0.87, 0.86, 0.82, 0.5];
const PATINATED_BRONZE = [.20,.18,.15,.5], BRASS = [.73,.63,.42,.5];
export const DOOR_GLASS = [0.8, 0.88, 0.92, 1]; // ガラス（レイヤーで半透明に重ねる）

// 開き具合を dt 秒すすめる。who（歩く人の足もと { x, y, z }。歩いていなければ null）の近くの扉は開く。動いている扉があれば true
export function stepDoors(doors, open, who, dt) {
  let moving = false;
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  doors.forEach((d, i) => {
    const cx = (d.a[0] + d.b[0]) / 2;
    const cy = (d.a[1] + d.b[1]) / 2;
    // 改札の羽（gate。campus3dInteract）：近づいても開かない。カードをかざした（until まで）あいだと、かざしたあとで通り道の中に人がいるあいだだけ開く
    let minimum=0;
    let near = d.gate
      ? (d.until || 0) > now || (!!who && d.until > 0 && d.until > now - 8000 && Math.hypot(who.x - cx, who.y - cy) < 0.9 && Math.abs(who.z - d.gate.zf) < 0.8)
      : !!who && Math.hypot(who.x - cx, who.y - cy) < DOOR_TRIGGER && who.z > d.z0 - 1.5 && who.z < d.z1;
    // At the cross passage the pair stays closed when people walk
    // along the corridor. Hold it open across the whole approach.
    if(near && d.motif==="honkanScreen"){
      const along=(who.x-cx)*d.n[1]-(who.y-cy)*d.n[0];
      const depth=(who.x-cx)*d.n[0]+(who.y-cy)*d.n[1]-d.off;
      near=Math.abs(along)<1.18 && Math.abs(depth)<(open[i]>.001?2.17:1.82);
    }
    // The 2F terrace leaf is still closed from the middle of the mat.
    // Keep it shut while somebody reads at the last window seat.
    if(near && d.motif==="libraryTerrace"){
      const along=(who.x-cx)*d.n[1]-(who.y-cy)*d.n[0];
      const distance=(who.x-cx)*d.n[0]+(who.y-cy)*d.n[1];
      near=Math.abs(along)<.732 && Math.abs(distance)<(open[i]>.001?1.63:.928);
    }
    if(near && (d.motif==="circleWest" || d.motif==="honkanB1Slide")){
      // Like the hand-opened doors on the other side of the store,
      // approach within reach before the leaf slides into its pocket.
      const along=(who.x-cx)*d.n[1]-(who.y-cy)*d.n[0];
      const depth=(who.x-cx)*d.n[0]+(who.y-cy)*d.n[1];
      near=Math.abs(along)<(open[i]>.001?1.09:.725) && Math.abs(depth)<(open[i]>.001?1.417:.958);
    }
    if(near && d.motif==="s2Entrance"){
      const along=(who.x-cx)*d.n[1]-(who.y-cy)*d.n[0];
      const depth=(who.x-cx)*d.n[0]+(who.y-cy)*d.n[1];
      near=Math.abs(along)<.87 && Math.abs(depth)<(open[i]>.001?1.65:1.064);
    }
    if(near && d.motif==="workshop"){
      const along=(who.x-cx)*d.n[1]-(who.y-cy)*d.n[0];
      const depth=(who.x-cx)*d.n[0]+(who.y-cy)*d.n[1];
      near=Math.abs(along)<.938 && Math.abs(depth)<(open[i]>.001?2.095:1.566);
    }
    if(near && d.motif==="w5Airlock"){
      // The second leaf is still closed as the first opens (1078,
      // 136.067 s). Walking along the deck must not open both leaves.
      const along=(who.x-cx)*d.n[1]-(who.y-cy)*d.n[0];
      const distance=(who.x-cx)*d.n[0]+(who.y-cy)*d.n[1];
      near=Math.abs(along)<.71 && Math.abs(distance)<(open[i]>.001?1.56:1.125);
    }
    if(near && d.motif==="w5Shop"){
      const along=(who.x-cx)*d.n[1]-(who.y-cy)*d.n[0];
      near=Math.abs(along)<(open[i]>.001?1.32:.911);
    }
    if(near && d.motif==="w5Access"){
      const along=(who.x-cx)*d.n[1]-(who.y-cy)*d.n[0];
      near=Math.abs(along)<.63 && Math.hypot(who.x-cx,who.y-cy)<(open[i]>.001?1.43:1.01);
    }
    if (near && (d.motif==="wellPair" || d.motif==="wellFirst")) {
      // Don't open the neighbouring pair at the same time.
      near = Math.abs((who.x-cx)*d.n[1]-(who.y-cy)*d.n[0])<1.015;
    }
    if (near && d.kind === "room") {
      const along = (who.x - cx) * d.n[1] - (who.y - cy) * d.n[0];
      near = Math.abs(along) < d.width / 2 + .30;
      if(d.motif==="coopPair"||d.motif==="circleService"){
        const depth=(who.x-cx)*d.n[0]+(who.y-cy)*d.n[1];
        const moving=open[i]>.001;
        near=Math.abs(along)<(moving?1.03:.777) && depth>-(moving?1.69:1.13) && depth<(moving?1.995:1.671);
      }
      // B66, IMG_1381 421.45 and 451.78 s. The north leaf is held
      // open. Only swing the noticeboard leaf when using its own lane.
      if(near && (d.hardware==="stackExit" || d.hardware==="stackHatch" || d.hardware==="stackPassage")){
        const depth=(who.x-cx)*d.n[0]+(who.y-cy)*d.n[1];
        // The escape leaf stays shut on the entrance walk. Approach
        // from the stair to release it, and keep it clear when leaving.
        const active=open[i]>.01;
        near=Math.abs(along)<(active?.743:.561) && Math.abs(depth)<(active?1.621:1.114);
        if(d.hardware==="stackHatch" && !active)near=near && depth>.012;
        if(d.hardware==="stackPassage"){
          const range=depth<0?2.46:1.73;
          near=Math.abs(along)<(active?.741:.518) && Math.abs(depth)<(active?2.49:range);
          // A walker coming from the library meets the tip of the leaf
          // almost a metre before the threshold. Keep the ordinary swing
          // at low speed. Clear the swept area before the next step even
          // at the 100 ms maximum interval used by walkTick.
          if(near && dt>0){
            const clear=BODY+LEAF_T/2+(depth<0?d.width:0);
            const ahead=Math.abs(depth)-SPEED.sprint*Math.min(.1,dt);
            minimum=Math.max(0,Math.min(1,(range-ahead)/(range-clear)));
          }
        }
        if(d.hardware==="stackExit" && !active && depth<0)near=near && depth>-.848;
      }
      if(near && d.hardware==="diningEntrance")near=along<(open[i]>.01?.345:.038);
      if(near && (d.hardware==="honkanStairDoor" || d.hardware==="honkanWestService")){
        const depth=(who.x-cx)*d.n[0]+(who.y-cy)*d.n[1];
        near=Math.abs(depth)<(open[i]>.001?1.83:1.477);
      }
      if(near && d.hardware==="w5ShopEnd"){
        // Looking along the drinks aisle (250.733) or passing the end
        // rack (255.567) doesn't open the door. The hinge swings out.
        const depth=(who.x-cx)*d.n[0]+(who.y-cy)*d.n[1];
        near=Math.abs(along)<.526 && depth>-(open[i]>.01?1.357:.791);
      }
      // IMG_1380 153–177 and IMG_1381 858–863: stay closed when
      // passing successive offices. Allow a little extra distance on
      // the way out so that a step back does not reverse the hinge.
      if(near && (d.hardware==="honkanHallDoor" || d.hardware==="honkanOfficeDoor" || d.hardware==="honkanBasementDoor" ||
          d.hardware==="honkanB1Cabinet" || d.hardware==="honkanSideEast" || d.hardware==="honkanSideWest" ||
          d.hardware==="honkanLiftPair" || d.hardware==="honkanTimber" || d.hardware==="honkanFrost")){
        const distance=Math.abs((who.x-cx)*d.n[0]+(who.y-cy)*d.n[1]);
        near=distance<(open[i]>.001?1.125:1.01);
      }
      // Don't swing open every room in a narrow passage when walking
      // down its centre. Step up to the chosen threshold to open it.
      if(near && (d.hardware==="plazaGlass" || d.hardware==="plazaService" || d.hardware==="libraryLouver" || d.hardware==="studyRoom")){
        near = Math.abs((who.x-cx)*d.n[0]+(who.y-cy)*d.n[1])<.814;
      }
    }
    const target = near ? 1 : 0;
    const v = open[i] || 0;
    // IC 改札は入出場の両方で、かざした人から遠ざかる方向へ開く。
    // 中央を通り過ぎても羽が反転しないよう、閉じた状態から開き始める時だけ決める。
    if (d.gate?.card === "ic" && target && !v && who) {
      const side = (who.x - cx) * d.n[0] + (who.y - cy) * d.n[1];
      d.foldSign = side > 0 ? -1 : 1;
    }
    if (Math.abs(target - v) < 1e-4) {
      open[i] = target;
      return;
    }
    moving = true;
    open[i] = target > v ? Math.max(minimum,Math.min(1, v + dt / OPEN_S)) : Math.max(0, v - dt / CLOSE_S);
  });
  return moving;
}

// 開き具合のなめらかな動き（はじめと終わりがゆっくり）
const ease = (t) => t * t * (3 - 2 * t);

// 蝶番を中心とする同じ回転を描画と歩行に使う。開いた戸板の横を両側から通れる。
function roomPanels(width, open, visit, door) {
  const {split}=door;
  const angle = ease(open) * Math.PI / 2;
  if(door.hardware==="honkanWestPortal"){
    const {inset,reach}=entranceHinges;
    return visit(-inset,reach,0,angle) || visit(width-reach,width+inset,width,-angle);
  }
  // The handle on the low W5 threshold is on the south stile. Keep the
  // swing clear of the patio chair opposite that stile.
  if (!split && width < ROOM_PAIR_WIDTH) {
    // S1's west landing is only one flight wide. An outward leaf at
    // the south jamb blocks the down flight as you leave the building.
    const reverse=door.hardware==="tsubameDeck" || door.hardware==="stackPassage" ||
      door.hardware==="stackHatch" || door.hardware==="s1Stair";
    return visit(.016, width - .016, 0, reverse?-angle:angle);
  }
  const joint=width*(split || .5);
  return visit(.016, joint - .004, 0, angle) ||
    visit(joint + .004, width - .016, width, door.hardware==="diningEntrance"?-Math.PI/2:-angle);
}

// With quick approaches to the new narrow entrances a player can
// reach the glass before it opens. Follow exactly the same eased travel
// as doorLeaves. Fixed side panels keep their own walk meshes.
const courtSliders=new Set(["i2Entry","i3Entry","i4Entry","i5Entry","i6Entry","i7Entry","i8Entry","southFiveEntry","bronzeEntry","honkanScreen","libraryPorch","southPorch","s3Entrance"]);
function sliderHit(d,x,y,t){
  const dx=x-d.a[0],dy=y-d.a[1];
  if(Math.abs(dx)>6 || Math.abs(dy)>6)return false;
  const vx=d.b[0]-d.a[0],vy=d.b[1]-d.a[1];
  const L=Math.hypot(vx,vy),r=.30+LEAF_T*.5;
  const depth=dx*d.n[0]+dy*d.n[1]-(d.off??.05);
  if(L<.2 || Math.abs(depth)>=r)return false;
  if(d.kind==="single"){
    const u=(dx*vx+dy*vy)/L+L*ease(Math.max(0,Math.min(t,1)));
    const edge=Math.max(0,-u,u-L);
    return edge*edge+depth*depth<r*r;
  }
  const half=L/2-Math.min(Math.max(0,d.side||0),L/3);
  const center=Math.abs((dx*vx+dy*vy)/L-L/2);
  const gap=half*ease(Math.max(0,Math.min(t,1)));
  const end=Math.max(0,gap-center,center-gap-half);
  return end*end+depth*depth<r*r;
}

export function roomDoorBlocked(doors, open, x, y, z) {
  for (let i = 0; i < doors.length; i++) {
    const d = doors[i];
    if(((d.kind==="bi" && d.motif && courtSliders.has(d.motif)) ||
        (d.kind==="single" && (d.motif==="honkanB1Slide" || d.motif==="circleWest" || d.motif==="librarySouth" || d.motif==="libraryTerrace" ||
          d.motif==="w8East" || d.motif==="w5Entry" || d.motif==="w5Airlock" || d.motif==="w5Shop" || d.motif==="w5Access"))) &&
       z+1.55>d.z0 && z<d.z1 && sliderHit(d,x,y,open[i]||0))return true;
    if (d.kind !== "room" || z + 1.55 <= d.z0 || z >= d.z1) continue;
    const dx = x - d.a[0], dy = y - d.a[1], radius = .30 + LEAF_T / 2;
    if (Math.abs(dx) > d.width + radius || Math.abs(dy) > d.width + radius) continue;
    const along = dx * d.n[1] - dy * d.n[0], across = dx * d.n[0] + dy * d.n[1];
    if (roomPanels(d.width, open[i] || 0, (s0, s1, hinge, angle) => {
      const cos = Math.cos(angle), sin = Math.sin(angle), h = along - hinge;
      const s = hinge + h * cos + across * sin;
      const end = Math.max(s0 - s, 0, s - s1), normal = across * cos - h * sin;
      return end * end + normal * normal < radius * radius;
    }, d)) return true;
  }
  return false;
}

// 中庭に面する白い巻き上げ戸。つばめの絵も戸板と一緒に巻き取られる。
function addShutter(m, door, at, width, open) {
  if (open >= 1) return;
  const n = [...door.n, 0], h = door.z1 - door.z0, visible = 1 - open;
  const z = y => door.z0 + (y + open) * h;
  const band = (left, right, lo, hi, depth, color) => m.quad([
    [at(left * width, depth), z(lo)], [at(right * width, depth), z(lo)],
    [at(right * width, depth), z(hi)], [at(left * width, depth), z(hi)],
  ], n, color);
  band(0, 1, 0, visible, 0, [0.91, 0.90, 0.85, 1]);
  for (let y = 0.075; y < visible; y += 0.075) band(0, 1, y, Math.min(y + 0.002, visible), 0.002, [0.77, 0.76, 0.72, 1]);
  band(0, 1, 0, Math.min(0.018, visible), 0.003, DOOR_FRAME);
  if (door.motif !== "swallow") return;
  // 各高さで輪郭の左右を結ぶ。戸箱にかかる一番上の帯は、その高さで切る。
  const plumage = [
    [[0.32,0.18,0.18], [0.43,0.20,0.27], [0.59,0.20,0.32], [0.64,0.20,0.50], [0.73,0.45,0.50]],
    [[0.19,0.35,0.35], [0.33,0.41,0.46], [0.43,0.45,0.50], [0.60,0.46,0.50], [0.77,0.46,0.50], [0.86,0.50,0.50]],
  ];
  for (const contour of plumage) for (let i = 1; i < contour.length; i++) {
    const [lo, l0, r0] = contour[i - 1], [hi, l1, r1] = contour[i];
    if (lo >= visible) break;
    const end = Math.min(hi, visible), t = (end - lo) / (hi - lo);
    for (const flip of [false, true]) {
      const p = (x, y) => [at((flip ? 1 - x : x) * width, 0.006), z(y)];
      m.quad([p(l0,lo), p(r0,lo), p(r0 + (r1 - r0) * t,end), p(l0 + (l1 - l0) * t,end)], n, [0.25,0.25,0.24,1]);
    }
  }
}

// 扉の板：{ solid（枠）, glass（ガラス） }（Mesh の result）
// Two clear leaves in a library lane. Keep the existing student-card
// interaction and blocker. Swing about the cabinet sides so the glass
// and its luminous edge remain aligned at every opening angle.
function libraryLane(solid,glass,d,at,L,u,f) {
  const portal=d.gate.portal!=null,core=d.gate.floor==="lib-int-1f";
  const v=d.n,c=Math.cos(f*Math.PI/2),s=(d.gate.portal>0?1:-1)*Math.sin(f*Math.PI/2);
  const h=d.gate.zf,low=h+(core?.444:portal?.46:.177),high=h+(core?.704:portal?.703:1.235);
  const edge=[.585,.79,.993,.5],pale=[.722,.812,.832,.5];
  for(const side of [1,-1]){
    const pivot=side===1?0:L;
    const normal=[v[0]*c-u[0]*side*s,v[1]*c-u[1]*side*s,0];
    const p=(x,z)=>[at(pivot+side*(x*c+.027),x*s),z];
    const tip=.5*L-.047;
    const band=(mesh,x,y,a,b,col)=>mesh.quad([p(x,a),p(y,a),p(y,b),p(x,b)],normal,col);
    if(core){
      // The blue perimeter and the small square on the clear panel
      // both follow the hinge. No horizontal stop across the lane.
      const blue=[.337,.603,1,.5],ice=[.627,.828,1,.5];
      band(glass,.006,tip,low,high,[.414,.594,1,.193]);
      for(const x of [.012,tip-.006])band(solid,x,x+.005,low,high,blue);
      for(const z of [low,high-.005])band(solid,.01,tip,z,z+.005,ice);
      const a=tip*.572,b=(low+high)*.5;
      for(const x of [a-.043,a+.037])band(solid,x,x+.006,b-.043,b+.043,blue);
      for(const z of [b-.043,b+.037])band(solid,a-.042,a+.043,z,z+.006,blue);
      for(let i=0;i<12;i++){
        const l=a+.025*Math.cos(i*Math.PI/6),z=b+.025*Math.sin(i*Math.PI/6);
        band(solid,l-.004,l+.004,z-.004,z+.004,ice);
      }
      continue;
    }
    band(glass,.006,tip,low,high,[.682,.815,.883,.155]);
    band(solid,.006,tip,low,low+.005,pale);
    band(solid,.006,tip,high-.006,high,pale);
    band(solid,tip-.007,tip,low+.005,high-.006,edge);
    if(portal){
      band(solid,.004,.037,high-.093,high-.047,pale);
      for(let i=0;i<38;i++){
        const x=.046+i*(tip-.078)/38;
        band(solid,x,x+.003,high-.043,high-.022,[.91,.893,.86,.5]);
      }
    }
  }
}

export function doorLeaves(doors, open) {
  const solid = new Mesh();
  const glass = new Mesh();
  doors.forEach((d, i) => {
    const L = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]);
    if (L < 0.2) return;
    const u = [(d.b[0] - d.a[0]) / L, (d.b[1] - d.a[1]) / L];
    const n = d.n;
    let off = d.off ?? 0.05; // はめ殺しを描くあいだだけ壁の線の側へずらす
    const f = ease(Math.min(1, Math.max(0, open[i] || 0)));
    if (d.kind==="curved") return curvedLeaves(solid,glass,d,f);
    // 板（s0〜s1。辺の上の a からの長さ）を、面から off 出したところに
    const at = (s, dd) => [d.a[0] + u[0] * s + n[0] * (off + dd), d.a[1] + u[1] * s + n[1] * (off + dd)];
    if(d.gate?.card==="student")return libraryLane(solid,glass,d,at,L,u,f);
    if (d.gate?.card === "ic") {
      // Padded wings fold alongside their own cabinet when the reader releases the lane.
      const cos = Math.cos(f*Math.PI/2), sin = (d.foldSign ?? 1) * Math.sin(f*Math.PI/2);
      const face = [.29,.22,.28,.5], rim = [.16,.14,.17,.5];
      for (const side of [-1,1]) {
        const hinge = side === 1 ? 0 : L;
        const p = (s,t,z) => [at(hinge+side*(s*cos-t*sin),s*sin+t*cos),d.z0+z];
        const tip = L*.5-.013, h=d.z1-d.z0;
        const outline = [[.004,.065],[tip-.034,.095],[tip,.13],[tip,h-.16],[tip-.058,h-.095],[.004,h-.048]];
        const skin = depth => outline.map(([s,z]) => p(s,depth,z));
        const a=skin(-.024), b=skin(.024);
        const normal=[n[0]*cos-side*u[0]*sin,n[1]*cos-side*u[1]*sin,0];
        for (const [ring,dir] of [[a,-1],[b,1]]) {
          for (const ids of [[0,1,2,3],[0,3,4,5]]) solid.quad(ids.map(j=>ring[j]),normal.map(v=>v*dir),face);
        }
        for (let j=0;j<a.length;j++) {
          const k=(j+1)%a.length;
          solid.quad([a[j],a[k],b[k],b[j]],null,rim);
        }
      }
      return;
    }
    if (d.kind === "shutter") {
      addShutter(solid, d, at, L, f);
      return;
    }
    const leaf = (s0, s1, hinge = s0, angle = 0) => {
      const z0 = d.z0, z1 = d.z1;
      const pivot = at(hinge, 0), cos = Math.cos(angle), sin = Math.sin(angle);
      const along = [u[0] * cos + n[0] * sin, u[1] * cos + n[1] * sin];
      const normal = [n[0] * cos - u[0] * sin, n[1] * cos - u[1] * sin];
      const point = (s, depth) => [pivot[0] + along[0] * (s - hinge) + normal[0] * depth, pivot[1] + along[1] * (s - hinge) + normal[1] * depth];
      // 枠：両わきの縦の枠・上と下の横の枠（厚さ LEAF_T の角材）
      if(d.hardware==="honkanWestPortal"){
        const a=point(hinge===0?s0:s1,0), b=point(hinge===0?s1:s0,0);
        return honkanLeaf(solid,glass,a,b,z0,z1,null,1);
      }
      const diagonal = d.hardware === "bronzeDiagonal";
      const studyRoom = d.hardware === "studyRoom";
      const club=d.hardware==="clubWest" || d.hardware==="clubSouth";
      const shaded=d.motif==="marketCanopy";
      const frame = shaded ? [.091,.073,.066,1] : club ? [.19,.17,.161,1] : d.motif==="storeStripe" ? [.485,.462,.428,.5] :
        studyRoom ? [.892,.887,.872,.5] : d.motif === "i3Entry" ? [.572,.537,.477,.5] : diagonal ? PATINATED_BRONZE : d.kind === "swing" || d.pull === "vertical" ? SWING_FRAME : DOOR_FRAME;
      const beam = (sa, sb, za, zb, depth = 0, thick = LEAF_T, color = frame) => {
        const p = [point(sa, depth - thick / 2), point(sb, depth - thick / 2), point(sb, depth + thick / 2), point(sa, depth + thick / 2)];
        solid.quad([[p[3], za], [p[2], za], [p[2], zb], [p[3], zb]], [...normal, 0], color);
        solid.quad([[p[1], za], [p[0], za], [p[0], zb], [p[1], zb]], [-normal[0], -normal[1], 0], color);
        solid.quad([[p[0], zb], [p[1], zb], [p[2], zb], [p[3], zb]], [0, 0, 1], color);
        solid.quad([[p[0], za], [p[3], za], [p[2], za], [p[1], za]], [0, 0, -1], color);
        solid.quad([[p[0], za], [p[3], za], [p[3], zb], [p[0], zb]], [-along[0], -along[1], 0], color);
        solid.quad([[p[2], za], [p[1], za], [p[1], zb], [p[2], zb]], [...along, 0], color);
      };
      if(d.hardware==="honkanSideEast" || d.hardware==="honkanSideWest")
        return hallTimber(beam,s0,s1,z0,z1,d.hardware==="honkanSideWest");
      if(d.hardware==="honkanTimber" || d.hardware==="honkanFrost")
        return passageLeaf(beam,s0,s1,z0,z1,hinge,d.hardware==="honkanFrost");
      if(d.hardware==="s1North" || d.hardware==="se4Pair" || d.hardware==="se5Pair" ||
        d.hardware==="s8Pair" || d.hardware==="s8Screen" || d.hardware==="s7Stair" || d.hardware==="s1Stair")
        return porchLeaf(glass,point,beam,normal,s0,s1,z0,z1,d.hardware,hinge);
      if(d.motif==="southPorch"||d.motif==="south4Foyer"||d.motif==="s3Entrance")return foyerLeaf(glass,point,beam,normal,s0,s1,z0,z1,L);
      if(d.motif==="s3West")return westLabLeaf(solid,glass,point,beam,normal,s0,s1,z0,z1,L);
      if(d.motif==="honkanB1Slide")return lowerSlide(beam,s0,s1,z0,z1);
      if(d.hardware==="honkanB1Cabinet")return lowerUtility(beam,s0,s1,z0,z1,hinge);
      if(d.motif==="circleWest")return circleWestLeaf(glass,point,beam,normal,s0,s1,z0,z1);
      if(d.motif==="circleService")return serviceLeaf(glass,point,beam,normal,s0,s1,z0,z1,L);
      if(d.motif==="coopPair")return coopLeaf(solid,glass,point,beam,normal,s0,s1,z0,z1,L);
      if(d.motif==="workshop")return workshopLeaf(glass,point,beam,normal,s0,s1,z0,z1,L);
      if(d.motif==="s2Entrance")return landingLeaf(glass,point,beam,normal,s0,s1,z0,z1,L);
      if(d.motif==="libraryTerrace")
        return southPane(solid,glass,point,beam,normal,s0,s1,z0,z1,true);
      if(d.hardware==="stackExit" || d.hardware==="stackHatch" || d.hardware==="stackPassage")
        return stackLeaf(solid,point,s0,s1,z0,z1,d.hardware);
      if(d.motif==="librarySouth")
        return southPane(solid,glass,point,beam,normal,s0,s1,z0,z1);
      if(d.motif==="libraryPorch")
        return porchPane(solid,glass,point,beam,normal,s0,s1,z0,z1,s0>=L*.499);
      if(d.motif==="libraryGate")
        return gatePane(solid,glass,point,beam,normal,s0,s1,z0,z1,s0>=L*.499);
      if(d.motif==="w5Airlock")return airlockLeaf(solid,glass,point,beam,normal,s0,s1,z0,z1);
      if(d.hardware==="w5ShopEnd")return storeDoor(solid,glass,point,beam,normal,s0,s1,z0,z1);
      if(d.motif==="w5Access"){
        const trim=[.73,.729,.712,.5];
        beam(s0,s1,z0,z1,0,.043,[.894,.888,.868,.5]);
        beam(s0,s1,z0,z0+.047,0,.05,trim);
        for(const k of [-1,1]){
          for(const z of [.886,1.269])beam(s1-.097,s1-.084,z0+z,z0+z+.012,k*.047,.056,trim);
          beam(s1-.1,s1-.08,z0+.878,z0+1.287,k*.075,.022,[.56,.54,.51,.5]);
        }
        return;
      }
      if(d.motif==="w5Shop"){
        const A=point(s0,0),B=point(s1,0),trim=[.21,.192,.17,1];
        glass.quad([[A,z0+.014],[B,z0+.014],[B,z1],[A,z1]],[...normal,0],[.725,.76,.755,1]);
        for(const s of [s0,s1-.008])beam(s,s+.008,z0,z1,0,.011,trim);
        beam(s0,s1,z0,z0+.014,0,.013,trim);
        beam(s0,s1,z1-.023,z1,0,.022,trim);
        beam(s1-.184,s1,z0+.004,z0+.126,0,.031,[.681,.669,.645,.5]);
        for(let i=0;i<5;i++){
          const s=s0+.053+i*(s1-s0-.115)/4;
          beam(s,s+.021,z0+1.13,z0+1.163,0,.016,[.863,.855,.841,.5]);
        }
        return;
      }
      if(d.motif==="w5Entry"){
        const trim=[.716,.704,.674,.5],glint=[.902,.886,.852,.5];
        const A=point(s0+.011,0),B=point(s1-.011,0);
        glass.quad([[A,z0+.049],[B,z0+.049],[B,z1-.024],[A,z1-.024]],
          [...normal,0],[.71,.701,.668,1]);
        for(const x of [s0,s1-.021]){
          beam(x,x+.021,z0,z1,0,.035,trim);
          beam(x+.002,x+.005,z0,z1,-.019,.004,glint);
        }
        beam(s0,s1,z0,z0+.049,0,.045,trim);
        beam(s0,s1,z1-.025,z1,0,.048,trim);
        return;
      }
      if(d.hardware==="diningExit"){
        const ink=[.184,.177,.174,.5],mid=(s0+s1)/2, latch=hinge<=s0?s1-.093:s0+.093;
        const A=point(s0,0),B=point(s1,0);
        glass.quad([[A,z0+.14],[B,z0+.14],[B,z1],[A,z1]],[...normal,0],DOOR_GLASS);
        for(const x of [s0+.029,s1-.029])beam(x-.029,x+.029,z0,z1,0,.062,ink);
        beam(s0,s1,z0,z0+.149,0,.066,ink);
        beam(s0,s1,z1-.071,z1,0,.063,ink);
        beam(mid-.016,mid+.016,z0+.149,z1-.071,0,.039,ink);
        for(const z of [z0+.39,z0+1.04])beam(s0,s1,z,z+.034,0,.045,ink);
        for(const side of [-1,1]){
          beam(latch-.029,latch+.029,z0+.929,z0+.981,side*.055,.074,BRASS);
          beam(latch-.034,latch+.034,z0+.917,z0+.987,side*.091,.053,BRASS);
        }
        if(hinge<=s0){
          beam(latch-.22,latch-.058,z0+.896,z0+1.287,-.031,.011,[.973,.818,.211,.5]);
          for(let i=0;i<4;i++)beam(latch-.178,latch-.10,z0+.929+i*.09,z0+.964+i*.09,-.038,.006,[.586,.159,.124,.5]);
        }
        return;
      }
      // Freestanding panes in the B1 meeting passage. A floor shoe, a pivot
      // above and a full-height rectangular grip, with no central rail.
      if(d.hardware==="plazaGlass"){
        const inox=[.55,.534,.51,.5],rim=[.32,.35,.347,.5];
        const grip=hinge<=s0?s1-.103:s0+.103;
        const A=point(s0,0),B=point(s1,0);
        glass.quad([[A,z0+.047],[B,z0+.047],[B,z1-.015],[A,z1-.015]],[...normal,0],DOOR_GLASS);
        beam(s0,s1,z0,z0+.059,0,.033,inox);
        beam(s0,s1,z1-.031,z1,0,.025,inox);
        for(const s of [s0,s1])beam(s-.002,s+.002,z0+.05,z1-.031,0,.014,rim);
        for(const h of [.244,1.957])beam(grip-.012,grip+.012,z0+h-.012,z0+h+.012,0,.172,inox);
        for(const side of [-1,1])beam(grip-.012,grip+.012,z0+.234,z0+1.969,side*.081,.019,inox);
        // Keep the white vinyl attached to the pane as it swings.
        for(const [j,label] of (d.legend || []).entries()){
          const mid=(s0+s1)*.5+(hinge<=s0?-.048:.048);
          const z=z0+1.512+(d.legend.length===2?.042:0)-.105*j;
          const quad=([x,_,h])=>[point(mid+x,-.007),z+h];
          const face=(a,b,c,e,n,color)=>solid.quad([a,b,c,e].map(quad),[-normal[0],-normal[1],0],color);
          lettering({face},label,Math.min(s1-s0-.25,label.length*.034),.048,[.996,.991,.958,.5],.0036);
        }
        return;
      }
      if(d.motif==="wellPair" || d.motif==="wellFirst"){
        const rim=[.612,.59,.547,.5],seal=[.252,.256,.24,.5],grip=[.442,.424,.385,.5];
        const start=s0+.053,end=s1-.053,lo=z0+.114,hi=z1-.104;
        const x=hinge===s0 ? s1-.133:s0+.133;
        for(const [a,b] of [[s0+.002,start],[end,s1-.002]])beam(a,b,z0,z1,0,.049,rim);
        for(const [a,b] of [[z0,lo],[hi,z1]])beam(start,end,a,b,0,.049,rim);
        for(const u of [start,end])beam(u-.004,u+.004,lo,hi,0,.026,seal);
        const a=point(start,0),b=point(end,0);
        glass.quad([[a,lo],[b,lo],[b,hi],[a,hi]],[...normal,0],DOOR_GLASS);
        for(const h of [z0+.126,z1-.12])beam(x-.013,x+.013,h-.013,h+.013,0,.168,grip);
        for(const depth of [-.082,.082]){
          beam(x-.015,x+.015,z0+.014,z1-.018,depth,.026,grip);
          beam(x-.008,x-.003,z0+.015,z1-.018,1.174*depth,.003,PULL);
        }
        // The small notice is on the leaf next to the display wall.
        if(d.motif==="wellFirst" && hinge===s0){
          const c=(s0+s1)/2,h=z0+1.556;
          beam(c-.189,c+.189,h-.113,h+.113,-.006,.008,[.96,.939,.866,.5]);
          for(let i=0;i<4;i++)beam(c-.164,c+.152-i*.017,h+.073-i*.021,h+.079-i*.021,-.011,.003,grip);
          beam(c-.016,c+.016,h-.094,h-.03,-.011,.003,[.608,.266,.182,.5]);
          beam(s0+.05,s1-.219,z0+.033,z0+.085,-.026,.004,[.81,.683,.254,.5]);
        }
        return;
      }
      if(d.motif==="i5Entry" || d.motif==="i5Service"){
        const service=d.motif==="i5Service";
        const metal=service?[.822,.803,.768,1]:[.51,.486,.426,1];
        const paper=[.824,.822,.782,.5],dark=[.174,.191,.158,.5];
        const left=s0+(service?.136:.043),right=s1-(service?.136:.043);
        const bottom=z0+(service?1.08:.128),top=z1-(service?.204:.043);
        beam(s0,left,z0,z1,0,.05,metal);
        beam(right,s1,z0,z1,0,.05,metal);
        beam(left,right,z0,bottom,0,.05,metal);
        beam(left,right,top,z1,0,.05,metal);
        glass.quad([[point(left,0),bottom],[point(right,0),bottom],[point(right,0),top],[point(left,0),top]],
          [...normal,0],[.332,.408,.393,service?.43:.207]);
        const c=(left+right)*.5;
        if(service || s0>.1){
          const sign=(a,b,y,h,color,off=.007)=>beam(c-a,c+b,z0+y,z0+y+h,service?-off:off,.006,color);
          const base=service?1.146:.811;
          sign(.193,.193,base,.309,paper);
          for(let i=0;i<4;i++)sign(.145,.135-i*.017,base+.081+i*.047,.012,dark,.015);
          if(service){
            sign(.075,.075,.882,.16,[.78,.16,.114,.5],.032);
            sign(.035,.035,.917,.081,paper,.044);
            const x=s1-.079;
            for(const side of [-1,1]){
              beam(x-.017,x+.017,z0+.911,z0+.953,side*.036,.089,LEVER);
              beam(x-.039,x+.039,z0+.89,z0+.968,side*.091,.052,LEVER);
            }
          }else{
            sign(.193,.193,1.157,.241,paper);
            sign(.147,.147,1.21,.09,dark,.016);
            sign(.117,.117,1.34,.018,dark,.016);
          }
        }
        return;
      }
      if(d.motif==="i7Entry" || d.motif==="southFiveEntry"){
        const rim=d.eastPane?[.366,.338,.289,.5]:[.767,.742,.691,.5];
        const edge=d.eastPane?[.658,.611,.526,.5]:[.941,.924,.862,.5];
        const tag=d.eastPane?LECTURE_PANE:.5;
        for(const s of [s0+.012,s1-.012]){
          beam(s-.012,s+.012,z0,z1,0,.045,rim);
          beam(s+.004,s+.009,z0+.103,z1,.024,.004,edge);
        }
        beam(s0,s1,z0,z0+.105,0,.048,rim);
        beam(s0,s1,z1-.031,z1,0,.048,rim);
        const a=point(s0+.023,0),b=point(s1-.023,0);
        glass.quadColors([[a,z0+.105],[b,z0+.105],[b,z1-.031],[a,z1-.031]],
          [...normal,0],[[.32,.35,.32,tag],[.32,.35,.32,tag],[.845,.852,.795,tag],[.845,.852,.795,tag]]);
        return;
      }
      if(d.motif==="i4Entry"){
        const rim=[.585,.587,.566,.5], edge=[.798,.801,.805,.5];
        for(const s of [s0+.021,s1-.021]){
          beam(s-.021,s+.021,z0,z1,0,.052,rim);
          beam(s-.018,s-.013,z0+.1,z1,.027,.006,edge);
        }
        beam(s0,s1,z0,z0+.112,0,.056,rim);
        beam(s0,s1,z1-.064,z1,0,.056,rim);
        const a=point(s0+.042,0),b=point(s1-.042,0);
        glass.quadColors([[a,z0+.112],[b,z0+.112],[b,z1-.064],[a,z1-.064]],
          [...normal,0],[[.151,.161,.176,.5],[.151,.161,.176,.5],[.719,.807,.87,.5],[.719,.807,.87,.5]]);
        if(s0<L/2){
          const x=s1-.152;
          const blue=[.12,.34,.521,.5];
          solid.quad([[point(x-.053,.007),z0+1.34],[point(x+.053,.007),z0+1.34],
            [point(x+.004,.007),z0+1.432],[point(x-.004,.007),z0+1.432]],[...normal,0],blue);
          beam(x-.052,x+.052,z0+1.268,z0+1.314,.006,.006,blue);
        }
        return;
      }
      if(d.motif==="honkanScreen")
        return hallSlider(solid,glass,point,beam,normal,s0,s1,z0,z1);
      if(d.motif==="bronzeEntry"){
        const house=d.pane===HOUSE_SOUTH;
        const frame=house?[.215,.17,.154,1]:[.127,.092,.083,1];
        for(const s of [s0+.027,s1-.027])beam(s-.026,s+.026,z0+.035,z1,0,.057,frame);
        beam(s0,s1,z0+.012,z0+.114,0,.064,frame);
        beam(s0,s1,z1-.043,z1,0,.066,frame);
        const c=(s0+s1)*.5;
        if(house && s0<.15){
          const white=[.821,.782,.731,.5];
          beam(c-.149,c+.15,z0+1.021,z0+1.218,.006,.009,white);
          beam(c-.127,c+.124,z0+1.152,z0+1.201,.012,.003,[.628,.149,.081,.5]);
          beam(c-.127,c+.124,z0+1.041,z0+1.128,.012,.003,[.217,.406,.13,.5]);
        }else if(!house){
          const x=s0<.15?s1-.148:s0+.148,ink=[.255,.351,.451,.5];
          solid.quad([[point(x-.05,.006),z0+1.087],[point(x+.05,.006),z0+1.087],
            [point(x+.004,.006),z0+1.169],[point(x-.004,.006),z0+1.169]],[...normal,0],ink);
          beam(x-.05,x+.05,z0+1.022,z0+1.064,.006,.004,ink);
          beam(c-.022,c+.022,z0+.039,z0+.073,.035,.008,[.712,.658,.572,.5]);
        }
        const a=point(s0+.047,0),b=point(s1-.047,0);
        glass.quad([[a,z0+.114],[b,z0+.114],[b,z1-.045],[a,z1-.045]],[...normal,0],[.237,.255,.297,house?HOUSE_SOUTH:NINE_WEST]);
        return;
      }
      if(d.motif==="plazaEntry"){
        const anodised=[.349,.354,.346,.5],seal=[.246,.259,.253,.5];
        beam(s0,s1,z0+.014,z0+.115,0,.036,anodised);
        beam(s0,s1,z1-.028,z1,0,.035,anodised);
        for(const s of [s0+.006,s1-.006])beam(s-.006,s+.006,z0+.115,z1-.028,0,.018,seal);
        const a=point(s0,0),b=point(s1,0);
        glass.quad([[a,z0+.115],[b,z0+.115],[b,z1-.028],[a,z1-.028]],[...normal,0],[.571,.654,.647,.183]);
        return;
      }
      if(d.motif==="i2Entry" || d.motif==="i6Entry" || d.motif==="i8Entry"){
        const six=d.motif==="i6Entry",two=d.motif==="i2Entry",eight=d.motif==="i8Entry";
        const rim=six?[.235,.22,.206,.5]:two?[.553,.508,.484,.5]:[.092,.081,.084,.5];
        const mid=(s0+s1)/2;
        beam(s0,s1,z0+.007,z0+.124,0,.053,rim);
        beam(s0,s1,z1-.043,z1,0,.054,rim);
        const edge=eight?.003:.021;
        for(const s of [s0+edge,s1-edge])
          beam(s-edge,s+edge,z0+.121,z1-.042,0,eight?.012:.05,rim);
        // One two-sided sheet. Two coincident transparent quads double
        // the opacity of the moving pair in front of the real lobby.
        const a=point(s0+2*edge,0),b=point(s1-2*edge,0);
        glass.quad([[a,z0+.123],[b,z0+.123],[b,z1-.043],[a,z1-.043]],
          [...normal,0],[.177,.194,.214,six?SIX_NORTH:two?TWO_EAST:EIGHT_NORTH]);
        // Etched safety stripes and the small operation label move with
        // the leaves. No stationary geometry across the clear opening.
        const pale=[.782,.782,.738,.5];
        if(six || eight){
          const c=hinge<L*.5?s1-.117:s0+.117;
          const mark=(w,h,k,col)=>solid.quad([
            [point(c-w,k),z0+h],[point(c+w,k),z0+h],
            [point(c+.005,k),z0+h+w*1.75],[point(c-.005,k),z0+h+w*1.75]],
            [...normal,0],col);
          mark(.073,1.131,.014,[.148,.373,.482,.5]);
          mark(.047,1.146,.015,[.782,.868,.829,.5]);
          if(eight){
            mark(.073,1.131,-.014,[.801,.849,.821,.5]);
            mark(.03,1.155,-.016,[.148,.373,.482,.5]);
          }
          beam(c-.057,c+.057,z0+1.06,z0+1.103,0,.028,pale);
          beam(c-.041,c+.041,z0+1.077,z0+1.089,0,.032,[.162,.385,.474,.5]);
          return;
        }
        for(const h of [.96,1.012])beam(s0+.043,s1-.043,z0+h,z0+h+.013,0,.017,pale);
        beam(mid-.067,mid+.067,z0+1.22,z0+1.262,0,.016,pale);
        beam(mid-.046,mid+.046,z0+1.234,z0+1.246,0,.019,rim);
        return;
      }
      if(d.motif==="waitingGlass"){
        const steel=[.60,.595,.555,.5],cap=[.77,.778,.745,.5];
        beam(s0,s1,z0+.012,z0+.111,0,.048,steel);
        beam(s0,s1,z0+.088,z0+.1,0,.049,cap);
        beam(s0,s1,z1-.031,z1,0,.032,steel);
        for(const s of [s0+.004,s1-.004])beam(s-.004,s+.004,z0+.111,z1-.031,0,.013,[.39,.431,.408,.5]);
        const pt=(x,y,side=0)=>[point(x,side*.007),z0+y];
        glass.quad([pt(s0,.111),pt(s1,.111),[point(s1,0),z1-.031],[point(s0,0),z1-.031]],
          [...normal,0],[.48,.59,.57,.164]);
        for(const y of [.887,1.408])for(let i=0;i<8;i++){
          const x=s0+(s1-s0)*(i+.5)/8;
          solid.quad([pt(x-.024,y),pt(x+.014,y-.008),pt(x+.024,y+.014),pt(x-.014,y+.02)],
            [...normal,0],[.88,.894,.84,.5]);
        }
        return;
      }
      if (diagonal) {
        // 70周年記念講堂。IMG_0727.MOV 27.547 s、3組の中央の合わせ目から
        // 取っ手の上端まで約9 cm、下端まで約43 cm。両面とも戸に固定。
        const left = hinge <= s0, inset=Math.min(.43,(s1-s0)*.47);
        const foot = left ? s1-inset : s0+inset, head = left ? s1-.09 : s0+.09;
        const low=.133, high=1.29, radius=.015;
        const middle = (s0+s1)/2, ivory=[.87,.85,.78,.5];
        for(const side of [-1,1]) {
          const pt=(s,z,extra=0)=>[point(s,side*(.075+extra)),z0+z];
          for(const depth of [0,.024]) solid.quad([pt(foot-radius,low,depth),pt(foot+radius,low,depth),pt(head+radius,high,depth),pt(head-radius,high,depth)],
            [side*normal[0],side*normal[1],0],BRASS);
          for(const r of [-radius,radius])
            solid.quad([pt(foot+r,low),pt(head+r,high),pt(head+r,high,.024),pt(foot+r,low,.024)],null,BRASS);
        }
        for(const [s,h] of [[foot,low],[head,high]]) beam(s-.019,s+.019,z0+h-.018,z0+h+.018,0,.19,BRASS);
        // 白い校章標示と文字帯をそれぞれのガラス戸に固定する。
        for(const s of [middle-.083,middle+.070]) beam(s,s+.013,z0+1.13,z0+1.32,0,.007,ivory);
        for(const h of [1.13,1.307]) beam(middle-.083,middle+.083,z0+h,z0+h+.013,0,.007,ivory);
        beam(middle-.043,middle+.043,z0+1.255,z0+1.271,0,.009,ivory);
        beam(middle-.011,middle+.011,z0+1.165,z0+1.257,0,.009,ivory);
        beam(middle-.14,middle+.14,z0+1.075,z0+1.086,0,.009,ivory);
        beam(s0,s1,z0,z0+.242,0,LEAF_T+.012,frame);
        beam(s0,s1,z1-.103,z1,0,LEAF_T+.009,frame);
        for(const x of [s0+.043,s1-.043])beam(x-.043,x+.043,z0+.242,z1-.103,0,LEAF_T+.01,frame);
      } else if (d.classroom) {
        const grip = hinge <= s0 ? s1-.082 : s0+.082, bronze = [.32,.31,.28,.5];
        for (const z of [.86,1.17]) beam(grip-.013,grip+.013,z0+z-.013,z0+z+.013,0,.145,bronze);
        for (const side of [-1,1]) beam(grip-.014,grip+.014,z0+.85,z0+1.18,side*.073,.028,bronze);
        if (hinge === 0) {
          const middle = (s0+s1)/2, outside = d.outside, signWidth = .39;
          const ink = [.96,.96,.90,.5];
          const plaque = (x,y,w,h,depth,color) => {
            const pt = (x,h) => [point(middle-outside*x,outside*depth),z0+h];
            solid.quad([pt(x,y),pt(x+w,y),pt(x+w,y+h),pt(x,y+h)],[normal[0]*outside,normal[1]*outside,0],color);
          };
          plaque(-signWidth/2,1.40,signWidth,.17,.008,ink);
          plaque(-signWidth/2+.007,1.432,signWidth-.014,.13,.010,[.13,.24,.39,.5]);
          const label = textCells(d.classroom,.083);
          if (label) for (const [x,y,w,h] of label.rects) plaque(x-label.w/2,1.458+y,w,h,.012,ink);
        }
      } else if (d.pull === "vertical") {
        const grip = s1-.10;
        for (const h of [.82,1.26]) beam(grip-.011,grip+.011,z0+h-.011,z0+h+.011,0,.153,PULL);
        for (const side of [-1,1]) beam(grip-.014,grip+.014,z0+.76,z0+1.32,side*.078,.028,PULL);
        beam(s0,s1,z0,z0+.14,0,LEAF_T,frame);
        beam(s0+.22,s0+.53,z0+1.38,z0+1.52,0,.006,[.94,.93,.88,.5]);
      } else if (d.kind === "room") {
        const latchAtEnd = hinge <= s0;
        const handle = latchAtEnd ? s1 - .087 : s0 + .087;
        const office=d.hardware==="honkanOfficeDoor";
        const liftPair=d.hardware==="honkanLiftPair";
        const gallery=d.hardware==="honkanHallDoor" || office || liftPair;
        const terminal=d.lowerName==="east end",shortLeaf=terminal && latchAtEnd;
        const lowerWing=d.lowerName==="east wing" || terminal || d.lowerName==="east return" || d.lowerName==="west wing";
        const inset=terminal?.46 : lowerWing && gallery ? (L>1.5?.39:.514) : gallery ? L>1.79 ? .449 : .286 : .21;
        const window = latchAtEnd ? s1 - inset : s0 + inset;
        const half = d.timber ? .092 : gallery ? .043 : .057;
        const l = window - half, r = window + half, bottom = z0 + (d.timber ? 1.46 : 1.13), top = d.timber ? bottom + 2*half : z1 - .20;
        const oak=d.hardware==="auditoriumOak", library=d.hardware==="library";
        const stairDoor=d.hardware==="honkanStairDoor" || d.hardware==="honkanWestService";
        const basement=d.hardware==="honkanBasementDoor";
        const entrance=d.hardware==="diningEntrance",dining=entrance||d.hardware==="diningEast";
        const louver=d.hardware==="libraryLouver";
        const flush=shortLeaf || oak || basement || library || stairDoor || dining || louver || office || d.hardware==="plazaService";
        // The moving panel layer does not run the fixed-wall shader.
        // Use the incident light of each recess (707.11 / 661.81).
        const west=d.lowerName==="B39",east=d.lowerName==="B37";
        const shade=west?.319:east?.667:d.lowerName==="B35"?.694:d.lowerName==="B31"?.733:.882;
        const paintSteel=(r,g,b)=>[r*shade,g*shade,b*shade*(west?.863:east?.891:.987),78/255];
        const paint = basement ? paintSteel(.876,.864,.821) : lowerWing ? (office?[.789,.772,.717,78/255]:[.719,.706,.657,78/255]) : oak ? [.216,.136,.104,.50] : stairDoor ? [.904,.875,.806,8/255] : liftPair ? [.656,.632,.56,78/255] : gallery ? [.84,.831,.816,78/255]
          : dining ? (entrance?[.81,.743,.701,.5]:[.66,.626,.593,.5]) : flush ? [.871,.865,.84,48/255] : d.timber ? [.46,.31,.21,.50] : ROOM_PAINT;
        const panel = (a, b, lo, hi) => beam(a, b, lo, hi, 0, LEAF_T, paint);
        if(flush)panel(s0,s1,z0,z1);
        else if (!d.glazed) {
          panel(s0, l, z0, z1);
          panel(r, s1, z0, z1);
          panel(l, r, z0, bottom);
          panel(l, r, top, z1);
        }
        for (const side of [-1, 1]) {
          const face = (a, b, lo, hi, depth, color) => solid.quad([
            [point(a, side * depth), lo], [point(b, side * depth), lo],
            [point(b, side * depth), hi], [point(a, side * depth), hi],
          ], [side * normal[0], side * normal[1], 0], color);
          if (flush) {
            const seam=oak?[.091,.068,.058,.50]:[.43,.425,.407,.5], edge=latchAtEnd?s1:s0;
            face(Math.max(s0,edge-.005),Math.min(s1,edge+.005),z0,z1,.021,seam);
            face(s0,s1,z0,z0+.01,.021,seam);
            face(s0,s1,z1-.008,z1,.021,seam);
            if(louver && latchAtEnd) {
              const left=s0+.079,right=s1-.104,lo=z0+.069,hi=z1-.081;
              face(left,right,lo,hi,.0218,[.235,.24,.221,.5]);
              for(let j=0;j<48;j++){
                const a=lo+(hi-lo)*j/48;
                face(left,right,a,a+.024,.023,[.878,.875,.85,.5]);
                face(left,right,a+.024,a+.027,.024,[.6,.62,.61,.5]);
              }
            }
            if(oak) {
              for(let j=0;j<6;j++){
                const a=s0+(s1-s0)*j/6, b=s0+(s1-s0)*(j+1)/6;
                const tone=.014*Math.sin(j*2.23+s0);
                face(a+.005,b-.005,z0+.066,z1-.014,.0205,[.221+tone,.142+tone,.112+tone,.50]);
              }
              face(s0+.009,s1-.009,z0+.015,z0+.064,.022,[.168,.114,.078,.5]);
            }
            if(dining){
              const pale=entrance?[.861,.791,.761,.5]:[.712,.681,.637,.5];
              for (const [lo,hi] of [[.131,1.38],[1.503,2.04]]){
                face(s0+.09,s1-.09,z0+lo,z0+hi,.022,[.56,.534,.495,.5]);
                face(s0+.107,s1-.106,z0+lo+.012,z0+hi-.019,.023,pale);
              }
              if(entrance){
                const x=(s0+s1)*.5,paper=[.959,.95,.932,.5],blue=[.211,.316,.48,.5];
                const alt=side<0 && latchAtEnd;
                const h=alt?.536:.407,k=alt?.537:.781;
                const tone=alt?[.744,.336,.221,.5]:blue;
                face(x-.336,x+.336,z0+k,z0+1.748,.025,paper);
                face(x-.318,x+.318,z0+1.513,z0+1.72,.026,tone);
                for(let i=0;i<2;i++)face(x-.29,x+.127+.09*i,z0+1.547+.082*i,z0+1.591+.082*i,.027,paper);
                for(let j=0;j<4;j++)for(let i=0;i<3;i++){
                  const a=x-.283+.19*i,b=z0+k+.057+j*(h+.121)/3.3;
                  face(a,a+.154,b,b+.011,.027,seam);
                  face(a,a+.111,b+.027,b+.053,.028,(i+j)%3===0?tone:[.735,.69,.64,.5]);
                }
                if(alt || !latchAtEnd)face(x-.315,x+.315,z0+k+.009,z0+k+.061,.029,
                  alt?blue:[.94,.785,.289,.5]);
              }else if(latchAtEnd) {
                const x=(s0+s1)*.5;
                face(x-.194,x+.194,z0+1.213,z0+1.809,.025,[.968,.95,.922,.5]);
                face(x-.184,x+.184,z0+1.65,z0+1.788,.027,[.235,.35,.505,.5]);
                for(let j=0;j<6;j++)face(x-.163,x+.145-.014*(j%2),z0+1.269+.056*j,z0+1.276+.056*j,.028,seam);
              }
            }
            if(basement){
              const pale=paintSteel(.921,.907,.868),shadow=paintSteel(.62,.594,.542);
              // Pressed raised border around the two steel panels.
              // Both faces, including the hinge side at 668.68 s.
              const mid=paintSteel(.82,.803,.758),under=paintSteel(.694,.672,.639);
              for(const [h,H] of [[.142,1.39],[1.508,1.948]]){
                const rect=(d,z)=>[[s0+.101+d,z0+h+d],[s1-.101-d,z0+h+d],
                  [s1-.101-d,z0+H-d],[s0+.101+d,z0+H-d]].map(([u,v])=>[point(u,z*side),v]);
                const rim=(outer,inner,colors)=>{
                  for(let i=0;i<4;i++){
                    const j=(i+1)%4;
                    solid.quad([outer[i],outer[j],inner[j],inner[i]],null,colors[i]);
                  }
                };
                const A=rect(0,.021),B=rect(.009,.031),C=rect(.018,.031),D=rect(.031,.0214);
                rim(A,B,[under,mid,pale,mid]);
                rim(B,C,[paint,pale,pale,paint]);
                rim(C,D,[pale,shadow,under,mid]);
                solid.quad(D,[side*normal[0],side*normal[1],0],mid);
              }
              face(handle-.032,handle+.032,z0+.88,z0+1.092,.025,shadow);
              face(handle-.026,handle+.026,z0+.889,z0+1.084,.026,pale);
              beam(handle-.024,handle+.024,z0+1.036,z0+1.082,side*.038,.025,under);
              face(handle-.014,handle+.014,z0+1.045,z0+1.073,.052,shadow);
            }
            if(stairDoor && d.hardware==="honkanStairDoor"){
              const a=(s0+s1)*.5,ink=[.248,.226,.188,8/255],paper=[.936,.9,.835,8/255];
              face(a-.088,a+.088,z0+1.294,z0+1.635,.022,paper);
              const tri=(w,y,Y,k,c)=>solid.quad([
                [point(a-w,k*side),z0+y],[point(a+w,k*side),z0+y],
                [point(a+.003,k*side),z0+Y],[point(a-.003,k*side),z0+Y]],
                [side*normal[0],side*normal[1],0],c);
              tri(.077,1.485,1.621,.024,ink);
              tri(.065,1.491,1.608,.025,[.925,.779,.219,8/255]);
              face(a-.01,a+.01,z0+1.509,z0+1.556,.026,ink);
              for(const d of [-.042,0,.042]){
                face(a+d-.016,a+d+.016,z0+1.427,z0+1.461,.024,ink);
                face(a+d-.011,a+d+.012,z0+1.322,z0+1.365,.024,[.593,.272,.183,8/255]);
              }
            }
          }
          if (library && side===-1 && latchAtEnd) {
            // Two notices on the opaque leaf inside the recessed B1 portal.
            // Their local coordinates move with the hinge.
            const x=(s0+s1)*.5;
            const note=(lo,h,w,color)=>{
              const ink=[.237,.292,.373,.5],paper=[.964,.962,.928,.5];
              face(x-w,x+w,z0+lo,z0+lo+h,.022,paper);
              face(x-w+.009,x+w-.009,z0+lo+h-.039,z0+lo+h-.012,.023,color);
              for(let j=0;j<6;j++){
                const b=z0+lo+.024+j*(h-.092)/6;
                face(x-w+.017,x+w-.018-.009*(j%3),b,b+.007,.023,ink);
              }
            };
            note(1.29,.181,.136,[.285,.459,.622,.5]);
            note(1.508,.179,.149,[.84,.692,.293,.5]);
            for(let j=0;j<2;j++)face(x-.151,x-.124,z0+1.622-.043*j,z0+1.649-.043*j,.024,[.178,.366,.205,.5]);
          }
          if (gallery && !d.glazed) {
            const steel=[.58,.551,.524,.5],shadow=[.414,.424,.419,.50];
            face(s0+.008,s1-.008,z0+.014,z0+.061,.021,steel);
            if(!office && !shortLeaf){
              face(l-.016,l+.006,bottom-.013,top+.014,.0215,shadow);
              face(r-.006,r+.016,bottom-.013,top+.014,.0215,shadow);
            }
            if(liftPair){
              const x=s0+.189;
              face(x-.143,x+.143,z0+1.469,z0+1.68,.022,[.946,.925,.851,.5]);
              face(x-.129,x-.024,z0+1.616,z0+1.646,.024,steel);
            }
            if(lowerWing && !shortLeaf){
              // 727.84, 733.77 and the unequal pair in front at 738.15.
              // The glazing strip belongs to the moving broad leaf.
              const paper=[.906,.899,.813,.50];
              const sign=(x,h,w,k,band)=>{
                face(x-w,x+w,z0+h,z0+h+k,.022,paper);
                face(x-w+.005,x+w-.005,z0+h+k-.023,z0+h+k,.0226,band);
                face(x-w+.005,x+w-.005,z0+h,z0+h+.016,.0226,band);
                for(let j=0;j<3;j++)face(x-w+.017,x+w-.023-.009*j,z0+h+.038+.035*j,z0+h+.045+.035*j,.023,shadow);
              };
              if(terminal){
                face(s0+.034,s0+.122,z0+1.691,z0+1.894,.022,[.812,.775,.121,.50]);
                sign(s0+.197,1.244,.118,.184,[.531,.609,.597,.5]);
                beam(handle-.061,handle+.049,z0+.774,z0+.95,side*.054,.069,[.14,.128,.11,.5]);
                beam(handle-.043,handle-.028,z0+.936,z0+1.006,side*.048,.013,shadow);
              }else if(!latchAtEnd && L>1.5){
                sign(s0+.185,1.347,.121,.193,L<1.91?[.251,.426,.257,.5]:[.654,.28,.211,.5]);
              }
              if(!office && (terminal || L>1.5))
                face(l+.004,r-.004,bottom+.006,top-.005,.009,terminal?[.98,.966,.889,.5]:[.932,.923,.844,.5]);
            } else if(!shortLeaf && latchAtEnd && L<1.42){
              const x=s0+(s1-s0)*.451;
              face(x-.117,x+.117,z0+1.46,z0+1.631,.022,[.966,.951,.909,.5]);
              for(let j=0;j<3;j++)face(x-.087,x+.044+.018*j,z0+1.497+j*.043,z0+1.511+j*.043,.024,shadow);
            }
          }
          if (!d.glazed && !flush) {
            face(l - .009, l + .005, bottom - .009, top + .009, .021, GLAZING_BEAD);
            face(r - .005, r + .009, bottom - .009, top + .009, .021, GLAZING_BEAD);
            face(l, r, bottom - .009, bottom + .005, .021, GLAZING_BEAD);
            face(l, r, top - .005, top + .009, .021, GLAZING_BEAD);
          }
          if(shortLeaf)continue;
          face(handle - .023, handle + .023, z0 + .92, z0 + 1.06, .022, LEVER);
          if(stairDoor){
            const tip=handle+(latchAtEnd?-.139:.139);
            const brass=[.593,.533,.406,8/255];
            for(const [h,w] of [[1.002,.032],[1.109,.021]])
              beam(handle-w,handle+w,z0+h-w,z0+h+w,side*.034,.038,brass);
            beam(handle-.013,handle+.013,z0+.989,z0+1.014,side*.059,.041,brass);
            beam(Math.min(tip,handle)-.008,Math.max(tip,handle)+.008,z0+.992,z0+1.013,side*.077,.021,brass);
            continue;
          }
          if(dining){
            const brass=[.611,.522,.358,.5];
            beam(handle-.014,handle+.014,z0+.983,z0+1.018,side*.044,.061,brass);
            beam(handle-.037,handle+.037,z0+.966,z0+1.034,side*.083,.048,brass);
            beam(handle-.023,handle+.023,z0+1.116,z0+1.158,side*.03,.024,brass);
            continue;
          }
          beam(handle - .012, handle + .012, z0 + .991, z0 + 1.014, side * .038, .036, LEVER);
          const tip = handle + (latchAtEnd ? -.105 : .105);
          beam(Math.min(handle, tip) - .01, Math.max(handle, tip) + .01, z0 + .99, z0 + 1.014, side * .067, .027, LEVER);
        }
        if(flush)return;
        if (!d.glazed) {
          glass.quad([[point(l, 0), bottom], [point(r, 0), bottom], [point(r, 0), top], [point(l, 0), top]], [...normal, 0], DOOR_GLASS);
          return;
        }
        if (!studyRoom && d.hardware!=="tsubameDeck") beam(s0 + STILE, s1 - STILE, z0 + .975, z0 + 1.025);
      }
      const A = point(s0 + STILE, 0), B = point(s1 - STILE, 0);
      if(d.motif==="i3Entry"){
        glass.quad([[A,z0+.107],[B,z0+.107],[B,z1-STILE],[A,z1-STILE]],[...normal,0],[.157,.164,.155,THREE_PANE]);
        for(const k of [-1,1]){
          const gleam=[.798,.794,.742,.5];
          for(const v of [s0+.006,s1-.011])beam(v,v+.005,z0,z1,k*.023,.004,gleam);
          beam(s0,s1,z0+.057,z0+.108,k*.008,.039,frame);
        }
      } else if(club){
        const dark=[.074,.086,.115,1],high=[.308,.295,.249,1];
        // Frosted glass on the club entrance. The far wall should
        // not show through the translucent white gradient of this pane.
        solid.quadColors([[A,z0+STILE],[B,z0+STILE],[B,z1-STILE],[A,z1-STILE]],
          [...normal,0],[dark,dark,high,high]);
        if(d.hardware==="clubSouth"){
          // The south leaves have a plain dark pane and a kick plate.
          beam(s0+STILE,s1-STILE,z0+.035,z0+.147,0,.031,[.205,.208,.208,1]);
        }else{
        const x=(s0+s1)/2, left=s0<L*.49;
        const w=left?.212:.108,lo=z0+(left?1.054:1.236);
        beam(x-w,x+w,lo,lo+.275,-.009,.01,left?[.808,.813,.81,.5]:[.785,.733,.646,.5]);
        beam(x-w*.63,x+w*.63,lo+.206,lo+.224,-.016,.005,[.475,.441,.405,.5]);
        }
      } else if (shaded) {
        // S__47104038. Tinted leaves underneath the projecting black
        // canopy. The notices travel with the glass when the door opens.
        const low=[.094,.085,.078,.5],high=[.038,.027,.02,.5];
        for(const k of [-1,1]){
          const a=point(s0+STILE,k*.006),b=point(s1-STILE,k*.006);
          glass.quadColors([[a,z0+STILE],[b,z0+STILE],[b,z1-STILE],[a,z1-STILE]],
            [normal[0]*k,normal[1]*k,0],[low,low,high,high]);
        }
        beam(s0+STILE,s1-STILE,z0+.79,z0+.811,0,.034,frame);
        const center=(s0+s1)*.5,left=s0+s1<L,x=center+(left?.226:-.167);
        beam(x-.136,x+.136,z0+1.329,z0+1.543,0,.023,left?[.579,.555,.429,1]:[.694,.733,.788,1]);
        beam(x-.123,x+.123,z0+1.467,z0+1.504,0,.026,[.301,.32,.379,1]);
        beam(center-.084,center+.084,z0+1.841,z0+1.91,0,.023,[.551,.396,.233,1]);
      } else if (diagonal) {
        // 青銅の枠に収まるガラス。両面の反射は下の暗い色から上の空の色へ。
        const low = [.061,.068,.10,1], high = [.188,.224,.285,1];
        for (const side of [-1,1]) {
          const a=point(s0+STILE,side*.005), b=point(s1-STILE,side*.005);
          glass.quadColors([[a,z0+.12],[b,z0+.12],[b,z1-STILE],[a,z1-STILE]],
            [normal[0]*side,normal[1]*side,0],[low,low,high,high]);
        }
      } else glass.quad([[A, z0 + STILE], [B, z0 + STILE], [B, z1 - STILE], [A, z1 - STILE]], [...normal, 0], DOOR_GLASS);
      beam(s0, s0 + STILE, z0, z1);
      beam(s1 - STILE, s1, z0, z1);
      beam(s0 + STILE, s1 - STILE, z0, z0 + STILE * 1.6);
      beam(s0 + STILE, s1 - STILE, z1 - STILE, z1);
      if (d.motif==="i3Entry" && s1-s0>.46) {
        // The caution triangles and the short arrow bars move with the
        // leaves (IMG_0729 138.86 and IMG_1139 77.61).
        const inner=s0+s1>L?s0+.169:s1-.169;
        const ink=[.908,.922,.863,.5],arrow=[.668,.806,.817,.5];
        for(const k of [-1,1]){
          const panel=(coords,col)=>solid.quad(coords.map(([x,z])=>[point(inner+x,k*.012),z0+z]),
            [k*normal[0],k*normal[1],0],col);
          panel([[-.06,1.19],[.06,1.19],[.006,1.287],[-.006,1.287]],ink);
          panel([[-.052,1.106],[.051,1.106],[.051,1.143],[-.052,1.143]],arrow);
          panel([[-.008,1.218],[.008,1.218],[.006,1.251],[-.006,1.251]],frame);
        }
      }
      if (d.motif === "storeStripe" && s1 - s0 > 2*STILE + .16){
        for(const k of [-1,1]){
          for(const x of [s0+.043,s1-.05])
            beam(x,x+.007,z0+.021,z1-.05,k*.024,.003,[.705,.696,.657,.5]);
          beam(s0+.032,s1-.032,z0+.064,z0+.076,k*.023,.003,[.833,.799,.735,.5]);
          beam(s0+.05,s1-.05,z0+.079,z0+.084,k*.024,.004,[.178,.152,.135,.5]);
        }
        slidingPrint(solid,point,normal,z0,s0+STILE,s1-STILE,d.kind==="single");
      }
      if (d.kind === "swing") {
        const pull = hinge === s0 ? s1 - STILE - 0.035 : s0 + STILE + 0.035;
        beam(pull - 0.012, pull + 0.012, z0 + 0.15, z0 + 0.18, 0, 0.15);
        beam(pull - 0.012, pull + 0.012, z1 - 0.18, z1 - 0.15, 0, 0.15);
        for (const depth of [-0.075, 0.075]) beam(pull - 0.014, pull + 0.014, z0 + 0.09, z1 - 0.09, depth, 0.028, PULL);
      }
    };
    if (d.kind === "room") {
      roomPanels(L, Math.min(1, Math.max(0, open[i] || 0)), leaf, d);
      return;
    }
    if (d.kind === "swing") {
      const angle = f * Math.PI / 2;
      leaf(0, L / 2, 0, angle);
      leaf(L / 2, L, L, -angle);
      return;
    }
    // はめ殺し（side）：板より外（壁の線の側）に、板と同じ枠とガラス。板はその裏を通る
    const sd = Math.min(Math.max(0, d.side || 0), L / 3);
    if (sd > 0) {
      const fixed = (s0, s1) => {
        const keep = off;
        off = keep + LEAF_T + 0.012;
        leaf(s0, s1);
        off = keep;
      };
      fixed(0, sd);
      fixed(L - sd, L);
    }
    const o0 = sd, Lo = L - 2 * sd;
    if (d.kind === "single") {
      const sh = f * Lo;
      leaf(o0 - sh, o0 + Lo - sh);
    } else {
      const sh = (f * Lo) / 2;
      leaf(o0 - sh, o0 + Lo / 2 - sh);
      leaf(o0 + Lo / 2 + sh, o0 + Lo + sh);
    }
  });
  return { solid: solid.result(), glass: glass.result() };
}

// 開閉中はその戸を含む組の頂点だけを作り直し、ほかの組の GPU バッファを使い続ける。
export function doorBatches(doors, open, previous = []) {
  const batches = [];
  for (let i = 0; i < doors.length; i += 24) {
    const state = open.slice(i, i + 24), old = previous?.[batches.length];
    batches.push(old && state.length === old.state.length && state.every((v, j) => v === old.state[j])
      ? old : { ...doorLeaves(doors.slice(i, i + 24), state), state });
  }
  return batches;
}
