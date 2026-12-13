import { STALE_PING_MS, timerPingText, type TimerPing } from "@/lib/timer-pings";
import type { Recipient } from "./reminder-job";
import type { Telegram } from "./telegram";

/** What the job needs from the database. */
export type TimerPingStore = {
  /** Delete and return every ping whose end time has passed. Deleting is the claim: each is sent once. */
  claimDue(nowIso: string): Promise<TimerPing[]>;
  /** Telegram chats for these users (users without one are left out). */
  recipients(userIds: string[]): Promise<Map<string, Recipient>>;
};

/** Send "timer done" for every countdown or Pomodoro that has ended. */
export async function runTimerPings(store: TimerPingStore, telegram: Telegram, now: number) {
  const due = (await store.claimDue(new Date(now).toISOString())).filter(
    (p) => now - new Date(p.ends_at).getTime() <= STALE_PING_MS,
  );
  if (due.length === 0) return { sent: 0 };

  const recipients = await store.recipients([...new Set(due.map((p) => p.user_id))]);
  let sent = 0;
  for (const ping of due) {
    const to = recipients.get(ping.user_id);
    if (to && (await telegram.send(to.chatId, timerPingText(ping)))) sent++;
  }
  return { sent };
}
