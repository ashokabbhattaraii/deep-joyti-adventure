import type { Metadata } from "next";
import { TourEditor } from "@/components/admin/tour-editor";
import {
  getAdminCategories,
  getAdminDestinations,
  getAdminPhotoOptions,
  getAdminTourTemplates,
} from "@/lib/admin/data";

export const metadata: Metadata = { title: "New Tour / Trek" };

export default async function NewAdminTourPage() {
  const [categories, destinations, photoOptions, savedTemplates] =
    await Promise.all([
      getAdminCategories("tours"),
      getAdminDestinations(),
      getAdminPhotoOptions(),
      getAdminTourTemplates(),
    ]);

  return (
    <TourEditor
      mode="create"
      categories={categories}
      destinations={destinations.map((d) => ({ slug: d.slug, name: d.name }))}
      photoOptions={photoOptions}
      initialTemplates={savedTemplates}
    />
  );
}
