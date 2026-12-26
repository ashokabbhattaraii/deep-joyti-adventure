import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ToursTable } from "@/components/admin/tours-table";
import { getAdminTours } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Tours & Treks" };

export default async function AdminToursPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, tours] = await Promise.all([searchParams, getAdminTours()]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="Catalog"
        title="Tours & Treks"
        description={`${tours.length} total packages across Nepal, trekking, sightseeing, and international routes.`}
      />
      <ToursTable tours={tours} initialQuery={typeof q === "string" ? q : ""} />
    </div>
  );
}
