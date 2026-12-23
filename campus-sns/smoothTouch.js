// 操作感「なめらか」（試用）。設定がオンのときだけ App.jsx が読み込み、start() で始めて、返り値で全部やめる。
// 画面側には目印の属性だけを付けてあり、標準のときは何も起きない。
//   data-sheet      下から出るシートの板。値が "hold" の間は、引いても閉じない（選んだファイルなどを失わないため）
//   data-sheet-bg   押すと閉じる背景（板の親か、すぐ隣）
//   data-sheet-dim  暗くする層が背景と別にあるとき、その層
//   data-sheet-x    シートを閉じるボタン
//   data-back       戻るボタン。画面の左端から右へ引くと、これを押したことになる
// 閉じる処理そのものは、最後に元の背景や×の click を呼んで、画面側に任せる。

import { setMotion } from "./screenNav.js";

const RESPONSE = 0.36; // バネの速さ（秒）。小さいほど速い
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** 今の位置と速さを持つバネ。動いている途中でも、そこから行き先を変えられる。 */
class Spring {
  constructor(x, apply) { this.x = x; this.v = 0; this.apply = apply; this.id = 0; }
  stop() { cancelAnimationFrame(this.id); this.id = 0; }
  set(x) { this.stop(); this.x = x; this.v = 0; this.apply(x); }
  to(target, { v = this.v, damping = 1, done, end = Infinity } = {}) {
    this.stop(); this.v = v;
    const w = (2 * Math.PI) / RESPONSE;
    let last = performance.now();
    const frame = (now) => {
      let dt = clamp((now - last) / 1000, 0, 0.064); last = now; // 描画が遅い端末でも、動きまで遅くならないように
      for (; dt > 0; dt -= 0.002) {
        const h = Math.min(dt, 0.002);
        this.v += (-w * w * (this.x - target) - 2 * damping * w * this.v) * h;
        this.x += this.v * h;
      }
      if (this.x >= end) { this.set(end); done?.(); return; }
      if (Math.abs(this.x - target) < 0.4 && Math.abs(this.v) < 8) { this.set(target); done?.(); return; }
      this.apply(this.x);
      this.id = requestAnimationFrame(frame);
    };
    this.id = requestAnimationFrame(frame);
  }
}

/** 指を離した速さから、止まる場所を見積もる（スクロールの減速と同じ式） */
const project = (v) => (v / 1000) * 0.998 / (1 - 0.998);
/** 端を越えた分は、だんだん重くする */
const rubber = (over, size) => (over * size * 0.55) / (size + 0.55 * over);

// ───────── 下から出るシート ─────────

const sheets = new WeakMap();
let passClick = false; // 自分で呼んだ click は止めない

const canScroll = (el) => el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY);
const scrollerIn = (target, panel) => {
  for (let el = target; el; el = el.parentElement) { if (canScroll(el)) return el; if (el === panel) return null; }
  return null;
};

