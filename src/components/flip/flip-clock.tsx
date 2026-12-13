"use client";

import { useNow } from "@/hooks/use-now";
import { clockParts, dateLabels, type HourFormat } from "@/lib/time";
import { FlipDisplay, type FlipGroup } from "./flip-display";

type FlipClockProps = {
  format: HourFormat;
  showSeconds: boolean;
  cardWidth: string;
  /** Show the weekday, date and (if there's no seconds card) small seconds in the corners. */
  info?: boolean;
  className?: string;
};

/** The live flip clock. Renders blank cards on the server, then ticks in the browser. */
export function FlipClock({ format, showSeconds, cardWidth, info = false, className }: FlipClockProps) {
  const now = useNow();

  let groups: FlipGroup[];
  if (now === null) {
    groups = Array.from({ length: showSeconds ? 3 : 2 }, () => ({ value: "" }));
  } else {
    const date = new Date(now);
    const parts = clockParts(date, format);
    const day = info ? dateLabels(date) : null;
    groups = [
      day
        ? { value: parts.hours, labels: { tl: day.weekday, tr: parts.meridiem } }
        : { value: parts.hours, corner: parts.meridiem },
      day
        ? { value: parts.minutes, labels: { tl: day.date, br: showSeconds ? null : parts.seconds } }
        : { value: parts.minutes },
    ];
    if (showSeconds) groups.push({ value: parts.seconds });
  }

  return <FlipDisplay groups={groups} cardWidth={cardWidth} className={className} />;
}
