import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ReviewsView } from "@/components/admin/reviews-view";
import { getAdminTestimonials } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Reviews" };

export default async function AdminReviewsPage() {
  const reviews = await getAdminTestimonials();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="CMS · Feedback"
        title="Guest Reviews"
        description="Manage verified traveller testimonials shown in “What travellers say” on the homepage."
      />
      <ReviewsView reviews={reviews} />
    </div>
  );
}
