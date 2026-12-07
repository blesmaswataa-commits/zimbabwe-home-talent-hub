revoke all privileges on table public.service_listings from public, anon, authenticated;
revoke all privileges on table public.service_listing_private from public, anon, authenticated;

grant select on public.service_listings to authenticated;
grant select (
  id, listing_type, title, city, suburb, price_label, description,
  details, photo_paths, created_at, updated_at
) on public.service_listings to anon;
grant insert (
  owner_id, listing_type, title, city, suburb, price_label,
  description, details, photo_paths
) on public.service_listings to authenticated;
grant update (
  listing_type, title, city, suburb, price_label, description,
  details, photo_paths, status, admin_note, approved_at, updated_at
) on public.service_listings to authenticated;

grant select on public.service_listing_private to authenticated;
grant insert (listing_id, owner_id, contact_phone) on public.service_listing_private to authenticated;
grant update (contact_phone, updated_at) on public.service_listing_private to authenticated;

alter function public.homestaff_moderate_service_listing(uuid,text,text) security invoker;
revoke all on function public.homestaff_moderate_service_listing(uuid,text,text) from public, anon, authenticated;
grant execute on function public.homestaff_moderate_service_listing(uuid,text,text) to authenticated;
