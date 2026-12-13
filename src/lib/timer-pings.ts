import { escapeHtml } from "./reminders";
import type { Countdown } from "./timers";

/*
 * Telegram "timer done" pings. While a countdown or Pomodoro runs, the site
 * saves when it will end; the every-minute job sends the ping after that.
 */

export type TimerKind = "countdown" | "pomodoro";

/** A saved ping, as the job reads it back. */
export type TimerPing = { user_id: string; kind: TimerKind; ends_at: string; label: string };

/** Pings older than this (the job was down, say) are dropped, not sent late. */
export const STALE_PING_MS = 10 * 60_000;

/** "45 s", "5 min", "1 h", "1 h 30 min": the length shown in the ping. */
export function countdownLabel(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  if (totalSec < 60) return `${totalSec} s`;
  const totalMin = Math.round(totalSec / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** The message for a ping. Labels come from the browser, so they're escaped. */
export function timerPingText(ping: Pick<TimerPing, "kind" | "label">): string {
  if (ping.kind === "pomodoro") {
    if (ping.label === "focus") return "🍅 <b>Focus session done</b>\nTime for a break.";
    if (ping.label === "short" || ping.label === "long")
      return "☕ <b>Break's over</b>\nReady for the next focus session?";
    return "🍅 <b>Pomodoro done</b>";
  }
  const length = ping.label ? ` ${escapeHtml(ping.label.slice(0, 40))}` : "";
  return `⏱ <b>Timer done</b>\nYour${length} countdown has finished.`;
}

/** What the site should do with the saved ping after a timer changes. */
export type PingAction = { type: "save"; endsAt: number } | { type: "cancel" } | { type: "none" };

/**
 * Decide from the timer's last known end time (`wasEndingAt`, null if it
 * wasn't running) and its state now. Running → save its end time. Stopped
 * before the end (pause, reset, skip) → cancel. Stopped because it reached
 * the end → keep the ping, so it still goes out if this tab is the only
 * thing that noticed.
 */
export function pingAction(wasEndingAt: number | null, timer: Countdown, now: number): PingAction {
  if (timer.status === "running" && timer.endsAt !== null) {
    return timer.endsAt === wasEndingAt ? { type: "none" } : { type: "save", endsAt: timer.endsAt };
  }
  if (wasEndingAt === null) return { type: "none" };
  // A little slack: the tab notices the end a moment after it happens.
  return now >= wasEndingAt - 1000 ? { type: "none" } : { type: "cancel" };
}

