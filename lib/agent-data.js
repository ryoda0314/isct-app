// 外部 AI エージェント API（/api/agent/v1/*）のデータ整形。DB にも Next にも触らない（scripts/test-agent-api.mjs で確認）。
import { roomToSpot } from '../campus-sns/hooks/useLocationSharing.js';

const DAY = 86400000;
const JST = 9 * 3600000;
const STALE_MS = 48 * 3600000;
const MAX = { courses: 400, assignments: 400, events: 3000 };
const MAX_RANGE_DAYS = 62;

const str = (v, max) => (v == null || v === '' ? null : String(v).slice(0, max));
const list = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);
const int = (v) => (v != null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null);
const isoOrNull = (v) => { const ms = v ? Date.parse(v) : NaN; return Number.isFinite(ms) ? new Date(ms).toISOString() : null; };
const httpUrl = (v) => (typeof v === 'string' && /^https?:\/\//.test(v) ? v.slice(0, 500) : null);

/** ISO 時刻 → 日本時間の表記（2026-12-23T08:50:00+09:00） */
export const toJst = (iso) => (iso ? new Date(Date.parse(iso) + JST).toISOString().slice(0, 19) + '+09:00' : null);
const jstDate = (ms) => new Date(ms + JST).toISOString().slice(0, 10);

export function isYmd(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const ms = Date.parse(`${s}T00:00:00Z`);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === s; // 2026-02-31 をはじく
}

// ── 端末から届いたスナップショット → 保存する形（知らない項目は捨てる） ──
const STATUS = { completed: 'submitted', in_progress: 'in_progress', not_started: 'not_started' };

export function normalizeSnapshot(body) {
  const courses = list(body?.courses, MAX.courses).filter((c) => c?.id && c?.name).map((c) => ({
    id: String(c.id).slice(0, 60),
    code: str(c.code, 60),
    name: String(c.name).slice(0, 200),
    year: int(c.year),
    quarters: list(c.quarters, 4).map(Number).filter((q) => q >= 1 && q <= 4),
    slots: list(c.slots, 12).filter((s) => s?.period).map((s) => ({ period: String(s.period).slice(0, 40), room: str(s.room, 100) })),
    building: str(c.building, 60),
    credits: int(c.credits),
    syllabus_url: httpUrl(c.syllabusUrl),
  }));
  const assignments = list(body?.assignments, MAX.assignments).filter((a) => a?.id && a?.title).map((a) => ({
    id: String(a.id).slice(0, 60),
    course_id: str(a.courseId, 60),
    title: String(a.title).slice(0, 300),
    description: str(a.description, 1500),
    due_at: isoOrNull(a.due),
    status: STATUS[a.status] || 'unknown',
    submitted_at: isoOrNull(a.submittedAt),
    url: httpUrl(a.url),
  }));
  const events = list(body?.events, MAX.events).map((e) => {
    if (!e || (e.k !== 'class' && e.k !== 'exam') || !e.id || !e.t) return null;
    const base = { kind: e.k, id: String(e.id).slice(0, 120), title: String(e.t).slice(0, 200), room: str(e.l, 200), detail: str(e.d, 300) };
    if (e.allDay) return isYmd(e.s) ? { ...base, date: e.s, start_at: null, end_at: null } : null;
    const start = isoOrNull(e.s);
    return start ? { ...base, date: jstDate(Date.parse(start)), start_at: start, end_at: isoOrNull(e.e) } : null;
  }).filter(Boolean);
  return { courses, assignments, events };
}

/**
 * まだ端末から届いていないときの代わり: 締切通知用の assignment_deadlines（ふだんから入っている）だけで組む。
 * この表は提出済みかどうかを知らないので status は unknown。
 */
export function snapshotFromDeadlines(rows) {
  const courseNo = (r) => str(r.course_id, 60);
  const assignments = [], events = [];
  for (const r of rows || []) {
    const id = String(r.assignment_id), at = isoOrNull(r.due_at);
    if (!at) continue;
    if (id.startsWith('exam_')) events.push({ kind: 'exam', id, title: r.title, room: null, detail: null, date: jstDate(Date.parse(at)), start_at: at, end_at: null });
    else assignments.push({ id, course_id: courseNo(r), title: r.title, description: null, due_at: at, status: 'unknown', submitted_at: null, url: null });
  }
  return { courses: [], assignments, events };
}

// ── 取り出し ──
export class BadRequest extends Error {}

export function dayParam(q, name, fallback) {
  const v = q.get(name);
  if (v == null || v === '') return fallback;
  if (!isYmd(v)) throw new BadRequest(`${name} must be a date in YYYY-MM-DD (Japan time)`);
  return v;
}
export const addDays = (ymd, n) => new Date(Date.parse(`${ymd}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

export function range(q, now, defaultDays) {
  const from = dayParam(q, 'from', jstDate(now));
  const to = dayParam(q, 'to', addDays(from, defaultDays));
  if (to < from) throw new BadRequest('to must not be earlier than from');
  if (Date.parse(to) - Date.parse(from) > MAX_RANGE_DAYS * DAY) throw new BadRequest(`the range can be at most ${MAX_RANGE_DAYS} days`);
  return { from, to };
}

const courseRef = (snap, id) => {
  const c = id && snap.courses.find((x) => x.id === id);
  return c ? { id: c.id, code: c.code, name: c.name } : id ? { id, code: null, name: null } : null;
};
const byStart = (a, b) => (a.start_at || a.date).localeCompare(b.start_at || b.date);
const outEvent = (snap) => (e) => {
  const out = { id: e.id, title: e.title, date: e.date, start_at: toJst(e.start_at), end_at: toJst(e.end_at), room: e.room, place_id: roomToSpot(e.room)?.id || null, detail: e.detail };
  // 授業の id は「コースID_日付_時限」（campus-sns/calendarItems.js）
  if (e.kind === 'class') out.course = courseRef(snap, snap.courses.find((c) => e.id.startsWith(`${c.id}_`))?.id);
  return out;
};
const outAssignment = (snap, now) => ({ course_id, due_at, submitted_at, ...a }) => ({
  ...a, course: courseRef(snap, course_id), due_at: toJst(due_at), submitted_at: toJst(submitted_at),
  overdue: !!due_at && a.status !== 'submitted' && Date.parse(due_at) < now,
});

function events(snap, kind, { from, to }) {
  return snap.events.filter((e) => e.kind === kind && e.date >= from && e.date <= to).sort(byStart).map(outEvent(snap));
}

function assignmentList(snap, q, now) {
  const status = q.get('status') || 'open';
  if (!['open', 'submitted', 'all'].includes(status)) throw new BadRequest('status must be open, submitted or all');
  const before = dayParam(q, 'due_before', null);
  const course = q.get('course_id');
  return snap.assignments
    .filter((a) => status === 'all' || (status === 'submitted') === (a.status === 'submitted'))
    .filter((a) => !course || a.course_id === course)
    .filter((a) => !before || (a.due_at && jstDate(Date.parse(a.due_at)) <= before))
    .sort((a, b) => (a.due_at || '9').localeCompare(b.due_at || '9')) // 期限なしは最後
    .map(outAssignment(snap, now));
}

function courseList(snap, q) {
  const year = q.get('year'), quarter = q.get('quarter');
  if (year && !/^\d{4}$/.test(year)) throw new BadRequest('year must be a 4-digit academic year');
  if (quarter && !/^[1-4]$/.test(quarter)) throw new BadRequest('quarter must be 1, 2, 3 or 4');
  return snap.courses.filter((c) => (!year || c.year === Number(year)) && (!quarter || c.quarters.includes(Number(quarter))));
}

export const RESOURCES = {
  courses: (snap, q) => ({ courses: courseList(snap, q) }),
  schedule: (snap, q, now) => { const r = range(q, now, 7); return { ...r, classes: events(snap, 'class', r) }; },
  exams: (snap, q, now) => { const r = range(q, now, MAX_RANGE_DAYS); return { ...r, exams: events(snap, 'exam', r) }; },
  assignments: (snap, q, now) => ({ assignments: assignmentList(snap, q, now) }),
  overview: (snap, q, now) => {
    const r = range(q, now, 7);
    return {
      ...r,
      classes: events(snap, 'class', r),
      exams: events(snap, 'exam', { from: r.from, to: addDays(r.from, MAX_RANGE_DAYS) }),
      // 期間内が締切の未提出と、すでに締切を過ぎた未提出（overdue: true）
      assignments: assignmentList(snap, new URLSearchParams({ due_before: r.to }), now),
    };
  },
};

/** すべての応答に付ける「いつの情報か」。エージェントが古い内容を最新と言わないように */
export function freshness(syncedAt, now) {
  if (!syncedAt) return { synced_at: null, stale: true, complete: false, notice: 'Only upcoming deadlines are available and submission status is unknown. Ask the user to open the ScienceTokyo App once; classes, courses and full assignment details appear within about a minute.' };
  const stale = now - Date.parse(syncedAt) > STALE_MS;
  return { synced_at: toJst(syncedAt), stale, complete: true, ...(stale ? { notice: 'This data is more than 48 hours old. Tell the user, and ask them to open the ScienceTokyo App to refresh it.' } : {}) };
}
