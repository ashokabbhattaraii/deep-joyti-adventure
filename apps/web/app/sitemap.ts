import type { MetadataRoute } from "next";
import { getDestinationSlugs, getTourSlugs } from "@/lib/catalog";
import { routes, staticRoutes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const HIGH_PRIORITY_PATHS = new Set<string>([
  routes.nepalTours,
  routes.trekking,
  routes.sightseeing,
  routes.destinations,
  routes.vehicles,
  routes.transfers,
  routes.hotels,
  routes.activities,
]);

function metaForStaticPath(path: string): {
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
} {
  if (path === routes.home) {
    return { priority: 1, changeFrequency: "weekly" };
  }
  if (HIGH_PRIORITY_PATHS.has(path)) {
    return { priority: 0.9, changeFrequency: "weekly" };
  }
  if (path === routes.credits) {
    return { priority: 0.3, changeFrequency: "yearly" };
  }
  return { priority: 0.7, changeFrequency: "monthly" };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let tourSlugs: string[] = [];
  let destinationSlugs: string[] = [];

  try {
    [tourSlugs, destinationSlugs] = await Promise.all([
      getTourSlugs(),
      getDestinationSlugs(),
    ]);
  } catch {
    // Fall back to static routes if the API is temporarily unreachable.
  }

  const lastModified = new Date();

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map(({ path }) => {
    const { priority, changeFrequency } = metaForStaticPath(path);
    return {
      url: absoluteUrl(path),
      lastModified,
      changeFrequency,
      priority,
    };
  });

  const tourEntries: MetadataRoute.Sitemap = tourSlugs.map((slug) => ({
    url: absoluteUrl(routes.tour(slug)),
    lastModified,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const destinationEntries: MetadataRoute.Sitemap = destinationSlugs.map(
    (slug) => ({
      url: absoluteUrl(routes.destination(slug)),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    }),
  );

  return [...staticEntries, ...tourEntries, ...destinationEntries];
}
