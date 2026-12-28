import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { Messages } from "next-intl";
import { site } from "@/content/site";
import type { Locale } from "@/i18n/config";
import type { Destination, Photo, Tour } from "@/types/content";
import { routes } from "./routes";

const openGraphLocales: Record<Locale, string> = { en: "en_US", ne: "ne_NP" };

export function absoluteUrl(path: string) {
  return new URL(path, site.url).toString();
}

type PageMetadata = {
  path: string;
  title: string;
  description: string;
  photo?: Photo;
};

export async function createMetadata({
  path,
  title,
  description,
  photo,
}: PageMetadata): Promise<Metadata> {
  const locale = await getLocale();
  const url = absoluteUrl(path);
  const images = photo && [
    {
      url: absoluteUrl(photo.src.src),
      width: photo.src.width,
      height: photo.src.height,
      alt: photo.alt,
    },
  ];

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: openGraphLocales[locale],
      title,
      description,
      url,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

type StaticPageKey = {
  [K in keyof Messages["Meta"]]: Messages["Meta"][K] extends {
    title: string;
    description: string;
  }
    ? K
    : never;
}[keyof Messages["Meta"]];

/** For pages whose title and description live in messages → Meta. */
export async function createPageMetadata(
  key: StaticPageKey,
  path: string,
  photo?: Photo,
) {
  const t = await getTranslations("Meta");
  return createMetadata({
    path,
    title: t(`${key}.title`),
    description: t(`${key}.description`),
    photo,
  });
}

export function businessJsonLd() {
  return {
    "@type": "TravelAgency",
    "@id": `${site.url}/#business`,
    name: site.name,
    legalName: site.legalName,
    url: absoluteUrl("/"),
    telephone: site.phone,
    email: site.email,
    currenciesAccepted: "NPR",
    areaServed: {
      "@type": "Country",
      name: "Nepal",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kathmandu",
      addressRegion: "Bagmati",
      addressCountry: "NP",
    },
    sameAs: Object.values(site.socials).filter(Boolean),
  };
}

export function breadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path?: string }>,
) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: absoluteUrl(item.path) } : {}),
    })),
  };
}

/** Sample prices are left out, so search engines never show a placeholder. */
export function tourJsonLd(tour: Tour) {
  const url = absoluteUrl(routes.tour(tour.slug));

  return {
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    url,
    image: absoluteUrl(tour.photo.src.src),
    provider: { "@id": `${site.url}/#business` },
    touristType: tour.category,
    itinerary: {
      "@type": "ItemList",
      itemListElement: tour.itinerary.map(({ title }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: title,
      })),
    },
    ...(tour.priceNpr !== null &&
      !tour.sample && {
        offers: {
          "@type": "Offer",
          price: tour.priceNpr,
          priceCurrency: "NPR",
          availability: "https://schema.org/InStock",
          url,
        },
      }),
  };
}

export function destinationJsonLd(destination: Destination) {
  return {
    "@type": "TouristDestination",
    name: destination.name,
    description: destination.summary,
    url: absoluteUrl(routes.destination(destination.slug)),
    image: absoluteUrl(destination.photo.src.src),
    containedInPlace: {
      "@type": "Country",
      name: "Nepal",
    },
  };
}
