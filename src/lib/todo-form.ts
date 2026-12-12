import { DEFAULT_REMINDERS } from "./reminders";
import { cleanWeekdays, type Repeat } from "./repeat";
import { pad2 } from "./time";
import type { TimeMode, Todo, TodoDraft } from "./todos";

/** What the to-do form edits: plain strings, as <input type="date|time"> gives them. */
export type TodoForm = {
  title: string;
  mode: TimeMode;
  date: string; // YYYY-MM-DD
  start: string; // HH:MM, window only
  end: string; // HH:MM, the deadline or the window's end
  remind: number[]; // minutes before, for Telegram
  repeat: Repeat | null;
  weekdays: number[]; // for weekly, 0 = Sunday
};

const dateInput = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const timeInput = (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

/** A fresh form: today, from the next full hour to the hour after. */
export function emptyForm(now: number): TodoForm {
  const start = new Date(now);
  start.setHours(start.getHours() + 1, 0, 0, 0);
  const end = new Date(start);
  end.setHours(end.getHours() + 1);
  return { title: "", mode: "none", date: dateInput(start), start: timeInput(start), end: timeInput(end), remind: [...DEFAULT_REMINDERS], repeat: null, weekdays: [] };
}

/** The form for editing an existing to-do. */
export function formFromTodo(todo: Todo, now: number): TodoForm {
  const base = emptyForm(now);
  const due = todo.due_at ? new Date(todo.due_at) : null;
  const starts = todo.starts_at ? new Date(todo.starts_at) : null;
  return {
    title: todo.title,
    mode: todo.time_mode,
    date: due ? dateInput(due) : base.date,
    start: starts ? timeInput(starts) : base.start,
    end: due ? timeInput(due) : base.end,
    remind: [...todo.remind_minutes],
    repeat: todo.repeat,
    weekdays: [...(todo.repeat_weekdays ?? [])],
  };
}

/** The weekday (0 = Sunday) of a YYYY-MM-DD date, or null if malformed. */
export function weekdayOf(date: string): number | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return d ? new Date(+d[1], +d[2] - 1, +d[3]).getDay() : null;
}

/** Local date + time strings to an ISO timestamp, or null if either is malformed. */
export function localIso(date: string, time: string): string | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  if (!d || !t) return null;
  const value = new Date(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]);
  return Number.isNaN(value.getTime()) ? null : value.toISOString();
}

export type DraftResult = { ok: true; draft: TodoDraft } | { ok: false; error: string };

/** Check the form and turn it into what the database stores. */
export function draftFromForm(form: TodoForm): DraftResult {
  const title = form.title.trim();
  if (!title) return { ok: false, error: "Give it a name." };
  if (title.length > 200) return { ok: false, error: "Keep the name under 200 characters." };
  // Sorted, unique, at most five, each 1 min to 24 h: what the database accepts.
  const remind = [...new Set(form.remind)].filter((m) => Number.isInteger(m) && m >= 1 && m <= 1440).sort((a, b) => a - b).slice(0, 5);

  if (form.mode === "none") {
    return { ok: true, draft: { title, time_mode: "none", starts_at: null, due_at: null, remind_minutes: remind, repeat: null, repeat_weekdays: null } };
  }

  const due = localIso(form.date, form.end);
  if (!due) return { ok: false, error: "Pick a date and time." };

  const weekdays = cleanWeekdays(form.weekdays);
  if (form.repeat === "weekly" && weekdays.length === 0) return { ok: false, error: "Pick at least one day." };
  const repeat = { repeat: form.repeat, repeat_weekdays: form.repeat === "weekly" ? weekdays : null };

  if (form.mode === "deadline") {
    return { ok: true, draft: { title, time_mode: "deadline", starts_at: null, due_at: due, remind_minutes: remind, ...repeat } };
  }

  const starts = localIso(form.date, form.start);
  if (!starts) return { ok: false, error: "Pick a start time." };
  if (Date.parse(starts) >= Date.parse(due)) return { ok: false, error: "The end has to be after the start." };
  return { ok: true, draft: { title, time_mode: "window", starts_at: starts, due_at: due, remind_minutes: remind, ...repeat } };
}
