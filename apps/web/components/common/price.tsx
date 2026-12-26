import { useLocale, useTranslations } from "next-intl";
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

  if (amount === null) {
    return (
      <p className={cn("font-semibold", className)}>{t("priceOnRequest")}</p>
    );
  }

  return (
    <p className={className}>
      <span className="text-sm opacity-75">{t("from")} </span>
      <span className="font-semibold whitespace-nowrap">
        {t("price", { amount: formatNumber(amount, locale) })}
      </span>
      <span className="text-sm opacity-75"> {t(unit)}</span>
    </p>
  );
}
