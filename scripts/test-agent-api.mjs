// 外部 AI エージェント API（/api/agent/v1/*・/api/agent-access）の確認。本番の DB・メールには触らない。
//   node scripts/test-agent-api.mjs
// ルートはそのまま動かし、Supabase（PostgREST）と Resend だけをこのプロセス内の偽物に差し替える。
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// ── 差し替え ──
process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://fake-db.test';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'x';
process.env.RESEND_API_KEY = 're_test';
process.env.CRED_SECRET = 'test-secret';
const shim = `data:text/javascript,${encodeURIComponent(`
import s from ${JSON.stringify(import.meta.resolve('next/server.js'))};
export const NextResponse = s.NextResponse, NextRequest = s.NextRequest;
export const after = (fn) => { globalThis.__after.push(fn()); };
`)}`;
globalThis.__after = [];
registerHooks({ resolve: (spec, ctx, next) => (spec === 'next/server' ? { url: shim, shortCircuit: true } : next(spec, ctx)) });

const db = { exam_schedules: [], syllabus_courses: [], library_hours_cache: [], profiles: [], email_auth: [], email_verification: [], agent_auth_requests: [], agent_tokens: [], agent_snapshots: [], assignment_deadlines: [], rate: {} };
const mails = [];
let seq = 0;
const same = (a, b) => (typeof a === 'string' && /^\d{4}-\d\d-\d\dT/.test(a) ? Date.parse(a) - Date.parse(b) : typeof a === 'number' ? a - Number(b) : String(a) < b ? -1 : String(a) > b ? 1 : 0);
const OPS = { eq: (a, b) => same(a, b) === 0, lt: (a, b) => same(a, b) < 0, gt: (a, b) => same(a, b) > 0, in: (a, b) => b.slice(1, -1).split(',').includes(String(a)) };
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(String(input?.url || input)), method = init.method || 'GET', body = init.body ? JSON.parse(init.body) : null;
  const reply = (v, status = 200) => new Response(v === undefined ? null : JSON.stringify(v), { status, headers: { 'Content-Type': 'application/json' } });
  if (url.host === 'api.resend.com') { mails.push(body); return reply({ id: 'm' }); }
  assert.equal(url.host, 'fake-db.test', `unexpected request to ${url.host}`);
  const table = url.pathname.replace('/rest/v1/', '');
  if (table === 'rpc/rate_limit_hit') return reply(db.rate[body.p_key] = (db.rate[body.p_key] || 0) + body.p_increment);
  assert.ok(Array.isArray(db[table]), `unknown table ${table}`);
  const tests = [...url.searchParams].filter(([k]) => !['select', 'order', 'limit', 'on_conflict', 'columns', 'offset', 'or'].includes(k));
  const hit = (r) => tests.every(([k, v]) => { const i = v.indexOf('.'), op = OPS[v.slice(0, i)]; assert.ok(op, v); return r[k] != null && op(r[k], v.slice(i + 1)); });
  let rows = db[table].filter(hit);
  if (method === 'DELETE') db[table] = db[table].filter((r) => !hit(r));
  if (method === 'PATCH') rows.forEach((r) => Object.assign(r, body));
  if (method === 'POST') {
    const now = new Date().toISOString(), key = url.searchParams.get('on_conflict');
    rows = [body].flat().map((b) => {
      const old = key && db[table].find((r) => r[key] === b[key]);
      if (old) return Object.assign(old, b);
      const r = { ...(table === 'agent_tokens' ? { id: ++seq, last_used_at: null } : {}), ...(table === 'agent_auth_requests' ? { attempts: 0 } : {}), created_at: now, ...b };
      db[table].push(r); return r;
    });
  }
  if (table === 'syllabus_courses' && url.searchParams.get('or')) { const w = /ilike\.%(.*?)%/.exec(url.searchParams.get('or'))[1]; rows = rows.filter((r) => r.name.includes(w) || r.code.includes(w)); }
  if (/id\.desc/.test(url.searchParams.get('order') || '')) rows = [...rows].sort((a, b) => b.id - a.id);
  const cols = url.searchParams.get('select');
  if (cols && cols !== '*') rows = rows.map((r) => Object.fromEntries(cols.split(',').map((c) => [c.trim(), r[c.trim()] ?? null])));
  return method === 'GET' || cols ? reply(rows) : reply(undefined, 204);
};

