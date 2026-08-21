-- =====================================================
-- 003: messages table
-- =====================================================

create type public.message_role as enum ('user', 'assistant', 'system');

create table public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  role            public.message_role not null,
  content         text not null,
  model           text,
  created_at      timestamptz not null default now()
);

comment on table public.messages is 'Messages within conversations';

-- indexes for fetching messages by conversation
create index idx_messages_conversation_id on public.messages(conversation_id, created_at asc);
create index idx_messages_user_id on public.messages(user_id);
