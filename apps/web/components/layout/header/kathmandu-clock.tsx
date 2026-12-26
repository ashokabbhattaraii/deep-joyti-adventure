"use client";

import { useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Clock } from "lucide-react";
import { formatNepalTime } from "@/lib/format";

const currentMinute = () => Math.floor(Date.now() / 60_000);

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 5_000);
  return () => clearInterval(timer);
}

/** Nepal is UTC+5:45, so visitors abroad can see if it is a good time to call. */
export function KathmanduClock() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);

  const time = minute === null ? "" : formatNepalTime(minute * 60_000, locale);

  return (
    <p className="flex items-center gap-2">
      <Clock aria-hidden className="size-3.5" />
      <span className="tabular-nums">{t("kathmanduTime", { time })}</span>
    </p>
  );
}
