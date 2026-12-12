"use client";

import { useEffect } from "react";

/**
 * Keep the screen awake while `enabled`, so a phone on a desk keeps showing
 * the clock. Browsers release the lock when the tab is hidden, so it is
 * requested again when the tab comes back.
 */
export function useWakeLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !("wakeLock" in navigator)) return;

    let lock: WakeLockSentinel | null = null;
    let cancelled = false;

    const request = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (cancelled) await next.release();
        else lock = next;
      } catch {
        // Denied (battery saver, unsupported context). The clock still works.
      }
    };

    request();
    document.addEventListener("visibilitychange", request);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", request);
      lock?.release().catch(() => {});
    };
  }, [enabled]);
}
