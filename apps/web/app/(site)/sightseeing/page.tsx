import { TourListPage } from "@/components/tours/tour-list-page";
import { getDestinations, getPhoto, getTours } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "sightseeing",
    routes.sightseeing,
    await getPhoto("swayambhu"),
  );
}

export default async function SightseeingPage() {
  const [photo, ctaPhoto, tours, destinations] = await Promise.all([
    getPhoto("swayambhu"),
    getPhoto("patan"),
    getTours(),
    getDestinations(),
  ]);

  return (
    <TourListPage
      category="sightseeing"
      photo={photo}
      ctaPhoto={ctaPhoto}
      tours={tours}
      destinations={destinations}
    />
  );
}
