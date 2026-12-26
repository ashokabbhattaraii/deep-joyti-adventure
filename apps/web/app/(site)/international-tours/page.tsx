import { TourListPage } from "@/components/tours/tour-list-page";
import { getDestinations, getPhoto, getTours } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "internationalTours",
    routes.internationalTours,
    await getPhoto("bhutan"),
  );
}

export default async function InternationalToursPage() {
  const [photo, ctaPhoto, tours, destinations] = await Promise.all([
    getPhoto("bhutan"),
    getPhoto("lhasa"),
    getTours(),
    getDestinations(),
  ]);

  return (
    <TourListPage
      category="international"
      photo={photo}
      ctaPhoto={ctaPhoto}
      tours={tours}
      destinations={destinations}
    />
  );
}
