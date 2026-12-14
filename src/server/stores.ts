import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ReminderTodo } from "@/lib/reminders";
import type { SummaryProfile } from "@/lib/summaries";
import type { TimerPing } from "@/lib/timer-pings";
import type { Todo } from "@/lib/todos";
import type { BotStore } from "./telegram-bot";
import { claimKey, type Recipient, type ReminderStore } from "./reminder-job";
import type { SummaryStore } from "./summary-job";
import type { TimerPingStore } from "./timer-ping-job";

const COLUMNS = "id,user_id,title,time_mode,starts_at,due_at,done_at,remind_minutes,snoozed_until,repeat,repeat_weekdays";

/** Supabase with the secret key: bypasses row-level security, so server code only. */
export function adminClient(url: string, secretKey: string): SupabaseClient {
  return createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

function check<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data as T;
}

export function reminderStore(db: SupabaseClient): ReminderStore {
  return {
    async upcoming(nowIso, untilIso) {
      return check(
        await db
          .from("todos")
          .select(COLUMNS)
          .is("done_at", null)
          .neq("time_mode", "none")
          .gt("due_at", nowIso)
          .lt("due_at", untilIso),
      ) as ReminderTodo[];
    },
    async snoozed(nowIso) {
      return check(
        await db.from("todos").select(COLUMNS).is("done_at", null).lte("snoozed_until", nowIso),
      ) as ReminderTodo[];
    },
    async recipients(userIds) {
      const rows = check(
        await db
          .from("profiles")
          .select("id,telegram_chat_id,time_zone")
          .in("id", userIds)
          .not("telegram_chat_id", "is", null),
      ) as { id: string; telegram_chat_id: number; time_zone: string }[];
      return new Map<string, Recipient>(rows.map((r) => [r.id, { chatId: r.telegram_chat_id, timeZone: r.time_zone }]));
    },
    async claim(rows) {
      const inserted = check(
        await db
          .from("reminder_log")
          .upsert(rows, { onConflict: "todo_id,anchor_at,minutes_before", ignoreDuplicates: true })
          .select("todo_id,anchor_at,minutes_before"),
      ) as { todo_id: string; anchor_at: string; minutes_before: number }[];
      return new Set(inserted.map((r) => claimKey(r.todo_id, r.anchor_at, r.minutes_before)));
    },
    async clearSnooze(todoId, nowIso) {
      const rows = check(
        await db
          .from("todos")
          .update({ snoozed_until: null })
          .eq("id", todoId)
          .lte("snoozed_until", nowIso)
          .select("id"),
      ) as { id: string }[];
      return rows.length > 0;
    },
  };
}

export function timerPingStore(db: SupabaseClient): TimerPingStore {
  return {
    async claimDue(nowIso) {
      return check(
        await db.from("timer_pings").delete().lte("ends_at", nowIso).select("user_id,kind,ends_at,label"),
      ) as TimerPing[];
    },
    recipients: reminderStore(db).recipients,
  };
}

const SUMMARY_PROFILE_COLUMNS =
  "id,telegram_chat_id,time_zone,daily_summary_at,weekly_summary_day,weekly_summary_at,daily_summary_sent,weekly_summary_sent";
const TODO_COLUMNS = "id,title,time_mode,starts_at,due_at,done_at,created_at,remind_minutes,repeat,repeat_weekdays";

export function summaryStore(db: SupabaseClient): SummaryStore {
  return {
    async profiles() {
      return check(
        await db
          .from("profiles")
          .select(SUMMARY_PROFILE_COLUMNS)
          .not("telegram_chat_id", "is", null)
          .or("daily_summary_at.not.is.null,weekly_summary_at.not.is.null"),
      ) as SummaryProfile[];
    },
    async todos(userId, sinceIso) {
      return check(
        await db
          .from("todos")
          .select(TODO_COLUMNS)
          .eq("user_id", userId)
          .or(`done_at.is.null,done_at.gte.${sinceIso}`),
      ) as Todo[];
    },
    async claim(userId, kind, day) {
      const column = kind === "daily" ? "daily_summary_sent" : "weekly_summary_sent";
      const rows = check(
        await db
          .from("profiles")
          .update({ [column]: day })
          .eq("id", userId)
          .or(`${column}.is.null,${column}.neq.${day}`)
          .select("id"),
      ) as { id: string }[];
      return rows.length > 0;
    },
  };
}

export function botStore(db: SupabaseClient): BotStore {
  return {
    async link(code, chatId) {
      return check(await db.rpc("link_telegram", { link_code: code, chat: chatId })) as string | null;
    },
    async findForChat(todoId, chatId) {
      const todo = check(
        await db.from("todos").select("id,title,done_at,user_id").eq("id", todoId).maybeSingle(),
      ) as { id: string; title: string; done_at: string | null; user_id: string } | null;
      if (!todo) return null;
      const owner = check(
        await db
          .from("profiles")
          .select("id")
          .eq("id", todo.user_id)
          .eq("telegram_chat_id", chatId)
          .maybeSingle(),
      );
      return owner ? { id: todo.id, title: todo.title, done_at: todo.done_at } : null;
    },
    async markDone(todoId, nowIso) {
      check(await db.from("todos").update({ done_at: nowIso, snoozed_until: null }).eq("id", todoId).is("done_at", null));
    },
    async snooze(todoId, untilIso) {
      check(await db.from("todos").update({ snoozed_until: untilIso }).eq("id", todoId));
    },
  };
}
