import { parseAction, SNOOZE_MINUTES } from "@/lib/reminders";
import type { Telegram } from "./telegram";

/** The parts of a Telegram update FlipDue reads. */
export type Update = {
  message?: { chat: { id: number; type?: string }; text?: string };
  callback_query?: {
    id: string;
    data?: string;
    message?: { chat: { id: number }; message_id: number; text?: string };
  };
};

export type BotStore = {
  /** Redeem a one-time code; the person's name, or null if unknown/expired. */
  link(code: string, chatId: number): Promise<string | null>;
  /** The to-do, if it belongs to whoever owns this chat. */
  findForChat(todoId: string, chatId: number): Promise<{ id: string; title: string; done_at: string | null } | null>;
  markDone(todoId: string, nowIso: string): Promise<void>;
  snooze(todoId: string, untilIso: string): Promise<void>;
};

const SITE = "https://flipdue.vercel.app/clock";
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function handleUpdate(update: Update, store: BotStore, telegram: Telegram, now: number) {
  const msg = update.message;
  if (msg?.text) {
    const chatId = msg.chat.id;
    const start = /^\/start(?:@\w+)?(?:\s+([A-Za-z0-9_-]{1,64}))?\s*$/.exec(msg.text.trim());

    if (start?.[1]) {
      const name = await store.link(start[1], chatId);
      await telegram.send(
        chatId,
        name !== null
          ? `✅ Connected${name ? `, ${escapeHtml(name.split(" ")[0])}` : ""}. I'll message you here before your to-dos are due.`
          : "That link has expired. Open FlipDue and tap <b>Connect Telegram</b> again.",
      );
      return;
    }

    await telegram.send(
      chatId,
      `Hi! I send reminders for your FlipDue to-dos.\n\nTo connect, open <a href="${SITE}">FlipDue</a>, sign in, and tap <b>Connect Telegram</b> in your account menu.`,
    );
    return;
  }

  const cb = update.callback_query;
  if (cb) {
    const action = parseAction(cb.data);
    const chatId = cb.message?.chat.id;
    if (!action || chatId === undefined) {
      await telegram.answer(cb.id);
      return;
    }

    const todo = await store.findForChat(action.todoId, chatId);
    if (!todo) {
      await telegram.answer(cb.id, "That to-do no longer exists.");
      return;
    }

    const title = `<b>${escapeHtml(todo.title)}</b>`;
    if (action.kind === "done") {
      if (!todo.done_at) await store.markDone(todo.id, new Date(now).toISOString());
      await telegram.answer(cb.id, "Marked done");
      await telegram.edit(chatId, cb.message!.message_id, `✅ ${title}\nDone.`);
    } else {
      const until = new Date(now + SNOOZE_MINUTES * 60_000);
      await store.snooze(todo.id, until.toISOString());
      await telegram.answer(cb.id, `I'll remind you again in ${SNOOZE_MINUTES} min`);
      await telegram.edit(chatId, cb.message!.message_id, `💤 ${title}\nSnoozed for ${SNOOZE_MINUTES} min.`);
    }
  }
}
