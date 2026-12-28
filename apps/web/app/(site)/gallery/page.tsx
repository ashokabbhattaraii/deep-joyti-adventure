import { getTranslations } from "next-intl/server";
import { Container, Section } from "@repo/ui";
import { PageHero } from "@/components/common/page-hero";
import { GalleryBrowser } from "@/components/gallery/gallery-browser";
import { getCategories, getGallery, getPhoto } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "gallery",
    routes.gallery,
    await getPhoto("festival"),
  );
}

export default async function GalleryPage() {
  const [t, items, categories, heroPhoto] = await Promise.all([
    getTranslations("Gallery"),
    getGallery(),
    getCategories("gallery"),
    getPhoto("bhaktapur"),
  ]);

  return (
    <>
      <PageHero
        title={t("title")}
        lead={t("lead")}
        photo={heroPhoto}
        crumbs={[{ label: t("title") }]}
      />
      <Section space="md">
        <Container>
          <GalleryBrowser items={items} categories={categories} />
        </Container>
      </Section>
    </>
  );
}
