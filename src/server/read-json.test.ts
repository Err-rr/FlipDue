import { describe, expect, it } from "vitest";
import { readJsonLimited } from "./read-json";

const post = (body: string, headers: Record<string, string> = {}) =>
  new Request("https://x.test/", { method: "POST", body, headers });

describe("readJsonLimited", () => {
  it("parses a normal body", async () => {
    expect(await readJsonLimited(post('{"update_id":1}'))).toEqual({ update_id: 1 });
  });

  it("refuses bodies over the limit", async () => {
    expect(await readJsonLimited(post(JSON.stringify({ a: "x".repeat(200) })), 100)).toBeNull();
  });

  it("refuses a declared size over the limit without trusting it", async () => {
    expect(await readJsonLimited(post("{}", { "content-length": "999999" }), 100)).toBeNull();
  });

  it("returns null for malformed JSON", async () => {
    expect(await readJsonLimited(post("{nope"))).toBeNull();
  });
});
