import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { FleetCrudPanel } from "@/components/admin/fleet-crud-panel";
import { FleetView } from "@/components/admin/fleet-view";
import { getAdminFleet, getAdminPhotoKeys } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Fleet & Hotels" };

export default async function AdminFleetPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string }>;
}) {
  const [{ tab, q }, { vehicles, hotels }, photoKeys] = await Promise.all([
    searchParams,
    getAdminFleet(),
    getAdminPhotoKeys(),
  ]);

  const initialTab = tab === "hotels" ? "hotels" : "vehicles";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="Operations"
        title="Fleet & Hotels"
        description="Create, edit, or remove rental vehicles and partner accommodation listings."
      />
      <FleetCrudPanel vehicles={vehicles} hotels={hotels} photoKeys={photoKeys} />
      <FleetView
        vehicles={vehicles}
        hotels={hotels}
        initialTab={initialTab}
        initialQuery={typeof q === "string" ? q : ""}
      />
    </div>
  );
}
