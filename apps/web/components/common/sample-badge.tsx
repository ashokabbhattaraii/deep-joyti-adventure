import { useTranslations } from "next-intl";
import { Badge } from "@repo/ui";

/** Marks placeholder records until an administrator confirms them. */
export function SampleBadge({ show }: { show: boolean }) {
  const t = useTranslations("Common");
  return show ? <Badge tone="notice">{t("sample")}</Badge> : null;
}
