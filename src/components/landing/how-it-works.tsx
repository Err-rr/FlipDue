const STEPS = [
  {
    n: "01",
    title: "Keep time",
    body: "A full-screen flip clock in 12 or 24 hours, or a small one that floats above your other windows while you work.",
  },
  {
    n: "02",
    title: "Tie tasks to it",
    body: "“Before 14:00”, “between 18:00 and 19:00”, or every Thursday at 20:00. A task can also have no time at all.",
  },
  {
    n: "03",
    title: "Get nudged",
    body: "A Telegram message a few minutes before something is due, with Done and Snooze buttons right in the chat.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-24">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">How it works</h2>
      <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
        {STEPS.map((step) => (
          <li key={step.n} className="flex flex-col gap-4 bg-bg p-8">
            <span className="font-mono text-xs text-faint">{step.n}</span>
            <h3 className="font-display text-xl font-semibold tracking-tight">{step.title}</h3>
            <p className="text-sm leading-relaxed text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
