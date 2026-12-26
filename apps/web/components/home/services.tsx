"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Container, Section, SectionHeader, cn } from "@repo/ui";
import { ArrowUpRight } from "lucide-react";
import { Photo } from "@/components/common/photo";
import Link from "next/link";
import type { Photo as PhotoData } from "@/types/content";

export type Service = {
  key:
    | "nepalTours"
    | "trekking"
    | "sightseeing"
    | "activities"
    | "vehicles"
    | "transfers"
    | "hotels"
    | "internationalTours"
    | "corporate";
  href: string;
  photo: PhotoData;
};

/** An index of services. Pointing at a line shows its photo beside the list. */
export function Services({ services }: { services: Service[] }) {
  const t = useTranslations("Home.services");
  const nav = useTranslations("Nav");
  const [active, setActive] = useState(0);

  return (
    <Section tone="muted">
      <Container>
        <SectionHeader title={t("title")} lead={t("lead")} />
        <div className="mt-12 grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <ul className="border-t border-line dim-siblings">
            {services.map(({ key, href }, index) => (
              <li key={key} className="border-b border-line">
                <Link
                  href={href}
                  onPointerEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  className="group grid items-baseline gap-x-6 gap-y-0.5 py-4 pr-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
                >
                  <span className="relative font-display text-heading font-semibold transition-[color,translate] duration-300 ease-out-soft group-hover:translate-x-2 group-hover:text-primary-ink">
                    {nav(key)}
                  </span>
                  <span className="relative text-ink-muted">
                    {t(key)}
                    <ArrowUpRight
                      aria-hidden
                      className="absolute top-1/2 -right-9 size-5 -translate-y-1/2 text-accent-ink transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-[60%]"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div
            aria-hidden
            className="lamp-light relative min-h-80 overflow-clip rounded-media max-lg:hidden"
          >
            {services.map(({ key, photo }, index) => (
              <Photo
                key={key}
                photo={photo}
                sizes="(min-width: 1024px) 38vw, 1px"
                decorative
                className={cn(
                  "transition-[opacity,scale] duration-700 ease-out-soft",
                  index === active ? "opacity-100" : "scale-110 opacity-0",
                )}
              />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
