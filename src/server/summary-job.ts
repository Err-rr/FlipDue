import { dailySummaryText, dueSummaries, weeklySummaryText, type SummaryProfile } from "@/lib/summaries";
import type { Todo } from "@/lib/todos";
import type { Telegram } from "./telegram";

/** What the job needs from the database. */
export type SummaryStore = {
  /** People with Telegram connected and at least one summary turned on. */
  profiles(): Promise<SummaryProfile[]>;
  /** A person's open to-dos plus those finished since `sinceIso`. */
  todos(userId: string, sinceIso: string): Promise<Todo[]>;
  /** Record a summary as sent for that local date; false if another run already did. */
  claim(userId: string, kind: "daily" | "weekly", day: string): Promise<boolean>;
};

/** Enough history for a weekly summary in any time zone. */
const LOOKBACK_MS = 9 * 86_400_000;

/** Send any daily or weekly summaries that are due now. */
export async function runSummaries(store: SummaryStore, telegram: Telegram, now: number) {
  let sent = 0;
  for (const p of await store.profiles()) {
    const due = dueSummaries(p, now);
    if (!due.daily && !due.weekly) continue;

    let todos: Todo[] | null = null;
    const load = async () => (todos ??= await store.todos(p.id, new Date(now - LOOKBACK_MS).toISOString()));

    if (due.daily && (await store.claim(p.id, "daily", due.daily))) {
      if (await telegram.send(p.telegram_chat_id, dailySummaryText(await load(), due.daily, p.time_zone))) sent++;
    }
    if (due.weekly && (await store.claim(p.id, "weekly", due.weekly))) {
      if (await telegram.send(p.telegram_chat_id, weeklySummaryText(await load(), due.weekly, p.time_zone))) sent++;
    }
  }
  return { sent };
}
