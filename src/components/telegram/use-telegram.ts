"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { getSupabase } from "@/lib/supabase/client";
import { telegramLinks } from "@/lib/telegram-links";

type TelegramLinks = ReturnType<typeof telegramLinks>;

/** The bot's @username, without the @. Unset means Telegram isn't set up yet. */
export const BOT_USERNAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.replace(/^@/, "") || null;

export type TelegramState =
  | { status: "unavailable" } // not signed in, or no bot configured
  | { status: "loading" }
  | { status: "off" }
  | { status: "pending"; links: TelegramLinks } // code made, waiting for /start in Telegram
  | { status: "connected" }
  | { status: "error"; message: string };

const POLL_MS = 3000;
const CODE_LIFETIME_MS = 15 * 60_000; // matches the link code's expiry in the database

/**
 * Whether the signed-in person has linked Telegram, and the actions to change it.
 * Linking happens in Telegram (the bot receives /start <code>), so while a code
 * is out we poll the profile until the chat id shows up.
 */
export function useTelegram() {
  const auth = useAuth();
  const userId = auth.status === "signed-in" ? auth.user.id : null;
  const [state, setState] = useState<TelegramState>({ status: "loading" });
  const pendingSince = useRef(0);

  const check = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase || !userId) return null;
    const { data, error } = await supabase.from("profiles").select("telegram_chat_id").eq("id", userId).maybeSingle();
    if (error) return null;
    return data?.telegram_chat_id != null;
  }, [userId]);

  useEffect(() => {
    if (!userId || !BOT_USERNAME) return;
    let live = true;
    const load = async () => {
      const linked = await check();
      if (!live || linked === null) return;
      setState((s) => (linked ? { status: "connected" } : s.status === "pending" ? s : { status: "off" }));
    };
    load();
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [userId, check]);

  // While a link code is out, watch for the bot to finish the link.
  useEffect(() => {
    if (state.status !== "pending") return;
    const id = window.setInterval(async () => {
      if (Date.now() - pendingSince.current > CODE_LIFETIME_MS) {
        setState({ status: "off" });
        return;
      }
      if (await check()) setState({ status: "connected" });
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [state.status, check]);

  const connect = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase || !BOT_USERNAME) return;
    const { data, error } = await supabase.rpc("create_telegram_link_code");
    if (error || typeof data !== "string") {
      setState({ status: "error", message: "Couldn't start the link. Try again." });
      return;
    }
    pendingSince.current = Date.now();
    setState({ status: "pending", links: telegramLinks(BOT_USERNAME, data) });
  }, []);

  const disconnect = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.rpc("disconnect_telegram");
    setState(error ? { status: "error", message: "Couldn't disconnect. Try again." } : { status: "off" });
  }, []);

  const cancel = useCallback(() => setState({ status: "off" }), []);

  const visible: TelegramState = !userId || !BOT_USERNAME ? { status: "unavailable" } : state;
  return { state: visible, connect, disconnect, cancel };
}
