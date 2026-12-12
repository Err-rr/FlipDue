"use client";

import { useNow } from "@/hooks/use-now";
import { useCountdown, usePomodoro, useStopwatch } from "@/hooks/use-timers";
import { durationParts } from "@/lib/time";
import { countdownRemaining, stopwatchElapsed } from "@/lib/timers";

const short = (ms: number, round: "up" | "down") => {
  const p = durationParts(ms, round);
  return `${p.hours !== "00" ? `${Number(p.hours)}:` : ""}${p.minutes}:${p.seconds}`;
};

/** Shows running timers while you're on the clock. Clicking one opens the timer. */
export function TimerBadge({ onOpen }: { onOpen: () => void }) {
  const now = useNow(250);
  const [countdown] = useCountdown();
  const [stopwatch] = useStopwatch();
  const [pomodoro] = usePomodoro();
  if (now === null) return null;

  const items: string[] = [];
  if (countdown.status === "running") items.push(`Countdown ${short(countdownRemaining(countdown, now), "up")}`);
  if (pomodoro.timer.status === "running")
    items.push(
      `${pomodoro.phase === "focus" ? "Focus" : "Break"} ${short(countdownRemaining(pomodoro.timer, now), "up")}`,
    );
  if (stopwatch.status === "running") items.push(`Stopwatch ${short(stopwatchElapsed(stopwatch, now), "down")}`);
  if (items.length === 0) return null;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 font-mono text-[11px] tabular-nums tracking-[0.08em] text-muted transition-colors hover:border-line-strong hover:text-fg"
    >
      <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-accent" />
      {items.join("  ·  ")}
    </button>
  );
}