const { NextRequest } = (await import('next/server.js')).default;
const load = async (p) => import(`../app/api/${p}/route.js`);
const [reqR, verR, tokR, resR, accR, specR, linkR] = await Promise.all(['agent/v1/auth/request', 'agent/v1/auth/verify', 'agent/v1/auth/token', 'agent/v1/[resource]', 'agent-access', 'agent/v1/openapi.json', 'auth/email/link'].map(load));
const { createSessionToken } = await import('../lib/auth/session.js');
const { RESOURCES, normalizeSnapshot, freshness } = await import('../lib/agent-data.js');
const { CAMPUS, timetablesOn } = await import('../lib/agent-campus.js');
const { buildAgentSnapshot } = await import('../campus-sns/agentSnapshot.js');
const { makeClassResolver } = await import('../campus-sns/calendarItems.js');
const { middleware } = await import('../middleware.js');

const call = async (handler, method, path, { body, token, cookie, params } = {}) => {
  const headers = { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(cookie ? { cookie: `campus_session=${cookie}` } : {}) };
  const r = await handler(new NextRequest(`http://app.test/api/${path}`, { method, headers, ...(body ? { body: JSON.stringify(body) } : {}) }), { params: Promise.resolve(params || {}) });
  await Promise.all(globalThis.__after.splice(0));
  return { status: r.status, body: await r.json() };
};
const ask = (email, client_name = 'Muse') => call(reqR.POST, 'POST', 'agent/v1/auth/request', { body: { email, client_name } });
const verify = (request_id, code) => call(verR.POST, 'POST', 'agent/v1/auth/verify', { body: { request_id, code } });
const get = (resource, token, qs = '') => call(resR.GET, 'GET', `agent/v1/${resource}${qs}`, { token, params: { resource } });
const lastCode = () => />\s*(\d{8})\s*</.exec(mails.at(-1).html)[1];
const connect = async (name) => { const r = await ask('a@example.com', name); return (await verify(r.body.request_id, lastCode())).body.access_token; };
const resetRate = () => { db.rate = {}; };

const later = (days) => new Date(Date.now() + days * 86400000).toISOString();
db.profiles.push({ moodle_id: 1, name: 'A', banned: false, sessions_valid_after: null }, { moodle_id: 2, name: 'B', banned: false, sessions_valid_after: null });
db.email_auth.push({ email: 'a@example.com', login_id: 'la', moodle_id: 1 }, { email: 'b@example.com', login_id: 'lb', moodle_id: 2 });
db.assignment_deadlines.push(
  { moodle_user_id: 1, assignment_id: 'ma_9', title: '第1回レポート', course_id: 'mc_1', due_at: later(2) },
  { moodle_user_id: 1, assignment_id: 'exam_3', title: '線形代数', course_id: null, due_at: later(3) },
  { moodle_user_id: 2, assignment_id: 'ma_5', title: '他人の課題', course_id: 'mc_2', due_at: later(2) },
);

