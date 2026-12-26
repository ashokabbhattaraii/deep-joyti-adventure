import { TripCta } from "@/components/common/trip-cta";
import { Activities } from "@/components/home/activities";
import { CustomTour } from "@/components/home/custom-tour";
import { Destinations } from "@/components/home/destinations";
import { GalleryPreview } from "@/components/home/gallery-preview";
import { Hero } from "@/components/home/hero";
import { Hotels } from "@/components/home/hotels";
import { International } from "@/components/home/international";
import { PopularTours } from "@/components/home/popular-tours";
import { QuickInquiry } from "@/components/home/quick-inquiry";
import { Services } from "@/components/home/services";
import { Sightseeing } from "@/components/home/sightseeing";
import { Testimonials } from "@/components/home/testimonials";
import { TrekPlanner } from "@/components/home/trek-planner";
import { VehicleFinder } from "@/components/home/vehicle-finder";
import { Welcome } from "@/components/home/welcome";
import { WhyUs } from "@/components/home/why-us";
import { RoadJourney } from "@/components/journey";
import { getHomePage } from "@/lib/pages/home";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { slides } = await getHomePage();
  return createPageMetadata("home", routes.home, slides[0]?.photo);
}

export default async function HomePage() {
  const page = await getHomePage();

  return (
    <>
      <Hero slides={page.slides} />
      <RoadJourney {...page.journey} />
      <VehicleFinder vehicles={page.vehicles} />
      <Welcome photo={page.welcomePhoto} />
      <Services services={page.services} />
      <PopularTours tours={page.popularTours} />
      <Destinations destinations={page.destinations} />
      <TrekPlanner treks={page.treks} />
      <Activities activities={page.activities} />
      <Sightseeing tours={page.sightseeing} />
      <International tours={page.international} />
      <Hotels hotels={page.hotels} />
      <CustomTour />
      <WhyUs />
      <Testimonials items={page.testimonials} />
      <GalleryPreview items={page.gallery} />
      <TripCta photo={page.ctaPhoto} />
      <QuickInquiry />
    </>
  );
}
