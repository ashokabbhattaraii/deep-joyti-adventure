import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CategoryManager } from "@/components/admin/category-manager";
import { ToursCrudPanel } from "@/components/admin/tours-crud-panel";
import { ToursTable } from "@/components/admin/tours-table";
import {
  getAdminCategories,
  getAdminDestinations,
  getAdminPhotoKeys,
  getAdminTours,
} from "@/lib/admin/data";

export const metadata: Metadata = { title: "Tours & Treks" };

export default async function AdminToursPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, tours, destinations, photoKeys, categories] = await Promise.all([
    searchParams,
    getAdminTours(),
    getAdminDestinations(),
    getAdminPhotoKeys(),
    getAdminCategories("tours"),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="Catalog"
        title="Tours & Treks"
        description={`${tours.length} total packages across ${categories.length} categories.`}
        actions={<CategoryManager scope="tours" categories={categories} />}
      />
      <ToursCrudPanel
        tours={tours}
        photoKeys={photoKeys}
        destinationSlugs={destinations.map((d) => d.slug)}
      />
      <ToursTable tours={tours} initialQuery={typeof q === "string" ? q : ""} />
    </div>
  );
}
