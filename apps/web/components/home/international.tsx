import { Fragment } from "react";
import { useTranslations } from "next-intl";
import { Container, Section, SectionHeader } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import Link from "next/link";
import { routes } from "@/lib/routes";
import type { Tour } from "@/types/content";

/** One large sentence whose country names, each with a photo, are the links. */
export function International({ tours }: { tours: Tour[] }) {
  const t = useTranslations("Home.international");

  return (
    <Section tone="strong" className="overflow-x-clip">
      <Container>
        <SectionHeader
          title={t("title")}
          lead={t("lead")}
          action={
            <LinkButton href={routes.internationalTours} variant="glass">
              {t("action")}
            </LinkButton>
          }
        />
        <p className="mt-14 font-display text-title leading-[1.7]! font-medium sm:text-[clamp(2.75rem,5.4vw,5rem)]">
          <span className="text-on-strong-muted">{t("intro")}</span>{" "}
          {tours.map(({ slug, place, photo }, index) => (
            <Fragment key={slug}>
              <Link
                href={routes.tour(slug)}
                className="group inline-block scroll-arrive whitespace-nowrap decoration-primary decoration-3 underline-offset-8 [--from:4rem] hover:underline"
              >
                <span className="relative mr-[0.2em] inline-block h-[0.85em] w-[1.5em] overflow-clip rounded-media align-[-0.08em]">
                  <Photo
                    photo={photo}
                    decorative
                    sizes="180px"
                    className="photo-zoom"
                  />
                </span>
                {place}
              </Link>
              {index < tours.length - 1 && ", "}
            </Fragment>
          ))}
        </p>
      </Container>
    </Section>
  );
}
