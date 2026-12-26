import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { ButtonStyleProps } from "@repo/ui";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { whatsappUrl } from "@/lib/contact";
import { LinkButton } from "./link-button";

type WhatsAppLinkProps = ButtonStyleProps & {
  /** Tour, vehicle or hotel name, placed inside the prefilled message. */
  subject?: string;
  className?: string;
  children?: ReactNode;
};

export function WhatsAppLink({
  subject,
  children,
  variant = "outline",
  ...props
}: WhatsAppLinkProps) {
  const t = useTranslations();
  const message = subject
    ? t("Whatsapp.subject", { subject })
    : t("Whatsapp.general");

  return (
    <LinkButton href={whatsappUrl(message)} variant={variant} {...props}>
      <WhatsAppIcon />
      {children ?? t("Common.askOnWhatsApp")}
    </LinkButton>
  );
}
