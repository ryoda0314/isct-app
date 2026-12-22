import { NextResponse } from 'next/server';
import { apiError, requireAgent } from '../../../../../lib/agent-access.js';
import { BadRequest, RESOURCES, freshness, snapshotFromDeadlines } from '../../../../../lib/agent-data.js';
import { CAMPUS } from '../../../../../lib/agent-campus.js';
import { getSupabaseAdmin } from '../../../../../lib/supabase/server.js';

// 図書館の開館時間は、保存分が古いとその場で取り直すので時間がかかることがある
export const maxDuration = 60;

// GET /api/agent/v1/<resource>（仕様は openapi.json）。本人の情報は RESOURCES、キャンパスの公開情報は CAMPUS
export async function GET(request, { params }) {
  try {
    const { resource } = await params;
    const campus = Object.hasOwn(CAMPUS, resource);
    if (!campus && !Object.hasOwn(RESOURCES, resource)) return apiError(404, 'not_found', 'Unknown resource. See /api/agent/v1/openapi.json.');
    const auth = await requireAgent(request);
    if (auth.error) return auth.error;

    const now = Date.now(), query = new URL(request.url).searchParams;
    if (campus) return NextResponse.json({ data: await CAMPUS[resource](query, now) });

    const sb = getSupabaseAdmin();
    const { data: row, error } = await sb.from('agent_snapshots').select('data, synced_at').eq('user_id', auth.userId).maybeSingle();
    if (error) throw new Error(error.message);
    let snap = row?.data;
    if (!snap) {
      const { data, error: dErr } = await sb.from('assignment_deadlines').select('assignment_id, title, course_id, due_at').eq('moodle_user_id', auth.userId);
      if (dErr) throw new Error(dErr.message);
      snap = snapshotFromDeadlines(data);
    }

    return NextResponse.json({ data: RESOURCES[resource](snap, query, now), freshness: freshness(row?.synced_at, now) });
  } catch (err) {
    if (err instanceof BadRequest) return apiError(400, 'invalid_parameter', err.message);
    console.error('[AgentApi]', err.message);
    return apiError(500, 'internal_error', 'Internal error.');
  }
}
