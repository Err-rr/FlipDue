"use client";

import { useNow } from "@/hooks/use-now";
import type { HourFormat } from "@/lib/time";
import { describeTime, nextDue, relativeTo, todoState } from "@/lib/todos";
import { useTodos } from "./todos-provider";

/** One line under the clock: the next thing that's due. */
export function NextDue({ format, className = "" }: { format: HourFormat; className?: string }) {
  const now = useNow(30_000);
  const { status, todos } = useTodos();
  if (status !== "ready" || now === null) return null;

  const next = nextDue(todos, now);
  if (!next) return null;
  const urgent = todoState(next, now) !== "later";

  return (
    <div className={`flex max-w-full items-center gap-3 rounded-full border border-line bg-surface/70 py-2 pl-3 pr-4 text-sm ${className}`}>
      <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${urgent ? "bg-accent" : "bg-faint"}`} />
      <span className="truncate text-fg">{next.title}</span>
      <span className="shrink-0 font-mono text-xs text-muted">{describeTime(next, now, format)}</span>
      <span className="hidden shrink-0 font-mono text-xs text-faint sm:inline">{relativeTo(next.due_at!, now)}</span>
    </div>
  );
}
