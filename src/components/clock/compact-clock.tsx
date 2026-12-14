"use client";

import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { FlipClock } from "@/components/flip/flip-clock";
import { useTodos } from "@/components/todo/todos-provider";
import { useNow } from "@/hooks/use-now";
import type { HourFormat } from "@/lib/time";
import { focusTodo, relativeTo, todoState } from "@/lib/todos";

type CompactClockProps = {
  target: Window;
  format: HourFormat;
  showSeconds: boolean;
  /** The clock's theme and font, so the overlay matches the main clock. */
  stageStyle?: CSSProperties;
  light?: boolean;
};

/** One quiet line under the overlay clock: the same to-do as under the main clock. */
function CompactNextDue() {
  const now = useNow(30_000);
  const { status, todos } = useTodos();
  if (status !== "ready" || now === null) return null;
  const next = focusTodo(todos, now);
  if (!next) return null;
  const state = todoState(next, now);
  const urgent = state === "overdue" || state === "now" || state === "soon";
  return (
    <p className="flex max-w-[92vw] items-center gap-2 font-mono text-[11px] text-muted">
      <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${urgent ? "bg-accent" : "bg-faint"}`} />
      <span className="truncate text-fg">{next.title}</span>
      {next.due_at && <span className="shrink-0 text-faint">{relativeTo(next.due_at, now)}</span>}
    </p>
  );
}

/** The clock as it appears inside the always-on-top Picture-in-Picture window. */
export function CompactClock({ target, format, showSeconds, stageStyle, light }: CompactClockProps) {
  return createPortal(
    <div
      className={`flex h-screen w-screen flex-col items-center justify-center gap-3 overflow-hidden bg-bg ${
        light ? "clock-stage-light" : ""
      }`}
      style={stageStyle}
    >
      <FlipClock
        format={format}
        showSeconds={showSeconds}
        cardWidth={showSeconds ? "min(29vw, 64vh)" : "min(43vw, 64vh)"}
      />
      <CompactNextDue />
    </div>,
    target.document.body,
  );
}

/** Window sizes that fit the cards plus the next-deadline line. */
export const compactSize = (showSeconds: boolean) =>
  showSeconds ? { width: 380, height: 180 } : { width: 300, height: 180 };
