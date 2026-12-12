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

## Phase 2: Login and private to-dos (built; waiting on the first real sign-in test)
- [x] Supabase project + Google login
- [x] Tables: profiles, todos; row-level security so each list is private (checked locally)
- [x] To-do panel next to the clock: add, edit, done, delete
- [x] Time modes: none, "before X", "between X and Y"
- [x] Next deadline shown under the clock and in the compact overlay
- [x] Live sync between phone and laptop

## Phase 3: Telegram reminders
- [ ] Bot `@FlipDueBot` (you: create it in BotFather, add the token to the dashboard)
- [ ] "Connect Telegram" one-tap linking
- [ ] Cloudflare Worker cron, every minute: send due reminders
- [ ] Done and Snooze 10m buttons in the message
- [ ] Per to-do reminder offsets (e.g. 10 and 5 minutes before)
- [ ] Countdown timers also ping Telegram when they end

## Phase 4: Repeating to-dos
- [ ] Daily, weekly (chosen days), monthly, yearly (RRULE)
- [ ] Completing one schedules the next

## Phase 5: Polish
- [ ] Per-user time zone
- [ ] Install guides for Android and iPhone
- [ ] Testing with friends

## Later
- WhatsApp reminders
- Custom domain, store apps
