-- =====================================================
-- 011: add pin columns to conversations
-- =====================================================

alter table public.conversations
  add column if not exists is_pinned  boolean not null default false,
  add column if not exists pinned_at timestamptz;

create index idx_conversations_pinned
  on public.conversations(user_id, is_pinned, pinned_at desc nulls last);
