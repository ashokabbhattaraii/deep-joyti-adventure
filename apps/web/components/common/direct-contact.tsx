import { useTranslations } from "next-intl";
import { Phone } from "lucide-react";
import { site } from "@/content/site";
import { phoneUrl } from "@/lib/contact";
import { LinkButton } from "./link-button";
import { WhatsAppLink } from "./whatsapp-link";

/** WhatsApp and phone, for people who would rather not fill in a form. */
export function DirectContact({ subject }: { subject?: string }) {
  const t = useTranslations("Common");

  return (
    <div className="flex flex-wrap gap-3">
      <WhatsAppLink subject={subject}>{t("chatOnWhatsApp")}</WhatsAppLink>
      <LinkButton href={phoneUrl} variant="outline">
        <Phone aria-hidden />
        {site.phone}
      </LinkButton>
    </div>
  );
}
