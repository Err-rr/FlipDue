"use client";

import { useNow } from "@/hooks/use-now";
import { clockParts, type HourFormat } from "@/lib/time";
import { FlipDisplay, type FlipGroup } from "./flip-display";

type FlipClockProps = {
  format: HourFormat;
  showSeconds: boolean;
  cardWidth: string;
  className?: string;
};

/** The live flip clock. Renders blank cards on the server, then ticks in the browser. */
export function FlipClock({ format, showSeconds, cardWidth, className }: FlipClockProps) {
  const now = useNow();

  let groups: FlipGroup[];
  if (now === null) {
    groups = Array.from({ length: showSeconds ? 3 : 2 }, () => ({ value: "" }));
  } else {
    const parts = clockParts(new Date(now), format);
    groups = [
      { value: parts.hours, corner: parts.meridiem },
      { value: parts.minutes },
    ];
    if (showSeconds) groups.push({ value: parts.seconds });
  }

  return <FlipDisplay groups={groups} cardWidth={cardWidth} className={className} />;
}
