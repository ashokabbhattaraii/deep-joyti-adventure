import { useTranslations } from "next-intl";
import { site } from "@/content/site";

const { latitude, longitude } = site.map;
const SPAN = 0.045;
const box = [
  longitude - SPAN,
  latitude - SPAN * 0.6,
  longitude + SPAN,
  latitude + SPAN * 0.6,
].join(",");

/** OpenStreetMap needs no API key and sets no tracking cookies. */
export function MapEmbed() {
  const t = useTranslations("Contact");

  return (
    <div>
      <iframe
        title={t("mapTitle")}
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(box)}&layer=mapnik`}
        loading="lazy"
        className="block h-96 w-full border-0 bg-surface-muted sm:h-[30rem] dark:brightness-80"
      />
      <a
        href={`https://www.openstreetmap.org/#map=14/${latitude}/${longitude}`}
        target="_blank"
        rel="noopener noreferrer"
        className="sr-only focus:not-sr-only"
      >
        {t("openMap")}
      </a>
    </div>
  );
}
