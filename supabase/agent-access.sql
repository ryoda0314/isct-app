-- 外部 AI エージェント連携（/api/agent/v1/*）。Supabase Dashboard の SQL Editor で実行（冪等）。
--
-- 流れ: エージェントが連携済みメールアドレスを送る → 本人のメールに 8 桁のコードが届く →
--       本人がエージェントにコードを伝える → 読み取り専用トークン（90 日）を発行。
-- LMS はサーバーの IP を拒否するので、サーバーは授業・課題を自分で取れない。連携中の人の端末だけが
-- 内容を agent_snapshots に送り、API はそれを返す（連携していない人のデータは保存しない）。

-- 確認待ち。コードは平文で持たない（HMAC）
create table if not exists agent_auth_requests (
  id           text primary key,            -- 推測できない乱数（request_id）
  user_id      bigint not null references profiles(moodle_id) on delete cascade,
  client_name  text not null,
  code_hash    text not null,
  attempts     int not null default 0,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null
);
create index if not exists idx_agent_auth_requests_user on agent_auth_requests(user_id);
create index if not exists idx_agent_auth_requests_expires on agent_auth_requests(expires_at);

-- 発行したトークン。平文は発行時に 1 度返すだけで、ここには SHA-256 だけを置く
create table if not exists agent_tokens (
  id            bigint generated always as identity primary key,
  user_id       bigint not null references profiles(moodle_id) on delete cascade,
  token_hash    text not null unique,
  client_name   text not null,
  created_at    timestamptz not null default now(),
  expires_at    timestamptz not null,
  last_used_at  timestamptz
);
create index if not exists idx_agent_tokens_user on agent_tokens(user_id);

-- 端末が送った授業・課題・試験。最後の連携を解除すると消える
create table if not exists agent_snapshots (
  user_id    bigint primary key references profiles(moodle_id) on delete cascade,
  data       jsonb not null,
  data_hash  text not null,
  synced_at  timestamptz not null           -- 端末が LMS から取った時刻
);

alter table agent_auth_requests enable row level security;
alter table agent_tokens        enable row level security;
alter table agent_snapshots     enable row level security;
revoke all on table agent_auth_requests, agent_tokens, agent_snapshots from anon, authenticated;
-- ポリシーは作らない: service_role の API からだけ触る。
