import { NextResponse } from 'next/server';
import { apiError, requireAgent, revokeAgent } from '../../../../../../lib/agent-access.js';

/** DELETE: エージェントが自分のトークンを捨てる */
export async function DELETE(request) {
  try {
    const auth = await requireAgent(request);
    if (auth.error) return auth.error;
    await revokeAgent(auth.userId, auth.tokenId);
    return NextResponse.json({ revoked: true });
  } catch (err) {
    console.error('[AgentAuth] revoke:', err.message);
    return apiError(500, 'internal_error', 'Internal error.');
  }
}
