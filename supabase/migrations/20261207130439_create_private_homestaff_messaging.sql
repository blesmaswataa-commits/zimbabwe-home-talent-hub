create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.message_threads (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  subject text not null default 'HomeStaff conversation' check (char_length(subject) between 1 and 180),
  context_type text not null default 'general' check (context_type in ('general','worker','vacancy','property','marketplace','home_service','accommodation','support')),
  context_id uuid,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  constraint message_threads_no_self_chat check (created_by <> recipient_id)
);
create index message_threads_last_message_idx on public.message_threads(last_message_at desc);
create table public.message_thread_members (
  thread_id uuid not null references public.message_threads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_read_at timestamptz,
  archived_at timestamptz,
  primary key (thread_id,user_id)
);
create index message_thread_members_user_idx on public.message_thread_members(user_id,thread_id);
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.message_threads(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz
);
create index messages_thread_created_idx on public.messages(thread_id,created_at);
alter table public.message_threads enable row level security;
alter table public.message_thread_members enable row level security;
alter table public.messages enable row level security;
grant select, insert on public.message_threads to authenticated;
grant select, update (last_read_at, archived_at) on public.message_thread_members to authenticated;
grant select, insert on public.messages to authenticated;
create policy "Members read their message threads" on public.message_threads for select to authenticated
using (exists (select 1 from public.message_thread_members m where m.thread_id = id and m.user_id = (select auth.uid())));
create policy "Signed-in users start message threads" on public.message_threads for insert to authenticated
with check (created_by = (select auth.uid()) and recipient_id <> (select auth.uid()));
create policy "Users read their own thread membership" on public.message_thread_members for select to authenticated
using (user_id = (select auth.uid()));
create policy "Users update their own thread read state" on public.message_thread_members for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Thread members read messages" on public.messages for select to authenticated
using (exists (select 1 from public.message_thread_members m where m.thread_id = messages.thread_id and m.user_id = (select auth.uid())));
create policy "Thread members send messages as themselves" on public.messages for insert to authenticated
with check (sender_id = (select auth.uid()) and exists (select 1 from public.message_thread_members m where m.thread_id = messages.thread_id and m.user_id = (select auth.uid())));
create or replace function private.add_message_thread_members() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.message_thread_members(thread_id,user_id) values (new.id,new.created_by),(new.id,new.recipient_id);
  return new;
end; $$;
revoke all on function private.add_message_thread_members() from public, anon, authenticated;
create trigger message_thread_members_after_insert after insert on public.message_threads for each row execute function private.add_message_thread_members();
create or replace function private.touch_message_thread() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.message_threads set last_message_at = new.created_at where id = new.thread_id;
  return new;
end; $$;
revoke all on function private.touch_message_thread() from public, anon, authenticated;
create trigger messages_touch_thread_after_insert after insert on public.messages for each row execute function private.touch_message_thread();
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;