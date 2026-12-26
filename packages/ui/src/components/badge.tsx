import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

const badgeStyles = cva(
  "inline-flex w-fit items-center gap-1.5 rounded-control px-2.5 py-1 text-xs leading-none font-semibold [&_svg]:size-3.5",
  {
    variants: {
      tone: {
        neutral: "bg-surface-muted text-ink-muted",
        accent: "bg-accent-soft text-accent-ink",
        notice: "bg-notice-soft text-notice",
        success: "bg-success-soft text-success",
        solid: "bg-accent text-on-accent",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

type BadgeProps = ComponentProps<"span"> & VariantProps<typeof badgeStyles>;

export function Badge({ tone, className, ...props }: BadgeProps) {
  return <span className={cn(badgeStyles({ tone }), className)} {...props} />;
}
