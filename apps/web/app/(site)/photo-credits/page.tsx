import { getTranslations } from "next-intl/server";
import { Container, Section, SectionHeader } from "@repo/ui";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { Photo } from "@/components/common/photo";
import { getAllPhotos } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata("credits", routes.credits);
}

export default async function CreditsPage() {
  const [t, photos] = await Promise.all([
    getTranslations("Credits"),
    getAllPhotos(),
  ]);

  return (
    <Section space="md">
      <Container>
        <Breadcrumbs items={[{ label: t("title") }]} />
        <SectionHeader
          as="h1"
          title={t("title")}
          lead={t("lead")}
          className="mt-4"
        />
        <ul className="mt-12 grid gap-x-10 gap-y-6 md:grid-cols-2">
          {photos.map((photo) => (
            <li key={photo.credit.url} className="flex gap-4">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-media">
                <Photo photo={photo} decorative sizes="112px" />
              </div>
              <div className="min-w-0 text-[0.9375rem]">
                <p className="font-semibold">{photo.alt}</p>
                <p className="text-ink-muted">
                  {photo.credit.author}, {photo.credit.license}
                </p>
                <a
                  href={photo.credit.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-6 items-center underline underline-offset-4 hover:text-primary-ink"
                >
                  {t("source")}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
