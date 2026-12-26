import { useLocale, useTranslations } from "next-intl";
import { Container, Heading, Section } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { formatNumber } from "@/lib/format";
import { routes } from "@/lib/routes";

export function CustomTour() {
  const t = useTranslations("Home.custom");
  const locale = useLocale();
  const steps = [
    { title: t("step1Title"), body: t("step1Body") },
    { title: t("step2Title"), body: t("step2Body") },
    { title: t("step3Title"), body: t("step3Body") },
  ];

  return (
    <Section tone="muted">
      <Container>
        <Heading className="max-w-3xl">{t("title")}</Heading>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
          {steps.map(({ title, body }, index) => (
            <li
              key={title}
              className="relative max-md:pl-16 md:pr-10 md:not-last:before:absolute md:not-last:before:top-6 md:not-last:before:right-4 md:not-last:before:left-16 md:not-last:before:h-px md:not-last:before:scroll-draw-x md:not-last:before:bg-primary"
            >
              <span
                aria-hidden
                className="grid size-12 place-items-center rounded-full bg-primary font-display text-xl font-semibold text-on-primary max-md:absolute max-md:top-0 max-md:left-0"
              >
                {formatNumber(index + 1, locale)}
              </span>
              <h3 className="font-display text-heading font-semibold md:mt-6">
                {title}
              </h3>
              <p className="mt-2 max-w-sm text-ink-muted">{body}</p>
            </li>
          ))}
        </ol>
        <LinkButton href={routes.plan} size="lg" className="mt-12">
          {t("action")}
        </LinkButton>
      </Container>
    </Section>
  );
}
