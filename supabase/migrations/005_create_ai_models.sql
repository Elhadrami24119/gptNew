-- =====================================================
-- 005: ai_models table
-- =====================================================

create table public.ai_models (
  id                   uuid primary key default gen_random_uuid(),
  provider             text not null,
  model_id             text not null unique,
  display_name         text not null,
  description          text,
  supports_vision      boolean not null default false,
  supports_reasoning   boolean not null default false,
  supports_streaming   boolean not null default true,
  is_enabled           boolean not null default true,
  created_at           timestamptz not null default now()
);

comment on table public.ai_models is 'Available AI models catalog';

-- index for enabled models
create index idx_ai_models_enabled on public.ai_models(is_enabled) where is_enabled = true;
