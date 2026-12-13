"use client";

import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { usePomodoro } from "@/hooks/use-timers";
import { ensureNotificationPermission } from "@/lib/alert";
import {
  countdownRemaining,
  nextPomodoroPhase,
  pauseCountdown,
  resetPomodoro,
  startCountdown,
} from "@/lib/timers";
import { DurationFlip, TIMER_CONTROLS } from "./duration-flip";

const PHASE_LABEL = { focus: "Focus", short: "Short break", long: "Long break" } as const;

export function PomodoroPanel() {
  const now = useNow(250);
  const [pomodoro, setPomodoro] = usePomodoro();
  const { timer, phase, round, settings } = pomodoro;
  const remaining = now === null ? null : countdownRemaining(timer, now);

  const start = () => {
    ensureNotificationPermission();
    setPomodoro((p) => ({ ...p, timer: startCountdown(p.timer, Date.now()) }));
  };
  const pause = () => setPomodoro((p) => ({ ...p, timer: pauseCountdown(p.timer, Date.now()) }));

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-5 sm:gap-8 short-wide:flex-row short-wide:justify-center short-wide:gap-8">
      <DurationFlip ms={remaining} round="up" />

      <div className={TIMER_CONTROLS}>
        <div className="order-first flex shrink-0 flex-col items-center gap-3 short-wide:order-none">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
            <span className={phase === "focus" ? "text-fg" : "text-accent"}>{PHASE_LABEL[phase]}</span>
            <span className="text-faint">
              {" "}
              · Round {round} of {settings.rounds}
            </span>
          </p>
          <ol className="flex gap-1.5" aria-label="Rounds">
            {Array.from({ length: settings.rounds }, (_, i) => (
              <li
                key={i}
                className={`h-1 w-6 rounded-full ${
                  i + 1 < round || (i + 1 === round && phase !== "focus") ? "bg-muted" : i + 1 === round ? "bg-faint" : "bg-line"
                }`}
              />
            ))}
          </ol>
        </div>

        <div className="flex shrink-0 gap-3">
          {timer.status === "running" ? (
            <Button variant="primary" onClick={pause}>
              Pause
            </Button>
          ) : (
            <Button variant="primary" onClick={start}>
              {timer.status === "paused" ? "Resume" : "Start"}
            </Button>
          )}
          <Button onClick={() => setPomodoro(nextPomodoroPhase)}>Skip</Button>
          <Button onClick={() => setPomodoro(resetPomodoro)}>Reset</Button>
        </div>

        <p className="shrink-0 text-center text-xs text-faint">
          {settings.focusMin} min focus · {settings.shortMin} min break · {settings.longMin} min long break
        </p>
      </div>
    </div>
  );
}
