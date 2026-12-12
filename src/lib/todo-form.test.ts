import { describe, expect, it } from "vitest";
import { draftFromForm, emptyForm, formFromTodo, localIso, type TodoForm } from "./todo-form";

const NOW = new Date(2026, 11, 12, 14, 23).getTime();
const form = (over: Partial<TodoForm>): TodoForm => ({ ...emptyForm(NOW), title: "Task", ...over });

describe("emptyForm", () => {
  it("defaults to the next full hour for one hour", () => {
    expect(emptyForm(NOW)).toEqual({ title: "", mode: "none", date: "2026-12-12", start: "15:00", end: "16:00", remind: [10] });
  });

  it("rolls over to tomorrow late at night", () => {
    expect(emptyForm(new Date(2026, 11, 12, 23, 30).getTime()).date).toBe("2026-12-13");
  });
});

describe("localIso", () => {
  it("reads local date and time", () => {
    expect(localIso("2026-12-12", "14:00")).toBe(new Date(2026, 11, 12, 14, 0).toISOString());
  });

  it("rejects malformed input", () => {
    expect(localIso("", "14:00")).toBeNull();
    expect(localIso("2026-12-12", "2pm")).toBeNull();
  });
});

describe("draftFromForm", () => {
  it("needs a title", () => {
    expect(draftFromForm(form({ title: "   " }))).toEqual({ ok: false, error: "Give it a name." });
  });

  it("drops times for a plain to-do", () => {
    expect(draftFromForm(form({ title: " Buy milk " }))).toEqual({
      ok: true,
      draft: { title: "Buy milk", time_mode: "none", starts_at: null, due_at: null, remind_minutes: [10] },
    });
  });

  it("builds a deadline from the end time", () => {
    const result = draftFromForm(form({ mode: "deadline", end: "14:00" }));
    expect(result).toEqual({
      ok: true,
      draft: {
        title: "Task",
        time_mode: "deadline",
        starts_at: null,
        due_at: new Date(2026, 11, 12, 14, 0).toISOString(),
        remind_minutes: [10],
      },
    });
  });

  it("builds a window and checks its order", () => {
    const ok = draftFromForm(form({ mode: "window", start: "18:00", end: "19:00" }));
    expect(ok.ok && ok.draft.starts_at).toBe(new Date(2026, 11, 12, 18, 0).toISOString());
    expect(draftFromForm(form({ mode: "window", start: "19:00", end: "18:00" }))).toEqual({
      ok: false,
      error: "The end has to be after the start.",
    });
  });
});

describe("reminder times", () => {
  it("sorts, dedupes and keeps only valid minutes", () => {
    const result = draftFromForm(form({ mode: "deadline", remind: [30, 5, 5, 0, 2000, 10] }));
    expect(result.ok && result.draft.remind_minutes).toEqual([5, 10, 30]);
  });

  it("allows no reminders at all", () => {
    const result = draftFromForm(form({ mode: "deadline", remind: [] }));
    expect(result.ok && result.draft.remind_minutes).toEqual([]);
  });
});

describe("formFromTodo", () => {
  it("round-trips a window", () => {
    const draft = draftFromForm(form({ mode: "window", date: "2026-12-14", start: "09:30", end: "10:15" }));
    if (!draft.ok) throw new Error("expected ok");
    const todo = { ...draft.draft, id: "1", done_at: null, created_at: "" };
    expect(formFromTodo(todo, NOW)).toEqual({
      title: "Task",
      mode: "window",
      date: "2026-12-14",
      start: "09:30",
      end: "10:15",
      remind: [10],
    });
  });
});
