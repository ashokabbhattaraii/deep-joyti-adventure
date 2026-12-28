import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TourEditor } from "@/components/admin/tour-editor";
import {
  getAdminCategories,
  getAdminDestinations,
  getAdminPhotoOptions,
  getAdminTour,
  getAdminTourTemplates,
} from "@/lib/admin/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tour = await getAdminTour(slug);
  return { title: tour ? `Edit ${tour.title}` : "Tour not found" };
}

export default async function EditAdminTourPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [tour, categories, destinations, photoOptions, savedTemplates] =
    await Promise.all([
      getAdminTour(slug),
      getAdminCategories("tours"),
      getAdminDestinations(),
      getAdminPhotoOptions(),
      getAdminTourTemplates(),
    ]);

  if (!tour) notFound();

  return (
    <TourEditor
      mode="edit"
      initial={tour}
      categories={categories}
      destinations={destinations.map((d) => ({ slug: d.slug, name: d.name }))}
      photoOptions={photoOptions}
      initialTemplates={savedTemplates}
    />
  );
}
