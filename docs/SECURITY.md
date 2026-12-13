# Security

How FlipDue is protected, and what the audit on 13 Dec 2026 checked. Re-run the
checks at the bottom after big changes.

## How the pieces trust each other

| Part | Who can use it | What protects it |
|---|---|---|
| Website pages | Anyone | Nothing private is rendered on the server; data loads after sign-in |
| To-dos and profiles (Supabase) | Only the signed-in owner | Row-level security on every table; column-level grants; anon role has no access |
| `/api/telegram/webhook` | Only Telegram | `X-Telegram-Bot-Api-Secret-Token` checked in constant time; bodies over 64 KB refused |
| `/api/cron/reminders` | Only the Supabase cron job | `Authorization: Bearer <CRON_SECRET>` checked in constant time |
| `/auth/callback` | Anyone returning from Google | Fixed redirect to `/clock` (no open redirect); the code is single-use |

There are no admin pages and no passwords: sign-in is Google only, handled by
Supabase Auth, so FlipDue never stores or hashes a password.

## Secrets

- Public (fine in the browser): `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME`.
- Server only, set in Vercel as Sensitive: `SUPABASE_SECRET_KEY`,
  `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `CRON_SECRET`. They are read in
  `src/server/env.ts`, which imports `server-only` so it can never be bundled for
  the browser.
- `.env*` files are git-ignored (except `.env.example`, which has names only).
- The bot token is never logged: failed Telegram calls log only the method name.

## Limits (database, so nobody can skip them)

- 1000 to-dos per person, and at most 60 new ones a minute.
- Titles 1–200 characters; up to 5 reminders each, 1–1440 minutes.
- Time zones must be real; display names are trimmed to 100 characters.
- A bad time zone on any profile cannot stop reminders for everyone (code falls
  back to Asia/Kolkata).

Sign-in attempts are rate limited by Supabase Auth itself.

## Browser protections

Every response carries a Content Security Policy (scripts only from this site;
network only to this site and the Supabase project; images also from Google
avatars; no framing, no plugins), plus `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` and HSTS.
`X-Powered-By` is off. No production source maps are shipped.

User text is only ever shown through React (escaped); there is no
`dangerouslySetInnerHTML`. Text sent to Telegram is HTML-escaped.

CORS: no `Access-Control-Allow-Origin` header is sent, so other sites can't call
the API from a browser.

## Audit checklist (13 Dec 2026)

- [x] Full git history (all commits) scanned for keys, tokens, private keys and `.env` files: none found
- [x] Build with fake secrets: none of the four server secrets appear in the browser bundle
- [x] Every table: row-level security on, policies limited to the owner, anon revoked
- [x] Every `security definer` function: `search_path = ''`, execute granted only where needed
- [x] API routes: wrong secret → 401, other methods → 405
- [x] `.env`, `.git/config`, `package.json`, `next.config.ts`, migrations: all 404 on the site
- [x] `npm audit`: 0 vulnerabilities
- [x] XSS: no raw HTML rendering; Telegram output escaped
- [x] Content Security Policy tested against every page and flow (sign-in UI, to-dos, timers, overlay): no violations

## Things to do in dashboards (not code)

- Vercel → Settings → Environment Variables: mark the four server secrets as **Sensitive**.
- Optional: Vercel → Firewall → add a rate-limit rule for `/api/*` (free plan allows one).
- Supabase → Authentication → Rate Limits: keep the defaults on.
- Rotate a secret right away if it is ever pasted into a chat, an issue or a commit.

## Re-running the checks

```bash
npm audit
```

```bash
git log --all -p | grep -nE "sb_secret_|[0-9]{8,10}:AA[A-Za-z0-9_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY"
```

```bash
curl -sI https://flipdue.vercel.app/ | grep -iE "content-security|x-frame|strict-transport"
```

Database checks: see `supabase/README.md`.
