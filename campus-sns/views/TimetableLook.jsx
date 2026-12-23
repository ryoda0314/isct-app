import { T } from "../theme.js";
import { t } from "../i18n.js";
import { mix, readable } from "../look.js";
import { MHdr } from "../components/ScreenHeader.jsx";
import { Card, Head, Row, Round, Pull, Chev } from "../components/LookKit.jsx";

// 時間割（新しいデザイン）。授業は科目の色の淡い面だけで示し、枠線・グラデーション・上の帯は使わない
const room = (co) => `${co.room?.replace(/\s*\(.*?\)/g, "") || ""}${co.bldg && !co.building ? ` (${co.bldg})` : ""}`;
const Spin = ({ on }) => <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: on ? "spin 1s linear infinite" : "none" }}><path d="M21 2v6h-6" /><path d="M3 12a9 9 0 0 1 15-6.700L21 8" /><path d="M3 22v-6h6" /><path d="M21 12a9 9 0 0 1-15 6.700L3 16" /></svg>;
const Merge = ({ on }) => <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{on ? <rect x="4" y="3" width="16" height="18" rx="3" /> : <><rect x="4" y="3" width="16" height="7.5" rx="2.5" /><rect x="4" y="13.5" width="16" height="7.5" rx="2.5" /></>}</svg>;
const Pen = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9M16.5 3.500a2.1 2.1 0 013 3L7 19l-4 1 1-4z" /></svg>;

export function TimetableLook({ days, pdLabel, pdTimes, cells, todayIdx, courses, count, open, go, quarter, setQuarter, year, years, setYear, merged, toggleMerged, onRefresh, refresh, refreshing, onEdit, banner, hideGrid }) {
  return (<>
    <MHdr large title={t("nav.timetable")} right={
      <div style={{ display: "flex", gap: 8 }}>
        {onEdit && <Round label={t("tt.edit")} onClick={onEdit}><Pen /></Round>}
        <Round label={merged ? t("tt.merge") : t("tt.split")} onClick={toggleMerged}><Merge on={merged} /></Round>
        {onRefresh && <Round label={t("tt.refresh")} onClick={refresh}><Spin on={refreshing} /></Round>}
      </div>} />
    <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "0 12px calc(24px + var(--gnav-pad,0px))" }}>
      <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
      <div style={{ display: "flex", gap: 8, margin: "0 8px 16px" }}>
        <Pull label={`${quarter}Q`} title={t("look.quarter")} value={quarter} onChange={setQuarter} options={[1, 2, 3, 4].map((q) => ({ id: q, l: `${q}Q` }))} />
        <Pull label={`${year}${t("tt.yearSuffix")}`} title={t("look.year")} value={year} onChange={setYear} options={years.map((y) => ({ id: y, l: `${y}${t("tt.yearSuffix")}` }))} />
      </div>
      {banner}
      {!hideGrid && <div data-lk-raw="">
        <Card style={{ padding: "8px 8px 8px 4px", overflow: "visible" }}>
          <div style={{ display: "grid", gridTemplateColumns: "36px repeat(5,minmax(0,1fr))", gridTemplateRows: "auto repeat(5,1fr)", gap: 4 }}>
            <div />
            {days.map((d, i) => <div key={d} style={{ display: "flex", justifyContent: "center", paddingBottom: 4 }}><span style={{ minWidth: 28, height: 28, padding: "0 5px", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 600, background: i === todayIdx ? T.accent : "transparent", color: i === todayIdx ? "#fff" : T.txD }}>{t("dow.s." + d)}</span></div>)}
            {pdLabel.map((l, pi) => (
              <div key={l} style={{ gridColumn: 1, gridRow: pi + 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", paddingTop: 6 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: T.txH }}>{pi + 1}</span>
                {pdTimes[pi].split("–").map((x) => <span key={x} style={{ fontSize: 9.5, lineHeight: 1.35, color: T.txD, fontVariantNumeric: "tabular-nums" }}>{x}</span>)}
              </div>
            ))}
            {cells.map(({ di, pi, co, span }) => {
              const at = { gridColumn: di + 2, gridRow: `${pi + 2}/span ${span}`, minHeight: 84, borderRadius: 11 };
              if (!co) return <div key={`${pi}-${di}`} style={{ ...at, background: di === todayIdx ? `${T.accent}0d` : `${T.bg3}59` }} />;
              const n = count(co.id), face = mix(T.bg2, co.col, 0.17), ink = readable(co.col, face, T.txH, 4.5);
              return (
                <div key={`${pi}-${di}`} role="button" tabIndex={0} onClick={() => open(co)} style={{ ...at, position: "relative", padding: "7px 5px 6px 7px", background: face, cursor: "pointer", display: "flex", flexDirection: "column", overflow: "hidden" }}>
                  <div style={{ fontSize: 12, lineHeight: 1.28, fontWeight: 600, letterSpacing: "-.02em", color: ink, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: span > 1 ? 6 : 3, WebkitBoxOrient: "vertical", overflowWrap: "anywhere", paddingRight: n > 0 ? 4 : 0 }}>{co.name}</div>
                  <div style={{ marginTop: "auto", paddingTop: 3, fontSize: 10.5, lineHeight: 1.3, color: T.tx, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{room(co)}</div>
                  {n > 0 && <span aria-label={t("tt.countItems", { n })} style={{ position: "absolute", top: -1, right: -1, minWidth: 17, height: 17, borderRadius: "0 11px 0 9px", background: T.red, color: "#fff", fontSize: 10.5, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>{n}</span>}
                </div>
              );
            })}
          </div>
        </Card>
        <Head style={{ marginTop: 28 }}>{t("tt.enrolled")}</Head>
        <Card>
          {courses.map((co, i) => { const n = count(co.id); return (
            <div key={co.id} style={{ position: "relative" }}>
              <Row first={i === 0} title={co.name} sub={[co.code, co.per, room(co)].filter(Boolean).join("・")} onClick={() => open(co)}
                lead={<span aria-hidden style={{ width: 10, height: 10, borderRadius: 5, background: co.col }} />}
                trail={<>{n > 0 && <span style={{ fontSize: 15, fontWeight: 500, color: T.red, whiteSpace: "nowrap" }}>{t("tt.countItems", { n })}</span>}{co.bldg && co.building ? <span style={{ width: 34, flexShrink: 0 }} /> : <Chev />}</>} />
              {co.bldg && co.building && <button type="button" aria-label={t("look.wayTo", { b: co.bldg })} onClick={() => go(co.building)} style={{ position: "absolute", right: 8, top: "50%", marginTop: -20, width: 40, height: 40, border: "none", borderRadius: 20, background: "none", color: T.ink, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>
              </button>}
            </div>
          ); })}
        </Card>
      </div>}
    </div>
  </>);
}
