"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { useCountdown } from "@/hooks/use-timers";
import { ensureNotificationPermission } from "@/lib/alert";
import {
  countdownRemaining,
  pauseCountdown,
  resetCountdown,
  setCountdownDuration,
  startCountdown,
} from "@/lib/timers";
import { DurationFlip, TIMER_CONTROLS } from "./duration-flip";

const PRESETS = [1, 5, 10, 15, 25, 45, 60];

export function CountdownPanel() {
  const now = useNow(250);
  const [countdown, setCountdown] = useCountdown();
  const [custom, setCustom] = useState("");

  const remaining = now === null ? null : countdownRemaining(countdown, now);
  const { status } = countdown;
  const minutes = countdown.durationMs / 60_000;

  const start = () => {
    ensureNotificationPermission();
    setCountdown((c) => startCountdown(c, Date.now()));
  };

  const applyCustom = () => {
    const value = Number(custom);
    if (Number.isFinite(value) && value > 0) {
      setCountdown((c) => setCountdownDuration(c, Math.round(value * 60_000)));
      setCustom("");
    }
  };

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-5 sm:gap-8 short-wide:flex-row short-wide:justify-center short-wide:gap-8">
      <DurationFlip ms={remaining} round="up" />

      <div className={TIMER_CONTROLS}>
        {status === "idle" && (
          <div className="flex shrink-0 flex-col items-center gap-4">
            <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Length">
              {PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setCountdown((c) => setCountdownDuration(c, m * 60_000))}
                  aria-pressed={minutes === m}
                  className={`h-8 rounded-full px-3 font-mono text-xs tabular-nums transition-colors ${
                    minutes === m
                      ? "bg-tint/[0.08] text-fg"
                      : "text-muted hover:bg-tint/[0.04] hover:text-fg"
                  }`}
                >
                  {m}m
                </button>
              ))}
              <form
                className="flex items-center"
                onSubmit={(e) => {
                  e.preventDefault();
                  applyCustom();
                }}
              >
                <label className="sr-only" htmlFor="custom-minutes">
                  Custom minutes
                </label>
                <input
                  id="custom-minutes"
                  inputMode="decimal"
                  placeholder="custom"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value.replace(/[^\d.]/g, ""))}
                  onBlur={applyCustom}
                  className="h-8 w-20 rounded-full border border-line bg-transparent px-3 text-center font-mono text-xs text-fg placeholder:text-faint focus:border-line-strong focus:outline-none"
                />
              </form>
            </div>
            <Button variant="primary" onClick={start}>
              Start
            </Button>
          </div>
        )}

        {status === "running" && (
          <div className="flex shrink-0 gap-3">
            <Button variant="primary" onClick={() => setCountdown((c) => pauseCountdown(c, Date.now()))}>
              Pause
            </Button>
            <Button onClick={() => setCountdown(resetCountdown)}>Reset</Button>
          </div>
        )}

        {status === "paused" && (
          <div className="flex shrink-0 gap-3">
            <Button variant="primary" onClick={start}>
              Resume
            </Button>
            <Button onClick={() => setCountdown(resetCountdown)}>Reset</Button>
          </div>
        )}

        {status === "done" && (
          <div className="flex shrink-0 flex-col items-center gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Time&rsquo;s up</p>
            <Button variant="primary" onClick={() => setCountdown(resetCountdown)}>
              Reset
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
