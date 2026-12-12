"use client";

import { useEffect, useState } from "react";

/**
 * True once the user hasn't moved the pointer, touched or typed for `ms`.
 * Used to fade the clock controls away.
 */
export function useIdle(ms = 3000): boolean {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      setIdle(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), ms);
    };
    const events = ["pointermove", "pointerdown", "keydown", "wheel"] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    timer = setTimeout(() => setIdle(true), ms);
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, wake));
    };
  }, [ms]);

  return idle;
}
