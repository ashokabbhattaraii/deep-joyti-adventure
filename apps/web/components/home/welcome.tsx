import { useTranslations } from "next-intl";
import { Container, Heading, Section } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { WindowPhoto } from "@/components/common/window-photo";
import { routes } from "@/lib/routes";
import type { Photo } from "@/types/content";

export function Welcome({ photo }: { photo: Photo }) {
  const t = useTranslations("Home.welcome");

  return (
    <Section>
      <Container className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div className="max-w-xl">
          <Heading>{t("title")}</Heading>
          <p className="mt-6 text-lead">{t("body1")}</p>
          <p className="mt-4 text-ink-muted">{t("body2")}</p>
          <LinkButton href={routes.about} variant="outline" className="mt-8">
            {t("action")}
          </LinkButton>
        </div>
        <WindowPhoto
          photo={photo}
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="aspect-[4/5] max-lg:order-first max-lg:aspect-square"
        />
      </Container>
    </Section>
  );
}
