"use client";

import Link from "next/link";
import { FlipClock } from "@/components/flip/flip-clock";
import { Toolbar, ToolbarButton, ToolbarDivider } from "@/components/ui/toolbar";
import { useStoredState } from "@/hooks/use-stored-state";
import type { HourFormat } from "@/lib/time";

export function ClockScreen() {
  const [format, setFormat] = useStoredState<HourFormat>("clock.format", "24h");
  const [showSeconds, setShowSeconds] = useStoredState("clock.seconds", false);

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5">
        <Link href="/" className="font-display text-sm font-semibold tracking-tight text-muted hover:text-fg">
          FlipDue
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4">
        <FlipClock
          format={format}
          showSeconds={showSeconds}
          cardWidth={showSeconds ? "min(28vw, 58vh)" : "min(40vw, 68vh)"}
        />
      </main>

      <footer className="flex justify-center px-4 pb-8">
        <Toolbar aria-label="Clock controls">
          <ToolbarButton label="24-hour" active={format === "24h"} onClick={() => setFormat("24h")}>
            24h
          </ToolbarButton>
          <ToolbarButton label="12-hour" active={format === "12h"} onClick={() => setFormat("12h")}>
            12h
          </ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton
            label="Show seconds"
            active={showSeconds}
            onClick={() => setShowSeconds((s) => !s)}
          >
            Sec
          </ToolbarButton>
        </Toolbar>
      </footer>
    </div>
  );
}
