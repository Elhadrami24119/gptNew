-- =====================================================
-- 010: Supabase Storage policies
-- =====================================================

-- ========================================
-- AVATARS (public read, user write)
-- ========================================

-- Anyone can read avatars
create policy "avatars_select_public"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- Users can upload their own avatar
create policy "avatars_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can update their own avatar
create policy "avatars_update_own"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can delete their own avatar
create policy "avatars_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );


-- ========================================
-- CHAT FILES (private, user-restricted)
-- ========================================

-- Users can read their own files
create policy "chat_files_select_own"
  on storage.objects for select
  using (
    bucket_id = 'chat-files'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can upload their own files
create policy "chat_files_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'chat-files'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can delete their own files
create policy "chat_files_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'chat-files'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
