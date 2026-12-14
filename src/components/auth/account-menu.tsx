"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { signOut } from "@/lib/supabase/auth";
import { SummarySettings } from "@/components/telegram/summary-settings";
import { TelegramConnect } from "@/components/telegram/telegram-connect";
import { useTelegram } from "@/components/telegram/use-telegram";

/** Avatar in the clock header; opens a small menu with Telegram, summaries and sign-out. */
export function AccountMenu({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  const auth = useAuth();
  const telegram = useTelegram();
  const [open, setOpen] = useState(false);

  useEffect(() => onOpenChange?.(open), [open, onOpenChange]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  if (auth.status !== "signed-in") return null;
  const { user } = auth;
  const name: string = user.user_metadata?.full_name ?? user.email ?? "Account";
  const avatar: string | undefined = user.user_metadata?.avatar_url;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Account"
        aria-expanded={open}
        className="flex size-8 items-center justify-center overflow-hidden rounded-full border border-line bg-surface text-xs text-muted transition-colors hover:border-line-strong"
      >
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element -- tiny remote avatar, not worth image optimisation
          <img src={avatar} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
        ) : (
          name.slice(0, 1).toUpperCase()
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-20 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface p-1 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.8)]">
          <div className="px-3 py-2">
            <p className="truncate text-sm text-fg">{name}</p>
            {user.email && <p className="truncate text-xs text-muted">{user.email}</p>}
          </div>
          <TelegramConnect {...telegram} />
          {telegram.state.status === "connected" && <SummarySettings />}
          <Link
            href="/install"
            className="block border-t border-line px-3 py-2 text-sm text-muted transition-colors hover:bg-tint/[0.04] hover:text-fg"
          >
            Install on your phone
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="w-full rounded-lg px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-tint/[0.04] hover:text-fg"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
