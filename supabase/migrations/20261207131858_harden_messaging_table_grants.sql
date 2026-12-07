revoke all on public.message_threads from anon, authenticated;
revoke all on public.message_thread_members from anon, authenticated;
revoke all on public.messages from anon, authenticated;
revoke all on public.user_notifications from anon, authenticated;

grant select on public.message_threads to authenticated;
grant select on public.message_thread_members to authenticated;
grant update (last_read_at, archived_at) on public.message_thread_members to authenticated;
grant select on public.messages to authenticated;
grant select on public.user_notifications to authenticated;
grant update (read_at) on public.user_notifications to authenticated;