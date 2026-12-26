import { useLocale, useTranslations } from "next-intl";
import { Container } from "@repo/ui";
import { SocialLinks } from "@/components/common/social-links";
import { site } from "@/content/site";
import Link from "next/link";
import { localizeDigits } from "@/lib/format";
import { emailUrl, phoneUrl, whatsappUrl } from "@/lib/contact";
import { routes } from "@/lib/routes";
import { Logo } from "./logo";

const linkStyles =
  "inline-flex min-h-10 items-center underline-offset-4 hover:underline";

export function SiteFooter() {
  const t = useTranslations();
  const locale = useLocale();

  const columns = [
    {
      title: t("Footer.tours"),
      links: [
        { label: t("Nav.nepalTours"), href: routes.nepalTours },
        { label: t("Nav.internationalTours"), href: routes.internationalTours },
        { label: t("Nav.trekking"), href: routes.trekking },
        { label: t("Nav.sightseeing"), href: routes.sightseeing },
        { label: t("Nav.corporate"), href: routes.corporate },
      ],
    },
    {
      title: t("Footer.services"),
      links: [
        { label: t("Nav.vehicles"), href: routes.vehicles },
        { label: t("Nav.transfers"), href: routes.transfers },
        { label: t("Nav.hotels"), href: routes.hotels },
        { label: t("Nav.activities"), href: routes.activities },
        { label: t("Nav.plan"), href: routes.plan },
      ],
    },
    {
      title: t("Footer.company"),
      links: [
        { label: t("Nav.about"), href: routes.about },
        { label: t("Nav.destinations"), href: routes.destinations },
        { label: t("Nav.gallery"), href: routes.gallery },
        { label: t("Nav.contact"), href: routes.contact },
        { label: t("Footer.photoCredits"), href: routes.credits },
      ],
    },
  ];

  return (
    <footer className="bg-surface-strong text-on-strong">
      <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.4fr_2fr_1.1fr] lg:gap-16">
        <div>
          <Logo />
          <p className="mt-6 max-w-sm text-on-strong-muted">
            {t("Footer.blurb")}
          </p>
          <SocialLinks className="mt-4 -ml-2.5" />
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="font-semibold">{title}</h2>
              <ul className="mt-3 text-[0.9375rem] text-on-strong-muted">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} prefetch={false} className={linkStyles}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <address className="not-italic">
          <h2 className="font-semibold">{t("Footer.contact")}</h2>
          <ul className="mt-3 text-[0.9375rem] text-on-strong-muted">
            <li className="flex min-h-10 items-center">
              {t("Contact.addressValue")}
            </li>
            <li>
              <a href={phoneUrl} className={linkStyles}>
                {site.phone}
              </a>
            </li>
            <li>
              <a
                href={whatsappUrl(t("Whatsapp.general"))}
                target="_blank"
                rel="noopener noreferrer"
                className={linkStyles}
              >
                {t("Common.chatOnWhatsApp")}
              </a>
            </li>
            <li>
              <a href={emailUrl()} className={`${linkStyles} break-all`}>
                {site.email}
              </a>
            </li>
          </ul>
        </address>
      </Container>
      <div className="border-t border-white/15">
        <Container className="flex flex-wrap justify-between gap-x-8 gap-y-2 py-6 text-sm text-on-strong-muted max-sm:pb-24 sm:pr-28 lg:pr-28">
          <p>
            {t("Footer.rights", {
              year: localizeDigits(String(new Date().getFullYear()), locale),
              name: site.legalName,
            })}
          </p>
          <p>{t("Meta.tagline")}</p>
        </Container>
      </div>
    </footer>
  );
}
