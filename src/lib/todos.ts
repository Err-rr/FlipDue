import type { Repeat } from "./repeat";
import { pad2, type HourFormat } from "./time";

export type TimeMode = "none" | "deadline" | "window";

/** A row of the `todos` table. Timestamps are ISO strings, as Supabase returns them. */
export type Todo = {
  id: string;
  title: string;
  time_mode: TimeMode;
  starts_at: string | null;
  due_at: string | null;
  done_at: string | null;
  created_at: string;
  /** Minutes before the deadline (or window start) to send a Telegram reminder. */
  remind_minutes: number[];
  /** Null when it doesn't repeat. Ticking a repeating to-do creates the next one. */
  repeat: Repeat | null;
  /** For weekly: 0 = Sunday … 6 = Saturday. */
  repeat_weekdays: number[] | null;
};

/** What a new or edited to-do needs; the database fills in the rest. */
export type TodoDraft = Pick<Todo, "title" | "time_mode" | "starts_at" | "due_at" | "remind_minutes" | "repeat" | "repeat_weekdays">;

export type TodoState =
  | "done"
  | "overdue" // past due and not done
  | "now" // inside its time window
  | "soon" // due within the hour
  | "later" // has a time, more than an hour away
  | "anytime"; // no time attached

export const SOON_MS = 60 * 60_000;

const ms = (iso: string | null) => (iso ? Date.parse(iso) : NaN);

export function todoState(todo: Todo, now: number): TodoState {
  if (todo.done_at) return "done";
  if (todo.time_mode === "none" || !todo.due_at) return "anytime";
  const due = ms(todo.due_at);
  if (now >= due) return "overdue";
  if (todo.time_mode === "window" && now >= ms(todo.starts_at)) return "now";
  if (due - now <= SOON_MS) return "soon";
  return "later";
}

/**
 * Order for the list: open timed to-dos by due time, then open ones with no
 * time (newest first), then done ones (most recently finished first).
 */
export function sortTodos(todos: Todo[]): Todo[] {
  const rank = (t: Todo) => (t.done_at ? 2 : t.due_at ? 0 : 1);
  return [...todos].sort((a, b) => {
    const r = rank(a) - rank(b);
    if (r !== 0) return r;
    if (rank(a) === 0) return ms(a.due_at) - ms(b.due_at);
    if (rank(a) === 1) return ms(b.created_at) - ms(a.created_at);
    return ms(b.done_at) - ms(a.done_at);
  });
}

/** The open to-do whose deadline comes next (not already overdue), or null. */
export function nextDue(todos: Todo[], now: number): Todo | null {
  let best: Todo | null = null;
  for (const t of todos) {
    if (t.done_at || !t.due_at || ms(t.due_at) <= now) continue;
    if (!best || ms(t.due_at) < ms(best.due_at)) best = t;
  }
  return best;
}

export function formatClockTime(date: Date, format: HourFormat): string {
  const h = date.getHours();
  const m = pad2(date.getMinutes());
  if (format === "24h") return `${pad2(h)}:${m}`;
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? "AM" : "PM"}`;
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** "", "Tomorrow", or e.g. "Mon 15 Dec" for a date relative to today. */
export function dayLabel(date: Date, now: Date): string {
  if (sameDay(date, now)) return "";
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (sameDay(date, tomorrow)) return "Tomorrow";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(date, yesterday)) return "Yesterday";
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
}

/** "before 14:00", "18:00–19:00", "Tomorrow before 9:00 AM", or "" for no time. */
export function describeTime(todo: Todo, now: number, format: HourFormat): string {
  if (todo.time_mode === "none" || !todo.due_at) return "";
  const due = new Date(todo.due_at);
  const day = dayLabel(due, new Date(now));
  const prefix = day ? `${day} ` : "";
  if (todo.time_mode === "window" && todo.starts_at) {
    return `${prefix}${formatClockTime(new Date(todo.starts_at), format)}–${formatClockTime(due, format)}`;
  }
  return `${prefix}before ${formatClockTime(due, format)}`;
}

/** "in 23 min", "in 2 h 5 min", "12 min late", "now". */
export function relativeTo(targetIso: string, now: number): string {
  const diff = ms(targetIso) - now;
  const mins = Math.round(Math.abs(diff) / 60_000);
  if (mins === 0) return "now";
  const text =
    mins < 60
      ? `${mins} min`
      : mins < 24 * 60
        ? `${Math.floor(mins / 60)} h${mins % 60 ? ` ${mins % 60} min` : ""}`
        : `${Math.round(mins / (24 * 60))} d`;
  return diff > 0 ? `in ${text}` : `${text} late`;
}
