type Spec = { label: string; detail: string; soon?: boolean };

const GROUPS: { title: string; specs: Spec[] }[] = [
  {
    title: "Clock",
    specs: [
      { label: "12 or 24 hours", detail: "With or without seconds" },
      { label: "Full screen", detail: "Controls fade away when you stop moving" },
      { label: "Compact overlay", detail: "Always on top, in Chrome and Edge" },
      { label: "Stays awake", detail: "Your phone won't dim while it's on the desk" },
      { label: "Your look", detail: "Six themes and six fonts, date on the cards, turn it 90°" },
    ],
  },
  {
    title: "Timers",
    specs: [
      { label: "Countdown", detail: "Presets or any length you type" },
      { label: "Stopwatch", detail: "With laps" },
      { label: "Pomodoro", detail: "25 / 5, with a long break every fourth round" },
    ],
  },
  {
    title: "To-dos",
    specs: [
      { label: "Deadlines and time windows", detail: "Before 14:00, or 18:00 to 19:00" },
      { label: "Repeats", detail: "Daily, weekly, monthly or yearly" },
      { label: "Telegram reminders", detail: "Minutes before it's due, with Done and Snooze" },
      { label: "Phone and laptop", detail: "Sign in with Google, synced everywhere" },
    ],
  },
];

export function SpecList() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-28">
      <div className="grid gap-12 md:grid-cols-3">
        {GROUPS.map((group) => (
          <div key={group.title}>
            <h2 className="border-b border-line pb-3 font-display text-sm font-semibold tracking-tight">
              {group.title}
            </h2>
            <ul className="divide-y divide-line">
              {group.specs.map((spec) => (
                <li key={spec.label} className="flex flex-col gap-1 py-4">
                  <span className="flex items-center gap-2 text-sm text-fg">
                    {spec.label}
                    {spec.soon && (
                      <span className="rounded-full border border-line px-2 py-px font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                        Soon
                      </span>
                    )}
                  </span>
                  <span className="text-sm text-muted">{spec.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
