import { useTranslations } from "next-intl";
import { Container, Section } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { routes } from "@/lib/routes";

export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <Section>
      <Container>
        <h1 className="font-display text-display font-medium">{t("title")}</h1>
        <p className="mt-5 max-w-xl text-lead text-ink-muted">{t("body")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href={routes.home}>{t("home")}</LinkButton>
          <LinkButton href={routes.nepalTours} variant="outline">
            {t("tours")}
          </LinkButton>
        </div>
      </Container>
    </Section>
  );
}
