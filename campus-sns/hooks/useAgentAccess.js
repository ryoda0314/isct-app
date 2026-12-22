import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { isDemoMode } from '../demoMode.js';
import { makeClassResolver, matchMyExams } from '../calendarItems.js';
import { buildAgentSnapshot } from '../agentSnapshot.js';

// 外部 AI エージェント連携: 連携中のエージェントの一覧・解除と、授業・課題の送信。
// LMS はサーバーの IP を拒否するので、エージェントが読む内容はこの端末から送る（連携中の人だけ）。

const SENT_KEY = 'agentSnapshotSent'; // { hash, at } 最後に送った内容と、その取得時刻
const RECHECK_MS = 60 * 1000;         // エージェントにコードを教えてアプリに戻ってきたときに気づくため
const RESEND_MS = 60 * 60 * 1000;     // 中身が同じでも、取得時刻は 1 時間に 1 回まで更新する
const SYNC_DELAY = 5000;

const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return `${(h >>> 0).toString(36)}:${s.length}`; };
const readSent = () => { try { return JSON.parse(localStorage.getItem(SENT_KEY)) || {}; } catch { return {}; } };
const writeSent = (v) => { try { if (v) localStorage.setItem(SENT_KEY, JSON.stringify(v)); else localStorage.removeItem(SENT_KEY); } catch {} };

export function useAgentAccess({ enabled, dataAt, asgn, hiddenAsgn, courses, qDataAll, pastTTCache, medSessions, records }) {
  const [agents, setAgents] = useState(null); // null = 未取得
  const [exams, setExams] = useState(null);
  const checkedAt = useRef(0);
  const active = !!enabled && !isDemoMode();

  const apply = useCallback((list) => {
    if (!list.length) writeSent(null); // 解除でサーバー側の内容も消える。次に連携したら送り直す
    setAgents(list);
  }, []);

  const refresh = useCallback(async () => {
    if (!active) return;
    checkedAt.current = Date.now();
    try { const r = await fetch('/api/agent-access'); if (r.ok) apply((await r.json()).agents || []); } catch {}
  }, [active, apply]);

  useEffect(() => {
    if (!active) { setAgents(null); return; }
    refresh();
    const onVisible = () => { if (!document.hidden && Date.now() - checkedAt.current > RECHECK_MS) refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [active, refresh]);

  const revoke = useCallback(async (id) => {
    try {
      const r = await fetch('/api/agent-access', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
      if (!r.ok) return false;
      apply((await r.json()).agents || []);
      return true;
    } catch { return false; }
  }, [apply]);

  const on = active && !!agents?.length;

  useEffect(() => {
    if (!on || exams) return;
    fetch('/api/exams').then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setExams(d.exams || []); }).catch(() => {});
  }, [on, exams]);

  // 提出状況がまだ分からないうちは送らない（「未提出」と誤って伝えないため）
  const ready = on && !!dataAt && exams !== null && courses?.length > 0 && !asgn.some((a) => a.st === 'loading');

  const snapshot = useMemo(() => {
    if (!ready) return null;
    return buildAgentSnapshot({
      getClasses: makeClassResolver({ qDataAll, pastTTCache, courses, records, medSessions }),
      courses, asgn, hiddenAsgn, myExams: matchMyExams(exams, courses),
    });
  }, [ready, qDataAll, pastTTCache, courses, records, medSessions, asgn, hiddenAsgn, exams]);

  useEffect(() => {
    if (!snapshot) return;
    const hash = fnv(JSON.stringify(snapshot));
    const sent = readSent();
    if (sent.hash === hash && dataAt - (sent.at || 0) < RESEND_MS) return;
    const timer = setTimeout(async () => {
      try {
        const r = await fetch('/api/agent-access', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fetchedAt: dataAt, ...snapshot }) });
        if (r.ok) writeSent({ hash, at: dataAt });
        else if (r.status === 404) apply([]); // 別の端末で解除された
      } catch {}
    }, SYNC_DELAY);
    return () => clearTimeout(timer);
  }, [snapshot, dataAt, apply]);

  return { agents, refresh, revoke };
}
