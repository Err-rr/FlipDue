"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfig } from "./config";

let client: SupabaseClient | null | undefined;

/**
 * The browser's Supabase client (one per tab). Every query runs as the
 * signed-in user, and row-level security limits it to their own rows.
 * Returns null if Supabase isn't configured.
 */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const config = supabaseConfig();
  client = config ? createBrowserClient(config.url, config.key) : null;
  return client;
}
