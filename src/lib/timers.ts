/*
 * Timer state as plain data. Running timers store absolute timestamps rather
 * than ticking a counter, so they stay correct when the tab sleeps or the
 * page reloads. Every function is pure: it takes `now` and returns new state.
 */

export type RunStatus = "idle" | "running" | "paused" | "done";

// ── Countdown ────────────────────────────────────────────────────────────────

export type Countdown = {
  durationMs: number;
  status: RunStatus;
  /** When running: the moment it reaches zero. */
  endsAt: number | null;
  /** When idle or paused: time left. */
  remainingMs: number;
};

export const newCountdown = (durationMs: number): Countdown => ({
  durationMs,
  status: "idle",
  endsAt: null,
  remainingMs: durationMs,
});

export function countdownRemaining(c: Countdown, now: number): number {
  if (c.status === "running" && c.endsAt !== null) return Math.max(0, c.endsAt - now);
  if (c.status === "done") return 0;
  return c.remainingMs;
}

export function startCountdown(c: Countdown, now: number): Countdown {
  if (c.status === "running" || c.remainingMs <= 0) return c;
  return { ...c, status: "running", endsAt: now + c.remainingMs };
}

export function pauseCountdown(c: Countdown, now: number): Countdown {
  if (c.status !== "running") return c;
  return { ...c, status: "paused", endsAt: null, remainingMs: countdownRemaining(c, now) };
}

export const resetCountdown = (c: Countdown): Countdown => newCountdown(c.durationMs);

export function finishCountdown(c: Countdown): Countdown {
  return { ...c, status: "done", endsAt: null, remainingMs: 0 };
}

/** Change the length of an idle countdown. Clamped to 1 s … 99 h. */
export function setCountdownDuration(c: Countdown, durationMs: number): Countdown {
  if (c.status === "running" || c.status === "paused") return c;
  const clamped = Math.min(Math.max(durationMs, 1000), 99 * 3_600_000);
  return newCountdown(clamped);
}

// ── Stopwatch ────────────────────────────────────────────────────────────────

export type Stopwatch = {
  status: Exclude<RunStatus, "done">;
  /** When running: when the current run started. */
  startedAt: number | null;
  /** Time banked from earlier runs (before the last pause). */
  bankedMs: number;
  /** Split times, newest last, as total elapsed ms at the moment of the lap. */
  laps: number[];
};

export const newStopwatch = (): Stopwatch => ({
  status: "idle",
  startedAt: null,
  bankedMs: 0,
  laps: [],
});

export function stopwatchElapsed(s: Stopwatch, now: number): number {
  if (s.status === "running" && s.startedAt !== null) return s.bankedMs + (now - s.startedAt);
  return s.bankedMs;
}

export function startStopwatch(s: Stopwatch, now: number): Stopwatch {
  if (s.status === "running") return s;
  return { ...s, status: "running", startedAt: now };
}

export function pauseStopwatch(s: Stopwatch, now: number): Stopwatch {
  if (s.status !== "running") return s;
  return { ...s, status: "paused", startedAt: null, bankedMs: stopwatchElapsed(s, now) };
}

export function lapStopwatch(s: Stopwatch, now: number): Stopwatch {
  if (s.status !== "running") return s;
  return { ...s, laps: [...s.laps, stopwatchElapsed(s, now)] };
}

export const resetStopwatch = (): Stopwatch => newStopwatch();

// ── Pomodoro ─────────────────────────────────────────────────────────────────

export type PomodoroPhase = "focus" | "short" | "long";

export type PomodoroSettings = {
  focusMin: number;
  shortMin: number;
  longMin: number;
  /** Focus sessions before a long break. */
  rounds: number;
};

export const defaultPomodoroSettings: PomodoroSettings = {
  focusMin: 25,
  shortMin: 5,
  longMin: 15,
  rounds: 4,
};

export type Pomodoro = {
  settings: PomodoroSettings;
  phase: PomodoroPhase;
  /** Which focus session we are on, 1-based. */
  round: number;
  timer: Countdown;
};

export const phaseMs = (phase: PomodoroPhase, s: PomodoroSettings) =>
  (phase === "focus" ? s.focusMin : phase === "short" ? s.shortMin : s.longMin) * 60_000;

export const newPomodoro = (settings = defaultPomodoroSettings): Pomodoro => ({
  settings,
  phase: "focus",
  round: 1,
  timer: newCountdown(phaseMs("focus", settings)),
});

/**
 * Move to the next phase. The next phase waits for a manual start:
 * focus → short break (or long break after the last round) → focus …
 */
export function nextPomodoroPhase(p: Pomodoro): Pomodoro {
  let phase: PomodoroPhase;
  let round = p.round;

  if (p.phase === "focus") {
    phase = p.round >= p.settings.rounds ? "long" : "short";
  } else {
    phase = "focus";
    round = p.phase === "long" ? 1 : p.round + 1;
  }

  return { ...p, phase, round, timer: newCountdown(phaseMs(phase, p.settings)) };
}

export const resetPomodoro = (p: Pomodoro): Pomodoro => newPomodoro(p.settings);
