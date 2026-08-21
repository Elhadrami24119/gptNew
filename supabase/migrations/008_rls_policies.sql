-- =====================================================
-- 008: Row Level Security policies
-- =====================================================

-- ========================================
-- PROFILES
-- ========================================
alter table public.profiles enable row level security;

-- Users can read their own profile
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

-- Users can update their own profile
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Insert is handled by the trigger (security definer), no user insert needed


-- ========================================
-- CONVERSATIONS
-- ========================================
alter table public.conversations enable row level security;

-- Users can read their own conversations
create policy "conversations_select_own"
  on public.conversations for select
  using (auth.uid() = user_id);

-- Users can insert their own conversations
create policy "conversations_insert_own"
  on public.conversations for insert
  with check (auth.uid() = user_id);

-- Users can update their own conversations
create policy "conversations_update_own"
  on public.conversations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can delete their own conversations
create policy "conversations_delete_own"
  on public.conversations for delete
  using (auth.uid() = user_id);


-- ========================================
-- MESSAGES
-- ========================================
alter table public.messages enable row level security;

-- Users can read their own messages
create policy "messages_select_own"
  on public.messages for select
  using (auth.uid() = user_id);

-- Users can insert their own messages
create policy "messages_insert_own"
  on public.messages for insert
  with check (auth.uid() = user_id);

-- Users can update their own messages
create policy "messages_update_own"
  on public.messages for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can delete their own messages
create policy "messages_delete_own"
  on public.messages for delete
  using (auth.uid() = user_id);


-- ========================================
-- ATTACHMENTS
-- ========================================
alter table public.attachments enable row level security;

-- Users can read their own attachments
create policy "attachments_select_own"
  on public.attachments for select
  using (auth.uid() = user_id);

-- Users can insert their own attachments
create policy "attachments_insert_own"
  on public.attachments for insert
  with check (auth.uid() = user_id);

-- Users can delete their own attachments
create policy "attachments_delete_own"
  on public.attachments for delete
  using (auth.uid() = user_id);


-- ========================================
-- AI MODELS (public read)
-- ========================================
alter table public.ai_models enable row level security;

-- Everyone can read enabled models
create policy "ai_models_select_public"
  on public.ai_models for select
  using (is_enabled = true);


-- ========================================
-- USER_SETTINGS
-- ========================================
alter table public.user_settings enable row level security;

-- Users can read their own settings
create policy "user_settings_select_own"
  on public.user_settings for select
  using (auth.uid() = user_id);

-- Users can update their own settings
create policy "user_settings_update_own"
  on public.user_settings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Insert is handled by the trigger (security definer), no user insert needed
