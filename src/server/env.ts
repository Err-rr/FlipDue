import "server-only";

/** Server-only settings. Each is undefined until set in Vercel → Settings → Environment Variables. */
export const serverEnv = () => ({
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY,
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
  telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET,
  cronSecret: process.env.CRON_SECRET,
});
