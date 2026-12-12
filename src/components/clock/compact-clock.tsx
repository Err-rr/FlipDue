"use client";

import { createPortal } from "react-dom";
import { FlipClock } from "@/components/flip/flip-clock";
import type { HourFormat } from "@/lib/time";

type CompactClockProps = {
  target: Window;
  format: HourFormat;
  showSeconds: boolean;
};

/** The clock as it appears inside the always-on-top Picture-in-Picture window. */
export function CompactClock({ target, format, showSeconds }: CompactClockProps) {
  return createPortal(
    <div className="flex h-screen w-screen items-center justify-center overflow-hidden bg-bg">
      <FlipClock
        format={format}
        showSeconds={showSeconds}
        cardWidth={showSeconds ? "min(29vw, 82vh)" : "min(43vw, 82vh)"}
      />
    </div>,
    target.document.body,
  );
}

/** Window sizes that fit two or three cards snugly. */
export const compactSize = (showSeconds: boolean) =>
  showSeconds ? { width: 380, height: 150 } : { width: 280, height: 150 };
