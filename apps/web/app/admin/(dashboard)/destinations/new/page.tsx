import type { Metadata } from "next";
import { DestinationEditor } from "@/components/admin/destination-editor";
import { getAdminPhotoOptions } from "@/lib/admin/data";

export const metadata: Metadata = { title: "New Destination" };

export default async function NewAdminDestinationPage() {
  const photoOptions = await getAdminPhotoOptions();
  return <DestinationEditor mode="create" photoOptions={photoOptions} />;
}
