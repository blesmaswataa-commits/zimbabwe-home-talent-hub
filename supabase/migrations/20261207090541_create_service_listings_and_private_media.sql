create table public.service_listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id),
  listing_type text not null check (listing_type in ('property','accommodation','marketplace','home_service')),
  title text not null check (char_length(trim(title)) between 5 and 120),
  city text not null check (char_length(trim(city)) between 2 and 80),
  suburb text,
  price_label text,
  description text not null check (char_length(trim(description)) between 20 and 5000),
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  photo_paths text[] not null default '{}'::text[] check (cardinality(photo_paths) <= 6),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint service_listings_approval_consistency check (
    (status = 'approved' and approved_at is not null) or
    (status <> 'approved' and approved_at is null)
  )
);

create index service_listings_public_browse_idx
  on public.service_listings (listing_type, city, created_at desc)
  where status = 'approved';
create index service_listings_owner_idx
  on public.service_listings (owner_id, created_at desc);
create index service_listings_pending_idx
  on public.service_listings (created_at asc)
  where status = 'pending';

create table public.service_listing_private (
  listing_id uuid primary key references public.service_listings(id) on delete cascade,
  owner_id uuid not null references auth.users(id),
  contact_phone text not null check (char_length(trim(contact_phone)) between 7 and 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.service_listings enable row level security;
alter table public.service_listing_private enable row level security;

create policy "Public can read approved service listings"
  on public.service_listings for select to anon, authenticated
  using (status = 'approved');
create policy "Owners can read their service listings"
  on public.service_listings for select to authenticated
  using (owner_id = (select auth.uid()));
create policy "Admins can read all service listings"
  on public.service_listings for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'::public.app_role));
create policy "Owners can create pending service listings"
  on public.service_listings for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'pending' and approved_at is null and admin_note is null);
create policy "Owners can edit unmoderated service listings"
  on public.service_listings for update to authenticated
  using (owner_id = (select auth.uid()) and status in ('pending','rejected'))
  with check (owner_id = (select auth.uid()) and status in ('pending','rejected') and approved_at is null and admin_note is null);
create policy "Admins can manage service listings"
  on public.service_listings for all to authenticated
  using (public.has_role((select auth.uid()), 'admin'::public.app_role))
  with check (public.has_role((select auth.uid()), 'admin'::public.app_role));

create policy "Owners can read their private listing contact"
  on public.service_listing_private for select to authenticated
  using (owner_id = (select auth.uid()));
create policy "Admins can read private listing contact"
  on public.service_listing_private for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'::public.app_role));
create policy "Owners can add their private listing contact"
  on public.service_listing_private for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.service_listings l where l.id = listing_id and l.owner_id = (select auth.uid()))
  );
create policy "Owners can update their private listing contact"
  on public.service_listing_private for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

grant select on public.service_listings to anon, authenticated;
grant insert (owner_id, listing_type, title, city, suburb, price_label, description, details, photo_paths)
  on public.service_listings to authenticated;
grant update (listing_type, title, city, suburb, price_label, description, details, photo_paths)
  on public.service_listings to authenticated;
grant select, insert, update on public.service_listing_private to authenticated;

create or replace function public.homestaff_moderate_service_listing(
  _listing_id uuid, _status text, _admin_note text default null
)
returns public.service_listings
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_listing public.service_listings;
begin
  if (select auth.uid()) is null
     or not public.has_role((select auth.uid()), 'admin'::public.app_role) then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  if _status not in ('pending','approved','rejected') then
    raise exception 'Invalid listing status' using errcode = '22023';
  end if;
  update public.service_listings
  set status = _status,
      admin_note = case when _status = 'rejected' then nullif(left(trim(coalesce(_admin_note,'')),1000),'') else null end,
      approved_at = case when _status = 'approved' then now() else null end,
      updated_at = now()
  where id = _listing_id
  returning * into v_listing;
  if not found then raise exception 'Service listing not found' using errcode = 'P0002'; end if;
  return v_listing;
end;
$$;

revoke all on function public.homestaff_moderate_service_listing(uuid,text,text) from public, anon, authenticated;
grant execute on function public.homestaff_moderate_service_listing(uuid,text,text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('service-listing-media','service-listing-media',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "Owners upload service listing media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'service-listing-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Owners read service listing media"
  on storage.objects for select to authenticated
  using (bucket_id = 'service-listing-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Admins read service listing media"
  on storage.objects for select to authenticated
  using (bucket_id = 'service-listing-media' and public.has_role((select auth.uid()), 'admin'::public.app_role));
create policy "Owners update service listing media"
  on storage.objects for update to authenticated
  using (bucket_id = 'service-listing-media' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'service-listing-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Owners delete service listing media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'service-listing-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
