// 外部 AI エージェント API の、キャンパスの便利機能（/api/agent/v1/{places,route,free-rooms,trains,library-hours,syllabus,academic-calendar}）。
// どれも誰が見ても同じ公開情報で、本人のデータは入らない。人の位置・予約者名・投稿などは出さない。
import { SPOT_CATS, getSpot, roomToSpot } from '../campus-sns/hooks/useLocationSharing.js';
import { NAV_SPOTS, haversine } from '../campus-sns/campusFootpaths.js';
import { computeRoute, navGraph } from '../campus-sns/campusRoute.js';
import { getAcademicInfo, getCurrentQuarter } from '../campus-sns/academicCalendar.js';
import { BadRequest, addDays, dayParam, range } from './agent-data.js';
import { fetchLibraryCalendar } from './api/library-hours.js';
import { departureMinutes, isJapaneseHoliday, jstNow, todayDayType } from './api/jp-calendar.js';
import { getStaticDestinationDepartures, searchStaticDestinations, staticOrigins } from './api/static-timetables.js';
import { loadRoomUse, parseRooms } from './free-rooms.js';
import { getSupabaseAdmin } from './supabase/server.js';
import { searchSyllabus } from './syllabus-search.js';

const norm = (s) => String(s || '').normalize('NFKC').toLowerCase().replace(/\s+/g, '');
const localDate = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(y, m - 1, d); }; // academicCalendar.js は端末の暦日で引く
const academicYear = (ymd) => Number(ymd.slice(0, 4)) - (Number(ymd.slice(5, 7)) < 4 ? 1 : 0);
const limitParam = (q, def, max) => {
  const v = q.get('limit');
  if (v == null || v === '') return def;
  if (!/^\d{1,3}$/.test(v) || Number(v) < 1) throw new BadRequest('limit must be a positive number');
  return Math.min(Number(v), max);
};
function clockParam(q, name) {
  const v = q.get(name);
  if (v == null || v === '') return null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(v);
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) throw new BadRequest(`${name} must be HH:MM (Japan time)`);
  return Number(m[1]) * 60 + Number(m[2]);
}

// ── 場所 ──
const PLACES = NAV_SPOTS.filter((s) => s.id && s.lat != null);
const CAT = Object.fromEntries(SPOT_CATS.map((c) => [c.id, c.label]));
const names = (s) => [s.id, s.label, s.short, s.label.replace(/（.*?）/g, '')].map(norm);

const outPlace = (s, from) => ({
  id: s.id, name: s.label, category: s.cat, category_name: CAT[s.cat] || null, lat: s.lat, lng: s.lng,
  ...(from ? { distance_m: Math.round(haversine(from, s)) } : {}),
  ...(s.meta ? { info: { genre: s.meta.genre || null, hours: s.meta.hours || null, closed: s.meta.closed || null, budget: s.meta.budget || null, description: s.meta.desc || null } } : {}),
  map_url: `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`,
});

