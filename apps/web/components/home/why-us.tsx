import { useTranslations } from "next-intl";
import { Container, Heading, Section } from "@repo/ui";

export function WhyUs() {
  const t = useTranslations("Home.why");
  const reasons = [
    { title: t("oneTeamTitle"), body: t("oneTeamBody") },
    { title: t("peopleTitle"), body: t("peopleBody") },
    { title: t("rupeesTitle"), body: t("rupeesBody") },
    { title: t("localTitle"), body: t("localBody") },
  ];

  return (
    <Section>
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <Heading>{t("title")}</Heading>
        <dl className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {reasons.map(({ title, body }) => (
            <div
              key={title}
              className="relative pt-5 before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:scroll-draw-x before:bg-primary"
            >
              <dt className="font-display text-heading font-semibold">
                {title}
              </dt>
              <dd className="mt-2 text-ink-muted">{body}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
