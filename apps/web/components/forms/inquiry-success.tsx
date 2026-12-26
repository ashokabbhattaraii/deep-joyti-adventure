"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@repo/ui";
import { CircleCheck, Mail, Send } from "lucide-react";
import { LinkButton } from "@/components/common/link-button";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { emailUrl, whatsappUrl } from "@/lib/contact";

type InquirySuccessProps = {
  reference: string;
  /** False while no database is connected: the visitor sends it themselves. */
  stored: boolean;
  /** The full inquiry as text, ready for WhatsApp or email. */
  message: string;
  onReset: () => void;
};

export function InquirySuccess({
  reference,
  stored,
  message,
  onReset,
}: InquirySuccessProps) {
  const t = useTranslations("Inquiry");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const Icon = stored ? CircleCheck : Send;

  // The form just disappeared, so move keyboard and screen reader users here.
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="rounded-panel border border-line bg-surface-raised p-6 text-ink sm:p-8">
      <Icon aria-hidden className="size-8 text-accent-ink" />
      <h3
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 font-display text-heading font-semibold outline-none"
      >
        {stored ? t("receivedTitle") : t("handoffTitle")}
      </h3>
      <p className="mt-2 text-ink-muted">
        {stored ? t("receivedBody") : t("handoffBody")}
      </p>
      <p className="mt-5">
        {t("reference")}: <strong className="tabular-nums">{reference}</strong>
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <LinkButton href={whatsappUrl(message)}>
          <WhatsAppIcon />
          {stored ? t("followUp") : t("sendWhatsApp")}
        </LinkButton>
        {!stored && (
          <LinkButton
            variant="outline"
            href={emailUrl({
              subject: t("emailSubject", { reference }),
              body: message,
            })}
          >
            <Mail aria-hidden />
            {t("sendEmail")}
          </LinkButton>
        )}
        <Button variant="quiet" size="inline" onClick={onReset}>
          {t("another")}
        </Button>
      </div>
    </div>
  );
}