/** 場所の ID・建物名・教室名・"緯度,経度" → { spot } か { pos } */
function resolvePlace(v, name) {
  const raw = String(v || '').trim().slice(0, 100);
  if (!raw) throw new BadRequest(`${name} is required: a place id, building name, room such as W5-104, or "lat,lng"`);
  const ll = /^(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/.exec(raw);
  if (ll) return { pos: { lat: Number(ll[1]), lng: Number(ll[2]) } };
  const key = norm(raw);
  const room = roomToSpot(raw.normalize('NFKC').toUpperCase());
  const spot = PLACES.find((s) => s.id === raw) || PLACES.find((s) => s.id === room?.id)
    || PLACES.find((s) => names(s).includes(key));
  if (spot) return { spot };
  const near = PLACES.filter((s) => norm(s.label).includes(key));
  if (near.length === 1) return { spot: near[0] };
  throw new BadRequest(near.length
    ? `${name} is ambiguous. Use one of these ids: ${near.slice(0, 8).map((s) => `${s.id} (${s.label})`).join(', ')}`
    : `${name} was not found. Search with /places?q=`);
}
const posOf = (p) => p.pos || { lat: p.spot.lat, lng: p.spot.lng };

function places(q) {
  const cat = q.get('category'), key = norm((q.get('q') || '').slice(0, 100));
  if (cat && !CAT[cat]) throw new BadRequest(`category must be one of ${Object.keys(CAT).join(', ')}`);
  const near = q.get('near') ? posOf(resolvePlace(q.get('near'), 'near')) : null;
  const room = key ? roomToSpot(String(q.get('q')).trim().normalize('NFKC').toUpperCase()) : null;
  let hits = PLACES.filter((s) => (!cat || s.cat === cat)
    && (!key || s.id === room?.id || names(s).some((n) => n === key) || norm(s.label).includes(key) || norm(s.meta?.genre).includes(key)));
  if (near) hits = hits.map((s) => [haversine(near, s), s]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  return { total: hits.length, places: hits.slice(0, limitParam(q, 20, 100)).map((s) => outPlace(s, near)) };
}

const ON_CAMPUS_M = 1500;
function route(q) {
  const from = resolvePlace(q.get('from'), 'from'), to = resolvePlace(q.get('to'), 'to');
  if (to.pos) throw new BadRequest('to must be a place, building or room, not coordinates');
  if (from.spot?.id === to.spot.id) throw new BadRequest('from and to are the same place');
  if (from.pos && haversine(from.pos, getSpot('main')) > ON_CAMPUS_M) throw new BadRequest('from is too far from the Ookayama campus. Walking routes cover the campus only.');
  const avoidStairs = q.get('avoid_stairs') === 'true';
  const r = computeRoute(navGraph(), { origin: from.pos ? '__gps__' : from.spot.id, destination: to.spot.id, gpsOriginPos: from.pos, avoidStairs });
  if (!r) return { found: false, notice: avoidStairs ? 'No route without stairs is known. Try again without avoid_stairs.' : 'No walking route is known between these places.' };
  const a = posOf(from), b = r.coords.at(-1);
  return {
    found: true,
    from: from.spot ? outPlace(from.spot) : from.pos, to: outPlace(to.spot),
    distance_m: r.distance, minutes: r.minutes, has_stairs: r.hasStairs,
    path: r.coords.map((p) => [Number(p.lat.toFixed(6)), Number(p.lng.toFixed(6))]),
    map_url: `https://www.google.com/maps/dir/?api=1&origin=${a.lat},${a.lng}&destination=${b.lat},${b.lng}&travelmode=walking`,
  };
}

// ── 空き教室 ──
const SLOTS = [['08:50', '10:30'], ['10:45', '12:25'], ['13:30', '15:10'], ['15:25', '17:05'], ['17:15', '18:55']];
const mins = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3));
const ROOM_TTL = 10 * 60 * 1000;
const SPECIAL = /実験|実習|研究|製図|工房|工場|計算機室|運動場|体育|柔道|剣道|テニス|プール/; // 自習に使えない部屋は勧めない
const roomCache = new Map(); // 年度 → { at, p }。集計は重いので、同じ実行環境では 10 分使い回す
function roomUse(year) {
  const hit = roomCache.get(year);
  if (hit && Date.now() - hit.at < ROOM_TTL) return hit.p;
  const p = loadRoomUse(year);
  roomCache.set(year, { at: Date.now(), p });
  p.catch(() => roomCache.delete(year));
  return p;
}

/** その日に行われる授業の時間割（振替を反映）: [{ q: 4, dow: '月' }]。授業の無い日は [] */
export function timetablesOn(ymd) {
  const d = localDate(ymd), info = getAcademicInfo(d);
  if (info.items.length || info.period) return info.items.filter((i) => i.type === 'class').map((i) => ({ q: i.q, dow: i.dow }));
  const dow = '日月火水木金土'[d.getDay()];
  return dow === '日' || dow === '土' || isJapaneseHoliday(ymd) ? [] : [{ q: getCurrentQuarter(d), dow }];
}

