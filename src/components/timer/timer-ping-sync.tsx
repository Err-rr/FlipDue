"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useCountdown, usePomodoro } from "@/hooks/use-timers";
import { getSupabase } from "@/lib/supabase/client";
import { countdownLabel, pingAction, type TimerKind } from "@/lib/timer-pings";
import type { Countdown } from "@/lib/timers";

/**
 * Tells the server when the running countdown and Pomodoro will end, so a
 * Telegram ping goes out even if this tab is closed by then. Pausing,
 * resetting or skipping cancels it. Does nothing when signed out; the server
 * only messages people who connected Telegram.
 */
export function TimerPingSync() {
  const auth = useAuth();
  const userId = auth.status === "signed-in" ? auth.user.id : null;
  const [countdown] = useCountdown();
  const [pomodoro] = usePomodoro();

  useTimerPing(userId, "countdown", countdown, countdownLabel(countdown.durationMs));
  useTimerPing(userId, "pomodoro", pomodoro.timer, pomodoro.phase);
  return null;
}

function useTimerPing(userId: string | null, kind: TimerKind, timer: Countdown, label: string) {
  // The end time last seen for this user, to tell "paused" from "ran out".
  const last = useRef<{ userId: string | null; endsAt: number | null } | null>(null);

  useEffect(() => {
    const wasEndingAt = last.current?.userId === userId ? last.current.endsAt : null;
    const action = pingAction(wasEndingAt, timer, Date.now());
    last.current = { userId, endsAt: timer.status === "running" ? timer.endsAt : null };

    const supabase = getSupabase();
    if (!userId || !supabase || action.type === "none") return;
    const request =
      action.type === "save"
        ? supabase
            .from("timer_pings")
            .upsert(
              { user_id: userId, kind, ends_at: new Date(action.endsAt).toISOString(), label },
              { onConflict: "user_id,kind" },
            )
        : supabase.from("timer_pings").delete().eq("kind", kind);
    // The timer itself works without this; a failed save only loses the ping.
    void request.then(({ error }) => {
      if (error) console.warn(`timer ping not ${action.type === "save" ? "saved" : "cancelled"}`);
    });
  }, [userId, kind, timer, label]);
}
