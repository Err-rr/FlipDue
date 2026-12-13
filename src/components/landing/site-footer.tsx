import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-6">
      <div className="flex flex-col gap-2 border-t border-line py-10 text-xs text-faint sm:flex-row sm:justify-between">
        <Logo className="text-muted" markClassName="size-5" />
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/install" className="transition-colors hover:text-muted">
            Install on your phone
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-muted">
            Privacy
          </Link>
          <span>A flip clock for what&rsquo;s due. Free, and built for a few friends.</span>
        </span>
      </div>
    </footer>
  );
}
