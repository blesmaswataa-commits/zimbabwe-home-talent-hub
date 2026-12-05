-- Correct SECURITY DEFINER role check: callers may only check their own role,
-- except trusted service_role operations. Do not use current_user here because
-- SECURITY DEFINER changes it to the function owner.
CREATE OR REPLACE FUNCTION public.has_role(
  _user_id uuid,
  _role public.app_role
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    (
      _user_id = auth.uid()
      OR COALESCE(auth.role(), '') = 'service_role'
    )
    AND EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_id = _user_id
        AND role = _role
    );
$$;
--> statement-breakpoint

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;
