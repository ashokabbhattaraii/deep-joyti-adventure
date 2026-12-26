import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Heading } from "./heading";

type SectionHeaderProps = {
  title: ReactNode;
  lead?: ReactNode;
  /** Optional link or button, placed beside the heading on wide screens. */
  action?: ReactNode;
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
};

export function SectionHeader({
  title,
  lead,
  action,
  as,
  id,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12",
        className,
      )}
    >
      <div className="max-w-3xl">
        <Heading as={as} id={id}>
          {title}
        </Heading>
        {lead && <p className="mt-4 max-w-2xl text-lead opacity-80">{lead}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
