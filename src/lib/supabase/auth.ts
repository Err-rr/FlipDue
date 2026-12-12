"use client";

import type { User } from "@supabase/supabase-js";
import { getSupabase } from "./client";

export type AuthState =
  | { status: "loading"; user: null }
  | { status: "unconfigured"; user: null }
  | { status: "signed-out"; user: null }
  | { status: "signed-in"; user: User };

const LOADING: AuthState = { status: "loading", user: null };

let state: AuthState = LOADING;
let started = false;
const listeners = new Set<() => void>();

function set(next: AuthState) {
  state = next;
  listeners.forEach((l) => l());
}

function start() {
  if (started) return;
  started = true;
  const supabase = getSupabase();
  if (!supabase) {
    set({ status: "unconfigured", user: null });
    return;
  }
  // Fires once with the stored session (INITIAL_SESSION), then on every change.
  supabase.auth.onAuthStateChange((_event, session) => {
    set(session ? { status: "signed-in", user: session.user } : { status: "signed-out", user: null });
  });
}

/** A tiny store over Supabase auth, for useSyncExternalStore. */
export const authStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    start();
    return () => listeners.delete(listener);
  },
  get: () => state,
  getServer: () => LOADING,
};

export async function signInWithGoogle() {
  const supabase = getSupabase();
  if (!supabase) return;
  await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });
}

export async function signOut() {
  await getSupabase()?.auth.signOut();
}
