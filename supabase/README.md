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
psql -v ON_ERROR_STOP=1 -d fd_test -f supabase/tests/mock-supabase.sql -f supabase/migrations/20261212170000_profiles_and_todos.sql -f supabase/migrations/20261212180000_grant_data_api_access.sql -f supabase/migrations/20261212190000_telegram_reminders.sql -f supabase/tests/rls-check.sql -f supabase/tests/telegram-check.sql
```
