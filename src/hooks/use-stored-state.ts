"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const EVENT = "flipdue:storage";

function subscribe(onChange: () => void) {
  // `storage` fires for other tabs, our own event for this tab.
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/**
 * Like useState, but saved in localStorage under `flipdue:<key>` and shared
 * by every component (and tab) that uses the same key.
 */
export function useStoredState<T>(key: string, fallback: T) {
  const storageKey = `flipdue:${key}`;

  const raw = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(storageKey),
    () => null,
  );

  const value = useMemo<T>(() => {
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
    // `fallback` is usually a fresh literal each render; only `raw` matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = readStored(storageKey, fallback);
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(current) : next;
      window.localStorage.setItem(storageKey, JSON.stringify(resolved));
      window.dispatchEvent(new Event(EVENT));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [storageKey],
  );

  return [value, setValue] as const;
}

function readStored<T>(storageKey: string, fallback: T): T {
  const raw = window.localStorage.getItem(storageKey);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
