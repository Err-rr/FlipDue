"use client";

import { useStoredState } from "@/hooks/use-stored-state";
import { CountdownPanel } from "./countdown-panel";
import { PomodoroPanel } from "./pomodoro-panel";
import { StopwatchPanel } from "./stopwatch-panel";

const TABS = [
  { id: "countdown", label: "Countdown" },
  { id: "stopwatch", label: "Stopwatch" },
  { id: "pomodoro", label: "Pomodoro" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function TimerPanel() {
  const [tab, setTab] = useStoredState<TabId>("timer.tab", "countdown");

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-5 sm:gap-8 py-2 short-wide:gap-3">
      <div role="tablist" aria-label="Timer type" className="flex shrink-0 gap-6 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b pb-3 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
              tab === t.id ? "border-fg text-fg" : "border-transparent text-muted hover:text-fg"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="flex min-h-0 w-full flex-1 justify-center">
        {tab === "countdown" && <CountdownPanel />}
        {tab === "stopwatch" && <StopwatchPanel />}
        {tab === "pomodoro" && <PomodoroPanel />}
      </div>
    </div>
  );
}
