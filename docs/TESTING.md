# Testing FlipDue with friends

Thanks for trying it. This takes about 15 minutes. Note anything that's
confusing, broken or ugly, with a screenshot if you can, and which phone or
laptop and browser you used.

## Before you start (owner)

Google sign-in only lets in people on the **Test users** list while the Google
app is in testing mode. Either add each friend's Gmail address under Google
Cloud → Google Auth Platform → Audience → Test users, or publish the app there.
FlipDue only asks for name, email and photo, so publishing shouldn't need
Google's review; Google will show the exact requirements when you click it.

## 1. Install (5 min)

- [ ] Open <https://flipdue.vercel.app/install> on your phone and follow the steps for your phone.
- [ ] Open FlipDue from the new home-screen icon. Does it open full screen, with no browser bars?

## 2. Clock and timers (3 min)

- [ ] Switch 12h / 24h and seconds on and off.
- [ ] Try full screen. Do the controls fade after a few seconds and come back when you touch the screen?
- [ ] Start a 1-minute countdown. Do you get a sound and a "Time's up" when it ends?
- [ ] Laptop, Chrome or Edge only: try the compact overlay button. Does a small clock stay on top of other windows?

## 3. To-dos (3 min)

- [ ] Sign in with Google from the to-do list.
- [ ] Add one with **Before** a time about 15 minutes from now. Does it show under the clock?
- [ ] Open FlipDue on a second device (laptop or another phone). Is the to-do there? Tick it there: does the first device update by itself?
- [ ] Add one with **Between** two times, and one with **No time**.
- [ ] Edit a to-do and delete one.

## 4. Telegram reminders (5 min)

- [ ] Avatar → **Connect Telegram** → **Telegram app** (phone) or **Telegram Web** (laptop) → **Start**. Does the bot say "Connected", and the menu show "On"?
- [ ] Add a to-do **Before** a time 12 minutes from now with **10m** selected. Does a message arrive about 2 minutes later?
- [ ] Press **Snooze 10m** in the message. Does it come back 10 minutes later?
- [ ] Press **Done**. Is it ticked on the site?
- [ ] Start a 1-minute countdown, then close the tab. Does "Timer done" arrive on Telegram within about a minute after it ends?

## 5. Repeats (2 min)

- [ ] Add a to-do with **Repeat → Weekly** on one day. Does the list show "every …"?
- [ ] Tick it done. Does the next one appear for the following week?
- [ ] Untick the first one. Does the extra copy disappear?

## 6. Summaries (2 min)

- [ ] Avatar → **Summaries** → turn on **Daily** and set the time 2 minutes from now. Does "Today: x/y done" arrive on Telegram, listing what's left?
- [ ] Turn on **Weekly**, pick today and a time 2 minutes from now. Does "Your week" arrive?

## Tell us

What was the most confusing moment? What would make you use this every day?
