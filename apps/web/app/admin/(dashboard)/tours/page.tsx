import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CategoryManager } from "@/components/admin/category-manager";
import { ToursTable } from "@/components/admin/tours-table";
import { getAdminCategories, getAdminTours } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Tours & Treks" };

export default async function AdminToursPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, tours, categories] = await Promise.all([
    searchParams,
    getAdminTours(),
    getAdminCategories("tours"),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="CMS · Catalog"
        title="Tours & Treks"
        description={`${tours.length} total packages across ${categories.length} categories. Click any package to edit full details, images, and day-by-day itinerary.`}
        actions={
          <>
            <CategoryManager scope="tours" categories={categories} />
            <Link
              href="/admin/tours/new"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-control bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
            >
              <Plus className="size-4" aria-hidden />
              Add Tour / Trek
            </Link>
          </>
        }
      />
      <ToursTable tours={tours} initialQuery={typeof q === "string" ? q : ""} />
    </div>
  );
}
