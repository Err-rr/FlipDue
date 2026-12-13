import { afterEach, describe, expect, it, vi } from "vitest";
import { telegramClient } from "./telegram";

const TOKEN = "123456:SECRET-TOKEN";

afterEach(() => vi.restoreAllMocks());

describe("telegramClient", () => {
  it("returns the message id when Telegram accepts the message", async () => {
    const fetchImpl = vi.fn(async () => Response.json({ ok: true, result: { message_id: 42 } }));
    expect(await telegramClient(TOKEN, fetchImpl as typeof fetch).send(1, "hi")).toBe(42);
  });

  it("returns null instead of throwing when the network fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchImpl = vi.fn(async () => {
      throw new TypeError(`fetch failed for https://api.telegram.org/bot${TOKEN}/sendMessage`);
    });
    expect(await telegramClient(TOKEN, fetchImpl as typeof fetch).send(1, "hi")).toBeNull();
    // Nothing logged may contain the bot token.
    expect(JSON.stringify(log.mock.calls)).not.toContain("SECRET-TOKEN");
  });
});