async function freeRooms(q, now) {
  const t = jstNow(new Date(now));
  const date = dayParam(q, 'date', t.ymd);
  const at = clockParam(q, 'time') ?? (date === t.ymd ? t.minutes : null);
  if (at == null) throw new BadRequest('time (HH:MM) is required when date is not today');
  const slot = SLOTS.findIndex(([, e]) => at < mins(e)); // 休み時間なら次のコマ
  if (slot < 0) throw new BadRequest('There are no class periods after 18:55. Give an earlier time, or another date and time.');

  const near = q.get('near') ? posOf(resolvePlace(q.get('near'), 'near')) : null;
  const building = q.get('building') ? resolvePlace(q.get('building'), 'building') : null;
  if (building?.pos) throw new BadRequest('building must be a building name or id');

  const year = academicYear(date);
  const [use, exams] = await Promise.all([
    roomUse(String(year)),
    getSupabaseAdmin().from('exam_schedules').select('period, room').eq('date', date).then(({ data, error }) => { if (error) throw new Error(error.message); return data || []; }),
  ]);
  if (!use.rooms.length) throw new BadRequest(`No room data for academic year ${year}`);

  const tables = timetablesOn(date);
  const busy = SLOTS.map((_, s) => new Set(tables.flatMap((x) => (use.occ[`${x.q}Q`]?.[x.dow]?.[s] || []).map((r) => r.room))));
  for (const e of exams) { // 試験で使う教室（"3-4" → 2 コマ目）
    const n = (String(e.period).match(/\d+/g) || []).map(Number);
    if (!n.length) continue;
    for (let s = Math.floor((n[0] - 1) / 2); s <= Math.floor((n.at(-1) - 1) / 2) && s < 5; s++) for (const r of parseRooms(e.room)) busy[Math.max(0, s)].add(r);
  }

  let list = use.rooms.filter((r) => r.campus === '大岡山' && !SPECIAL.test(r.room) && !busy[slot].has(r.room)).map((r) => {
    let last = slot;
    while (last < 4 && !busy[last + 1].has(r.room)) last++;
    const spot = roomToSpot(r.room);
    return { room: r.room, building: spot?.label || r.building, area: r.area, place_id: spot?.id || null, free_until: SLOTS[last][1], ...(near && spot?.lat != null ? { distance_m: Math.round(haversine(near, spot)) } : {}) };
  });
  // 本館は「本館」と「本館講義棟」に分かれているので、どちらで頼まれても両方を見る
  const same = (id) => (id === 'main_lec' ? 'main' : id);
  if (building) list = list.filter((r) => r.place_id && same(r.place_id) === same(building.spot.id));
  if (near) list.sort((a, b) => (a.distance_m ?? Infinity) - (b.distance_m ?? Infinity));
  return {
    date, period: `${slot * 2 + 1}-${slot * 2 + 2}`, start: SLOTS[slot][0], end: SLOTS[slot][1],
    class_day: tables.length > 0, total: list.length, rooms: list.slice(0, limitParam(q, 30, 200)),
    notice: `Based on the syllabus and the exam timetable (Ookayama campus only). Bookings, make-up classes and locked rooms are not known, so tell the user a room may still be in use.${tables.length ? '' : ' There are no regular classes on this day; buildings may be closed.'}`,
  };
}