function attach(panel) {
  const bg = panel.closest("[data-sheet-bg]") || panel.parentElement?.querySelector(":scope > [data-sheet-bg]");
  if (!bg) return null;
  const dim = bg.querySelector(":scope > [data-sheet-dim]") || bg;
  const rgba = (getComputedStyle(dim).backgroundColor.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
  const alpha = rgba[3] ?? 1, base = dim.style.backgroundColor;
  // もとの出てくる動きは止める（バネと二重に動くため）
  for (const el of new Set([panel, bg])) if (el.style.animation || el.style.animationName) el.style.animation = "none";
  let height = panel.offsetHeight || 1, closing = null;
  const spring = new Spring(0, (y) => {
    panel.style.translate = y > 0 ? `0 ${y}px` : "";
    panel.style.willChange = y ? "transform" : ""; // 動いている間だけ独立した層にして、中身を毎コマ描き直さない
    // 上には動かさず、下端を止めたまま少し伸ばす。動かすと板の下に隙間が見える
    panel.style.transformOrigin = y < 0 ? "50% 100%" : "";
    panel.style.scale = y < 0 ? `1 ${1 - y / height}` : "";
    dim.style.backgroundColor = y > 0 ? `rgba(${rgba[0]},${rgba[1]},${rgba[2]},${alpha * clamp(1 - y / height, 0, 1)})` : base;
  });

  const open = () => {
    if (calm()) { panel.animate([{ opacity: 0 }, { opacity: 1 }], 160); return; }
    spring.set(height); spring.to(0);
  };
  /** 下げきってから by（背景か×）を押したことにする。画面側が閉じなかったら、元の位置へ戻す。 */
  const close = (by, v = 0) => {
    if (closing) return;
    closing = by; height = panel.offsetHeight || 1;
    const finish = () => {
      passClick = true; try { by.click(); } finally { passClick = false; }
      setTimeout(() => { if (panel.isConnected && closing) { closing = null; panel.style.opacity = ""; if (spring.x) spring.to(0); } }, 60);
    };
    if (calm()) { panel.animate([{ opacity: 1 }, { opacity: 0 }], 140).onfinish = () => { panel.style.opacity = "0"; finish(); }; return; }
    // 少し先を目指し、見えなくなったところで終える。最後の数pxをゆっくり進む間、後ろが押せないのを防ぐ
    spring.to(height * 1.08, { v, end: height, done: finish });
  };

  // 指の動き。中身を読んでいる途中（スクロールが一番上でない）は、シートを動かさずスクロールに任せる
  let g = null;
  const start = (e) => {
    if (e.touches.length > 1) { g = null; return; }
    const moving = !!spring.id, p = e.touches[0];
    if (moving) { spring.stop(); closing = null; }
    height = panel.offsetHeight || 1;
    const free = moving || !e.target.closest('input[type="range"],canvas,[data-no-drag]');
    g = free ? { x: p.clientX, y: p.clientY, from: spring.x, on: moving, box: scrollerIn(e.target, panel), log: [[e.timeStamp, p.clientY]] } : null;
  };
  const move = (e) => {
    if (!g) return;
    const p = e.touches[0], dx = p.clientX - g.x, dy = p.clientY - g.y;
    if (!g.on) {
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) { g = null; return; }
      const down = dy > 0 && (!g.box || g.box.scrollTop <= 0), up = dy < 0 && !g.box;
      if (!down && !up) { if (Math.abs(dy) > 6) g = null; return; }
      if (!e.cancelable) { g = null; return; }
      e.preventDefault(); // ここで止めないと、iOSは中身のスクロールを始めてしまう
      if (Math.abs(dy) < 8) return;
      g.on = true; g.y += Math.sign(dy) * 8;
    }
    if (e.cancelable) e.preventDefault();
    g.log.push([e.timeStamp, p.clientY]);
    g.log = g.log.filter((h) => e.timeStamp - h[0] < 90);
    let y = g.from + p.clientY - g.y;
    if (y < 0) y = -rubber(-y, height) * 0.25;
    else if (panel.dataset.sheet === "hold") y = rubber(y, height) * 0.4;
    spring.x = y; spring.v = 0; spring.apply(y);
  };
  const end = (e) => {
    const s = g; g = null;
    if (!s?.on) return;
    const a = s.log[0], b = s.log.at(-1);
    const v = e.type === "touchend" && b[0] - a[0] > 8 && e.timeStamp - b[0] < 80 ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0;
    if (panel.dataset.sheet !== "hold" && spring.x + project(v) > height / 2) close(bg, v);
    else spring.to(0, { v, damping: Math.abs(v) > 300 ? 0.8 : 1 });
  };
  panel.addEventListener("touchstart", start, { passive: true });
  panel.addEventListener("touchmove", move, { passive: false });
  panel.addEventListener("touchend", end); panel.addEventListener("touchcancel", end);
  const detach = () => {
    spring.stop(); sheets.delete(panel);
    panel.removeEventListener("touchstart", start); panel.removeEventListener("touchmove", move);
    panel.removeEventListener("touchend", end); panel.removeEventListener("touchcancel", end);
    if (panel.isConnected) spring.set(0);
  };
  const api = { panel, bg, open, close, detach };
  sheets.set(panel, api);
  return api;
}

