"use client";

import { useState } from "react";
import { REMINDER_CHOICES } from "@/lib/reminders";
import { REPEATS, WEEKDAYS, type Repeat } from "@/lib/repeat";
import { draftFromForm, weekdayOf, type TodoForm } from "@/lib/todo-form";
import type { TimeMode, TodoDraft } from "@/lib/todos";

const MODES: { id: TimeMode; label: string }[] = [
  { id: "none", label: "No time" },
  { id: "deadline", label: "Before" },
  { id: "window", label: "Between" },
];

const REPEAT_LABEL: Record<Repeat, string> = { daily: "Daily", weekly: "Weekly", monthly: "Monthly", yearly: "Yearly" };

const chip = (on: boolean, shape = "px-2.5 font-mono") =>
  `h-6 rounded-full border ${shape} text-[11px] transition-colors ${
    on ? "border-line-strong bg-white/[0.08] text-fg" : "border-line text-muted hover:text-fg"
  }`;

const field =
  "h-9 rounded-lg border border-line bg-bg px-3 font-mono text-xs text-fg focus:border-line-strong focus:outline-none";

type TodoEditorProps = {
  initial: TodoForm;
  submitLabel: string;
  onSubmit: (draft: TodoDraft) => Promise<boolean>;
  onCancel?: () => void;
  /** Clear the form after a successful save (for adding several in a row). */
  resetTo?: TodoForm;
  autoFocus?: boolean;
};

/** Name, plus optional "before X" or "between X and Y" on a chosen day. */
export function TodoEditor({ initial, submitLabel, onSubmit, onCancel, resetTo, autoFocus }: TodoEditorProps) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<TodoForm>) => setForm((f) => ({ ...f, ...patch }));

  const submit = async () => {
    const result = draftFromForm(form);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSaving(true);
    const saved = await onSubmit(result.draft);
    setSaving(false);
    if (!saved) {
      setError("Couldn't save. Check your connection and try again.");
      return;
    }
    setError(null);
    if (resetTo) setForm({ ...resetTo, mode: form.mode, date: form.date, remind: form.remind });
    // (The repeat rule resets to Never: most to-dos are one-offs.)
  };

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <input
        aria-label="To-do"
        placeholder="Add a to-do…"
        autoFocus={autoFocus}
        maxLength={200}
        value={form.title}
        onChange={(e) => set({ title: e.target.value })}
        className="h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-fg placeholder:text-faint focus:border-line-strong focus:outline-none"
      />

      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label="Time" className="flex rounded-full border border-line p-0.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={form.mode === m.id}
              onClick={() => set({ mode: m.id })}
              className={`h-7 rounded-full px-3 text-xs transition-colors ${
                form.mode === m.id ? "bg-white/[0.08] text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {form.mode !== "none" && (
          <>
            <input
              type="date"
              aria-label="Day"
              value={form.date}
              onChange={(e) => set({ date: e.target.value })}
              className={field}
            />
            {form.mode === "window" && (
              <>
                <input
                  type="time"
                  aria-label="From"
                  value={form.start}
                  onChange={(e) => set({ start: e.target.value })}
                  className={field}
                />
                <span className="text-xs text-faint">to</span>
              </>
            )}
            <input
              type="time"
              aria-label={form.mode === "window" ? "To" : "Before"}
              value={form.end}
              onChange={(e) => set({ end: e.target.value })}
              className={field}
            />
          </>
        )}
      </div>

      {form.mode !== "none" && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Remind me on Telegram">
          <span className="mr-1 text-xs text-faint">Remind</span>
          {REMINDER_CHOICES.map((m) => {
            const on = form.remind.includes(m);
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                onClick={() => set({ remind: on ? form.remind.filter((x) => x !== m) : [...form.remind, m] })}
                className={chip(on)}
              >
                {m < 60 ? `${m}m` : `${m / 60}h`}
              </button>
            );
          })}
          <span className="ml-1 text-xs text-faint">before</span>
        </div>
      )}

      {form.mode !== "none" && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Repeat">
            <span className="mr-1.5 text-xs text-faint">Repeat</span>
            {[null, ...REPEATS].map((r) => (
              <button
                key={r ?? "never"}
                type="button"
                role="radio"
                aria-checked={form.repeat === r}
                onClick={() => {
                  // Weekly starts on the weekday of the chosen date.
                  const day = weekdayOf(form.date);
                  const weekdays =
                    r === "weekly" && form.weekdays.length === 0 && day !== null ? [day] : form.weekdays;
                  set({ repeat: r, weekdays });
                }}
                className={chip(form.repeat === r, "px-2 font-sans")}
              >
                {r ? REPEAT_LABEL[r] : "Never"}
              </button>
            ))}
          </div>
          {form.repeat === "weekly" && (
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Days">
              <span className="mr-1 text-xs text-faint">On</span>
              {WEEKDAYS.map((w) => {
                const on = form.weekdays.includes(w.day);
                return (
                  <button
                    key={w.day}
                    type="button"
                    aria-pressed={on}
                    aria-label={w.short}
                    onClick={() =>
                      set({ weekdays: on ? form.weekdays.filter((d) => d !== w.day) : [...form.weekdays, w.day] })
                    }
                    className={chip(on, "w-7 font-mono")}
                  >
                    {w.letter}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-late">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="h-8 rounded-full px-3 text-xs text-muted hover:text-fg">
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="h-8 rounded-full bg-fg px-4 text-xs font-medium text-bg transition-colors hover:bg-white disabled:opacity-50"
        >
          {saving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
