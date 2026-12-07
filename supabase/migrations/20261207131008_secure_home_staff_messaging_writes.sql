revoke insert on public.message_threads from authenticated;
drop policy if exists "Signed-in users start message threads" on public.message_threads;
revoke insert on public.messages from authenticated;
drop policy if exists "Thread members send messages as themselves" on public.messages;