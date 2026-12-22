import { NextResponse } from 'next/server';
import { apiError, redeemCode } from '../../../../../../lib/agent-access.js';

/** POST { request_id, code } → 読み取り専用トークン */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const code = String(body?.code ?? '').replace(/[\s-]/g, '');
    const r = await redeemCode(body?.request_id, code);
    if (!r) return apiError(400, 'invalid_code', 'The code is wrong or expired, or was tried too many times (5 per request). Request a new one if needed.');
    return NextResponse.json({ access_token: r.token, token_type: 'Bearer', expires_at: r.expiresAt, scope: 'read' });
  } catch (err) {
    console.error('[AgentAuth] verify:', err.message);
    return apiError(500, 'internal_error', 'Internal error.');
  }
}
