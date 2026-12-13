import { describe, expect, it } from "vitest";
import { countdownLabel, pingAction, timerPingText } from "./timer-pings";
import { newCountdown, pauseCountdown, startCountdown, finishCountdown, resetCountdown } from "./timers";

describe("countdownLabel", () => {
  it("reads naturally for short and long timers", () => {
    expect(countdownLabel(45_000)).toBe("45 s");
    expect(countdownLabel(5 * 60_000)).toBe("5 min");
    expect(countdownLabel(60 * 60_000)).toBe("1 h");
    expect(countdownLabel(90 * 60_000)).toBe("1 h 30 min");
  });
});

describe("timerPingText", () => {
  it("names the countdown length and escapes it", () => {
    expect(timerPingText({ kind: "countdown", label: "5 min" })).toBe("⏱ <b>Timer done</b>\nYour 5 min countdown has finished.");
    expect(timerPingText({ kind: "countdown", label: "<b>x</b>" })).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(timerPingText({ kind: "countdown", label: "" })).toContain("Your countdown has finished.");
  });

  it("says what comes next for Pomodoro phases", () => {
    expect(timerPingText({ kind: "pomodoro", label: "focus" })).toContain("Focus session done");
    expect(timerPingText({ kind: "pomodoro", label: "short" })).toContain("Break's over");
    expect(timerPingText({ kind: "pomodoro", label: "<script>" })).toBe("🍅 <b>Pomodoro done</b>");
  });
});

describe("pingAction", () => {
  const T = 1_000_000;
  const running = startCountdown(newCountdown(60_000), T);

  it("saves when a timer starts or resumes, once", () => {
    expect(pingAction(null, running, T)).toEqual({ type: "save", endsAt: T + 60_000 });
    expect(pingAction(T + 60_000, running, T + 5_000)).toEqual({ type: "none" });
  });

  it("cancels on pause or reset before the end", () => {
    expect(pingAction(T + 60_000, pauseCountdown(running, T + 10_000), T + 10_000)).toEqual({ type: "cancel" });
    expect(pingAction(T + 60_000, resetCountdown(running), T + 10_000)).toEqual({ type: "cancel" });
  });

  it("keeps the ping when the timer simply ran out", () => {
    expect(pingAction(T + 60_000, finishCountdown(running), T + 60_200)).toEqual({ type: "none" });
    // Pomodoro moves to an idle next phase when it ends: still not a cancel.
    expect(pingAction(T + 60_000, newCountdown(5 * 60_000), T + 60_200)).toEqual({ type: "none" });
  });

  it("does nothing for a timer that was never running", () => {
    expect(pingAction(null, newCountdown(60_000), T)).toEqual({ type: "none" });
  });
});
