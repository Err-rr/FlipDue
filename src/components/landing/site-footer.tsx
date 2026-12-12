export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-6">
      <div className="flex flex-col gap-2 border-t border-line py-10 text-xs text-faint sm:flex-row sm:justify-between">
        <span className="font-display font-semibold tracking-tight text-muted">FlipDue</span>
        <span>A flip clock for what&rsquo;s due. Free, and built for a few friends.</span>
      </div>
    </footer>
  );
}
