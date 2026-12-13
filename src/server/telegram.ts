/** Minimal Telegram Bot API client: just the calls FlipDue uses. */

export type InlineButton = { text: string; callback_data: string };

export type Telegram = {
  send(chatId: number, html: string, buttons?: InlineButton[][]): Promise<number | null>;
  edit(chatId: number, messageId: number, html: string): Promise<void>;
  answer(callbackId: string, text?: string): Promise<void>;
};

export function telegramClient(token: string, fetchImpl: typeof fetch = fetch): Telegram {
  const call = async (method: string, body: Record<string, unknown>) => {
    try {
      const res = await fetchImpl(`https://api.telegram.org/bot${token}/${method}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10_000),
      });
      const json = (await res.json().catch(() => null)) as { ok?: boolean; result?: { message_id?: number } } | null;
      return json?.ok ? json.result : null;
    } catch {
      // A network failure for one message must not stop the rest. Log only the
      // method: the request URL holds the bot token.
      console.error(`telegram ${method} failed`);
      return null;
    }
  };

  return {
    async send(chatId, html, buttons) {
      const result = await call("sendMessage", {
        chat_id: chatId,
        text: html,
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
        ...(buttons ? { reply_markup: { inline_keyboard: buttons } } : {}),
      });
      return result?.message_id ?? null;
    },
    async edit(chatId, messageId, html) {
      await call("editMessageText", { chat_id: chatId, message_id: messageId, text: html, parse_mode: "HTML" });
    },
    async answer(callbackId, text) {
      await call("answerCallbackQuery", { callback_query_id: callbackId, ...(text ? { text } : {}) });
    },
  };
}
