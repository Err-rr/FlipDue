import Link from "next/link";
import { FlipClock } from "@/components/flip/flip-clock";
import { DueChip } from "./due-chip";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Backdrop: faint hairline grid that fades out, plus a soft pool of light behind the clock. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(to_right,rgb(255_255_255/0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.035)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_45%,black,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[58%] -z-10 h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(236_236_234/0.06),transparent)]"
      />

      <div className="mx-auto flex max-w-6xl flex-col items-center px-6 pb-24 pt-16 text-center sm:pt-24">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
          Flip clock · To-dos · Reminders
        </p>
        <h1 className="mt-6 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance">
          Time, and what&rsquo;s due by it.
        </h1>
        <p className="mt-6 max-w-xl text-balance text-base leading-relaxed text-muted sm:text-lg">
          A flip clock that can sit on top of everything you&rsquo;re doing, next to a to-do list
          that knows the time. Give a task a deadline and get a nudge on Telegram before it&rsquo;s
          late.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/clock"
            className="inline-flex h-11 items-center rounded-full bg-fg px-6 text-sm font-medium text-bg transition-colors hover:bg-white"
          >
            Open the clock
          </Link>
          <a
            href="#how"
            className="inline-flex h-11 items-center rounded-full border border-line px-6 text-sm text-muted transition-colors hover:border-line-strong hover:text-fg"
          >
            How it works
          </a>
        </div>

        <div className="mt-20 flex w-full flex-col items-center gap-6">
          <FlipClock format="24h" showSeconds cardWidth="min(26vw, 210px)" />
          <DueChip />
        </div>
      </div>
    </section>
  );
}
