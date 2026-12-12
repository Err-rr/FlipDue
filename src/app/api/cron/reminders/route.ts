import { serverEnv } from "@/server/env";
import { runReminders } from "@/server/reminder-job";
import { secretMatches } from "@/server/secrets";
import { adminClient, reminderStore } from "@/server/stores";
import { telegramClient } from "@/server/telegram";

/**
 * Called every minute by Supabase (pg_cron + pg_net) with
 * "Authorization: Bearer <CRON_SECRET>". Sends any reminders that are due.
 */
async function handle(request: Request) {
  const env = serverEnv();
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!secretMatches(bearer, env.cronSecret)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!env.supabaseUrl || !env.supabaseSecretKey || !env.telegramBotToken) {
    return Response.json({ error: "not configured" }, { status: 503 });
  }

  try {
    const result = await runReminders(
      reminderStore(adminClient(env.supabaseUrl, env.supabaseSecretKey)),
      telegramClient(env.telegramBotToken),
      Date.now(),
    );
    return Response.json(result);
  } catch (error) {
    console.error("reminder job failed", error);
    return Response.json({ error: "failed" }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
