import { useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { routes } from "@/lib/routes";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const t = useTranslations("Common");
  const crumbs: Crumb[] = [{ label: t("home"), href: routes.home }, ...items];

  return (
    <nav aria-label={t("breadcrumb")}>
      <ol className="flex flex-wrap items-center gap-x-1.5 text-sm">
        {crumbs.map(({ label, href }) => (
          <li key={label} className="flex items-center gap-1.5">
            {href ? (
              <>
                <Link
                  href={href}
                  className="py-1 underline-offset-4 hover:underline"
                >
                  {label}
                </Link>
                <ChevronRight aria-hidden className="size-3.5 opacity-70" />
              </>
            ) : (
              <span aria-current="page">{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
