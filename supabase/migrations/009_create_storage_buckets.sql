-- =====================================================
-- 009: Supabase Storage buckets
-- =====================================================

-- Avatars bucket (public read, user-restricted write)
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true);

-- Chat files bucket (private)
insert into storage.buckets (id, name, public)
values ('chat-files', 'chat-files', false);
