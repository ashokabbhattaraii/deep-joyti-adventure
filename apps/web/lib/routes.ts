import type { TourCategory } from "@/types/content";

/** Every public path in one place. */
export const routes = {
  home: "/",
  about: "/about",
  nepalTours: "/nepal-tours",
  internationalTours: "/international-tours",
  trekking: "/trekking",
  sightseeing: "/sightseeing",
  corporate: "/corporate-tours",
  activities: "/activities",
  destinations: "/destinations",
  vehicles: "/vehicle-rental",
  transfers: "/airport-transfers",
  hotels: "/hotels",
  plan: "/plan-your-trip",
  gallery: "/gallery",
  contact: "/contact",
  credits: "/photo-credits",
  tour: (slug: string) => `/tours/${slug}`,
  destination: (slug: string) => `/destinations/${slug}`,
} as const;

type StaticRoute = {
  [K in keyof typeof routes]: (typeof routes)[K] extends string ? K : never;
}[keyof typeof routes];

export const staticRoutes = Object.entries(routes)
  .filter(([, path]) => typeof path === "string")
  .map(([key, path]) => ({ key: key as StaticRoute, path: path as string }));

/** The listing page that each tour category belongs to. */
export const categoryRoutes: Record<TourCategory, string> = {
  nepal: routes.nepalTours,
  trekking: routes.trekking,
  sightseeing: routes.sightseeing,
  international: routes.internationalTours,
};
