import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "./security-headers";

const URL_ = "https://crjqfcyvndmazqpxtfcg.supabase.co";

describe("contentSecurityPolicy", () => {
  it("allows the Supabase project over https and websockets", () => {
    const csp = contentSecurityPolicy(URL_, false);
    expect(csp).toContain("connect-src 'self' https://crjqfcyvndmazqpxtfcg.supabase.co wss://crjqfcyvndmazqpxtfcg.supabase.co");
  });

  it("blocks framing, plugins and eval in production", () => {
    const csp = contentSecurityPolicy(URL_, false);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain("unsafe-eval");
  });

  it("allows eval only in development", () => {
    expect(contentSecurityPolicy(URL_, true)).toContain("'unsafe-eval'");
  });

  it("survives a missing or broken Supabase URL", () => {
    expect(contentSecurityPolicy(undefined, false)).toContain("connect-src 'self';");
    expect(contentSecurityPolicy("not a url", false)).toContain("connect-src 'self';");
  });
});

describe("securityHeaders", () => {
  it("sets the standard protective headers", () => {
    const keys = securityHeaders(URL_, false).map((h) => h.key);
    expect(keys).toEqual([
      "Content-Security-Policy",
      "X-Content-Type-Options",
      "X-Frame-Options",
      "Referrer-Policy",
      "Permissions-Policy",
      "Strict-Transport-Security",
    ]);
  });
});
