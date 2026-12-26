import { cn } from "@repo/ui";

export type StatusTone = "neutral" | "success" | "warning" | "info" | "danger";

const toneStyles: Record<StatusTone, string> = {
  neutral: "border-line bg-surface-muted text-ink-muted",
  success: "border-success/25 bg-success-soft text-success",
  warning: "border-accent-ink/25 bg-accent-soft text-accent-ink",
  info: "border-notice/25 bg-notice-soft text-notice",
  danger: "border-danger/25 bg-danger-soft text-danger",
};

const dotStyles: Record<StatusTone, string> = {
  neutral: "bg-ink-muted",
  success: "bg-success",
  warning: "bg-accent-ink",
  info: "bg-notice",
  danger: "bg-danger",
};

export function StatusBadge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: string;
  tone?: StatusTone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        toneStyles[tone],
        className,
      )}
    >
      {dot && (
        <span
          className={cn("size-1.5 shrink-0 rounded-full", dotStyles[tone])}
          aria-hidden
        />
      )}
      {children}
    </span>
  );
}
