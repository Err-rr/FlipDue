-- Runs the cron migration (minus its CREATE EXTENSION lines) twice against
-- cron-stub.sql and shows the call the job would make. See README.md.
\i /tmp/flipdue-cron.sql
\i /tmp/flipdue-cron.sql
select count(*) as jobs from cron.jobs; -- expect 1
do $$ begin execute (select command from cron.jobs where name = 'flipdue-reminders'); end $$;
select url, headers->>'Authorization' as auth, timeout from net.calls; -- expect Bearer s3cret
