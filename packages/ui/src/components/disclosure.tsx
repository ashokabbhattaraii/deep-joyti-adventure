import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/cn";

type DisclosureProps = {
  summary: ReactNode;
  children: ReactNode;
  open?: boolean;
  /** Disclosures sharing a name close each other, like an accordion. */
  name?: string;
  className?: string;
};

/** Native <details>, so it works before JavaScript loads. */
export function Disclosure({
  summary,
  children,
  open,
  name,
  className,
}: DisclosureProps) {
  return (
    <details
      open={open}
      name={name}
      className={cn("group border-b border-line", className)}
    >
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
        {summary}
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 text-accent-ink transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <div className="pb-6 text-ink-muted">{children}</div>
    </details>
  );
}
