import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { FleetView } from "@/components/admin/fleet-view";
import { getAdminFleet } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Fleet & Hotels" };

export default async function AdminFleetPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string }>;
}) {
  const [{ tab, q }, { vehicles, hotels }] = await Promise.all([
    searchParams,
    getAdminFleet(),
  ]);

  const initialTab = tab === "hotels" ? "hotels" : "vehicles";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="Operations"
        title="Fleet & Hotels"
        description="Overview of rental vehicles and partner accommodation listings."
      />
      <FleetView
        vehicles={vehicles}
        hotels={hotels}
        initialTab={initialTab}
        initialQuery={typeof q === "string" ? q : ""}
      />
    </div>
  );
}
