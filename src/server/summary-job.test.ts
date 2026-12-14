import { describe, expect, it } from "vitest";
import type { SummaryProfile } from "@/lib/summaries";
import type { Todo } from "@/lib/todos";
import { runSummaries, type SummaryStore } from "./summary-job";
import type { Telegram } from "./telegram";

const ist = (date: string, time: string) => Date.parse(`${date}T${time}:00+05:30`);
const THU_2105 = ist("2026-12-17", "21:05");

const profile = (over: Partial<SummaryProfile> = {}): SummaryProfile => ({
  id: "asha",
  telegram_chat_id: 555,
  time_zone: "Asia/Kolkata",
  daily_summary_at: "21:00:00",
  weekly_summary_day: null,
  weekly_summary_at: null,
  daily_summary_sent: null,
  weekly_summary_sent: null,
  ...over,
});

const open = (title: string): Todo => ({
  id: title, title, time_mode: "none", starts_at: null, due_at: null, done_at: null,
  created_at: "2026-12-01T00:00:00Z", remind_minutes: [10], repeat: null, repeat_weekdays: null,
});

function fakes(profiles: SummaryProfile[]) {
  const sent: { chatId: number; text: string }[] = [];
  const claimed = new Set<string>();
  let todoLoads = 0;
  const store: SummaryStore = {
    profiles: async () => profiles,
    todos: async () => {
      todoLoads++;
      return [open("linked list - DSA")];
    },
    claim: async (id, kind, day) => {
      const key = `${id}|${kind}|${day}`;
      if (claimed.has(key)) return false;
      claimed.add(key);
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
  return { store, telegram, sent, loads: () => todoLoads };
}

describe("runSummaries", () => {
  it("sends the daily summary once at the chosen time", async () => {
    const f = fakes([profile()]);
    expect(await runSummaries(f.store, f.telegram, THU_2105)).toEqual({ sent: 1 });
    expect(f.sent[0].chatId).toBe(555);
    expect(f.sent[0].text).toContain("0/1 done");
    expect(await runSummaries(f.store, f.telegram, THU_2105 + 60_000)).toEqual({ sent: 0 });
  });

  it("sends daily and weekly together on the weekly day, loading to-dos once", async () => {
    const f = fakes([profile({ weekly_summary_day: 4, weekly_summary_at: "21:00:00" })]);
    expect(await runSummaries(f.store, f.telegram, THU_2105)).toEqual({ sent: 2 });
    expect(f.sent[1].text).toContain("Your week");
    expect(f.loads()).toBe(1);
  });

  it("does nothing before the time, or for someone with summaries off", async () => {
    const f = fakes([profile(), profile({ id: "ravi", daily_summary_at: null })]);
    expect(await runSummaries(f.store, f.telegram, ist("2026-12-17", "20:30"))).toEqual({ sent: 0 });
    expect(f.loads()).toBe(0);
  });
});
