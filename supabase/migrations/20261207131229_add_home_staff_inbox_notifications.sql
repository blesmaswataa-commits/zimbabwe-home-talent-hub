create table public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('chat_message','job_application','application_update','interview_request','interview_update','system')),
  title text not null check (char_length(title) between 1 and 180),
  body text not null default '' check (char_length(body) <= 500),
  link text not null default '/history' check (link like '/%'),
  related_type text,
  related_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index user_notifications_recipient_created_idx on public.user_notifications(recipient_id,created_at desc);
alter table public.user_notifications enable row level security;
grant select, update (read_at) on public.user_notifications to authenticated;
create policy "Users read their own notifications" on public.user_notifications for select to authenticated using (recipient_id=(select auth.uid()));
create policy "Users mark their own notifications read" on public.user_notifications for update to authenticated using (recipient_id=(select auth.uid())) with check (recipient_id=(select auth.uid()));

create or replace function private.notify_new_chat_message()
returns trigger language plpgsql security definer set search_path = '' as $$
declare recipient uuid;
begin
  select m.user_id into recipient from public.message_thread_members m where m.thread_id=new.thread_id and m.user_id<>new.sender_id limit 1;
  if recipient is not null then
    insert into public.user_notifications(recipient_id,actor_id,kind,title,body,link,related_type,related_id)
    values(recipient,new.sender_id,'chat_message','New HomeStaff message',left(new.body,160),'/inbox','message_thread',new.thread_id);
  end if;
  return new;
end; $$;
revoke all on function private.notify_new_chat_message() from public,anon,authenticated;
create trigger messages_notify_recipient after insert on public.messages for each row execute function private.notify_new_chat_message();

create or replace function private.notify_job_application()
returns trigger language plpgsql security definer set search_path = '' as $$
declare employer uuid; applicant uuid;
begin
  select j.employer_id into employer from public.job_posts j where j.id=new.job_id;
  applicant := new.applicant_id;
  if tg_op='INSERT' then
    if employer is not null then
      insert into public.user_notifications(recipient_id,actor_id,kind,title,body,link,related_type,related_id)
      values(employer,applicant,'job_application','New job application','Someone has applied for your vacancy.','/applications','job_application',new.id);
    end if;
  elsif new.status is distinct from old.status then
    if applicant is not null then
      insert into public.user_notifications(recipient_id,actor_id,kind,title,body,link,related_type,related_id)
      values(applicant,employer,'application_update','Application update','Your application status has changed to '||replace(new.status,'_',' ')||'.','/applications','job_application',new.id);
    end if;
  end if;
  return new;
end; $$;
revoke all on function private.notify_job_application() from public,anon,authenticated;
create trigger job_applications_notify_insert after insert on public.job_applications for each row execute function private.notify_job_application();
create trigger job_applications_notify_update after update of status on public.job_applications for each row execute function private.notify_job_application();

create or replace function private.notify_interview_participants()
returns trigger language plpgsql security definer set search_path = '' as $$
declare worker_user uuid; employer uuid;
begin
  select w.auth_user_id into worker_user from public.workers w where w.id=new.worker_id;
  employer := new.employer_id;
  if tg_op='INSERT' then
    if worker_user is not null then
      insert into public.user_notifications(recipient_id,actor_id,kind,title,body,link,related_type,related_id)
      values(worker_user,employer,'interview_request','New interview invitation','You have received an interview invitation.','/interviews','interview',new.id);
    end if;
  elsif new.status is distinct from old.status or new.starts_at is distinct from old.starts_at then
    if worker_user is not null then
      insert into public.user_notifications(recipient_id,actor_id,kind,title,body,link,related_type,related_id)
      values(worker_user,employer,'interview_update','Interview updated','Your interview details or status have changed.','/interviews','interview',new.id);
    end if;
    if employer is not null then
      insert into public.user_notifications(recipient_id,actor_id,kind,title,body,link,related_type,related_id)
      values(employer,worker_user,'interview_update','Interview updated','Interview details or status have changed.','/interviews','interview',new.id);
    end if;
  end if;
  return new;
end; $$;
revoke all on function private.notify_interview_participants() from public,anon,authenticated;
create trigger interview_requests_notify_insert after insert on public.interview_requests for each row execute function private.notify_interview_participants();
create trigger interview_requests_notify_update after update of status,starts_at on public.interview_requests for each row execute function private.notify_interview_participants();

do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='user_notifications') then
  alter publication supabase_realtime add table public.user_notifications;
 end if;
end $$;