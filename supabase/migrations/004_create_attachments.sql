-- =====================================================
-- 004: attachments table
-- =====================================================

create table public.attachments (
  id            uuid primary key default gen_random_uuid(),
  message_id    uuid references public.messages(id) on delete cascade,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  file_name     text not null,
  file_type     text not null,
  file_size     integer not null,
  storage_path  text not null,
  mime_type     text not null,
  created_at    timestamptz not null default now()
);

comment on table public.attachments is 'File attachments for messages';

-- indexes
create index idx_attachments_message_id on public.attachments(message_id);
create index idx_attachments_user_id on public.attachments(user_id);
