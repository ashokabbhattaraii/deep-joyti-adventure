import { useTranslations } from "next-intl";
import { Container, Heading } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import { WhatsAppLink } from "@/components/common/whatsapp-link";
import { routes } from "@/lib/routes";
import type { Photo as PhotoData } from "@/types/content";

type TripCtaProps = { photo: PhotoData; title?: string; lead?: string };

/** Full-width photo with one question. Reused at the end of other pages. */
export function TripCta({ photo, title, lead }: TripCtaProps) {
  const t = useTranslations("Home.cta");
  const common = useTranslations("Common");

  return (
    <section className="relative isolate overflow-clip bg-surface-strong py-28 text-white sm:py-40">
      <Photo
        photo={photo}
        decorative
        sizes="100vw"
        className="-z-20 scroll-drift"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
      <Container>
        <Heading className="max-w-3xl">{title ?? t("title")}</Heading>
        <p className="mt-4 max-w-xl text-lead">{lead ?? t("lead")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href={routes.plan} size="lg">
            {t("primary")}
          </LinkButton>
          <WhatsAppLink variant="glass" size="lg">
            {common("chatOnWhatsApp")}
          </WhatsAppLink>
        </div>
      </Container>
    </section>
  );
}
