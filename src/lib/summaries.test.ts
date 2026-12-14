import { describe, expect, it } from "vitest";
import {
  dailySummaryText,
  doneOn,
  dueSummaries,
  leftOn,
  weekEnding,
  weeklySummaryText,
  type SummaryProfile,
} from "./summaries";
import type { Todo } from "./todos";

const TZ = "Asia/Kolkata"; // UTC+5:30
// A local time in India as an ISO string.
const ist = (date: string, time = "12:00") => new Date(`${date}T${time}:00+05:30`).toISOString();
const NOW = Date.parse(ist("2026-12-17", "21:05")); // Thursday 17 Dec, 21:05

let n = 0;
const todo = (over: Partial<Todo>): Todo => ({
  id: String(++n),
  title: "Task",
  time_mode: "none",
  starts_at: null,
  due_at: null,
  done_at: null,
  created_at: ist("2026-12-01"),
  remind_minutes: [10],
  repeat: null,
  repeat_weekdays: null,
  ...over,
});

const profile = (over: Partial<SummaryProfile> = {}): SummaryProfile => ({
  id: "u",
  telegram_chat_id: 1,
  time_zone: TZ,
  daily_summary_at: "21:00:00",
  weekly_summary_day: 4,
  weekly_summary_at: "21:00:00",
  daily_summary_sent: null,
  weekly_summary_sent: null,
  ...over,
});

describe("dueSummaries", () => {
  it("is due from the chosen time, in the person's time zone, once per day", () => {
    expect(dueSummaries(profile(), NOW)).toEqual({ daily: "2026-12-17", weekly: "2026-12-17" });
    expect(dueSummaries(profile({ daily_summary_sent: "2026-12-17" }), NOW).daily).toBeNull();
    expect(dueSummaries(profile(), Date.parse(ist("2026-12-17", "20:59"))).daily).toBeNull();
  });

  it("isn't due when off, on another weekday, or long after the time", () => {
    expect(dueSummaries(profile({ daily_summary_at: null }), NOW).daily).toBeNull();
    expect(dueSummaries(profile({ weekly_summary_day: 0 }), NOW).weekly).toBeNull();
    expect(dueSummaries(profile(), Date.parse(ist("2026-12-17", "22:30"))).daily).toBeNull();
  });
});

describe("what counts for a day", () => {
  const day = "2026-12-17"; // Thursday
  const list = [
    todo({ title: "loom (done today)", time_mode: "deadline", due_at: ist(day, "20:00"), done_at: ist(day, "19:00"), repeat: "weekly" }),
    todo({ title: "loom next week", time_mode: "deadline", due_at: ist("2026-12-24", "20:00"), repeat: "weekly" }),
    todo({ title: "anytime open" }),
    todo({ title: "anytime done today", done_at: ist(day, "10:00") }),
    todo({ title: "anytime done yesterday", done_at: ist("2026-12-16", "10:00") }),
    todo({ title: "overdue", time_mode: "deadline", due_at: ist("2026-12-15", "09:00") }),
    todo({ title: "tonight", time_mode: "deadline", due_at: ist(day, "23:30") }),
    todo({ title: "tomorrow", time_mode: "deadline", due_at: ist("2026-12-18", "09:00") }),
  ];

  it("counts what was ticked today", () => {
    expect(doneOn(list, day, TZ).map((t) => t.title)).toEqual(["loom (done today)", "anytime done today"]);
  });

  it("counts open anytime, overdue and due-today as left, but not future ones", () => {
    expect(leftOn(list, day, TZ).map((t) => t.title).sort()).toEqual(["anytime open", "overdue", "tonight"]);
  });

  it("writes the daily message with the score and what's left", () => {
    const text = dailySummaryText(list, day, TZ);
    expect(text).toContain("📊 <b>Today</b> · Thu 17 Dec");
    expect(text).toContain("<b>2/5 done</b>");
    expect(text).toContain("• overdue <i>(overdue)</i>");
    expect(text).not.toContain("tomorrow");
  });

  it("uses the person's date, not UTC's, near midnight", () => {
    // 00:30 on the 18th in India is still the 17th in UTC.
    const late = todo({ title: "just after midnight", done_at: ist("2026-12-18", "00:30") });
    expect(doneOn([late], "2026-12-18", TZ)).toHaveLength(1);
    expect(doneOn([late], day, TZ)).toHaveLength(0);
  });
});

describe("messages", () => {
  it("celebrates a clear day and handles an empty one", () => {
    expect(dailySummaryText([todo({ done_at: ist("2026-12-17", "10:00") })], "2026-12-17", TZ)).toContain("1/1 done</b> 🎉");
    expect(dailySummaryText([], "2026-12-17", TZ)).toContain("Nothing was on your list.");
  });

  it("escapes titles and caps the list", () => {
    const many = Array.from({ length: 13 }, (_, i) => todo({ title: i === 0 ? "<b>x</b>" : `t${i}` }));
    const text = dailySummaryText(many, "2026-12-17", TZ);
    expect(text).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(text).toContain("…and 3 more");
  });

  it("sums the week day by day", () => {
    expect(weekEnding("2026-12-17")).toEqual([
      "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17",
    ]);
    const list = [
      todo({ done_at: ist("2026-12-11", "09:00") }),
      todo({ done_at: ist("2026-12-15", "09:00") }),
      todo({ done_at: ist("2026-12-15", "18:00") }),
      todo({ done_at: ist("2026-12-10", "09:00") }), // the week before
      todo({ title: "still open" }),
    ];
    const text = weeklySummaryText(list, "2026-12-17", TZ);
    expect(text).toContain("Fri 11 Dec – Thu 17 Dec");
    expect(text).toContain("<b>3/4 done</b>");
    expect(text).toContain("Fri 1 · Sat 0 · Sun 0 · Mon 0 · Tue 2 · Wed 0 · Thu 0");
    expect(text).toContain("• still open");
  });
});
