// 操作感「なめらか」（試用）: 画面ごとのスクロール位置を覚えて、戻ったときに同じ場所を見せる。
// 覚えるのはアプリを開いている間だけ。保存はしない。

const seen = new Map();
const isMain = (el, root) => el.clientHeight > root.clientHeight * 0.4 && el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY);

/** root の中の、縦に大きく送れる最初の場所 */
export function mainScroller(root) {
  if (!root) return null;
  for (const el of root.querySelectorAll("div,main,section")) if (isMain(el, root)) return el;
  return null;
}

/** root の中のスクロールを key の位置として覚える。返り値を呼ぶとやめる。 */
export function remember(root, key) {
  const on = (e) => { const el = e.target; if (el instanceof Element && root.contains(el) && isMain(el, root)) seen.set(key, el.scrollTop); };
  root.addEventListener("scroll", on, { capture: true, passive: true });
  return () => root.removeEventListener("scroll", on, { capture: true });
}

/** key の位置へ戻す。中身が遅れて届く画面のために、少しの間だけ待つ。指が触れたらやめる。 */
export function restore(root, key) {
  const want = seen.get(key);
  if (!root || !want) return () => {};
  const t0 = performance.now();
  let id = 0, over = false;
  const stop = () => { over = true; cancelAnimationFrame(id); for (const k of ["touchstart", "wheel"]) root.removeEventListener(k, stop, true); };
  const step = () => {
    if (over) return;
    const el = mainScroller(root), max = el ? el.scrollHeight - el.clientHeight : 0;
    if (el) el.scrollTop = Math.min(want, max);
    if (max >= want || performance.now() - t0 > 1200) stop(); else id = requestAnimationFrame(step);
  };
  for (const k of ["touchstart", "wheel"]) root.addEventListener(k, stop, { capture: true, passive: true });
  step();
  return stop;
}

export const forget = (key) => { seen.delete(key); };
