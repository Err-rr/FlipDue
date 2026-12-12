import { describe, expect, it } from "vitest";
import { describeTime, nextDue, relativeTo, sortTodos, todoState, type Todo } from "./todos";

const NOW = new Date(2026, 11, 12, 14, 0).getTime(); // Sat 12 Dec 2026, 14:00 local
const at = (h: number, m = 0, dayOffset = 0) =>
  new Date(2026, 11, 12 + dayOffset, h, m).toISOString();

let n = 0;
const todo = (over: Partial<Todo>): Todo => ({
  id: String(++n),
  title: "Task",
  time_mode: "none",
  starts_at: null,
  due_at: null,
  done_at: null,
  created_at: at(9),
  remind_minutes: [10],
  repeat: null,
  repeat_weekdays: null,
  ...over,
});

describe("todoState", () => {
  it("reads each state", () => {
    expect(todoState(todo({}), NOW)).toBe("anytime");
    expect(todoState(todo({ done_at: at(13) }), NOW)).toBe("done");
    expect(todoState(todo({ time_mode: "deadline", due_at: at(13) }), NOW)).toBe("overdue");
    expect(todoState(todo({ time_mode: "deadline", due_at: at(14, 30) }), NOW)).toBe("soon");
    expect(todoState(todo({ time_mode: "deadline", due_at: at(17) }), NOW)).toBe("later");
    expect(
      todoState(todo({ time_mode: "window", starts_at: at(13, 30), due_at: at(15) }), NOW),
    ).toBe("now");
  });

  it("treats a window that hasn't started like a deadline at its end", () => {
    expect(
      todoState(todo({ time_mode: "window", starts_at: at(18), due_at: at(19) }), NOW),
    ).toBe("later");
  });
});

describe("sortTodos", () => {
  it("puts timed first by due time, then untimed newest first, then done", () => {
    const list = [
      todo({ title: "done", done_at: at(12) }),
      todo({ title: "old anytime", created_at: at(8) }),
      todo({ title: "late deadline", time_mode: "deadline", due_at: at(20) }),
      todo({ title: "new anytime", created_at: at(11) }),
      todo({ title: "early deadline", time_mode: "deadline", due_at: at(15) }),
    ];
    expect(sortTodos(list).map((t) => t.title)).toEqual([
      "early deadline",
      "late deadline",
      "new anytime",
      "old anytime",
      "done",
    ]);
  });
});

describe("nextDue", () => {
  it("skips done, untimed and overdue to-dos", () => {
    const list = [
      todo({ title: "overdue", time_mode: "deadline", due_at: at(13) }),
      todo({ title: "done", time_mode: "deadline", due_at: at(14, 10), done_at: at(12) }),
      todo({ title: "anytime" }),
      todo({ title: "later", time_mode: "deadline", due_at: at(18) }),
      todo({ title: "next", time_mode: "window", starts_at: at(14, 30), due_at: at(15) }),
    ];
    expect(nextDue(list, NOW)?.title).toBe("next");
  });

  it("returns null when nothing is coming up", () => {
    expect(nextDue([todo({})], NOW)).toBeNull();
  });
});

describe("describeTime", () => {
  it("describes deadlines and windows", () => {
    expect(describeTime(todo({ time_mode: "deadline", due_at: at(14, 30) }), NOW, "24h")).toBe(
      "before 14:30",
    );
    expect(
      describeTime(todo({ time_mode: "window", starts_at: at(18), due_at: at(19) }), NOW, "12h"),
    ).toBe("6:00 PM–7:00 PM");
  });

  it("names the day when it isn't today", () => {
    expect(describeTime(todo({ time_mode: "deadline", due_at: at(9, 0, 1) }), NOW, "24h")).toBe(
      "Tomorrow before 09:00",
    );
    expect(describeTime(todo({ time_mode: "deadline", due_at: at(9, 0, 3) }), NOW, "24h")).toBe(
      "Tue 15 Dec before 09:00",
    );
  });

  it("is empty for to-dos with no time", () => {
    expect(describeTime(todo({}), NOW, "24h")).toBe("");
  });
});

describe("relativeTo", () => {
  it("phrases time left and time late", () => {
    expect(relativeTo(at(14, 23), NOW)).toBe("in 23 min");
    expect(relativeTo(at(16, 5), NOW)).toBe("in 2 h 5 min");
    expect(relativeTo(at(16), NOW)).toBe("in 2 h");
    expect(relativeTo(at(13, 48), NOW)).toBe("12 min late");
    expect(relativeTo(at(14), NOW)).toBe("now");
  });
});