function startSheets(offs) {
  let live = [];
  const scan = (animate) => {
    live = live.filter((s) => s.panel.isConnected || (s.detach(), false));
    for (const panel of document.querySelectorAll("[data-sheet]")) {
      if (sheets.has(panel)) continue;
      const s = attach(panel);
      if (s) { live.push(s); if (animate) s.open(); }
    }
  };
  // 描画の前に呼ばれるので、出てくる前の姿は見えない
  const mo = new MutationObserver(() => scan(true));
  scan(false);
  mo.observe(document.body, { childList: true, subtree: true });
  let pressed = null; // 指が最初に触れたもの
  const onDown = (e) => { pressed = e.target; };
  const onClick = (e) => {
    if (passClick || !(e.target instanceof Element)) return;
    const x = e.target.closest("[data-sheet-x]");
    const s = x ? sheets.get(x.closest("[data-sheet]"))
      : live.find((s) => e.target === s.bg || (e.target.hasAttribute("data-sheet-dim") && e.target.parentElement === s.bg));
    if (!s) return;
    e.preventDefault(); e.stopImmediatePropagation();
    // 長押しなどで出たシートは、指を離したときの click が背景に当たる。背景から押し始めたときだけ閉じる
    if (!x && e.isTrusted && pressed !== e.target) return;
    s.close(x || s.bg);
  };
  document.addEventListener("pointerdown", onDown, true);
  document.addEventListener("click", onClick, true);
  offs.push(() => { mo.disconnect(); document.removeEventListener("pointerdown", onDown, true); document.removeEventListener("click", onClick, true); for (const s of live) s.detach(); });
}

// ───────── 押した反応 ─────────

const NATIVE = 'button,a[href],[role="button"],[role="tab"],[role="switch"],[role="radio"],summary';
// 自分で反応するもの（ガラスのバー、地図、音楽の操作など）と、文字を入れるところには手を出さない
const SKIP = '[data-glass-host],[data-no-press],input,textarea,select,canvas,.leaflet-container,.maplibregl-map,.cb3-full,.callBtn,.mv-act,[class*="takiPlaza"]';
let ease = "cubic-bezier(.2,.9,.25,1)";

function pressable(target) {
  if (!(target instanceof Element) || target.closest(SKIP)) return null;
  let el = target.closest(NATIVE);
  if (!el) {
    // onClick だけの箱は、カーソルの形で見分ける。同じ形が続く一番外側が、押せる範囲
    if (getComputedStyle(target).cursor !== "pointer") return null;
    for (el = target; el.parentElement && getComputedStyle(el.parentElement).cursor === "pointer"; ) el = el.parentElement;
  }
  if (el.disabled || el.getAttribute("aria-disabled") === "true" || el.hasAttribute("data-sheet-bg")) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && r.height < innerHeight * 0.5 ? { el, r } : null;
}

function press(el, r) {
  const wide = r.width > innerWidth * 0.6;
  // 角の丸くない横いっぱいの行は、縮めると左右に隙間が出る。色だけ付ける
  const row = calm() || (wide && parseFloat(getComputedStyle(el).borderTopLeftRadius) < 6);
  const prop = row ? "boxShadow" : "scale";
  const rest = row ? "inset 0 0 0 100vmax rgba(127,140,155,0)" : "1";
  const down = row ? "inset 0 0 0 100vmax rgba(127,140,155,.18)" : wide ? ".975" : ".94";
  const at = () => { const v = getComputedStyle(el)[prop]; return v === "none" ? rest : v; };
  let anim = el.animate([{ [prop]: at() }, { [prop]: down }], { duration: 90, easing: "ease-out", fill: "forwards" });
  const t0 = performance.now();
  return () => setTimeout(() => {
    const now = at(); anim.cancel();
    anim = el.animate([{ [prop]: now }, { [prop]: rest }], { duration: row ? 260 : 340, easing: row ? "ease-out" : ease });
  }, Math.max(0, 80 - (performance.now() - t0)));
}

