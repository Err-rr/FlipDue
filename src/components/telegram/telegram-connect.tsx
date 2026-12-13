"use client";

import { useState } from "react";
import { Check, Copy, Send } from "lucide-react";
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
            className="mt-2.5 h-8 w-full rounded-lg border border-line-strong text-xs text-fg transition-colors hover:bg-tint/[0.04]"
          >
            Connect Telegram
          </button>
        </>
      )}

      {state.status === "pending" && <Pending links={state.links} onCancel={cancel} />}

      {state.status === "connected" && (
        <button type="button" onClick={disconnect} className={`mt-1.5 ${link}`}>
          Disconnect
        </button>
      )}
    </div>
  );
}

type PendingProps = {
  links: { app: string; web: string; command: string };
  onCancel: () => void;
};

/** Waiting for /start: the app link, Telegram Web, and a message to paste by hand. */
function Pending({ links, onCancel }: PendingProps) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the message is on screen to select by hand.
    }
  };

  return (
    <>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">
        Open the bot and press <span className="text-fg">Start</span>. This updates by itself.
      </p>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <a
          href={links.app}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-8 items-center justify-center rounded-lg bg-fg text-xs font-medium text-bg transition-colors hover:bg-tint"
        >
          Telegram app
        </a>
        <a
          href={links.web}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-8 items-center justify-center rounded-lg border border-line-strong text-xs text-fg transition-colors hover:bg-tint/[0.04]"
        >
          Telegram Web
        </a>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-faint">
        Start does nothing? Send the bot this message:
      </p>
      <div className="mt-1 flex items-center gap-1 rounded-lg border border-line bg-tint/[0.03] pl-2.5">
        <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-fg select-all">{links.command}</code>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy message"}
          title={copied ? "Copied" : "Copy"}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:text-fg"
        >
          {copied ? <Check size={13} strokeWidth={2} /> : <Copy size={13} strokeWidth={1.75} />}
        </button>
      </div>
      <button type="button" onClick={onCancel} className={`mt-2 ${link}`}>
        Cancel
      </button>
    </>
  );
}
