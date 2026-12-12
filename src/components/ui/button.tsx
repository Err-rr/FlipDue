import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "ghost";
};

/** Pill button. Primary is the one action that matters on a screen; ghost is everything else. */
export function Button({ variant = "ghost", className = "", ...rest }: ButtonProps) {
  const look =
    variant === "primary"
      ? "bg-fg text-bg hover:bg-white"
      : "border border-line text-muted hover:border-line-strong hover:text-fg";
  return (
    <button
      type="button"
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-line-strong disabled:pointer-events-none disabled:opacity-35 ${look} ${className}`}
      {...rest}
    />
  );
}
