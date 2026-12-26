import { useTranslations } from "next-intl";
import Link from "next/link";
import { routes } from "@/lib/routes";
import type { Destination } from "@/types/content";

/** Compares every destination. Rows stack into blocks on small screens. */
export function DestinationTable({
  destinations,
}: {
  destinations: Destination[];
}) {
  const t = useTranslations("Destinations");

  return (
    <ul className="divide-y divide-line border-y border-line">
      {destinations.map((destination) => (
        <li
          key={destination.slug}
          className="grid gap-x-10 gap-y-3 py-7 lg:grid-cols-[1fr_1.6fr_1.2fr]"
        >
          <div>
            <h2 className="font-display text-heading font-semibold">
              <Link
                href={routes.destination(destination.slug)}
                className="link-line underline-offset-4"
              >
                {destination.name}
              </Link>
            </h2>
            <p className="text-ink-muted">{destination.region}</p>
          </div>
          <p>{destination.summary}</p>
          <dl className="text-[0.9375rem]">
            <div>
              <dt className="inline text-ink-muted">{t("bestSeason")}: </dt>
              <dd className="inline font-semibold">{destination.bestSeason}</dd>
            </div>
            <div className="mt-1">
              <dt className="inline text-ink-muted">{t("gettingThere")}: </dt>
              <dd className="inline">{destination.gettingThere}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
