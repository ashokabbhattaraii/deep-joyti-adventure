import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DestinationsCrudPanel } from "@/components/admin/destinations-crud-panel";
import { DestinationsTable } from "@/components/admin/destinations-table";
import { getAdminDestinations, getAdminPhotoKeys } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Destinations" };

export default async function AdminDestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, destinations, photoKeys] = await Promise.all([
    searchParams,
    getAdminDestinations(),
    getAdminPhotoKeys(),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="Catalog"
        title="Destinations"
        description={`${destinations.length} destinations currently published on the site.`}
      />
      <DestinationsCrudPanel
        destinations={destinations}
        photoKeys={photoKeys}
      />
      <DestinationsTable
        destinations={destinations}
        initialQuery={typeof q === "string" ? q : ""}
      />
    </div>
  );
}
