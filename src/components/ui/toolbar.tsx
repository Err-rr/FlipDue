import type { ComponentProps, ReactNode } from "react";

/** The floating pill that holds the clock controls. */
export function Toolbar({ children, className = "", ...rest }: ComponentProps<"div">) {
  return (
    <div
      role="toolbar"
      className={`flex items-center gap-0.5 rounded-full sm:gap-1 border border-line bg-surface/85 p-1 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.8)] backdrop-blur-md ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function ToolbarDivider() {
  return <span aria-hidden className="mx-1 hidden h-5 w-px bg-line sm:block" />;
}

type ToolbarButtonProps = ComponentProps<"button"> & {
  active?: boolean;
  label: string;
  icon?: ReactNode;
};

/** Icon (and optional text) button. `label` is the accessible name and tooltip. */
export function ToolbarButton({
  active = false,
  label,
  icon,
  children,
  className = "",
  ...rest
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-2 rounded-full px-1.5 sm:h-9 sm:min-w-9 sm:px-2.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-line-strong disabled:cursor-not-allowed disabled:opacity-35 ${
        active ? "bg-tint/[0.08] text-fg" : "text-muted hover:bg-tint/[0.04] hover:text-fg"
      } ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
