"use client";

import { useSyncExternalStore } from "react";

/** Chrome's install prompt event (not in TypeScript's DOM types). */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type State = { prompt: InstallPromptEvent | null; installed: boolean };

let state: State = { prompt: null, installed: false };
const listeners = new Set<() => void>();
const emit = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};

// Chrome fires this once, possibly before any component mounts, so listen as
// soon as this module loads in the browser and keep the event for later.
if (typeof window !== "undefined") {
  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  state = { ...state, installed: Boolean(standalone) };
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // we show our own button instead of the mini-bar
    emit({ prompt: e as InstallPromptEvent });
  });
  window.addEventListener("appinstalled", () => emit({ prompt: null, installed: true }));
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const SERVER: State = { prompt: null, installed: false };

/**
 * Whether the browser offers a one-tap install (Chrome and Edge on Android and
 * laptops), whether we're already running as the installed app, and the action.
 */
export function useInstallPrompt() {
  const current = useSyncExternalStore(subscribe, () => state, () => SERVER);
  const install = async () => {
    const event = current.prompt;
    if (!event) return false;
    await event.prompt();
    const { outcome } = await event.userChoice;
    // The event can only be used once either way.
    emit(outcome === "accepted" ? { prompt: null, installed: true } : { prompt: null });
    return outcome === "accepted";
  };
  return { canInstall: current.prompt !== null, installed: current.installed, install };
}
