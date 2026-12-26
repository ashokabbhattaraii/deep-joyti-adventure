import { useTranslations } from "next-intl";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { whatsappUrl } from "@/lib/contact";

export function FloatingWhatsApp() {
  const t = useTranslations();

  return (
    <a
      href={whatsappUrl(t("Whatsapp.general"))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("Common.chatOnWhatsApp")}
      className="fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-lg shadow-black/25 transition-transform duration-200 hover:scale-105 active:scale-95 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
