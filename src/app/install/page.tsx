import type { Metadata } from "next";
import Link from "next/link";
import { InstallGuide } from "@/components/install/install-guide";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

export const metadata: Metadata = {
  title: "Install",
  description: "Put FlipDue on your phone or laptop like an app.",
};

const AFTER = [
  { title: "Sign in with Google", body: "Your list is private and syncs between your devices." },
  { title: "Connect Telegram", body: "Tap your avatar, then Connect Telegram, then Start in the bot." },
  { title: "Add something due", body: "Pick “Before” or “Between”, choose when to be reminded, and you’re set." },
];

export default function InstallPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-14 px-6 pb-20 pt-10">
        <div className="flex flex-col gap-3">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Install FlipDue</h1>
          <p className="max-w-lg text-sm leading-relaxed text-muted">
            FlipDue is a website, so there&rsquo;s no app store. Add it to your home screen or dock and it opens
            like an app: full screen, its own icon, no browser bars.
          </p>
        </div>

        <InstallGuide />

        <section className="flex flex-col gap-5 border-t border-line pt-10">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">Then</h2>
          <ol className="grid gap-6 sm:grid-cols-3">
            {AFTER.map((a, i) => (
              <li key={a.title} className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] text-faint">0{i + 1}</span>
                <span className="text-sm text-fg">{a.title}</span>
                <span className="text-xs leading-relaxed text-muted">{a.body}</span>
              </li>
            ))}
          </ol>
          <Link
            href="/clock"
            className="mt-2 w-fit rounded-full border border-line px-4 py-2 text-sm text-fg transition-colors hover:border-line-strong"
          >
            Open the clock
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
