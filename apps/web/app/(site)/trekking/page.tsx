import { TourListPage } from "@/components/tours/tour-list-page";
import { GradeGuide } from "@/components/tours/grade-guide";
import { getDestinations, getPhoto, getTours } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "trekking",
    routes.trekking,
    await getPhoto("everestTrail"),
  );
}

export default async function TrekkingPage() {
  const [photo, ctaPhoto, tours, destinations] = await Promise.all([
    getPhoto("everestTrail"),
    getPhoto("annapurna"),
    getTours(),
    getDestinations(),
  ]);

  return (
    <TourListPage
      category="trekking"
      photo={photo}
      ctaPhoto={ctaPhoto}
      tours={tours}
      destinations={destinations}
    >
      <GradeGuide />
    </TourListPage>
  );
}
