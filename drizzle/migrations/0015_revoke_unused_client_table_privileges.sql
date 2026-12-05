-- Remove privileges that are not needed by browser/API clients.
-- RLS does not protect TRUNCATE, so this is defense in depth.
REVOKE TRUNCATE, REFERENCES, TRIGGER
ON ALL TABLES IN SCHEMA public
FROM PUBLIC, anon, authenticated;
