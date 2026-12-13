import { useId } from "react";

/**
 * The FlipDue mark: a split-flap card showing an "F", with the hinge across
 * the middle and a small brass dot for "due". Same drawing as the app icon.
 */
export function LogoMark({ className = "size-6" }: { className?: string }) {
  const clip = useId();
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <clipPath id={clip}>
          <rect x="3" y="3" width="26" height="26" rx="6.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect x="3" y="3" width="26" height="13" fill="#232323" />
        <rect x="3" y="16" width="26" height="13" fill="#191919" />
        <path d="M11.5 8.5h9.5v2.9h-6.2v2.1h5.2v2.2h-5.2V24h-3.3z" fill="#ecece9" />
        <rect x="3" y="15.6" width="26" height="0.9" fill="#0a0a0a" />
      </g>
      <rect x="3.5" y="3.5" width="25" height="25" rx="6" fill="none" stroke="rgb(255 255 255 / 0.08)" />
      <circle cx="24.6" cy="7.6" r="1.3" fill="#c9b896" />
    </svg>
  );
}

/** Mark + wordmark, for navbars. */
export function Logo({
  className = "",
  markClassName = "size-6",
  textClassName = "",
}: {
  className?: string;
  markClassName?: string;
  /** e.g. hide the word on the smallest screens and keep just the mark. */
  textClassName?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 font-display font-semibold tracking-tight ${className}`}>
      <LogoMark className={markClassName} />
      <span className={textClassName}>FlipDue</span>
    </span>
  );
}
