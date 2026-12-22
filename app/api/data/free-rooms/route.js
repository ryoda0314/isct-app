import { publicGate, publicCache } from '../../../../lib/public-api.js';
import { loadRoomUse } from '../../../../lib/free-rooms.js';

// 空き教室ファインダー API。集計は lib/free-rooms.js
async function handleGET(req) {
  const { searchParams } = new URL(req.url);
  const year = (searchParams.get('year') || '2026').slice(0, 8).replace(/[^0-9]/g, '');
  if (!year) return Response.json({ error: 'invalid year' }, { status: 400 });
  try {
    return Response.json(await loadRoomUse(year));
  } catch (e) {
    console.error('[free-rooms]', e.message);
    return Response.json({ error: 'query failed' }, { status: 500 });
  }
}

// 未ログインにも公開（ログイン任意化）。誰が見ても同じ結果なので CDN に 60 秒キャッシュさせる。
// 入口の判定（guest_access の非常停止）と Cache-Control は lib/public-api.js。
export async function GET(req) {
  const gate = await publicGate(req);
  if (gate) return gate;
  return publicCache(await handleGET(req), 60);
}
