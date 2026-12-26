import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Photo } from "@/components/common/photo";
import Link from "next/link";
import { routes } from "@/lib/routes";
import type { Destination } from "@/types/content";

/**
 * Destinations as columns drawn to scale: each one is as tall as its altitude,
 * so the row climbs from the Terai plains to Everest Base Camp. `--sea-level`
 * is the height given to 0 m, which keeps the low places visible.
 */
export function AltitudeSteps({
  destinations,
}: {
  destinations: Destination[];
}) {
  const t = useTranslations("Common");
  const highest = Math.max(...destinations.map(({ altitude }) => altitude));

  return (
    <ul className="flex h-[24rem] snap-x items-end gap-2 overflow-x-auto overflow-y-hidden pb-2 [--sea-level:66%] scroll-scene sm:h-[38rem] sm:gap-3 sm:[--sea-level:44%]">
      {destinations.map(({ slug, name, altitude, photo }, order) => (
        <li
          key={slug}
          style={
            {
              "--climb": altitude / highest,
              "--order": order,
            } as CSSProperties
          }
          className="flex h-[calc(var(--sea-level)+var(--climb)*(100%-var(--sea-level)))] min-w-32 flex-1 scene-rise snap-start flex-col transition-[flex-grow] duration-500 ease-out-soft focus-within:grow-[1.7] hover:grow-[1.7]"
        >
          <p className="pb-2 text-sm font-semibold tabular-nums">
            {t("metres", { value: altitude })}
          </p>
          <Link
            href={routes.destination(slug)}
            className="group lamp-light relative block flex-1 overflow-hidden rounded-media text-white"
          >
            <Photo
              photo={photo}
              decorative
              sizes="(min-width: 1024px) 25vw, 40vw"
              className="photo-zoom"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/80 to-transparent"
            />
            <span className="absolute inset-x-0 bottom-0 p-3 font-display text-xl leading-tight font-semibold sm:p-4">
              {name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
