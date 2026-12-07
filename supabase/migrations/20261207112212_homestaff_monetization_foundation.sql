-- HomeStaff monetization foundation (shared Supabase project).
-- Existing worker boost payments and business_settings remain unchanged.
create table if not exists public.monetization_products (
  id uuid primary key default gen_random_uuid(),
  product_code text not null unique check (product_code ~ '^[a-z][a-z0-9_]{1,63}$'),
  service_area text not null check (service_area in ('recruitment','property','accommodation','marketplace','home_services','business')),
  name text not null check (char_length(name) between 2 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  price numeric(12,2) not null check (price >= 0),
  currency text not null default 'USD' check (currency in ('USD')),
  duration_days integer check (duration_days is null or duration_days between 1 and 3650),
  listing_limit integer check (listing_limit is null or listing_limit between 1 and 10000),
  product_kind text not null check (product_kind in ('promotion','subscription')),
  is_active boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists monetization_products_active_idx on public.monetization_products (is_active, service_area, display_order);

create table if not exists public.monetization_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  product_id uuid not null references public.monetization_products(id) on delete restrict,
  product_code text not null,
  product_name text not null,
  service_area text not null check (service_area in ('recruitment','property','accommodation','marketplace','home_services','business')),
  target_type text check (target_type is null or target_type in ('worker','vacancy','property','accommodation','marketplace_item','home_service')),
  target_id uuid,
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'USD' check (currency = 'USD'),
  payment_method text not null check (payment_method in ('ecocash','innbucks','card','manual')),
  payment_status text not null default 'pending' check (payment_status in ('pending','submitted','paid','rejected','cancelled','refunded')),
  payment_reference text,
  provider_transaction_id text,
  customer_note text,
  admin_note text,
  verified_by uuid references auth.users(id) on delete set null,
  verified_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((payment_status not in ('paid','refunded')) or paid_at is not null)
);
create index if not exists monetization_orders_user_idx on public.monetization_orders (user_id, created_at desc);
create index if not exists monetization_orders_status_idx on public.monetization_orders (payment_status, created_at desc);
create unique index if not exists monetization_orders_provider_txn_uidx on public.monetization_orders (provider_transaction_id) where provider_transaction_id is not null;

create table if not exists public.monetization_promotions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.monetization_orders(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  service_area text not null check (service_area in ('recruitment','property','accommodation','marketplace','home_services')),
  target_type text not null check (target_type in ('worker','vacancy','property','accommodation','marketplace_item','home_service')),
  target_id uuid not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','active','expired','cancelled','rejected')),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists monetization_promotions_target_idx on public.monetization_promotions (target_type, target_id, status, ends_at desc);

create table if not exists public.business_subscriptions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.monetization_orders(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  product_id uuid not null references public.monetization_products(id) on delete restrict,
  plan_code text not null,
  status text not null default 'pending' check (status in ('pending','active','past_due','cancelled','expired')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status <> 'active') or (starts_at is not null and ends_at is not null and ends_at > starts_at))
);
create index if not exists business_subscriptions_user_idx on public.business_subscriptions (user_id, status, ends_at desc);

alter table public.monetization_products enable row level security;
alter table public.monetization_orders enable row level security;
alter table public.monetization_promotions enable row level security;
alter table public.business_subscriptions enable row level security;

create policy "Active monetization products are public" on public.monetization_products for select to anon, authenticated using (is_active = true);
create policy "Admins manage monetization products" on public.monetization_products for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Users read own monetization orders" on public.monetization_orders for select to authenticated using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));
create policy "Admins read all monetization promotions" on public.monetization_promotions for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Users read own monetization promotions" on public.monetization_promotions for select to authenticated using (auth.uid() = user_id);
create policy "Users read own business subscriptions" on public.business_subscriptions for select to authenticated using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

revoke all on public.monetization_products from anon, authenticated;
grant select on public.monetization_products to anon, authenticated;
grant insert, update, delete on public.monetization_products to authenticated;
revoke all on public.monetization_orders, public.monetization_promotions, public.business_subscriptions from anon, authenticated;
grant select on public.monetization_orders, public.monetization_promotions, public.business_subscriptions to authenticated;
grant all on public.monetization_products, public.monetization_orders, public.monetization_promotions, public.business_subscriptions to service_role;

insert into public.monetization_products (product_code, service_area, name, description, price, duration_days, product_kind, is_active, display_order) values
('vacancy_feature_7d','recruitment','Featured vacancy — 7 days','Promote an approved vacancy for seven days.',3.00,7,'promotion',true,10),
('vacancy_boost_7d','recruitment','Vacancy boost — 7 days','Increase visibility of an approved vacancy for seven days.',2.00,7,'promotion',true,20),
('worker_cv_boost_30d','recruitment','CV visibility boost — 30 days','Increase visibility of an approved worker profile for thirty days.',2.00,30,'promotion',true,30),
('property_feature_14d','property','Featured property — 14 days','Feature an approved property listing for fourteen days.',5.00,14,'promotion',true,40),
('property_boost_7d','property','Property boost — 7 days','Increase visibility of an approved property listing for seven days.',3.00,7,'promotion',true,50),
('marketplace_feature_7d','marketplace','Featured product — 7 days','Feature an approved marketplace item for seven days.',2.00,7,'promotion',true,60),
('home_service_boost_7d','home_services','Home-service promotion — 7 days','Promote an approved home-service listing for seven days.',3.00,7,'promotion',true,70),
('business_professional_monthly','business','Professional business plan — 30 days','Business profile tools, expanded listings and lead management.',10.00,30,'subscription',true,80),
('business_plus_monthly','business','Business Plus plan — 30 days','Advanced business tools, expanded limits and reporting.',25.00,30,'subscription',true,90)
on conflict (product_code) do nothing;

create or replace function public.homestaff_touch_monetization_updated_at()
returns trigger language plpgsql set search_path = pg_catalog as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger homestaff_monetization_products_touch before update on public.monetization_products for each row execute function public.homestaff_touch_monetization_updated_at();
create trigger homestaff_monetization_orders_touch before update on public.monetization_orders for each row execute function public.homestaff_touch_monetization_updated_at();
create trigger homestaff_business_subscriptions_touch before update on public.business_subscriptions for each row execute function public.homestaff_touch_monetization_updated_at();
