import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ActivitiesView } from "@/components/admin/activities-view";
import { getAdminActivities, getAdminPhotoKeys } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Activities" };

export default async function AdminActivitiesPage() {
  const [activities, photoKeys] = await Promise.all([
    getAdminActivities(),
    getAdminPhotoKeys(),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="Experiences"
        title="Activities"
        description="Add, edit, or remove day activities and adventures shown on the public site."
      />
      <ActivitiesView activities={activities} photoKeys={photoKeys} />
    </div>
  );
}
