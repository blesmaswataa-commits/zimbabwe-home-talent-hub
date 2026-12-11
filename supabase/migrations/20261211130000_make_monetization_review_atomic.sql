-- Serialize administrator payment reviews and activate paid services atomically.
-- This prevents two admins reviewing the same submitted order from creating
-- duplicate/partially rolled-back entitlements.
create or replace function public.homestaff_admin_review_monetization_order(
  _order_id uuid,
  _decision text,
  _admin_note text default ''
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.monetization_orders%rowtype;
  v_product public.monetization_products%rowtype;
  v_now timestamptz := clock_timestamp();
  v_ends_at timestamptz;
  v_owner_id uuid;
  v_status text;
  v_listing_type text;
  v_expected_type text;
  v_expected_area text;
begin
  if auth.uid() is null
     or not public.has_role(auth.uid(), 'admin'::public.app_role) then
    raise exception 'Admin access required.' using errcode = '42501';
  end if;

  if _decision not in ('paid', 'rejected') then
    raise exception 'Invalid payment decision.' using errcode = '22023';
  end if;

  select * into v_order
  from public.monetization_orders
  where id = _order_id
  for update;

  if not found or v_order.payment_status <> 'submitted' then
    raise exception 'This payment is no longer awaiting review.' using errcode = 'P0002';
  end if;

  if _decision = 'rejected' then
    update public.monetization_orders
       set payment_status = 'rejected',
           verified_at = v_now,
           verified_by = auth.uid(),
           admin_note = coalesce(nullif(btrim(_admin_note), ''), 'Payment could not be verified.')
     where id = v_order.id;
    return;
  end if;

  select * into v_product
  from public.monetization_products
  where id = v_order.product_id
  for share;

  if not found then
    raise exception 'The selected payment product is no longer available.';
  end if;

  if v_product.product_kind = 'promotion' then
    if v_order.target_id is null or v_order.target_type is null then
      raise exception 'This promotion order has no eligible listing attached.';
    end if;

    if v_order.target_type = 'worker' and v_order.service_area = 'recruitment' then
      select auth_user_id, status into v_owner_id, v_status
      from public.workers where id = v_order.target_id for update;
      if not found or v_status <> 'approved' or v_owner_id <> v_order.user_id then
        raise exception 'The worker profile is no longer approved or is not owned by the customer.';
      end if;
      update public.workers
         set listing = 'featured', boost_expires_at = v_now + make_interval(days => coalesce(v_product.duration_days, 30))
       where id = v_order.target_id;

    elsif v_order.target_type = 'vacancy' and v_order.service_area = 'recruitment' then
      select employer_id, status into v_owner_id, v_status
      from public.job_posts where id = v_order.target_id for update;
      if not found or v_status <> 'approved' or v_owner_id <> v_order.user_id then
        raise exception 'The vacancy is no longer approved or is not owned by the customer.';
      end if;

    elsif v_order.target_type in ('property','accommodation','marketplace_item','home_service') then
      v_expected_type := case v_order.target_type
        when 'property' then 'property'
        when 'accommodation' then 'accommodation'
        when 'marketplace_item' then 'marketplace'
        when 'home_service' then 'home_service'
      end;
      v_expected_area := case v_expected_type
        when 'home_service' then 'home_services'
        else v_expected_type
      end;
      select owner_id, status, listing_type into v_owner_id, v_status, v_listing_type
      from public.service_listings where id = v_order.target_id for update;
      if not found or v_status <> 'approved'
         or v_listing_type <> v_expected_type
         or v_order.service_area <> v_expected_area
         or v_owner_id <> v_order.user_id then
        raise exception 'The listing is no longer approved or is not owned by the customer.';
      end if;
    else
      raise exception 'This promotion type is not supported.';
    end if;

    v_ends_at := v_now + make_interval(days => coalesce(v_product.duration_days, 30));
    insert into public.monetization_promotions (
      order_id, user_id, service_area, target_type, target_id, starts_at, ends_at, status
    ) values (
      v_order.id, v_order.user_id, v_order.service_area, v_order.target_type,
      v_order.target_id, v_now, v_ends_at, 'active'
    );

  elsif v_product.product_kind = 'subscription' then
    v_ends_at := v_now + make_interval(days => coalesce(v_product.duration_days, 30));
    insert into public.business_subscriptions (
      order_id, user_id, product_id, plan_code, status, starts_at, ends_at
    ) values (
      v_order.id, v_order.user_id, v_order.product_id, v_order.product_code,
      'active', v_now, v_ends_at
    );
  else
    raise exception 'This product type cannot be activated.';
  end if;

  update public.monetization_orders
     set payment_status = 'paid',
         paid_at = v_now,
         verified_at = v_now,
         verified_by = auth.uid(),
         admin_note = nullif(btrim(_admin_note), '')
   where id = v_order.id;
end;
$$;

revoke all on function public.homestaff_admin_review_monetization_order(uuid, text, text) from public, anon;
grant execute on function public.homestaff_admin_review_monetization_order(uuid, text, text) to authenticated, service_role;
