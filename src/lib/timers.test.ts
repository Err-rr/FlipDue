import { describe, expect, it } from "vitest";
import {
  countdownRemaining,
  finishCountdown,
  lapStopwatch,
  newCountdown,
  newPomodoro,
  newStopwatch,
  nextPomodoroPhase,
  pauseCountdown,
  pauseStopwatch,
  resetCountdown,
  setCountdownDuration,
  startCountdown,
  startStopwatch,
  stopwatchElapsed,
} from "./timers";

const MIN = 60_000;

describe("countdown", () => {
  it("counts down from start using wall-clock time", () => {
    const c = startCountdown(newCountdown(5 * MIN), 1_000);
    expect(c.status).toBe("running");
    expect(countdownRemaining(c, 1_000 + MIN)).toBe(4 * MIN);
  });

  it("never goes below zero", () => {
    const c = startCountdown(newCountdown(MIN), 0);
    expect(countdownRemaining(c, 10 * MIN)).toBe(0);
  });

  it("keeps the remaining time across pause and resume", () => {
    let c = startCountdown(newCountdown(5 * MIN), 0);
    c = pauseCountdown(c, 2 * MIN);
    expect(c.status).toBe("paused");
    expect(countdownRemaining(c, 100 * MIN)).toBe(3 * MIN);
    c = startCountdown(c, 100 * MIN);
    expect(countdownRemaining(c, 101 * MIN)).toBe(2 * MIN);
  });

  it("resets to its full duration", () => {
    const c = resetCountdown(finishCountdown(startCountdown(newCountdown(MIN), 0)));
    expect(c).toEqual(newCountdown(MIN));
  });

  it("does not restart once finished", () => {
    const done = finishCountdown(newCountdown(MIN));
    expect(startCountdown(done, 0)).toBe(done);
  });

  it("only changes duration while idle, and clamps it", () => {
    const running = startCountdown(newCountdown(MIN), 0);
    expect(setCountdownDuration(running, 10 * MIN)).toBe(running);
    expect(setCountdownDuration(newCountdown(MIN), 0).durationMs).toBe(1000);
  });
});

describe("stopwatch", () => {
  it("accumulates time across runs", () => {
    let s = startStopwatch(newStopwatch(), 0);
    s = pauseStopwatch(s, 3_000);
    s = startStopwatch(s, 10_000);
    expect(stopwatchElapsed(s, 12_000)).toBe(5_000);
  });

  it("records laps only while running", () => {
    let s = startStopwatch(newStopwatch(), 0);
    s = lapStopwatch(s, 1_500);
    s = pauseStopwatch(s, 2_000);
    s = lapStopwatch(s, 3_000);
    expect(s.laps).toEqual([1_500]);
  });
});

describe("pomodoro", () => {
  it("alternates focus and short breaks, then a long break", () => {
    let p = newPomodoro({ focusMin: 25, shortMin: 5, longMin: 15, rounds: 2 });
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) {
      seen.push(`${p.phase}${p.round}`);
      p = nextPomodoroPhase(p);
    }
    expect(seen).toEqual(["focus1", "short1", "focus2", "long2", "focus1"]);
  });

  it("sets each phase's timer to that phase's length, waiting to be started", () => {
    const p = nextPomodoroPhase(newPomodoro());
    expect(p.phase).toBe("short");
    expect(p.timer.durationMs).toBe(5 * MIN);
    expect(p.timer.status).toBe("idle");
  });
});
