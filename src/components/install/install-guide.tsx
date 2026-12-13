"use client";

import { Check } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { useInstallPrompt } from "@/hooks/use-install-prompt";
import { detectPlatform, type Platform } from "@/lib/platform";

const TABS: { id: Platform; label: string }[] = [
  { id: "android", label: "Android" },
  { id: "iphone", label: "iPhone / iPad" },
  { id: "laptop", label: "Laptop" },
];

const STEPS: Record<Platform, { steps: string[]; note: string }> = {
  android: {
    steps: [
      "Open flipdue.vercel.app in Chrome.",
      "Tap the ⋮ menu at the top right.",
      "Tap “Add to Home screen”, then “Install”.",
      "FlipDue appears on your home screen and opens without the browser bars.",
    ],
    note: "Other browsers like Samsung Internet have the same option in their menu.",
  },
  iphone: {
    steps: [
      "Open flipdue.vercel.app in Safari.",
      "Tap the Share button (the square with an arrow pointing up).",
      "Scroll down and tap “Add to Home Screen”, then “Add”.",
      "Open FlipDue from the new icon on your home screen.",
    ],
    note: "On recent iOS versions, Chrome and Edge also have “Add to Home Screen” in their Share menu. Reminders arrive on Telegram, so nothing else needs setting up on the phone.",
  },
  laptop: {
    steps: [
      "Open flipdue.vercel.app in Chrome or Edge.",
      "Click the install icon at the right end of the address bar (a screen with a down arrow).",
      "Click “Install”. FlipDue opens in its own window and gets a Dock or taskbar icon.",
      "The compact always-on-top clock (the overlay button) works best from here.",
    ],
    note: "No install icon? Use the ⋮ menu: Chrome has it under “Cast, save and share”, Edge under “Apps”. On a Mac, Safari can do it with File → Add to Dock. Firefox can't install sites; just bookmark it.",
  },
};

const noopSubscribe = () => () => {};

/** Install steps for each device, opening on the one you're using. */
export function InstallGuide() {
  const detected = useSyncExternalStore(
    noopSubscribe,
    () => detectPlatform(navigator.userAgent, navigator.maxTouchPoints),
    () => null,
  );
  const [picked, setPicked] = useState<Platform | null>(null);
  const tab = picked ?? detected ?? "android";
  const { canInstall, installed, install } = useInstallPrompt();

  return (
    <div className="flex flex-col gap-6">
      {installed ? (
        <p className="flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
          <Check aria-hidden size={14} className="text-accent" />
          You&rsquo;re using the installed app. Nothing more to do here.
        </p>
      ) : (
        canInstall && (
          <div className="flex flex-col items-start gap-3 rounded-xl border border-line bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">Your browser can install FlipDue in one tap.</p>
            <button
              type="button"
              onClick={install}
              className="h-9 rounded-full bg-fg px-4 text-sm font-medium text-bg transition-colors hover:bg-white"
            >
              Install app
            </button>
          </div>
        )
      )}

      <div role="tablist" aria-label="Device" className="flex w-fit rounded-full border border-line p-0.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setPicked(t.id)}
            className={`h-8 rounded-full px-4 text-sm transition-colors ${
              tab === t.id ? "bg-white/[0.08] text-fg" : "text-muted hover:text-fg"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="flex flex-col gap-5">
        <ol className="flex flex-col gap-4">
          {STEPS[tab].steps.map((step, i) => (
            <li key={step} className="flex gap-4">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[11px] text-muted">
                {i + 1}
              </span>
              <span className="pt-0.5 text-sm leading-relaxed text-fg">{step}</span>
            </li>
          ))}
        </ol>
        <p className="text-xs leading-relaxed text-faint">{STEPS[tab].note}</p>
      </div>
    </div>
  );
}
