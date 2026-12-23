// 画面の移り変わりの窓口。操作感が「なめらか」の間だけ smoothTouch.js が動きを登録する。
// 登録がなければ、どれも何もせずにそのまま切り替わる。
import { flushSync } from "react-dom";

let motion = null;
export const setMotion = (m) => { motion = m; };

/** 画面が変わる直前に App が呼ぶ。kind: "push"（奥へ） / "back"（戻る） / "tab"（下のバー。動かさない） */
export const leaveScreen = (kind) => motion?.leave(kind);
/** 変わった直後（描画の前）に App が呼ぶ */
export const enterScreen = () => motion?.enter();

/** 同じ画面の中で奥へ進む・戻る（課題の一覧 → 詳細 など）。fn が表示を切り替える */
const inside = (kind) => (fn) => {
  if (!motion) return fn();
  motion.leave(kind); flushSync(fn); motion.enter();
};
export const pushInside = inside("push");
export const popInside = inside("back");
