import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";

type HeadingProps = ComponentProps<"h2"> & {
  as?: "h1" | "h2" | "h3";
  children: ReactNode;
};

/** Section title. Lights up from left to right as it scrolls into view. */
export function Heading({
  as: Tag = "h2",
  className,
  children,
  ...props
}: HeadingProps) {
  return (
    <Tag
      className={cn("font-display text-title font-medium", className)}
      {...props}
    >
      <span className="scroll-light">{children}</span>
    </Tag>
  );
}
