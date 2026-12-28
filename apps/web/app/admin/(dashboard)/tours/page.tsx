import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CategoryManager } from "@/components/admin/category-manager";
import { ToursTable } from "@/components/admin/tours-table";
import { getAdminCategories, getAdminTours } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Tours & Treks" };

export default async function AdminToursPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; saved?: string }>;
}) {
  const [{ q, saved }, tours, categories] = await Promise.all([
    searchParams,
    getAdminTours(),
    getAdminCategories("tours"),
  ]);

  const draftCount = tours.filter((t) => t.status === "draft").length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="CMS · Catalog"
        title="Tours & Treks"
        description={`${tours.length} total packages across ${categories.length} categories${
          draftCount > 0 ? ` (${draftCount} draft${draftCount === 1 ? "" : "s"})` : ""
        }. Click any package to edit full details, images, and day-by-day itinerary.`}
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

      {saved && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-control border border-success/30 bg-success-soft px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          <span>{saved}</span>
        </div>
      )}

      <ToursTable tours={tours} initialQuery={typeof q === "string" ? q : ""} />
    </div>
  );
}
