import { useTranslations } from "next-intl";
import { Container, Section, SectionHeader } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { AltitudeSteps } from "@/components/destinations/altitude-steps";
import { routes } from "@/lib/routes";
import type { Destination } from "@/types/content";

export function Destinations({
  destinations,
}: {
  destinations: Destination[];
}) {
  const t = useTranslations("Home.destinations");

  return (
    <Section tone="muted">
      <Container>
        {/* On wide screens the tall columns climb up beside the heading. */}
        <div className="relative z-10 lg:w-[46%]">
          <SectionHeader title={t("title")} lead={t("lead")} />
          <LinkButton
            href={routes.destinations}
            variant="outline"
            className="mt-6"
          >
            {t("action")}
          </LinkButton>
        </div>
        <div className="mt-10 lg:-mt-40">
          <AltitudeSteps destinations={destinations} />
        </div>
      </Container>
    </Section>
  );
}
