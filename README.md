<div align="center">

# FlipDue

**A flip clock with a to-do list that knows what time it is.**

Keep a calm, full-screen flip clock on your desk, tie your tasks to the clock,
and get a Telegram message a few minutes before something is due.

### 🔗 [flipdue.vercel.app](https://flipdue.vercel.app)

[Open the clock](https://flipdue.vercel.app/clock) ·
[Install on your phone](https://flipdue.vercel.app/install)

</div>

![FlipDue home page](docs/screenshots/home.jpg)

---

## Contents

- [What it does](#what-it-does)
- [Screenshots](#screenshots)
- [How to use it](#how-to-use-it)
- [Install it like an app](#install-it-like-an-app)
- [Built with](#built-with)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Deploy your own copy](#deploy-your-own-copy)
- [Roadmap](#roadmap)

## What it does

### ⏱ Flip clock
- Real split-flap animation, in **12-hour or 24-hour** time, with or without seconds.
- **Full screen** mode: the controls fade away when you stop moving the mouse,
  and the screen stays awake.
- **Compact overlay**: a small always-on-top clock window that floats above your
  other apps (Chrome and Edge on a laptop).
- **Turn it 90°**: for a phone lying sideways on a stand.

### 🎨 Your own look
- **Six themes**: Graphite, Paper, Sand, Ink, and two quiet scenes, **Night**
  (stars and a moon) and **Dusk** (a sunset over mountains), with frosted cards.
- **Six fonts** for the digits: Classic, Condensed, Slab, Rounded, Mono and Marker.
- **Info on cards**: the weekday, date, AM/PM and small seconds in the card corners.
- Only the clock changes; the rest of the site keeps its dark look. Each device
  remembers its own choice.

### ⏲ Timers
- **Countdown** with presets (1 to 60 minutes) or any length you type.
- **Stopwatch** with laps.
- **Pomodoro**: 25 minutes of work, 5 of rest, and a long break every fourth round.
- Timers only start when you press Start, and end with a soft chime and a
  browser notification.
- **Telegram ping:** if you've connected Telegram, a countdown or Pomodoro also
  messages you when it ends, even if the tab is closed or your phone is locked.
  Pausing, resetting or skipping cancels it.

### ✅ To-dos tied to the clock
- Each to-do can have **no time**, a **deadline** ("before 14:00") or a
  **time window** ("between 18:00 and 19:00").
- The list is grouped: anytime to-dos first, then scheduled ones, then daily,
  weekly, monthly and yearly repeats.
- The top one shows **under the clock**, with a button to tick it done and the
  next one slides in. A deadline due within 15 minutes (or late by under an
  hour) jumps ahead of anytime to-dos.
- **Repeats**: daily, weekly on the days you pick, monthly or yearly. Tick one
  done and the next one appears automatically. If you miss one, it moves to
  its next date at midnight, so today's copy is always there, and
  "20:00 every Thursday" stays 20:00 across daylight-saving changes.

### 💬 Telegram reminders
- A message from the FlipDue bot **5 minutes to 1 hour before** a to-do is due
  (pick up to five reminder times for each to-do).
- **✅ Done** and **💤 Snooze 10m** buttons right in the chat. Done ticks the
  to-do on the website too.
- Linking takes one tap: Connect Telegram → Start.
- **Daily and weekly summaries** (optional, from the account menu): at a time
  you pick, the bot tells you how you did, like "3/5 done", and lists what's
  left. A day counts what you ticked that day plus what's still open from that
  day or earlier, so a weekly to-do only counts on its day.

### 🔄 Private and synced
- Sign in with Google. Your list is visible only to you.
- Changes show up **instantly on every device**: tick something on your phone
  and watch it update on your laptop.

## Screenshots

**The clock, with the date on the cards**

![Flip clock with weekday, date and seconds on the cards](docs/screenshots/clock.jpg)

**Choosing a theme and font**

![Appearance panel with six theme previews over the Night theme](docs/screenshots/appearance.jpg)

**To-dos next to the clock (Paper theme, Slab font)**

![To-do list beside a light flip clock](docs/screenshots/todos.jpg)

**On a phone: home, the Dusk theme, and the to-do list**

![Three phone screens: home page, Dusk-themed clock, to-do list](docs/screenshots/phone.jpg)

## How to use it

1. **Open the clock** at <https://flipdue.vercel.app/clock>. The clock and timers
   work straight away, with no account.
2. **Sign in** from the to-do list icon in the toolbar, then
   **Continue with Google**.
3. **Add a to-do.** Type a name, choose **No time**, **Before** or **Between**,
   pick when to be reminded, and optionally how it repeats.
4. **Connect Telegram** from your avatar (top right):
   - On a phone, tap **Telegram app**, then **Start**.
   - On a laptop, click **Telegram Web**, then **Start**.
   - If Start does nothing, copy the `/start …` message shown and send it to the
     bot.

   The bot replies "✅ Connected", and the menu shows **On**.
5. **Make it yours** with the 🎨 button: a theme, a font, and Info on cards.

### The toolbar

| Button | What it does |
| --- | --- |
| Clock / Timer | Switch between the clock and the timers |
| ☰ | Show or hide your to-dos |
| 24H / 12H | Switch the hour format |
| SEC | Show seconds |
| ↻ | Turn the clock 90° |
| 🎨 | Theme, font and Info on cards |
| ▣ | Compact always-on-top overlay (Chrome and Edge) |
| ⛶ | Full screen |

On phones, ↻ and 🎨 sit at the top next to your avatar, so the bottom bar keeps
only what you reach for most.

## Install it like an app

FlipDue is a website you can install (a PWA), so there's no app store and nothing
to pay for. Once installed it opens full screen with its own icon.

| Device | How |
| --- | --- |
| **Android** (Chrome) | Open the site → menu **⋮** → **Install app** |
| **iPhone / iPad** (Safari) | Open the site → **Share** → **Add to Home Screen** |
| **Laptop** (Chrome or Edge) | Click the install icon at the right of the address bar |

The [install page](https://flipdue.vercel.app/install) shows the steps for your
device, and offers a one-tap install button where the browser supports it.

## Built with

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router) with React 19 and TypeScript |
| Styling | [Tailwind CSS 4](https://tailwindcss.com), self-hosted Google Fonts |
| Database and sign-in | [Supabase](https://supabase.com): Postgres, Google sign-in, realtime updates |
| Reminders | [Telegram Bot API](https://core.telegram.org/bots/api) |
| Scheduling | Supabase `pg_cron` and `pg_net` (every minute) |
| Hosting | [Vercel](https://vercel.com) |
| Tests | [Vitest](https://vitest.dev) unit tests and SQL checks |

Everything runs on free plans.

## How it works

```
 Browser (phone / laptop)
   │  clock, timers, themes: all in the page
   │  to-dos: read and written straight to Supabase, each person sees only their own rows
   │  running timers: their end time is saved, for the Telegram ping
   ▼
 Supabase ──────────────────────────────┐
   │  Postgres + Google sign-in          │ every minute (pg_cron + pg_net)
   │  repeats roll over in a trigger     ▼
   │                          /api/cron/reminders  (Vercel)
   │                                     │ sends due reminders and timer pings
   │                                     ▼
   └──────── /api/telegram/webhook ◀── Telegram ──▶ your chat
              (linking, Done, Snooze)
```

- **Clock and timers** run entirely in the browser. Your look settings are saved
  on the device.
- **To-dos** live in Supabase Postgres. Row-level security means each person can
  only ever read or change their own rows. Realtime updates keep every open
  device in step.
- **Repeats** are handled inside the database, so ticking a to-do on the website
  or with the Telegram Done button behaves the same.
- **Reminders**: Supabase calls `/api/cron/reminders` every minute. It finds
  to-dos coming up, claims each reminder once (so nothing is sent twice) and
  messages the owner on Telegram. In the same run it sends "Timer done" for any
  countdown or Pomodoro whose saved end time has passed, and any daily or
  weekly summary whose time has come (each sent once).
- **Housekeeping**: once a night the database deletes scheduler logs older than
  a week and other records that are no longer needed, so it stays well inside
  Supabase's free plan.
- **The bot**: Telegram posts every message and button press to
  `/api/telegram/webhook`, which links accounts and handles Done and Snooze.

## Project structure

```
src/
├── app/                  Pages and API routes
│   ├── page.tsx          Home page
│   ├── clock/            The clock screen
│   ├── install/          Install guide
│   ├── login/            Google sign-in
│   ├── auth/callback/    Where Google returns after sign-in
│   └── api/
│       ├── cron/reminders/     Sends due Telegram reminders
│       └── telegram/webhook/   Receives bot messages and button presses
├── components/
│   ├── flip/             Flip cards and the clock
│   ├── clock/            Clock screen, appearance panel, scenes, overlay
│   ├── timer/            Countdown, stopwatch, Pomodoro
│   ├── todo/             To-do list, editor, next-due line
│   ├── telegram/         Connect Telegram
│   ├── landing/          Home page sections
│   └── brand/, ui/, auth/, install/
├── hooks/                Time, full screen, overlay, wake lock, saved settings…
├── lib/                  Time maths, repeats, reminder text, themes (with tests)
└── server/               Server-only code: Telegram client, reminder job, bot
supabase/
├── migrations/           Database schema, run in order
└── tests/                SQL checks for permissions, repeats and limits
docs/                     Roadmap, testing checklist, screenshots
```

## Run it locally

You need **Node.js 20 or newer**.

```bash
git clone https://github.com/Err-rr/FlipDue.git
```

```bash
cd FlipDue && npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Open <http://localhost:3000>. The clock, timers and themes work with an empty
`.env.local`. Sign-in, to-dos and reminders need the services below.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |

## Deploy your own copy

1. **Supabase**
   - Create a project.
   - In **SQL Editor**, run each file in `supabase/migrations/` in date order.
   - Under **Authentication → Sign In / Providers**, turn on Google with a client
     ID and secret from Google Cloud Console.
   - Under **Authentication → URL Configuration**, set your site URL and add
     `https://<your-site>/auth/callback` to the redirect URLs.
2. **Telegram**: create a bot with [@BotFather](https://t.me/BotFather) and keep
   its token.
3. **Vercel**: import the repository, then add the environment variables listed
   in [`.env.example`](.env.example). Only the three `NEXT_PUBLIC_` values are
   public; keep the other four secret.
4. **Connect the bot to your site** by opening this address once (fill in your
   token, site and webhook secret):
   ```
   https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<your-site>/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>
   ```
5. **Every-minute reminders**:
   - In Supabase, store your `CRON_SECRET` in Vault as `flipdue_cron_secret`.
   - Change the site URL in `supabase/migrations/20261212200000_reminder_cron.sql`
     to yours, then run that file.

`supabase/README.md` explains how to check the database locally, and
`docs/TESTING.md` is a 15-minute checklist for trying everything out.

## Roadmap

- [x] Flip clock: 12h/24h, seconds, full screen, compact overlay
- [x] Timers: countdown, stopwatch, Pomodoro
- [x] Google sign-in and private to-dos, synced live
- [x] Telegram reminders with Done and Snooze
- [x] Repeating to-dos
- [x] Installable on Android, iPhone and laptops
- [x] Themes, fonts, info on cards, turn 90°
- [x] Countdown and Pomodoro timers ping Telegram when they end
- [x] Daily and weekly summaries on Telegram
- [ ] WhatsApp reminders
- [ ] Custom domain
