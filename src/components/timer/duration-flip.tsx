"use client";

import { useRef } from "react";
import { FlipDisplay } from "@/components/flip/flip-display";
import { useElementSize } from "@/hooks/use-element-size";
import { cardWidthFor } from "@/lib/clock-appearance";
import { durationParts } from "@/lib/time";

/**
 * Wraps a timer's buttons and notes. Normally it is invisible to layout, so
 * they flow under the cards; on short, wide screens it becomes a column to
 * the right of the cards.
 */
export const TIMER_CONTROLS =
  "contents short-wide:flex short-wide:max-w-[45%] short-wide:shrink-0 short-wide:flex-col short-wide:items-center short-wide:justify-center short-wide:gap-4";

type DurationFlipProps = {
  ms: number | null;
  /** Countdowns round up so they never show 00:00 while time is left. */
  round?: "up" | "down";
  className?: string;
};

/**
 * A duration on flip cards: m:s under an hour, h:m:s from an hour up.
 * It fills the space its panel leaves free and sizes the cards to fit it,
 * so the timer never pushes the page into scrolling.
 */
export function DurationFlip({ ms, round = "down", className = "" }: DurationFlipProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const box = useElementSize(boxRef);

  const parts = ms === null ? null : durationParts(ms, round);
  const long = parts !== null && parts.hours !== "00";
  const groups =
    parts === null
      ? [{ value: "" }, { value: "" }]
      : long
        ? [{ value: parts.hours, corner: "HR" }, { value: parts.minutes }, { value: parts.seconds }]
        : [{ value: parts.minutes, corner: "MIN" }, { value: parts.seconds, corner: "SEC" }];
  const cards = box && cardWidthFor(box, groups.length);

  return (
    <div ref={boxRef} className={`flex min-h-0 min-w-0 w-full flex-1 items-center justify-center self-stretch ${className}`}>
      {cards && cards.width > 0 && (
        <FlipDisplay
          groups={groups}
          cardWidth={`${cards.width}px`}
          className={cards.stacked ? "flex-col" : ""}
        />
      )}
    </div>
  );
}
