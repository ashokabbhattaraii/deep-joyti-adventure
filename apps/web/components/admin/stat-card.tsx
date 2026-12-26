import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@repo/ui";

type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  href?: string;
  tone?: "default" | "primary" | "success" | "warning";
};

const iconToneStyles: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-surface-muted text-ink-muted",
  primary: "bg-accent-soft text-primary-ink",
  success: "bg-success-soft text-success",
  warning: "bg-accent-soft text-accent-ink",
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  tone = "default",
}: StatCardProps) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-ink-muted uppercase">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink tabular-nums">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-control transition-transform duration-200 group-hover:scale-105",
            iconToneStyles[tone],
          )}
        >
          <Icon className="size-5" aria-hidden />
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-ink-muted">
        <span className="truncate">{hint ?? "\u00A0"}</span>
        {href && (
          <ArrowUpRight
            className="size-3.5 shrink-0 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-ink group-hover:opacity-100"
            aria-hidden
          />
        )}
      </div>
    </>
  );

  const sharedClassName = cn(
    "group block rounded-panel border border-line bg-surface-raised p-5 transition-all duration-200",
    href &&
      "hover:border-primary/50 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-focus",
  );

  if (href) {
    return (
      <Link href={href} className={sharedClassName}>
        {content}
      </Link>
    );
  }

  return <div className={sharedClassName}>{content}</div>;
}
