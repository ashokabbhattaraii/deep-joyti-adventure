import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { GalleryView } from "@/components/admin/gallery-view";
import {
  getAdminCategories,
  getAdminGallery,
  getAdminPhotoKeys,
} from "@/lib/admin/data";

export const metadata: Metadata = { title: "Gallery" };

export default async function AdminGalleryPage() {
  const [items, categories, photoKeys] = await Promise.all([
    getAdminGallery(),
    getAdminCategories("gallery"),
    getAdminPhotoKeys(),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="Media"
        title="Gallery"
        description="Upload images, reposition focal points and zoom, reorder display sequence, and manage public gallery categories."
      />
      <GalleryView
        items={items}
        categories={categories}
        photoKeys={photoKeys}
      />
    </div>
  );
}
