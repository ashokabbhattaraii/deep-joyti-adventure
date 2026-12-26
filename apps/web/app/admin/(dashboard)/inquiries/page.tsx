import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { InquiriesView } from "@/components/admin/inquiries-view";
import { getAdminInquiries } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Inquiries" };

export default async function AdminInquiriesPage() {
  const inquiries = await getAdminInquiries();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="Inbox"
        title="Inquiries"
        description="Track and follow up on customer trip, vehicle, and hotel inquiries."
      />
      <InquiriesView inquiries={inquiries} />
    </div>
  );
}
