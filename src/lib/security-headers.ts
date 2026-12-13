/**
 * Security headers for every response. Kept here (not inline in next.config.ts)
 * so they can be unit tested.
 */

type Header = { key: string; value: string };

/** The Content Security Policy: only our own code, plus the Supabase project and Google avatars. */
export function contentSecurityPolicy(supabaseUrl: string | undefined, isDev: boolean): string {
  let supabase = "";
  if (supabaseUrl) {
    try {
      const { host } = new URL(supabaseUrl);
      supabase = ` https://${host} wss://${host}`;
    } catch {
      // A malformed URL just leaves Supabase out; the app shows its own error.
    }
  }
  return [
    "default-src 'self'",
    // Next.js inlines small boot scripts; eval only in dev, for React's error overlay.
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.googleusercontent.com",
    "font-src 'self'",
    `connect-src 'self'${supabase}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export function securityHeaders(supabaseUrl: string | undefined, isDev: boolean): Header[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(supabaseUrl, isDev) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // Turn off powerful features FlipDue never uses (fullscreen, wake lock and PiP stay allowed).
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  ];
}
