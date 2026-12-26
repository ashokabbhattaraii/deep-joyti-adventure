import { useTranslations } from "next-intl";
import { Container, Section, SectionHeader } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { TourCard } from "@/components/tours/tour-card";
import { TourGrid } from "@/components/tours/tour-grid";
import { routes } from "@/lib/routes";
import type { Tour } from "@/types/content";

export function PopularTours({ tours }: { tours: Tour[] }) {
  const t = useTranslations("Home.packages");
  const [lead, ...others] = tours;
  if (!lead) return null;

  return (
    <Section>
      <Container>
        <SectionHeader
          title={t("title")}
          lead={t("lead")}
          action={
            <LinkButton href={routes.nepalTours} variant="outline">
              {t("action")}
            </LinkButton>
          }
        />
        <TourCard tour={lead} layout="feature" className="mt-12 mb-6" />
        <TourGrid tours={others.slice(0, 3)} />
      </Container>
    </Section>
  );
}