function startPress(offs) {
  // 行きすぎず止まるバネを、CSSの linear() に直したもの
  const pts = Array.from({ length: 25 }, (_, i) => { const x = (i / 24) * 7; return (1 - (1 + x) * Math.exp(-x)).toFixed(4); });
  pts[24] = "1";
  if (CSS.supports("transition-timing-function", `linear(${pts})`)) ease = `linear(${pts})`;
  let cur = null;
  const down = (e) => {
    if (e.button || !e.isPrimary) return;
    up();
    const hit = pressable(e.target);
    if (!hit) return;
    const c = (cur = { x: e.clientX, y: e.clientY, r: hit.r, go: null, off: null, timer: 0 });
    c.go = () => { clearTimeout(c.timer); c.timer = 0; if (!c.off && hit.el.isConnected) c.off = press(hit.el, hit.r); };
    // 大きなカードは、スクロールのために触れただけのことが多い。少しだけ待つ
    if (hit.r.width > innerWidth * 0.6) c.timer = setTimeout(c.go, 55); else c.go();
  };
  const up = (e) => {
    const c = cur; cur = null;
    if (!c) return;
    if (c.timer && e?.type === "pointerup") c.go(); // すばやいタップにも反応を返す
    clearTimeout(c.timer); c.off?.();
  };
  const move = (e) => {
    if (!cur || !e.isPrimary) return;
    const { r } = cur, out = e.clientX < r.left - 10 || e.clientX > r.right + 10 || e.clientY < r.top - 10 || e.clientY > r.bottom + 10;
    if (out || (cur.timer && Math.hypot(e.clientX - cur.x, e.clientY - cur.y) > 6)) up(e);
  };
  const o = { capture: true, passive: true };
  const on = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up };
  for (const k in on) document.addEventListener(k, on[k], o);
  offs.push(() => { up(); for (const k in on) document.removeEventListener(k, on[k], o); });
}

// ───────── 画面の移り変わりと、左端から引いて戻る操作 ─────────

const CURVE = "cubic-bezier(.32,.72,0,1)", MS = 460, BACK = 0.3; // 下の画面は、上の画面の3割だけ動く

/** いまの画面の見た目だけの写し。スクロール位置も写す。操作はできない */
function snapshot(screen) {
  const copy = screen.cloneNode(true), at = [];
  const a = screen.querySelectorAll("*"), b = copy.querySelectorAll("*");
  for (let i = 0; i < a.length; i++) {
    if (a[i].scrollTop > 0 || a[i].scrollLeft > 0) at.push([b[i], a[i].scrollLeft, a[i].scrollTop]);
    if (a[i].tagName === "CANVAS") try { b[i].getContext("2d").drawImage(a[i], 0, 0); } catch { /* 写せない絵は空のまま */ }
  }
  copy.querySelectorAll("[data-sheet-bg],[data-sheet],iframe,video,audio,script").forEach((e) => e.remove());
  copy.querySelectorAll("[data-back]").forEach((e) => e.removeAttribute("data-back"));
  copy.removeAttribute("data-screen"); copy.setAttribute("aria-hidden", "true"); copy.inert = true;
  Object.assign(copy.style, { position: "absolute", top: `${screen.offsetTop}px`, left: "0", right: "0", height: `${screen.offsetHeight}px`, background: getComputedStyle(screen.parentElement).backgroundColor, pointerEvents: "none" });
  const dim = copy.appendChild(document.createElement("div"));
  dim.style.cssText = "position:absolute;inset:0;background:#000;opacity:0;z-index:99";
  return { copy, dim, put(parent, before) { parent.insertBefore(copy, before); for (const [e, x, y] of at) { e.scrollLeft = x; e.scrollTop = y; } } };
}

