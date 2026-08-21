-- =====================================================
-- 012: add share columns to conversations
-- =====================================================

alter table public.conversations
  add column if not exists is_public   boolean not null default false,
  add column if not exists share_token text unique;

create index idx_conversations_share_token
  on public.conversations(share_token)
  where share_token is not null;
