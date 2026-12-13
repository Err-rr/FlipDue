# FlipDue

A flip clock with a to-do list that knows what time it is.
Live at **<https://flipdue.vercel.app>**.

- **Flip clock**: 12h / 24h, optional seconds, full screen, and a compact always-on-top overlay (Picture-in-Picture in Chrome and Edge).
- **Timers**: countdown, stopwatch and Pomodoro, always started by hand.
- **To-dos tied to the clock**: "before 14:00" or "between 18:00 and 19:00"; the next one shows under the clock.
- **Repeats**: daily, weekly on chosen days, monthly or yearly. Ticking one done creates the next.
- **Telegram reminders**: 5 min to 1 h before something is due, with Done and Snooze buttons in the chat.
- **Private and synced**: sign in with Google; your list is yours alone and updates live on every device.

FlipDue is a website you can install like an app (PWA). See
<https://flipdue.vercel.app/install> for Android, iPhone and laptop steps.

## Using it

1. Open <https://flipdue.vercel.app/clock> and sign in with Google from the to-do list.
2. Tap your avatar → **Connect Telegram** → **Telegram app** (phone) or **Telegram Web** (laptop) → **Start**. If Start does nothing, copy the `/start …` message shown and send it to the bot.
3. Add a to-do, pick **Before** or **Between**, choose when to be reminded, and optionally a repeat.

## Run it locally

Requires Node.js 20 or newer. The clock and timers work with no setup; to-dos
and reminders need the services below.

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Then open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |

## Setting up your own copy

1. **Supabase**: create a project and run each file in `supabase/migrations/`
   in order in the SQL Editor. Turn on Google sign-in under Authentication →
   Providers, and add your site's `/auth/callback` to the redirect URLs.
   `supabase/README.md` explains the local database checks.
2. **Telegram**: create a bot with @BotFather.
3. **Environment variables** (Vercel → Settings): see `.env.example` for the
   full list and which ones are secret. Only the `NEXT_PUBLIC_` ones are visible
   in the browser.
4. **Webhook**: point the bot at the site, with your `TELEGRAM_WEBHOOK_SECRET`:
   `https://api.telegram.org/bot<TOKEN>/setWebhook?url=<site>/api/telegram/webhook&secret_token=<secret>`
5. **Every-minute reminders**: store `CRON_SECRET` in Supabase Vault as
   `flipdue_cron_secret`, then run `supabase/migrations/20261212200000_reminder_cron.sql`
   (edit the URL in it to your site first).

Never commit `.env.local` or any key.

## How it fits together

- **Next.js 16** (App Router, TypeScript, Tailwind CSS 4) on **Vercel**.
- **Supabase**: Postgres with row-level security, Google sign-in, realtime sync.
  Repeats roll over in a database trigger, so the site and the Telegram Done
  button behave the same.
- **Telegram Bot API**: `/api/telegram/webhook` handles linking and buttons;
  `/api/cron/reminders` sends due reminders.
- **Supabase pg_cron + pg_net** call the reminder endpoint every minute
  (Vercel's free cron only runs daily).

See `docs/ROADMAP.md` for what's done and what's next.