// ── 認証 ──
{
  const known = await ask(' A@Example.com ', 'Muse <b>\n"x"'), unknown = await ask('nobody@example.com');
  assert.deepEqual([known.status, unknown.status], [202, 202]);
  assert.deepEqual(Object.keys(known.body), Object.keys(unknown.body));
  assert.equal(known.body.message, unknown.body.message);
  assert.equal(mails.length, 1);
  assert.equal(mails[0].to, 'a@example.com');
  assert.ok(!mails[0].html.includes('<b>') && mails[0].html.includes('&#60;b&#62;'), 'agent name is escaped');
  assert.ok(!JSON.stringify(db.agent_auth_requests).includes(lastCode()), 'code is not stored in plain text');

  const code = lastCode(), wrong = code === '00000000' ? '11111111' : '00000000';
  assert.equal((await verify(unknown.body.request_id, code)).body.error.code, 'invalid_code');
  assert.equal((await verify(known.body.request_id, wrong)).status, 400);
  const ok = await verify(known.body.request_id, `${code.slice(0, 4)} ${code.slice(4)}`);
  assert.equal(ok.status, 200);
  assert.ok(!JSON.stringify(db.agent_tokens).includes(ok.body.access_token), 'token is not stored in plain text');
  assert.equal((await verify(known.body.request_id, code)).status, 400, 'a code works once');

  const r2 = await ask('a@example.com'), c2 = lastCode();
  const tries = await Promise.all(Array.from({ length: 12 }, () => verify(r2.body.request_id, c2 === '00000000' ? '11111111' : '00000000')));
  assert.ok(tries.every((t) => t.status === 400) && db.agent_auth_requests[0].attempts <= 5);
  while (db.agent_auth_requests[0].attempts < 5) await verify(r2.body.request_id, wrong);
  assert.equal((await verify(r2.body.request_id, c2)).status, 400, 'locked after 5 tries');

  const r3 = await ask('a@example.com'), c3 = lastCode();
  db.agent_auth_requests.find((r) => r.id === r3.body.request_id).expires_at = later(-1);
  assert.equal((await verify(r3.body.request_id, c3)).status, 400, 'expired code');

  resetRate();
  const many = []; for (let i = 0; i < 6; i++) many.push((await ask('nobody@example.com')).status);
  assert.deepEqual(many, [202, 202, 202, 202, 202, 429]);
  assert.equal((await ask('bad')).status, 400);
  assert.equal((await ask('a@example.com', ' \n ')).status, 400);
  resetRate();
  console.log('ok  auth');
}

