"use client";

import { Send } from "lucide-react";
import type { useTelegram } from "./use-telegram";

type Props = ReturnType<typeof useTelegram> & { className?: string };

const link = "text-xs text-muted underline-offset-4 transition-colors hover:text-fg hover:underline";

/** The Telegram row in the account menu: connect, finish in Telegram, or disconnect. */
export function TelegramConnect({ state, connect, disconnect, cancel, className = "px-3 py-3" }: Props) {
  if (state.status === "unavailable") return null;

  return (
    <div className={`border-t border-line ${className}`}>
      <div className="flex items-center gap-2 text-sm text-fg">
        <Send aria-hidden className="size-3.5 text-muted" />
        Telegram reminders
        {state.status === "connected" && (
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-muted">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            On
          </span>
        )}
      </div>

      {state.status === "loading" && <p className="mt-2 text-xs text-faint">Checking…</p>}

      {(state.status === "off" || state.status === "error") && (
        <>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            {state.status === "error" ? state.message : "Get a message before each deadline."}
          </p>
          <button
            type="button"
            onClick={connect}
            className="mt-2.5 h-8 w-full rounded-lg border border-line-strong text-xs text-fg transition-colors hover:bg-white/[0.04]"
          >
            Connect Telegram
          </button>
        </>
      )}

      {state.status === "pending" && (
        <>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Open the bot and press <span className="text-fg">Start</span>. This updates by itself.
          </p>
          <a
            href={state.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 flex h-8 w-full items-center justify-center rounded-lg bg-fg text-xs font-medium text-bg transition-colors hover:bg-white"
          >
            Open Telegram
          </a>
          <button type="button" onClick={cancel} className={`mt-2 ${link}`}>
            Cancel
          </button>
        </>
      )}

      {state.status === "connected" && (
        <button type="button" onClick={disconnect} className={`mt-1.5 ${link}`}>
          Disconnect
        </button>
      )}
    </div>
  );
}
