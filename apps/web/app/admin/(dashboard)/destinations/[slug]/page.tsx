import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DestinationEditor } from "@/components/admin/destination-editor";
import { getAdminDestination, getAdminPhotoOptions } from "@/lib/admin/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getAdminDestination(slug);
  return {
    title: destination ? `Edit ${destination.name}` : "Destination not found",
  };
}

export default async function EditAdminDestinationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [destination, photoOptions] = await Promise.all([
    getAdminDestination(slug),
    getAdminPhotoOptions(),
  ]);

  if (!destination) notFound();

  return (
    <DestinationEditor
      mode="edit"
      initial={destination}
      photoOptions={photoOptions}
    />
  );
}
