"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { getSupabase } from "@/lib/supabase/client";

type Settings = {
  daily_summary_at: string | null;
  weekly_summary_day: number | null;
  weekly_summary_at: string | null;
};

const DEFAULT_TIME = "21:00";
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "21:00:00" from the database → "21:00" for the time input. */
const hhmm = (t: string | null) => (t ? t.slice(0, 5) : DEFAULT_TIME);

/**
 * Daily and weekly summary settings, in the account menu once Telegram is
 * connected. Times are in the person's own time zone; changes save at once.
 */
export function SummarySettings() {
  const auth = useAuth();
  const userId = auth.status === "signed-in" ? auth.user.id : null;
  const [settings, setSettings] = useState<Settings | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase || !userId) return;
    let live = true;
    supabase
      .from("profiles")
      .select("daily_summary_at,weekly_summary_day,weekly_summary_at")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!live) return;
        if (error || !data) setFailed(true);
        else setSettings(data as Settings);
      });
    return () => {
      live = false;
    };
  }, [userId]);

  const save = async (patch: Partial<Settings>) => {
    const supabase = getSupabase();
    if (!supabase || !userId || !settings) return;
    const before = settings;
    setSettings({ ...settings, ...patch });
    const { error } = await supabase.from("profiles").update(patch).eq("id", userId);
    if (error) {
      setSettings(before);
      setFailed(true);
    } else {
      setFailed(false);
    }
  };

  if (!settings) {
    return failed ? <p className="px-3 pb-2 text-xs text-late">Couldn&rsquo;t load summary settings.</p> : null;
  }

  const dailyOn = settings.daily_summary_at !== null;
  const weeklyOn = settings.weekly_summary_at !== null;
  const field =
    "h-7 rounded-md border border-line bg-transparent px-1.5 font-mono text-xs text-fg focus:border-line-strong focus:outline-none disabled:opacity-40";

  return (
    <div className="border-t border-line px-3 py-2.5">
      <p className="text-sm text-fg">Summaries</p>
      <p className="mt-0.5 text-xs leading-relaxed text-muted">How many to-dos you finished, and what&rsquo;s left.</p>

      <div className="mt-2.5 flex items-center gap-2">
        <Switch label="Daily summary" on={dailyOn} onChange={(on) => save({ daily_summary_at: on ? DEFAULT_TIME : null })} />
        <span className="text-xs text-muted">Daily at</span>
        <input
          type="time"
          aria-label="Daily summary time"
          value={hhmm(settings.daily_summary_at)}
          disabled={!dailyOn}
          onChange={(e) => e.target.value && save({ daily_summary_at: e.target.value })}
          className={`${field} ml-auto`}
        />
      </div>

      <div className="mt-2 flex items-center gap-2">
        <Switch
          label="Weekly summary"
          on={weeklyOn}
          onChange={(on) =>
            save(on ? { weekly_summary_at: DEFAULT_TIME, weekly_summary_day: settings.weekly_summary_day ?? 0 } : { weekly_summary_at: null })
          }
        />
        <span className="text-xs text-muted">Weekly</span>
        <select
          aria-label="Weekly summary day"
          value={settings.weekly_summary_day ?? 0}
          disabled={!weeklyOn}
          onChange={(e) => save({ weekly_summary_day: Number(e.target.value) })}
          className={`${field} ml-auto bg-surface`}
        >
          {DAYS.map((d, i) => (
            <option key={d} value={i}>
              {d}
            </option>
          ))}
        </select>
        <input
          type="time"
          aria-label="Weekly summary time"
          value={hhmm(settings.weekly_summary_at)}
          disabled={!weeklyOn}
          onChange={(e) => e.target.value && save({ weekly_summary_at: e.target.value })}
          className={field}
        />
      </div>

      {failed && <p className="mt-2 text-xs text-late">Couldn&rsquo;t save. Try again.</p>}
    </div>
  );
}

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-5 w-8 shrink-0 rounded-full border transition-colors ${
        on ? "border-accent/60 bg-accent/30" : "border-line-strong bg-tint/[0.06]"
      }`}
    >
      <span
        className={`absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full bg-fg transition-[left] ${
          on ? "left-[calc(100%-0.95rem)]" : "left-[0.1rem]"
        }`}
      />
    </button>
  );
}
