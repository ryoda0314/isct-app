import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { requireSession } from '../../../lib/auth/require-auth.js';
import { listAgents, revokeAgent } from '../../../lib/agent-access.js';
import { normalizeSnapshot } from '../../../lib/agent-data.js';
import { getSupabaseAdmin } from '../../../lib/supabase/server.js';

// アプリ側（本人）の窓口: 連携中の AI エージェントの一覧・解除と、授業・課題の送信。
// エージェントが読むのは /api/agent/v1/*。

const fail = (where, err) => {
  console.error(`[AgentAccess] ${where}:`, err.message);
  return NextResponse.json({ error: 'Internal error' }, { status: 500 });
};

export async function GET(request) {
  try {
    const auth = await requireSession(request);
    if (auth.error) return auth.error;
    return NextResponse.json({ agents: await listAgents(auth.userid) });
  } catch (err) { return fail('GET', err); }
}

// PUT { fetchedAt, courses, assignments, events } — 連携中の人だけ保存する
export async function PUT(request) {
  try {
    const auth = await requireSession(request);
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => null);
    const fetchedMs = Number(body?.fetchedAt);
    if (!Array.isArray(body?.courses) || !(fetchedMs > 0)) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    if (!(await listAgents(auth.userid)).length) return NextResponse.json({ agents: [] }, { status: 404 });

    const data = normalizeSnapshot(body);
    const hash = createHash('sha256').update(JSON.stringify(data)).digest('hex');
    const syncedAt = new Date(Math.min(fetchedMs, Date.now())).toISOString();

    const sb = getSupabaseAdmin();
    const { data: row, error: selErr } = await sb.from('agent_snapshots').select('data_hash, synced_at').eq('user_id', auth.userid).maybeSingle();
    if (selErr) throw new Error(selErr.message);
    // 別の端末がもっと新しい内容を送っていたら上書きしない
    if (row && Date.parse(row.synced_at) >= Date.parse(syncedAt) && row.data_hash === hash) return NextResponse.json({ ok: true });
    if (row && Date.parse(row.synced_at) > Date.parse(syncedAt)) return NextResponse.json({ ok: true, ignored: true });
    // 中身が同じなら時刻だけ（大きい JSON を書き直さない）
    const { error } = row?.data_hash === hash
      ? await sb.from('agent_snapshots').update({ synced_at: syncedAt }).eq('user_id', auth.userid)
      : await sb.from('agent_snapshots').upsert({ user_id: auth.userid, data, data_hash: hash, synced_at: syncedAt }, { onConflict: 'user_id' });
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (err) { return fail('PUT', err); }
}

// DELETE { id } — 1 件解除（すぐ使えなくなる）
export async function DELETE(request) {
  try {
    const auth = await requireSession(request);
    if (auth.error) return auth.error;
    const { id } = await request.json().catch(() => ({}));
    if (!Number.isSafeInteger(id)) return NextResponse.json({ error: 'id required' }, { status: 400 });
    await revokeAgent(auth.userid, id);
    return NextResponse.json({ agents: await listAgents(auth.userid) });
  } catch (err) { return fail('DELETE', err); }
}
