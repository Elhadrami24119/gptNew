-- =====================================================
-- 002: conversations table
-- =====================================================

create table public.conversations (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  title           text not null default 'New conversation',
  model           text not null default 'gpt-4o',
  reasoning_level text not null default 'standard',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

comment on table public.conversations is 'User conversations with AI';

-- indexes
create index idx_conversations_user_id on public.conversations(user_id);
create index idx_conversations_updated_at on public.conversations(user_id, updated_at desc);

-- updated_at trigger
create trigger conversations_updated_at
  before update on public.conversations
  for each row
  execute function public.handle_updated_at();
