import { publicGate, publicCache } from '../../../../lib/public-api.js';
import { searchSyllabus } from '../../../../lib/syllabus-search.js';

async function handleGET(req) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || '';
  if (q.length < 2) return Response.json({ courses: [] });
  try {
    return Response.json({ courses: await searchSyllabus({ q, year: searchParams.get('year') || '2026', quarter: searchParams.get('quarter') || '' }) });
  } catch (e) {
    console.error('[syllabus-search]', e.message);
    return Response.json({ courses: [] });
  }
}

// 未ログインにも公開（ログイン任意化）。誰が見ても同じ結果なので CDN に 600 秒キャッシュさせる。
// 入口の判定（guest_access の非常停止）と Cache-Control は lib/public-api.js。
export async function GET(req) {
  const gate = await publicGate(req);
  if (gate) return gate;
  return publicCache(await handleGET(req), 600);
}
