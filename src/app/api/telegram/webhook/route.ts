import { serverEnv } from "@/server/env";
import { readJsonLimited } from "@/server/read-json";
import { secretMatches } from "@/server/secrets";
import { adminClient, botStore } from "@/server/stores";
import { telegramClient } from "@/server/telegram";
import { handleUpdate, type Update } from "@/server/telegram-bot";

/** Telegram posts every message and button press for the bot here. */
export async function POST(request: Request) {
  const env = serverEnv();
  if (!secretMatches(request.headers.get("x-telegram-bot-api-secret-token"), env.telegramWebhookSecret)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!env.supabaseUrl || !env.supabaseSecretKey || !env.telegramBotToken) {
    return Response.json({ error: "not configured" }, { status: 503 });
  }

  const update = await readJsonLimited<Update>(request);
  if (!update) return Response.json({ error: "bad request" }, { status: 400 });

  try {
    await handleUpdate(
      update,
      botStore(adminClient(env.supabaseUrl, env.supabaseSecretKey)),
      telegramClient(env.telegramBotToken),
      Date.now(),
    );
  } catch (error) {
    // Still answer 200: Telegram would otherwise retry the same update forever.
    console.error("telegram update failed", error);
  }
  return Response.json({ ok: true });
}
