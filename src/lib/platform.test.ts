import { describe, expect, it } from "vitest";
import { detectPlatform } from "./platform";

const UA = {
  pixel: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  iphoneChrome: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
};

describe("detectPlatform", () => {
  it("spots phones", () => {
    expect(detectPlatform(UA.pixel)).toBe("android");
    expect(detectPlatform(UA.iphone)).toBe("iphone");
    expect(detectPlatform(UA.iphoneChrome)).toBe("iphone");
  });

  it("treats an iPad (which says it's a Mac) as iPhone-like", () => {
    expect(detectPlatform(UA.mac, 5)).toBe("iphone");
  });

  it("falls back to laptop", () => {
    expect(detectPlatform(UA.mac, 0)).toBe("laptop");
    expect(detectPlatform(UA.windows)).toBe("laptop");
    expect(detectPlatform("")).toBe("laptop");
  });
});
