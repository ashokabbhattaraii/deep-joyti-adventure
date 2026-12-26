import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

const sectionStyles = cva("relative", {
  variants: {
    tone: {
      plain: "bg-surface text-ink",
      muted: "bg-surface-muted text-ink",
      strong: "bg-surface-strong text-on-strong",
    },
    space: {
      none: "",
      md: "py-14 sm:py-20",
      lg: "py-16 sm:py-24",
    },
  },
  defaultVariants: { tone: "plain", space: "lg" },
});

type SectionProps = ComponentProps<"section"> &
  VariantProps<typeof sectionStyles>;

export function Section({ tone, space, className, ...props }: SectionProps) {
  return (
    <section
      className={cn(sectionStyles({ tone, space }), className)}
      {...props}
    />
  );
}
