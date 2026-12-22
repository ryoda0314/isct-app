// 大岡山駅前の歩車分離。IMG_0719 50.43/55.56, 0720 6.487/6.537/9.438/9.505/15.773,
// 1549 181.21/187.10/202.86. The cuts show the order and simultaneity,
// not a complete cycle. This is an illustrative clock, never a live feed.
// Channels are the east-west approaches, north-south approaches and walkers.
// Each value is the one illuminated lens, or -1 for a dark flashing phase.
export const SIGNAL_LED = 39;
export const SIGNAL_PAINT = 38/255;
export const SIGNAL_LENS = 37;
const origin = Date.parse("2026-11-06T12:38:09+09:00") - 46000;
export const walkStart=59500, flashStart=82000, period=90000;
export const cycleTime=ms=>((ms-origin)%period+period)%period;
const cycle = [
  [26000,2,3,6], [29000,1,3,6], [31000,0,3,6],
  // Last unambiguous green and first yellow in IMG_0720 bracket 6.50s.
  // Yellow is still visible at 9.438s, red by 9.505s.
  [52500,0,5,6], [55500,0,4,6], [walkStart,0,3,6],
  [flashStart,0,3,7],
  ...Array.from({ length:12 }, (_,i) => [82500 + i*500,0,3,i%2 ? 7 : -1]),
  [period,0,3,6]
];

export function signalPhase(ms) {
  const t=cycleTime(ms);
  for (const phase of cycle) if (t < phase[0]) return phase;
  return cycle[cycle.length - 1];
}

// No animation loop. Only request a frame at a change, including when the
// viewer stands still in a paused sky. Dispose of stale timers on clock edits.
export function signalTimer(repaint) {
  let timer = null, due = 0;
  function clear() {
    if (timer != null) clearTimeout(timer);
    timer = null;
  }
  function update(ms, speed) {
    const phase = signalPhase(ms);
    if (speed <= 0 || !Number.isFinite(speed)) clear();
    else {
      const t=cycleTime(ms);
      const wait = Math.max(32, Math.ceil((phase[0] - t) / speed));
      const next = performance.now() + wait;
      if (timer == null || Math.abs(next - due) > 20) {
        clear();
        due = next;
        timer = setTimeout(() => { timer = null; repaint(); }, wait);
      }
    }
    return phase;
  }
  return { clear, update };
}
