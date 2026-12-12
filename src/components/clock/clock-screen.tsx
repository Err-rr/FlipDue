"use client";

import { Maximize, Minimize, PictureInPicture2 } from "lucide-react";
import Link from "next/link";
import { CompactClock, compactSize } from "@/components/clock/compact-clock";
import { FlipClock } from "@/components/flip/flip-clock";
import { TimerBadge } from "@/components/timer/timer-badge";
import { TimerPanel } from "@/components/timer/timer-panel";
import { TimerWatcher } from "@/components/timer/timer-watcher";
import { Toolbar, ToolbarButton, ToolbarDivider } from "@/components/ui/toolbar";
import { useFullscreen } from "@/hooks/use-fullscreen";
import { useIdle } from "@/hooks/use-idle";
import { usePictureInPicture } from "@/hooks/use-picture-in-picture";
import { useStoredState } from "@/hooks/use-stored-state";
import { useWakeLock } from "@/hooks/use-wake-lock";
import type { HourFormat } from "@/lib/time";

export function ClockScreen() {
  const [mode, setMode] = useStoredState<"clock" | "timer">("clock.mode", "clock");
  const [format, setFormat] = useStoredState<HourFormat>("clock.format", "24h");
  const [showSeconds, setShowSeconds] = useStoredState("clock.seconds", false);
  const idle = useIdle(3000);
  const fullscreen = useFullscreen();
  const pip = usePictureInPicture();
  useWakeLock(true);
  const chrome = `transition-opacity duration-500 ${idle ? "pointer-events-none opacity-0" : "opacity-100"}`;

  return (
    <div className={`relative flex min-h-dvh flex-1 flex-col ${idle ? "cursor-none" : ""}`}>
      <header className={`flex items-center justify-between px-6 py-5 ${chrome}`}>
        <Link href="/" className="font-display text-sm font-semibold tracking-tight text-muted hover:text-fg">
          FlipDue
        </Link>
        {mode === "clock" && <TimerBadge onOpen={() => setMode("timer")} />}
      </header>

      <main className="flex flex-1 items-center justify-center px-4">
        {mode === "timer" ? (
          <TimerPanel />
        ) : (
          /* Side by side on wide screens, stacked on portrait phones. */
          <FlipClock
          format={format}
          showSeconds={showSeconds}
          cardWidth="var(--flip-w)"
          className={`portrait:flex-col ${
            showSeconds
              ? "[--flip-w:min(28vw,58vh)] portrait:[--flip-w:min(60vw,24vh)]"
              : "[--flip-w:min(40vw,68vh)] portrait:[--flip-w:min(76vw,34vh)]"
          }`}
          />
        )}
      </main>

      <footer className={`flex justify-center px-4 pb-8 ${chrome}`}>
        <Toolbar aria-label="Clock controls">
          <ToolbarButton label="Clock" active={mode === "clock"} onClick={() => setMode("clock")}>
            Clock
          </ToolbarButton>
          <ToolbarButton label="Timer" active={mode === "timer"} onClick={() => setMode("timer")}>
            Timer
          </ToolbarButton>
          {mode === "clock" && (
            <>
              <ToolbarDivider />
              <ToolbarButton label="24-hour" active={format === "24h"} onClick={() => setFormat("24h")}>
                24h
              </ToolbarButton>
              <ToolbarButton label="12-hour" active={format === "12h"} onClick={() => setFormat("12h")}>
                12h
              </ToolbarButton>
              <ToolbarButton
                label="Show seconds"
                active={showSeconds}
                onClick={() => setShowSeconds((s) => !s)}
              >
                Sec
              </ToolbarButton>
            </>
          )}
          {pip.supported && (
            <>
              <ToolbarDivider />
              <ToolbarButton
                label={pip.pipWindow ? "Close compact overlay" : "Compact overlay"}
                active={pip.pipWindow !== null}
                onClick={() => (pip.pipWindow ? pip.close() : pip.open(compactSize(showSeconds)))}
                icon={<PictureInPicture2 size={15} strokeWidth={1.75} />}
              />
            </>
          )}
          {fullscreen.supported && (
            <>
              <ToolbarDivider />
              <ToolbarButton
                label={fullscreen.active ? "Exit full screen" : "Full screen"}
                active={fullscreen.active}
                onClick={fullscreen.toggle}
                icon={
                  fullscreen.active ? (
                    <Minimize size={15} strokeWidth={1.75} />
                  ) : (
                    <Maximize size={15} strokeWidth={1.75} />
                  )
                }
              />
            </>
          )}
        </Toolbar>
      </footer>

      <TimerWatcher />
      {pip.pipWindow && (
        <CompactClock target={pip.pipWindow} format={format} showSeconds={showSeconds} />
      )}
    </div>
  );
}
