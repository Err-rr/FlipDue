import { describe, expect, it } from "vitest";
import { secretMatches } from "./secrets";

describe("secretMatches", () => {
  it("accepts only the exact secret", () => {
    expect(secretMatches("abc123", "abc123")).toBe(true);
    expect(secretMatches("abc124", "abc123")).toBe(false);
    expect(secretMatches("abc", "abc123")).toBe(false);
  });

  it("refuses when either side is missing", () => {
    expect(secretMatches(null, "abc")).toBe(false);
    expect(secretMatches("abc", undefined)).toBe(false);
    expect(secretMatches("", "")).toBe(false);
  });
});