// ── 読み取り: 送信前は締切だけ、送信後はぜんぶ。他人の分は出ない ──
const cookieA = createSessionToken('la', 1), cookieB = createSessionToken('lb', 2);
{
  db.agent_tokens = [];
  const token = await connect('Muse');
  assert.equal((await get('overview')).status, 401);
  assert.equal((await get('overview', `sta_${'x'.repeat(43)}`)).status, 401);
  assert.equal((await get('constructor', token)).status, 404);

  const before = (await get('overview', token)).body;
  assert.equal(before.freshness.complete, false);
  assert.deepEqual(before.data.assignments.map((a) => [a.title, a.status]), [['第1回レポート', 'unknown']]);
  assert.deepEqual(before.data.exams.map((e) => e.title), ['線形代数']);

  const snap = { fetchedAt: Date.now(), courses: [{ id: 'mc_1', code: 'MTH.B211', name: '幾何学概論', year: 2026, quarters: [3, 4], slots: [{ period: '月1-2', room: 'M-110' }], secret: 1 }],
    assignments: [{ id: 'ma_9', courseId: 'mc_1', title: '第1回レポート', status: 'completed', due: later(2), url: 'javascript:alert(1)' }, { id: 'ma_10', courseId: 'mc_1', title: '期限なし', status: 'not_started', due: null }], events: [] };
  const put = (cookie, body) => call(accR.PUT, 'PUT', 'agent-access', { cookie, body });
  assert.equal((await put(cookieB, snap)).status, 404, 'nothing is stored for users without an agent');
  assert.equal((await put(null, snap)).status, 401);
  assert.equal((await put(cookieA, snap)).status, 200);
  assert.equal((await put(cookieA, { ...snap, fetchedAt: snap.fetchedAt - 60000, courses: [] })).body.ignored, true, 'older data from another device is ignored');
  assert.equal(db.agent_snapshots.length, 1);
  assert.ok(!JSON.stringify(db.agent_snapshots).includes('secret'));

  const all = (await get('assignments', token, '?status=all')).body;
  assert.equal(all.freshness.complete, true);
  assert.deepEqual(all.data.assignments.map((a) => [a.id, a.status, a.course.name, a.url]), [['ma_9', 'submitted', '幾何学概論', null], ['ma_10', 'not_started', '幾何学概論', null]]);
  assert.deepEqual((await get('assignments', token)).body.data.assignments.map((a) => a.id), ['ma_10']);
  for (const [r, qs] of [['schedule', '?from=2026-02-31'], ['schedule', '?from=2026-01-01&to=2026-12-31'], ['exams', '?from=2026-02-02&to=2026-02-01'], ['assignments', '?status=x'], ['courses', '?quarter=5']]) assert.equal((await get(r, token, qs)).status, 400, r + qs);
  console.log('ok  read');

  // ── 解除 ──
  const second = await connect('Other');
  const agents = (await call(accR.GET, 'GET', 'agent-access', { cookie: cookieA })).body.agents;
  assert.deepEqual(agents.map((a) => a.client_name), ['Other', 'Muse']);
  assert.ok(!('token_hash' in agents[0]));
  await call(accR.DELETE, 'DELETE', 'agent-access', { cookie: cookieB, body: { id: agents[1].id } });
  assert.equal((await get('courses', token)).status, 200, "another user can't revoke it");
  await call(accR.DELETE, 'DELETE', 'agent-access', { cookie: cookieA, body: { id: agents[1].id } });
  assert.equal((await get('courses', token)).status, 401);
  assert.equal(db.agent_snapshots.length, 1);
  assert.equal((await call(tokR.DELETE, 'DELETE', 'agent/v1/auth/token', { token: second })).status, 200);
  assert.equal(db.agent_snapshots.length, 0, 'stored data goes with the last agent');

  resetRate();
  const t3 = await connect('Muse');
  db.profiles[0].banned = true; assert.equal((await get('courses', t3)).status, 401, 'banned'); db.profiles[0].banned = false;
  db.profiles[0].sessions_valid_after = later(0.001); assert.equal((await get('courses', t3)).status, 401, 'all sessions revoked'); db.profiles[0].sessions_valid_after = null;
  assert.equal((await get('courses', t3)).status, 200);
  db.agent_tokens[0].expires_at = later(-1); assert.equal((await get('courses', t3)).status, 401, 'expired'); db.agent_tokens[0].expires_at = later(1);
  assert.equal((await call(linkR.DELETE, 'DELETE', 'auth/email/link', { cookie: cookieA })).status, 200);
  assert.equal((await get('courses', t3)).status, 401, 'unlinking the email disconnects agents');
  db.email_auth.push({ email: 'a@example.com', login_id: 'la', moodle_id: 1 });
  console.log('ok  revoke');
}

