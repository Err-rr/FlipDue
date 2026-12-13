# Database

`migrations/` holds the schema, oldest first. Apply a new file by pasting it into
Supabase → **SQL Editor** → **Run** (once per file, in order).

## Checking a migration locally

The RLS check runs the migration against a plain Postgres with a tiny stand-in for
Supabase's `auth` schema, then proves each user can only touch their own rows:

```bash
createdb fd_test
```

```bash
psql -v ON_ERROR_STOP=1 -d fd_test -f supabase/tests/mock-supabase.sql -f supabase/migrations/20261212170000_profiles_and_todos.sql -f supabase/migrations/20261212180000_grant_data_api_access.sql -f supabase/migrations/20261212190000_telegram_reminders.sql -f supabase/migrations/20261213090000_repeating_todos.sql -f supabase/migrations/20261213120000_abuse_limits.sql -f supabase/migrations/20261213150000_timer_pings.sql -f supabase/tests/rls-check.sql -f supabase/tests/telegram-check.sql -f supabase/tests/repeat-check.sql -f supabase/tests/limits-check.sql -f supabase/tests/timer-pings-check.sql
```

The cron job needs Supabase's `pg_cron`, `pg_net` and Vault, so locally it runs
against small stand-ins instead (this checks the SQL, not the real scheduler):

```bash
sed '/^create extension/d' supabase/migrations/20261212200000_reminder_cron.sql > /tmp/flipdue-cron.sql
```

```bash
psql -v ON_ERROR_STOP=1 -d fd_test -f supabase/tests/cron-stub.sql -f supabase/tests/cron-check.sql
```
