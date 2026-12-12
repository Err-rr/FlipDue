"use client";

import { useSearchParams } from "next/navigation";

export function LoginError() {
  const params = useSearchParams();
  if (!params.get("error")) return null;
  return (
    <p role="alert" className="text-sm text-accent">
      That sign-in didn&rsquo;t go through. Please try again.
    </p>
  );
}
