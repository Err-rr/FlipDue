"use client";

import { useSyncExternalStore } from "react";
import { authStore } from "@/lib/supabase/auth";

/** The signed-in user, kept in sync with Supabase (including other tabs). */
export function useAuth() {
  return useSyncExternalStore(authStore.subscribe, authStore.get, authStore.getServer);
}