function startScreens(offs, { screen, still }) {
  let wait = null, run = null, quiet = false;
  let stack = []; // 戻った先の画面の写し（新しい順に4枚まで）
  const root = () => screen()?.parentElement;
  const skip = () => still() || !screen();
  const shade = (el, on) => { el.style.boxShadow = on ? "0 0 28px rgba(0,0,0,.16)" : ""; };
  const settle = () => { const r = run; run = null; r?.(); };

  const leave = (kind) => {
    if (quiet) { if (kind === "back") stack.pop(); return; } // 指で引いて戻ったとき。動きはもう終わっている
    if (wait) { wait.kind = kind; return; }
    settle();
    if (kind === "tab") { stack = []; return; }
    if (kind === "back") { stack.pop(); if (skip()) return; wait = { kind, shot: snapshot(screen()) }; }
    else { if (skip()) { stack = []; return; } wait = { kind, shot: snapshot(screen()) }; }
    const w = wait; setTimeout(() => { if (wait === w) wait = null; }, 400); // 画面が変わらなかったとき
  };
  const enter = () => {
    const w = wait; wait = null;
    if (!w) return;
    if (skip()) { stack = []; return; }
    const el = screen(), host = root(), { shot } = w;
    if (w.kind === "push") { stack.push(shot); if (stack.length > 4) stack.shift(); }
    if (calm()) { el.animate([{ opacity: 0 }, { opacity: 1 }], 160); return; }
    const push = w.kind === "push", o = { duration: MS, easing: CURVE, fill: "both" };
    host.style.position = "relative";
    shot.put(host, el); shot.copy.style.zIndex = push ? "" : "1";
    const top = push ? el : shot.copy, low = push ? shot.copy : el;
    if (push) el.style.background = shot.copy.style.background;
    shade(top, true);
    const list = [
      top.animate([{ translate: push ? "100% 0" : "0 0" }, { translate: push ? "0 0" : "100% 0" }], o),
      low.animate([{ translate: push ? "0 0" : `${-BACK * 100}% 0` }, { translate: push ? `${-BACK * 100}% 0` : "0 0" }], o),
    ];
    if (push) list.push(shot.dim.animate([{ opacity: 0 }, { opacity: 0.08 }], o));
    run = () => { list.forEach((a) => a.cancel()); shot.copy.remove(); shot.copy.style.zIndex = ""; shade(top, false); el.style.background = ""; };
    const mine = run;
    list[0].onfinish = () => { if (run === mine) settle(); };
  };

  // 左端から引いて戻る
  let g = null;
  const button = () => [...(screen()?.querySelectorAll("[data-back]") || [])].filter((b) => b.getClientRects().length).at(-1);
  const down = (e) => {
    if (g?.free) return; // 離した後の動きの途中
    const p = e.touches[0], el = screen();
    g = null;
    if (e.touches.length > 1 || p.clientX > 26 || skip() || !el.contains(e.target) || document.querySelector("[data-sheet]") || e.target.closest("canvas,input[type=range],[data-no-edge]")) return;
    const btn = button(); if (!btn) return;
    // ブラウザで開いているときは、ブラウザ自身の「前のページへ」と取り合わないようにする
    if (p.clientX < 14 && e.cancelable && !navigator.standalone && !matchMedia("(display-mode: standalone)").matches) e.preventDefault();
    g = { x: p.clientX, y: p.clientY, on: false, btn, log: [[e.timeStamp, p.clientX]] };
  };
  const place = (x) => {
    const w = g.w; g.at = x;
    g.el.style.translate = `${x}px 0`;
    g.shot.copy.style.translate = `${-BACK * (w - x)}px 0`; g.shot.dim.style.opacity = String(0.08 * (1 - x / w));
  };
  const move = (e) => {
    if (!g || g.free) return;
    const p = e.touches[0], dx = p.clientX - g.x, dy = p.clientY - g.y;
    if (!g.on) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { g = null; return; }
      if (dx < 8) { if (dx < -8) g = null; return; }
      settle();
      const el = screen(), host = root();
      let shot = stack.at(-1);
      if (!shot) { const copy = document.createElement("div"), dim = document.createElement("div"); copy.append(dim); copy.style.cssText = `position:absolute;top:${el.offsetTop}px;left:0;right:0;height:${el.offsetHeight}px;background:${getComputedStyle(host).backgroundColor}`; dim.style.cssText = "position:absolute;inset:0;background:#000"; shot = { copy, dim, put: (q, b) => q.insertBefore(copy, b) }; }
      Object.assign(g, { on: true, x: g.x + 8, el, host, shot, w: el.offsetWidth });
      host.style.position = "relative"; el.style.background = getComputedStyle(host).backgroundColor; el.style.willChange = "transform";
      shot.put(host, el); shot.copy.style.zIndex = ""; shade(el, true);
    }
    if (e.cancelable) e.preventDefault();
    g.log.push([e.timeStamp, p.clientX]); g.log = g.log.filter((h) => e.timeStamp - h[0] < 90);
    place(clamp(p.clientX - g.x, 0, g.w));
  };
  const up = (e) => {
    const s = g;
    if (s?.free) return;
    if (!s?.on) { g = null; return; }
    s.free = true;
    const a = s.log[0], z = s.log.at(-1);
    const v = e.type === "touchend" && z[0] - a[0] > 8 && e.timeStamp - z[0] < 80 ? ((z[1] - a[1]) / (z[0] - a[0])) * 1000 : 0;
    const go = s.at + project(v) > s.w / 2;
    const clean = () => { s.el.style.translate = s.el.style.background = s.el.style.willChange = ""; shade(s.el, false); s.shot.copy.style.translate = ""; s.shot.dim.style.opacity = "0"; };
    const spring = new Spring(s.at, (x) => { if (g === s) place(clamp(x, 0, s.w)); });
    run = () => { spring.stop(); if (g === s) g = null; clean(); s.shot.copy.remove(); };
    const mine = run;
    if (!go) { spring.to(0, { v, done: () => { if (run === mine) settle(); } }); return; }
    spring.to(s.w * 1.06, { v, end: s.w, done: () => {
      // 写しを上にかぶせたまま本物の画面に切り替え、落ち着いてから外す
      if (run !== mine) return;
      s.shot.copy.style.translate = ""; s.shot.dim.style.opacity = "0"; s.shot.copy.style.zIndex = "1";
      s.el.style.translate = s.el.style.willChange = ""; shade(s.el, false); g = null;
      quiet = true; try { s.btn.isConnected ? s.btn.click() : null; } finally { setTimeout(() => { quiet = false; }, 60); }
      setTimeout(() => { if (run === mine) settle(); }, 180);
    } });
  };
  const o1 = { capture: true, passive: false }, o2 = { capture: true, passive: true };
  document.addEventListener("touchstart", down, o1); document.addEventListener("touchmove", move, o1);
  document.addEventListener("touchend", up, o2); document.addEventListener("touchcancel", up, o2);
  setMotion({ leave, enter });
  offs.push(() => {
    setMotion(null); settle(); stack = []; wait = null;
    document.removeEventListener("touchstart", down, o1); document.removeEventListener("touchmove", move, o1);
    document.removeEventListener("touchend", up, o2); document.removeEventListener("touchcancel", up, o2);
  });
}

/** screens: { screen(): 画面の要素, still(): 画面の動きを付けないとき（3D地図など）true } */
export function start(screens) {
  const offs = [];
  startSheets(offs);
  startPress(offs);
  if (screens) startScreens(offs, screens);
  return () => offs.forEach((f) => f());
}
