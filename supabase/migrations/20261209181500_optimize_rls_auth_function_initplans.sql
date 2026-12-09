-- Cache auth identity lookups once per statement in RLS predicates.
-- This preserves each policy's roles, command, permissiveness and expressions.
DO $migration$
DECLARE
 p record;
 roles_sql text;
 qual_sql text;
 check_sql text;
 create_sql text;
BEGIN
 FOR p IN
  SELECT *
  FROM pg_policies
  WHERE schemaname='public'
  AND (
   (position('AUTH.UID()' in upper(coalesce(qual,'')))>0 AND position('SELECT AUTH.UID()' in upper(coalesce(qual,'')))=0)
   OR (position('AUTH.UID()' in upper(coalesce(with_check,'')))>0 AND position('SELECT AUTH.UID()' in upper(coalesce(with_check,'')))=0)
   OR (position('AUTH.ROLE()' in upper(coalesce(qual,'')))>0 AND position('SELECT AUTH.ROLE()' in upper(coalesce(qual,'')))=0)
   OR (position('AUTH.ROLE()' in upper(coalesce(with_check,'')))>0 AND position('SELECT AUTH.ROLE()' in upper(coalesce(with_check,'')))=0)
  )
 LOOP
  SELECT string_agg(CASE WHEN role_name='public' THEN 'public' ELSE quote_ident(role_name) END, ', ')
  INTO roles_sql FROM unnest(p.roles) AS role_name;
  qual_sql := p.qual;
  check_sql := p.with_check;
  IF qual_sql IS NOT NULL THEN
   qual_sql := replace(replace(replace(qual_sql,'auth.uid()','(select auth.uid())'),'auth.role()','(select auth.role())'),'auth.jwt()','(select auth.jwt())');
  END IF;
  IF check_sql IS NOT NULL THEN
   check_sql := replace(replace(replace(check_sql,'auth.uid()','(select auth.uid())'),'auth.role()','(select auth.role())'),'auth.jwt()','(select auth.jwt())');
  END IF;
  EXECUTE format('DROP POLICY %I ON %I.%I',p.policyname,p.schemaname,p.tablename);
  create_sql := format('CREATE POLICY %I ON %I.%I AS %s FOR %s TO %s%s%s',
    p.policyname,p.schemaname,p.tablename,p.permissive,p.cmd,roles_sql,
    CASE WHEN qual_sql IS NOT NULL THEN format(' USING (%s)',qual_sql) ELSE '' END,
    CASE WHEN check_sql IS NOT NULL THEN format(' WITH CHECK (%s)',check_sql) ELSE '' END);
  EXECUTE create_sql;
 END LOOP;
END;
$migration$;
