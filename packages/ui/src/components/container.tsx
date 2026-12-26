import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

type ContainerProps = ComponentProps<"div"> & { width?: "wide" | "text" };

export function Container({
  width = "wide",
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 sm:px-8 lg:px-12",
        width === "wide" ? "max-w-360" : "max-w-4xl",
        className,
      )}
      {...props}
    />
  );
}
