@AGENTS.md

# FlipDue: rules for every Claude session

## Commit as the owner, always
Every commit in this repo must be authored and committed as the repo owner, so
it counts on their GitHub profile:

- Name: `Err-rr`
- Email: `199067346+Err-rr@users.noreply.github.com` (GitHub's private address
  for this account)

Before the first commit of a session, check `git config user.name` and
`git config user.email` in this repo and set them if they differ. The
SessionStart hook in `.claude/settings.json` does this automatically; check
anyway. Never commit as Claude, `noreply@anthropic.com` or any other identity.
Co-author trailers in the message are fine.

## How to commit
- Straight to `main`. This is the owner's personal repo and they chose no
  branches and no pull requests.
- Many small commits, one idea each, with a clear plain-English subject.
- Verify before every commit; only commit if all four pass:
  `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`.
- Each commit must build on its own (don't commit code that needs a later commit).
- Never commit `.env` files or secrets.

## Database changes
The live site breaks if code asks for columns the database doesn't have yet.
Commit and push a migration first, have the owner run it in the Supabase SQL
Editor, and only then push code that uses it. New Supabase projects don't
auto-grant table access: grant explicitly (see
`supabase/migrations/20261212180000_grant_data_api_access.sql`).
