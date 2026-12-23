import { useEffect, useRef } from "react";
import "./liquid-glass/glass.css";
import { GlassCard } from "./liquid-glass/glass-card";
import { GlassLens } from "./liquid-glass/glass-lens";

// 部品が後ろの絵を取り直すのは、スクロールや大きさの変化のときだけ。画面の中身だけが変わったとき
// （一覧が遅れて届く、課題を隠すなど）は前の絵が残るので、変化が落ち着いたら合図を送る。
function useRepaintOnChange(ref) {
  useEffect(() => {
    const bar = ref.current?.closest(".mnav")?.parentElement, screen = bar?.parentElement;
    const glass = ref.current?.closest(".mnav > [data-glass-host]");
    if (!screen || !glass) return;
    let timer = 0;
    const later = () => { if (!timer) timer = setTimeout(() => { timer = 0; glass.dispatchEvent(new Event("glass-measure")); }, 200); };
    const mo = new MutationObserver((list) => { if (list.some((m) => !bar.contains(m.target))) later(); });
    const onEnd = (e) => { if (!bar.contains(e.target)) later(); };
    const ends = ["load", "transitionend", "animationend"];
    mo.observe(screen, { childList: true, subtree: true });
    for (const k of ends) screen.addEventListener(k, onEnd, true);
    return () => { clearTimeout(timer); mo.disconnect(); for (const k of ends) screen.removeEventListener(k, onEnd, true); };
  }, [ref]);
}

// ガラスの板と、選択を移るレンズ。liquid-glass/ の中は配布元のまま（MIT）。中身は書き換えず、ここで設定だけ渡す。
// live は使わない。止まっていても毎コマ描き続け、スマホには重すぎる。
export default function GlassPane({ value, dark, children }) {
  const ref = useRef(null);
  useRepaintOnChange(ref);
  return (
    <GlassCard tint={dark ? 0.55 : 0.62} blur={7} className="rounded-[31px]" style={{ padding: 3 }}>
      <div ref={ref} role="radiogroup" aria-label="メニュー" data-glass-host="" className="relative isolate" style={{ display: "flex" }}>
        <GlassLens value={value} />
        {children}
      </div>
    </GlassCard>
  );
}
