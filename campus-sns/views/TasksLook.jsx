import { useState } from "react";
import { T } from "../theme.js";
import { t } from "../i18n.js";
import { NOW, uDue, sMap } from "../utils.jsx";
import { showToast } from "../hooks/useToast.js";
import { Card, Head, Row, Swipe, Chev, CURVE } from "../components/LookKit.jsx";

// 課題の一覧（新しいデザイン）。日付ごとに1枚の面にまとめ、行を左に引くと「提出済」「非表示」が出る。
// どちらもすぐ下に「取り消す」が出るので、押し間違えても戻せる。
// 日付の見出しに添える言い方: 今日 / 明日 / あと3日
const when = (d) => { const n = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate())) / 864e5); return n < 0 ? "" : n === 0 ? t("asgn.today") : n === 1 ? t("asgn.tomorrow") : t("look.inDays", { n }); };
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const pad = (n) => String(n).padStart(2, "0");
const Check = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>;
const Hide = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0112 5c6 0 9.5 7 9.5 7a17 17 0 01-3 3.8M6.5 6.6A16.6 16.6 0 002.5 12S6 19 12 19a9.5 9.5 0 004.3-1" /></svg>;

export function TasksLook({ list, done, courses, open, setStatus, hide, unhide }) {
  const [late, setLate] = useState(false);
  const act = (a) => done ? [] : [
    { label: t("asgn.statusSubmitted"), color: T.green, icon: <Check />, onClick: () => { setStatus(a.id, "completed"); showToast(t("look.doneMsg", { title: a.title }), "success", { label: t("look.undo"), onClick: () => setStatus(a.id, a.st) }); } },
    ...(hide ? [{ label: t("look.hide"), color: "#8a8a93", icon: <Hide />, onClick: () => { hide(a.id); showToast(t("look.hiddenMsg", { title: a.title }), "success", { label: t("look.undo"), onClick: () => unhide(a.id) }); } }] : []),
  ];
  const line = (a, i) => {
    const co = courses.find((x) => x.id === a.cid), st = sMap()[a.st];
    const time = a.due ? `${a.due.getHours()}:${pad(a.due.getMinutes())}` : null;
    return (
      <Swipe key={a.id} actions={act(a)}>
        <Row first={i === 0} strong lines={2} title={a.title} onClick={() => open(a)} style={{ minHeight: 66 }}
          lead={<span aria-hidden style={{ width: 10, height: 10, borderRadius: 5, background: co?.col || T.accent }} />}
          sub={[time, co?.name || co?.code, a.st === "in_progress" ? st.l : null].filter(Boolean).join("・")} trail={<Chev />} />
      </Swipe>
    );
  };
  const group = (items) => [...new Map(items.map((a) => [dayKey(a.due), a.due])).entries()].sort((x, y) => x[1] - y[1]).map(([k, d]) => {
    const it = items.filter((a) => dayKey(a.due) === k), due = uDue(new Date(Math.max(...it.map((a) => a.due))));
    return (
      <section key={k} style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, margin: "0 16px 8px" }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600, letterSpacing: "-.01em", color: T.txH }}>{d.getMonth() + 1}/{d.getDate()}（{t("dow.s." + "日月火水木金土"[d.getDay()])}）</h2>
          <span style={{ fontSize: 15, fontWeight: 500, color: due.c }}>{!done && when(d)}</span>
        </div>
        <Card>{it.map(line)}</Card>
      </section>
    );
  });
  const dated = list.filter((a) => a.due), none = list.filter((a) => !a.due);
  const over = done ? [] : dated.filter((a) => a.due < NOW), next = done ? dated : dated.filter((a) => a.due >= NOW);
  return (
    <div data-lk-raw="">
      {over.length > 0 && <div style={{ marginBottom: 22 }}>
        <Card>
          <Row first strong onClick={() => setLate((p) => !p)} aria-expanded={late} title={<span style={{ color: T.red }}>{t("asgn.overdue")}</span>}
            trail={<><span style={{ fontSize: 16, color: T.txD }}>{over.length}</span><span style={{ display: "flex", transform: late ? "rotate(90deg)" : "none", transition: `transform .3s ${CURVE}` }}><Chev /></span></>} />
        </Card>
        <div style={{ display: "grid", gridTemplateRows: late ? "1fr" : "0fr", transition: `grid-template-rows .38s ${CURVE}` }}>
          <div style={{ overflow: "hidden", visibility: late ? "visible" : "hidden", transition: "visibility .38s" }}><div style={{ paddingTop: 18, marginBottom: -22 }}>{group(over)}</div></div>
        </div>
      </div>}
      {list.length === 0 && <div style={{ textAlign: "center", color: T.txD, padding: "56px 20px", fontSize: 16 }}>{done ? t("asgn.emptySubmitted") : t("asgn.emptyActive")}</div>}
      {group(next)}
      {none.length > 0 && <section style={{ marginBottom: 22 }}><Head big={false}>{t("asgn.noDeadlineSection")}</Head><Card>{none.map(line)}</Card></section>}
    </div>
  );
}
