"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Container, cn } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import { routes } from "@/lib/routes";
import type { Photo as PhotoData } from "@/types/content";

export type HeroSlide = { name: string; photo: PhotoData };

/** Later slides download only once the first one has had the network. */
const PRELOAD_DELAY = 3_000;

/**
 * Opens like a carved Newari window onto the first photo, then crossfades.
 * The progress bar under each place name is the timer: when its CSS animation
 * ends, the next slide shows.
 */
export function Hero({ slides }: { slides: HeroSlide[] }) {
  const t = useTranslations("Home.hero");
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState([0]);
  const next = (active + 1) % slides.length;

  function show(index: number) {
    setActive(index);
    setSeen((previous) => [...new Set([...previous, index])]);
  }

  useEffect(() => {
    const timer = setTimeout(
      () => setSeen((previous) => [...new Set([...previous, next])]),
      PRELOAD_DELAY,
    );
    return () => clearTimeout(timer);
  }, [next]);

  return (
    <section
      data-photo-hero
      className="relative isolate flex min-h-svh flex-col justify-end overflow-clip bg-surface-strong text-white"
    >
      <div className="absolute inset-0 -z-10 animate-window-open">
        <div className="absolute inset-0 scroll-recede">
          {slides.map(({ name, photo }, index) =>
            seen.includes(index) ? (
              <Photo
                key={name}
                photo={photo}
                sizes="100vw"
                preload={index === 0}
                decorative={index !== active}
                className={cn(
                  "transition-opacity duration-[1400ms]",
                  index === active ? "opacity-100" : "opacity-0",
                )}
              />
            ) : null,
          )}
        </div>
        <div aria-hidden className="absolute inset-0 photo-scrim" />
      </div>

      <Container className="animate-hero-text pt-36 pb-8 sm:pb-10">
        <h1 className="max-w-[16ch] font-display text-display font-medium">
          {t("title")}
        </h1>
        <p className="mt-5 max-w-xl text-lead">{t("lead")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href={routes.nepalTours} size="lg">
            {t("primary")}
          </LinkButton>
          <LinkButton href={routes.plan} size="lg" variant="glass">
            {t("secondary")}
          </LinkButton>
        </div>

        <ul
          aria-label={t("slides")}
          className="mt-12 grid auto-cols-fr grid-flow-col gap-2 sm:mt-16 sm:gap-5"
        >
          {slides.map(({ name }, index) => (
            <li key={name}>
              <button
                type="button"
                aria-label={t("showSlide", { name })}
                aria-current={index === active}
                onClick={() => show(index)}
                className="group flex min-h-11 w-full flex-col justify-end gap-3 text-left text-sm"
              >
                <span
                  className={cn(
                    "transition-opacity max-lg:sr-only",
                    index === active
                      ? "font-semibold"
                      : "opacity-75 group-hover:opacity-100",
                  )}
                >
                  {name}
                </span>
                <span className="relative block h-0.5 w-full overflow-hidden bg-white/35">
                  {index === active && (
                    <span
                      onAnimationEnd={() => show(next)}
                      className="absolute inset-0 origin-left animate-slide-timer bg-primary"
                    />
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p aria-hidden className="mt-3 text-sm font-semibold lg:hidden">
          {slides[active]?.name}
        </p>
      </Container>
    </section>
  );
}
