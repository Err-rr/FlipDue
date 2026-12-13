import { Send } from "lucide-react";
import Link from "next/link";
import { FlipClock } from "@/components/flip/flip-clock";
import { DueChip } from "./due-chip";

/** A sample Telegram reminder, drawn as it looks in the chat. */
function ReminderPreview() {
  return (
    <div className="w-[284px] rounded-2xl border border-line bg-[#141414]/95 p-3.5 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9)] backdrop-blur">
      <div className="flex items-center gap-2 text-[11px] text-faint">
        <span className="flex size-5 items-center justify-center rounded-full bg-tint/[0.06]">
          <Send aria-hidden size={10} className="text-muted" />
        </span>
        FlipDue bot · now
      </div>
      <p className="mt-2.5 text-[13px] leading-snug text-fg">
        ⏰ <span className="font-semibold">Send Loom to Sud</span>
      </p>
      <p className="mt-0.5 font-mono text-[10.5px] tracking-tight text-muted">in 10 min · before 20:00 · ↻ every Thu</p>
      <div className="mt-3 grid grid-cols-2 gap-1.5">
        <span className="rounded-lg bg-tint/[0.05] py-1.5 text-center text-[11px] text-muted">✅ Done</span>
        <span className="rounded-lg bg-tint/[0.05] py-1.5 text-center text-[11px] text-muted">💤 Snooze 10m</span>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Backdrop: a faint hairline grid that fades out towards the edges. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(to_right,rgb(255_255_255/0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.035)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_60%_45%,black,transparent)]"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 pb-12 pt-12 sm:pb-36 sm:pt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12 lg:pb-32">
        {/* Words */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            Flip clock · To-dos · Reminders
          </p>
          <h1 className="mt-6 font-display text-[clamp(2.5rem,5.4vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance">
            Time, and what&rsquo;s due by it.
          </h1>
          <p className="mt-6 max-w-md text-balance text-base leading-relaxed text-muted sm:text-lg lg:text-pretty">
            A flip clock that can sit on top of everything you&rsquo;re doing, next to a to-do list that
            knows the time. Give a task a deadline and get a nudge on Telegram before it&rsquo;s late.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Link
              href="/clock"
              className="inline-flex h-11 items-center rounded-full bg-fg px-6 text-sm font-medium text-bg transition-colors hover:bg-tint"
            >
              Open the clock
            </Link>
            <Link
              href="/install"
              className="inline-flex h-11 items-center rounded-full border border-line px-6 text-sm text-muted transition-colors hover:border-line-strong hover:text-fg"
            >
              Install on your phone
            </Link>
          </div>
        </div>

        {/* The clock, on a quiet desk display */}
        <div className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(236_236_234/0.06),transparent)]"
          />
          <div className="@container rounded-[28px] border border-line bg-gradient-to-b from-white/[0.035] to-transparent p-[6%] shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]">
            <FlipClock format="24h" showSeconds cardWidth="27cqw" />
            <div className="mt-[7%] flex justify-center sm:justify-start sm:pl-[3%]">
              <DueChip />
            </div>
          </div>
          <div className="absolute right-3 top-full hidden -translate-y-5 sm:block lg:right-0 xl:-right-6">
            <ReminderPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