// ── 画面のデータ → 送る形 → API の応答（日時は日本時間） ──
{
  const now = new Date('2026-12-14T03:00:00Z');
  const course = { id: 'mc_1', code: 'MTH.B211', codeRaw: 'MTH.B211-01', name: '幾何学概論', year: 2026, quarter: 4, quarters: [4], per: '月1-2', periodStart: 1, periodEnd: 2, room: 'M-110', bldg: '本館1F', extraSlots: [] };
  const TT = Array.from({ length: 5 }, () => Array(5).fill(null)); TT[0][0] = course;
  const snap = normalizeSnapshot(JSON.parse(JSON.stringify(buildAgentSnapshot({
    now, courses: [course], hiddenAsgn: ['ma_h'],
    getClasses: makeClassResolver({ qDataAll: { 4: { C: [course], TT } }, courses: [course] }),
    asgn: [{ id: 'ma_1', cid: 'mc_1', title: 'レポート', desc: 'x'.repeat(5000), due: new Date('2026-12-13T14:59:00Z'), st: 'in_progress' }, { id: 'ma_h', title: '非表示', due: null, st: 'not_started' }, { id: 'ma_old', title: '古い', due: new Date('2026-04-01'), st: 'not_started' }],
    myExams: [{ id: 7, name: '幾何学概論', code: 'MTH.B211', date: '2027-02-01', period: '1-2', room: 'M-110' }, { id: 8, name: '時限不明', date: '2027-02-02', period: '集中' }],
  }))));
  assert.deepEqual(snap.assignments.map((a) => [a.id, a.description.length]), [['ma_1', 1500]]);
  const run = (name, qs) => RESOURCES[name](snap, new URLSearchParams(qs), now.getTime());
  const cls = run('schedule', 'from=2026-12-14&to=2027-01-31').classes;
  assert.ok(cls.length >= 3, `classes: ${cls.length}`);
  assert.match(cls[0].start_at, /T08:50:00\+09:00$/);
  assert.match(cls[0].end_at, /T10:30:00\+09:00$/);
  assert.deepEqual(cls[0].course, { id: 'mc_1', code: 'MTH.B211-01', name: '幾何学概論' });
  const o = run('overview', '');
  assert.deepEqual([o.from, o.to], ['2026-12-14', '2026-12-21']);
  assert.deepEqual(o.assignments.map((a) => [a.id, a.due_at, a.overdue]), [['ma_1', '2026-12-13T23:59:00+09:00', true]]);
  assert.deepEqual(run('exams', '').exams.map((e) => [e.date, e.start_at]), [['2027-02-01', '2027-02-01T08:50:00+09:00'], ['2027-02-02', null]]);
  assert.equal(run('courses', 'year=2026&quarter=4').courses.length, 1);
  assert.equal(run('courses', 'quarter=1').courses.length, 0);
  assert.equal(freshness('2026-12-10T00:00:00Z', now.getTime()).stale, true);
  assert.equal(freshness('2026-12-13T12:00:00Z', now.getTime()).stale, false);
  console.log('ok  snapshot');
}

