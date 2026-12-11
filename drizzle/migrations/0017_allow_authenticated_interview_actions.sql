-- Allow signed-in interview participants to invoke the guarded transition RPC.
-- The function independently verifies auth.uid(), actor identity and participant ownership.
REVOKE ALL ON FUNCTION public.apply_interview_action(uuid,text,uuid,text,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.apply_interview_action(uuid,text,uuid,text,jsonb) TO authenticated, service_role;

COMMENT ON FUNCTION public.apply_interview_action(uuid,text,uuid,text,jsonb) IS
  'Authenticated participants may execute; the function verifies auth.uid() matches actor identity and interview ownership. Trusted server functions may also call it with service_role after application-level checks.';