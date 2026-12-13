import { describe, expect, it } from "vitest";
import { dueOffsets, parseAction, reminderText, safeTimeZone, whenText, type ReminderTodo } from "./reminders";

// 12 Dec 2026, 08:30 UTC = 14:00 in India.
const NOW = Date.UTC(2026, 11, 12, 8, 30);
const IST = "Asia/Kolkata";
const min = (m: number) => new Date(NOW + m * 60_000).toISOString();
const ID = "0f3c2b1a-1111-4222-8333-944455556666";

const todo = (over: Partial<ReminderTodo>): ReminderTodo => ({
  id: ID,
  user_id: "u",
  title: "Submit assignment",
  time_mode: "deadline",
  starts_at: null,
  due_at: min(30),
  done_at: null,
  remind_minutes: [10],
  snoozed_until: null,
  ...over,
});

describe("dueOffsets", () => {
  it("fires once the reminder moment arrives", () => {
    expect(dueOffsets(todo({ due_at: min(11) }), NOW)).toEqual([]);
    expect(dueOffsets(todo({ due_at: min(10) }), NOW)).toEqual([10]);
    expect(dueOffsets(todo({ due_at: min(4), remind_minutes: [10, 5] }), NOW)).toEqual([10, 5]);
  });

  it("stays quiet once the deadline has passed, or when done", () => {
    expect(dueOffsets(todo({ due_at: min(-1) }), NOW)).toEqual([]);
    expect(dueOffsets(todo({ due_at: min(5), done_at: min(-2) }), NOW)).toEqual([]);
  });

  it("counts down to a window's start", () => {
    const gym = todo({ time_mode: "window", starts_at: min(8), due_at: min(68) });
    expect(dueOffsets(gym, NOW)).toEqual([10]);
    expect(dueOffsets({ ...gym, starts_at: min(-1) }, NOW)).toEqual([]);
  });

  it("ignores to-dos with no time", () => {
    expect(dueOffsets(todo({ time_mode: "none", due_at: null }), NOW)).toEqual([]);
  });
});

describe("reminder text", () => {
  it("shows the deadline in the person's own time zone", () => {
    expect(reminderText(todo({ due_at: min(10) }), NOW, IST)).toBe(
      "⏰ <b>Submit assignment</b>\nbefore 14:10 · in 10 min",
    );
    expect(whenText(todo({ due_at: min(10) }), NOW, "Europe/London")).toBe("before 08:40");
  });

  it("describes windows by their start", () => {
    const gym = todo({ title: "Gym", time_mode: "window", starts_at: min(10), due_at: min(70) });
    expect(reminderText(gym, NOW, IST)).toBe("⏰ <b>Gym</b>\n14:10–15:10 · starts in 10 min");
  });

  it("says how it repeats", () => {
    expect(reminderText(todo({ due_at: min(10), repeat: "weekly", repeat_weekdays: [4] }), NOW, IST)).toMatch(
      /\n↻ every Thu$/,
    );
    expect(reminderText(todo({ due_at: min(10), repeat: null }), NOW, IST)).not.toContain("↻");
  });

  it("names the day when it isn't today", () => {
    expect(whenText(todo({ due_at: min(60 * 24) }), NOW, IST)).toBe("tomorrow before 14:00");
    expect(whenText(todo({ due_at: min(60 * 24 * 3) }), NOW, IST)).toBe("Tue before 14:00");
  });

  it("escapes HTML in titles and marks snoozes", () => {
    expect(reminderText(todo({ title: "Fix <b> & stuff", due_at: min(-5) }), NOW, IST, "snooze")).toBe(
      "⏰ Again: <b>Fix &lt;b&gt; &amp; stuff</b>\nbefore 13:55 · 5 min late",
    );
  });
});

describe("parseAction", () => {
  it("reads button data and rejects anything else", () => {
    expect(parseAction(`done:${ID}`)).toEqual({ kind: "done", todoId: ID });
    expect(parseAction(`snooze:${ID}`)).toEqual({ kind: "snooze", todoId: ID });
    expect(parseAction("delete:everything")).toBeNull();
    expect(parseAction(undefined)).toBeNull();
  });
});

describe("safeTimeZone", () => {
  it("keeps real time zones", () => {
    expect(safeTimeZone("Europe/London")).toBe("Europe/London");
  });

  it("falls back for junk a person could save on their profile", () => {
    expect(safeTimeZone("Mars/Olympus")).toBe(IST);
    expect(safeTimeZone("")).toBe(IST);
    expect(safeTimeZone(null)).toBe(IST);
  });

  it("never lets a bad time zone throw while writing a reminder", () => {
    expect(reminderText(todo({ due_at: min(10) }), NOW, "not a zone")).toBe(
      "⏰ <b>Submit assignment</b>\nbefore 14:10 · in 10 min",
    );
  });
});
