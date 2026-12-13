import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GoogleButton } from "@/components/auth/google-button";
import { Logo } from "@/components/brand/logo";
import { LoginError } from "@/components/auth/login-error";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center px-6">
      <div className="flex w-full max-w-sm flex-col items-center gap-6 text-center">
        <Link href="/" aria-label="FlipDue home" className="text-lg">
          <Logo markClassName="size-8" />
        </Link>
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="text-sm leading-relaxed text-muted">
            Your to-dos stay private to you and sync between your phone and laptop.
          </p>
        </div>
        <Suspense>
          <LoginError />
        </Suspense>
        <GoogleButton className="w-full" />
        <Link href="/clock" className="text-sm text-muted transition-colors hover:text-fg">
          Just use the clock
        </Link>
      </div>
    </main>
  );
}
