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

/** Groups the list is arranged in, top to bottom. */
export type TodoGroup = "anytime" | "scheduled" | "daily" | "weekly" | "monthly" | "yearly" | "done";

export const GROUP_ORDER: TodoGroup[] = ["anytime", "scheduled", "daily", "weekly", "monthly", "yearly", "done"];

export const GROUP_LABEL: Record<TodoGroup, string> = {
  anytime: "Anytime",
  scheduled: "Scheduled",
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
  done: "Done",
};

export function todoGroup(todo: Todo): TodoGroup {
  if (todo.done_at) return "done";
  if (!todo.due_at) return "anytime";
  return todo.repeat ?? "scheduled";
}

/**
 * Order for the list: to-dos with no time first (oldest first, like a
 * queue), then one-off dated ones, then repeats from the shortest cycle to
 * the longest (daily, weekly, monthly, yearly), each by when it's due. Done
 * ones go last, most recently finished first.
 */
export function sortTodos(todos: Todo[]): Todo[] {
  const rank = (t: Todo) => GROUP_ORDER.indexOf(todoGroup(t));
  return [...todos].sort((a, b) => {
    const r = rank(a) - rank(b);
    if (r !== 0) return r;
    const group = todoGroup(a);
    if (group === "anytime") return ms(a.created_at) - ms(b.created_at);
    if (group === "done") return ms(b.done_at) - ms(a.done_at);
    return ms(a.due_at) - ms(b.due_at);
  });
}

/** How close a deadline must be to jump ahead of the list order under the clock. */
export const URGENT_MS = 15 * 60_000;

/**
 * The one to-do shown under the clock: the top of the list, except that
 * anything overdue, under way, or due within 15 minutes comes first (the
 * earliest of those), so a deadline is never hidden behind an "anytime" task.
 * `todos` must already be in list order.
 */
export function focusTodo(todos: Todo[], now: number): Todo | null {
  let urgent: Todo | null = null;
  for (const t of todos) {
    if (t.done_at || !t.due_at) continue;
    const startsOrDue = t.time_mode === "window" && t.starts_at ? ms(t.starts_at) : ms(t.due_at);
    if (startsOrDue - now > URGENT_MS) continue;
    if (!urgent || ms(t.due_at) < ms(urgent.due_at)) urgent = t;
  }
  return urgent ?? todos.find((t) => !t.done_at) ?? null;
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
