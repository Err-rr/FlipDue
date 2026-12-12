"use client";

import { Check, Pencil, Repeat, Trash2 } from "lucide-react";
import { useState } from "react";
import { repeatLabel } from "@/lib/repeat";
import { formFromTodo } from "@/lib/todo-form";
import type { HourFormat } from "@/lib/time";
import { describeTime, relativeTo, todoState, type Todo, type TodoState } from "@/lib/todos";
import { TodoEditor } from "./todo-editor";
import { useTodos } from "./todos-provider";

const STATE_TEXT: Record<TodoState, string> = {
  done: "text-faint",
  overdue: "text-late",
  now: "text-accent",
  soon: "text-accent",
  later: "text-muted",
  anytime: "text-muted",
};

export function TodoItem({ todo, now, format }: { todo: Todo; now: number; format: HourFormat }) {
  const { toggleDone, remove, update } = useTodos();
  const [editing, setEditing] = useState(false);
  const state = todoState(todo, now);
  const when = describeTime(todo, now, format);
  const repeats = repeatLabel(todo);

  if (editing) {
    return (
      <li className="py-3">
        <TodoEditor
          initial={formFromTodo(todo, now)}
          submitLabel="Save"
          autoFocus
          onCancel={() => setEditing(false)}
          onSubmit={async (draft) => {
            const ok = await update(todo.id, draft);
            if (ok) setEditing(false);
            return ok;
          }}
        />
      </li>
    );
  }

  const done = state === "done";
  const notStarted = todo.time_mode === "window" && (state === "soon" || state === "later");
  const relative =
    state === "now"
      ? `ends ${relativeTo(todo.due_at!, now)}`
      : notStarted
        ? `starts ${relativeTo(todo.starts_at!, now)}`
        : state === "soon" || state === "later" || state === "overdue"
          ? relativeTo(todo.due_at!, now)
          : "";

  return (
    <li className="group flex items-start gap-3 py-3">
      <button
        type="button"
        onClick={() => toggleDone(todo)}
        aria-label={done ? `Mark "${todo.title}" not done` : `Mark "${todo.title}" done`}
        aria-pressed={done}
        className={`mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-colors ${
          done ? "border-muted bg-muted text-bg" : "border-line-strong hover:border-fg"
        }`}
      >
        {done && <Check size={12} strokeWidth={3} />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={`text-sm leading-snug ${done ? "text-faint line-through" : "text-fg"}`}>{todo.title}</p>
        {when && (
          <p className={`mt-1 font-mono text-[11px] ${STATE_TEXT[state]}`}>
            {when}
            {relative && !done && <span className="text-faint"> · {relative}</span>}
          </p>
        )}
        {repeats && (
          <p className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-faint">
            <Repeat aria-hidden size={10} strokeWidth={2} />
            {repeats}
          </p>
        )}
      </div>

      <div className="flex shrink-0 gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <button
          type="button"
          onClick={() => setEditing(true)}
          aria-label={`Edit "${todo.title}"`}
          className="flex size-7 items-center justify-center rounded-full text-faint hover:bg-white/[0.04] hover:text-fg"
        >
          <Pencil size={13} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={() => remove(todo.id)}
          aria-label={`Delete "${todo.title}"`}
          className="flex size-7 items-center justify-center rounded-full text-faint hover:bg-white/[0.04] hover:text-late"
        >
          <Trash2 size={13} strokeWidth={1.75} />
        </button>
      </div>
    </li>
  );
}
