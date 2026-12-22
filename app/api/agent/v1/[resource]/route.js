import { NextResponse } from 'next/server';
import { apiError, requireAgent } from '../../../../../lib/agent-access.js';
import { BadRequest, RESOURCES, freshness, snapshotFromDeadlines } from '../../../../../lib/agent-data.js';
import { getSupabaseAdmin } from '../../../../../lib/supabase/server.js';

// GET /api/agent/v1/{overview,courses,schedule,assignments,exams}（仕様は openapi.json）
export async function GET(request, { params }) {
  try {
    const { resource } = await params;
    if (!Object.hasOwn(RESOURCES, resource)) return apiError(404, 'not_found', 'Unknown resource. See /api/agent/v1/openapi.json.');
    const auth = await requireAgent(request);
    if (auth.error) return auth.error;

    const sb = getSupabaseAdmin();
    const { data: row, error } = await sb.from('agent_snapshots').select('data, synced_at').eq('user_id', auth.userId).maybeSingle();
    if (error) throw new Error(error.message);
    let snap = row?.data;
    if (!snap) {
      const { data, error: dErr } = await sb.from('assignment_deadlines').select('assignment_id, title, course_id, due_at').eq('moodle_user_id', auth.userId);
      if (dErr) throw new Error(dErr.message);
      snap = snapshotFromDeadlines(data);
    }

    const now = Date.now();
    return NextResponse.json({ data: RESOURCES[resource](snap, new URL(request.url).searchParams, now), freshness: freshness(row?.synced_at, now) });
  } catch (err) {
    if (err instanceof BadRequest) return apiError(400, 'invalid_parameter', err.message);
    console.error('[AgentApi]', err.message);
    return apiError(500, 'internal_error', 'Internal error.');
  }
}
