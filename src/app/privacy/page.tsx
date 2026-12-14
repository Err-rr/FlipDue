import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What FlipDue stores about you, why, and how to remove it.",
};

const UPDATED = "13 December 2026";

const SECTIONS: { title: string; body: ReactNode }[] = [
  {
    title: "What FlipDue stores",
    body: (
      <ul>
        <li>
          <b>From Google sign-in:</b> your name, email address and profile picture. Nothing else from your Google
          account, and FlipDue never sees your Google password.
        </li>
        <li>
          <b>Your to-dos:</b> their titles, times, repeat rules and reminder settings, plus a record of which
          reminders were sent so none goes out twice.
        </li>
        <li>
          <b>Your time zone,</b> so reminder messages show your local time.
        </li>
        <li>
          <b>If you connect Telegram:</b> your Telegram chat number, so the bot knows where to send reminders,
          and the times you choose for daily or weekly summaries.
        </li>
        <li>
          <b>While a countdown or Pomodoro runs:</b> when it will end, so Telegram can tell you. It&rsquo;s deleted
          once the message is sent or you stop the timer.
        </li>
      </ul>
    ),
  },
  {
    title: "What stays on your device",
    body: (
      <p>
        Clock settings (theme, font, 12h/24h, seconds) and timer state are saved in your browser only. A sign-in
        cookie keeps you logged in. There are no ads, no analytics and no tracking cookies.
      </p>
    ),
  },
  {
    title: "Who handles it",
    body: (
      <ul>
        <li>
          <b>Supabase</b> runs the database and sign-in. Each person can only read and change their own rows.
        </li>
        <li>
          <b>Vercel</b> hosts the website.
        </li>
        <li>
          <b>Google</b> confirms who you are when you sign in.
        </li>
        <li>
          <b>Telegram</b> delivers reminder messages, only if you connect it.
        </li>
      </ul>
    ),
  },
  {
    title: "What FlipDue doesn't do",
    body: (
      <p>
        Your data is never sold, shared for advertising, or used for anything except running FlipDue for you.
      </p>
    ),
  },
  {
    title: "Removing your data",
    body: (
      <ul>
        <li>Delete any to-do from the list; its reminder records go with it.</li>
        <li>Disconnect Telegram from the account menu at any time.</li>
        <li>
          To delete your whole account, contact the owner at the support email shown on Google&rsquo;s sign-in
          screen. Everything linked to your account is removed.
        </li>
      </ul>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-6 pb-20 pt-10">
        <div className="flex flex-col gap-3">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Privacy</h1>
          <p className="max-w-lg text-sm leading-relaxed text-muted">
            FlipDue is a small, free project for a few friends. This page says plainly what it keeps and why.
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">Updated {UPDATED}</p>
        </div>

        {SECTIONS.map((s) => (
          <section key={s.title} className="flex flex-col gap-3 border-t border-line pt-8">
            <h2 className="text-base font-medium text-fg">{s.title}</h2>
            <div className="text-sm leading-relaxed text-muted [&_b]:font-medium [&_b]:text-fg [&_li]:pl-1 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
              {s.body}
            </div>
          </section>
        ))}

        <p className="border-t border-line pt-8 text-sm text-muted">
          <Link href="/" className="text-fg underline-offset-4 hover:underline">
            Back to FlipDue
          </Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