// ── 電車（大岡山発） ──
function trains(q, now) {
  const origin = staticOrigins()[0];
  const want = (q.get('to') || '').trim().replace(/駅$/, '').slice(0, 50);
  if (!want) throw new BadRequest('to is required: a station name such as 目黒');
  const found = searchStaticDestinations(want).filter((s) => s.origin === origin.station);
  const exact = found.filter((s) => s.destTitle.replace(/\(.*\)$/, '') === want);
  const hit = exact.length === 1 ? exact[0] : found.length === 1 ? found[0] : null;
  if (!hit) throw new BadRequest(found.length ? `to is ambiguous: ${found.slice(0, 8).map((s) => s.destTitle).join(', ')}` : 'No direct train from Ookayama to that station is known (only stations reached without changing trains).');
  const t = jstNow(new Date(now)), after = clockParam(q, 'after') ?? t.minutes;
  const src = getStaticDestinationDepartures(hit.origin, hit.dest, todayDayType(t));
  const list = src.departures.map((d) => ({ d, m: departureMinutes(d.departureTime, after) })).filter((x) => x.m >= after).sort((a, b) => a.m - b.m);
  return {
    from: origin.title, to: hit.destTitle, date: t.ymd,
    trains: list.slice(0, limitParam(q, 5, 10)).map(({ d }) => ({ departs: d.departureTime, type: d.trainTypeTitle || null, bound_for: d.destination || null, minutes_on_train: d.requiredMin })),
    notice: 'Printed timetable, not live: delays and holiday-season schedules are not included.',
  };
}

// ── 図書館 ──
const LIBRARIES = { ookayama: '大岡山', suzukakedai: 'すずかけ台', ochanomizu: 'お茶の水', kohnodai: '国府台' };
async function libraryHours(q, now) {
  const r = range(q, now, 6);
  const cal = await fetchLibraryCalendar();
  if (cal.error) throw new Error('library calendar unavailable');
  const days = (v) => (Array.isArray(v) ? v : v ? [v.today, v.tomorrow].filter(Boolean) : []);
  return {
    ...r,
    libraries: Object.entries(LIBRARIES).map(([id, name]) => ({
      id, name,
      days: days(cal[id]).filter((d) => d.date >= r.from && d.date <= r.to).map((d) => ({ date: d.date, open: d.open, close: d.close, closed: !!d.closed })),
    })),
    notice: 'Days missing from the list are not known.',
  };
}

// ── シラバス ──
async function syllabus(q, now) {
  const word = (q.get('q') || '').trim();
  if (word.length < 2) throw new BadRequest('q must be at least 2 characters (course name or code)');
  const year = q.get('year') || String(academicYear(jstNow(new Date(now)).ymd)), quarter = q.get('quarter');
  if (!/^\d{4}$/.test(year)) throw new BadRequest('year must be a 4-digit academic year');
  if (quarter && !/^[1-4]$/.test(quarter)) throw new BadRequest('quarter must be 1, 2, 3 or 4');
  const rows = await searchSyllabus({ q: word, year, quarter: quarter || '' });
  return { year: Number(year), courses: rows.map((c) => ({ code: c.code, name: c.name, teacher: c.teacher || null, quarter: c.quarter || null, period: c.per || null, room: c.room || null, school: c.school || null, requirement: c.requirement || null, syllabus_url: c.syllabus_url || null })) };
}

// ── 学年暦 ──
function academicCalendar(q, now) {
  const r = range(q, now, 14), days = [];
  for (let ymd = r.from; ymd <= r.to; ymd = addDays(ymd, 1)) {
    const { items, period } = getAcademicInfo(localDate(ymd));
    if (!items.length && !period) continue;
    days.push({
      date: ymd, period: period?.l || null,
      classes: items.filter((i) => i.type === 'class').map((i) => ({ quarter: i.q, weekday: i.dow, session: i.n ?? null, makeup: i.sub })),
      notes: items.filter((i) => i.label).map((i) => ({ type: i.type, label: i.label })),
    });
  }
  return { ...r, days };
}

export const CAMPUS = {
  places, route, 'free-rooms': freeRooms, trains, 'library-hours': libraryHours, syllabus, 'academic-calendar': academicCalendar,
};
