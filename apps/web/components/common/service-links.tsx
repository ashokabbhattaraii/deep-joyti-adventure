import { useTranslations } from "next-intl";
import { cn } from "@repo/ui";
import Link from "next/link";
import { routes } from "@/lib/routes";

const services = [
  ["nepalTours", routes.nepalTours],
  ["internationalTours", routes.internationalTours],
  ["trekking", routes.trekking],
  ["sightseeing", routes.sightseeing],
  ["corporate", routes.corporate],
  ["activities", routes.activities],
  ["vehicles", routes.vehicles],
  ["transfers", routes.transfers],
  ["hotels", routes.hotels],
] as const;

export function ServiceLinks({ className }: { className?: string }) {
  const t = useTranslations("Nav");

  return (
    <ul className={cn("grid gap-x-8 sm:grid-cols-2", className)}>
      {services.map(([key, href]) => (
        <li key={key} className="border-b border-line">
          <Link
            href={href}
            className="flex min-h-13 items-center font-semibold hover:text-primary-ink"
          >
            {t(key)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
