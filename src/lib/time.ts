export type HourFormat = "12h" | "24h";

export type ClockParts = {
  hours: string;
  minutes: string;
  seconds: string;
  /** "AM" or "PM" in 12h mode, null in 24h mode. */
  meridiem: "AM" | "PM" | null;
};

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** Split a date into the strings a flip clock shows. */
export function clockParts(date: Date, format: HourFormat): ClockParts {
  const h = date.getHours();
  const minutes = pad2(date.getMinutes());
  const seconds = pad2(date.getSeconds());

  if (format === "24h") {
    return { hours: pad2(h), minutes, seconds, meridiem: null };
  }

  const h12 = h % 12 === 0 ? 12 : h % 12;
  return {
    // 12-hour clocks read "2:05 PM", not "02:05 PM".
    hours: String(h12),
    minutes,
    seconds,
    meridiem: h < 12 ? "AM" : "PM",
  };
}

export type DurationParts = {
  hours: string;
  minutes: string;
  seconds: string;
  negative: boolean;
};

/** Split a duration in milliseconds into h / m / s, rounding up so a countdown never shows 00:00 early. */
export function durationParts(ms: number, round: "up" | "down" = "down"): DurationParts {
  const negative = ms < 0;
  const abs = Math.abs(ms);
  const total = round === "up" ? Math.ceil(abs / 1000) : Math.floor(abs / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return {
    hours: pad2(hours),
    minutes: pad2(minutes),
    seconds: pad2(seconds),
    negative,
  };
}

/** Short date labels for the corners of the flip cards, e.g. "SUN" and "DEC 13". */
export function dateLabels(date: Date): { weekday: string; date: string } {
  const weekday = date.toLocaleDateString("en", { weekday: "short" }).toUpperCase();
  const month = date.toLocaleDateString("en", { month: "short" }).toUpperCase();
  return { weekday, date: `${month} ${date.getDate()}` };
}
