import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "../lib/cn";

/** Shared by <Button> and link components, so links and buttons always match. */
export const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 rounded-control text-center font-semibold transition-[background-size,background-color,border-color,color,scale] duration-300 ease-out-soft active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 aria-busy:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary hover-fill text-on-primary [--fill:var(--primary-hover)]",
        accent:
          "bg-accent hover-fill text-on-accent [--fill:var(--accent-hover)]",
        outline:
          "border border-line-strong hover-fill text-ink [--fill:var(--accent-soft)] hover:border-primary-ink hover:text-primary-ink",
        glass:
          "border border-white/60 bg-black/15 hover-fill text-white backdrop-blur-sm [--fill:#fff] hover:text-(--brand-charcoal)",
        quiet: "text-primary-ink underline-offset-4 hover:underline",
      },
      size: {
        sm: "min-h-10 px-4 text-sm [&_svg]:size-4",
        md: "min-h-11 px-5 text-[0.9375rem] [&_svg]:size-4.5",
        lg: "min-h-13 px-7 text-base [&_svg]:size-5",
        inline: "min-h-11 text-[0.9375rem] [&_svg]:size-4.5",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

export type ButtonStyleProps = VariantProps<typeof buttonStyles>;

export type ButtonProps = ComponentProps<"button"> &
  ButtonStyleProps & { loading?: boolean };

export function Button({
  variant,
  size,
  block,
  loading = false,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      className={cn(buttonStyles({ variant, size, block }), className)}
      {...props}
    >
      {loading && <LoaderCircle aria-hidden className="animate-spin" />}
      {children}
    </button>
  );
}
