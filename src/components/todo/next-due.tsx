"use client";

import { Check, Repeat } from "lucide-react";
import { useEffect, useState } from "react";
import { useNow } from "@/hooks/use-now";
import { repeatLabel } from "@/lib/repeat";
import type { HourFormat } from "@/lib/time";
import { describeTime, focusTodo, relativeTo, todoState, type Todo } from "@/lib/todos";
import { useTodos } from "./todos-provider";

const UNDO_MS = 5000;

/**
 * One line under the clock with the to-do to do now: the top of the list,
 * or anything due within 15 minutes (or late by under an hour). Tick it and the next one slides in;
 * "Undo" stays for a few seconds in case of a mis-tap.
 */
export function NextDue({ format, className = "" }: { format: HourFormat; className?: string }) {
  const now = useNow(30_000);
  const { status, todos, toggleDone } = useTodos();
  const [justDone, setJustDone] = useState<string | null>(null);

  useEffect(() => {
    if (!justDone) return;
    const timer = setTimeout(() => setJustDone(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [justDone]);

  if (status !== "ready" || now === null) return null;

  const top = focusTodo(todos, now);
  const undoable = justDone ? todos.find((t) => t.id === justDone && t.done_at) : undefined;
  if (!top && !undoable) return null;

  return (
    <div
      className={`flex max-w-full items-center gap-3 rounded-full border border-line bg-surface/70 py-1.5 pl-1.5 pr-4 text-sm ${className}`}
    >
      {top ? (
        <>
          <button
            type="button"
            onClick={() => {
              setJustDone(top.id);
              void toggleDone(top);
            }}
            aria-label={`Mark "${top.title}" done`}
            className="group flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-tint/[0.06]"
          >
            <span className="flex size-[18px] items-center justify-center rounded-full border border-line-strong text-fg transition-colors group-hover:border-fg">
              <Check size={11} strokeWidth={3} className="opacity-0 transition-opacity group-hover:opacity-60" />
            </span>
          </button>
          <TodoLine key={top.id} todo={top} now={now} format={format} />
        </>
      ) : (
        <span className="todo-line-in py-1.5 pl-2.5 text-muted">All done</span>
      )}

      {undoable && (
        <button
          type="button"
          onClick={() => {
            setJustDone(null);
            void toggleDone(undoable);
          }}
          className="shrink-0 border-l border-line pl-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-fg"
        >
          Undo
        </button>
      )}
    </div>
  );
}

function TodoLine({ todo, now, format }: { todo: Todo; now: number; format: HourFormat }) {
  const state = todoState(todo, now);
  const when = describeTime(todo, now, format);
  const repeats = repeatLabel(todo);
  const tone = state === "overdue" ? "text-late" : state === "now" || state === "soon" ? "text-accent" : "text-muted";

  return (
    <span className="todo-line-in flex min-w-0 items-center gap-3">
      <span className="truncate text-fg">{todo.title}</span>
      {when && <span className={`shrink-0 font-mono text-xs ${tone}`}>{when}</span>}
      {todo.due_at && (
        <span className="hidden shrink-0 font-mono text-xs text-faint sm:inline">{relativeTo(todo.due_at, now)}</span>
      )}
      {repeats && (
        <span className="hidden shrink-0 items-center gap-1 font-mono text-xs text-faint md:flex">
          <Repeat size={11} aria-hidden />
          {repeats}
        </span>
      )}
    </span>
  );
}
