import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { LOCAL_PASSPHRASE } from './config.js';
import { getSupabaseAdmin } from './supabase/server.js';

// 外部 AI エージェントの認証（supabase/agent-access.sql）。アプリのログイン Cookie とは別物で、
// このトークンで読めるのは /api/agent/v1/* の授業・課題・試験だけ。書き込みや他の API には使えない。

export const REQUEST_TTL_SEC = 10 * 60;
export const TOKEN_TTL_DAYS = 90;
const MAX_ATTEMPTS = 5;
const MAX_TOKENS = 10;
const TOUCH_MS = 15 * 60 * 1000;
const TOKEN_RE = /^sta_[A-Za-z0-9_-]{43}$/;
const REQUEST_RE = /^[A-Za-z0-9_-]{32}$/;

const CODE_KEY = crypto.createHash('sha256').update(`agent-code:${LOCAL_PASSPHRASE}`).digest();
const hashCode = (id, code) => crypto.createHmac('sha256', CODE_KEY).update(`${id}:${code}`).digest('hex');
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

export const newRequestId = () => crypto.randomBytes(24).toString('base64url');
export const newCode = () => String(crypto.randomInt(0, 1e8)).padStart(8, '0');

export const apiError = (status, code, message, headers) =>
  NextResponse.json({ error: { code, message } }, { status, headers });

/** 表示名。メールと設定画面に出るので、制御文字と改行を消して短くする */
export const cleanClientName = (v) =>
  (typeof v === 'string' ? v.replace(/[\p{C}\p{Z}]+/gu, ' ').trim().slice(0, 40) : '');

/** 連携済みメール → ユーザー ID。無ければ null */
export async function findUserByEmail(email) {
  const row = must(await getSupabaseAdmin().from('email_auth').select('moodle_id').eq('email', email).maybeSingle());
  return row?.moodle_id ?? null;
}

export async function saveAuthRequest({ id, userId, clientName, code }) {
  const sb = getSupabaseAdmin();
  // ついでの掃除: 期限切れのコードと、連携が切れて（トークンの期限切れ）更新されなくなった授業・課題
  await sb.from('agent_auth_requests').delete().lt('expires_at', new Date().toISOString());
  await sb.from('agent_snapshots').delete().lt('synced_at', new Date(Date.now() - TOKEN_TTL_DAYS * 86400000).toISOString());
  must(await sb.from('agent_auth_requests').insert({
    id, user_id: userId, client_name: clientName, code_hash: hashCode(id, code),
    expires_at: new Date(Date.now() + REQUEST_TTL_SEC * 1000).toISOString(),
  }));
}

/** コードを確かめてトークンを発行。だめなら null（理由は区別しない＝登録の有無を外に出さない） */
export async function redeemCode(id, code) {
  if (typeof id !== 'string' || !REQUEST_RE.test(id) || typeof code !== 'string' || !/^\d{8}$/.test(code)) return null;
  const sb = getSupabaseAdmin();
  const row = must(await sb.from('agent_auth_requests').select('*').eq('id', id).maybeSingle());
  if (!row || Date.parse(row.expires_at) <= Date.now() || row.attempts >= MAX_ATTEMPTS) return null;

  // 照合の前に回数を進める。attempts を条件にするので、同時に送っても 5 回を超えて試せない
  const counted = must(await sb.from('agent_auth_requests').update({ attempts: row.attempts + 1 })
    .eq('id', id).eq('attempts', row.attempts).select('id'));
  if (!counted?.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(row.code_hash, 'hex'), Buffer.from(hashCode(id, code), 'hex'))) return null;

  // 1 回きり: 消せた 1 件だけが発行に進む
  const consumed = must(await sb.from('agent_auth_requests').delete().eq('id', id).select('id'));
  if (!consumed?.length) return null;

  const { data: prof, error } = await sb.from('profiles').select('banned').eq('moodle_id', row.user_id).maybeSingle();
  if (error || !prof || prof.banned) return null;

  const token = `sta_${crypto.randomBytes(32).toString('base64url')}`;
  const expiresAt = new Date(Date.now() + TOKEN_TTL_DAYS * 86400000).toISOString();
  must(await sb.from('agent_tokens').insert({ user_id: row.user_id, token_hash: hashToken(token), client_name: row.client_name, expires_at: expiresAt }));

  // 古いものから整理（期限切れも上限超えも）
  const all = must(await sb.from('agent_tokens').select('id, expires_at').eq('user_id', row.user_id).order('id', { ascending: false }));
  const drop = all.filter((t, i) => i >= MAX_TOKENS || Date.parse(t.expires_at) <= Date.now()).map((t) => t.id);
  if (drop.length) await sb.from('agent_tokens').delete().in('id', drop);
  return { token, expiresAt };
}

/** Authorization: Bearer … を確かめる。{ userId, tokenId } か { error } */
export async function requireAgent(request) {
  const token = /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') || '')?.[1];
  const deny = () => ({ error: apiError(401, 'invalid_token', 'Missing, expired or revoked access token. Start again at POST /api/agent/v1/auth/request.', { 'WWW-Authenticate': 'Bearer' }) });
  if (!token || !TOKEN_RE.test(token)) return deny();

  const sb = getSupabaseAdmin();
  const row = must(await sb.from('agent_tokens').select('id, user_id, created_at, expires_at, last_used_at').eq('token_hash', hashToken(token)).maybeSingle());
  if (!row || Date.parse(row.expires_at) <= Date.now()) return deny();

  // BAN と、資格情報の削除（全端末の失効）はトークンにも効かせる。'*' は sessions_valid_after 列が未作成でも失敗しない
  const prof = must(await sb.from('profiles').select('*').eq('moodle_id', row.user_id).maybeSingle());
  if (!prof || prof.banned) return deny();
  if (prof.sessions_valid_after && Date.parse(row.created_at) < Date.parse(prof.sessions_valid_after)) return deny();

  if (!row.last_used_at || Date.now() - Date.parse(row.last_used_at) > TOUCH_MS) {
    await sb.from('agent_tokens').update({ last_used_at: new Date().toISOString() }).eq('id', row.id);
  }
  return { userId: row.user_id, tokenId: row.id, error: null };
}

export async function listAgents(userId) {
  return must(await getSupabaseAdmin().from('agent_tokens')
    .select('id, client_name, created_at, expires_at, last_used_at')
    .eq('user_id', userId).gt('expires_at', new Date().toISOString()).order('id', { ascending: false })) || [];
}

/** 1 件を解除。最後の 1 件だったら、送られていた授業・課題も消す */
export async function revokeAgent(userId, tokenId) {
  const sb = getSupabaseAdmin();
  must(await sb.from('agent_tokens').delete().eq('user_id', userId).eq('id', tokenId));
  if (!(await listAgents(userId)).length) must(await sb.from('agent_snapshots').delete().eq('user_id', userId));
}

/** すべて解除（メール連携の解除・資格情報やアカウントの削除）。表が未作成でも呼び出し元を止めない */
export async function revokeAllAgents(userId) {
  const sb = getSupabaseAdmin();
  for (const table of ['agent_auth_requests', 'agent_tokens', 'agent_snapshots']) {
    const { error } = await sb.from(table).delete().eq('user_id', userId);
    if (error) console.warn(`[AgentAccess] revoke ${table}:`, error.message);
  }
}
