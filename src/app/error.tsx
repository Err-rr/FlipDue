"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center px-6">
      <div className="flex w-full max-w-sm flex-col items-center gap-6 text-center">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Something went wrong</h1>
          <p className="text-sm leading-relaxed text-muted">
            The page hit an error. Your to-dos are safe; they live on the server, not in this tab.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-white"
          >
            Try again
          </button>
          <Link href="/" className="text-sm text-muted transition-colors hover:text-fg">
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
