import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center px-6">
      <div className="flex w-full max-w-sm flex-col items-center gap-6 text-center">
        <p className="font-display text-6xl font-semibold tracking-tight text-faint tabular-nums">404</p>
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Nothing here</h1>
          <p className="text-sm leading-relaxed text-muted">That page doesn&rsquo;t exist. The clock does, though.</p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/clock"
            className="rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-white"
          >
            Open the clock
          </Link>
          <Link href="/" className="text-sm text-muted transition-colors hover:text-fg">
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
