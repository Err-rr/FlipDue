import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export function SiteHeader() {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
      <Link href="/" aria-label="FlipDue home" className="text-[15px]">
        <Logo markClassName="size-7" />
      </Link>
      <nav className="flex items-center gap-6 text-sm text-muted">
        <Link href="/#how" className="hidden transition-colors hover:text-fg sm:inline">
          How it works
        </Link>
        <Link href="/install" className="hidden transition-colors hover:text-fg sm:inline">
          Install
        </Link>
        <Link href="/login" className="transition-colors hover:text-fg">
          Sign in
        </Link>
        <Link
          href="/clock"
          className="rounded-full border border-line px-4 py-1.5 text-fg transition-colors hover:border-line-strong"
        >
          Open clock
        </Link>
      </nav>
    </header>
  );
}