// ── キャンパスの便利機能 ──
{
  const at = (s) => Date.parse(`${s}+09:00`), run = async (name, qs, now = at('2026-12-14T10:35:00')) => CAMPUS[name](new URLSearchParams(qs), now);
  const bad = (name, qs, re, now) => assert.rejects(async () => run(name, qs, now), (e) => e.constructor.name === 'BadRequest' && re.test(e.message), `${name}?${qs}`);

  // 場所と道順
  assert.equal((await run('places', 'q=W5-104')).places[0].id, 'w5');
  assert.ok((await run('places', 'category=restaurant&limit=100')).places.every((p) => p.category === 'restaurant' && !('rules' in p.info)));
  const near = (await run('places', 'near=本館&category=facility')).places.map((p) => p.distance_m);
  assert.deepEqual(near, [...near].sort((a, b) => a - b));
  await bad('places', 'category=x', /category/);
  const r = await run('route', 'from=eki&to=W5-104');
  assert.ok(r.found && r.to.id === 'w5' && r.distance_m > 100 && r.distance_m < 1500 && r.minutes >= 1 && r.path.length > 2, JSON.stringify(r).slice(0, 200));
  assert.ok((await run('route', 'from=35.60752,139.68588&to=本館')).found);
  await bad('route', 'from=35.68,139.76&to=本館', /too far/);
  await bad('route', 'from=本館&to=main', /same place/);
  await bad('route', 'from=本館&to=自販機', /ambiguous/);
  await bad('route', 'from=本館&to=どこか', /not found/);
  await bad('route', 'to=本館', /from is required/);

  // 空き教室: 2026-12-14(月) は 4Q の授業日。10:35 は休み時間なので次の 3-4 限を見る
  assert.deepEqual(timetablesOn('2026-12-14').map((x) => x.q), [4]);
  const dow = timetablesOn('2026-12-14')[0].dow;
  const cls = (room, a, b) => ({ year: '2026', quarter: '4Q', day: dow, code: 'X.A101', name: '授業', room, period_start: a, period_end: b });
  db.syllabus_courses.push(cls('M-110(H111)', 3, 4), cls('M-178', 5, 6), cls('W5-104', 9, 10), { ...cls('W5-106', 3, 4), quarter: '1Q' }, cls('G1-101', 9, 10), cls('西4号館実験室', 9, 10));
  db.exam_schedules.push({ date: '2027-02-01', period: '3-4', room: 'M-110,W5-104（詳細はLMS要確認）' });
  const free = await run('free-rooms', '');
  assert.deepEqual([free.period, free.start, free.class_day], ['3-4', '10:45', true]);
  assert.deepEqual(Object.fromEntries(free.rooms.map((x) => [x.room, x.free_until])), { 'M-178': '12:25', 'W5-104': '17:05', 'W5-106': '18:55' });
  assert.deepEqual((await run('free-rooms', 'building=西5号館')).rooms.map((x) => x.room).sort(), ['W5-104', 'W5-106']);
  assert.equal((await run('free-rooms', 'near=本館')).rooms[0].room, 'M-178');
  assert.deepEqual((await run('free-rooms', 'date=2027-02-01&time=11:00')).rooms.map((x) => x.room).sort(), ['M-178', 'W5-106'], 'exam rooms are not free');
  const off = await run('free-rooms', 'date=2026-12-29&time=11:00');
  assert.deepEqual([off.class_day, off.total], [false, 4]);
  await bad('free-rooms', 'date=2026-12-15', /time/);
  await bad('free-rooms', 'time=25:00', /HH:MM/);
  await bad('free-rooms', '', /18:55/, at('2026-12-14T19:00:00'));

  // 電車・図書館・シラバス・学年暦
  const tr = await run('trains', 'to=目黒駅');
  assert.equal(tr.trains.length, 5);
  assert.ok(tr.trains.every((x) => x.departs >= '10:35' && x.minutes_on_train > 0));
  await bad('trains', 'to=札幌', /No direct train/);
  await bad('trains', '', /required/);
  db.library_hours_cache.push({ id: 1, fetched_at: new Date().toISOString(), data: { ookayama: [{ date: '2026-12-14', open: '08:45', close: '23:00', closed: false }, { date: '2027-03-01' }], suzukakedai: [], ochanomizu: { today: { date: '2026-12-14', closed: true, open: null, close: null }, tomorrow: null }, kohnodai: null } });
  const lib = (await run('library-hours', '')).libraries;
  assert.deepEqual(lib.map((l) => l.days.length), [1, 0, 1, 0]);
  assert.equal(lib[0].days[0].close, '23:00');
  assert.equal((await run('syllabus', 'q=授業')).courses.length, 6);
  await bad('syllabus', 'q=a', /2 characters/);
  const cal = (await run('academic-calendar', 'from=2026-12-14&to=2026-12-29')).days;
  assert.ok(cal[0].classes.some((c) => c.quarter === 4) && cal.at(-1).period === '冬休み');

  // HTTP でも、トークンが要る
  resetRate();
  const token = await connect('Muse');
  assert.equal((await get('places', null, '?q=w5')).status, 401);
  assert.equal((await get('places', token, '?q=w5')).body.data.places[0].id, 'w5');
  assert.equal((await get('route', token, '?from=x&to=w5')).status, 400);
  console.log('ok  campus tools');
}

// ── 仕様と middleware ──
{
  const spec = (await call(specR.GET, 'GET', 'agent/v1/openapi.json')).body;
  assert.equal(spec.servers[0].url, 'http://app.test/api/agent/v1');
  assert.deepEqual([...Object.keys(RESOURCES), ...Object.keys(CAMPUS)].sort(), Object.keys(spec.paths).filter((p) => !p.startsWith('/auth/')).map((p) => p.slice(1)).sort());
  for (const [, name] of JSON.stringify(spec).matchAll(/#\/components\/schemas\/(\w+)/g)) assert.ok(spec.components.schemas[name], name);
  const mw = (path) => middleware(new NextRequest(`http://app.test${path}`, { method: 'POST', headers: { origin: 'https://agent.example', host: 'app.test' } })).status;
  assert.equal(mw('/api/agent/v1/auth/request'), 200);
  assert.equal(mw('/api/agent-access'), 403, 'cookie routes keep the CSRF check');
  console.log('ok  openapi, middleware');
}
process.exit(0); // middleware.js の掃除タイマーが残るため
