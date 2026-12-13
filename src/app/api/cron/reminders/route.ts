import { serverEnv } from "@/server/env";
import { runReminders } from "@/server/reminder-job";
import { secretMatches } from "@/server/secrets";
import { adminClient, reminderStore, timerPingStore } from "@/server/stores";
import { telegramClient } from "@/server/telegram";
import { runTimerPings } from "@/server/timer-ping-job";

/**
 * Called every minute by Supabase (pg_cron + pg_net) with
 * "Authorization: Bearer <CRON_SECRET>". Sends any reminders that are due,
 * and "timer done" pings for countdowns and Pomodoros that have ended.
 */
async function handle(request: Request) {
  const env = serverEnv();
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!secretMatches(bearer, env.cronSecret)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!env.supabaseUrl || !env.supabaseSecretKey || !env.telegramBotToken) {
    return Response.json({ error: "not configured" }, { status: 503 });
  }

  const db = adminClient(env.supabaseUrl, env.supabaseSecretKey);
  const telegram = telegramClient(env.telegramBotToken);
  const now = Date.now();

  // Run separately, so a problem with one never holds up the other.
  const [reminders, timers] = await Promise.allSettled([
    runReminders(reminderStore(db), telegram, now),
    runTimerPings(timerPingStore(db), telegram, now),
  ]);
  if (reminders.status === "rejected") console.error("reminder job failed", reminders.reason);
  if (timers.status === "rejected") console.error("timer ping job failed", timers.reason);
  if (reminders.status === "rejected") {
    return Response.json({ error: "failed" }, { status: 500 });
  }
  return Response.json({
    sent: reminders.value.sent,
    timers: timers.status === "fulfilled" ? timers.value.sent : "failed",
  });
}

export const GET = handle;
export const POST = handle;
