import { dueOffsets, reminderButtons, reminderText, type ReminderTodo } from "@/lib/reminders";
import type { Telegram } from "./telegram";

export type Recipient = { chatId: number; timeZone: string };

/** What the job needs from the database. */
export type ReminderStore = {
  /** Open to-dos with a time, whose deadline is still ahead and within a day. */
  upcoming(nowIso: string, untilIso: string): Promise<ReminderTodo[]>;
  /** Open to-dos whose snooze has run out. */
  snoozed(nowIso: string): Promise<ReminderTodo[]>;
  /** Telegram chats for these users (users without one are left out). */
  recipients(userIds: string[]): Promise<Map<string, Recipient>>;
  /** Record reminders as sent; returns the keys this run won (others were sent already). */
  claim(rows: { todo_id: string; anchor_at: string; minutes_before: number }[]): Promise<Set<string>>;
  /** Clear a snooze if it is still due; false if another run got there first. */
  clearSnooze(todoId: string, nowIso: string): Promise<boolean>;
};

export const claimKey = (todoId: string, anchorAt: string, minutes: number) =>
  `${todoId}|${new Date(anchorAt).toISOString()}|${minutes}`;

/**
 * One run of the every-minute job: work out which reminders are due, claim
 * them (so overlapping runs never double-send), and message Telegram.
 */
export async function runReminders(store: ReminderStore, telegram: Telegram, now: number) {
  const nowIso = new Date(now).toISOString();
  const untilIso = new Date(now + 25 * 3_600_000).toISOString();
  const [upcoming, snoozed] = await Promise.all([store.upcoming(nowIso, untilIso), store.snoozed(nowIso)]);

  const due = upcoming
    .map((todo) => ({ todo, offsets: dueOffsets(todo, now) }))
    .filter((d) => d.offsets.length > 0);

  const userIds = [...new Set([...due.map((d) => d.todo.user_id), ...snoozed.map((t) => t.user_id)])];
  if (userIds.length === 0) return { sent: 0 };
  const recipients = await store.recipients(userIds);

  let sent = 0;

  // Regular reminders. Several offsets due at once (e.g. a to-do added late) send one message.
  const toClaim = due.flatMap(({ todo, offsets }) => {
    if (!recipients.has(todo.user_id)) return [];
    const anchor = todo.time_mode === "window" ? todo.starts_at! : todo.due_at!;
    return offsets.map((m) => ({ todo_id: todo.id, anchor_at: anchor, minutes_before: m }));
  });
  const won = toClaim.length ? await store.claim(toClaim) : new Set<string>();
  for (const { todo, offsets } of due) {
    const to = recipients.get(todo.user_id);
    const anchor = todo.time_mode === "window" ? todo.starts_at! : todo.due_at!;
    if (!to || !offsets.some((m) => won.has(claimKey(todo.id, anchor, m)))) continue;
    if (await telegram.send(to.chatId, reminderText(todo, now, to.timeZone), reminderButtons(todo.id))) sent++;
  }

  // Snoozed reminders.
  for (const todo of snoozed) {
    const to = recipients.get(todo.user_id);
    if (!to || !(await store.clearSnooze(todo.id, nowIso))) continue;
    if (await telegram.send(to.chatId, reminderText(todo, now, to.timeZone, "snooze"), reminderButtons(todo.id))) sent++;
  }

  return { sent };
}
