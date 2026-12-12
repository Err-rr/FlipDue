/** How a to-do repeats. Null means it doesn't. Matches the database check. */
export type Repeat = "daily" | "weekly" | "monthly" | "yearly";

export const REPEATS: Repeat[] = ["daily", "weekly", "monthly", "yearly"];

/** Weekdays as the database counts them (0 = Sunday), listed Monday first. */
export const WEEKDAYS: { day: number; short: string; letter: string }[] = [
  { day: 1, short: "Mon", letter: "M" },
  { day: 2, short: "Tue", letter: "T" },
  { day: 3, short: "Wed", letter: "W" },
  { day: 4, short: "Thu", letter: "T" },
  { day: 5, short: "Fri", letter: "F" },
  { day: 6, short: "Sat", letter: "S" },
  { day: 0, short: "Sun", letter: "S" },
];

const ORDER = WEEKDAYS.map((w) => w.day);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Sorted Monday-first, without duplicates or out-of-range values. */
export function cleanWeekdays(days: number[]): number[] {
  return ORDER.filter((d) => days.includes(d));
}

function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

/** The parts of a moment in a time zone (the browser's own when not given). */
function localParts(iso: string, timeZone?: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, day: "numeric", month: "numeric" }).formatToParts(
    new Date(iso),
  );
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { day: get("day"), month: get("month") };
}

/**
 * A short label: "daily", "every Thu", "every Mon, Wed, Fri", "weekdays",
 * "monthly on the 5th", "yearly on 29 Feb". Empty if it doesn't repeat.
 */
export function repeatLabel(
  todo: { repeat: Repeat | null; repeat_weekdays: number[] | null; due_at: string | null },
  timeZone?: string,
): string {
  switch (todo.repeat) {
    case "daily":
      return "daily";
    case "weekly": {
      const days = cleanWeekdays(todo.repeat_weekdays ?? []);
      if (days.length === 7) return "daily";
      if (days.join() === "1,2,3,4,5") return "weekdays";
      if (days.join() === "6,0") return "weekends";
      return `every ${days.map((d) => WEEKDAYS.find((w) => w.day === d)!.short).join(", ")}`;
    }
    case "monthly":
      return todo.due_at ? `monthly on the ${ordinal(localParts(todo.due_at, timeZone).day)}` : "monthly";
    case "yearly": {
      if (!todo.due_at) return "yearly";
      const { day, month } = localParts(todo.due_at, timeZone);
      return `yearly on ${day} ${MONTHS[month - 1]}`;
    }
    default:
      return "";
  }
}
