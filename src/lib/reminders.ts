import { repeatLabel } from "./repeat";
import { relativeTo, type Todo } from "./todos";

/** A to-do as the reminder job sees it (server side, across all users). */
export type ReminderTodo = Pick<Todo, "id" | "title" | "time_mode" | "starts_at" | "due_at" | "done_at"> & {
  user_id: string;
  remind_minutes: number[];
  snoozed_until: string | null;
} & Partial<Pick<Todo, "repeat" | "repeat_weekdays">>;

export const REMINDER_CHOICES = [5, 10, 15, 30, 60] as const;
export const DEFAULT_REMINDERS = [10];
export const SNOOZE_MINUTES = 10;

/** What a reminder counts down to: a window's start, or the deadline. */
export function anchorOf(todo: Pick<Todo, "time_mode" | "starts_at" | "due_at">): string | null {
  if (todo.time_mode === "window") return todo.starts_at;
  if (todo.time_mode === "deadline") return todo.due_at;
  return null;
}

/**
 * Reminder offsets (minutes before) whose moment has come, for a to-do that
 * is still open and whose anchor hasn't passed. A to-do added with less time
 * left than its reminder still gets one message straight away.
 */
export function dueOffsets(todo: ReminderTodo, now: number): number[] {
  if (todo.done_at) return [];
  const anchor = anchorOf(todo);
  if (!anchor) return [];
  const at = Date.parse(anchor);
  if (now >= at) return [];
  return todo.remind_minutes.filter((m) => at - m * 60_000 <= now);
}

// ── Message text ─────────────────────────────────────────────────────────────

export const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The profile default, used when a saved time zone isn't a real one. */
export const FALLBACK_TIME_ZONE = "Asia/Kolkata";

/** A time zone Intl accepts. A bad value saved on a profile must never crash the reminder job. */
export function safeTimeZone(timeZone: string | null | undefined): string {
  if (!timeZone) return FALLBACK_TIME_ZONE;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone });
    return timeZone;
  } catch {
    return FALLBACK_TIME_ZONE;
  }
}

function zoned(iso: string | number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: safeTimeZone(timeZone),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "short",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
    weekday: get("weekday"),
  };
}

/** "", "tomorrow ", or "Tue " when the moment isn't today in that time zone. */
function dayPrefix(iso: string, now: number, timeZone: string): string {
  const target = zoned(iso, timeZone);
  if (target.day === zoned(now, timeZone).day) return "";
  if (target.day === zoned(now + 24 * 3_600_000, timeZone).day) return "tomorrow ";
  return `${target.weekday} `;
}

/** "before 14:00", "tomorrow 18:00–19:00", in the person's time zone. */
export function whenText(todo: ReminderTodo, now: number, timeZone: string): string {
  if (!todo.due_at) return "";
  const prefix = dayPrefix(todo.due_at, now, timeZone);
  const due = zoned(todo.due_at, timeZone).time;
  if (todo.time_mode === "window" && todo.starts_at) {
    return `${prefix}${zoned(todo.starts_at, timeZone).time}–${due}`;
  }
  return `${prefix}before ${due}`;
}

/** The Telegram message (HTML) for a reminder. */
export function reminderText(
  todo: ReminderTodo,
  now: number,
  timeZone: string,
  kind: "reminder" | "snooze" = "reminder",
): string {
  const title = `<b>${escapeHtml(todo.title)}</b>`;
  const when = whenText(todo, now, timeZone);
  const anchor = anchorOf(todo);
  const window = todo.time_mode === "window";

  let left = "";
  if (anchor && Date.parse(anchor) > now) {
    left = window ? `starts ${relativeTo(anchor, now)}` : relativeTo(anchor, now);
  } else if (todo.due_at && Date.parse(todo.due_at) > now) {
    left = `ends ${relativeTo(todo.due_at, now)}`;
  } else if (todo.due_at) {
    left = relativeTo(todo.due_at, now);
  }

  const lead = kind === "snooze" ? "⏰ Again:" : "⏰";
  const repeats = repeatLabel(
    { repeat: todo.repeat ?? null, repeat_weekdays: todo.repeat_weekdays ?? null, due_at: todo.due_at },
    timeZone,
  );
  const text = `${lead} ${title}\n${[when, left].filter(Boolean).join(" · ")}`;
  return repeats ? `${text}\n↻ ${repeats}` : text;
}

// ── Telegram buttons ─────────────────────────────────────────────────────────

export type ReminderAction = { kind: "done" | "snooze"; todoId: string };

export const actionData = (a: ReminderAction) => `${a.kind}:${a.todoId}`;

export function parseAction(data: string | undefined): ReminderAction | null {
  const m = /^(done|snooze):([0-9a-f-]{36})$/.exec(data ?? "");
  return m ? { kind: m[1] as ReminderAction["kind"], todoId: m[2] } : null;
}

export const reminderButtons = (todoId: string) => [
  [
    { text: "✅ Done", callback_data: actionData({ kind: "done", todoId }) },
    { text: `⏰ Snooze ${SNOOZE_MINUTES} min`, callback_data: actionData({ kind: "snooze", todoId }) },
  ],
];
