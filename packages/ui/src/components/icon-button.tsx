import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

type IconButtonProps = ComponentProps<"button"> & {
  /** Icons have no text, so screen readers need this. */
  label: string;
};

export function IconButton({
  label,
  className,
  children,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        "inline-grid size-11 shrink-0 place-items-center rounded-control transition-colors duration-200 hover:bg-current/10 disabled:opacity-40 [&_svg]:size-5",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
