import type { MetadataRoute } from "next";
import { destinations } from "@/content/destinations";
import { tours } from "@/content/tours";
import { routes, staticRoutes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...staticRoutes.map(({ path }) => path),
    ...tours.map(({ slug }) => routes.tour(slug)),
    ...destinations.map(({ slug }) => routes.destination(slug)),
  ];

  return paths.map((path) => ({
    url: absoluteUrl(path),
  }));
}
