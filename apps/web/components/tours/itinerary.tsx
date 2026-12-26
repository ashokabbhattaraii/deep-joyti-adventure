import { useLocale, useTranslations } from "next-intl";
import { localizeDigits } from "@/lib/format";
import type { ItineraryDay } from "@/types/content";

export function Itinerary({ days }: { days: ItineraryDay[] }) {
  const t = useTranslations("Tour");
  const common = useTranslations("Common");
  const locale = useLocale();

  return (
    <ol className="relative before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:bg-line-strong">
      {days.map(({ day, title, detail, altitude }) => (
        <li
          key={day}
          className="relative pb-7 pl-7 before:absolute before:top-1.5 before:-left-[0.4375rem] before:size-4 before:rounded-full before:border-3 before:border-surface before:bg-primary after:absolute after:top-3 after:-bottom-3 after:left-0 after:w-0.5 after:scroll-draw-y after:bg-primary last:pb-0 last:after:hidden"
        >
          <p className="text-sm text-ink-muted">
            {t("day", { day: localizeDigits(day, locale) })}
            {altitude !== undefined &&
              `, ${common("metres", { value: altitude })}`}
          </p>
          <h3 className="text-lg font-semibold">{title}</h3>
          {detail && <p className="mt-1 text-ink-muted">{detail}</p>}
        </li>
      ))}
    </ol>
  );
}
