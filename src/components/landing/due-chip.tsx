"use client";

import { useNow } from "@/hooks/use-now";
import { pad2 } from "@/lib/time";

/**
 * A sample to-do under the hero clock. Its deadline is always the top of the
 * hour after next, so the countdown next to it is real and never in the past.
 */
export function DueChip() {
  const now = useNow(1000);

  let when = "";
  let left = "";
  if (now !== null) {
    const due = new Date(now);
    due.setHours(due.getHours() + 2, 0, 0, 0);
    const mins = Math.ceil((due.getTime() - now) / 60_000);
    when = `before ${pad2(due.getHours())}:00`;
    left = `in ${Math.floor(mins / 60)}h ${pad2(mins % 60)}m`;
  }

  return (
    <div className="flex items-center gap-3 rounded-full border border-line bg-surface/70 py-2 pl-3 pr-4 text-left text-sm backdrop-blur">
      <span aria-hidden className="size-1.5 rounded-full bg-accent" />
      <span className="text-fg">Submit assignment</span>
      <span className="min-w-[5.5rem] font-mono text-xs text-muted">{when}</span>
      <span className="hidden min-w-[4.5rem] font-mono text-xs text-faint sm:inline">{left}</span>
    </div>
  );
}
