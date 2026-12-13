/**
 * Ways to open the bot with a one-time link code. The t.me page's own
 * "Start bot" button needs the Telegram desktop app, so on a laptop without it
 * we also offer Telegram Web and a message to paste by hand.
 */
export function telegramLinks(bot: string, code: string) {
  const start = encodeURIComponent(code);
  const tgAddress = `tg://resolve?domain=${bot}&start=${start}`;
  return {
    /** Opens the Telegram app on phones (and the desktop app if installed). */
    app: `https://t.me/${bot}?start=${start}`,
    /** Opens the chat in Telegram Web, with the Start button carrying the code. */
    web: `https://web.telegram.org/k/#?tgaddr=${encodeURIComponent(tgAddress)}`,
    /** The same thing typed by hand into the bot's chat. */
    command: `/start ${code}`,
  };
}
