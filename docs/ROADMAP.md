# FlipDue roadmap

## Phase 1: Flip clock ✅
- [x] Split-flap cards with flip animation (respects reduced motion)
- [x] 12h / 24h, optional seconds, settings saved in the browser
- [x] Full screen, controls fade after 3 s, screen stays awake
- [x] Compact always-on-top overlay (Document Picture-in-Picture, Chrome and Edge desktop)
- [x] Portrait layout for phones
- [x] Timers: countdown, stopwatch with laps, Pomodoro (always started by hand)
- [x] Chime and notification when a timer ends; badge for running timers
- [x] Landing page, app icon, web app manifest

## Phase 2: Login and private to-dos ✅
- [x] Supabase project + Google login
- [x] Tables: profiles, todos; row-level security so each list is private (checked locally)
- [x] To-do panel next to the clock: add, edit, done, delete
- [x] Time modes: none, "before X", "between X and Y"
- [x] Next deadline shown under the clock and in the compact overlay
- [x] Live sync between phone and laptop

## Phase 3: Telegram reminders (built; waiting on the bot setup and a first real reminder)
- [ ] Bot created in BotFather, token and secrets in Vercel, webhook set (you)
- [x] "Connect Telegram" linking from the account menu (one-time code, `/start` in the bot)
- [x] Every-minute check: Supabase `pg_cron` calls `/api/cron/reminders` (Vercel's free cron is daily only)
- [x] Done and Snooze 10m buttons in the message
- [x] Per to-do reminder times (5, 10, 15, 30 min, 1 h before)
- [x] Each person's time zone kept in sync for message times
- [ ] Moved to later: countdown timers also ping Telegram when they end

## Phase 4: Repeating to-dos
- [ ] Daily, weekly (chosen days), monthly, yearly (RRULE)
- [ ] Completing one schedules the next

## Phase 5: Polish
- [ ] Install guides for Android and iPhone
- [ ] Testing with friends

## Later
- WhatsApp reminders
- Custom domain, store apps
