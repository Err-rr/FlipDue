import { describe, expect, it } from "vitest";
import type { ReminderTodo } from "@/lib/reminders";
import { claimKey, runReminders, type ReminderStore } from "./reminder-job";
import type { Telegram } from "./telegram";

const NOW = Date.UTC(2026, 11, 12, 8, 30);
const min = (m: number) => new Date(NOW + m * 60_000).toISOString();
let n = 0;
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;

const todo = (over: Partial<ReminderTodo>): ReminderTodo => ({
  id: id(),
  user_id: "asha",
  title: "Task",
  time_mode: "deadline",
  starts_at: null,
  due_at: min(10),
  done_at: null,
  remind_minutes: [10],
  snoozed_until: null,
  ...over,
});

function fakes(todos: ReminderTodo[], chats: Record<string, number> = { asha: 555 }) {
  const claimed = new Set<string>();
  const sent: { chatId: number; text: string }[] = [];
  const store: ReminderStore = {
    upcoming: async (nowIso, untilIso) =>
      todos.filter((t) => !t.done_at && t.due_at && t.due_at > nowIso && t.due_at < untilIso),
    snoozed: async (nowIso) => todos.filter((t) => !t.done_at && t.snoozed_until && t.snoozed_until <= nowIso),
    recipients: async (ids) =>
      new Map(ids.filter((u) => chats[u]).map((u) => [u, { chatId: chats[u], timeZone: "Asia/Kolkata" }])),
    claim: async (rows) => {
      const won = new Set<string>();
      for (const r of rows) {
        const key = claimKey(r.todo_id, r.anchor_at, r.minutes_before);
        if (!claimed.has(key)) {
          claimed.add(key);
          won.add(key);
        }
      }
      return won;
    },
    clearSnooze: async (todoId) => {
      const t = todos.find((x) => x.id === todoId);
      if (!t?.snoozed_until) return false;
      t.snoozed_until = null;
      return true;
    },
  };
  const telegram: Telegram = {
    send: async (chatId, text) => {
      sent.push({ chatId, text });
      return sent.length;
    },
    edit: async () => {},
    answer: async () => {},
  };
  return { store, telegram, sent };
}

describe("runReminders", () => {
  it("sends a due reminder exactly once across runs", async () => {
    const f = fakes([todo({ title: "Submit assignment" })]);
    expect(await runReminders(f.store, f.telegram, NOW)).toEqual({ sent: 1 });
    expect(await runReminders(f.store, f.telegram, NOW + 60_000)).toEqual({ sent: 0 });
    expect(f.sent).toHaveLength(1);
    expect(f.sent[0].chatId).toBe(555);
    expect(f.sent[0].text).toContain("Submit assignment");
  });

  it("waits until the reminder moment", async () => {
    const f = fakes([todo({ due_at: min(25) })]);
    expect(await runReminders(f.store, f.telegram, NOW)).toEqual({ sent: 0 });
    expect(await runReminders(f.store, f.telegram, NOW + 15 * 60_000)).toEqual({ sent: 1 });
  });

  it("sends one message when several reminders are due at once", async () => {
    const f = fakes([todo({ due_at: min(3), remind_minutes: [10, 5] })]);
    expect(await runReminders(f.store, f.telegram, NOW)).toEqual({ sent: 1 });
  });

  it("sends a second reminder at its own time", async () => {
    const f = fakes([todo({ due_at: min(10), remind_minutes: [10, 5] })]);
    await runReminders(f.store, f.telegram, NOW);
    expect(await runReminders(f.store, f.telegram, NOW + 5 * 60_000)).toEqual({ sent: 1 });
    expect(f.sent).toHaveLength(2);
  });

  it("skips people who haven't connected Telegram", async () => {
    const f = fakes([todo({ user_id: "ravi" })]);
    expect(await runReminders(f.store, f.telegram, NOW)).toEqual({ sent: 0 });
  });

  it("re-sends a snoozed to-do once, even after its deadline", async () => {
    const f = fakes([todo({ due_at: min(-5), snoozed_until: min(0) })]);
    expect(await runReminders(f.store, f.telegram, NOW)).toEqual({ sent: 1 });
    expect(f.sent[0].text).toContain("Again");
    expect(await runReminders(f.store, f.telegram, NOW + 60_000)).toEqual({ sent: 0 });
  });
});
