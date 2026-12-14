import { escapeHtml, safeTimeZone } from "./reminders";
import { sortTodos, type Todo } from "./todos";

/*
 * Daily and weekly Telegram summaries: "Today: 3/5 done", plus what's left.
 *
 * What counts for a day:
 *  - done:  ticked that day (a repeat's done copy, a one-off, an anytime one);
 *  - left:  not done yet, and either has no time or was due that day or
 *           earlier (overdue ones carry over until they're done).
 * So a weekly to-do counts on the day it falls on, and not on the others.
 */

/** The settings and bookkeeping a summary needs from a profile. */
export type SummaryProfile = {
  id: string;
  telegram_chat_id: number;
  time_zone: string;
  daily_summary_at: string | null; // "21:00:00"
  weekly_summary_day: number | null; // 0 = Sunday
  weekly_summary_at: string | null;
  daily_summary_sent: string | null; // "2026-12-14"
  weekly_summary_sent: string | null;
};

/** A summary is sent within this long after its time, so a missed minute isn't a missed summary. */
export const SEND_WINDOW_MIN = 60;

const WEEKDAY: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** A moment as the person sees it: their date, minutes past midnight, and weekday. */
export function localParts(at: string | number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: safeTimeZone(timeZone),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "short",
  }).formatToParts(new Date(at));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
    weekday: WEEKDAY[get("weekday")] ?? 0,
  };
}

const minutesOf = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const inWindow = (nowMin: number, at: string) => {
  const start = minutesOf(at);
  return nowMin >= start && nowMin < start + SEND_WINDOW_MIN;
};

/** Which summaries are due for this person right now (the local date each is for), if any. */
export function dueSummaries(p: SummaryProfile, now: number) {
  const local = localParts(now, p.time_zone);
  const daily =
    p.daily_summary_at && inWindow(local.minutes, p.daily_summary_at) && p.daily_summary_sent !== local.date
      ? local.date
      : null;
  const weekly =
    p.weekly_summary_at &&
    p.weekly_summary_day === local.weekday &&
    inWindow(local.minutes, p.weekly_summary_at) &&
    p.weekly_summary_sent !== local.date
      ? local.date
      : null;
  return { daily, weekly };
}

const dateOf = (iso: string, timeZone: string) => localParts(iso, timeZone).date;

/** Open to-dos that count as left on `day`: no time, or due that day or before. */
export function leftOn(todos: Todo[], day: string, timeZone: string): Todo[] {
  return sortTodos(todos.filter((t) => !t.done_at && (!t.due_at || dateOf(t.due_at, timeZone) <= day)));
}

/** To-dos ticked on `day`. */
export function doneOn(todos: Todo[], day: string, timeZone: string): Todo[] {
  return todos.filter((t) => t.done_at && dateOf(t.done_at, timeZone) === day);
}

/** The seven local dates ending with `day`, oldest first. */
export function weekEnding(day: string): string[] {
  const end = Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10));
  return Array.from({ length: 7 }, (_, i) => new Date(end - (6 - i) * 86_400_000).toISOString().slice(0, 10));
}

const MAX_LISTED = 10;
const SHORT_DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const dayName = (day: string) => SHORT_DAY[new Date(`${day}T12:00:00Z`).getUTCDay()];
const prettyDate = (day: string) => `${dayName(day)} ${Number(day.slice(8, 10))} ${MONTH[Number(day.slice(5, 7)) - 1]}`;

function leftList(left: Todo[], day: string, timeZone: string): string {
  if (left.length === 0) return "";
  const lines = left.slice(0, MAX_LISTED).map((t) => {
    const overdue = t.due_at && dateOf(t.due_at, timeZone) < day ? " <i>(overdue)</i>" : "";
    return `• ${escapeHtml(t.title)}${overdue}`;
  });
  if (left.length > MAX_LISTED) lines.push(`…and ${left.length - MAX_LISTED} more`);
  return `\n\n<b>Still left</b>\n${lines.join("\n")}`;
}

const scoreLine = (done: number, total: number) =>
  total === 0
    ? "Nothing was on your list. 🌤"
    : done === total
      ? `<b>${done}/${total} done</b> 🎉 All clear.`
      : `<b>${done}/${total} done</b>`;

/** The daily summary message (HTML). */
export function dailySummaryText(todos: Todo[], day: string, timeZone: string): string {
  const done = doneOn(todos, day, timeZone).length;
  const left = leftOn(todos, day, timeZone);
  return `📊 <b>Today</b> · ${prettyDate(day)}\n${scoreLine(done, done + left.length)}${leftList(left, day, timeZone)}`;
}

/** The weekly summary message (HTML): done per day, the week's score, and what's left. */
export function weeklySummaryText(todos: Todo[], day: string, timeZone: string): string {
  const days = weekEnding(day);
  const perDay = days.map((d) => `${dayName(d)} ${doneOn(todos, d, timeZone).length}`).join(" · ");
  const done = days.reduce((n, d) => n + doneOn(todos, d, timeZone).length, 0);
  const left = leftOn(todos, day, timeZone);
  return (
    `📅 <b>Your week</b> · ${prettyDate(days[0])} – ${prettyDate(day)}\n${scoreLine(done, done + left.length)}` +
    `\nDone each day: ${perDay}${leftList(left, day, timeZone)}`
  );
}
