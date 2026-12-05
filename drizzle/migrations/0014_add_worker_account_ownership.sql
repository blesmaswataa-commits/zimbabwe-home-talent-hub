-- Add account ownership for worker profiles without changing legacy records.
-- Existing profiles remain unclaimed until the worker completes a verified claim flow.
ALTER TABLE public.workers
  ADD COLUMN IF NOT EXISTS auth_user_id uuid NULL
  REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS workers_auth_user_id_unique
  ON public.workers (auth_user_id)
  WHERE auth_user_id IS NOT NULL;

COMMENT ON COLUMN public.workers.auth_user_id IS
  'Supabase Auth account that owns this worker profile. NULL means an existing/unclaimed legacy profile; never auto-assign legacy records.';
