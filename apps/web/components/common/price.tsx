import { useLocale, useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";
import { cn } from "@repo/ui";
import { formatNumber } from "@/lib/format";

type PriceProps = {
  amount: number | null;
  unit: "perPerson" | "perDay" | "perNight";
  className?: string;
};

export function Price({ amount, unit, className }: PriceProps) {
  const t = useTranslations("Common");
  const locale = useLocale();

  if (amount === null || amount <= 0) {
    return (
      <p
        className={cn(
          "inline-flex items-center gap-1.5 text-sm font-semibold text-primary-ink",
          className,
        )}
      >
        <MessageCircle className="size-4 shrink-0" aria-hidden />
        <span>{t("priceOnRequest")}</span>
      </p>
    );
  }

  return (
    <p className={className}>
      <span className="text-sm opacity-75">{t("from")} </span>
      <span className="font-semibold whitespace-nowrap tabular-nums">
        {t("price", { amount: formatNumber(amount, locale) })}
      </span>
      <span className="text-sm opacity-75"> {t(unit)}</span>
    </p>
  );
}
