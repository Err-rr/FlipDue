# FlipDue

A flip clock with a to-do list that knows what time it is.

- **Flip clock**: 12h / 24h, full screen, and a compact always-on-top overlay (Picture-in-Picture in Chrome and Edge).
- **Timers**: countdown, stopwatch and Pomodoro, always started by hand.
- **To-dos tied to the clock** *(in progress)*: "before 14:00" or "between 18:00 and 19:00", repeating daily, weekly, monthly or yearly.
- **Telegram reminders** *(in progress)*: a message a few minutes before something is due, with Done and Snooze buttons.

FlipDue is a website you can install like an app (PWA) on Android, iPhone and laptops.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open <http://localhost:3000>.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run lint` | Lint with ESLint |

## Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (planned) · Telegram Bot API (planned) · Cloudflare Workers cron (planned)
