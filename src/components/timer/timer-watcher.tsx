"use client";

import { useEffect } from "react";
import { useCountdown, usePomodoro } from "@/hooks/use-timers";
import { useNow } from "@/hooks/use-now";
import { timeUp } from "@/lib/alert";
import { countdownRemaining, finishCountdown, nextPomodoroPhase } from "@/lib/timers";

const PHASE_DONE = {
  focus: ["Focus session done", "Time for a break."],
  short: ["Break's over", "Ready for the next focus session."],
  long: ["Long break's over", "Start a fresh set when you're ready."],
} as const;

/**
 * Watches running timers from anywhere on the clock page, so a countdown
 * still chimes while you're looking at the clock instead of the timer.
 */
export function TimerWatcher() {
  const now = useNow(250);
  const [countdown, setCountdown] = useCountdown();
  const [pomodoro, setPomodoro] = usePomodoro();

  const countdownEnded =
    now !== null && countdown.status === "running" && countdownRemaining(countdown, now) === 0;
  const pomodoroEnded =
    now !== null &&
    pomodoro.timer.status === "running" &&
    countdownRemaining(pomodoro.timer, now) === 0;

  useEffect(() => {
    if (!countdownEnded) return;
    setCountdown(finishCountdown);
    timeUp("Timer done", "Your countdown has finished.");
  }, [countdownEnded, setCountdown]);

  useEffect(() => {
    if (!pomodoroEnded) return;
    const [title, body] = PHASE_DONE[pomodoro.phase];
    setPomodoro(nextPomodoroPhase);
    timeUp(title, body);
  }, [pomodoroEnded, pomodoro.phase, setPomodoro]);

  return null;
}
