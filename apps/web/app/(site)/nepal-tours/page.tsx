import { TourListPage } from "@/components/tours/tour-list-page";
import { getDestinations, getPhoto, getTours } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "nepalTours",
    routes.nepalTours,
    await getPhoto("patan"),
  );
}

export default async function NepalToursPage() {
  const [photo, ctaPhoto, tours, destinations] = await Promise.all([
    getPhoto("patan"),
    getPhoto("phewa"),
    getTours(),
    getDestinations(),
  ]);

  return (
    <TourListPage
      category="nepal"
      photo={photo}
      ctaPhoto={ctaPhoto}
      tours={tours}
      destinations={destinations}
    />
  );
}
