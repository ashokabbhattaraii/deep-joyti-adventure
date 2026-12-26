import type { ReactNode } from "react";
import { cn } from "@repo/ui";

export type Fact = { label: string; value: ReactNode };

/** Label and value pairs. Facts without a value are left out. */
export function FactList({
  facts,
  className,
}: {
  facts: Fact[];
  className?: string;
}) {
  return (
    <dl className={cn("divide-y divide-line", className)}>
      {facts
        .filter(({ value }) => value)
        .map(({ label, value }) => (
          <div key={label} className="grid grid-cols-[2fr_3fr] gap-4 py-3">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
