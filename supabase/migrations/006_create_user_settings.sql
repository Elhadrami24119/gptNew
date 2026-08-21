-- =====================================================
-- 006: user_settings table
-- =====================================================

create type public.theme_mode as enum ('light', 'dark', 'system');

create table public.user_settings (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null unique references public.profiles(id) on delete cascade,
  theme                 public.theme_mode not null default 'system',
  default_model         text not null default 'gpt-4o',
  default_reasoning_level text not null default 'standard',
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

comment on table public.user_settings is 'Per-user application settings';

-- updated_at trigger
create trigger user_settings_updated_at
  before update on public.user_settings
  for each row
  execute function public.handle_updated_at();
