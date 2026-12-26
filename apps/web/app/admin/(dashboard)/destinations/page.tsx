import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DestinationsTable } from "@/components/admin/destinations-table";
import { getAdminDestinations } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Destinations" };

export default async function AdminDestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, destinations] = await Promise.all([
    searchParams,
    getAdminDestinations(),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="Catalog"
        title="Destinations"
        description={`${destinations.length} destinations currently published on the site.`}
      />
      <DestinationsTable
        destinations={destinations}
        initialQuery={typeof q === "string" ? q : ""}
      />
    </div>
  );
}
