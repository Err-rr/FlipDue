"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { ClockScene } from "@/components/clock/clock-scene";
import { FlipCard } from "@/components/flip/flip-card";
import {
  appearanceStyle,
  CLOCK_FONTS,
  CLOCK_THEMES,
  type ClockFont,
  type ClockTheme,
} from "@/lib/clock-appearance";

type AppearancePanelProps = {
  theme: ClockTheme;
  font: ClockFont;
  info: boolean;
  onTheme: (id: string) => void;
  onFont: (id: string) => void;
  onInfo: (on: boolean) => void;
  onClose: () => void;
};

/** A tiny still clock wearing a theme and font: the preview inside each tile. */
function Preview({ theme, font, digits }: { theme: ClockTheme; font: ClockFont; digits: [string, string] }) {
  return (
    <span
      className={`relative isolate flex aspect-[4/3] w-full items-center justify-center gap-[6%] overflow-hidden rounded-lg border border-line ${
        theme.tone === "light" ? "clock-stage-light" : "clock-stage-dark"
      }`}
      style={{ background: theme.stage, ...(appearanceStyle(theme, font) as CSSProperties) }}
    >
      <ClockScene theme={theme} />
      {digits.map((d, i) => (
        <span key={i} className="w-[34%]">
          <FlipCard value={d} />
        </span>
      ))}
    </span>
  );
}

function Tile({
  selected,
  label,
  onClick,
  children,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group flex flex-col gap-2 rounded-xl p-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-line-strong ${
        selected ? "bg-tint/[0.07]" : "hover:bg-tint/[0.04]"
      }`}
    >
      <span
        className={`block rounded-[10px] ring-offset-2 ring-offset-surface transition-shadow ${
          selected ? "ring-1 ring-accent" : ""
        }`}
      >
        {children}
      </span>
      <span className="flex items-center justify-between px-0.5 text-xs">
        <span className={selected ? "text-fg" : "text-muted group-hover:text-fg"}>{label}</span>
        {selected && <span aria-hidden className="size-1.5 rounded-full bg-accent" />}
      </span>
    </button>
  );
}

/**
 * Pick how the clock looks on this device: a theme, a font for the digits, and
 * whether the cards show the date. Only the clock changes; the site stays dark.
 */
export function AppearancePanel({ theme, font, info, onTheme, onFont, onInfo, onClose }: AppearancePanelProps) {
  const [tab, setTab] = useState<"theme" | "font">("theme");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      {/* Click anywhere else to close. */}
      <button
        type="button"
        aria-label="Close appearance"
        tabIndex={-1}
        onClick={onClose}
        className="fixed inset-0 z-30 cursor-default"
      />
      <section
        role="dialog"
        aria-label="Clock appearance"
        className="absolute inset-x-3 bottom-[calc(100%+0.75rem)] z-40 mx-auto flex max-h-[min(72dvh,600px)] max-w-[30rem] flex-col overflow-hidden rounded-2xl border border-line bg-surface/95 text-fg shadow-[0_24px_60px_-20px_rgb(0_0_0/0.7)] backdrop-blur-xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div role="tablist" aria-label="Appearance" className="flex gap-1 rounded-full bg-tint/[0.05] p-1">
            {(["theme", "font"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                  tab === t ? "bg-tint/[0.09] text-fg" : "text-muted hover:text-fg"
                }`}
              >
                {t === "theme" ? "Theme" : "Font"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-tint/[0.05] hover:text-fg"
          >
            <X size={16} strokeWidth={1.75} />
          </button>
        </header>

        <div role="tabpanel" className="grid grid-cols-2 gap-1.5 overflow-y-auto p-3 sm:grid-cols-3">
          {tab === "theme"
            ? CLOCK_THEMES.map((t) => (
                <Tile key={t.id} label={t.name} selected={t.id === theme.id} onClick={() => onTheme(t.id)}>
                  <Preview theme={t} font={font} digits={["09", "41"]} />
                </Tile>
              ))
            : CLOCK_FONTS.map((f) => (
                <Tile key={f.id} label={f.name} selected={f.id === font.id} onClick={() => onFont(f.id)}>
                  <Preview theme={theme} font={f} digits={["07", "25"]} />
                </Tile>
              ))}
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-line px-4 py-3">
          <span className="text-sm">
            Info on cards
            <span className="block text-xs text-muted">Date, weekday and small seconds</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={info}
            aria-label="Info on cards"
            onClick={() => onInfo(!info)}
            className={`relative h-6 w-10 shrink-0 rounded-full border transition-colors ${
              info ? "border-accent/60 bg-accent/30" : "border-line-strong bg-tint/[0.06]"
            }`}
          >
            <span
              className={`absolute top-1/2 size-4 -translate-y-1/2 rounded-full bg-fg transition-[left] ${
                info ? "left-[calc(100%-1.15rem)]" : "left-[0.15rem]"
              }`}
            />
          </button>
        </footer>
      </section>
    </>
  );
}
