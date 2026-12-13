import { describe, expect, it } from "vitest";
import type { TimerPing } from "@/lib/timer-pings";
import type { Telegram } from "./telegram";
import { runTimerPings, type TimerPingStore } from "./timer-ping-job";

const NOW = Date.UTC(2026, 11, 13, 10, 0);
const at = (minutes: number) => new Date(NOW + minutes * 60_000).toISOString();

function fakes(pings: TimerPing[], chats: Record<string, number> = { asha: 555 }) {
  const sent: { chatId: number; text: string }[] = [];
  let rows = [...pings];
  const store: TimerPingStore = {
    claimDue: async (nowIso) => {
      const due = rows.filter((p) => p.ends_at <= nowIso);
      rows = rows.filter((p) => p.ends_at > nowIso);
      return due;
    },
    recipients: async (ids) =>
      new Map(ids.filter((u) => chats[u]).map((u) => [u, { chatId: chats[u], timeZone: "Asia/Kolkata" }])),
  };
  const telegram: Telegram = {
    send: async (chatId, text) => {
      sent.push({ chatId, text });
      return sent.length;
    },
    edit: async () => {},
    answer: async () => {},
  };
  return { store, telegram, sent, left: () => rows };
}

describe("runTimerPings", () => {
  it("pings once for a timer that has ended, and not for one still running", async () => {
    const f = fakes([
      { user_id: "asha", kind: "countdown", ends_at: at(-0.5), label: "5 min" },
      { user_id: "asha", kind: "pomodoro", ends_at: at(3), label: "focus" },
    ]);
    expect(await runTimerPings(f.store, f.telegram, NOW)).toEqual({ sent: 1 });
    expect(f.sent).toEqual([{ chatId: 555, text: "⏱ <b>Timer done</b>\nYour 5 min countdown has finished." }]);
    expect(f.left()).toHaveLength(1);
    // The next run doesn't send it again.
    expect(await runTimerPings(f.store, f.telegram, NOW + 30_000)).toEqual({ sent: 0 });
  });

  it("drops pings that are far too old instead of sending them late", async () => {
    const f = fakes([{ user_id: "asha", kind: "countdown", ends_at: at(-30), label: "" }]);
    expect(await runTimerPings(f.store, f.telegram, NOW)).toEqual({ sent: 0 });
    expect(f.left()).toHaveLength(0);
  });

  it("skips people who haven't connected Telegram", async () => {
    const f = fakes([{ user_id: "ravi", kind: "countdown", ends_at: at(-1), label: "" }]);
    expect(await runTimerPings(f.store, f.telegram, NOW)).toEqual({ sent: 0 });
    expect(f.sent).toEqual([]);
  });
});
