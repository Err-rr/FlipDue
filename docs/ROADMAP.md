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

## Phase 3: Telegram reminders ✅
- [x] Bot `@FlipDueAppBot` created, secrets in Vercel, webhook set
- [x] "Connect Telegram" linking from the account menu (one-time code, `/start` in the bot)
- [x] Every-minute check: Supabase `pg_cron` calls `/api/cron/reminders` (Vercel's free cron is daily only)
- [x] Done and Snooze 10m buttons in the message
- [x] Per to-do reminder times (5, 10, 15, 30 min, 1 h before)
- [x] Each person's time zone kept in sync for message times
- [x] Countdown and Pomodoro timers ping Telegram when they end (added after Phase 5)
- [x] Nightly clean-up of scheduler logs and spent records, to stay inside the free plan
- [x] Daily and weekly Telegram summaries ("3/5 done" and what's left), at times each person picks

## Phase 4: Repeating to-dos ✅
- [x] Daily, weekly (chosen days), monthly, yearly, in each person's time zone
- [x] Ticking one done creates the next (in the database, so the Telegram Done button does it too)
- [x] Missed ones move to their next date at midnight; monthly from the 31st doesn't drift; unticking removes the untouched copy
- [x] Reminders follow each new copy, and the Telegram message says how it repeats

## Phase 5: Polish (built; friends testing next)
- [x] Install page for Android, iPhone and laptops, with a one-tap install where the browser allows it
- [x] Friendly "page not found" and error pages
- [x] README for people using it and for running it locally
- [x] Test checklist for friends (`docs/TESTING.md`)
- [ ] Friends test it; fix what they find

## Design refresh ✅
- [x] FlipDue logo (a flip card with an F) in the navbars and footer
- [x] Hero: text on the left, live clock on the right
- [x] Clock appearance panel: six themes (Graphite, Paper, Sand, Ink, Night, Dusk) and six fonts, saved per device; only the clock changes
- [x] Info on cards: weekday, date, AM/PM and small seconds in the corners
- [x] Turn the clock 90°
- [x] Checked at phone, tablet and laptop sizes

## Later
- WhatsApp reminders
- Custom domain, store apps
