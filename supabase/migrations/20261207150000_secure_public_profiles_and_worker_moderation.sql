-- Explicit owner-controlled publication for HomeStaff account profiles.
-- Correct the request insert ownership check. The request must route to
-- the owner of the selected listing, not an arbitrary user-supplied owner_id.
drop policy if exists "Customers create requests for approved listings"
  on public.service_listing_requests;
create policy "Customers create requests for approved listings"
  on public.service_listing_requests
  for insert
  to authenticated
  with check (
    requester_id = (select auth.uid())
    and status = 'pending'
    and owner_response is null
    and exists (
      select 1
        from public.service_listings l
       where l.id = service_listing_requests.listing_id
         and l.owner_id = service_listing_requests.owner_id
         and l.status = 'approved'
         and l.owner_id <> (select auth.uid())
         and (
           (service_listing_requests.request_type = 'property_viewing' and l.listing_type = 'property')
           or (service_listing_requests.request_type = 'accommodation_booking' and l.listing_type = 'accommodation')
           or (service_listing_requests.request_type = 'service_quote' and l.listing_type = 'home_service')
           or (service_listing_requests.request_type = 'seller_enquiry' and l.listing_type = 'marketplace')
         )
    )
  );

-- Existing profiles remain private until their owners opt in.
alter table public.homestaff_profiles
  add column if not exists is_public boolean not null default false;

-- The profile table uses column-level grants; explicitly allow owners to
-- read and change only their own publication toggle (RLS still scopes rows).
grant select (is_public) on public.homestaff_profiles to authenticated;
grant insert (is_public) on public.homestaff_profiles to authenticated;
grant update (is_public) on public.homestaff_profiles to authenticated;

comment on column public.homestaff_profiles.is_public is
  'Whether the owner chooses to publish the safe fields exposed by homestaff_public_profiles.';

-- A SECURITY INVOKER view must respect the caller's base-table RLS.
-- Permit public reads only for opted-in profiles; existing owner policy remains.
drop policy if exists "Public profiles are visible" on public.homestaff_profiles;
create policy "Public profiles are visible"
  on public.homestaff_profiles
  for select
  to anon, authenticated
  using (is_public is true);

-- Give anon only the safe columns needed by the public view.
-- Do not grant anon table-wide SELECT (phone and other private fields stay inaccessible).
grant select (
  user_id,
  display_name,
  account_types,
  business_name,
  business_description,
  city,
  suburb,
  profile_photo_path,
  business_logo_path
) on public.homestaff_profiles to anon;
-- The view filters on this field, so anon needs SELECT for the predicate;
-- it is not included in the view's returned columns.
grant select (is_public) on public.homestaff_profiles to anon;

-- Keep the safe projection and make it explicitly SECURITY INVOKER.
create or replace view public.homestaff_public_profiles
with (security_invoker = true, security_barrier = true)
as
select
  user_id,
  display_name,
  account_types,
  business_name,
  business_description,
  city,
  suburb,
  profile_photo_path,
  business_logo_path
from public.homestaff_profiles
where is_public is true;

grant select on public.homestaff_public_profiles to anon, authenticated;

-- Immutable moderation history. worker_id is intentionally not a foreign key,
-- so the audit record survives a worker record being deleted.
create table if not exists public.worker_moderation_events (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null,
  previous_status text not null,
  new_status text not null,
  admin_id uuid not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

alter table public.worker_moderation_events enable row level security;
revoke all on public.worker_moderation_events from anon, authenticated;
grant select on public.worker_moderation_events to authenticated;

drop policy if exists "Admins view worker moderation events"
  on public.worker_moderation_events;
create policy "Admins view worker moderation events"
  on public.worker_moderation_events
  for select
  to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role));

create or replace function public.admin_moderate_worker(
  _worker_id uuid,
  _new_status text,
  _note text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_previous_status text;
  v_event_id uuid;
  v_admin_id uuid := auth.uid();
begin
  if v_admin_id is null
     or not public.has_role(v_admin_id, 'admin'::public.app_role) then
    raise exception 'Admin access required.' using errcode = '42501';
  end if;

  if _new_status is null or _new_status not in ('approved', 'rejected', 'removed') then
    raise exception 'Invalid worker moderation status.' using errcode = '22023';
  end if;

  select status
    into v_previous_status
    from public.workers
   where id = _worker_id
   for update;

  if not found then
    raise exception 'Worker not found.' using errcode = 'P0002';
  end if;

  update public.workers
     set status = _new_status
   where id = _worker_id;

  update public.worker_private
     set review_note = coalesce(_note, '')
   where worker_id = _worker_id;

  insert into public.worker_moderation_events (
    worker_id, previous_status, new_status, admin_id, note
  ) values (
    _worker_id, v_previous_status, _new_status, v_admin_id, coalesce(_note, '')
  )
  returning id into v_event_id;

  return v_event_id;
end;
$function$;

-- Harden the search path of existing SECURITY DEFINER RPCs. Their bodies
-- schema-qualify application objects, so an empty search_path prevents object
-- shadowing while preserving their existing role checks and intended callers.
alter function public.has_role(uuid, public.app_role) set search_path = '';
alter function public.decide_payment(uuid, boolean) set search_path = '';
alter function public.end_boost(uuid) set search_path = '';
alter function public.homestaff_review_worker_profile_claim(uuid, text, text) set search_path = '';
alter function public.homestaff_public_job_posts() set search_path = '';

revoke all on function public.admin_moderate_worker(uuid, text, text) from public, anon;
grant execute on function public.admin_moderate_worker(uuid, text, text) to authenticated;
