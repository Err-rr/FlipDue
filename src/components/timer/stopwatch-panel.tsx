"use client";

import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { useStopwatch } from "@/hooks/use-timers";
import { durationParts } from "@/lib/time";
import {
  lapStopwatch,
  pauseStopwatch,
  resetStopwatch,
  startStopwatch,
  stopwatchElapsed,
} from "@/lib/timers";
import { DurationFlip, TIMER_CONTROLS } from "./duration-flip";

const fmt = (ms: number) => {
  const p = durationParts(ms);
  const tenths = Math.floor((ms % 1000) / 100);
  return `${p.hours !== "00" ? `${p.hours}:` : ""}${p.minutes}:${p.seconds}.${tenths}`;
};

export function StopwatchPanel() {
  const now = useNow(250);
  const [stopwatch, setStopwatch] = useStopwatch();
  const elapsed = now === null ? null : stopwatchElapsed(stopwatch, now);
  const running = stopwatch.status === "running";

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-5 sm:gap-8 short-wide:flex-row short-wide:justify-center short-wide:gap-8">
      <DurationFlip ms={elapsed} />

      <div className={TIMER_CONTROLS}>
        <div className="flex shrink-0 gap-3">
          {running ? (
            <Button variant="primary" onClick={() => setStopwatch((s) => pauseStopwatch(s, Date.now()))}>
              Pause
            </Button>
          ) : (
            <Button variant="primary" onClick={() => setStopwatch((s) => startStopwatch(s, Date.now()))}>
              {stopwatch.status === "paused" ? "Resume" : "Start"}
            </Button>
          )}
          <Button disabled={!running} onClick={() => setStopwatch((s) => lapStopwatch(s, Date.now()))}>
            Lap
          </Button>
          <Button disabled={stopwatch.status === "idle"} onClick={() => setStopwatch(resetStopwatch())}>
            Reset
          </Button>
        </div>

        {stopwatch.laps.length > 0 && (
          <ol className="max-h-24 w-64 shrink-0 divide-y overflow-y-auto sm:max-h-40 short-wide:max-h-28 divide-line font-mono text-xs tabular-nums text-muted">
            {stopwatch.laps
              .map((total, i) => ({ n: i + 1, total, split: total - (stopwatch.laps[i - 1] ?? 0) }))
              .reverse()
              .map(({ n, total, split }) => (
                <li key={n} className="flex justify-between py-2">
                  <span className="text-faint">Lap {n}</span>
                  <span>{fmt(split)}</span>
                  <span className="text-fg">{fmt(total)}</span>
                </li>
              ))}
          </ol>
        )}
      </div>
    </div>
  );
}
