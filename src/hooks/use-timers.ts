"use client";

import { useStoredState } from "@/hooks/use-stored-state";
import {
  newCountdown,
  newPomodoro,
  newStopwatch,
  type Countdown,
  type Pomodoro,
  type Stopwatch,
} from "@/lib/timers";

/** Timer state, saved in the browser so a reload never loses a running timer. */
export const useCountdown = () =>
  useStoredState<Countdown>("timer.countdown", newCountdown(5 * 60_000));

export const useStopwatch = () => useStoredState<Stopwatch>("timer.stopwatch", newStopwatch());

export const usePomodoro = () => useStoredState<Pomodoro>("timer.pomodoro", newPomodoro());
