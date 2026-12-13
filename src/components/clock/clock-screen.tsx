"use client";

import { useRef, useState } from "react";
import { ListTodo, Maximize, Minimize, Palette, PictureInPicture2, RotateCw } from "lucide-react";
import Link from "next/link";
import { AccountMenu } from "@/components/auth/account-menu";
import { Logo } from "@/components/brand/logo";
import { AppearancePanel } from "@/components/clock/appearance-panel";
import { ClockScene } from "@/components/clock/clock-scene";
import { CompactClock, compactSize } from "@/components/clock/compact-clock";
import { FlipClock } from "@/components/flip/flip-clock";
import { TimerBadge } from "@/components/timer/timer-badge";
import { TimerPanel } from "@/components/timer/timer-panel";
import { TimerPingSync } from "@/components/timer/timer-ping-sync";
import { TimerWatcher } from "@/components/timer/timer-watcher";
import { NextDue } from "@/components/todo/next-due";
import { TodoPanel } from "@/components/todo/todo-panel";
import { TodosProvider } from "@/components/todo/todos-provider";
import { Toolbar, ToolbarButton, ToolbarDivider } from "@/components/ui/toolbar";
import { useClockAppearance } from "@/hooks/use-clock-appearance";
import { useElementSize } from "@/hooks/use-element-size";
import { useFullscreen } from "@/hooks/use-fullscreen";
import { useIdle } from "@/hooks/use-idle";
import { usePictureInPicture } from "@/hooks/use-picture-in-picture";
import { useStoredState } from "@/hooks/use-stored-state";
import { useWakeLock } from "@/hooks/use-wake-lock";
import { appearanceStyle, cardWidthFor } from "@/lib/clock-appearance";
import type { HourFormat } from "@/lib/time";

/** Height kept free under the cards for the next-due line and its gap. */
const NEXT_DUE_SPACE = 64;

