import { Check, Minus } from "lucide-react";
import { cn } from "@repo/ui";

type CheckListProps = {
  items: string[];
  /** `excluded` swaps the tick for a dash. */
  kind?: "included" | "excluded";
  className?: string;
};

export function CheckList({
  items,
  kind = "included",
  className,
}: CheckListProps) {
  const Icon = kind === "included" ? Check : Minus;

  return (
    <ul className={cn("space-y-2.5", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Icon
            aria-hidden
            className={cn(
              "mt-1 size-4.5 shrink-0",
              kind === "included" ? "text-accent-ink" : "text-ink-muted",
            )}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
