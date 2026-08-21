-- =====================================================
-- 013: public read policy for shared conversation messages
-- =====================================================

-- Allow public read of messages where the parent conversation is public
-- This enables the /shared/[token] feature (unauthenticated access)
create policy "messages_select_public_conversation"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations
      where conversations.id = messages.conversation_id
        and conversations.is_public = true
    )
  );
