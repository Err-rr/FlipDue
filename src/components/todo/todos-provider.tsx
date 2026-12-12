"use client";

import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { getSupabase } from "@/lib/supabase/client";
import { sortTodos, type Todo, type TodoDraft } from "@/lib/todos";

const COLUMNS = "id,title,time_mode,starts_at,due_at,done_at,created_at,remind_minutes,repeat,repeat_weekdays";

type Status = "unconfigured" | "loading" | "signed-out" | "ready" | "error";

type TodosContextValue = {
  status: Status;
  todos: Todo[];
  add: (draft: TodoDraft) => Promise<boolean>;
  update: (id: string, patch: Partial<TodoDraft>) => Promise<boolean>;
  toggleDone: (todo: Todo) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const TodosContext = createContext<TodosContextValue | null>(null);

type Loaded = { owner: string; todos: Todo[]; failed: boolean };

/** Loads the signed-in person's to-dos, keeps them live across devices, and edits them. */
export function TodosProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const userId = auth.status === "signed-in" ? auth.user.id : null;
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const patchList = useCallback(
    (owner: string, fn: (list: Todo[]) => Todo[]) =>
      setLoaded((prev) => (prev && prev.owner === owner ? { ...prev, todos: fn(prev.todos) } : prev)),
    [],
  );

  const refetch = useCallback(async (owner: string) => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { data, error } = await supabase.from("todos").select(COLUMNS);
    setLoaded((prev) =>
      error
        ? { owner, todos: prev?.owner === owner ? prev.todos : [], failed: true }
        : { owner, todos: (data ?? []) as Todo[], failed: false },
    );
  }, []);

  // Reminders are written in the person's own time zone, so keep it current
  // (it also follows them when they travel).
  useEffect(() => {
    const supabase = getSupabase();
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!userId || !supabase || !zone) return;
    supabase.from("profiles").update({ time_zone: zone }).eq("id", userId).neq("time_zone", zone).then(() => {});
  }, [userId]);

  useEffect(() => {
    const supabase = getSupabase();
    if (!userId || !supabase) return;

    // refetch only sets state after the network round-trip, not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refetch(userId);

    // Inserts and updates arrive only for our own rows (row-level security).
    // Deletes carry just the id, so we drop whatever matches.
    const channel = supabase
      .channel(`todos-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "todos" }, (payload: RealtimePostgresChangesPayload<Todo>) => {
        if (payload.eventType === "DELETE") {
          const id = (payload.old as Partial<Todo>).id;
          patchList(userId, (list) => list.filter((t) => t.id !== id));
        } else {
          const row = payload.new;
          patchList(userId, (list) => [...list.filter((t) => t.id !== row.id), row]);
        }
      })
      .subscribe();

    // Realtime can miss events while a phone sleeps; catch up when we're back.
    const onVisible = () => document.visibilityState === "visible" && refetch(userId);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);

    return () => {
      supabase.removeChannel(channel);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
    };
  }, [userId, refetch, patchList]);

  const add = useCallback(
    async (draft: TodoDraft) => {
      const supabase = getSupabase();
      if (!supabase || !userId) return false;
      const { data, error } = await supabase.from("todos").insert(draft).select(COLUMNS).single();
      if (error || !data) return false;
      const row = data as Todo;
      patchList(userId, (list) => [...list.filter((t) => t.id !== row.id), row]);
      return true;
    },
    [userId, patchList],
  );

  const update = useCallback(
    async (id: string, patch: Partial<TodoDraft>) => {
      const supabase = getSupabase();
      if (!supabase || !userId) return false;
      const { data, error } = await supabase.from("todos").update(patch).eq("id", id).select(COLUMNS).single();
      if (error || !data) return false;
      const row = data as Todo;
      patchList(userId, (list) => list.map((t) => (t.id === row.id ? row : t)));
      return true;
    },
    [userId, patchList],
  );

  const toggleDone = useCallback(
    async (todo: Todo) => {
      const supabase = getSupabase();
      if (!supabase || !userId) return;
      const done_at = todo.done_at ? null : new Date().toISOString();
      patchList(userId, (list) => list.map((t) => (t.id === todo.id ? { ...t, done_at } : t)));
      const { error } = await supabase.from("todos").update({ done_at }).eq("id", todo.id);
      if (error) refetch(userId);
    },
    [userId, patchList, refetch],
  );

  const remove = useCallback(
    async (id: string) => {
      const supabase = getSupabase();
      if (!supabase || !userId) return;
      patchList(userId, (list) => list.filter((t) => t.id !== id));
      const { error } = await supabase.from("todos").delete().eq("id", id);
      if (error) refetch(userId);
    },
    [userId, patchList, refetch],
  );

  const value = useMemo<TodosContextValue>(() => {
    const mine = loaded && loaded.owner === userId ? loaded : null;
    const status: Status =
      auth.status === "unconfigured"
        ? "unconfigured"
        : auth.status === "signed-out"
          ? "signed-out"
          : auth.status === "loading" || !mine
            ? "loading"
            : mine.failed && mine.todos.length === 0
              ? "error"
              : "ready";
    return { status, todos: mine ? sortTodos(mine.todos) : [], add, update, toggleDone, remove };
  }, [auth.status, loaded, userId, add, update, toggleDone, remove]);

  return <TodosContext.Provider value={value}>{children}</TodosContext.Provider>;
}

export function useTodos() {
  const ctx = useContext(TodosContext);
  if (!ctx) throw new Error("useTodos must be used inside <TodosProvider>");
  return ctx;
}
