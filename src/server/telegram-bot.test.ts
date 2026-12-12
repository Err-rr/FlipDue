import { describe, expect, it } from "vitest";
import { handleUpdate, type BotStore } from "./telegram-bot";
import type { Telegram } from "./telegram";

const NOW = Date.UTC(2026, 11, 12, 8, 30);
const TODO = "0f3c2b1a-1111-4222-8333-944455556666";

function fakes() {
  const calls: string[] = [];
  const state = { linkedChat: 0, done: false, snoozedUntil: "" };
  const store: BotStore = {
    link: async (code, chatId) => {
      if (code !== "goodcode") return null;
      state.linkedChat = chatId;
      return "Asha Rao";
    },
    findForChat: async (todoId, chatId) =>
      todoId === TODO && chatId === 555 ? { id: TODO, title: "Gym <3", done_at: null } : null,
    markDone: async () => {
      state.done = true;
    },
    snooze: async (_id, until) => {
      state.snoozedUntil = until;
    },
  };
  const telegram: Telegram = {
    send: async (chatId, text) => (calls.push(`send ${chatId}: ${text}`), 1),
    edit: async (chatId, messageId, text) => void calls.push(`edit ${chatId}/${messageId}: ${text}`),
    answer: async (id, text) => void calls.push(`answer ${id}: ${text ?? ""}`),
  };
  return { store, telegram, calls, state };
}

const button = (data: string, chatId = 555) => ({
  callback_query: { id: "cb1", data, message: { chat: { id: chatId }, message_id: 42 } },
});

describe("handleUpdate", () => {
  it("links a chat with a valid code", async () => {
    const f = fakes();
    await handleUpdate({ message: { chat: { id: 555 }, text: "/start goodcode" } }, f.store, f.telegram, NOW);
    expect(f.state.linkedChat).toBe(555);
    expect(f.calls[0]).toContain("Connected, Asha");
  });

  it("explains an expired code", async () => {
    const f = fakes();
    await handleUpdate({ message: { chat: { id: 555 }, text: "/start oldcode" } }, f.store, f.telegram, NOW);
    expect(f.state.linkedChat).toBe(0);
    expect(f.calls[0]).toContain("expired");
  });

  it("answers anything else with how to connect", async () => {
    const f = fakes();
    await handleUpdate({ message: { chat: { id: 555 }, text: "hello" } }, f.store, f.telegram, NOW);
    expect(f.calls[0]).toContain("Connect Telegram");
  });

  it("marks done from the button and edits the message", async () => {
    const f = fakes();
    await handleUpdate(button(`done:${TODO}`), f.store, f.telegram, NOW);
    expect(f.state.done).toBe(true);
    expect(f.calls).toContain("answer cb1: Marked done");
    expect(f.calls.some((c) => c.startsWith("edit 555/42: ✅ <b>Gym &lt;3</b>"))).toBe(true);
  });

  it("snoozes for ten minutes", async () => {
    const f = fakes();
    await handleUpdate(button(`snooze:${TODO}`), f.store, f.telegram, NOW);
    expect(f.state.snoozedUntil).toBe(new Date(NOW + 10 * 60_000).toISOString());
  });

  it("refuses buttons for to-dos that aren't this chat's", async () => {
    const f = fakes();
    await handleUpdate(button(`done:${TODO}`, 999), f.store, f.telegram, NOW);
    expect(f.state.done).toBe(false);
    expect(f.calls).toEqual(["answer cb1: That to-do no longer exists."]);
  });
});
