import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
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
        description={`${destinations.length} destinations currently published on the site. Click any destination to edit its guide, cover photo, framing, and gallery.`}
        actions={
          <Link
            href="/admin/destinations/new"
            className="inline-flex h-10 items-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
          >
            <Plus className="size-4" aria-hidden />
            Add Destination
          </Link>
        }
      />
      <DestinationsTable
        destinations={destinations}
        initialQuery={typeof q === "string" ? q : ""}
      />
    </div>
  );
}
