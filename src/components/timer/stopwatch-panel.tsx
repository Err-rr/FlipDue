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
import { DurationFlip } from "./duration-flip";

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
    <div className="flex flex-col items-center gap-10">
      <DurationFlip ms={elapsed} />

      <div className="flex gap-3">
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
        <ol className="w-64 divide-y divide-line font-mono text-xs tabular-nums text-muted">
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
  );
}
