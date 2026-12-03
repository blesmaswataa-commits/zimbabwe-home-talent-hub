CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  select (_user_id = auth.uid() or coalesce(auth.role(), '') = 'service_role' or current_user in ('postgres','supabase_admin'))
    and exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;