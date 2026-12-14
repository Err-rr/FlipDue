"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { GoogleButton } from "@/components/auth/google-button";
import { TelegramConnect } from "@/components/telegram/telegram-connect";
import { useTelegram } from "@/components/telegram/use-telegram";
import { useNow } from "@/hooks/use-now";
import { emptyForm } from "@/lib/todo-form";
import type { HourFormat } from "@/lib/time";
import { GROUP_LABEL, todoGroup, type Todo, type TodoGroup } from "@/lib/todos";
import { TodoEditor } from "./todo-editor";
import { TodoItem } from "./todo-item";
import { useTodos } from "./todos-provider";

/** The to-do list beside (or, on phones, over) the clock. */
export function TodoPanel({ format, onClose }: { format: HourFormat; onClose: () => void }) {
  const now = useNow(30_000);
  const { status, todos, add } = useTodos();
  const [showDone, setShowDone] = useState(false);
  const telegram = useTelegram();

  const open = todos.filter((t) => !t.done_at);
  const done = todos.filter((t) => t.done_at);
  // Nudge towards Telegram only once there's something it could remind about.
  const nudge =
    status === "ready" &&
    open.some((t) => t.due_at) &&
    ["off", "pending", "error"].includes(telegram.state.status);

  return (
    <aside
      aria-label="To-dos"
      className="flex h-full w-full flex-col border-line bg-surface lg:border-l lg:bg-surface/95 lg:backdrop-blur-md"
    >
      <div className="flex items-center justify-between px-5 pb-3 pt-5">
        <h2 className="font-display text-base font-semibold tracking-tight">
          To-dos
          {open.length > 0 && <span className="ml-2 font-mono text-xs font-normal text-faint">{open.length}</span>}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close to-dos"
          className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-tint/[0.04] hover:text-fg"
        >
          <X size={16} strokeWidth={1.75} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        {status === "unconfigured" && (
          <p className="py-6 text-sm text-muted">To-dos aren&rsquo;t set up on this copy of FlipDue yet.</p>
        )}

        {status === "signed-out" && (
          <div className="flex flex-col gap-4 py-6">
            <p className="text-sm leading-relaxed text-muted">
              Sign in to keep a private list that knows the time and syncs between your phone and laptop.
            </p>
            <GoogleButton />
          </div>
        )}

        {status === "loading" && (
          <ul className="flex flex-col gap-3 py-4" aria-busy>
            {[0, 1, 2].map((i) => (
              <li key={i} className="h-10 animate-pulse rounded-lg bg-tint/[0.03]" />
            ))}
          </ul>
        )}

        {status === "error" && (
          <p className="py-6 text-sm text-late">Couldn&rsquo;t load your to-dos. Check your connection.</p>
        )}

        {status === "ready" && now !== null && (
          <>
            <div className="border-b border-line pb-4">
              <TodoEditor
                initial={emptyForm(now)}
                resetTo={emptyForm(now)}
                submitLabel="Add"
                onSubmit={add}
              />
            </div>

            {open.length === 0 && (
              <p className="py-8 text-center text-sm text-faint">Nothing due. Enjoy it.</p>
            )}
            {/* Already in list order; labelled once there's more than one kind. */}
            {groupsOf(open).map(([group, items], _, all) => (
              <section key={group} aria-label={GROUP_LABEL[group]}>
                {all.length > 1 && (
                  <h3 className="pb-1 pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    {GROUP_LABEL[group]}
                  </h3>
                )}
                <ul className="divide-y divide-line">
                  {items.map((t) => (
                    <TodoItem key={t.id} todo={t} now={now} format={format} />
                  ))}
                </ul>
              </section>
            ))}

            {done.length > 0 && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowDone((s) => !s)}
                  aria-expanded={showDone}
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint hover:text-muted"
                >
                  {showDone ? "Hide" : "Show"} done ({done.length})
                </button>
                {showDone && (
                  <ul className="divide-y divide-line">
                    {done.map((t) => (
                      <TodoItem key={t.id} todo={t} now={now} format={format} />
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {nudge && (
        <TelegramConnect {...telegram} className="bg-bg/40 px-5 py-4" />
      )}
    </aside>
  );
}

/** Consecutive runs of the same group, keeping the list's order. */
function groupsOf(todos: Todo[]): [TodoGroup, Todo[]][] {
  const out: [TodoGroup, Todo[]][] = [];
  for (const t of todos) {
    const g = todoGroup(t);
    const last = out[out.length - 1];
    if (last && last[0] === g) last[1].push(t);
    else out.push([g, [t]]);
  }
  return out;
}
