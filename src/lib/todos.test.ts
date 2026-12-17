import { describe, expect, it } from "vitest";
import { describeTime, focusTodo, relativeTo, sortTodos, todoState, type Todo } from "./todos";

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
  it("puts no-time first, then one-off dated, then daily, weekly, monthly, yearly, then done", () => {
    const list = [
      todo({ title: "done", done_at: at(12) }),
      todo({ title: "yearly", time_mode: "deadline", due_at: at(14, 30), repeat: "yearly" }),
      todo({ title: "new anytime", created_at: at(11) }),
      todo({ title: "weekly", time_mode: "deadline", due_at: at(16), repeat: "weekly", repeat_weekdays: [1] }),
      todo({ title: "late one-off", time_mode: "deadline", due_at: at(20) }),
      todo({ title: "monthly", time_mode: "deadline", due_at: at(15), repeat: "monthly" }),
      todo({ title: "old anytime", created_at: at(8) }),
      todo({ title: "daily", time_mode: "deadline", due_at: at(21), repeat: "daily" }),
      todo({ title: "early one-off", time_mode: "window", starts_at: at(14, 30), due_at: at(15) }),
      todo({ title: "older done", done_at: at(9) }),
    ];
    expect(sortTodos(list).map((t) => t.title)).toEqual([
      "old anytime",
      "new anytime",
      "early one-off",
      "late one-off",
      "daily",
      "weekly",
      "monthly",
      "yearly",
      "done",
      "older done",
    ]);
  });

  it("orders each repeat group by when it's due", () => {
    const list = [
      todo({ title: "Fri", time_mode: "deadline", due_at: at(23), repeat: "weekly" }),
      todo({ title: "Thu", time_mode: "deadline", due_at: at(18), repeat: "weekly" }),
    ];
    expect(sortTodos(list).map((t) => t.title)).toEqual(["Thu", "Fri"]);
  });
});

describe("focusTodo", () => {
  const sorted = (list: Todo[]) => sortTodos(list);

  it("shows the top of the list when nothing is urgent", () => {
    const list = sorted([
      todo({ title: "later", time_mode: "deadline", due_at: at(18) }),
      todo({ title: "first anytime", created_at: at(8) }),
      todo({ title: "second anytime", created_at: at(9) }),
    ]);
    expect(focusTodo(list, NOW)?.title).toBe("first anytime");
  });

  it("lets a deadline within 15 minutes, or one late by under an hour, jump ahead", () => {
    const soon = sorted([todo({ title: "anytime" }), todo({ title: "soon", time_mode: "deadline", due_at: at(14, 10) })]);
    expect(focusTodo(soon, NOW)?.title).toBe("soon");
    const late = sorted([todo({ title: "anytime" }), todo({ title: "late", time_mode: "deadline", due_at: at(13, 30) })]);
    expect(focusTodo(late, NOW)?.title).toBe("late");
    const justHour = sorted([todo({ title: "anytime" }), todo({ title: "hour", time_mode: "deadline", due_at: at(13) })]);
    expect(focusTodo(justHour, NOW)?.title).toBe("hour");
  });

  it("stops jumping ahead once a to-do is more than an hour late", () => {
    const list = sorted([
      todo({ title: "chap 3" }),
      todo({ title: "late", time_mode: "deadline", due_at: at(12, 59) }),
      todo({ title: "yesterday", time_mode: "deadline", due_at: at(22, 0, -1), repeat: "daily" }),
    ]);
    expect(focusTodo(list, NOW)?.title).toBe("chap 3");
  });

  it("still prefers a fresh deadline over an old miss", () => {
    const list = sorted([
      todo({ title: "chap 3" }),
      todo({ title: "yesterday", time_mode: "deadline", due_at: at(22, 0, -1) }),
      todo({ title: "soon", time_mode: "deadline", due_at: at(14, 5) }),
    ]);
    expect(focusTodo(list, NOW)?.title).toBe("soon");
  });

  it("keeps a window urgent while it's under way, and for an hour after it ends", () => {
    const during = sorted([todo({ title: "anytime" }), todo({ title: "gym", time_mode: "window", starts_at: at(12), due_at: at(15) })]);
    expect(focusTodo(during, NOW)?.title).toBe("gym");
    const ended = sorted([todo({ title: "anytime" }), todo({ title: "gym", time_mode: "window", starts_at: at(11), due_at: at(12) })]);
    expect(focusTodo(ended, NOW)?.title).toBe("anytime");
  });

  it("treats a window as urgent from just before it starts", () => {
    const list = sorted([
      todo({ title: "anytime" }),
      todo({ title: "gym", time_mode: "window", starts_at: at(14, 10), due_at: at(15), repeat: "daily" }),
    ]);
    expect(focusTodo(list, NOW)?.title).toBe("gym");
  });

  it("moves to the next one once the shown one is done, and is null when all are done", () => {
    const list = sorted([todo({ title: "a", created_at: at(8), done_at: at(13) }), todo({ title: "b", created_at: at(9) })]);
    expect(focusTodo(list, NOW)?.title).toBe("b");
    expect(focusTodo(sorted([todo({ done_at: at(13) })]), NOW)).toBeNull();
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
