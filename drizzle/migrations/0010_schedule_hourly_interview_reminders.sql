CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
SELECT cron.schedule('homestaff-interview-reminders','0 * * * *','SELECT public.interview_due_reminders()');