export function ClockScreen() {
  const [mode, setMode] = useStoredState<"clock" | "timer">("clock.mode", "clock");
  const [format, setFormat] = useStoredState<HourFormat>("clock.format", "24h");
  const [showSeconds, setShowSeconds] = useStoredState("clock.seconds", false);
  const [todosOpen, setTodosOpen] = useStoredState("clock.todos", false);
  const [menuOpen, setMenuOpen] = useState(false);
  const look = useClockAppearance();
  const stageStyle = { background: look.theme.stage, ...appearanceStyle(look.theme, look.font) };
  const [lookOpen, setLookOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const mainSize = useElementSize(mainRef);
  // Cards are sized from the space actually left between the header and the
  // toolbar, so the clock always fits one screen. Turned 90°, the clock lies
  // in a box as wide as the stage is tall.
  const turned = mode === "clock" && look.rotated && mainSize !== null;
  const clockBox = mainSize && (turned ? { width: mainSize.height, height: mainSize.width } : mainSize);
  const cards = clockBox && cardWidthFor(clockBox, showSeconds ? 3 : 2, NEXT_DUE_SPACE);
  // Keep the controls up while a menu is open (e.g. mid Telegram link).
  const idle = useIdle(3000) && !menuOpen && !lookOpen;
  const fullscreen = useFullscreen();
  const pip = usePictureInPicture();
  useWakeLock(true);
  // View settings. On phones they sit at the top, next to the avatar, so the
  // bottom bar keeps only what you reach for often.
  const turnButton = mode === "clock" && (
    <ToolbarButton
      label={look.rotated ? "Turn the clock back" : "Turn the clock 90°"}
      active={look.rotated}
      onClick={() => look.setRotated((r) => !r)}
      icon={<RotateCw size={15} strokeWidth={1.75} />}
    />
  );
  const lookButton = (
    <ToolbarButton
      label="Clock appearance"
      active={lookOpen}
      onClick={() => setLookOpen((o) => !o)}
      icon={<Palette size={15} strokeWidth={1.75} />}
    />
  );
  const chrome = `transition-opacity duration-500 ${idle ? "pointer-events-none opacity-0" : "opacity-100"}`;

  return (
    <TodosProvider>
      <div className="flex h-dvh flex-1 overflow-hidden">
        {/* The clock's stage: only this area takes the chosen theme and font. */}
        <div
          className={`relative isolate flex min-h-0 min-w-0 flex-1 flex-col ${
            look.theme.tone === "light" ? "clock-stage-light" : ""
          } ${idle && !todosOpen ? "cursor-none" : ""}`}
          style={stageStyle}
        >
          <ClockScene theme={look.theme} />
          <header className={`relative z-20 flex items-center justify-between gap-3 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5 ${chrome}`}>
            <Link href="/" aria-label="FlipDue home" className="text-sm text-muted transition-colors hover:text-fg">
              <Logo markClassName="size-6" textClassName="max-[359px]:sr-only" />
            </Link>
            <div className="flex items-center gap-2 sm:gap-3">
              {mode === "clock" && <TimerBadge onOpen={() => setMode("timer")} />}
              <Toolbar aria-label="View" className="sm:hidden">
                {turnButton}
                {lookButton}
              </Toolbar>
              <AccountMenu onOpenChange={setMenuOpen} />
            </div>
          </header>

          {/* A size container, so the cards shrink when the to-do panel takes room. */}
          <main
            ref={mainRef}
            className="@container relative flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-hidden px-4"
          >
            {mode === "timer" ? (
              <TimerPanel />
            ) : turned && clockBox && cards ? (
              <div
                className="absolute left-1/2 top-1/2 flex flex-col items-center justify-center gap-6 transition-transform duration-500"
                style={{
                  width: clockBox.width,
                  height: clockBox.height,
                  transform: "translate(-50%, -50%) rotate(90deg)",
                }}
              >
                <FlipClock
                  format={format}
                  showSeconds={showSeconds}
                  info={look.info}
                  cardWidth={`${cards.width}px`}
                  className={cards.stacked ? "flex-col" : ""}
                />
                <NextDue format={format} />
              </div>
            ) : (
              <>
                {/* Side by side or stacked, whichever gives bigger cards. */}
                <FlipClock
                  format={format}
                  showSeconds={showSeconds}
                  info={look.info}
                  {...(cards
                    ? { cardWidth: `${cards.width}px`, className: cards.stacked ? "flex-col" : "" }
                    : {
                        // First paint, before the stage is measured.
                        cardWidth: "var(--flip-w)",
                        className: `portrait:flex-col ${
                          showSeconds
                            ? "[--flip-w:min(28cqw,40dvh)] portrait:[--flip-w:min(60cqw,16dvh)]"
                            : "[--flip-w:min(40cqw,50dvh)] portrait:[--flip-w:min(76cqw,24dvh)]"
                        }`,
                      })}
                />
                <NextDue format={format} />
              </>
            )}
          </main>

          <footer className={`relative z-20 flex justify-center px-2 pb-8 sm:px-4 ${chrome}`}>
            {lookOpen && (
              <AppearancePanel
                theme={look.theme}
                font={look.font}
                info={look.info}
                onTheme={look.setThemeId}
                onFont={look.setFontId}
                onInfo={look.setInfo}
                onClose={() => setLookOpen(false)}
              />
            )}
            <Toolbar aria-label="Clock controls" className="max-w-full overflow-x-auto">
              <ToolbarButton label="Clock" active={mode === "clock"} onClick={() => setMode("clock")}>
                Clock
              </ToolbarButton>
              <ToolbarButton label="Timer" active={mode === "timer"} onClick={() => setMode("timer")}>
                Timer
              </ToolbarButton>
              <ToolbarButton
                label="To-dos"
                active={todosOpen}
                onClick={() => setTodosOpen((o) => !o)}
                icon={<ListTodo size={15} strokeWidth={1.75} />}
              />
              {mode === "clock" && (
                <>
                  <ToolbarDivider />
                  <ToolbarButton
                    label={format === "24h" ? "24-hour clock (switch to 12-hour)" : "12-hour clock (switch to 24-hour)"}
                    onClick={() => setFormat(format === "24h" ? "12h" : "24h")}
                    className="w-10 sm:w-12"
                  >
                    {format}
                  </ToolbarButton>
                  <ToolbarButton
                    label="Show seconds"
                    active={showSeconds}
                    onClick={() => setShowSeconds((s) => !s)}
                  >
                    Sec
                  </ToolbarButton>
                  {/* In the bar on wider screens; at the top on phones. */}
                  <span className="hidden sm:contents">{turnButton}</span>
                </>
              )}
              <span className="hidden sm:contents">
                <ToolbarDivider />
                {lookButton}
              </span>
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
        </div>

        {/* Beside the clock on large screens; covers it on phones and tablets. */}
        {todosOpen && (
          <div className="fixed inset-0 z-30 lg:static lg:z-auto lg:w-[380px] lg:shrink-0">
            <div className="h-full lg:sticky lg:top-0 lg:h-dvh">
              <TodoPanel format={format} onClose={() => setTodosOpen(false)} />
            </div>
          </div>
        )}

        <TimerWatcher />
        <TimerPingSync />
        {pip.pipWindow && (
          <CompactClock
            target={pip.pipWindow}
            format={format}
            showSeconds={showSeconds}
            stageStyle={stageStyle}
            light={look.theme.tone === "light"}
          />
        )}
      </div>
    </TodosProvider>
  );
}
