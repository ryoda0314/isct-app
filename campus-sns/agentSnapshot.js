// 外部 AI エージェント API に渡す内容を、画面と同じデータから組む（送信は hooks/useAgentAccess.js）。
// 受け取る側の形は lib/agent-data.js の normalizeSnapshot。
import { buildFeedItems, feedWindow } from "./calendarItems.js";

// 端末の表示言語で中身が変わらないよう、文言は固定する
const LABELS={deadline:s=>s,exam:s=>s,sessionN:n=>`第${n}回`,makeup:dow=>`${dow}曜授業の振替`};
const UNSET="未設定";
const real=v=>v&&v!==UNSET?v:null;
const iso=d=>{const x=d?new Date(d):null;return x&&Number.isFinite(x.getTime())?x.toISOString():null;};

export function buildAgentSnapshot({getClasses,courses=[],asgn=[],hiddenAsgn=[],myExams=[],now=new Date()}){
  const {from}=feedWindow(now); // 先月 1 日より前に締め切られた課題は送らない
  const hidden=new Set(hiddenAsgn);
  return {
    courses:courses.map(c=>({
      id:c.id,code:c.codeRaw||c.code,name:c.name,year:c.year??null,
      quarters:c.quarters?.length?c.quarters:c.quarter?[c.quarter]:[],
      slots:[{period:real(c.per),room:real(c.room)},...(c.extraSlots||[]).map(s=>({period:real(s.per),room:real(s.room)}))].filter(s=>s.period),
      building:c.bldg||null,credits:c.credits??null,syllabusUrl:c.syllabusUrl||null,
    })),
    assignments:asgn.filter(a=>!hidden.has(a.id)&&(!a.due||new Date(a.due)>=from)).map(a=>({
      id:a.id,courseId:a.cid||null,title:a.title,description:a.desc?String(a.desc).slice(0,1500):null,
      due:iso(a.due),status:a.st,submittedAt:iso(a.sub),url:a.url||null,
    })),
    // 授業と試験の日時（休講・振替・自分で直した試験日も画面どおり）
    events:buildFeedItems({getClasses,courses,myExams,labels:LABELS,now}),
  };
}
