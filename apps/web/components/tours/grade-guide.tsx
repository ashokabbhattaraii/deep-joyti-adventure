import { useTranslations } from "next-intl";
import { Container, Heading, Section } from "@repo/ui";

export function GradeGuide() {
  const t = useTranslations("Tours");
  const common = useTranslations("Common.difficulty");
  const grades = [
    { name: common("easy"), body: t("gradeEasy") },
    { name: common("moderate"), body: t("gradeModerate") },
    { name: common("demanding"), body: t("gradeDemanding") },
  ];

  return (
    <Section tone="muted" space="md">
      <Container className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
        <Heading>{t("gradesTitle")}</Heading>
        <dl className="divide-y divide-line border-y border-line">
          {grades.map(({ name, body }) => (
            <div
              key={name}
              className="grid gap-1 py-5 sm:grid-cols-[10rem_1fr]"
            >
              <dt className="font-display text-heading font-semibold">
                {name}
              </dt>
              <dd className="text-ink-muted">{body}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
