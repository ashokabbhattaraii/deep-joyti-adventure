import { useTranslations } from "next-intl";
import { Container } from "@repo/ui";
import { Mail, Phone } from "lucide-react";
import { SocialLinks } from "@/components/common/social-links";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { site } from "@/content/site";
import { emailUrl, phoneUrl, whatsappUrl } from "@/lib/contact";
import { KathmanduClock } from "./kathmandu-clock";

const linkStyles =
  "flex h-full items-center gap-2 underline-offset-4 hover:underline [&_svg]:size-3.5";

/** Slides out of view on scroll. See styles/header.css. */
export function ContactBar() {
  const t = useTranslations();

  return (
    <div
      role="group"
      aria-label={t("Nav.contactBar")}
      className="contact-bar border-b border-(--header-line) text-[0.8125rem]"
    >
      <Container className="flex h-full items-center justify-between gap-6">
        <div className="hidden sm:block">
          <KathmanduClock />
        </div>
        <div className="flex h-full flex-1 items-center justify-between gap-6 sm:flex-none">
          <a href={phoneUrl} className={linkStyles}>
            <Phone aria-hidden />
            {site.phone}
          </a>
          <a
            href={whatsappUrl(t("Whatsapp.general"))}
            target="_blank"
            rel="noopener noreferrer"
            className={linkStyles}
          >
            <WhatsAppIcon />
            {t("Common.whatsapp")}
          </a>
          <a href={emailUrl()} className={`${linkStyles} max-md:hidden`}>
            <Mail aria-hidden />
            {site.email}
          </a>
          <SocialLinks className="max-lg:hidden" />
        </div>
      </Container>
    </div>
  );
}
