"use client";

import { useSyncExternalStore } from "react";

/**
 * Current time as epoch milliseconds, quantised to `stepMs`, or null while
 * rendering on the server. Ticks are aligned to step boundaries so a clock
 * flips exactly when the second changes.
 */
export function useNow(stepMs = 1000): number | null {
  return useSyncExternalStore(
    (onChange) => subscribe(stepMs, onChange),
    () => Math.floor(Date.now() / stepMs) * stepMs,
    () => null,
  );
}

function subscribe(stepMs: number, onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const schedule = () => {
    const wait = stepMs - (Date.now() % stepMs) + 5;
    timer = setTimeout(() => {
      onChange();
      schedule();
    }, wait);
  };
  schedule();

  // Browsers throttle timers in background tabs; catch up when visible again.
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}
