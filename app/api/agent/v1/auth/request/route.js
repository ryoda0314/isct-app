import { NextResponse, after } from 'next/server';
import { apiError, cleanClientName, findUserByEmail, newCode, newRequestId, saveAuthRequest, REQUEST_TTL_SEC } from '../../../../../../lib/agent-access.js';
import { sendAgentCode } from '../../../../../../lib/email.js';
import { clientIp, consumeRateLimit } from '../../../../../../lib/rate-limit.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** POST { email, client_name } → 本人のメールに 8 桁のコードを送る */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const clientName = cleanClientName(body?.client_name);
    if (!EMAIL_RE.test(email) || email.length > 254) return apiError(400, 'invalid_email', 'email is required.');
    if (!clientName) return apiError(400, 'invalid_client_name', 'client_name is required (the name of your agent, shown to the user).');

    // 宛先ごとの上限は、未登録のアドレスでも同じに数える。IP はエージェント事業者の共用なのでゆるめ
    const allowed = await consumeRateLimit(`agent-code:ip:${clientIp(request)}`, { max: 60, windowSec: 3600 })
      && await consumeRateLimit(`agent-code:h:${email}`, { max: 5, windowSec: 3600 })
      && await consumeRateLimit(`agent-code:d:${email}`, { max: 10, windowSec: 86400 });
    if (!allowed) return apiError(429, 'rate_limited', 'Too many codes requested. Try again later.');

    // 登録の有無は応答にも応答時間にも出さない: 照合と送信は返事のあとで行う
    const id = newRequestId();
    after(async () => {
      try {
        const userId = await findUserByEmail(email);
        if (!userId) return;
        const code = newCode();
        await saveAuthRequest({ id, userId, clientName, code });
        await sendAgentCode(email, code, clientName);
      } catch (e) { console.error('[AgentAuth] send:', e.message); }
    });

    return NextResponse.json({
      request_id: id,
      expires_in: REQUEST_TTL_SEC,
      message: 'If this address is linked to a ScienceTokyo App account, an 8-digit code has been sent to it. Ask the user for the code. If nothing arrives, the user must link the address first in the app: Edit profile > Connections > Email linking.',
    }, { status: 202 });
  } catch (err) {
    console.error('[AgentAuth] request:', err.message);
    return apiError(500, 'internal_error', 'Internal error.');
  }
}
