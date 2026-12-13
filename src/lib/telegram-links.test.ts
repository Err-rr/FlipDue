import { describe, expect, it } from "vitest";
import { telegramLinks } from "./telegram-links";

describe("telegramLinks", () => {
  const links = telegramLinks("FlipDueAppBot", "84056fe2319d4ce3a1a911911d0c3589");

  it("builds the t.me link", () => {
    expect(links.app).toBe("https://t.me/FlipDueAppBot?start=84056fe2319d4ce3a1a911911d0c3589");
  });

  it("builds the Telegram Web link the t.me page itself offers", () => {
    expect(links.web).toBe(
      "https://web.telegram.org/k/#?tgaddr=tg%3A%2F%2Fresolve%3Fdomain%3DFlipDueAppBot%26start%3D84056fe2319d4ce3a1a911911d0c3589",
    );
  });

  it("gives the message to send by hand", () => {
    expect(links.command).toBe("/start 84056fe2319d4ce3a1a911911d0c3589");
  });
});
